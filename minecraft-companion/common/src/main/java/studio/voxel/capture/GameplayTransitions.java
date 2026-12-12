package studio.voxel.capture;
import java.util.*;
/** Deterministic local observations; first join establishes a baseline. */
public final class GameplayTransitions {
    public record Observation(int entityId,float health,boolean dead,boolean water,boolean sleeping,int diamonds,String dimension,String biome,boolean active){}
    public record Event(String name,String detail,String value){}
    private Observation previous;private long lastActivity;private boolean afk;
    public void reset(){previous=null;afk=false;lastActivity=0;}
    public List<Event> step(Observation o,long now){
        List<Event> events=new ArrayList<>();
        if(previous==null){previous=o;lastActivity=now;return events;}
        var p=previous;
        if(o.health()<p.health()&&!p.dead()&&o.entityId()==p.entityId())events.add(new Event("damage",null,null));
        if(o.dead()&&!p.dead())events.add(new Event("death",null,null));
        if(!o.dead()&&(p.dead()||o.entityId()!=p.entityId()))events.add(new Event("respawn",null,null));
        if(o.diamonds()>p.diamonds())events.add(new Event("diamonds",null,null));
        if(o.water()&&!p.water())events.add(new Event("water",null,null));
        if(o.sleeping()&&!p.sleeping())events.add(new Event("sleep",null,null));
        if(!o.dimension().equals(p.dimension()))events.add(new Event("dimension","dimension",o.dimension()));
        if(!o.biome().equals(p.biome()))events.add(new Event("biome","biome",o.biome()));
        if(o.active()){lastActivity=now;if(afk){afk=false;events.add(new Event("resume",null,null));}}
        else if(!afk&&now-lastActivity>=60_000){afk=true;events.add(new Event("afk",null,null));}
        previous=o;return events;
    }
}
