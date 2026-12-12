import {measuredBodyVisibility} from '../src/engine/quality';
import {describe,it,expect} from 'vitest';
import {Quaternion,Vector3} from 'three';
import {ConfidenceLatch,MotionSmoother} from '../src/engine/quality';
import {JointRecovery} from '../src/engine/rig';
import {idlePose} from '../src/state';
const rotation=(angle:number)=>new Quaternion().setFromAxisAngle(new Vector3(0,0,1),angle);
function renderStep(q:Quaternion,target:Quaternion,filter?:MotionSmoother){const dt=1/60,distance=q.angleTo(target);if(filter){const {alpha,maxStep}=filter.response(target,dt,.45);return q.slerp(target,Math.min(alpha,maxStep/Math.max(distance,.0001)));}const alpha=1-Math.exp(-dt*(35-.45*27+Math.min(distance*12,18)));return q.slerp(target,Math.min(alpha,Math.PI*4*dt/Math.max(distance,.0001)));}
describe('Tracking confidence continuity',()=>{
  it('requires strong acquisition, tolerates a small dip, and rejects a real loss',()=>{const c=new ConfidenceLatch();expect(c.accept('elbow',.44,0,.5)).toBe(false);expect(c.accept('elbow',.8,20,.5)).toBe(true);expect(c.accept('elbow',.44,60,.5)).toBe(true);expect(c.accept('elbow',.1,100,.5)).toBe(false);expect(c.accept('elbow',.44,400,.5)).toBe(false);});
  it('does not share confidence between joints, restart times or reset sessions',()=>{const c=new ConfidenceLatch();c.accept('left',1,100,.5);expect(c.accept('right',.44,120,.5)).toBe(false);expect(c.accept('left',.44,50,.5)).toBe(false);c.clear();expect(c.accept('left',.44,130,.5)).toBe(false);expect(c.accept('left',NaN,140,.5)).toBe(false);});
  it('renderer recovery accepts continued borderline observations without accepting weak acquisition',()=>{const p=idlePose();p.time=1;p.rotation.leftArm=rotation(.2).toArray();p.jointConfidence={leftArm:.44};const r=new JointRecovery();r.accept(p,0,.5);expect(r.target('leftArm',0,true,.35,new Quaternion()).angleTo(new Quaternion())).toBe(0);p.time=2;p.jointConfidence.leftArm=.9;r.accept(p,10,.5);p.time=3;p.jointConfidence.leftArm=.44;p.rotation.leftArm=rotation(.5).toArray();r.accept(p,50,.5);expect(r.target('leftArm',50,true,.35,new Quaternion()).angleTo(rotation(.5))).toBeLessThan(.0001);});
});
describe('Speed-adaptive quaternion smoothing',()=>{
  it('reduces steady alternating jitter compared with the previous renderer filter',()=>{const old=new Quaternion(),next=new Quaternion(),filter=new MotionSmoother();let oldPower=0,newPower=0;for(let i=0;i<240;i++){const target=rotation(i%2?.01:-.01);renderStep(old,target);renderStep(next,target,filter);if(i>60){oldPower+=old.angleTo(new Quaternion())**2;newPower+=next.angleTo(new Quaternion())**2;}}expect(newPower).toBeLessThan(oldPower*.85);});
  it('reaches a fast turn sooner while keeping each frame bounded',()=>{const filter=new MotionSmoother(),old=new Quaternion(),next=new Quaternion();let oldReached=0,newReached=0;for(let i=0;i<60;i++){const target=rotation(i<10?0:Math.PI/2),before=next.clone();renderStep(old,target);renderStep(next,target,filter);expect(before.angleTo(next)).toBeLessThanOrEqual(6*Math.PI/60+1e-6);if(i>=10){if(!oldReached&&old.angleTo(target)<.1)oldReached=i-9;if(!newReached&&next.angleTo(target)<.1)newReached=i-9;}}expect(newReached).toBeGreaterThan(0);expect(newReached).toBeLessThan(oldReached);});
  it('handles quaternion sign changes without false angular velocity',()=>{const f=new MotionSmoother(),q=rotation(.6);f.response(q,1/60,.45);const result=f.response(new Quaternion(-q.x,-q.y,-q.z,-q.w),1/60,.45);expect(result.maxStep).toBeCloseTo(4*Math.PI/60);expect(result.alpha).toBeLessThan(.3);});
  it('zero smoothing is direct and reset discards prior velocity',()=>{const f=new MotionSmoother();f.response(rotation(0),1/60,.45);f.response(rotation(1),1/60,.45);f.reset();const state=f.response(rotation(1),1/60,0);expect(state.alpha).toBe(1);expect(state.maxStep).toBeCloseTo(4*Math.PI/60);});
});

it('body visibility stays unavailable when only face or hand presence is known',()=>{expect(measuredBodyVisibility(undefined)).toBeNull();expect(measuredBodyVisibility([])).toBeNull();expect(measuredBodyVisibility([{}])).toBeNull();});
it('body visibility uses finite measured landmarks rather than assumed confidence',()=>{expect(measuredBodyVisibility([{visibility:.2},{visibility:.4},{visibility:NaN},{visibility:2},{}])).toBeCloseTo(.3);});
