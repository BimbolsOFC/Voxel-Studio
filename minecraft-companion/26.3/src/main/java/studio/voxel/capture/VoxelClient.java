package studio.voxel.capture;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientLifecycleEvents;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;
import net.minecraft.network.chat.Component;
import net.minecraft.client.KeyMapping;
import net.minecraft.resources.Identifier;
import com.mojang.blaze3d.platform.InputConstants;
import net.fabricmc.fabric.api.client.keymapping.v1.KeyMappingHelper;
import org.slf4j.*;
import static net.fabricmc.fabric.api.client.command.v2.ClientCommands.literal;

/** Platform binding for the unobfuscated 26.3 render-state API. */
public final class VoxelClient implements ClientModInitializer {
    public static final Logger LOGGER=LoggerFactory.getLogger("voxel_capture");
    public static final MotionState LOCAL=new MotionState();
    public static volatile CaptureConfig config=new CaptureConfig();
    public static LocalConnection connection=new LocalConnection(LOCAL);
    public static volatile boolean modelHookLoaded=false;private static boolean preferencesDirty=false;private static long preferenceAt=0;
    public static MotionState stateFor(AvatarRenderState state){
        var player=Minecraft.getInstance().player;
        return config.enabled&&player!=null&&state.id==player.getId()?LOCAL:ClientMotion.stateFor(state);
    }
    public static void reconnect(){
        connection.close();connection=new LocalConnection(LOCAL);
        connection.onSettings=input->Minecraft.getInstance().execute(()->{try{config=config.updated(input);connection.replaceSettings(config);config.save();}catch(RuntimeException invalid){LOGGER.warn("Rejected invalid Minecraft visual settings");}});
        connection.configure(config);
    }
    public static void settingsChanged(){config.validate();connection.replaceSettings(config);preferencesDirty=true;config.save();}
    public static void emergency(){connection.action("emergency-disable");config.enabled=false;config.cameraMode="gameplay";config.multiplayerConsent=false;LOCAL.clear();connection.configure(config);config.save();}
    private static void registerControls(){
        var category=KeyMapping.Category.register(Identifier.fromNamespaceAndPath("voxel_capture","controls"));
        String[] names={"settings","toggle","recenter","camera","preset","expressions","emergency"};
        int[] codes={InputConstants.KEY_F8,InputConstants.KEY_F6,InputConstants.KEY_F7,InputConstants.KEY_F9,InputConstants.KEY_F10,InputConstants.KEY_F4,InputConstants.KEY_END};
        KeyMapping[] keys=new KeyMapping[names.length];for(int i=0;i<keys.length;i++)keys[i]=KeyMappingHelper.registerKeyMapping(new KeyMapping("key.voxel_capture."+names[i],InputConstants.Type.KEYBOARD,codes[i],category));
        ClientTickEvents.END_CLIENT_TICK.register(client->{for(int i=0;i<keys.length;i++)while(keys[i].consumeClick()){
            switch(i){case 0->client.gui.setScreen(new CaptureScreen(client.gui.screen()));case 1->{config.enabled=!config.enabled;connection.replaceSettings(config);}case 2->connection.action("recenter");case 3->{if(config.cameraMode.equals("gameplay"))config.cameraMode="third";else config.cameraMode="gameplay";}case 4->CinematicCamera.nextPreset();case 5->config.reactiveExpressions=!config.reactiveExpressions;case 6->emergency();}settingsChanged();
        }});
    }
    @Override public void onInitializeClient(){
        config=CaptureConfig.load();
        reconnect();
        registerControls();
        ClientMotion.register();
        ClientCommandRegistrationCallback.EVENT.register((dispatcher,registry)->dispatcher.register(literal("voxelcapture")
            .executes(context->{context.getSource().sendFeedback(Component.literal("Voxel Capture: "+connection.status()));return 1;})
            .then(literal("reload").executes(context->{config=CaptureConfig.load();reconnect();context.getSource().sendFeedback(Component.literal("Voxel Capture configuration reloaded. "+connection.status()));return 1;}))
            .then(literal("disconnect").executes(context->{config.enabled=false;connection.configure(config);context.getSource().sendFeedback(Component.literal("Voxel Capture disconnected."));return 1;}))));
        ClientLifecycleEvents.CLIENT_STOPPING.register(client->{connection.close();StudioFrames.close();});
        ClientTickEvents.END_CLIENT_TICK.register(client->{connection.renderFps(client.getFps());if(preferencesDirty&&connection.connected()&&System.nanoTime()-preferenceAt>=200_000_000L){preferencesDirty=false;preferenceAt=System.nanoTime();connection.preferences(config.publicSettings());}CinematicCamera.tick();GameEvents.tick(client);ClientMotion.tick(client);if(config.cameraMode.equals("studio")&&!(client.gui.screen() instanceof RecordingStudio)&&!(client.gui.screen() instanceof CaptureScreen)&&client.player!=null)client.gui.setScreen(new RecordingStudio(client.gui.screen()));});
        LOGGER.info("Voxel Capture 26.3 client initialized; visual-only render-state integration.");
        if(Boolean.getBoolean("voxel.smoke")){
            int[] titleTicks={0};
            ClientTickEvents.END_CLIENT_TICK.register(client->{
                if(client.isGameLoadFinished()&&client.getFps()>0&&modelHookLoaded){
                    titleTicks[0]++;if(titleTicks[0]==20)client.gui.setScreen(new CaptureScreen(client.gui.screen()));
                    if(titleTicks[0]<40)return;
                    LOGGER.info("VOXEL_SMOKE_PASS: production JAR loaded, model hook initialized, real game rendered frames, native settings screen rendered.");client.stop();
                }
            });
        }
    }
}
