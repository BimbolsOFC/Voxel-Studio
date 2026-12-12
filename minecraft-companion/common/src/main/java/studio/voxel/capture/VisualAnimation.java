package studio.voxel.capture;
import org.joml.Vector3f;
/** Small visual reaction clips, independent of entity/gameplay state. */
public final class VisualAnimation {
    public static Vector3f angles(String animation,String bone,long started,long now){
        double t=(now-started)/1000d;if(started<=0||t<0||(!animation.equals("Dance")&&t>4))return new Vector3f();float envelope=(float)Math.min(1,Math.min(t/.2,(4-t)/.3));if(animation.equals("Dance"))envelope=(float)Math.min(1,t/.3);envelope=Math.max(0,envelope);
        Vector3f v=new Vector3f();switch(animation){
            case "Wave"->{if(bone.equals("rightArm"))v.set(-2.2f,0,(float)Math.sin(t*9)*.35f-.3f);}
            case "Dance"->{if(bone.equals("torso"))v.set(0,(float)Math.sin(t*3)*.2f,(float)Math.sin(t*5)*.12f);if(bone.endsWith("Arm"))v.set((float)Math.sin(t*5)*.6f,0,bone.startsWith("left")?-.5f:.5f);}
            case "Laugh"->{if(bone.equals("torso"))v.x=(float)Math.sin(t*13)*.08f;}
            case "Surprise"->{if(bone.endsWith("Arm"))v.set(-1.3f,0,bone.startsWith("left")?-.6f:.6f);}
        }return v.mul(envelope);
    }
}
