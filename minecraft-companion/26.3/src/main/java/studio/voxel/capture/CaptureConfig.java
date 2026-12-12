package studio.voxel.capture;
import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import java.nio.file.*;
import java.util.*;

public final class CaptureConfig {
    public static final String MINECRAFT_VERSION="26.3";
    public String url="http://localhost:4185",token="";
    public boolean enabled=false,cpmLayers=true,headTracking=true,bodyTracking=true,faceTracking=true,reactiveExpressions=true;
    public boolean disableWhileUsingItems=true,multiplayerConsent=false,lowPerformance=false;
    public float sensitivity=1,blendingStrength=.9f;
    public int updateRate=20,interpolationMillis=50;
    public String animationPriority="balanced",expression="Auto",mouthMode="combined";
    public boolean lipSync=true;public String animation="Idle";public long animationAt=0;
    public float facialIntensity=1;
    public String cameraMode="gameplay",cameraPreset="full",studioBackground="studio",studioColor="#252933",studioIdle="vanilla";
    public float cameraFov=45,cameraDistance=3,cameraSmoothing=.3f,studioLight=1,studioX=0,studioY=0;
    public Map<String,Float> weights=new HashMap<>(Map.of("head",1f,"neck",1f,"torso",.8f,"pelvis",.6f,"leftArm",.7f,"rightArm",.7f,"leftLeg",.45f,"rightLeg",.45f));
    public Map<String,String> cpmMappings=new HashMap<>();
    public void validate(){
        if(url==null)url="http://localhost:4185";if(token==null)token="";
        sensitivity=Float.isFinite(sensitivity)?Math.clamp(sensitivity,.1f,2f):1;
        blendingStrength=Float.isFinite(blendingStrength)?Math.clamp(blendingStrength,0,1):.9f;
        updateRate=Math.clamp(updateRate,5,30);interpolationMillis=Math.clamp(interpolationMillis,0,200);
        if(animationPriority==null||!Set.of("balanced","vanilla","tracking").contains(animationPriority))animationPriority="balanced";
        if(!Set.of("gameplay","front","third","shoulder","orbit","fixed","studio").contains(cameraMode==null?"":cameraMode))cameraMode="gameplay";
        if(!Set.of("portrait","full","wide").contains(cameraPreset==null?"":cameraPreset))cameraPreset="full";
        if(!Set.of("studio","green","transparent","color").contains(studioBackground==null?"":studioBackground))studioBackground="studio";
        if(studioColor==null||!studioColor.matches("#[a-fA-F0-9]{6}"))studioColor="#252933";
        if(!Set.of("vanilla","still","turntable").contains(studioIdle==null?"":studioIdle))studioIdle="vanilla";
        cameraFov=bounded(cameraFov,25,100,45);cameraDistance=bounded(cameraDistance,.8f,6,3);cameraSmoothing=bounded(cameraSmoothing,0,1,.3f);studioLight=bounded(studioLight,.2f,2,1);studioX=bounded(studioX,-1,1,0);studioY=bounded(studioY,-1,1,0);facialIntensity=bounded(facialIntensity,0,4,1);
        if(!Set.of("combined","face","microphone").contains(mouthMode==null?"":mouthMode))mouthMode="combined";
        if(!Set.of("Auto","Neutral","Happy","Angry","Sad","Surprised","Confused","Embarrassed","Laughing","Sleeping").contains(expression==null?"":expression))expression="Auto";
        if(!Set.of("Idle","Wave","Dance","Laugh","Surprise","Imported").contains(animation==null?"":animation))animation="Idle";
        if(weights==null)weights=new HashMap<>();weights.entrySet().removeIf(e->!MotionState.BONES.contains(e.getKey())||e.getValue()==null||!Float.isFinite(e.getValue()));weights.replaceAll((k,v)->Math.clamp(v,0,1));
        if(cpmMappings==null||cpmMappings.size()>128)cpmMappings=new HashMap<>();cpmMappings.entrySet().removeIf(e->e.getKey().length()>64||e.getValue()==null||!e.getValue().matches("[a-zA-Z0-9_.-]{1,64}"));
    }
    private static float bounded(float v,float min,float max,float fallback){return Float.isFinite(v)?Math.clamp(v,min,max):fallback;}
    public JsonObject publicSettings(){JsonObject result=new Gson().toJsonTree(this).getAsJsonObject();result.remove("url");result.remove("token");return result;}
    public CaptureConfig updated(JsonObject input){
        if(input.size()>48)throw new IllegalArgumentException("Too many settings");
        var gson=new Gson();JsonObject merged=gson.toJsonTree(this).getAsJsonObject();
        for(String name:Set.of("enabled","cpmLayers","headTracking","bodyTracking","faceTracking","reactiveExpressions","disableWhileUsingItems","multiplayerConsent","lowPerformance","sensitivity","blendingStrength","updateRate","interpolationMillis","animationPriority","weights","cpmMappings","lipSync","mouthMode","expression","facialIntensity","cameraMode","cameraPreset","cameraFov","cameraDistance","cameraSmoothing","studioBackground","studioColor","studioLight","studioX","studioY","studioIdle","animation","animationAt"))if(input.has(name))merged.add(name,input.get(name));
        CaptureConfig next=gson.fromJson(merged,CaptureConfig.class);next.validate();return next;
    }
    static Path filename(){return FabricLoader.getInstance().getConfigDir().resolve("voxel-capture.json");}
    public static CaptureConfig load(){
        Path file=filename();var gson=new GsonBuilder().setPrettyPrinting().create();
        try{if(Files.exists(file)){if(Files.size(file)>65536)throw new IllegalArgumentException("Configuration too large");CaptureConfig c=gson.fromJson(Files.readString(file),CaptureConfig.class);if(c!=null){c.validate();return c;}}CaptureConfig c=new CaptureConfig();c.save();return c;}
        catch(Exception error){VoxelClient.LOGGER.warn("Cannot read Voxel Capture configuration: {}",error.getClass().getSimpleName());return new CaptureConfig();}
    }
    public void save(){try{validate();Path file=filename(),temporary=file.resolveSibling(file.getFileName()+".tmp");Files.createDirectories(file.getParent());Files.writeString(temporary,new GsonBuilder().setPrettyPrinting().create().toJson(this));Files.move(temporary,file,StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);}catch(Exception error){VoxelClient.LOGGER.warn("Cannot save Voxel Capture settings: {}",error.getClass().getSimpleName());}}
}
