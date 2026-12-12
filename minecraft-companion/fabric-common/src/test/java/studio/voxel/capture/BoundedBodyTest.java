package studio.voxel.capture;
import org.junit.jupiter.api.Test;
import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.Flow;
import static org.junit.jupiter.api.Assertions.*;
public class BoundedBodyTest {
 static class Subscription implements Flow.Subscription {boolean canceled;public void request(long amount){}public void cancel(){canceled=true;}}
 @Test void boundedResponsesCompleteNormally(){var body=new BoundedBody();var sub=new Subscription();body.onSubscribe(sub);body.onNext(List.of(ByteBuffer.wrap("{\"status\":\"pending\"}".getBytes())));body.onComplete();assertEquals("{\"status\":\"pending\"}",body.getBody().toCompletableFuture().join());assertFalse(sub.canceled);}
 @Test void oversizedResponsesCancelBeforeBuffering(){var body=new BoundedBody();var sub=new Subscription();body.onSubscribe(sub);body.onNext(List.of(ByteBuffer.allocate(4096)));body.onNext(List.of(ByteBuffer.allocate(4097)));assertTrue(sub.canceled);assertThrows(CompletionException.class,()->body.getBody().toCompletableFuture().join());body.onComplete();}
}
