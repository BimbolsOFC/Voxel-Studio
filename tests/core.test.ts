import {describe,it,expect} from 'vitest';
import {Vector3,Quaternion} from 'three';
import {settingsSchema,idlePose,neutralCalibration,poseSchema} from '../src/state';
import {solveLimb,twoBoneIK,calibratePose,gesture,mouthState,eulerQ,combinedHead} from '../src/engine/math';
import {validateGLB} from '../src/engine/avatar';
describe('Stage 1 · skins and model safety',()=>{
  it('rejects invalid GLB headers and external model resources',()=>{
    expect(()=>validateGLB(new ArrayBuffer(16))).toThrow();
    const json=JSON.stringify({asset:{version:'2.0'},buffers:[{uri:'https://example.com/secret'}]});const bytes=new TextEncoder().encode(json.padEnd(Math.ceil(json.length/4)*4));const buffer=new ArrayBuffer(20+bytes.length),v=new DataView(buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,buffer.byteLength,true);v.setUint32(12,bytes.length,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(buffer,20).set(bytes);expect(()=>validateGLB(buffer)).toThrow('External');
  });
});
describe('Stages 2–3 · face, quaternion retargeting and IK',()=>{
  it('turns the upper bone toward its measured endpoint',()=>{const [q,r]=solveLimb({x:0,y:0,z:0},{x:1,y:0,z:0},{x:1,y:1,z:0});const end=new Vector3(0,-1,0).applyQuaternion(new Quaternion().fromArray(q));expect(end.x).toBeCloseTo(1);const lower=new Vector3(0,-1,0).applyQuaternion(new Quaternion().fromArray(q).multiply(new Quaternion().fromArray(r)));expect(lower.y).toBeCloseTo(-1);});
  it('solves a reachable end effector and clamps an unreachable target',()=>{const root=new Vector3(),target=new Vector3(0,1.5,0),pole=new Vector3(1,0,0);const elbow=twoBoneIK(root,target,pole,1,1);expect(elbow.distanceTo(root)).toBeCloseTo(1);expect(elbow.distanceTo(target)).toBeCloseTo(1);expect(twoBoneIK(root,new Vector3(0,10,0),pole,1,1).length()).toBeCloseTo(1);});
  it('removes a neutral head offset and mirrors left/right bones',()=>{const p=idlePose();p.valid=true;p.rotation.head=eulerQ(.2,.3,.1);p.rotation.leftArm=eulerQ(0,0,.4);const c={...neutralCalibration,rotation:{head:p.rotation.head}};const calibrated=calibratePose(p,c,1,65,0,true);expect(calibrated.rotation.head![3]).toBeCloseTo(1);expect(calibrated.rotation.rightArm).toBeDefined();expect(calibrated.rotation.leftArm).toBeUndefined();});
  it('limits sensitivity instead of producing abrupt full turns',()=>{const p=idlePose();p.rotation.head=eulerQ(0,1,0);const result=calibratePose(p,neutralCalibration,3,30,.01,false);const angle=combinedHead(result.rotation)!.angleTo(new Quaternion());expect(angle).toBeCloseTo(Math.PI/6);});
  it('rejects non-finite or malformed network poses',()=>{expect(poseSchema.safeParse({...idlePose(),rotation:{head:[NaN,0,0,1]}}).success).toBe(false);});
});
describe('Stage 4 · lip sync',()=>{it('selects all five mouth states at meaningful thresholds',()=>{expect(mouthState(0,0,0)).toBe('Closed');expect(mouthState(.3,0,0)).toBe('Slightly open');expect(mouthState(.8,0,0)).toBe('Fully open');expect(mouthState(.1,.6,0)).toBe('Smile');expect(mouthState(.8,.6,0)).toBe('Fully open');expect(mouthState(.8,0,.9)).toBe('Surprised');});});
describe('Stages 5–6 · persistence and calibration validation',()=>{
  it('migrates missing preferences and prevents out-of-range imports',()=>{expect(settingsSchema.parse({name:'My skin'}).renderFps).toBe(60);expect(settingsSchema.safeParse({smoothing:2}).success).toBe(false);expect(settingsSchema.safeParse({bgColor:'url(javascript:1)'}).success).toBe(false);});
});
describe('Stage 3 · hand gestures',()=>{
  it('classifies a curled hand as a fist',()=>{const l=Array.from({length:21},(_,i)=>({x:i===0?0:1,y:0,z:0}));for(const i of [8,12,16,20])l[i]={x:.3,y:0,z:0};expect(gesture(l)).toBe('Fist');});
});
