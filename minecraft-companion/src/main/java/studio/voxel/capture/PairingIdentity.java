package studio.voxel.capture;
import com.google.gson.*;
import java.net.URI;
import java.nio.file.*;

/** Durable bootstrap secret is written only after native installation approval.
 * Session tokens are received over authenticated loopback and kept in memory. */
public record PairingIdentity(String instanceId,URI origin,String key) {
    public static PairingIdentity load(Path directory){
        try{
            Path file=directory.resolve("voxel-studio-pairing.json");
            if(!Files.isRegularFile(file,LinkOption.NOFOLLOW_LINKS)||Files.size(file)>4096)return null;
            JsonObject data=JsonParser.parseString(Files.readString(file)).getAsJsonObject();
            if(!"voxel-instance-1".equals(data.get("format").getAsString()))return null;
            String id=data.get("instanceId").getAsString(),key=data.get("key").getAsString();URI origin=URI.create(data.get("origin").getAsString());
            if(!id.matches("[a-zA-Z0-9_-]{16,128}")||!key.matches("[a-f0-9]{64}")||!LocalConnection.allowed(origin))return null;
            return new PairingIdentity(id,origin,key);
        }catch(Exception invalid){return null;}
    }
}
