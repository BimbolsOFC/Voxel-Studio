package studio.voxel.capture;
import com.google.gson.*;
import org.junit.jupiter.api.Test;
import org.joml.Quaternionf;
import java.net.URI;
import static org.junit.jupiter.api.Assertions.*;
class MotionStateTest {
    private JsonObject pose(String rotations){return JsonParser.parseString("{\"valid\":true,\"rotation\":"+rotations+",\"face\":{\"jawOpen\":0.7}}").getAsJsonObject();}
    @Test void transformsCoordinatesAndNormalizes(){MotionState state=new MotionState();assertTrue(state.accept(pose("{\"head\":[0.2,0.3,0.4,0.8]}"),1000));Quaternionf q=state.rotation("head",1000);assertTrue(q.x>0);assertTrue(q.y<0);assertTrue(q.z<0);assertEquals(1,q.lengthSquared(),.0001);}
    @Test void rejectsMalformedQuaternionAndUnauthorizedHosts(){MotionState state=new MotionState();assertFalse(state.accept(pose("{\"head\":[0,0,0,0]}"),1000));assertFalse(state.accept(pose("{\"head\":[5,0,0,1]}"),1000));assertFalse(LocalConnection.allowed(URI.create("http://example.com:4185")));assertFalse(LocalConnection.allowed(URI.create("http://localhost.example.com:4185")));assertTrue(LocalConnection.allowed(URI.create("http://localhost:4185")));}
    @Test void jointsHoldThenRecoverSeparately(){MotionState state=new MotionState();state.accept(pose("{\"leftArm\":[0.7,0,0,0.7]}"),1000);Quaternionf held=state.rotation("leftArm",1200);assertTrue(held.x>.6);state.accept(pose("{\"head\":[0,0,0,1]}"),2000);assertTrue(Math.abs(state.rotation("leftArm",3000).x)<.001);assertTrue(state.weight(2000)>.99);}
    @Test void invalidPacketsDoNotRefreshTrackingLoss(){MotionState state=new MotionState();state.accept(pose("{\"head\":[0,0,0,1]}"),1000);JsonObject lost=pose("{}");lost.addProperty("valid",false);assertFalse(state.accept(lost,5000));assertTrue(state.weight(5000)<.001);}
}
