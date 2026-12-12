package studio.voxel.capture.mixin;
import studio.voxel.capture.*;
import net.minecraft.client.model.*;
import net.minecraft.client.render.entity.model.*;
import net.minecraft.entity.LivingEntity;
import org.joml.*;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import java.util.*;
/** Model transforms only. Saved vanilla transforms are restored before the next entity. */
@Mixin(PlayerEntityModel.class)
public abstract class PlayerModelMixin<T extends LivingEntity> extends BipedEntityModel<T> {
    @Shadow @Final public ModelPart jacket;
    @Shadow @Final public ModelPart leftSleeve;
    @Shadow @Final public ModelPart rightSleeve;
    @Shadow @Final public ModelPart leftPants;
    @Shadow @Final public ModelPart rightPants;
    @Unique private final Map<ModelPart,ModelTransform> voxel$vanilla=new IdentityHashMap<>();
    protected PlayerModelMixin(ModelPart root){super(root);}
    @Inject(method="setAngles",at=@At("HEAD"))
    private void voxel$restore(T entity,float a,float b,float c,float d,float e,CallbackInfo ci){voxel$vanilla.forEach(ModelPart::setTransform);voxel$vanilla.clear();}
    @Unique private void voxel$rotate(ModelPart part,Quaternionf target,float weight){Vector3f angles=AnimationBlend.apply(new Quaternionf().rotationZYX(part.roll,part.yaw,part.pitch),target,weight,VoxelClient.config.sensitivity).getEulerAnglesZYX(new Vector3f());part.pitch=angles.x;part.yaw=angles.y;part.roll=angles.z;}
    @Unique private void voxel$pivot(ModelPart part,Quaternionf torso,float weight){Vector3f relative=new Vector3f(part.pivotX,part.pivotY-12,part.pivotZ).rotate(torso).add(0,12,0);part.pivotX+=(relative.x-part.pivotX)*weight;part.pivotY+=(relative.y-part.pivotY)*weight;part.pivotZ+=(relative.z-part.pivotZ)*weight;}
    @Inject(method="setAngles",at=@At("TAIL"))
    private void voxel$apply(T entity,float a,float b,float c,float d,float e,CallbackInfo ci){
        MotionState state=VoxelClient.stateFor(entity);if(state==null)return;long now=System.currentTimeMillis();float weight=state.weight(now);if(weight<.005f)return;var config=VoxelClient.config;var activity=new AnimationBlend.Activity(entity.isUsingItem(),entity.handSwinging,b>.01f,entity.isSwimming(),entity.isSneaking(),entity.hasVehicle(),!entity.isOnGround());
        for(ModelPart part:new ModelPart[]{head,hat,body,leftArm,rightArm,leftLeg,rightLeg,jacket,leftSleeve,rightSleeve,leftPants,rightPants})voxel$vanilla.put(part,part.getTransform());
        Quaternionf pelvis=state.rotation("pelvis",now),chest=new Quaternionf(pelvis).mul(state.target("torso",now));
        if(state.has("torso")||state.has("pelvis")){voxel$rotate(body,chest,AnimationBlend.weight("torso",state.jointWeight("torso",now),activity,config));voxel$pivot(body,chest,weight);}
        if(state.has("head"))voxel$rotate(head,new Quaternionf(chest).mul(state.rotation("neck",now)).mul(state.target("head",now)),AnimationBlend.weight("head",state.jointWeight("head",now),activity,config));voxel$pivot(head,chest,weight);
        if(state.has("leftArm"))voxel$rotate(leftArm,new Quaternionf(chest).mul(state.rotation("leftShoulder",now)).mul(state.target("leftArm",now)),AnimationBlend.weight("leftArm",state.jointWeight("leftArm",now),activity,config));voxel$pivot(leftArm,chest,weight);
        if(state.has("rightArm"))voxel$rotate(rightArm,new Quaternionf(chest).mul(state.rotation("rightShoulder",now)).mul(state.target("rightArm",now)),AnimationBlend.weight("rightArm",state.jointWeight("rightArm",now),activity,config));voxel$pivot(rightArm,chest,weight);
        if(state.has("leftLeg"))voxel$rotate(leftLeg,new Quaternionf(pelvis).mul(state.target("leftLeg",now)),AnimationBlend.weight("leftLeg",state.jointWeight("leftLeg",now),activity,config));if(state.has("rightLeg"))voxel$rotate(rightLeg,new Quaternionf(pelvis).mul(state.target("rightLeg",now)),AnimationBlend.weight("rightLeg",state.jointWeight("rightLeg",now),activity,config));
        hat.copyTransform(head);jacket.copyTransform(body);leftSleeve.copyTransform(leftArm);rightSleeve.copyTransform(rightArm);leftPants.copyTransform(leftLeg);rightPants.copyTransform(rightLeg);
    }
}
