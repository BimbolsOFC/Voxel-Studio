import {facialSensitivity} from './facial';
import { Quaternion, Vector3, Matrix4, Euler } from 'three';
import type { Q, Pose, Calibration, Bone, Settings } from '../state';
export const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const qarr=(q:Quaternion):Q=>[q.x,q.y,q.z,q.w];
export const eulerQ=(x=0,y=0,z=0):Q=>qarr(new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ')));
export type Landmark={x:number;y:number;z:number;visibility?:number};
export const vec=(l:Landmark)=>new Vector3(l.x,-l.y,-l.z);
export function limb(a:Landmark,b:Landmark):Quaternion {return new Quaternion().setFromUnitVectors(new Vector3(0,-1,0),vec(b).sub(vec(a)).normalize());}
export function solveLimb(a:Landmark,b:Landmark,c:Landmark):[Q,Q] {
  const root=vec(a),pole=vec(b),target=vec(c);const l1=Math.max(root.distanceTo(pole),.001),l2=Math.max(pole.distanceTo(target),.001);
  const elbow=twoBoneIK(root,target,pole,l1,l2);const down=new Vector3(0,-1,0);
  const upper=new Quaternion().setFromUnitVectors(down,elbow.clone().sub(root).normalize()),lower=new Quaternion().setFromUnitVectors(down,target.clone().sub(elbow).normalize());return [qarr(upper),qarr(upper.clone().invert().multiply(lower))];
}
// Analytic two-bone IK is available for model rigs with end-effector targets.
export function twoBoneIK(root:Vector3,target:Vector3,pole:Vector3,l1:number,l2:number) {
  const axis=target.clone().sub(root);const d=clamp(axis.length(),.001,l1+l2-.001);axis.normalize();
  let perpendicular=pole.clone().sub(root);perpendicular.addScaledVector(axis,-perpendicular.dot(axis));if(perpendicular.lengthSq()<1e-8)perpendicular.set(0,0,1);perpendicular.normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  return root.clone().addScaledVector(axis,along).addScaledVector(perpendicular,height);
}
export function matrixRotation(data:number[]):Q {return qarr(new Quaternion().setFromRotationMatrix(new Matrix4().fromArray(data)));}
/** Local hierarchy is torso → neck → head. Compose before rebasing; independently
 * rebasing both children does not commute for mixed pitch/yaw/roll. */
export function combinedHead(rotation:Partial<Record<Bone,Q>>):Quaternion|undefined {
  const head=rotation.head;if(!head||head.some(v=>!Number.isFinite(v))||Math.hypot(...head)<.01)return;
  const neck=rotation.neck;if(neck&&(neck.some(v=>!Number.isFinite(v))||Math.hypot(...neck)<.01))return;
  return new Quaternion().fromArray(neck??[0,0,0,1]).normalize().multiply(new Quaternion().fromArray(head).normalize()).normalize();
}
export function splitHead(q:Quaternion):{neck:Q;head:Q}{const neck=new Quaternion().slerp(q,.15);return {neck:qarr(neck),head:qarr(neck.clone().invert().multiply(q).normalize())};}
export function eyeGaze(face:Record<string,number>,side:'Left'|'Right') {
  return {x:clamp(((face['eyeLookOut'+side]||0)-(face['eyeLookIn'+side]||0))*(side==='Left'?1:-1),-1,1),y:clamp((face['eyeLookDown'+side]||0)-(face['eyeLookUp'+side]||0),-1,1)};
}
type Compensation=Pick<Settings,'cameraCompensation'|'headPitchOffset'|'headYawOffset'|'headRollOffset'|'horizontalEyeOffset'|'verticalEyeOffset'>&Partial<import('./facial').FeatureSensitivity>&Partial<Pick<Settings,'headMotionSensitivity'|'torsoSensitivity'|'leftArmSensitivity'|'rightArmSensitivity'|'wristSensitivity'|'legSensitivity'>>;
export function calibratePose(p:Pose,c:Calibration,sensitivity:number,limit:number,deadzone:number,mirror:boolean,settings?:Compensation):Pose {
  const result:Pose={...p,rotation:{},jointConfidence:{},face:{...p.face},position:p.position.map((v,i)=>clamp((v-c.position[i])*sensitivity*(settings?.torsoSensitivity??1),i===1?-10:-12,i===1?10:12)) as [number,number,number]};
  delete result.face._neutral;const enabled=settings?.cameraCompensation??true;
  const motion=(q:Quaternion,gain=1)=>{if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const angle=2*Math.acos(clamp(q.w,-1,1));if(angle<deadzone)q.identity();else q.setFromAxisAngle(new Vector3(q.x,q.y,q.z).normalize(),Math.min(Math.PI,angle*sensitivity*gain));return q;};
  const head=combinedHead(p.rotation);
  if(head){
    // Both neutral and observation are in the same torso-local frame. Camera
    // mounting rotation cancels on the left; natural motion stays on the right.
    const neutral=c.headNeutral?new Quaternion().fromArray(c.headNeutral).normalize():combinedHead(c.rotation);
    if(enabled&&neutral)head.premultiply(neutral.invert());
    // Scale the composed, neutral-relative orientation before distributing it.
    const headGain=settings?.headMotionSensitivity??1;
    if(headGain===0)head.identity();else motion(head,headGain);
    // Manual offsets are avatar-parent-space adjustments, after sensitivity.
    if(enabled)head.premultiply(new Quaternion().fromArray(eulerQ((settings?.headPitchOffset??0)*Math.PI/180,(settings?.headYawOffset??0)*Math.PI/180,(settings?.headRollOffset??0)*Math.PI/180)));
    const e=new Euler().setFromQuaternion(head,'YXZ'),max=limit*Math.PI/180;
    head.setFromEuler(new Euler(clamp(e.x,-max,max),clamp(e.y,-max,max),clamp(e.z,-max,max),'YXZ'));
    if(mirror)head.set(head.x,-head.y,-head.z,head.w);
    Object.assign(result.rotation,splitHead(head));
    const confidence=Math.min(p.jointConfidence?.head??p.confidence,p.rotation.neck?(p.jointConfidence?.neck??p.confidence):1);
    result.jointConfidence!.head=result.jointConfidence!.neck=confidence;
  }
  for(const [bone,values] of Object.entries(p.rotation)) {
    if(bone==='head'||bone==='neck')continue;
    let q=new Quaternion().fromArray(values!).normalize();
    // Limb rotations already reconstruct observed shoulder/elbow/wrist directions.
    // Rebasing each joint independently destroys that chain and rotates its axes.
    const baseline=/^(torso|pelvis)$/.test(bone)?c.rotation[bone as Bone]:undefined;if(baseline)q=new Quaternion().fromArray(baseline).normalize().invert().multiply(q);
    if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);
    const angle=2*Math.acos(clamp(q.w,-1,1));
    const gain=/Wrist$/.test(bone)?settings?.wristSensitivity??1:/^left(Arm|Elbow)$/.test(bone)?settings?.leftArmSensitivity??1:/^right(Arm|Elbow)$/.test(bone)?settings?.rightArmSensitivity??1:/^(torso|pelvis)$/.test(bone)?settings?.torsoSensitivity??1:/Leg$|Knee$|Ankle$/.test(bone)?settings?.legSensitivity??1:1;
    if(angle<deadzone||gain===0)q.identity();else {const axis=new Vector3(q.x,q.y,q.z).normalize();q.setFromAxisAngle(axis,Math.min(Math.PI,angle*sensitivity*gain));}
    if(bone==='torso'){
      const e=new Euler().setFromQuaternion(q,'YXZ'),max=65*Math.PI/180;
      q.setFromEuler(new Euler(clamp(e.x,-max,max),clamp(e.y,-max,max),clamp(e.z,-Math.min(max,.8),Math.min(max,.8)),'YXZ'));
    }
    if(mirror)q.set(q.x,-q.y,-q.z,q.w);
    let key=bone as Bone;if(mirror)key=bone.replace('left','TEMP').replace('right','left').replace('TEMP','right') as Bone;
    result.rotation[key]=qarr(q);if(p.jointConfidence?.[bone as Bone]!==undefined){result.jointConfidence??={};result.jointConfidence[key]=p.jointConfidence[bone as Bone];}
  }
  for(const [k,v] of Object.entries(result.face))if(!k.startsWith('eyeLook'))result.face[k]=clamp(v-(c.face[k]||0));
  for(const side of ['Left','Right'] as const){const gaze=eyeGaze(p.face,side),key=side==='Left'?'left':'right';result.face['voxelEyeX'+side]=clamp(gaze.x-(enabled?(c.eyeNeutral?.[`${key}X`]??0):0)+(enabled?settings?.horizontalEyeOffset??0:0),-1,1);result.face['voxelEyeY'+side]=clamp(gaze.y-(enabled?(c.eyeNeutral?.[`${key}Y`]??0):0)+(enabled?settings?.verticalEyeOffset??0:0),-1,1);}
  const curls=Object.entries(result.face).filter(([key])=>/^voxelFinger(Left|Right)(Thumb|Index|Middle|Ring|Little)$/.test(key));for(const [key] of curls)delete result.face[key];for(const [key,value] of curls){const target=mirror?key.replace('Left','TEMP').replace('Right','Left').replace('TEMP','Right'):key;result.face[target]=clamp(value*sensitivity*(settings?.wristSensitivity??1));}
  result.face=facialSensitivity(result.face,settings);
  if(mirror){result.position[0]*=-1;result.gestures={left:p.gestures.right,right:p.gestures.left};}
  return result;
}
export function gesture(points:Landmark[]):string {
  if(points.length<21)return 'None';
  const d=(a:number,b:number)=>Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y,points[a].z-points[b].z);
  const extended=[8,12,16,20].map((tip,i)=>d(tip,0)>d([6,10,14,18][i],0)*1.12);
  if(extended.every(Boolean))return 'Open';if(extended.every(x=>!x))return 'Fist';if(extended[0]&&extended[1]&&!extended[2]&&!extended[3])return 'Peace';if(extended[0]&&!extended.slice(1).some(Boolean))return 'Point';return 'Relaxed';
}
export function mouthState(amount:number,smile:number,surprise:number):'Closed'|'Slightly open'|'Fully open'|'Smile'|'Surprised' {
  if(surprise>.55)return 'Surprised';if(amount>.52)return 'Fully open';if(smile>.45)return 'Smile';if(amount>.12)return 'Slightly open';return 'Closed';
}
