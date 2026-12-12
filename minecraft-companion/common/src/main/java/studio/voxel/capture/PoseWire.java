package studio.voxel.capture;
import com.google.gson.*;
/** Allowlist exporter: no position, audio, images, identifiers or local settings. */
public final class PoseWire {
    public static final int PROTOCOL=3,MAX=8192;
    public static JsonObject sanitize(JsonObject input){
        if(input==null||input.toString().length()>MAX)throw new IllegalArgumentException("Payload limit");
        JsonObject rotations=input.getAsJsonObject("rotation"),faces=input.has("face")?input.getAsJsonObject("face"):new JsonObject();
        if(rotations.size()>20||faces.size()>96)throw new IllegalArgumentException("Channel limit");
        JsonObject r=new JsonObject(),f=new JsonObject();
        for(var e:rotations.entrySet()){
            if(!MotionState.BONES.contains(e.getKey()))throw new IllegalArgumentException("Unknown joint");var a=e.getValue().getAsJsonArray();if(a.size()!=4)throw new IllegalArgumentException("Quaternion length");float sum=0;float[] q=new float[4];for(int i=0;i<4;i++){q[i]=a.get(i).getAsFloat();if(!Float.isFinite(q[i])||Math.abs(q[i])>1.01f)throw new IllegalArgumentException("Quaternion bounds");sum+=q[i]*q[i];}if(sum<.001f)throw new IllegalArgumentException("Zero quaternion");JsonArray normalized=new JsonArray();for(float value:q)normalized.add(value/(float)Math.sqrt(sum));r.add(e.getKey(),normalized);
        }

        for(var e:faces.entrySet()){if(e.getKey().equals("_neutral"))continue;float value=e.getValue().getAsFloat();if(!e.getKey().matches("[a-zA-Z][a-zA-Z0-9_]{0,63}")||!Float.isFinite(value)||value< -1||value>1)throw new IllegalArgumentException("Face bounds");f.addProperty(e.getKey(),value);}
        if(r.isEmpty()&&f.isEmpty())throw new IllegalArgumentException("Empty pose");JsonObject out=new JsonObject();out.addProperty("valid",true);out.add("rotation",r);out.add("face",f);return out;
    }
    public static boolean nearby(String sourceDimension,String targetDimension,double distanceSquared,int maximumDistance){return sourceDimension.equals(targetDimension)&&Double.isFinite(distanceSquared)&&distanceSquared>=0&&distanceSquared<=maximumDistance*(double)maximumDistance;}
}
