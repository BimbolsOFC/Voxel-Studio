package studio.voxel.capture;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.networking.v1.PayloadTypeRegistry;
/** Shared registration also loads on dedicated servers without client classes. */
public final class VoxelCommon implements ModInitializer {
    @Override public void onInitialize(){PayloadTypeRegistry.serverboundPlay().register(MotionPayload.TYPE,MotionPayload.CODEC);PayloadTypeRegistry.clientboundPlay().register(MotionPayload.TYPE,MotionPayload.CODEC);ServerMotion.register();org.slf4j.LoggerFactory.getLogger("voxel_capture").info("VOXEL_COMMON_LOADED: bounded protocol 3 registered; server synchronization defaults off.");}
}
