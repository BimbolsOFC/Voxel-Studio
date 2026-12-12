import {describe,it,expect} from 'vitest';
import {Euler,Quaternion,Texture} from 'three';
import {calibratePose,combinedHead,splitHead,qarr} from '../src/engine/math';
import {HeadCalibrationCapture,BodyCalibrationCapture,FaceCalibrationCapture,resetHeadCalibration,robustNeutral} from '../src/engine/calibration';
import {Retargeter} from '../src/engine/retarget';
import {createMinecraftRig} from '../src/engine/rig';
import {defaults,idlePose,neutralCalibration,settingsSchema,calibrationSchema} from '../src/state';
import type {Calibration,Pose} from '../src/state';
const rad=(v:number)=>v*Math.PI/180;
it.each(['seated','standing'] as const)('measures %s body neutral from shoulders without rebasing limbs or head compensation',posture=>{const capture=new BodyCalibrationCapture(1000,posture),q=new Quaternion().setFromEuler(new Euler(0,rad(20),0)),headNeutral=qarr(new Quaternion().setFromEuler(new Euler(rad(-30),0,0))),current={...neutralCalibration,headNeutral,rotation:{leftArm:[.1,0,0,.995] as import('../src/state').Q}};for(let i=0;i<90;i++){const time=1000+i*1000/30;expect(capture.add({...idlePose(),time,valid:true,confidence:1,rotation:{torso:qarr(q)},position:[2,3,-1]},time)).toBe(true);}const calibration=capture.finish(4000,current);expect(calibration.posture).toBe(posture);expect(calibration.headNeutral).toEqual(headNeutral);expect(calibration.rotation.leftArm).toEqual(current.rotation.leftArm);expect(calibration.position).toEqual([2,3,-1]);const p={...idlePose(),valid:true,confidence:1,rotation:{torso:qarr(q.clone().multiply(new Quaternion().setFromEuler(new Euler(0,rad(10),0))))},position:[3,3,-1] as [number,number,number]};const corrected=calibratePose(p,calibration,1,85,0,false,defaults);expect(new Euler().setFromQuaternion(new Quaternion().fromArray(corrected.rotation.torso!),'YXZ').y).toBeCloseTo(rad(10));expect(corrected.position).toEqual([1,0,0]);});
it('body neutral rejects a few angular/position outliers and requires fresh continuous confidence',()=>{const capture=new BodyCalibrationCapture(1000,'seated');for(let i=0;i<90;i++){const time=1000+i*1000/30,odd=i%20===0;capture.add({...idlePose(),time,valid:true,confidence:1,rotation:{torso:qarr(new Quaternion().setFromEuler(new Euler(0,odd?rad(80):0,0)))},position:odd?[100,100,100]:[1,2,3]},time);}const result=capture.finish(4000,neutralCalibration);expect(result.position).toEqual([1,2,3]);expect(new Quaternion().fromArray(result.rotation.torso!).angleTo(new Quaternion())).toBeLessThan(1e-6);const frozen=new BodyCalibrationCapture(1000,'standing'),p={...idlePose(),valid:true,time:1000,confidence:1,rotation:{torso:[0,0,0,1] as import('../src/state').Q}};expect(frozen.add(p,1000)).toBe(true);expect(frozen.add(p,1001)).toBe(false);expect(frozen.add({...p,time:1100,jointConfidence:{torso:.1}},1100)).toBe(false);expect(()=>frozen.finish(4000,neutralCalibration)).toThrow('fresh body');});
it('face-only neutral uses median coefficients while preserving blink, gaze and head neutrality',()=>{const capture=new FaceCalibrationCapture(1000),current={...neutralCalibration,headNeutral:[0,0,0,1] as import('../src/state').Q,posture:'seated' as const};for(let i=0;i<90;i++){const time=1000+i*1000/30;capture.add({...idlePose(),time,valid:true,confidence:1,face:{jawOpen:i%20===0?.8:.1,mouthSmileLeft:.2,eyeBlinkLeft:1,eyeLookUpLeft:.5,voxelEyeYLeft:-.5}},time);}const result=capture.finish(4000,current);expect(result.face).toEqual({jawOpen:.1,mouthSmileLeft:.2});expect(result.headNeutral).toEqual(current.headNeutral);expect(result.posture).toBe('seated');expect(result.position).toEqual(current.position);});
it('face calibration rejects missing or frozen channels and ignores inconsistent channels',()=>{const capture=new FaceCalibrationCapture(1000);expect(capture.add({...idlePose(),valid:true,time:1000,confidence:1,face:{voxelEyeXLeft:.5}},1000)).toBe(false);for(let i=0;i<90;i++){const time=1000+i*1000/30;capture.add({...idlePose(),time,valid:true,confidence:1,face:{jawOpen:.1,...(i<10?{browInnerUp:.3}:{})}},time);}expect(capture.finish(4000,neutralCalibration).face).toEqual({jawOpen:.1});const frozen=new FaceCalibrationCapture(1000),p={...idlePose(),time:1000,valid:true,confidence:1,face:{jawOpen:0}};expect(frozen.add(p,1000)).toBe(true);expect(frozen.add(p,1010)).toBe(false);expect(()=>frozen.finish(4000,neutralCalibration)).toThrow('fresh face');});
it('posture metadata round-trips without changing older calibration profiles',()=>{expect(calibrationSchema.parse(neutralCalibration)).toEqual(neutralCalibration);for(const posture of ['seated','standing'])expect(calibrationSchema.parse({...neutralCalibration,posture}).posture).toBe(posture);expect(calibrationSchema.safeParse({...neutralCalibration,posture:'guess'}).success).toBe(false);});
const orientation=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(new Euler(rad(x),rad(y),rad(z),'YXZ'));
const options={threshold:.5,legs:false,arms:false,body:false,head:true,armWidth:4};
const raw=(q:Quaternion,time=100)=>new Retargeter().solve({head:qarr(q)},time,options);
const process=(p:Pose,c:Calibration,s=defaults)=>calibratePose(p,c,s.sensitivity,85,0,s.mirror,s);
function capture(q:Quaternion,current=neutralCalibration){const sampler=new HeadCalibrationCapture(1000);for(let i=0;i<90;i++){const time=1000+i*1000/30,p=raw(q,time);sampler.add(p,time);}return sampler.finish(4000,current);}

