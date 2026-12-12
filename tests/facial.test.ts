import {it,expect} from 'vitest';
import {facialSensitivity,FacialRecovery,hasFacialObservation} from '../src/engine/facial';
import {defaults,idlePose,neutralCalibration} from '../src/state';
import {calibratePose} from '../src/engine/math';
it('keeps gaze signed and gives independent bounded feature gains',()=>{const f=facialSensitivity({voxelEyeYLeft:-.4,eyeBlinkRight:.5,browInnerUp:.5,jawOpen:.4,mouthSmileLeft:.5},{...defaults,gazeSensitivity:2,blinkSensitivity:0,browSensitivity:.5,mouthSensitivity:2,smileSensitivity:.2});expect(f).toEqual({voxelEyeYLeft:-.8,eyeBlinkRight:0,browInnerUp:.25,jawOpen:.8,mouthSmileLeft:.1});});
it('omitted face channels recover instead of remaining latched',()=>{const filter=new FacialRecovery();for(let i=0;i<60;i++)filter.update({jawOpen:1,eyeBlinkLeft:1},1/60,true);let result={jawOpen:1};for(let i=0;i<120;i++)result=filter.update({eyeBlinkLeft:0},1/60,true) as typeof result;expect(result.jawOpen??0).toBeLessThan(.01);});
it('retains independent blink direction and drops coefficients after loss',()=>{const filter=new FacialRecovery();const first=filter.update({eyeBlinkLeft:1,eyeBlinkRight:0,voxelEyeYLeft:-1},.05,true);expect(first.eyeBlinkLeft).toBeGreaterThan(.7);expect(first.eyeBlinkRight).toBe(0);expect(first.voxelEyeYLeft).toBeLessThan(0);let result=first;for(let i=0;i<180;i++)result=filter.update({},1/60,false);expect(Math.abs(result.voxelEyeYLeft??0)).toBeLessThan(.001);});

it('applies feature sensitivity in the calibrated desktop pose consumed by all outputs',()=>{const p={...idlePose(),valid:true,face:{jawOpen:.4,eyeLookUpLeft:.2}};const corrected=calibratePose(p,neutralCalibration,1,65,0,false,{...defaults,mouthSensitivity:2,gazeSensitivity:2});expect(corrected.face.jawOpen).toBeCloseTo(.8);expect(corrected.face.voxelEyeYLeft).toBeCloseTo(-.4);expect(p.face.jawOpen).toBe(.4);});

it('calibrated eye offsets do not falsely count as a fresh observed face',()=>{expect(hasFacialObservation({voxelEyeXLeft:.4,voxelEyeYLeft:0})).toBe(false);expect(hasFacialObservation({eyeBlinkLeft:0,eyeBlinkRight:0,jawOpen:0})).toBe(true);expect(hasFacialObservation({jawOpen:NaN})).toBe(false);});
