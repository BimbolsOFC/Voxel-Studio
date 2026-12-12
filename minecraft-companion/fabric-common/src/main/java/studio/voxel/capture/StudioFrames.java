package studio.voxel.capture;
import net.minecraft.client.*;
import com.mojang.blaze3d.platform.NativeImage;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.ByteArrayOutputStream;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
/** Opt-in isolated-scene readback using the game's backend-neutral screenshot API.
 * One image in flight; no world frames, files, camera access or unbounded queue. */
public final class StudioFrames {
    private static final AtomicBoolean busy=new AtomicBoolean();
    private static final ExecutorService encoder=Executors.newSingleThreadExecutor(r->{Thread t=new Thread(r,"voxel-studio-frame");t.setDaemon(true);return t;});
    public static volatile RecordingStudio prepared;private static long previous;
    public static void capture(){
        RecordingStudio scene=prepared;var m=Minecraft.getInstance();var c=VoxelClient.config;long now=System.nanoTime();
        if(scene==null||scene.frames<5||!c.cameraMode.equals("studio")||!VoxelClient.connection.connected()||now-previous<((c.lowPerformance||m.getWindow().isIconified())?500_000_000L:200_000_000L)||m.gameRenderer.mainRenderTarget().width>3840||m.gameRenderer.mainRenderTarget().height>2160||!busy.compareAndSet(false,true))return;
        previous=now;boolean transparent=c.studioBackground.equals("transparent");int expected=scene.background;
        try{Screenshot.takeScreenshot(m.gameRenderer.mainRenderTarget(),image->{if(prepared!=scene){image.close();busy.set(false);return;}try{encoder.execute(()->encode(image,scene,transparent,expected));}catch(RejectedExecutionException stopped){image.close();busy.set(false);}});}catch(RuntimeException failed){busy.set(false);}
    }
    private static boolean same(int a,int b){return Math.abs((a>>16&255)-(b>>16&255))<4&&Math.abs((a>>8&255)-(b>>8&255))<4&&Math.abs((a&255)-(b&255))<4;}
    private static void encode(NativeImage image,RecordingStudio scene,boolean transparent,int expected){
        try(image){
            // Fail closed if a different screen or world was rendered in a raced frame.
            int w=image.getWidth(),h=image.getHeight();if(prepared!=scene||!same(image.getPixel(0,0),expected)||!same(image.getPixel(w-1,0),expected)||!same(image.getPixel(0,h-1),expected)||!same(image.getPixel(w-1,h-1),expected))return;
            double ratio=Math.min(1,640d/Math.max(w,h));int width=Math.max(1,(int)(w*ratio)),height=Math.max(1,(int)(h*ratio));BufferedImage frame=new BufferedImage(width,height,BufferedImage.TYPE_INT_ARGB);
            for(int y=0;y<height;y++)for(int x=0;x<width;x++){int pixel=image.getPixel(Math.min(w-1,(int)(x/ratio)),Math.min(h-1,(int)(y/ratio)));int red=pixel>>16&255,green=pixel>>8&255,blue=pixel&255;if(transparent&&green>180&&red<70&&blue<70)pixel=0;frame.setRGB(x,y,pixel);}
            var bytes=new ByteArrayOutputStream();ImageIO.write(frame,"png",bytes);if(bytes.size()<=393216&&prepared==scene)VoxelClient.connection.frame(bytes.toByteArray(),transparent);
        }catch(Exception invalid){/* A failed preview must never interrupt gameplay. */}finally{busy.set(false);}
    }
    public static void close(){prepared=null;encoder.shutdownNow();}
}
