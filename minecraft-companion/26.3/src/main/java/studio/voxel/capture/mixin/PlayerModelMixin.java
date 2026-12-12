package studio.voxel.capture.mixin;

import studio.voxel.capture.*;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.player.PlayerModel;
import net.minecraft.client.model.geom.*;
import net.minecraft.client.renderer.entity.state.AvatarRenderState;
import org.joml.*;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import java.util.*;

/** Transforms model parts after vanilla animation; never writes entity state. */
@Mixin(PlayerModel.class)
public abstract class PlayerModelMixin extends HumanoidModel<AvatarRenderState> {
    @Shadow @Final public ModelPart jacket;
    @Shadow @Final public ModelPart leftSleeve;
    @Shadow @Final public ModelPart rightSleeve;
    @Shadow @Final public ModelPart leftPants;
    @Shadow @Final public ModelPart rightPants;
    @Unique private final Map<ModelPart,PartPose> voxel$vanilla=new IdentityHashMap<>();
    protected PlayerModelMixin(ModelPart root){super(root);}
    @Inject(method="<init>",at=@At("TAIL"))
    private void voxel$loaded(ModelPart root,boolean slim,CallbackInfo ci){VoxelClient.modelHookLoaded=true;if(Boolean.getBoolean("voxel.smoke"))VoxelClient.LOGGER.info("VOXEL_MODEL_HOOK_LOADED: 26.3 PlayerModel");}
    @Inject(method="setupAnim(Lnet/minecraft/client/renderer/entity/state/AvatarRenderState;)V",at=@At("HEAD"))
    private void voxel$restore(AvatarRenderState state,CallbackInfo ci){voxel$vanilla.forEach(ModelPart::loadPose);voxel$vanilla.clear();}
    @Unique private Quaternionf voxel$parent(MotionState state,String bone,long now){return new Quaternionf().slerp(state.rotation(bone,now),VoxelClient.config.weights.getOrDefault(bone,1f));}
    @Unique private void voxel$rotate(ModelPart part,Quaternionf target,float weight){
        Quaternionf vanilla=new Quaternionf().rotationZYX(part.zRot,part.yRot,part.xRot);
        Vector3f angles=AnimationBlend.apply(vanilla,target,weight,VoxelClient.config.sensitivity).getEulerAnglesZYX(new Vector3f());
        part.xRot=angles.x;part.yRot=angles.y;part.zRot=angles.z;
    }
    @Unique private void voxel$pivot(ModelPart part,Quaternionf torso,float weight){
        Vector3f relative=new Vector3f(part.x,part.y-12,part.z).rotate(torso).add(0,12,0);
        part.x+=(relative.x-part.x)*weight;part.y+=(relative.y-part.y)*weight;part.z+=(relative.z-part.z)*weight;
    }
    @Unique private void voxel$copy(ModelPart destination,ModelPart source){destination.loadPose(source.storePose());}
    @Inject(method="setupAnim(Lnet/minecraft/client/renderer/entity/state/AvatarRenderState;)V",at=@At("TAIL"))
    private void voxel$apply(AvatarRenderState render,CallbackInfo ci){
        MotionState state=VoxelClient.stateFor(render);if(state==null)return;long now=System.currentTimeMillis();if(state.weight(now)<.005f&&VoxelClient.config.animation.equals("Idle"))return;
        CaptureConfig config=VoxelClient.config;state.interpolationMillis=config.interpolationMillis;
        var player=net.minecraft.client.Minecraft.getInstance().player;
        var activity=new AnimationBlend.Activity(render.isUsingItem,render.swingAnimation>0,render.walkAnimationSpeed>.01f,render.isVisuallySwimming||render.swimAmount>.1f,render.isCrouching,render.isPassenger,player!=null&&!player.onGround());
        for(ModelPart part:new ModelPart[]{head,hat,body,leftArm,rightArm,leftLeg,rightLeg,jacket,leftSleeve,rightSleeve,leftPants,rightPants})voxel$vanilla.put(part,part.storePose());
        Quaternionf pelvis=voxel$parent(state,"pelvis",now),chest=new Quaternionf(pelvis).mul(voxel$parent(state,"torso",now));
        float torsoWeight=AnimationBlend.weight("torso",state.jointWeight("torso",now),activity,config);
        if(state.has("torso"))voxel$rotate(body,new Quaternionf(pelvis).mul(state.target("torso",now)),torsoWeight);
        float pivotWeight=AnimationBlend.weight("torso",1,activity,config);
        voxel$pivot(body,chest,pivotWeight);
        if(state.has("head"))voxel$rotate(head,new Quaternionf(chest).mul(voxel$parent(state,"neck",now)).mul(state.target("head",now)),AnimationBlend.weight("head",state.jointWeight("head",now),activity,config));voxel$pivot(head,chest,pivotWeight);
        if(state.has("leftArm"))voxel$rotate(leftArm,new Quaternionf(chest).mul(voxel$parent(state,"leftShoulder",now)).mul(state.target("leftArm",now)),AnimationBlend.weight("leftArm",state.jointWeight("leftArm",now),activity,config));voxel$pivot(leftArm,chest,pivotWeight);
        if(state.has("rightArm"))voxel$rotate(rightArm,new Quaternionf(chest).mul(voxel$parent(state,"rightShoulder",now)).mul(state.target("rightArm",now)),AnimationBlend.weight("rightArm",state.jointWeight("rightArm",now),activity,config));voxel$pivot(rightArm,chest,pivotWeight);
        if(state.has("leftLeg"))voxel$rotate(leftLeg,new Quaternionf(pelvis).mul(state.target("leftLeg",now)),AnimationBlend.weight("leftLeg",state.jointWeight("leftLeg",now),activity,config));
        if(state.has("rightLeg"))voxel$rotate(rightLeg,new Quaternionf(pelvis).mul(state.target("rightLeg",now)),AnimationBlend.weight("rightLeg",state.jointWeight("rightLeg",now),activity,config));
        String[] clips={"head","torso","leftArm","rightArm","leftLeg","rightLeg"};ModelPart[] parts={head,body,leftArm,rightArm,leftLeg,rightLeg};
        for(int i=0;i<clips.length;i++){Vector3f angles=VisualAnimation.angles(config.animation,clips[i],config.animationAt,now);float amount=AnimationBlend.weight(clips[i],1,activity,config);parts[i].xRot+=angles.x*amount;parts[i].yRot+=angles.y*amount;parts[i].zRot+=angles.z*amount;}
        voxel$copy(hat,head);voxel$copy(jacket,body);voxel$copy(leftSleeve,leftArm);voxel$copy(rightSleeve,rightArm);voxel$copy(leftPants,leftLeg);voxel$copy(rightPants,rightLeg);
    }
}
