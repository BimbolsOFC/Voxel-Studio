import {it,expect} from 'vitest';
import {Quaternion,Euler} from 'three';
import {defaults,idlePose,neutralCalibration,settingsSchema} from '../src/state';
import {calibratePose,combinedHead,splitHead,qarr} from '../src/engine/math';
const turn=(degrees:number)=>new Quaternion().setFromEuler(new Euler(degrees*Math.PI/180,0,0));
it('applies independent body-part gains without mutating raw pose or changing other parts',()=>{
 const raw={...idlePose(),valid:true,position:[1,2,3] as [number,number,number],rotation:{...splitHead(turn(20)),torso:qarr(turn(20)),leftArm:qarr(turn(20)),leftElbow:qarr(turn(30)),rightArm:qarr(turn(20)),leftWrist:qarr(turn(20)),leftLeg:qarr(turn(20))}};
 const before=JSON.stringify(raw),settings={...defaults,headMotionSensitivity:.5,torsoSensitivity:.5,leftArmSensitivity:0,wristSensitivity:2,legSensitivity:.5};
 const result=calibratePose(raw,neutralCalibration,1,85,0,false,settings);
 const angle=(q:number[]|undefined)=>new Quaternion().fromArray(q!).angleTo(new Quaternion())*180/Math.PI;
 expect(combinedHead(result.rotation)!.angleTo(turn(10))).toBeLessThan(1e-6);expect(angle(result.rotation.torso)).toBeCloseTo(10);
 expect(angle(result.rotation.leftArm)).toBeCloseTo(0);expect(angle(result.rotation.leftElbow)).toBeCloseTo(0);expect(angle(result.rotation.rightArm)).toBeCloseTo(20);
 expect(angle(result.rotation.leftWrist)).toBeCloseTo(40);expect(angle(result.rotation.leftLeg)).toBeCloseTo(10);expect(result.position).toEqual([.5,1,1.5]);expect(JSON.stringify(raw)).toBe(before);
});
it('scales monitor-relative motion after camera removal while retaining manual recenter offsets',()=>{
 const mount=turn(-30),movement=turn(20),raw={...idlePose(),valid:true,rotation:splitHead(mount.clone().multiply(movement))};
 const calibration={...neutralCalibration,headNeutral:qarr(mount)};
 const result=calibratePose(raw,calibration,1,85,0,false,{...defaults,headMotionSensitivity:.5,headPitchOffset:5});
 expect(combinedHead(result.rotation)!.angleTo(turn(15))).toBeLessThan(1e-6);
 const frozen=calibratePose(raw,calibration,1,85,0,false,{...defaults,headMotionSensitivity:0,headPitchOffset:5});
 expect(combinedHead(frozen.rotation)!.angleTo(turn(5))).toBeLessThan(1e-6);
});
it('loads older profiles with identity feature gains',()=>{const settings=settingsSchema.parse({name:'Existing avatar'});for(const key of ['headMotionSensitivity','torsoSensitivity','leftArmSensitivity','rightArmSensitivity','wristSensitivity','legSensitivity','blinkSensitivity','gazeSensitivity'] as const)expect(settings[key]).toBe(1);});
