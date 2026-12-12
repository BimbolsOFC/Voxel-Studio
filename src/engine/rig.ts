import * as T from 'three';
import {skinBox} from './skin';
import type {Bone,Settings} from '../state';
import {ConfidenceLatch} from './quality';
export interface MinecraftRig {root:T.Group;nodes:Record<Bone,T.Group>;head:T.Group;tailAnchor:T.Group;meshes:T.Mesh[]}
/** Java player proportions in pixels: head 8³, torso 8×12×4, legs 4×12×4,
 * classic arms 4×12×4, slim arms 3×12×4. The shoulder pivots are (±5,22,0).
 * Articulation splits the original UV side strip rather than stretching it. */
export function createMinecraftRig(texture:T.Texture,slim:boolean,layers:boolean):MinecraftRig {
  const root=new T.Group(),nodes={} as Record<Bone,T.Group>,meshes:T.Mesh[]=[];root.name='minecraft';
  const node=(name:Bone,parent:T.Object3D,x=0,y=0,z=0)=>{const n=new T.Group();n.name=name;n.position.set(x,y,z);parent.add(n);nodes[name]=n;return n;};
  const box=(parent:T.Object3D,w:number,h:number,d:number,u:number,v:number,x:number,y:number,offset?:number,inflate=0)=>{
    const m=skinBox(w,h,d,u,v,texture,offset===undefined?undefined:{offset,full:12});m.position.set(x,y,0);
    if(inflate){const top=offset===undefined||offset===0?inflate:0,bottom=offset===undefined||offset+h===12?inflate:0;m.geometry.scale((w+inflate*2)/w,(h+top+bottom)/h,(d+inflate*2)/d);m.position.y+=(top-bottom)/2;}
    parent.add(m);m.castShadow=m.receiveShadow=true;meshes.push(m);return m;
  };
  const pelvis=node('pelvis',root,0,12),torso=node('torso',pelvis),neck=node('neck',torso,0,12),head=node('head',neck);
  box(torso,8,12,4,16,16,0,6);box(head,8,8,8,0,0,0,4);
  if(layers){box(torso,8,12,4,16,32,0,6,undefined,.25);box(head,8,8,8,32,0,0,4,undefined,.5);}
  for(const side of ['left','right'] as const){
    const sign=side==='left'?1:-1,w=slim?3:4,offsetX=sign*(w/2-1);
    const shoulder=node((side+'Shoulder') as Bone,torso,sign*5,10),arm=node((side+'Arm') as Bone,shoulder),elbow=node((side+'Elbow') as Bone,arm,offsetX,-4),wrist=node((side+'Wrist') as Bone,elbow,0,-5);
    const [u,v]=side==='right'?[40,16]:[32,48];
    box(arm,w,6,4,u,v,offsetX,-1,0);box(elbow,w,5,4,u,v,0,-2.5,6);box(wrist,w,1,4,u,v,0,-.5,11);
    if(layers){const [ou,ov]=side==='right'?[40,32]:[48,48];box(arm,w,6,4,ou,ov,offsetX,-1,0,.25);box(elbow,w,5,4,ou,ov,0,-2.5,6,.25);box(wrist,w,1,4,ou,ov,0,-.5,11,.25);}
    const hip=node((side+'Hip') as Bone,pelvis,sign*2),leg=node((side+'Leg') as Bone,hip),knee=node((side+'Knee') as Bone,leg,0,-6),ankle=node((side+'Ankle') as Bone,knee,0,-5);
    const [lu,lv]=side==='right'?[0,16]:[16,48];
    box(leg,4,6,4,lu,lv,0,-3,0);box(knee,4,5,4,lu,lv,0,-2.5,6);box(ankle,4,1,4,lu,lv,0,-.5,11);
    if(layers){const [ou,ov]=side==='right'?[0,32]:[0,48];box(leg,4,6,4,ou,ov,0,-3,0,.25);box(knee,4,5,4,ou,ov,0,-2.5,6,.25);box(ankle,4,1,4,ou,ov,0,-.5,11,.25);}
  }
  return {root,nodes,head,tailAnchor:pelvis,meshes};
}
export function jointEnabled(bone:Bone,s:Settings){if(bone==='head'||bone==='neck')return s.headTracking;if(/Arm|Elbow|Shoulder/.test(bone))return s.armTracking;if(/Wrist/.test(bone))return s.hands&&s.armTracking;if(/Leg|Knee|Hip|Ankle/.test(bone))return s.legs;return s.body;}
export function limitRotation(q:T.Quaternion,bone:Bone,s:Settings){
  const result=q.clone().normalize(),angle=result.angleTo(new T.Quaternion()),max=(s.jointLimits[bone]??180)*Math.PI/180;
  if(angle>max)result.slerp(new T.Quaternion(),1-max/angle);return result;
}
export class JointRecovery {
  private confidence=new ConfidenceLatch();
  private observations=new Map<Bone,{q:T.Quaternion;time:number}>();private lastPacket=-1;
  accept(pose:{time:number;rotation:Partial<Record<Bone,number[]>>;jointConfidence?:Partial<Record<Bone,number>>},now:number,threshold:number){
    if(pose.time===this.lastPacket)return;this.lastPacket=pose.time;
    for(const [bone,value] of Object.entries(pose.rotation)){if(!value||!this.confidence.accept(bone,pose.jointConfidence?.[bone as Bone]??1,now,threshold))continue;const q=new T.Quaternion().fromArray(value).normalize();if(Number.isFinite(q.x+q.y+q.z+q.w))this.observations.set(bone as Bone,{q,time:now});}
  }
  target(bone:Bone,now:number,active:boolean,hold:number,idle:T.Quaternion):T.Quaternion {
    const entry=this.observations.get(bone);if(!active||!entry)return idle.clone();const elapsed=(now-entry.time)/1000;if(elapsed<=hold)return entry.q.clone();return entry.q.clone().slerp(idle,1-Math.exp(-(elapsed-hold)*5));
  }
  clear(){this.observations.clear();this.lastPacket=-1;this.confidence.clear();}
}
