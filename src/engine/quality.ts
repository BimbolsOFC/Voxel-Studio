import {Quaternion,Vector3} from 'three';

/** Hysteresis preserves an already observed landmark through a small confidence
 * dip, but never initializes a joint from a weak or absent observation. */
export class ConfidenceLatch {
  private last=new Map<string|number,number>();
  accept(key:string|number,score:number,time:number,threshold:number){
    const previous=this.last.get(key),continuing=previous!==undefined&&time>=previous&&time-previous<250;
    const minimum=continuing?Math.max(.1,threshold-.12):threshold;
    if(!Number.isFinite(score)||score<minimum)return false;
    this.last.set(key,time);return true;
  }
  clear(){this.last.clear();}
}
/** Quaternion adaptation of a speed-dependent low-pass filter. Signed angular
 * velocity cancels alternating noise instead of mistaking jitter for motion. */
export class MotionSmoother {
  private previous?:Quaternion;private velocity=new Vector3();
  response(target:Quaternion,dt:number,smoothing:number){
    dt=Math.max(1/240,Math.min(dt,.1));
    if(this.previous){const delta=this.previous.clone().invert().multiply(target).normalize();if(delta.w<0)delta.set(-delta.x,-delta.y,-delta.z,-delta.w);const length=Math.hypot(delta.x,delta.y,delta.z),angle=2*Math.atan2(length,Math.max(0,delta.w));const angular=length>1e-8?new Vector3(delta.x,delta.y,delta.z).multiplyScalar(angle/(length*dt)):new Vector3();this.velocity.lerp(angular,1/(1+1/(2*Math.PI*1.5*dt)));}
    this.previous=target.clone();const speed=this.velocity.length(),amount=Math.max(0,Math.min(1,smoothing));
    const cutoff=1+10*Math.pow(1-amount,3)+(0.1+3*amount)*speed;
    return {alpha:amount===0?1:1/(1+1/(2*Math.PI*cutoff*dt)),maxStep:(4*Math.PI+Math.min(speed,4*Math.PI)*.5)*dt};
  }
  reset(){this.previous=undefined;this.velocity.set(0,0,0);}
}

/** A measured mean only. Face/hand presence must not be reported as body visibility. */
export function measuredBodyVisibility(points:readonly {visibility?:number}[]|undefined):number|null {const values=(points??[]).map(point=>point.visibility).filter((value):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1);return values.length?values.reduce((sum,value)=>sum+value,0)/values.length:null;}
