package studio.voxel.capture;
import com.terraformersmc.modmenu.api.*;
public final class ModMenuBridge implements ModMenuApi {
    @Override public ConfigScreenFactory<?> getModConfigScreenFactory(){return CaptureScreen::new;}
}
