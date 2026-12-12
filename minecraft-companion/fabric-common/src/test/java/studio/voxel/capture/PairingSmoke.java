package studio.voxel.capture;
import java.nio.file.Path;

/** Real Java transport against the disposable Node integration relay. */
public final class PairingSmoke {
    public static void main(String[] args)throws Exception{
        MotionState state=new MotionState();CaptureConfig config=new CaptureConfig();config.enabled=true;
        try(LocalConnection connection=new LocalConnection(state,Path.of(args[0]))){
            connection.configure(config);long deadline=System.currentTimeMillis()+20000;
            while(!connection.connected()&&System.currentTimeMillis()<deadline)Thread.sleep(20);
            if(!connection.connected())throw new AssertionError("Pairing did not connect: "+connection.status());
            System.out.println("{\"stage\":\"connected\"}");
            while((!state.has("head")||!Double.isFinite(connection.latencyMs()))&&System.currentTimeMillis()<deadline)Thread.sleep(20);
            if(!state.has("head")||Math.abs(state.target("head",System.currentTimeMillis()).w-1)>.0001||Math.abs(state.face("voxelEyeYLeft",System.currentTimeMillis())+.3f)>.02)throw new AssertionError("Corrected head or signed eye pose changed in transit");
            System.out.println("{\"stage\":\"pose\",\"latencyMs\":"+connection.latencyMs()+"}");
            boolean lost=false;while(System.currentTimeMillis()<deadline){if(!connection.connected())lost=true;if(lost&&connection.connected()){System.out.println("{\"stage\":\"reconnected\"}");return;}Thread.sleep(10);}
            throw new AssertionError("Session expiry did not recover");
        }
    }
}
