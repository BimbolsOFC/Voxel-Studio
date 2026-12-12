package studio.voxel.capture;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;
/** Native in-game controls; settings are persisted in the existing companion config. */
public final class CaptureScreen extends Screen {
    private final Screen parent;
    public CaptureScreen(Screen parent){super(Component.literal("Voxel Capture"));this.parent=parent;}
    private void action(String label,int n,Runnable run){int col=n%2,row=n/2;addRenderableWidget(Button.builder(Component.literal(label),button->{run.run();VoxelClient.settingsChanged();rebuildWidgets();}).bounds(width/2-205+col*210,55+row*25,200,20).build());}
    @Override protected void init(){CaptureConfig c=VoxelClient.config;
        action("Motion capture: "+c.enabled,0,()->{c.enabled=!c.enabled;VoxelClient.connection.replaceSettings(c);});
        action("Head / neck: "+c.headTracking,1,()->c.headTracking=!c.headTracking);
        action("Body / limbs: "+c.bodyTracking,2,()->c.bodyTracking=!c.bodyTracking);
        action("Face / CPM: "+c.faceTracking,3,()->c.faceTracking=!c.faceTracking);
        action("Reactive expressions: "+c.reactiveExpressions,4,()->c.reactiveExpressions=!c.reactiveExpressions);
        action(String.format("Sensitivity: %.2f (+.25)",c.sensitivity),5,()->c.sensitivity=c.sensitivity>=2?.25f:c.sensitivity+.25f);
        action(String.format("Blend strength: %.1f (+.1)",c.blendingStrength),6,()->c.blendingStrength=c.blendingStrength>=.99f?0:c.blendingStrength+.1f);
        action("Protect item animations: "+c.disableWhileUsingItems,7,()->c.disableWhileUsingItems=!c.disableWhileUsingItems);
        action("Multiplayer consent: "+c.multiplayerConsent,8,()->c.multiplayerConsent=!c.multiplayerConsent);
        action("Camera: "+c.cameraMode,9,()->CinematicCamera.nextMode());
        action("Camera framing: "+c.cameraPreset,10,()->CinematicCamera.nextPreset());
        action("Recenter head in Voxel Studio",11,()->VoxelClient.connection.action("recenter"));
        action("Emergency tracking disable",12,()->VoxelClient.emergency());
        action("Open isolated recording studio",13,()->{c.cameraMode="studio";minecraft.gui.setScreen(new RecordingStudio(this));});
        action("Animation priority: "+c.animationPriority,14,()->c.animationPriority=c.animationPriority.equals("balanced")?"vanilla":c.animationPriority.equals("vanilla")?"tracking":"balanced");
        action("Done",15,this::onClose);
    }
    @Override public void extractRenderState(GuiGraphicsExtractor graphics,int mouseX,int mouseY,float delta){graphics.fill(0,0,width,height,0xf0181c24);graphics.centeredText(font,title,width/2,18,0xffdce7e1);graphics.centeredText(font,Component.literal(VoxelClient.connection.status()),width/2,35,0xff9ed5b5);super.extractRenderState(graphics,mouseX,mouseY,delta);}
    @Override public void onClose(){minecraft.gui.setScreen(parent);}
    @Override public boolean isPauseScreen(){return false;}
}
