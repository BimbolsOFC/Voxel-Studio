package studio.voxel.capture;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientLifecycleEvents;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.MinecraftClient;
import net.minecraft.entity.LivingEntity;
import net.minecraft.text.Text;
import org.slf4j.*;
import static net.fabricmc.fabric.api.client.command.v2.ClientCommandManager.literal;
public final class VoxelClient implements ClientModInitializer {
    public static final Logger LOGGER=LoggerFactory.getLogger("voxel_capture");
    public static final MotionState LOCAL=new MotionState();
    public static CaptureConfig config=new CaptureConfig();
    public static LocalConnection connection=new LocalConnection(LOCAL);
    public static MotionState stateFor(LivingEntity entity){MinecraftClient client=MinecraftClient.getInstance();return config.enabled&&client.player!=null&&entity.getUuid().equals(client.player.getUuid())?LOCAL:null;}
    public static void reconnect(){connection.close();connection=new LocalConnection(LOCAL);connection.onSettings=input->MinecraftClient.getInstance().execute(()->{try{config=config.updated(input);connection.replaceSettings(config);config.save();}catch(RuntimeException invalid){LOGGER.warn("Rejected invalid visual settings");}});connection.configure(config);}
    @Override public void onInitializeClient(){
        config=CaptureConfig.load();reconnect();
        ClientCommandRegistrationCallback.EVENT.register((dispatcher,registry)->dispatcher.register(literal("voxelcapture").executes(context->{context.getSource().sendFeedback(Text.literal("Voxel Capture: "+connection.status()));return 1;}).then(literal("reload").executes(context->{config=CaptureConfig.load();reconnect();context.getSource().sendFeedback(Text.literal("Voxel Capture configuration reloaded. "+connection.status()));return 1;})).then(literal("disconnect").executes(context->{config.enabled=false;connection.configure(config);context.getSource().sendFeedback(Text.literal("Voxel Capture disconnected."));return 1;}))));
        ClientLifecycleEvents.CLIENT_STOPPING.register(client->connection.close());
        ClientTickEvents.END_CLIENT_TICK.register(client->connection.renderFps(client.getCurrentFps()));
    }
}
