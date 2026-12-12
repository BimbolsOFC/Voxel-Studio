import type {Settings} from '../state';
export type FeatureSensitivity=Pick<Settings,'blinkSensitivity'|'gazeSensitivity'|'browSensitivity'|'mouthSensitivity'|'smileSensitivity'>;
/** Applied once after calibration; signed gaze remains signed. */
export function facialSensitivity(face:Record<string,number>,settings?:Partial<FeatureSensitivity>){const result:Record<string,number>={};for(const [key,value] of Object.entries(face)){const group=key.startsWith('voxelEye')||key.startsWith('eyeLook')?'gazeSensitivity':key.startsWith('eyeBlink')?'blinkSensitivity':key.startsWith('brow')?'browSensitivity':key.startsWith('mouthSmile')?'smileSensitivity':key.startsWith('mouth')||key==='jawOpen'?'mouthSensitivity':undefined;const gain=group?settings?.[group]??1:1;result[key]=Number.isFinite(value)?Math.max(key.startsWith('voxelEye')?-1:0,Math.min(1,value*gain)):0;}return result;}
/** Keep render-rate filtering bounded, including coefficients omitted from later packets. */
export class FacialRecovery {
 private values:Record<string,number>={};
 update(target:Record<string,number>,dt:number,tracking:boolean){dt=Math.max(0,Math.min(.1,dt));for(const key of new Set([...Object.keys(this.values),...Object.keys(target)])){const observed=tracking&&Number.isFinite(target[key]),goal=observed?target[key]:0;const rate=observed?(key.startsWith('eyeBlink')?(goal>(this.values[key]??0)?30:18):16):3;const old=this.values[key]??0;this.values[key]=old+(goal-old)*(1-Math.exp(-dt*rate));if(!observed&&Math.abs(this.values[key])<.0001)delete this.values[key];}return {...this.values};}
 clear(){this.values={};}
}

/** Calibrated gaze offsets alone are not evidence that a face was observed. */
export function hasFacialObservation(face:Record<string,number>){return Object.entries(face).some(([key,value])=>/^(eye(Blink|Look)|brow|mouth|jaw|cheek|nose)/.test(key)&&Number.isFinite(value));}
import type {Expression} from '../state';
/** Recognition is driven by new capture samples, never by repeated render frames. */
export class ExpressionRecognizer {
 private current:Expression='Neutral';private candidate:Expression='Neutral';
 private since=0;private lastSample=-Infinity;private lastFace=-Infinity;
 reset(){this.current=this.candidate='Neutral';this.since=0;this.lastFace=-Infinity;}
 update(face:Record<string,number>,sampleTime:number,now:number,threshold:number,enabled=true,override:Expression|'Auto'='Auto'):Expression {
  if(override!=='Auto'){this.reset();this.lastSample=sampleTime;return override;}
  if(!enabled){this.reset();this.lastSample=sampleTime;return 'Neutral';}
  if(now-this.lastFace>350)this.reset();
  if(!Number.isFinite(sampleTime)||sampleTime>now+5||now-sampleTime>250||sampleTime<=this.lastSample)return this.current;
  this.lastSample=sampleTime;if(!hasFacialObservation(face))return this.current;this.lastFace=sampleTime;
  const value=(key:string)=>Number.isFinite(face[key])?Math.max(0,Math.min(1,face[key])):0;
  const active=(expression:Expression,level:number,limit:number)=>level>Math.max(0,limit-(this.current===expression ? .12 : 0));
  let next:Expression='Neutral';
  if(active('Happy',Math.max(value('mouthSmileLeft'),value('mouthSmileRight')),threshold))next='Happy';
  if(active('Angry',Math.max(value('browDownLeft'),value('browDownRight')),threshold))next='Angry';
  if(active('Surprised',value('jawOpen'),.65)&&active('Surprised',value('browInnerUp'),.4))next='Surprised';
  if(next!==this.candidate){this.candidate=next;this.since=sampleTime;}
  if(sampleTime-this.since>=(next==='Neutral'?220:90))this.current=next;
  return this.current;
 }
}
/** Match the companion's explicit expression channels, without modifying raw tracking. */
export function expressionCoefficients(face:Record<string,number>,expression:Expression){const result={...face};const raise=(key:string,value:number)=>{result[key]=Math.max(result[key]??0,value);};const both=(name:string,value:number)=>{raise(name+'Left',value);raise(name+'Right',value);};switch(expression){case 'Happy':both('mouthSmile',.9);break;case 'Laughing':both('mouthSmile',.9);raise('jawOpen',.65);break;case 'Sleeping':both('eyeBlink',1);break;case 'Surprised':raise('jawOpen',.8);raise('browInnerUp',.8);break;case 'Angry':both('browDown',.8);break;case 'Sad':both('mouthFrown',.6);raise('browInnerUp',.6);break;case 'Confused':raise('browOuterUpLeft',.8);break;case 'Embarrassed':both('mouthSmile',.4);break;}return result;}
