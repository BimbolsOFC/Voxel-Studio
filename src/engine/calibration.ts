import {Quaternion} from 'three';
import type {Calibration,EyeNeutral,Pose,Q} from '../state';
import {combinedHead,eyeGaze,qarr} from './math';
import {hasFacialObservation} from './facial';

const median=(values:number[])=>{const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;};
/** Medoid/MAD rejection followed by a sign-invariant Markley quaternion mean. */
export function robustNeutral(values:Quaternion[]) {
  if(!values.length)throw new Error('No valid head samples.');
  const medoid=values.reduce((best,q)=>values.reduce((n,p)=>n+q.angleTo(p),0)<values.reduce((n,p)=>n+best.angleTo(p),0)?q:best);
  const distances=values.map(q=>q.angleTo(medoid)),middle=median(distances),mad=median(distances.map(d=>Math.abs(d-middle)));
  const cutoff=Math.min(12*Math.PI/180,Math.max(3*Math.PI/180,middle+3*1.4826*mad));
  const indices=distances.flatMap((d,i)=>d<=cutoff?[i]:[]);
  if(indices.length<values.length*.8||middle>5*Math.PI/180)throw new Error('Keep your head comfortably still and try the three-second capture again.');
  const matrix=Array.from({length:4},()=>[0,0,0,0]);
  for(const index of indices){const v=values[index].toArray();for(let i=0;i<4;i++)for(let j=0;j<4;j++)matrix[i][j]+=v[i]*v[j];}
  let vector:number[]=medoid.toArray();for(let n=0;n<40;n++){const next=matrix.map(row=>row.reduce((sum,v,i)=>sum+v*vector[i],0)),length=Math.hypot(...next);vector=next.map(v=>v/length);}
  return {quaternion:new Quaternion().fromArray(vector).normalize(),indices};
}
type Sample={time:number;q:Quaternion;eyes?:EyeNeutral};
function continuous(samples:{time:number}[],startedAt:number,now:number){const first=samples[0],last=samples.at(-1);return now-startedAt>=3000&&samples.length>=10&&first&&last&&first.time-startedAt<=500&&now-last.time<=350&&last.time-first.time>=2400&&!samples.some((s,i)=>i>0&&s.time-samples[i-1].time>650);}
function fresh(p:Pose,startedAt:number,now:number,last=-Infinity){return p.valid&&Number.isFinite(p.time)&&p.time>=startedAt&&p.time<=now&&now-p.time<=250&&p.time>last;}
export class BodyCalibrationCapture {
 readonly duration=3000;private samples:{time:number;q:Quaternion;position:[number,number,number]}[]=[];
 constructor(readonly startedAt:number,readonly posture:'seated'|'standing',private threshold=.5){}
 get count(){return this.samples.length;}
 add(p:Pose,now:number){const values=p.rotation.torso;if(!fresh(p,this.startedAt,now,this.samples.at(-1)?.time)||!values||!values.every(Number.isFinite)||Math.hypot(...values)<.01||!p.position.every(Number.isFinite)||(p.jointConfidence?.torso??p.confidence)<this.threshold)return false;this.samples.push({time:p.time,q:new Quaternion().fromArray(values).normalize(),position:[...p.position]});return true;}
 finish(now:number,current:Calibration):Calibration {if(!continuous(this.samples,this.startedAt,now))throw Error('Not enough fresh body samples over three seconds. Keep both shoulders visible, or use Head only.');const {quaternion,indices}=robustNeutral(this.samples.map(s=>s.q));const position=[0,1,2].map(axis=>median(indices.map(i=>this.samples[i].position[axis]))) as [number,number,number];return {...current,posture:this.posture,rotation:{...current.rotation,torso:qarr(quaternion)},position};}
}
export class FaceCalibrationCapture {
 readonly duration=3000;private samples:{time:number;face:Record<string,number>}[]=[];
 constructor(readonly startedAt:number,private threshold=.5){}
 get count(){return this.samples.length;}
 add(p:Pose,now:number){if(!fresh(p,this.startedAt,now,this.samples.at(-1)?.time)||p.confidence<this.threshold||!hasFacialObservation(p.face))return false;const face=Object.fromEntries(Object.entries(p.face).filter(([key,value])=>/^(jaw|mouth|brow|cheek|nose|eyeSquint|eyeWide)/.test(key)&&Number.isFinite(value)&&value>=0&&value<=1));if(!Object.keys(face).length)return false;this.samples.push({time:p.time,face});return true;}
 finish(now:number,current:Calibration):Calibration{if(!continuous(this.samples,this.startedAt,now))throw Error('Not enough fresh face samples over three seconds. Keep your face visible with a relaxed mouth.');const keys=new Set(this.samples.flatMap(s=>Object.keys(s.face))),face:Record<string,number>={};for(const key of keys){const values=this.samples.flatMap(s=>s.face[key]===undefined?[]:[s.face[key]]);if(values.length>=this.samples.length*.8)face[key]=median(values);}if(!Object.keys(face).length)throw Error('Face channels were not consistent. Retry with your face visible.');return {...current,face};}
}
export class HeadCalibrationCapture {
  readonly duration=3000;private samples:Sample[]=[];
  constructor(readonly startedAt:number,private threshold=.5){}
  get count(){return this.samples.length;}
  add(p:Pose,now:number) {
    if(!p.valid||p.time<this.startedAt||p.time>now||now-p.time>250||p.time<= (this.samples.at(-1)?.time??-Infinity))return false;
    if((p.jointConfidence?.head??p.confidence)<this.threshold||(p.rotation.neck&&(p.jointConfidence?.neck??p.confidence)<this.threshold))return false;
    const q=combinedHead(p.rotation);if(!q)return false;
    const left=eyeGaze(p.face,'Left'),right=eyeGaze(p.face,'Right');
    const hasEyes=Object.entries(p.face).some(([k,v])=>k.startsWith('eyeLook')&&Number.isFinite(v));
    this.samples.push({time:p.time,q,eyes:hasEyes?{leftX:left.x,leftY:left.y,rightX:right.x,rightY:right.y}:undefined});return true;
  }
  finish(now:number,current:Calibration):Calibration {
    const first=this.samples[0],last=this.samples.at(-1);
    if(now-this.startedAt<this.duration||this.samples.length<10||!first||!last||first.time-this.startedAt>500||now-last.time>350||last.time-first.time<2400||this.samples.some((s,i)=>i>0&&s.time-this.samples[i-1].time>650))throw new Error('Not enough fresh head tracking over three seconds. Keep your face visible and retry. Body tracking is not required.');
    const {quaternion,indices}=robustNeutral(this.samples.map(s=>s.q));
    const eyes=indices.flatMap(i=>this.samples[i].eyes?[this.samples[i].eyes!]:[]);
    const eyeNeutral=eyes.length>=10?Object.fromEntries((['leftX','leftY','rightX','rightY'] as const).map(key=>[key,median(eyes.map(e=>e[key]))])) as unknown as EyeNeutral:undefined;
    const rotation={...current.rotation};delete rotation.head;delete rotation.neck;
    return {...current,rotation,headNeutral:qarr(quaternion) as Q,eyeNeutral};
  }
}
export const cameraGuidance={
  Below:'Keep the phone below your monitor. Look naturally at the monitor, with your head comfortable; do not tilt down toward the lens.',
  Above:'Keep the camera above your monitor. Look naturally at the monitor; do not raise your chin toward the lens.',
  'Eye Level':'Look naturally at your monitor and relax your head. Keep your usual sitting position.',
  Side:'Look naturally at your monitor rather than turning toward the camera at the side. Keep your face visible.',
  Custom:'Keep the camera in its streaming position. Look naturally at your monitor with your head relaxed.'
} as const;
export function resetHeadCalibration(current:Calibration):Calibration {const rotation={...current.rotation};delete rotation.head;delete rotation.neck;return {...current,rotation,headNeutral:undefined,eyeNeutral:undefined};}
/** Shared three-second head-only capture for remote controls and calibration UI. */
export function captureNeutralHead(read:()=>Pose,current:Calibration,signal:AbortSignal):Promise<Calibration>{
 return new Promise((resolve,reject)=>{
  if(signal.aborted){reject(new Error('Head calibration cancelled.'));return;}
  const capture=new HeadCalibrationCapture(performance.now());
  const finish=()=>{clearInterval(timer);signal.removeEventListener('abort',cancel);};
  const cancel=()=>{finish();reject(new Error('Head calibration cancelled.'));};
  const timer=setInterval(()=>{try{const now=performance.now();capture.add(read(),now);if(now-capture.startedAt>=capture.duration){const result=capture.finish(now,current);finish();resolve(result);}}catch(error){finish();reject(error);}},50);
  signal.addEventListener('abort',cancel,{once:true});
 });
}
