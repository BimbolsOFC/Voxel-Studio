package studio.voxel.capture;
import com.google.gson.JsonObject;
import net.minecraft.client.Minecraft;
import net.minecraft.world.item.Items;
import java.util.*;
/** Reads only the local player's observable state; no hidden block/entity scanning. */
public final class GameEvents {
    private static final GameplayTransitions transitions=new GameplayTransitions();
    private static net.minecraft.world.phys.Vec3 position;private static float yaw,pitch;
    private static final Set<String> completed=new HashSet<>();
    public static void send(String event,String key,String value){JsonObject details=new JsonObject();if(key!=null)details.addProperty(key,value);VoxelClient.connection.event(event,details);}
    public static void resetAdvancements(){completed.clear();}
    public static void advancement(String id,boolean done,boolean baseline){if(done&&completed.size()<4096&&completed.add(id)&&!baseline)send("advancement","advancement",id);if(!done)completed.remove(id);}
    public static void tick(Minecraft m){
        var p=m.player;if(p==null||m.level==null){transitions.reset();position=null;completed.clear();return;}
        boolean moving=position==null||p.position().distanceToSqr(position)>.0001||Math.abs(p.getYRot()-yaw)>.1||Math.abs(p.getXRot()-pitch)>.1||!p.input.keyPresses.equals(net.minecraft.world.entity.player.Input.EMPTY)||m.options.keyAttack.isDown()||m.options.keyUse.isDown();
        String dim=m.level.dimension().identifier().toString(),biome=m.level.getBiome(p.blockPosition()).unwrapKey().map(k->k.identifier().toString()).orElse("minecraft:unknown");
        var observation=new GameplayTransitions.Observation(p.getId(),p.getHealth(),p.isDeadOrDying(),p.isInWater(),p.isSleeping(),p.getInventory().countItem(Items.DIAMOND),dim,biome,moving);
        for(var event:transitions.step(observation,System.nanoTime()/1_000_000))send(event.name(),event.detail(),event.value());
        position=p.position();yaw=p.getYRot();pitch=p.getXRot();
    }
}
