import {describe,it,expect} from 'vitest';
import {automaticBlink,blinkCoverage,blinkLevels} from '../src/engine/face';
describe('Upper eyelid blinking',()=>{
  it('covers progressively more rows from the top without moving the open pixels',()=>{expect([0,.25,.5,.75,1].map(v=>blinkCoverage(v,16))).toEqual([0,4,8,12,16]);});
  it('clamps out-of-range blendshapes to the eye region',()=>{expect(blinkCoverage(-1,8)).toBe(0);expect(blinkCoverage(2,8)).toBe(8);});
  it('automatic blink closes, briefly holds, then opens smoothly',()=>{expect(automaticBlink(0)).toBe(0);expect(automaticBlink(.04)).toBeCloseTo(.5);expect(automaticBlink(.08)).toBeCloseTo(1);expect(automaticBlink(.105)).toBe(1);expect(automaticBlink(.175)).toBeCloseTo(.5);expect(automaticBlink(.24)).toBe(0);expect(automaticBlink(2)).toBe(0);});
});

it('automatic fallback does not close the opposite eye during a fresh tracked blink',()=>{expect(blinkLevels({voxelFaceTracked:1,eyeBlinkLeft:.8,eyeBlinkRight:0},.1,true)).toEqual({left:.8,right:0});expect(blinkLevels({voxelFaceTracked:0},.1,true)).toEqual({left:1,right:1});});
