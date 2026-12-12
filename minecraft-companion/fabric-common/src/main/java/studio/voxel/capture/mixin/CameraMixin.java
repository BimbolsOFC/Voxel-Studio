package studio.voxel.capture.mixin;
import studio.voxel.capture.*;
import net.minecraft.client.*;
import net.minecraft.world.phys.Vec3;
import net.minecraft.util.Mth;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.*;
@Mixin(Camera.class)
public abstract class CameraMixin {
    @Shadow protected abstract void setRotation(float yaw,float pitch);
    @Shadow protected abstract void setPosition(Vec3 position);
    @Shadow protected abstract void move(float forwards,float up,float right);
    @Shadow private float getMaxZoom(float distance){throw new AssertionError();}
    @Unique private Vec3 voxel$fixed;@Unique private String voxel$mode="";
    @Unique private float voxel$yaw,voxel$distance=3;@Unique private long voxel$time;
    @Inject(method="alignWithEntity",at=@At("TAIL"))
    private void voxel$camera(float partialTicks,CallbackInfo ci){
        if(!CinematicCamera.active()){voxel$time=0;return;}var player=Minecraft.getInstance().player;var c=VoxelClient.config;
        long now=System.nanoTime();float dt=voxel$time==0?1:Math.clamp((now-voxel$time)/1_000_000_000f,0,.1f);float alpha=voxel$time==0?1:1-(float)Math.exp(-dt/(.025f+c.cameraSmoothing*.6f));voxel$time=now;
        float target=CinematicCamera.fixedOutOfRange()?player.getViewYRot(partialTicks):CinematicCamera.yaw(player.getViewYRot(partialTicks));
        voxel$yaw+=Mth.wrapDegrees(target-voxel$yaw)*alpha;voxel$distance+=(Math.min(4,c.cameraDistance)-voxel$distance)*alpha;
        float pitch=Math.clamp(player.getViewXRot(partialTicks),-60,60)*(c.cameraMode.equals("front")?-1:1);
        Vec3 eye=player.getEyePosition(partialTicks);float distance=voxel$distance;
        if(!voxel$mode.equals(c.cameraMode)){voxel$fixed=null;voxel$mode=c.cameraMode;}
        if(c.cameraMode.equals("fixed")&&voxel$fixed!=null){Vec3 offset=voxel$fixed.subtract(eye);double length=offset.length();if(length<=4&&length>.2){voxel$yaw=(float)Math.toDegrees(Math.atan2(offset.x,-offset.z));pitch=(float)Math.toDegrees(Math.atan2(offset.y,Math.sqrt(offset.x*offset.x+offset.z*offset.z)));distance=(float)length;}else voxel$fixed=null;}
        setRotation(voxel$yaw,pitch);setPosition(eye);
        // Vanilla's eight-corner collision test, capped at ordinary third-person range.
        move(-getMaxZoom(distance),0,0);
        if(c.cameraMode.equals("fixed")&&voxel$fixed==null)voxel$fixed=((Camera)(Object)this).position();
    }
    @Inject(method="calculateFov",at=@At("RETURN"),cancellable=true)
    private void voxel$fov(float partialTicks,CallbackInfoReturnable<Float> cir){if(CinematicCamera.active())cir.setReturnValue(VoxelClient.config.cameraFov);}
}
