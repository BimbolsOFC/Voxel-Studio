package studio.voxel.capture;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.renderer.entity.state.*;
import net.minecraft.network.chat.Component;
import org.joml.Quaternionf;
import org.joml.Vector3f;
/** An isolated GUI render scene. It changes no world, entity or gameplay camera. */
public final class RecordingStudio extends Screen {
    public volatile int frames=0,background;
    private final Screen parent;private long start=System.nanoTime();
    public RecordingStudio(Screen parent){super(Component.literal("Voxel Recording Studio"));this.parent=parent;}
    @Override public boolean isPauseScreen(){return false;}
    @Override public void onClose(){VoxelClient.config.cameraMode="gameplay";VoxelClient.settingsChanged();minecraft.gui.setScreen(parent);}
    @Override public void extractRenderState(GuiGraphicsExtractor graphics,int mouseX,int mouseY,float delta){
        CaptureConfig c=VoxelClient.config;int color=c.studioBackground.equals("green")||c.studioBackground.equals("transparent")?0xff00ff00:c.studioBackground.equals("color")?0xff000000|Integer.parseInt(c.studioColor.substring(1),16):0xff20252e;
        background=color;frames++;graphics.fill(0,0,width,height,color);
        if(minecraft.player==null){graphics.centeredText(font,Component.literal("Join a world to preview your current Minecraft character."),width/2,height/2,0xffdce7e1);return;}
        var renderer=minecraft.getEntityRenderDispatcher().getRenderer(minecraft.player);EntityRenderState state=renderer.createRenderState(minecraft.player,1f);
        state.shadowPieces.clear();state.nameTag=null;state.scoreText=null;state.outlineColor=0;state.displayFireAnimation=false;state.lightCoords=net.minecraft.util.LightCoordsUtil.pack(Math.clamp((int)(c.studioLight*12),0,15),Math.clamp((int)(c.studioLight*12),0,15));
        if(state instanceof AvatarRenderState avatar){avatar.bodyRot=180;avatar.yRot=0;avatar.xRot=0;if(!c.studioIdle.equals("vanilla")){avatar.walkAnimationSpeed=0;avatar.walkAnimationPos=0;}}
        float turn=c.studioIdle.equals("turntable")?(System.nanoTime()-start)/1_000_000_000f*.3f:0;
        Quaternionf rotation=new Quaternionf().rotateZ((float)Math.PI).rotateY(turn);
        int cx=width/2+(int)(width*c.studioX*.3),cy=height/2+(int)(height*c.studioY*.3);float size=(float)(height/(c.cameraPreset.equals("portrait")?1.5:c.cameraPreset.equals("wide")?4.3:2.6));
        size*=3/c.cameraDistance*(float)(Math.tan(Math.toRadians(45/2d))/Math.tan(Math.toRadians(c.cameraFov/2d)));
        graphics.entity(state,size,new Vector3f(0,state.boundingBoxHeight/2+.05f,0),rotation,null,cx-width/2,cy-height/2,cx+width/2,cy+height/2);
    }
}
