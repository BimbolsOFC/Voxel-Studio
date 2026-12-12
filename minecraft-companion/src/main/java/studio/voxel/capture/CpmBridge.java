package studio.voxel.capture;
import com.tom.cpm.api.*;
import org.joml.Vector3f;
/** Optional CPM value-layer control; no direct .cpmmodel parser. */
public final class CpmBridge implements ICPMPlugin {
    private boolean wasEnabled=false;
    @Override public String getOwnerModId(){return "voxel_capture";}
    @Override public void initCommon(ICommonAPI api){}
    @Override public void initClient(IClientAPI api){
        api.registerClientGameTick(paused->{boolean active=VoxelClient.config.enabled&&VoxelClient.config.cpmLayers;if(!active&&!wasEnabled)return;wasEnabled=active;long now=System.currentTimeMillis();MotionState state=active?VoxelClient.LOCAL:new MotionState();
            for(String bone:new String[]{"leftElbow","rightElbow","leftKnee","rightKnee","leftWrist","rightWrist","torso"}){Vector3f e=MotionState.angles(state.rotation(bone,now));String base="voxel_"+bone.replaceAll("([a-z])([A-Z])","$1_$2").toLowerCase();float[] values={e.x,e.y,e.z};for(int i=0;i<3;i++){String channel=base+"_"+"xyz".charAt(i);int max=api.getAnimationMaxValue(channel);if(max>0)api.playAnimation(channel,Math.round((Math.max(-1,Math.min(1,values[i]/(float)Math.PI))+1)*.5f*max));}}
            for(String name:new String[]{"jawOpen","eyeBlinkLeft","eyeBlinkRight","mouthSmileLeft","mouthSmileRight","browInnerUp"}){String channel="voxel_"+name;int max=api.getAnimationMaxValue(channel);if(max>0)api.playAnimation(channel,Math.round(state.face(name,now)*max));}
        });
    }
}
