package studio.voxel.capture;
import com.google.gson.*;
import org.joml.Quaternionf;
import org.joml.Vector3f;
import java.util.*;

/** Already-calibrated studio pose; only the Java model basis changes here. */
public final class MotionState {
    private record Joint(Quaternionf previous,long previousAt,Quaternionf current,long received) {}
    public static final Set<String> BONES=Set.of("head","neck","torso","pelvis","leftShoulder","rightShoulder","leftArm","rightArm","leftElbow","rightElbow","leftWrist","rightWrist","leftHip","rightHip","leftLeg","rightLeg","leftKnee","rightKnee","leftAnkle","rightAnkle");
    private final Map<String,Joint> joints=new HashMap<>();
    private Map<String,Float> face=Map.of();
    private long lastValid=0,faceTime=0;
    public int interpolationMillis=50;
    public synchronized boolean accept(JsonObject pose,long now){
        try{
            if(!pose.get("valid").getAsBoolean()||now<0)return false;
            JsonObject rotations=pose.getAsJsonObject("rotation");if(rotations.size()>24)return false;
            Map<String,Quaternionf> parsed=new HashMap<>();
            JsonObject confidence=pose.has("jointConfidence")?pose.getAsJsonObject("jointConfidence"):new JsonObject();
            if(confidence.size()>24)return false;
            for(var entry:confidence.entrySet()){float value=entry.getValue().getAsFloat();if(!Float.isFinite(value)||value<0||value>1)return false;}
            for(var entry:rotations.entrySet()){
                if(!BONES.contains(entry.getKey()))continue;
                JsonArray values=entry.getValue().getAsJsonArray();if(values.size()!=4)return false;
                float[] q=new float[4];float sum=0;
                for(int i=0;i<4;i++){q[i]=values.get(i).getAsFloat();if(!Float.isFinite(q[i])||Math.abs(q[i])>1.01)return false;sum+=q[i]*q[i];}
                if(sum<.001)return false;
                if(confidence.has(entry.getKey())&&confidence.get(entry.getKey()).getAsFloat()<.3f)continue;
                parsed.put(entry.getKey(),new Quaternionf(q[0],-q[1],-q[2],q[3]).normalize());
            }

            Map<String,Float> coefficients=new HashMap<>();
            if(pose.has("face")){
                JsonObject f=pose.getAsJsonObject("face");if(f.size()>96)return false;
                for(var entry:f.entrySet()){if(entry.getKey().equals("_neutral"))continue;
                    float v=entry.getValue().getAsFloat();
                    if(!entry.getKey().matches("[a-zA-Z][a-zA-Z0-9_]{0,63}")||!Float.isFinite(v)||v< -1||v>1)return false;
                    coefficients.put(entry.getKey(),v);
                }
            }
            if(parsed.isEmpty()&&coefficients.isEmpty())return false;if(now<lastValid)return false;
            // Commit only after every field validates; retain two frames per joint.
            parsed.forEach((name,q)->{Joint old=joints.get(name);joints.put(name,new Joint(old==null?q:old.current(),old==null?now:old.received(),q,now));});
            face=Map.copyOf(coefficients);faceTime=lastValid=now;return true;
        }catch(RuntimeException malformed){return false;}
    }
    public synchronized boolean has(String name){return joints.containsKey(name);}
    private static float recovery(long received,long now){float age=Math.max(0,now-received)/1000f;return age<=.35f?1f:(float)Math.exp(-(age-.35f)*5);}
    public synchronized float jointWeight(String name,long now){Joint joint=joints.get(name);return joint==null?0:recovery(joint.received(),now);}
    /** Raw interpolated target. Apply recovery in the blending weight once. */
    public synchronized Quaternionf target(String name,long now){
        Joint j=joints.get(name);if(j==null)return new Quaternionf();long interval=j.received()-j.previousAt();
        float alpha=interval<=0?1:Math.clamp((now-Math.clamp(interpolationMillis,0,200)-j.previousAt())/(float)interval,0,1);
        return new Quaternionf(j.previous()).slerp(j.current(),alpha).normalize();
    }
    /** Missing parent frames fade independently rather than moving child axes forever. */
    public synchronized Quaternionf rotation(String name,long now){return new Quaternionf().slerp(target(name,now),jointWeight(name,now));}
    public synchronized float weight(long now){return lastValid==0?0:recovery(lastValid,now);}
    public synchronized Set<String> faceNames(){return Set.copyOf(face.keySet());}
    public synchronized float face(String key,long now){return face.getOrDefault(key,0f)*recovery(faceTime,now);}
    public synchronized void clear(){joints.clear();face=Map.of();lastValid=faceTime=0;}
    public synchronized JsonObject snapshot(long now){
        JsonObject p=new JsonObject(),r=new JsonObject(),f=new JsonObject();p.addProperty("valid",weight(now)>.01);
        for(String name:BONES)if(jointWeight(name,now)>.01){Quaternionf q=target(name,now);JsonArray a=new JsonArray();a.add(q.x);a.add(-q.y);a.add(-q.z);a.add(q.w);r.add(name,a);}
        face.forEach((name,value)->f.addProperty(name,face(name,now)));p.add("rotation",r);p.add("face",f);return p;
    }
    public static Vector3f angles(Quaternionf rotation){return rotation.getEulerAnglesZYX(new Vector3f());}
}
