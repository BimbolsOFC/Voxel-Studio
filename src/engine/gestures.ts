import {gesture} from './math';
import type {Landmark} from './math';
/** Capture-time gesture hysteresis. Missing hands clear history immediately,
 * so a reappearing hand cannot complete a wave from stale positions. */
export class HandGestureTracker {
 private history:{time:number;x:number}[]=[];
 private last=-Infinity;private candidate='None';private candidateAt=0;private stable='None';
 reset(){this.history=[];this.last=-Infinity;this.candidate=this.stable='None';this.candidateAt=0;}
 update(points:Landmark[]|undefined,time:number){
  if(!Number.isFinite(time)||!points||points.length<21||points.some(p=>!Number.isFinite(p.x+p.y+p.z))){this.reset();return 'None';}
  if(time<=this.last||time-this.last>400)this.reset();this.last=time;
  let next=gesture(points);
  if(next==='Open'){
   this.history.push({time,x:points[0].x});this.history=this.history.filter(p=>time-p.time<=900).slice(-64);
   const width=Math.hypot(points[5].x-points[17].x,points[5].y-points[17].y);
   const excursion=Math.max(.015,width*.2),range=Math.max(...this.history.map(p=>p.x))-Math.min(...this.history.map(p=>p.x));
   let direction=0,extreme=this.history[0].x,turns=0;
   for(const sample of this.history.slice(1)){
    const delta=sample.x-extreme;
    if(!direction){if(Math.abs(delta)>=excursion){direction=Math.sign(delta);extreme=sample.x;}}
    else if(delta*direction>=0)extreme=sample.x;
    else if(Math.abs(delta)>=excursion){direction=-direction;extreme=sample.x;turns++;}
   }
   if(this.history.length>=6&&range>=Math.max(.08,width*.9)&&turns>=2)next='Wave';
  }else this.history=[];
  if(next!==this.candidate){this.candidate=next;this.candidateAt=time;}
  if(time-this.candidateAt>=80)this.stable=this.candidate;
  return this.stable;
 }
}
