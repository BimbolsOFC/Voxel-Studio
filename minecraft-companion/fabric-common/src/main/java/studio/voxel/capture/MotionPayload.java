package studio.voxel.capture;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.network.codec.StreamCodec;
import net.minecraft.network.protocol.common.custom.CustomPacketPayload;
import net.minecraft.resources.Identifier;
public record MotionPayload(String data) implements CustomPacketPayload {
    public static final Type<MotionPayload> TYPE=new Type<>(Identifier.fromNamespaceAndPath("voxel_capture","motion_v3"));
    public static final StreamCodec<RegistryFriendlyByteBuf,MotionPayload> CODEC=StreamCodec.of((buffer,payload)->buffer.writeUtf(payload.data,PoseWire.MAX),buffer->new MotionPayload(buffer.readUtf(PoseWire.MAX)));
    @Override public Type<? extends CustomPacketPayload> type(){return TYPE;}
}
