package studio.voxel.capture;
import org.joml.Quaternionf;
/** Per-part policy for model transforms only; no entity or gameplay mutations. */
public final class AnimationBlend {
    public record Activity(boolean usingItem,boolean attacking,boolean walking,boolean swimming,boolean sneaking,boolean sitting,boolean airborne) {}
    public static float weight(String bone,float confidence,Activity a,CaptureConfig c){
        boolean head=bone.equals("head")||bone.equals("neck"),arm=bone.contains("Arm")||bone.contains("Wrist")||bone.contains("Elbow"),leg=bone.contains("Leg")||bone.contains("Knee")||bone.contains("Ankle");
        if(head&&!c.headTracking||!head&&!c.bodyTracking)return 0;
        float w=Math.clamp(confidence,0,1)*c.blendingStrength*c.weights.getOrDefault(bone,head?1f:arm?.7f:leg?.45f:.8f);
        if(arm&&c.disableWhileUsingItems&&(a.usingItem()||a.attacking()))return 0;
        boolean action=arm&&(a.usingItem()||a.attacking())||leg&&(a.walking()||a.airborne()||a.sitting())||a.swimming()||a.sneaking();
        if(action&&c.animationPriority.equals("vanilla"))return 0;
        if(action&&c.animationPriority.equals("balanced"))w*=arm?.25f:leg?.4f:.55f;
        return Math.clamp(w,0,1);
    }
    public static Quaternionf apply(Quaternionf vanilla,Quaternionf tracking,float weight,float sensitivity){
        Quaternionf target=new Quaternionf(tracking).normalize();if(target.w<0)target.set(-target.x,-target.y,-target.z,-target.w);
        float angle=2*(float)Math.acos(Math.clamp(target.w,-1,1)),axisLength=(float)Math.sqrt(target.x*target.x+target.y*target.y+target.z*target.z);
        if(axisLength>.000001f)target.rotationAxis(Math.min((float)Math.PI,angle*sensitivity),target.x/axisLength,target.y/axisLength,target.z/axisLength);
        return new Quaternionf(vanilla).slerp(target,Math.clamp(weight,0,1)).normalize();
    }
}
