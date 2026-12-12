package studio.voxel.capture;
import com.google.gson.*;
import java.nio.charset.StandardCharsets;
/** Invoked by the local Node test harness. Session credentials enter on stdin. */
public final class RelaySmoke {
    public static void main(String[] args)throws Exception{
        JsonObject input=JsonParser.parseString(new String(System.in.readAllBytes(),StandardCharsets.UTF_8)).getAsJsonObject();CaptureConfig config=new CaptureConfig();config.url=input.get("url").getAsString();config.token=input.get("token").getAsString();config.enabled=true;MotionState state=new MotionState();
        try(LocalConnection connection=new LocalConnection(state)){connection.configure(config);long end=System.currentTimeMillis()+10000;while(System.currentTimeMillis()<end){if(state.has("leftElbow")&&state.has("head")){if(state.rotation("head",System.currentTimeMillis()).x<=0)throw new IllegalStateException("Incorrect coordinate conversion");System.out.println("PASS: Java companion authenticated and received the live pose");return;}Thread.sleep(40);}throw new IllegalStateException("No pose received: "+connection.status());}
    }
}
