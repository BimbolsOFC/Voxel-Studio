import {describe,it,expect} from 'vitest';
import {Texture} from 'three';
import {skinBox} from '../src/engine/skin';

describe('Minecraft exterior bottom caps',()=>{
  for(const [name,w,h,d,u,v,part] of [
    ['head',8,8,8,0,0,undefined],
    ['head outer layer',8,8,8,32,0,undefined],
    ['torso',8,12,4,16,16,undefined],
    ['classic arm',4,1,4,40,16,{offset:11,full:12}],
    ['slim arm outer layer',3,1,4,48,48,{offset:11,full:12}],
    ['foot',4,1,4,0,16,{offset:11,full:12}],
  ] as const){
    it(`${name}: front edge samples the last skin row; back edge samples the first`,()=>{
      const mesh=skinBox(w,h,d,u,v,new Texture(),part),positions=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
      for(let i=12;i<16;i++){
        // Check the skin location against physical world coordinates, so a
        // nonuniform skin's front/back and left/right corners cannot be swapped.
        expect(uv.getX(i)*64).toBeCloseTo(u+d+w+(positions.getX(i)/w+.5)*w);
        expect((1-uv.getY(i))*64).toBeCloseTo(v+(positions.getZ(i)/d+.5)*d);
      }
      mesh.geometry.dispose();(mesh.material as import('three').Material).dispose();
    });
  }
  it('keeps the head front face and upper cap orientation unchanged',()=>{
    const {geometry}=skinBox(8,8,8,0,0,new Texture()),p=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=16;i<20;i++){expect(uv.getX(i)*64).toBeCloseTo(8+p.getX(i)+4);expect((1-uv.getY(i))*64).toBeCloseTo(8+4-p.getY(i));}
    for(let i=8;i<12;i++){expect(uv.getX(i)*64).toBeCloseTo(8+p.getX(i)+4);expect((1-uv.getY(i))*64).toBeCloseTo(p.getZ(i)+4);}
  });
  it('internal elbow caps still sample the adjacent side row',()=>{
    const {geometry}=skinBox(4,6,4,40,16,new Texture(),{offset:0,full:12}),uv=geometry.attributes.uv;
    expect((1-uv.getY(12))*64).toBeCloseTo(25);
    expect((1-uv.getY(14))*64).toBeCloseTo(26);
  });
});
