package studio.voxel.capture.mixin;
import studio.voxel.capture.GameEvents;
import net.minecraft.client.multiplayer.ClientPacketListener;
import net.minecraft.network.protocol.game.ClientboundUpdateAdvancementsPacket;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
@Mixin(ClientPacketListener.class)
public abstract class AdvancementMixin {
    @Inject(method="handleUpdateAdvancementsPacket",at=@At("TAIL"))
    private void voxel$advancement(ClientboundUpdateAdvancementsPacket packet,CallbackInfo ci){
        if(packet.shouldReset())GameEvents.resetAdvancements();
        packet.getProgress().forEach((id,progress)->GameEvents.advancement(id.toString(),progress.isDone(),packet.shouldReset()));
    }
}
