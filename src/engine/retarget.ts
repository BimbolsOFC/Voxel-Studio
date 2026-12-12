import {Euler,Matrix4,Quaternion,Vector3} from 'three';
import {idlePose} from '../state';
import type {Bone,Landmark,Pose,Q} from '../state';
import {clamp,qarr,vec,splitHead} from './math';
import {ConfidenceLatch} from './quality';
import {hasFacialObservation} from './facial';
import {fingerCurls} from './fingers';
const DOWN=new Vector3(0,-1,0),UP=new Vector3(0,1,0),RIGHT=new Vector3(1,0,0);
export type Observation={world?:Landmark[];screen?:Landmark[];head?:Q;face?:Record<string,number>;hands?:{side:'left'|'right';points:Landmark[]}[];handAspect?:number};
export interface RetargetOptions {threshold:number;legs:boolean;arms:boolean;body:boolean;head:boolean;armWidth:number}
const mean=(a:Vector3,b:Vector3)=>a.clone().add(b).multiplyScalar(.5);
const visible=(l:Landmark|undefined,threshold:number)=>!!l&&Number.isFinite(l.x+l.y+l.z)&&(l.visibility??1)>=threshold&&(l.presence??1)>=threshold;
/** Frames use anatomical left +X, up +Y, and the player's front +Z. */
export function bodyFrame(world:Landmark[],screen:Landmark[],threshold:number,tracked=(i:number)=>visible(screen[i],threshold)):Quaternion|undefined {
  if(![11,12].every(i=>tracked(i)&&world[i]))return;
  const right=vec(world[11]).sub(vec(world[12])).normalize();if(right.lengthSq()<.5)return;
  let up=UP.clone();
  if([23,24].every(i=>tracked(i)&&world[i]))up=mean(vec(world[11]),vec(world[12])).sub(mean(vec(world[23]),vec(world[24]))).normalize();
  // Shoulders alone provide yaw/roll when hips are outside a seated camera frame.
  const forward=new Vector3().crossVectors(right,up).normalize();if(forward.lengthSq()<.1)return;
  up=new Vector3().crossVectors(forward,right).normalize();return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right,up,forward)).normalize();
}
export function faceFrame(points:Landmark[],aspect=1):Q|undefined {
  if(![33,263,10,152].every(i=>points[i]))return;
  const point=(i:number)=>new Vector3(points[i].x,-points[i].y*aspect,-points[i].z);
  const right=point(263).sub(point(33)).normalize(),up=point(10).sub(point(152)).normalize();
  const front=new Vector3().crossVectors(right,up).normalize();if(front.lengthSq()<.5)return;
  up.crossVectors(front,right).normalize();return qarr(new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right,up,front)));
}
function boneFrame(direction:Vector3,hinge:Vector3){const y=direction.clone().negate();let x=hinge.clone().addScaledVector(y,-hinge.dot(y));if(x.lengthSq()<.001){const axis=Math.abs(y.x)<.8?RIGHT:new Vector3(0,0,1);x=axis.clone().addScaledVector(y,-axis.dot(y));}x.normalize();const z=new Vector3().crossVectors(x,y).normalize();x=new Vector3().crossVectors(y,z).normalize();return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));}
export function solveUpper(a:Vector3,b:Vector3,parent:Quaternion,restAxis=DOWN,hinge=RIGHT){const direction=b.clone().sub(a),length=direction.length();if(length<.035||length>1.3)return;direction.normalize();const world=boneFrame(direction,hinge).multiply(new Quaternion().setFromUnitVectors(restAxis.clone().normalize(),DOWN));return {upper:qarr(parent.clone().invert().multiply(world).normalize()),direction};}
export function solveChain(a:Vector3,b:Vector3,c:Vector3,parent:Quaternion,restAxis=DOWN,previousHinge=RIGHT):{upper:Q;lower:Q;worldLower:Quaternion;hinge:Vector3}|undefined {
  const upper=b.clone().sub(a),lower=c.clone().sub(b);const l1=upper.length(),l2=lower.length();
  if(l1<.035||l2<.035||l1>1.3||l2>1.3)return;
  upper.normalize();lower.normalize();let hinge=new Vector3().crossVectors(upper,lower);
  const bend=hinge.length();if(bend<.0001)hinge=previousHinge.clone();else{hinge.normalize();if(hinge.dot(previousHinge)<0)hinge.negate();const weight=clamp((bend-.05)/.2);hinge=previousHinge.clone().lerp(hinge,weight).normalize();}
  const worldUpper=boneFrame(upper,hinge).multiply(new Quaternion().setFromUnitVectors(restAxis.clone().normalize(),DOWN));
  const worldLower=boneFrame(lower,hinge);
  return {upper:qarr(parent.clone().invert().multiply(worldUpper).normalize()),lower:qarr(worldUpper.clone().invert().multiply(worldLower).normalize()),worldLower,hinge};
}
/** Stateful only for stable bend-plane signs and an initial translation origin. */
export class Retargeter {
  private confidence=new ConfidenceLatch();
  private torso=new Quaternion();private hinges:Record<string,Vector3>={};private directions:Record<string,Vector3>={};private anchor?:{x:number;y:number;span:number;kind:string};
  reset(){this.torso.identity();this.hinges={};this.directions={};this.anchor=undefined;this.confidence.clear();}
  solve(observation:Observation,time:number,options:RetargetOptions):Pose {
    const pose=idlePose();pose.time=time;const {world:w,screen:s}=observation;const confidence:Partial<Record<Bone,number>>={};
    if(w&&s){
      const observed=s.map((point,i)=>visible(point,0)&&visible(w[i],0)&&this.confidence.accept(i,Math.min(point.visibility??1,point.presence??1),time,options.threshold));
      const tracked=(i:number)=>observed[i]===true;
      const torso=bodyFrame(w,s,options.threshold,tracked);if(torso){this.torso.copy(torso);if(options.body){pose.rotation.torso=qarr(torso);confidence.torso=Math.min(s[11].visibility??1,s[12].visibility??1);pose.rotation.pelvis=[0,0,0,1];confidence.pelvis=confidence.torso;}}
      if(options.body&&[11,12].every(tracked)){
        const hips=options.legs&&[23,24].every(tracked);const a=s[hips?23:11],b=s[hips?24:12],kind=hips?'hips':'shoulders';const x=(a.x+b.x)/2,y=(a.y+b.y)/2,span=Math.max(Math.hypot(s[11].x-s[12].x,s[11].y-s[12].y),.08);
        if(!this.anchor||this.anchor.kind!==kind)this.anchor={x,y,span,kind};const factor=10/this.anchor.span;
        pose.position=[clamp((x-this.anchor.x)*factor,-12,12),clamp((this.anchor.y-y)*factor,-10,8),0];
      }
      for(const side of ['left','right'] as const){
        const offset=side==='left'?0:1;
        const chain=(ids:number[],upper:Bone,lower:Bone,arm:boolean)=>{
          if(!ids.slice(0,2).every(tracked))return;
          const rest=arm?new Vector3((side==='left'?1:-1)*(options.armWidth/2-1),-4,0).normalize():DOWN;
          const parent=arm&&options.body?this.torso:new Quaternion(),a=vec(w[ids[0]]),b=vec(w[ids[1]]),direction=b.clone().sub(a).normalize();
          let hinge:Vector3;
          if(this.hinges[upper]&&this.directions[upper])hinge=this.hinges[upper].clone().applyQuaternion(new Quaternion().setFromUnitVectors(this.directions[upper],direction));
          else{const swing=new Quaternion().setFromUnitVectors(rest.clone().applyQuaternion(parent),direction);hinge=RIGHT.clone().applyQuaternion(parent).applyQuaternion(swing);}
          const result=tracked(ids[2])?solveChain(a,b,vec(w[ids[2]]),parent,rest,hinge):undefined;
          const partial=result??solveUpper(a,b,parent,rest,hinge);if(!partial)return;
          this.hinges[upper]=result?.hinge??hinge;this.directions[upper]=direction;pose.rotation[upper]=partial.upper;
          confidence[upper]=Math.min(...ids.slice(0,2).map(i=>Math.min(s[i].visibility??1,s[i].presence??1)));
          if(result){pose.rotation[lower]=result.lower;confidence[lower]=Math.min(...ids.map(i=>Math.min(s[i].visibility??1,s[i].presence??1)));}
          return result;
        };
        let arm:ReturnType<typeof solveChain>;
        if(options.arms)arm=chain([11+offset,13+offset,15+offset],side==='left'?'leftArm':'rightArm',side==='left'?'leftElbow':'rightElbow',true);
        if(options.legs){const leg=chain([23+offset,25+offset,27+offset],side==='left'?'leftLeg':'rightLeg',side==='left'?'leftKnee':'rightKnee',false);
          if(leg&&tracked(31+offset)){const forward=vec(w[31+offset]).sub(vec(w[29+offset]??w[27+offset])).normalize();const foot=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),forward);pose.rotation[side==='left'?'leftAnkle':'rightAnkle']=qarr(leg.worldLower.clone().invert().multiply(foot));confidence[side==='left'?'leftAnkle':'rightAnkle']=s[31+offset].visibility??1;}}
        const hand=observation.hands?.find(h=>h.side===side);
        if(hand&&arm){const l=hand.points;const direction=vec(l[9]).sub(vec(l[0])).normalize();const across=vec(l[5]).sub(vec(l[17])).normalize();const z=new Vector3().crossVectors(across,direction).normalize();const x=new Vector3().crossVectors(direction,z).normalize();const wristWorld=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,direction.clone().negate(),z.clone().negate()));pose.rotation[side==='left'?'leftWrist':'rightWrist']=qarr(arm.worldLower.clone().invert().multiply(wristWorld));confidence[side==='left'?'leftWrist':'rightWrist']=1;}
      }
    }
    if(observation.head&&options.head){const head=new Quaternion().fromArray(observation.head);const relative=(options.body?this.torso.clone():new Quaternion()).invert().multiply(head).normalize();Object.assign(pose.rotation,splitHead(relative));confidence.head=confidence.neck=1;}
    pose.face={...observation.face,...fingerCurls(observation.hands??[],observation.handAspect??1)};delete pose.face._neutral;pose.jointConfidence=confidence;const values=Object.values(confidence);const presence=hasFacialObservation(pose.face)||!!observation.hands?.some(hand=>hand.points.length>=21&&hand.points.every(point=>Number.isFinite(point.x+point.y+point.z)));pose.valid=values.length>0||presence;pose.confidence=values.length?values.reduce((a,b)=>a+b,0)/values.length:presence?1:0;
    return pose;
  }
}
export function toMinecraftQuaternion(q:Q):Q{return [q[0],-q[1],-q[2],q[3]];}
