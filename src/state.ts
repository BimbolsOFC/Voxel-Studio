import { z } from 'zod';
import {overlaysSchema} from './engine/overlays';
import {minecraftSchema} from './minecraft';
export const bones = ['head','neck','torso','pelvis','leftShoulder','rightShoulder','leftArm','leftElbow','rightArm','rightElbow','leftWrist','rightWrist','leftHip','rightHip','leftLeg','leftKnee','rightLeg','rightKnee','leftAnkle','rightAnkle'] as const;
export type Bone = typeof bones[number];
export type Q = [number,number,number,number];
export type Expression = 'Neutral'|'Happy'|'Angry'|'Sad'|'Surprised'|'Confused'|'Embarrassed'|'Laughing'|'Sleeping';
export const expressions: Expression[] = ['Neutral','Happy','Angry','Sad','Surprised','Confused','Embarrassed','Laughing','Sleeping'];
export type Animation = 'Idle'|'Wave'|'Dance'|'Laugh'|'Surprise'|'Imported';
export interface Landmark {x:number;y:number;z:number;visibility?:number;presence?:number}
export interface Pose { time:number; valid:boolean; confidence:number; rotation:Partial<Record<Bone,Q>>; jointConfidence?:Partial<Record<Bone,number>>; position:[number,number,number]; face:Record<string,number>; gestures:{left:string;right:string} }
export interface TrackingDiagnostics {body:Landmark[];face:Landmark[];hands:{side:string;points:Landmark[]}[];inferenceMs:number;totalMs:number;resolution:[number,number];accelerator:string;capturedAt:number}
export const idlePose = ():Pose=>({time:0,valid:false,confidence:0,rotation:{},jointConfidence:{},position:[0,0,0],face:{},gestures:{left:'None',right:'None'}});
const n=(v:number,min:number,max:number)=>z.number().finite().min(min).max(max).default(v);
const b=(v:boolean)=>z.boolean().default(v);
const color=z.string().regex(/^#[0-9a-f]{6}$/i);
const region=(x:number,y:number,w:number,h:number)=>z.object({x:n(x,0,7),y:n(y,0,7),w:n(w,1,8),h:n(h,1,8)}).default({x,y,w,h});
export const settingsSchema=z.object({
  reworkVersion:z.literal(2).default(2),
  minecraft:minecraftSchema.prefault({}),
  name:z.string().max(48).default('Forest explorer'), model:z.enum(['auto','steve','alex']).default('auto'), skin:z.string().max(200000).default(''), layers:b(true),
  avatarNametag:b(false),avatarNametagHeight:n(2,0,8),avatarNametagSize:n(2,.5,5),avatarNametagOpacity:n(1,0,1),
  cameraFacing:z.enum(['user','environment']).default('user'),
  face:b(true), body:b(true), hands:b(true), legs:b(false), mirror:b(false), webcam:b(true),
  headTracking:b(true),armTracking:b(true),lipSync:b(true),skeleton:b(true),debug:b(false),axes:b(false),sidebar:b(true),diagnosticsPanel:b(true),webcamPanel:b(true),previewMirror:b(true),split:n(.48,.2,.8),diagnosticsHeight:n(150,100,360),
  sensitivity:n(1,0.1,3), rotationLimit:n(65,10,90), smoothing:n(.45,0,.98), deadzone:n(.015,0,.2), confidence:n(.5,.1,.95), lossHold:n(.35,0,3),
  cameraCompensation:b(true),cameraPosition:z.enum(['Below','Above','Eye Level','Side','Custom']).default('Below'),headPitchOffset:n(0,-45,45),headYawOffset:n(0,-45,45),headRollOffset:n(0,-45,45),horizontalEyeOffset:n(0,-1,1),verticalEyeOffset:n(0,-1,1),
  jointLimits:z.record(z.string(),z.number().min(0).max(180)).default({head:85,neck:30,torso:65,pelvis:40,leftArm:180,rightArm:180,leftElbow:155,rightElbow:155,leftWrist:90,rightWrist:90,leftLeg:120,rightLeg:120,leftKnee:155,rightKnee:155,leftAnkle:60,rightAnkle:60}),
  headMotionSensitivity:n(1,0,2),torsoSensitivity:n(1,0,2),leftArmSensitivity:n(1,0,2),rightArmSensitivity:n(1,0,2),wristSensitivity:n(1,0,2),legSensitivity:n(1,0,2),
  blinkSensitivity:n(1,0,2),gazeSensitivity:n(1,0,2),browSensitivity:n(1,0,2),mouthSensitivity:n(1,0,2),smileSensitivity:n(1,0,2),
  expressions:b(true), blink:b(true), eyeX:n(1,0,6), eyeY:n(2,0,7), eyeGap:n(3,1,6), mouthY:n(5,0,7), facialIntensity:n(1,0,2), expressionThreshold:n(.55,.1,.95),
  faceEyes:b(true),faceMouth:b(true),faceBrows:b(false),faceFill:color.default('#bd8b69'),
  faceRegions:z.object({leftEye:region(1,3,2,1),rightEye:region(5,3,2,1),mouth:region(3,6,2,1),leftBrow:region(1,2,2,1),rightBrow:region(5,2,2,1)}).default({leftEye:{x:1,y:3,w:2,h:1},rightEye:{x:5,y:3,w:2,h:1},mouth:{x:3,y:6,w:2,h:1},leftBrow:{x:1,y:2,w:2,h:1},rightBrow:{x:5,y:2,w:2,h:1}}),
  mouthMode:z.enum(['combined','face','microphone']).default('combined'), micGain:n(3,.1,15), noiseGate:n(.025,0,.2), muted:b(false), cameraId:z.string().max(256).default(''), micId:z.string().max(256).default(''),
  idle:b(true), idleAmount:n(.6,0,2), joint:z.enum(['smooth','rigid']).default('smooth'), gestureExpression:z.enum(['None',...expressions]).default('Happy'),
  background:z.enum(['studio','transparent','color','green','image','video']).default('studio'), bgColor:color.default('#252933'), bgBlur:n(0,0,30), bgBrightness:n(1,0,2), shadow:n(.35,0,1), ambient:n(2,0,5), light:n(3,0,8),
  camera:z.enum(['head','upper','half','full','custom']).default('full'), zoom:n(1,.5,2.5), yaw:n(0,-180,180), fov:n(35,15,85), avatarX:n(0,-12,12), avatarY:n(0,-10,10), scale:n(1,.3,2),
  customCamera:z.tuple([z.number().finite(),z.number().finite(),z.number().finite(),z.number().finite(),z.number().finite(),z.number().finite()]).default([0,22,77,0,16,0]),
  overlays:overlaysSchema,selectedSceneObject:z.string().max(64).default(''),
  objects:z.array(z.object({id:z.string().max(64),name:z.string().max(48).default(''),visible:b(true),type:z.enum(['Grass block','Crystal','Lantern']),x:n(12,-40,40),y:n(3,-10,50),z:n(-4,-40,40),rotationX:n(0,-180,180),rotationY:n(0,-180,180),rotationZ:n(0,-180,180),scale:n(1,.2,4)})).max(12).default([]),
  hat:b(false), ears:b(false), tail:b(false), hair:b(false), accessoryColor:color.default('#b5ef89'), prop:z.enum(['None','Grass block','Crystal','Lantern']).default('None'), secondary:b(false),
  quality:z.enum(['low','medium','high','custom']).default('high'), renderFps:z.union([z.literal(30),z.literal(60)]).default(60), trackingFps:n(30,5,30), resolution:z.union([z.literal(256),z.literal(480),z.literal(640)]).default(640), pixelRatio:n(1.5,.5,2), adaptive:b(true),
  accelerator:z.enum(['auto','cpu','gpu']).default('auto'),
  relay:z.string().max(2048).default(''), token:z.string().max(128).default(''), outputWidth:n(1920,320,3840), outputHeight:n(1080,240,2160),
  customModel:b(false), boneMap:z.record(z.string(),z.string().max(200)).default({}), hotkeys:z.record(z.string(),z.string().max(50)).transform((keys):Record<string,string>=>({SceneNext:'',SceneUndo:'',SceneRedo:'',...keys})).default({Happy:'1',Angry:'2',Surprised:'3',Sleeping:'4',Wave:'5',Dance:'6',Calibrate:'c',Mute:'m',Tracking:'t',Avatar:'v',SceneNext:'n',SceneUndo:'u',SceneRedo:'r'}),
  expressionEdits:z.record(z.string(),z.object({intensity:n(1,0,2),eye:z.enum(['auto','open','closed']).default('auto'),mouth:z.enum(['auto','closed','open','smile']).default('auto'),hat:b(false),pose:z.enum(['auto','wave','relaxed']).default('auto'),eyeColor:color.default('#dcebd6'),mouthColor:color.default('#4b2531'),browColor:color.default('#3b2927'),eyeTexture:z.string().max(50000).default(''),mouthTexture:z.string().max(50000).default(''),browTexture:z.string().max(50000).default('')})).default({})
});
export type Settings=z.infer<typeof settingsSchema>;
export const defaults:Settings=settingsSchema.parse({});
export interface EyeNeutral {leftX:number;leftY:number;rightX:number;rightY:number}
export interface Calibration { name:string; rotation:Partial<Record<Bone,Q>>; position:[number,number,number]; face:Record<string,number>;headNeutral?:Q;eyeNeutral?:EyeNeutral;posture?:'seated'|'standing' }
export const neutralCalibration:Calibration={name:'Default',rotation:{},position:[0,0,0],face:{}};
export function readSettings():Settings {try{const raw=JSON.parse(localStorage.getItem('voxel.settings')||'{}');if(raw.reworkVersion!==2)Object.assign(raw,{reworkVersion:2,mirror:false,webcam:true,prop:'None',objects:[],secondary:false,yaw:0,smoothing:.45,expressions:raw.skin?false:raw.expressions??true});return settingsSchema.parse(raw);}catch{return {...defaults};}}
export function readCalibration():Calibration {try {const c=JSON.parse(localStorage.getItem('voxel.calibration')||'null'); return calibrationSchema.parse(c);}catch{return neutralCalibration;}}
const component=z.number().finite().min(-1.01).max(1.01);
const quat=z.tuple([component,component,component,component]).refine(q=>Math.hypot(...q)>.01,'Quaternion cannot be zero');
export const calibrationSchema=z.object({name:z.string().max(48),rotation:z.record(z.string(),quat),position:z.tuple([z.number().finite(),z.number().finite(),z.number().finite()]),face:z.record(z.string(),z.number().finite()),headNeutral:quat.optional(),eyeNeutral:z.object({leftX:n(0,-1,1),leftY:n(0,-1,1),rightX:n(0,-1,1),rightY:n(0,-1,1)}).optional(),posture:z.enum(['seated','standing']).optional()});
export const poseSchema=z.object({time:z.number().finite(),valid:z.boolean(),confidence:z.number().min(0).max(1),rotation:z.record(z.string(),quat),jointConfidence:z.record(z.string(),z.number().min(0).max(1)).optional(),position:z.tuple([z.number().finite(),z.number().finite(),z.number().finite()]),face:z.record(z.string(),z.number().finite().min(-2).max(2)),gestures:z.object({left:z.string().max(32),right:z.string().max(32)})});
export async function asset(key:string,value?:Blob|string):Promise<Blob|string|undefined> {
  return new Promise((resolve,reject)=>{const req=indexedDB.open('voxel.assets',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('files',value===undefined?'readonly':'readwrite');const op=value===undefined?tx.objectStore('files').get(key):tx.objectStore('files').put(value,key);op.onsuccess=()=>resolve(value??op.result);op.onerror=()=>reject(op.error);tx.oncomplete=()=>db.close();};});
}
export const readFile=(file:Blob):Promise<string>=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>rej(new Error('Could not read the file.'));r.readAsDataURL(file);});
export const download=(name:string,content:Blob|string)=>{const u=URL.createObjectURL(typeof content==='string'?new Blob([content],{type:'application/json'}):content);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
