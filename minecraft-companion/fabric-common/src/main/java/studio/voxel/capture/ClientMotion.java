package studio.voxel.capture;
import com.google.gson.*;
import net.fabricmc.fabric.api.client.networking.v1.*;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;
import java.util.*;
/** No packets are sent on vanilla servers or before both sides approve protocol 3. */
public final class ClientMotion {
    private record Remote(UUID id,MotionState state,long received){}
    private static final Map<Integer,Remote> remote=new HashMap<>();
    private static boolean offered=false,negotiated=false,lastConsent=false,stopped=true;private static long lastSend=0,lastConsentAt=0;private static String dimension="";
    private static void send(String kind,JsonObject data){data.addProperty("kind",kind);data.addProperty("protocol",PoseWire.PROTOCOL);ClientPlayNetworking.send(new MotionPayload(data.toString()));}
    public static void register(){
        ClientPlayConnectionEvents.DISCONNECT.register((handler,client)->{remote.clear();offered=negotiated=lastConsent=false;CinematicCamera.serverAllows=false;});
        ClientPlayNetworking.registerGlobalReceiver(MotionPayload.TYPE,(payload,context)->{
            try{var m=JsonParser.parseString(payload.data()).getAsJsonObject();if(m.get("protocol").getAsInt()!=PoseWire.PROTOCOL)return;String kind=m.get("kind").getAsString();
                if(kind.equals("offer")){offered=m.get("enabled").getAsBoolean();CinematicCamera.serverAllows=m.get("cameras").getAsBoolean();negotiated=false;lastConsent=false;lastConsentAt=0;}
                if(kind.equals("accepted")&&VoxelClient.config.multiplayerConsent&&offered)negotiated=true;
                if(kind.equals("clear")){UUID sender=UUID.fromString(m.get("sender").getAsString());remote.values().removeIf(r->r.id().equals(sender));}
                if(kind.equals("pose")&&negotiated&&VoxelClient.config.multiplayerConsent){int entityId=m.get("entityId").getAsInt();UUID sender=UUID.fromString(m.get("sender").getAsString());var entity=context.client().level.getEntity(entityId);if(entity==null||!entity.getUUID().equals(sender)||entity==context.player())return;var old=remote.get(entityId);if(old==null&&remote.size()>=64)return;MotionState state=old!=null&&old.id().equals(sender)?old.state():new MotionState();long now=System.currentTimeMillis();if(state.accept(PoseWire.sanitize(m.getAsJsonObject("pose")),now))remote.put(entityId,new Remote(sender,state,now));}
            }catch(RuntimeException invalid){}
        });
    }
    public static void tick(Minecraft client){
        if(client.player==null||client.level==null||!ClientPlayNetworking.canSend(MotionPayload.TYPE))return;
        var c=VoxelClient.config;long now=System.currentTimeMillis();String current=client.level.dimension().identifier().toString();if(!dimension.equals(current)){dimension=current;remote.clear();}
        remote.entrySet().removeIf(e->now-e.getValue().received()>2500||client.level.getEntity(e.getKey())==null);
        boolean consent=c.multiplayerConsent&&c.enabled;
        if(offered&&(lastConsent!=consent||consent&&now-lastConsentAt>2000)){JsonObject m=new JsonObject();m.addProperty("consent",consent);send("consent",m);lastConsent=consent;lastConsentAt=now;if(!consent){negotiated=false;remote.clear();}}
        if(!consent||!negotiated)return;
        if(now-lastSend<1000/((c.lowPerformance||client.getWindow().isIconified())?Math.min(10,c.updateRate):c.updateRate))return;lastSend=now;
        if(VoxelClient.LOCAL.weight(now)<.01f){if(!stopped){send("stop",new JsonObject());stopped=true;}return;}
        JsonObject data=new JsonObject();data.add("pose",PoseWire.sanitize(VoxelClient.LOCAL.snapshot(now)));send("pose",data);stopped=false;
    }
    public static MotionState stateFor(AvatarRenderState render){var c=VoxelClient.config;if(!c.enabled||!c.multiplayerConsent)return null;Remote r=remote.get(render.id);return r==null?null:r.state();}
}
