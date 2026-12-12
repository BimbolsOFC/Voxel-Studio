package studio.voxel.capture;
import com.google.gson.JsonObject;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import java.nio.file.*;
import java.net.URI;
import static org.junit.jupiter.api.Assertions.*;

class PairingIdentityTest {
    @TempDir Path directory;
    JsonObject identity(){JsonObject d=new JsonObject();d.addProperty("format","voxel-instance-1");d.addProperty("instanceId","disposable-instance-1234");d.addProperty("origin","http://127.0.0.1:4185");d.addProperty("key","a".repeat(64));return d;}
    void write(JsonObject d)throws Exception{Files.writeString(directory.resolve("voxel-studio-pairing.json"),d.toString());}
    @Test void readsOnlyAnInstalledLocalIdentity()throws Exception{assertNull(PairingIdentity.load(directory));JsonObject d=identity();write(d);assertEquals("disposable-instance-1234",PairingIdentity.load(directory).instanceId());assertEquals(URI.create("http://127.0.0.1:4185"),PairingIdentity.load(directory).origin());}
    @Test void rejectsExternalOriginsCredentialsPathsAndMalformedKeys()throws Exception{for(String origin:new String[]{"https://evil.example:4185","http://localhost.evil.example:4185","http://user:secret@localhost:4185","http://localhost:4185/private","http://localhost:4185?token=x","http://localhost:4185#x"}){JsonObject d=identity();d.addProperty("origin",origin);write(d);assertNull(PairingIdentity.load(directory));}JsonObject d=identity();d.addProperty("key","é".repeat(64));write(d);assertNull(PairingIdentity.load(directory));}
    @Test void oversizedAndInvalidFilesFailClosed()throws Exception{Files.writeString(directory.resolve("voxel-studio-pairing.json"),"x".repeat(4097));assertNull(PairingIdentity.load(directory));Files.writeString(directory.resolve("voxel-studio-pairing.json"),"{}");assertNull(PairingIdentity.load(directory));}
}
