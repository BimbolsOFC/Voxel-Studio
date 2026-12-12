package studio.voxel.capture;
import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import net.fabricmc.fabric.api.networking.v1.*;
import net.fabricmc.fabric.api.event.lifecycle.v1.*;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerPlayer;
import java.nio.file.*;
import java.util.*;
/** Optional server relay, with identity derived solely from the authenticated connection. */
public final class ServerMotion {
    public static final class Settings {public boolean enabled=false,allowCinematicCameras=false;public int maximumRate=20,distance=48,maximumPlayers=32;}
    private static Settings settings=new Settings();
    private static final Map<UUID,Peer> peers=new HashMap<>();
    private static final class Peer {boolean consent=false;long since=0,last=0;int count=0;JsonObject pending;String dimension="";final Set<UUID> viewers=new HashSet<>();final Map<UUID,Long> sentAt=new HashMap<>();}
    private static void send(ServerPlayer p,JsonObject message){if(ServerPlayNetworking.canSend(p,MotionPayload.TYPE))ServerPlayNetworking.send(p,new MotionPayload(message.toString()));}
    private static JsonObject message(String kind){JsonObject m=new JsonObject();m.addProperty("kind",kind);m.addProperty("protocol",PoseWire.PROTOCOL);return m;}
    public static void register(){
        ServerLifecycleEvents.SERVER_STARTING.register(server->{peers.clear();settings=new Settings();try{Path file=FabricLoader.getInstance().getConfigDir().resolve("voxel-capture-server.json");if(Files.exists(file)&&Files.size(file)<4096){settings=new Gson().fromJson(Files.readString(file),Settings.class);if(settings==null)settings=new Settings();}else if(!Files.exists(file))Files.writeString(file,new GsonBuilder().setPrettyPrinting().create().toJson(settings));}catch(Exception invalid){settings=new Settings();}settings.maximumRate=Math.clamp(settings.maximumRate,5,30);settings.distance=Math.clamp(settings.distance,8,64);settings.maximumPlayers=Math.clamp(settings.maximumPlayers,1,64);});
        ServerPlayConnectionEvents.JOIN.register((handler,sender,server)->{JsonObject offer=message("offer");offer.addProperty("enabled",settings.enabled);offer.addProperty("cameras",settings.allowCinematicCameras);send(handler.player,offer);});
        ServerPlayConnectionEvents.DISCONNECT.register((handler,server)->remove(handler.player.getUUID(),server));
        ServerLifecycleEvents.SERVER_STOPPED.register(server->peers.clear());
        ServerPlayNetworking.registerGlobalReceiver(MotionPayload.TYPE,(payload,context)->{
            if(!settings.enabled||payload.data().length()>PoseWire.MAX)return;ServerPlayer player=context.player();UUID id=player.getUUID();
            Peer peer=peers.get(id);if(peer==null){if(peers.size()>=settings.maximumPlayers)return;peer=new Peer();peers.put(id,peer);}
            long now=System.nanoTime();if(now-peer.since>=1_000_000_000L){peer.since=now;peer.count=0;}if(++peer.count>settings.maximumRate+5)return;
            try{JsonObject m=JsonParser.parseString(payload.data()).getAsJsonObject();if(m.get("protocol").getAsInt()!=PoseWire.PROTOCOL)return;String kind=m.get("kind").getAsString();
                if(kind.equals("consent")){boolean consent=m.get("consent").getAsBoolean();if(!consent){remove(id,context.server());return;}peer.consent=true;peer.last=now;JsonObject accepted=message("accepted");accepted.addProperty("cameras",settings.allowCinematicCameras);send(player,accepted);return;}
                if(kind.equals("stop")){clearViews(id,peer,context.server());peer.pending=null;return;}
                if(kind.equals("pose")&&peer.consent){peer.pending=PoseWire.sanitize(m.getAsJsonObject("pose"));peer.last=now;}
            }catch(RuntimeException invalid){}
        });
        ServerTickEvents.END_SERVER_TICK.register(ServerMotion::tick);
    }
    private static void clearViews(UUID id,Peer peer,MinecraftServer server){JsonObject clear=message("clear");clear.addProperty("sender",id.toString());for(UUID viewer:peer.viewers){var player=server.getPlayerList().getPlayer(viewer);if(player!=null)send(player,clear);}peer.viewers.clear();peer.sentAt.clear();}
    private static void remove(UUID id,MinecraftServer server){Peer peer=peers.remove(id);if(peer!=null)clearViews(id,peer,server);for(Peer other:peers.values())other.viewers.remove(id);}
    private static void tick(MinecraftServer server){
        if(!settings.enabled)return;long now=System.nanoTime();for(UUID id:new ArrayList<>(peers.keySet())){
            Peer peer=peers.get(id);ServerPlayer source=server.getPlayerList().getPlayer(id);if(source==null||now-peer.last>5_000_000_000L){remove(id,server);continue;}
            String dimension=source.level().dimension().identifier().toString();if(!peer.dimension.equals(dimension)){clearViews(id,peer,server);peer.dimension=dimension;peer.pending=null;}
            Set<UUID> next=new HashSet<>();
            for(var entry:peers.entrySet())if(!entry.getKey().equals(id)&&entry.getValue().consent){ServerPlayer target=server.getPlayerList().getPlayer(entry.getKey());if(target==null||!PoseWire.nearby(dimension,target.level().dimension().identifier().toString(),source.distanceToSqr(target),settings.distance))continue;next.add(entry.getKey());
                double range=source.distanceToSqr(target);long spacing=range>32*32?200_000_000L:range>16*16?100_000_000L:50_000_000L;
                if(peer.pending!=null&&now-peer.sentAt.getOrDefault(entry.getKey(),0L)>=spacing){peer.sentAt.put(entry.getKey(),now);JsonObject packet=message("pose");packet.addProperty("sender",id.toString());packet.addProperty("entityId",source.getId());packet.add("pose",peer.pending);send(target,packet);}
            }
            for(UUID viewer:new HashSet<>(peer.viewers))if(!next.contains(viewer)){JsonObject clear=message("clear");clear.addProperty("sender",id.toString());var target=server.getPlayerList().getPlayer(viewer);if(target!=null)send(target,clear);}
            peer.viewers.clear();peer.viewers.addAll(next);peer.sentAt.keySet().retainAll(next);peer.pending=null;
        }
    }
}
