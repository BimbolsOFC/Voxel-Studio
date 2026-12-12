package studio.voxel.capture;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.Flow;
import java.io.IOException;
/** Java 21+ bounded response subscriber; stops allocation at the declared limit. */
public final class BoundedBody implements HttpResponse.BodySubscriber<String> {
    private final HttpResponse.BodySubscriber<String> delegate=HttpResponse.BodySubscribers.ofString(java.nio.charset.StandardCharsets.UTF_8);private Flow.Subscription subscription;private long received;private boolean finished;
    @Override public CompletionStage<String> getBody(){return delegate.getBody();}
    @Override public void onSubscribe(Flow.Subscription value){subscription=value;delegate.onSubscribe(value);}
    @Override public void onNext(List<ByteBuffer> buffers){if(finished)return;for(ByteBuffer b:buffers)received+=b.remaining();if(received>8192){finished=true;subscription.cancel();delegate.onError(new IOException("Pairing response limit exceeded"));}else delegate.onNext(buffers);}
    @Override public void onError(Throwable error){if(!finished){finished=true;delegate.onError(error);}}
    @Override public void onComplete(){if(!finished){finished=true;delegate.onComplete();}}
}