describe('Measured smartphone camera compensation',()=>{
  it.each([15,30,45])('removes a %i degree low-camera neutral bias without body landmarks',angle=>{
    const camera=orientation(-angle),cal=capture(camera),neutral=process(raw(camera),cal);
    expect(combinedHead(neutral.rotation)!.angleTo(new Quaternion())).toBeLessThan(1e-6);
    expect(cal.rotation.torso).toBeUndefined();expect(cal.headNeutral).toBeDefined();
    for(const movement of [orientation(-20),orientation(20),orientation(0,-25),orientation(0,25),orientation(0,0,-15),orientation(0,0,15),orientation(18,23,-12)]){
      const corrected=process(raw(camera.clone().multiply(movement)),cal);
      expect(combinedHead(corrected.rotation)!.angleTo(movement)).toBeLessThan(1e-6);
    }
  });
  it('cancels mixed camera pitch/yaw/roll in neutral coordinates, then preserves natural motion',()=>{
    const camera=orientation(-30,25,17),cal=capture(camera),movement=orientation(18,-22,13);
    const corrected=process(raw(camera.clone().multiply(movement)),cal);
    const rig=createMinecraftRig(new Texture(),false,false);rig.nodes.neck.quaternion.fromArray(corrected.rotation.neck!);rig.head.quaternion.fromArray(corrected.rotation.head!);rig.root.updateMatrixWorld(true);
    expect(rig.head.getWorldQuaternion(new Quaternion()).angleTo(movement)).toBeLessThan(1e-6);
  });
  it('composes legacy head/neck calibration once and prefers the new neutral when both exist',()=>{
    const camera=orientation(-30,18,12),movement=orientation(15,-20,8),p=raw(camera.clone().multiply(movement));
    const legacy={...neutralCalibration,rotation:splitHead(camera)};
    expect(combinedHead(process(p,legacy).rotation)!.angleTo(movement)).toBeLessThan(1e-6);
    const newCal={...legacy,headNeutral:qarr(camera)};
    expect(combinedHead(process(p,newCal).rotation)!.angleTo(movement)).toBeLessThan(1e-6);
    const snapshot=JSON.stringify(p);expect(process(p,newCal)).toEqual(process(p,newCal));expect(JSON.stringify(p)).toBe(snapshot);
  });
  it('applies each manual offset immediately after sensitivity, without changing body or arm calibration',()=>{
    const camera=orientation(-30),cal=capture(camera);const p=raw(camera);p.rotation.leftArm=qarr(orientation(0,0,20));
    for(const [key,expected] of [['headPitchOffset',orientation(25)],['headYawOffset',orientation(0,-35)],['headRollOffset',orientation(0,0,40)]] as const){const s={...defaults,sensitivity:.2,[key]:key==='headYawOffset'?-35:key==='headPitchOffset'?25:40};const corrected=process(p,cal,s);expect(combinedHead(corrected.rotation)!.angleTo(expected)).toBeLessThan(1e-6);}
    const disabled=process(p,cal,{...defaults,cameraCompensation:false,headPitchOffset:40});expect(combinedHead(disabled.rotation)!.angleTo(camera)).toBeLessThan(1e-6);
  });
  it.each(['Below','Above','Eye Level','Side','Custom'] as const)('%s never injects a guessed physical angle',cameraPosition=>{const p=raw(new Quaternion()),s={...defaults,cameraPosition};expect(combinedHead(process(p,neutralCalibration,s).rotation)!.angleTo(new Quaternion())).toBeLessThan(1e-6);});
  it('preserves the torso parent transform when head correction is distributed back to the rig',()=>{
    const neutral=orientation(-30,10),movement=orientation(12,-18),torso=orientation(0,20,8),p=raw(neutral.clone().multiply(movement));p.rotation.torso=qarr(torso);
    const corrected=process(p,capture(neutral));const combined=new Quaternion().fromArray(corrected.rotation.torso!).multiply(combinedHead(corrected.rotation)!);
    expect(combined.angleTo(torso.multiply(movement))).toBeLessThan(1e-6);
  });
});

