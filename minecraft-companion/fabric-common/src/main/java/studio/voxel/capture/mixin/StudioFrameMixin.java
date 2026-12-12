package studio.voxel.capture.mixin;
import studio.voxel.capture.*;
import net.minecraft.client.renderer.GameRenderer;
import net.minecraft.client.*;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
@Mixin(GameRenderer.class)
public abstract class StudioFrameMixin {
    @Inject(method="extract",at=@At("TAIL"))
    private void voxel$prepare(DeltaTracker tracker,boolean advance,CallbackInfo ci){var screen=Minecraft.getInstance().gui.screen();StudioFrames.prepared=screen instanceof RecordingStudio studio?studio:null;}
    @Inject(method="render",at=@At("TAIL"))
    private void voxel$frame(CallbackInfo ci){StudioFrames.capture();}
}
