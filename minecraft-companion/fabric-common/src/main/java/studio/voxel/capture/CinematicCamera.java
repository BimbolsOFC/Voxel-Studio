package studio.voxel.capture;
import net.minecraft.client.*;
import net.minecraft.world.phys.Vec3;
/** Camera state only. It never writes entity position or player look direction. */
public final class CinematicCamera {
    private static CameraType saved;private static String previous="gameplay";
    public static boolean serverAllows=false;
    private static float fixedYaw;private static Vec3 fixedPosition;
    public static boolean active(){var m=Minecraft.getInstance();var c=VoxelClient.config;return m.player!=null&&c.enabled&&!c.cameraMode.equals("gameplay")&&!c.cameraMode.equals("studio")&&(m.hasSingleplayerServer()||serverAllows||c.cameraMode.equals("front")||c.cameraMode.equals("third"));}
    public static void tick(){var m=Minecraft.getInstance();var c=VoxelClient.config;
        if(active()){if(saved==null)saved=m.options.getCameraType();m.options.setCameraType(CameraType.THIRD_PERSON_BACK);}else if(saved!=null){m.options.setCameraType(saved);saved=null;}
        if(!previous.equals(c.cameraMode)){fixedPosition=null;previous=c.cameraMode;}
        if(m.player==null)serverAllows=false;
    }
    public static float yaw(float playerYaw){var c=VoxelClient.config;if(c.cameraMode.equals("fixed")){if(fixedPosition==null){fixedYaw=playerYaw;fixedPosition=Minecraft.getInstance().player.position();}return fixedYaw;}return playerYaw+(float)(c.cameraMode.equals("front")?180:c.cameraMode.equals("shoulder")?12:c.cameraMode.equals("orbit")?(System.nanoTime()/1_000_000_000d%18)*20:0);}
    public static boolean fixedOutOfRange(){return fixedPosition!=null&&Minecraft.getInstance().player.position().distanceToSqr(fixedPosition)>9;}
    public static void nextMode(){String[] modes={"gameplay","front","third","shoulder","orbit","fixed"};var c=VoxelClient.config;for(int i=0;i<modes.length;i++)if(modes[i].equals(c.cameraMode)){c.cameraMode=modes[(i+1)%modes.length];return;}c.cameraMode="gameplay";}
    public static void nextPreset(){var c=VoxelClient.config;c.cameraPreset=c.cameraPreset.equals("portrait")?"full":c.cameraPreset.equals("full")?"wide":"portrait";c.cameraDistance=c.cameraPreset.equals("portrait")?1.2f:c.cameraPreset.equals("wide")?4:3;c.cameraFov=c.cameraPreset.equals("portrait")?35:c.cameraPreset.equals("wide")?65:45;}
}
