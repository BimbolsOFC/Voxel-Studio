import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { defaultSkin, importSkin, skinBox, skinTexture } from './skin';
import type { Settings, Bone, Pose, Expression, Animation, Q } from '../state';
import { expressions } from '../state';
import { clamp, eulerQ, mouthState } from './math';
import {createMinecraftRig,JointRecovery,jointEnabled,limitRotation} from './rig';
import {SkinFaceLayer} from './face';
import {FacialRecovery,hasFacialObservation,ExpressionRecognizer,expressionCoefficients} from './facial';
import {MotionSmoother} from './quality';
export const disposeTree=(root:T.Object3D)=>{root.traverse(o=>{if(o instanceof T.Mesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){for(const v of Object.values(m))if(v instanceof T.Texture)v.dispose();m.dispose();}}});};
function cube(w:number,h:number,d:number,color:string){return new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.8}));}
export interface LiveState {pose:Pose;expression:Expression|'Auto';animation:Animation;animationAt:number;mic:number;tracking:boolean;now:number;clock?:number}
export class Avatar {
  root=new T.Group();rig:Partial<Record<Bone,T.Object3D>>={};private bind:Partial<Record<Bone,T.Quaternion>>={};
  private head=new T.Group();private accessory=new T.Group();private bodyAccessory=new T.Group();private faceCanvas=document.createElement('canvas');private faceTexture:T.CanvasTexture;private faceMesh?:T.Mesh;private settings:Settings;
  private lastFace='';private lastHat='';private poseWeight=0;private smoothFace:Record<string,number>={};private facialRecovery=new FacialRecovery();private expressionRecognizer=new ExpressionRecognizer();private custom?:T.Group;private mixer?:T.AnimationMixer;private customBones:string[]=[];private importedClip?:T.AnimationClip;private action?:T.AnimationAction;private rest=new Map<string,T.Quaternion>();private facialImages=new Map<string,HTMLImageElement>();
  private constructor(s:Settings){this.settings=s;this.faceCanvas.width=this.faceCanvas.height=64;this.faceTexture=skinTexture(this.faceCanvas);}
  static async create(s:Settings){const a=new Avatar(s);await a.build();return a;}
  private source=defaultSkin();private faceLayer?:SkinFaceLayer;private recovery=new JointRecovery();private faceTime=-Infinity;private lastFacePacket=-1;
  private defaultMixer=new T.AnimationMixer(this.root);private customMixer?:T.AnimationMixer;
  private motionFilters=new Map<Bone,MotionSmoother>();
  private async build(){
    const s=this.settings;let slim=false;
    if(s.skin){const skin=await importSkin(s.skin);this.source=skin.canvas;slim=skin.model==='alex';}
    if(s.model!=='auto')slim=s.model==='alex';const width=slim?3:4;const texture=skinTexture(this.source);
    const skeleton=createMinecraftRig(texture,slim,s.layers);this.root.add(skeleton.root);this.rig=skeleton.nodes;this.head=skeleton.head;skeleton.tailAnchor.add(this.bodyAccessory);
    this.faceLayer=new SkinFaceLayer(this.source);this.head.add(this.faceLayer.mesh);this.head.add(this.accessory);
    for(const [name,node] of Object.entries(this.rig))node.name=name;this.mixer=this.defaultMixer;
    this.root.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;}});
  }
  configure(s:Settings){const mixer=s.customModel&&this.customMixer?this.customMixer:this.defaultMixer;if(mixer!==this.mixer){this.action?.stop();this.action=undefined;this.mixer=mixer;}this.settings=s;}
  get boneNames(){return this.customBones;}
  async loadModel(blob:Blob){
    const data=await blob.arrayBuffer();if(data.byteLength>25*1024*1024)throw new Error('Custom models must be smaller than 25 MB.');
    validateGLB(data);
    const loader=new GLTFLoader();loader.setResourcePath('');
    const model=await loader.parseAsync(data,'');let meshes=0,vertices=0;model.scene.traverse(o=>{if(o instanceof T.Mesh){meshes++;vertices+=o.geometry.attributes.position?.count??0;}});
    if(meshes>500||vertices>1000000){disposeTree(model.scene);throw new Error('Model exceeds 500 meshes or one million vertices. Simplify the export.');}
    if(this.custom){this.root.remove(this.custom);disposeTree(this.custom);}
    this.custom=model.scene;const box=new T.Box3().setFromObject(this.custom),size=box.getSize(new T.Vector3());if(size.y<.0001){disposeTree(this.custom);throw new Error('The model has no visible height.');}this.custom.scale.setScalar(32/size.y);this.custom.position.set(-((box.min.x+box.max.x)/2)*this.custom.scale.x,-box.min.y*this.custom.scale.x,-((box.min.z+box.max.z)/2)*this.custom.scale.x);this.root.add(this.custom);
    this.customBones=[];this.rest.clear();this.custom.traverse(o=>{if(o.name){this.customBones.push(o.name);this.rest.set(o.name,o.quaternion.clone());}if(o instanceof T.Mesh)o.castShadow=true;});
    this.customMixer?.stopAllAction();this.customMixer=new T.AnimationMixer(this.custom);this.action?.stop();this.action=undefined;this.configure(this.settings);if(model.animations.length)this.importedClip=model.animations[0];this.mapBones();return {bones:this.customBones,clips:model.animations.map(a=>a.name)};
  }
  mapBones(){this.bind={};if(!this.custom)return;for(const [key,name] of Object.entries(this.settings.boneMap)){const rest=this.rest.get(name);if(rest)this.bind[key as Bone]=rest.clone();}}
  async loadAnimation(blob:Blob){
    let clip:T.AnimationClip;
    if(blob.type==='application/json'||(blob instanceof File&&blob.name.endsWith('.json'))){const value=JSON.parse(await blob.text());clip=T.AnimationClip.parse(value);}
    else {const data=await blob.arrayBuffer();validateGLB(data);const model=await new GLTFLoader().parseAsync(data,'');if(!model.animations.length){disposeTree(model.scene);throw new Error('This GLB has no animation clips.');}clip=model.animations[0];disposeTree(model.scene);}
    if(!Number.isFinite(clip.duration)||clip.duration<=0||clip.duration>600||clip.tracks.length>1000)throw new Error('Animation must have a valid duration under 10 minutes and fewer than 1,000 tracks.');
    this.action?.stop();this.action=undefined;this.importedClip=clip;return clip.name||'Imported clip';
  }
  private drawFace(face:Record<string,number>,expression:Expression,t:number){this.faceLayer?.update(face,expression,t,this.settings);}
  private accessories(expression:Expression){
    const s=this.settings,hat=s.hat||s.expressionEdits[expression]?.hat;const hash=[hat,s.ears,s.hair,s.tail,s.accessoryColor].join();if(hash===this.lastHat)return;this.lastHat=hash;disposeTree(this.accessory);this.accessory.clear();disposeTree(this.bodyAccessory);this.bodyAccessory.clear();
    const add=(w:number,h:number,d:number,x:number,y:number,z:number,c=s.accessoryColor)=>{const m=cube(w,h,d,c);m.position.set(x,y,z);this.accessory.add(m);};
    if(hat){add(10,1,10,0,8.5,0);add(8,3,8,0,10.5,0);add(8.1,.8,8.1,0,9.3,0,'#2d4539');}if(s.ears){add(2,3,2,-3,9,0);add(2,3,2,3,9,0);add(1,2,.3,-3,9,1.1,'#e3bdb3');add(1,2,.3,3,9,1.1,'#e3bdb3');}if(s.hair){add(8.5,4,2,0,6,-4,'#42312d');add(2,7,2,-4,4,0,'#42312d');}
    if(s.tail){const tail=cube(2,10,2,s.accessoryColor);tail.position.set(0,-4,-3);this.bodyAccessory.add(tail);}
  }
  update(dt:number,live:LiveState){
    const s=this.settings,t=(live.clock??Date.now())/1000,age=(live.now-live.pose.time)/1000;
    const valid=live.tracking&&live.pose.valid&&age<s.lossHold+.12;this.poseWeight=T.MathUtils.damp(this.poseWeight,valid?1:0,valid?8:2,dt);
    const p=live.pose;this.recovery.accept(p,live.now,s.confidence);let expression:Expression=this.expressionRecognizer.update(p.face,p.time,live.now,s.expressionThreshold,live.tracking&&s.expressions&&s.face,live.expression);
    if(live.expression==='Auto'&&s.expressions&&valid&&s.gestureExpression!=='None'&&Object.values(p.gestures).some(g=>['Peace','Wave'].includes(g)))expression=s.gestureExpression as Expression;
    const motion=s.idle?s.idleAmount:0;const animationAge=((live.clock??Date.now())-live.animationAt)/1000;let anim=live.animation;
    if(['Wave','Laugh','Surprise'].includes(anim)&&animationAge>4)anim='Idle';
    const target:Partial<Record<Bone,Q>>={torso:eulerQ(0,Math.sin(t*.6)*.025*motion,Math.sin(t*.8)*.015*motion),head:eulerQ(Math.sin(t*.7)*.025*motion,Math.sin(t*.45)*.045*motion,0),leftArm:eulerQ(0,0,.045+Math.sin(t*.9)*.02*motion),rightArm:eulerQ(0,0,-.045-Math.sin(t*.9)*.02*motion)};
    for(const key of Object.keys(this.rig) as Bone[]){
      const rest=new T.Quaternion().fromArray(target[key]??[0,0,0,1]);const idle=this.recovery.target(key,live.now,live.tracking&&jointEnabled(key,s),s.lossHold,rest);if(s.joint==='rigid'&&/(Elbow|Knee|Wrist|Ankle)/.test(key))idle.copy(rest);
      if((anim==='Wave'||s.expressionEdits[expression]?.pose==='wave')&&(key==='rightArm'||key==='rightElbow'))idle.slerp(new T.Quaternion().fromArray(key==='rightArm'?eulerQ(-.1,0,-2.5):eulerQ(0,0,Math.sin(t*9)*.3)),.95);
      if(anim==='Dance'){if(key.includes('Arm'))idle.slerp(new T.Quaternion().fromArray(eulerQ(Math.sin(t*5)*.8,0,(key==='leftArm'?1:-1)*(1+Math.sin(t*3)*.4))),.9);if(key==='torso')idle.slerp(new T.Quaternion().fromArray(eulerQ(0,Math.sin(t*4)*.25,Math.sin(t*5)*.14)),.9);}
      if(anim==='Laugh'&&key==='head')idle.multiply(new T.Quaternion().fromArray(eulerQ(-.15+Math.sin(t*15)*.06)));
      if(anim==='Surprise'&&key.includes('Arm'))idle.slerp(new T.Quaternion().fromArray(eulerQ(-.5,0,key==='leftArm'?1.5:-1.5)),.9);
      if(expression==='Confused'&&key==='head')idle.multiply(new T.Quaternion().fromArray(eulerQ(0,0,.18*motion)));
      if(expression==='Sad'&&key==='head')idle.multiply(new T.Quaternion().fromArray(eulerQ(.15)));
      if(s.expressionEdits[expression]?.pose==='relaxed')idle.slerp(new T.Quaternion(),.7);
      const limited=limitRotation(idle,key,s);const distance=this.rig[key]?.quaternion.angleTo(limited)??0;let filter=this.motionFilters.get(key);if(!filter){filter=new MotionSmoother();this.motionFilters.set(key,filter);}const {alpha,maxStep}=filter.response(limited,dt,s.smoothing);const capped=Math.min(alpha,maxStep/Math.max(distance,.0001));this.rig[key]?.quaternion.slerp(limited,capped);
      if(s.customModel&&this.custom){const name=s.boneMap[key],node=name?this.custom.getObjectByName(name):undefined;if(node){const base=this.bind[key]??new T.Quaternion();node.quaternion.slerp(base.clone().multiply(idle),alpha);}}
    }
    this.root.position.lerp(new T.Vector3(s.avatarX+p.position[0]*this.poseWeight,s.avatarY+Math.sin(t*1.7)*.08*motion+p.position[1]*this.poseWeight,0),1-Math.exp(-dt*12));this.root.scale.setScalar(s.scale);
    if(anim==='Dance')this.root.position.y+=Math.abs(Math.sin(t*5))*.6;
    for(const child of this.root.children)child.visible=s.customModel?child===this.custom:child!==this.custom;
    if(this.custom)this.custom.visible=s.customModel;
    if(this.mixer&&this.importedClip){if(anim==='Imported'){if(!this.action){this.action=this.mixer.clipAction(this.importedClip);this.action.reset().fadeIn(.3).play();}}else if(this.action){this.action.fadeOut(.3);this.action=undefined;}if(this.action&&anim==='Imported')this.action.time=Math.max(0,animationAge%this.importedClip.duration-dt);this.mixer.update(dt);}
    if(p.time!==this.lastFacePacket&&hasFacialObservation(p.face)){this.faceTime=live.now;this.lastFacePacket=p.time;}const faceFresh=live.tracking&&live.now-this.faceTime<(s.lossHold+.2)*1000;this.smoothFace=this.facialRecovery.update(faceFresh?p.face:{},dt,faceFresh);
    const faceMouth=s.mouthMode!=='microphone'?(this.smoothFace.jawOpen||0):0;const micMouth=s.lipSync&&s.mouthMode!=='face'&&!s.muted?live.mic:0;const face:Record<string,number>={...(s.face?this.smoothFace:{}),jawOpen:Math.max(s.face&&s.lipSync?faceMouth:0,micMouth)};
    if(anim==='Laugh'){face.jawOpen=.7;face.mouthSmileLeft=.8;}if(anim==='Surprise')face.jawOpen=1;
    if(live.expression!=='Auto')Object.assign(face,expressionCoefficients(face,expression));
    face.voxelFaceTracked=s.face&&faceFresh?1:0;
    this.drawFace(face,expression,t);this.accessories(expression);
    return {expression,mouth:mouthState(face.jawOpen,face.mouthSmileLeft||0,face.browInnerUp||0)};
  }
  dispose(){this.defaultMixer.stopAllAction();this.defaultMixer.uncacheRoot(this.root);this.customMixer?.stopAllAction();if(this.custom)this.customMixer?.uncacheRoot(this.custom);disposeTree(this.root);this.faceTexture.dispose();this.facialImages.clear();this.recovery.clear();this.motionFilters.clear();this.facialRecovery.clear();this.expressionRecognizer.reset();}
}
export function validateGLB(buffer:ArrayBuffer){
  if(buffer.byteLength<20||buffer.byteLength>25*1024*1024)throw new Error('Model is empty or larger than 25 MB.');const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw new Error('Use a valid self-contained glTF 2.0 binary (.glb) exported from Blockbench.');
  const len=v.getUint32(12,true);if(len>buffer.byteLength-20)throw new Error('Invalid GLB header.');const json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,len)));
  if([...json.buffers??[],...json.images??[]].some(item=>item.uri&&!item.uri.startsWith('data:')))throw new Error('External model resources are blocked. Export a GLB with embedded textures and buffers.');
  if((json.nodes?.length??0)>1000)throw new Error('Model has too many nodes (maximum 1,000).');return json;
}
