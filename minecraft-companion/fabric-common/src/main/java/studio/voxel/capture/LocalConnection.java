package studio.voxel.capture;
import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import java.net.URI;
import java.net.http.*;
import java.nio.ByteBuffer;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Set;
import java.util.ArrayDeque;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;

/** Authenticated nonblocking loopback transport with one outstanding handshake.
 * It receives only the desktop's corrected pose and never accesses a camera. */
public final class LocalConnection implements AutoCloseable {
    private final MotionState state;
    private final Path identityDirectory;
    private final ScheduledExecutorService executor=Executors.newSingleThreadScheduledExecutor(r->{Thread t=new Thread(r,"voxel-local-connection");t.setDaemon(true);return t;});
    private final HttpClient http=HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(4)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final AtomicBoolean connecting=new AtomicBoolean();
    private volatile WebSocket socket;
    private volatile CaptureConfig config;
    private volatile boolean disposed=false,authenticated=false;
    private volatile int generation=0,protocol=2;
    private volatile String status="Disconnected",sessionToken;
    private volatile PairingIdentity identity;
    private volatile long receivedPoses=0,pingId=0,pingStarted=0;
    private volatile long counted=0,rateAt=System.nanoTime(),lastTelemetry=0;
    private volatile double trackingRate=0,latencyMs=Double.NaN;
    private final ArrayDeque<String> outgoing=new ArrayDeque<>();private boolean sending=false;
    private volatile int renderFps=-1;private ScheduledFuture<?> retryTask;
    public Consumer<JsonObject> onSettings=input->{};
    public LocalConnection(MotionState state){this(state,FabricLoader.getInstance().getConfigDir());}
    public LocalConnection(MotionState state,Path identityDirectory){this.state=state;this.identityDirectory=identityDirectory;executor.scheduleAtFixedRate(this::telemetry,1,1,TimeUnit.SECONDS);}
    public String status(){return status;}
    public boolean connected(){return authenticated&&socket!=null;}
    public double latencyMs(){return latencyMs;}
    public double trackingRate(){return trackingRate;}
    public void renderFps(int value){renderFps=Math.max(0,value);}
    public void replaceSettings(CaptureConfig value){config=value;state.interpolationMillis=value.interpolationMillis;if(!value.enabled)state.clear();}
    public synchronized void configure(CaptureConfig value){
        if(disposed)return;generation++;if(retryTask!=null)retryTask.cancel(false);retryTask=null;config=value;config.validate();authenticated=false;sessionToken=null;outgoing.clear();sending=false;latencyMs=Double.NaN;receivedPoses=counted=0;rateAt=System.nanoTime();
        WebSocket old=socket;socket=null;if(old!=null)old.sendClose(WebSocket.NORMAL_CLOSURE,"Reconfigure");state.clear();
        identity=identityDirectory==null?null:PairingIdentity.load(identityDirectory);
        if(!value.enabled&&identity==null){status="Tracking disabled";return;}
        executor.execute(this::connect);
    }
    private boolean active(int epoch){return !disposed&&epoch==generation&&config!=null&&(config.enabled||identity!=null);}
    private void connect(){
        final int epoch=generation;if(!active(epoch)||socket!=null||!connecting.compareAndSet(false,true))return;
        PairingIdentity current=identity;
        if(current!=null){
            status="Requesting local pairing";JsonObject body=new JsonObject();JsonArray protocols=new JsonArray();protocols.add(3);body.add("protocols",protocols);body.addProperty("modVersion","1.3.0");body.addProperty("minecraftVersion",CaptureConfig.MINECRAFT_VERSION);
            HttpRequest request=HttpRequest.newBuilder(current.origin().resolve("/api/minecraft/pair")).timeout(Duration.ofSeconds(5)).header("Authorization","Bearer "+current.key()).header("Origin",current.origin().toString()).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(body.toString())).build();
            http.sendAsync(request,info->new BoundedBody()).whenComplete((response,error)->{
                if(!active(epoch)){connecting.set(false);if(!disposed&&config!=null&&(config.enabled||identity!=null))retry(generation);return;}
                if(error!=null){connecting.set(false);status="Voxel Studio unavailable";retry(epoch);return;}
                try{
                    if(response.statusCode()!=200){status=response.statusCode()==403?"Repair pairing in Voxel Studio":"Pairing unavailable";connecting.set(false);retry(epoch);return;}
                    JsonObject result=JsonParser.parseString(response.body()).getAsJsonObject();String decision=result.get("status").getAsString();
                    if(!decision.equals("approved")){status=decision.equals("disabled")?"Connection disabled in Voxel Studio":"Approve pairing in Voxel Studio";connecting.set(false);retry(epoch);return;}
                    String key=result.get("token").getAsString();if(!key.matches("[a-f0-9]{64}")||result.get("protocol").getAsInt()!=3)throw new IllegalArgumentException("Invalid session");
                    sessionToken=key;open(current.origin(),key,epoch,true);
                }catch(RuntimeException malformed){connecting.set(false);status="Invalid pairing response";retry(epoch);}
            });
        }else{
            try{URI origin=URI.create(config.url);if(!allowed(origin)||!config.token.matches("[a-f0-9]{64}"))throw new IllegalArgumentException();sessionToken=config.token;open(origin,sessionToken,epoch,false);}
            catch(RuntimeException invalid){connecting.set(false);status="Install or repair the companion through Voxel Studio to pair";}
        }
    }
    private void open(URI origin,String key,int epoch,boolean paired){
        try{
            URI address=new URI(origin.getScheme().equals("https")?"wss":"ws",null,origin.getHost(),origin.getPort(),"/relay",null,null);
            status="Connecting";http.newWebSocketBuilder().header("Origin",origin.toString()).connectTimeout(Duration.ofSeconds(5)).buildAsync(address,new Listener(epoch,key,paired)).whenComplete((ws,error)->{connecting.set(false);if(error!=null&&active(epoch)){status="Relay unavailable";retry(epoch);}if(!active(epoch)){if(ws!=null)ws.abort();if(!disposed&&config!=null&&(config.enabled||identity!=null))retry(generation);}});
        }catch(Exception invalid){connecting.set(false);status="Invalid local origin";}
    }
    private synchronized void retry(int epoch){if(active(epoch)&&(retryTask==null||retryTask.isDone()))try{retryTask=executor.schedule(()->{synchronized(LocalConnection.this){retryTask=null;}if(active(epoch))connect();},2,TimeUnit.SECONDS);}catch(RejectedExecutionException ignored){}}
    private synchronized void send(JsonObject message){
        if(!authenticated||socket==null)return;if(outgoing.size()>=8)outgoing.removeFirst();outgoing.addLast(message.toString());drain();
    }
    private synchronized void drain(){
        if(sending||!authenticated||socket==null||outgoing.isEmpty())return;
        int epoch=generation;WebSocket sendingSocket=socket;sending=true;sendingSocket.sendText(outgoing.removeFirst(),true).whenComplete((ws,error)->{synchronized(LocalConnection.this){if(epoch!=generation||socket!=sendingSocket)return;sending=false;if(error!=null){outgoing.clear();WebSocket failed=socket;socket=null;authenticated=false;status="Relay disconnected";if(failed!=null)failed.abort();retry(epoch);return;}drain();}});
    }
    public synchronized void frame(byte[] png,boolean transparent){if(protocol!=3||!connected()||sending||!outgoing.isEmpty()||png.length>393216)return;JsonObject m=new JsonObject();m.addProperty("type","minecraft-frame");m.addProperty("png",java.util.Base64.getEncoder().encodeToString(png));m.addProperty("transparent",transparent);send(m);}
    public void preferences(JsonObject settings){if(protocol!=3||!connected())return;JsonObject m=new JsonObject();m.addProperty("type","minecraft-preferences");m.add("settings",settings);send(m);}
    public void event(String name,JsonObject details){if(protocol!=3||!connected()||!config.reactiveExpressions)return;JsonObject m=new JsonObject();m.addProperty("type","minecraft-event");m.addProperty("event",name);m.add("details",details);send(m);}
    public void action(String name){if(protocol!=3||!connected())return;JsonObject m=new JsonObject();m.addProperty("type","minecraft-action");m.addProperty("action",name);send(m);}
    private void telemetry(){
        if(!connected()||protocol!=3)return;
        long now=System.nanoTime();double elapsed=(now-rateAt)/1_000_000_000d;
        if(elapsed>=1){trackingRate=(receivedPoses-counted)/elapsed;counted=receivedPoses;rateAt=now;}
        JsonObject ping=new JsonObject();ping.addProperty("type","minecraft-ping");ping.addProperty("id",++pingId);pingStarted=now;send(ping);
        if(Double.isFinite(latencyMs)&&renderFps>=0&&now-lastTelemetry>=2_000_000_000L){lastTelemetry=now;JsonObject m=new JsonObject();m.addProperty("type","minecraft-telemetry");m.addProperty("latencyMs",latencyMs);m.addProperty("trackingRate",trackingRate);m.addProperty("renderFps",renderFps);m.addProperty("receivedPoses",receivedPoses);send(m);}
    }
    private final class Listener implements WebSocket.Listener {
        final int epoch;final String key;final boolean paired;final StringBuilder buffer=new StringBuilder();
        Listener(int epoch,String key,boolean paired){this.epoch=epoch;this.key=key;this.paired=paired;}
        @Override public void onOpen(WebSocket ws){if(!active(epoch)){ws.abort();return;}socket=ws;JsonObject auth=new JsonObject();auth.addProperty("type","auth");auth.addProperty("token",key);if(paired){JsonArray versions=new JsonArray();versions.add(3);auth.add("protocols",versions);}ws.sendText(auth.toString(),true);ws.request(1);}
        @Override public CompletionStage<?> onText(WebSocket ws,CharSequence text,boolean last){
            if(!active(epoch)||socket!=ws){ws.abort();return CompletableFuture.completedFuture(null);}
            if(buffer.length()+text.length()>(paired?65536:2*1024*1024)){buffer.setLength(0);ws.abort();return CompletableFuture.completedFuture(null);}buffer.append(text);
            if(last){try{
                JsonObject m=JsonParser.parseString(buffer.toString()).getAsJsonObject();String type=m.get("type").getAsString();
                if(type.equals("ready")){protocol=m.has("protocol")?m.get("protocol").getAsInt():2;if(!"minecraft".equals(m.get("role").getAsString())||(paired?protocol!=3:protocol!=2)){ws.abort();status="Incompatible protocol";}else{authenticated=true;status="Connected";}}
                if(authenticated&&type.equals("pose")&&config.enabled){JsonObject pose=m.getAsJsonObject("pose");if(!config.lipSync&&pose.has("face"))pose.getAsJsonObject("face").addProperty("jawOpen",0);if(m.has("mic")&&config.lipSync){double level=m.get("mic").getAsDouble();if(Double.isFinite(level)&&level>=0&&level<=1&&config.faceTracking&&pose.has("face")){JsonObject face=pose.getAsJsonObject("face");float current=face.has("jawOpen")?face.get("jawOpen").getAsFloat():0;face.addProperty("jawOpen",config.mouthMode.equals("microphone")?level:config.mouthMode.equals("face")?current:Math.max(current,level));}}if(state.accept(pose,System.currentTimeMillis()))receivedPoses++;}
                if(authenticated&&type.equals("minecraft-settings"))onSettings.accept(m.getAsJsonObject("settings"));
                if(authenticated&&type.equals("minecraft-pong")&&m.get("id").getAsLong()==pingId)latencyMs=(System.nanoTime()-pingStarted)/1_000_000d;
            }catch(RuntimeException malformed){}buffer.setLength(0);}ws.request(1);return CompletableFuture.completedFuture(null);
        }
        @Override public CompletionStage<?> onPing(WebSocket ws,ByteBuffer data){ws.request(1);return ws.sendPong(data);}
        @Override public CompletionStage<?> onClose(WebSocket ws,int code,String reason){if(epoch!=generation||socket!=ws)return CompletableFuture.completedFuture(null);socket=null;authenticated=false;synchronized(LocalConnection.this){outgoing.clear();sending=false;}status=code==4003?"Session expired; reconnecting":"Disconnected";sessionToken=null;if(code!=4003||identity!=null)retry(epoch);return CompletableFuture.completedFuture(null);}
        @Override public void onError(WebSocket ws,Throwable error){if(epoch!=generation||socket!=ws)return;socket=null;authenticated=false;synchronized(LocalConnection.this){outgoing.clear();sending=false;}status="Relay disconnected";retry(epoch);}
    }
    @Override public synchronized void close(){disposed=true;generation++;authenticated=false;if(socket!=null)socket.sendClose(WebSocket.NORMAL_CLOSURE,"Client stopped");socket=null;sessionToken=null;outgoing.clear();sending=false;state.clear();executor.shutdownNow();http.shutdownNow();}
    static boolean allowed(URI origin){return ("http".equals(origin.getScheme())||"https".equals(origin.getScheme()))&&Set.of("localhost","127.0.0.1","::1","[::1]").contains(origin.getHost())&&origin.getUserInfo()==null&&origin.getPort()>0&&origin.getPort()<=65535&&(origin.getPath()==null||origin.getPath().isEmpty()||origin.getPath().equals("/"))&&origin.getRawQuery()==null&&origin.getFragment()==null;}
}
