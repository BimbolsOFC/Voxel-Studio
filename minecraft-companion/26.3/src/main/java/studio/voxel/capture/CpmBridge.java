package studio.voxel.capture;
import com.tom.cpm.api.*;
import org.joml.Vector3f;
import java.util.*;
/** Optional explicit value-layer adapter. A model must provide the mapped layers. */
public final class CpmBridge implements ICPMPlugin {
    private boolean wasEnabled=false;private long refreshed=0;private final Map<String,Integer> neutral=new HashMap<>();private final Map<String,Integer> last=new HashMap<>();
    @Override public String getOwnerModId(){return "voxel_capture";}
    @Override public void initCommon(ICommonAPI api){}
    @Override public void initClient(IClientAPI api){
        api.registerClientGameTick(paused->{var c=VoxelClient.config;boolean active=c.enabled&&c.cpmLayers;if(!active&&!wasEnabled)return;boolean switched=wasEnabled!=active;wasEnabled=active;long now=System.currentTimeMillis();boolean refresh=switched||now-refreshed>=1000;if(refresh)refreshed=now;Set<String> used=new HashSet<>();MotionState state=active?VoxelClient.LOCAL:new MotionState();
            Map<String,Float> channels=channels(state,c,now);
            for(var entry:channels.entrySet()){
                String source=entry.getKey(),defaultLayer=source.startsWith("face.")?"voxel_"+source.substring(5):"voxel_"+source.replaceAll("([a-z])([A-Z])","$1_$2").replace('.','_').toLowerCase();
                String layer=c.cpmMappings.getOrDefault(source,defaultLayer);int max=api.getAnimationMaxValue(layer);if(max<=0)continue;used.add(layer);neutral.put(layer,source.startsWith("face.")&&!source.startsWith("face.voxelEye")?0:Math.round(max*.5f));int value=Math.round(Math.clamp(entry.getValue(),0,1)*max);if(!Objects.equals(last.put(layer,value),value)||refresh)api.playAnimation(layer,value);
            }
            for(String old:new HashSet<>(last.keySet()))if(!used.contains(old)){api.playAnimation(old,neutral.getOrDefault(old,0));last.remove(old);neutral.remove(old);}
        });
    }
    public static Map<String,Float> channels(MotionState state,CaptureConfig c,long now){
        Map<String,Float> values=new HashMap<>();var p=net.minecraft.client.Minecraft.getInstance().player;
        var activity=new AnimationBlend.Activity(p!=null&&p.isUsingItem(),p!=null&&p.isSwinging(),p!=null&&p.getDeltaMovement().horizontalDistanceSqr()>.001,p!=null&&p.isSwimming(),p!=null&&p.isCrouching(),p!=null&&p.isPassenger(),p!=null&&!p.onGround());
        for(String bone:MotionState.BONES){Vector3f e=MotionState.angles(state.target(bone,now));float weight=AnimationBlend.weight(bone,state.jointWeight(bone,now),activity,c);float[] axes={e.x,e.y,e.z};for(int i=0;i<3;i++)values.put(bone+"."+"xyz".charAt(i),.5f+.5f*Math.clamp(axes[i]/(float)Math.PI*c.sensitivity,-1,1)*weight);}
        Set<String> faces=new HashSet<>(List.of("jawOpen","eyeBlinkLeft","eyeBlinkRight","mouthSmileLeft","mouthSmileRight","browInnerUp","eyeLookUpLeft","eyeLookUpRight","eyeLookDownLeft","eyeLookDownRight","voxelEyeXLeft","voxelEyeXRight","voxelEyeYLeft","voxelEyeYRight"));faces.addAll(state.faceNames());faces.addAll(List.of("browDownLeft","browDownRight","mouthFrownLeft","mouthFrownRight","browOuterUpLeft"));for(String mapped:c.cpmMappings.keySet())if(mapped.startsWith("face."))faces.add(mapped.substring(5));
        for(String name:faces){float value=state.face(name,now);value=FaceChannels.value(name,value,c);if(name.startsWith("voxelEye"))value=.5f+.5f*value;values.put("face."+name,Math.clamp(value,0,1));}
        return values;
    }
}
