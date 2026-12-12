import * as T from 'three';
import type {Expression,Settings} from '../state';
import {skinTexture} from './skin';
import {clamp,mouthState,eyeGaze} from './math';
export function automaticBlink(t:number){const phase=((t%5.3)+5.3)%5.3;return phase<.08?phase/.08:phase<.11?1:phase<.24?(.24-phase)/.13:0;}
export function blinkLevels(face:Record<string,number>,t:number,automatic:boolean){const fallback=automatic&&face.voxelFaceTracked!==1?automaticBlink(t):0;return {left:Math.max(face.eyeBlinkLeft||0,fallback),right:Math.max(face.eyeBlinkRight||0,fallback)};}
export function blinkCoverage(blink:number,height:number){return Math.min(height,Math.max(0,Math.round(clamp(blink)*height)));}
/** Only explicitly selected pixels are covered. Original skin pixels supply the
 * eyes, brows and mouth; the hat/hair layer renders above this plane. */
export class SkinFaceLayer {
  private canvas=document.createElement('canvas');readonly texture:T.CanvasTexture;readonly mesh:T.Mesh;
  private signature='';private images=new Map<string,HTMLImageElement>();
  constructor(private source:HTMLCanvasElement){this.canvas.width=this.canvas.height=64;this.texture=skinTexture(this.canvas);this.mesh=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({map:this.texture,transparent:true,alphaTest:.02,depthWrite:false}));this.mesh.position.set(0,4,4.006);this.mesh.renderOrder=1;}
  update(face:Record<string,number>,expression:Expression,t:number,s:Settings){
    this.mesh.visible=s.expressions&&!s.customModel&&(s.face&&(s.faceEyes||s.faceBrows)||s.lipSync&&s.faceMouth);if(!this.mesh.visible)return;
    const edit=s.expressionEdits[expression];const intensity=s.facialIntensity*(edit?.intensity??1);
    const mouth=mouthState(face.jawOpen||0,Math.max(face.mouthSmileLeft||0,expression==='Happy'?.7:0),expression==='Surprised'?1:0);
    const levels={...blinkLevels(face,t,s.blink),mouth};
    const gazes=Object.fromEntries((['Left','Right'] as const).map(side=>{const raw=eyeGaze(face,side);return [side,{x:Math.round(clamp((face['voxelEyeX'+side]??raw.x)*intensity,-1,1)),y:Math.round(clamp((face['voxelEyeY'+side]??raw.y)*intensity,-1,1))}];})) as Record<'Left'|'Right',{x:number;y:number}>;
    const signature=JSON.stringify([gazes,intensity,s.faceRegions,s.faceFill,s.faceEyes,s.faceMouth,s.faceBrows,edit,expression,mouth,...Object.entries(face).map(([k,v])=>[k,Math.round(v*8)]),blinkCoverage(levels.left,s.faceRegions.leftEye.h*8),blinkCoverage(levels.right,s.faceRegions.rightEye.h*8)]);if(signature===this.signature)return;this.signature=signature;
    const ctx=this.canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,64,64);
    type Region=Settings['faceRegions']['leftEye'];
    const rect=(r:Region)=>({x:Math.floor(r.x),y:Math.floor(r.y),w:Math.max(1,Math.min(Math.floor(r.w),8-Math.floor(r.x))),h:Math.max(1,Math.min(Math.floor(r.h),8-Math.floor(r.y)))});
    const erase=(r:Region)=>{ctx.fillStyle=s.faceFill;ctx.fillRect(r.x*8,r.y*8,r.w*8,r.h*8);};
    const original=(r:Region,dx=0,dy=0,h=r.h,w=r.w)=>ctx.drawImage(this.source,8+r.x,8+r.y,r.w,r.h,(r.x+dx)*8,(r.y+dy)*8,w*8,h*8);
    const replacement=(data:string|undefined,r:Region)=>{if(!data?.startsWith('data:image/png;base64,'))return false;let image=this.images.get(data);if(!image){image=new Image();this.images.set(data,image);image.onload=()=>{this.signature='';};image.src=data;}if(image.complete&&image.naturalWidth){ctx.drawImage(image,r.x*8,r.y*8,r.w*8,r.h*8);return true;}return false;};
    if(s.face&&s.faceEyes)for(const side of ['left','right'] as const){const r=rect(s.faceRegions[side==='left'?'leftEye':'rightEye']);let blink=levels[side];if(expression==='Sleeping'||edit?.eye==='closed')blink=1;if(edit?.eye==='open')blink=0;erase(r);const covered=blinkCoverage(blink,r.h*8);if(covered>=r.h*8){const pixel=this.source.getContext('2d',{willReadFrequently:true})!.getImageData(8+r.x,8+r.y,1,1).data;ctx.fillStyle=`rgb(${pixel[0]},${pixel[1]},${pixel[2]})`;ctx.fillRect(r.x*8,(r.y+r.h-.25)*8,r.w*8,2);}else{ctx.save();ctx.beginPath();ctx.rect(r.x*8,r.y*8+covered,r.w*8,r.h*8-covered);ctx.clip();if(!replacement(edit?.eyeTexture,r)){const label=side==='left'?'Left':'Right';original(r,gazes[label].x*.25,gazes[label].y*.25);}ctx.restore();}}
    if(s.face&&s.faceBrows)for(const side of ['left','right'] as const){const r=rect(s.faceRegions[side==='left'?'leftBrow':'rightBrow']);erase(r);if(!replacement(edit?.browTexture,r)){const label=side==='left'?'Left':'Right';const lift=(face['browOuterUp'+label]||0)+(face.browInnerUp||0)-(face['browDown'+label]||0);original(r,0,-Math.round(lift*intensity));}}
    if(s.lipSync&&s.faceMouth){const r=rect(s.faceRegions.mouth),chosen=edit?.mouth??'auto';const extra=Math.min(8-r.y,Math.max(r.h,chosen==='open'||chosen==='auto'&&(mouth==='Fully open'||mouth==='Surprised')?r.h+1:r.h));erase({...r,h:extra});if(!replacement(edit?.mouthTexture,r)){let height=chosen==='open'?extra:chosen==='closed'?r.h:Math.max(r.h,Math.min(extra,Math.round(r.h+(face.jawOpen||0)*2)));if(chosen==='smile'||chosen==='auto'&&mouth==='Smile'){height=r.h;if(r.w>=2){const edge=Math.max(1,Math.floor(r.w*8/3)),half=Math.max(1,Math.floor(r.h*8/2));ctx.drawImage(this.source,8+r.x,8+r.y,r.w,r.h,r.x*8,r.y*8,r.w*8,half);ctx.fillStyle=s.faceFill;ctx.fillRect(r.x*8+edge,r.y*8,r.w*8-2*edge,half);ctx.drawImage(this.source,8+r.x,8+r.y,r.w,r.h,r.x*8+edge,r.y*8+half,r.w*8-2*edge,r.h*8-half);}else original(r);}else original(r,0,0,height);}}
    this.texture.needsUpdate=true;
  }
  dispose(){this.mesh.geometry.dispose();(this.mesh.material as T.Material).dispose();this.texture.dispose();this.images.clear();}
}