describe('Three-second head-only calibration',()=>{
  it('rejects duplicate, stale, future, low-confidence, invalid and body-only samples',()=>{
    const sampler=new HeadCalibrationCapture(1000),p=raw(orientation(-30),1000);
    expect(sampler.add(p,1000)).toBe(true);expect(sampler.add(p,1050)).toBe(false);
    expect(sampler.add(raw(orientation(),999),1000)).toBe(false);expect(sampler.add(raw(orientation(),1100),1500)).toBe(false);expect(sampler.add(raw(orientation(),1600),1500)).toBe(false);
    const weak=raw(orientation(),1100);weak.jointConfidence!.head=.1;expect(sampler.add(weak,1100)).toBe(false);
    const bad=raw(orientation(),1200);bad.rotation.head=[0,0,0,0];expect(sampler.add(bad,1200)).toBe(false);
    const body=idlePose();body.valid=true;body.time=1300;body.rotation.torso=[0,0,0,1];expect(sampler.add(body,1300)).toBe(false);
    expect(()=>sampler.finish(4000,neutralCalibration)).toThrow('fresh head');
  });
  it('requires continuous fresh coverage for three seconds rather than repeatedly reading one held pose',()=>{
    const sampler=new HeadCalibrationCapture(1000);for(let i=0;i<10;i++)sampler.add(raw(orientation(),1000+i*30),1000+i*30);
    expect(()=>sampler.finish(4000,neutralCalibration)).toThrow('fresh head');
    const gap=new HeadCalibrationCapture(1000);for(const start of [1000,3100])for(let i=0;i<10;i++)gap.add(raw(orientation(),start+i*90),start+i*90);
    expect(()=>gap.finish(4000,neutralCalibration)).toThrow('fresh head');
  });
  it('averages antipodal samples robustly, rejecting brief outliers and retaining the actual neutral',()=>{
    const camera=orientation(-30,20,8),values=Array.from({length:90},(_,i)=>{const q=camera.clone().multiply(orientation(i%2?.2:-.2));return i%2?q.set(-q.x,-q.y,-q.z,-q.w):q;});
    for(let i=0;i<8;i++)values[i]=orientation(45,-60,30);
    expect(robustNeutral(values).quaternion.angleTo(camera)).toBeLessThan(rad(.1));
    expect(()=>robustNeutral(Array.from({length:90},(_,i)=>orientation(i-45)))).toThrow('still');
  });
  it('keeps body/position/expression calibration during head-only recenter and reset',()=>{
    const current={...neutralCalibration,position:[2,3,4] as [number,number,number],face:{jawOpen:.1},rotation:{torso:qarr(orientation(0,10)),...splitHead(orientation(20))}};
    const calibrated=capture(orientation(-30),current);expect(calibrated.position).toEqual(current.position);expect(calibrated.face).toEqual(current.face);expect(calibrated.rotation.torso).toEqual(current.rotation.torso);expect(calibrated.rotation.head).toBeUndefined();
    const reset=resetHeadCalibration(calibrated);expect(reset.headNeutral).toBeUndefined();expect(reset.rotation.torso).toEqual(current.rotation.torso);
  });
  it('accepts reliable head samples even if aggregate body confidence is weak',()=>{
    const sampler=new HeadCalibrationCapture(1000);for(let i=0;i<15;i++){const time=1000+i*200,p=raw(orientation(-45),time);p.confidence=.1;sampler.add(p,time);}expect(sampler.finish(4000,neutralCalibration).headNeutral).toBeDefined();
  });
});

