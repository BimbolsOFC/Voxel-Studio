import {Vector3} from 'three';
import type {Landmark} from '../state';
export const fingerNames=['Thumb','Index','Middle','Ring','Little'] as const;
export const fingerChannels=['Left','Right'].flatMap(side=>fingerNames.map(name=>'voxelFinger'+side+name));
/** Curl is the sum of adjacent flexion angles, independent of hand orientation.
 * Aspect corrects normalized image Y to the X/Z units used by MediaPipe. */
export function fingerCurls(hands:{side:'left'|'right';points:Landmark[]}[],aspect=1):Record<string,number>{
 const result:Record<string,number>={};if(!Number.isFinite(aspect)||aspect<=0||aspect>10)return result;
 for(const hand of hands){if(hand.points.length!==21||!hand.points.every(p=>Number.isFinite(p.x+p.y+p.z)))continue;const points=hand.points.map(p=>new Vector3(p.x,p.y*aspect,p.z)),span=points[5].distanceTo(points[17]);if(span<.0001)continue;
  for(let i=0;i<5;i++){const start=1+i*4,a=points[start+1].clone().sub(points[start]),b=points[start+2].clone().sub(points[start+1]),c=points[start+3].clone().sub(points[start+2]);if(Math.min(a.length(),b.length(),c.length())<span*.015)continue;const angle=(u:Vector3,v:Vector3)=>Math.acos(Math.max(-1,Math.min(1,u.dot(v)/(u.length()*v.length()))));result['voxelFinger'+(hand.side==='left'?'Left':'Right')+fingerNames[i]]=Math.max(0,Math.min(1,(angle(a,b)+angle(b,c))/Math.PI));}
 }
 return result;
}