describe('Eye neutral, live offsets and profile compatibility',()=>{
  it('recenters measured up/down gaze and applies signed horizontal/vertical offsets once',()=>{
    const sampler=new HeadCalibrationCapture(1000);for(let i=0;i<90;i++){const time=1000+i*1000/30,p=raw(orientation(-30),time);p.face={eyeLookUpLeft:.7,eyeLookUpRight:.6,eyeLookOutLeft:.2,eyeLookInRight:.2};sampler.add(p,time);}const cal=sampler.finish(4000,neutralCalibration),p=raw(orientation(-30));p.face={eyeLookUpLeft:.7,eyeLookUpRight:.6,eyeLookOutLeft:.2,eyeLookInRight:.2,eyeBlinkLeft:.8};
    const centered=process(p,cal);expect(centered.face.voxelEyeYLeft).toBeCloseTo(0);expect(centered.face.voxelEyeXRight).toBeCloseTo(0);expect(centered.face.eyeBlinkLeft).toBe(.8);
    const offset=process(p,cal,{...defaults,horizontalEyeOffset:-.4,verticalEyeOffset:.3});expect(offset.face.voxelEyeXLeft).toBeCloseTo(-.4);expect(offset.face.voxelEyeYRight).toBeCloseTo(.3);
    p.face.eyeLookUpLeft=.2;expect(process(p,cal).face.voxelEyeYLeft).toBeCloseTo(.5);
    expect(process(p,cal,{...defaults,cameraCompensation:false}).face.voxelEyeYLeft).toBeCloseTo(-.2);
  });
  it('loads old profiles and round-trips the new offsets and measured neutral',()=>{
    expect(settingsSchema.parse({name:'Existing avatar'}).headPitchOffset).toBe(0);expect(calibrationSchema.parse(neutralCalibration)).toEqual(neutralCalibration);
    const s={...defaults,headPitchOffset:-45,headYawOffset:45,verticalEyeOffset:-.75,cameraPosition:'Side'};expect(settingsSchema.parse(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const cal=capture(orientation(-30));expect(calibrationSchema.parse(JSON.parse(JSON.stringify(cal))).headNeutral).toEqual(cal.headNeutral);
    expect(settingsSchema.safeParse({...defaults,headPitchOffset:46}).success).toBe(false);
  });
});
