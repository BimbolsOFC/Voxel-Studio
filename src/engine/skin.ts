import * as T from 'three';
export type SkinModel='steve'|'alex';
export async function importSkin(data:string):Promise<{canvas:HTMLCanvasElement;model:SkinModel}> {
  const image=new Image();image.src=data;await image.decode();
  if(image.width!==64||![32,64].includes(image.height))throw new Error('Skins must be PNG images sized 64 × 64 or 64 × 32 pixels.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0);
  // Legacy skins share the right limb. Copy each UV face and mirror it to the left limb.
  if(image.height===32){
    const copy=(sx:number,sy:number,w:number,h:number,dx:number,dy:number)=>{ctx.save();ctx.translate(dx+w,dy);ctx.scale(-1,1);ctx.drawImage(image,sx,sy,w,h,0,0,w,h);ctx.restore();};
    for(const [sx,dx] of [[0,16],[40,32]]){copy(sx+4,16,4,4,dx+4,48);copy(sx+8,16,4,4,dx+8,48);copy(sx+8,20,4,12,dx,52);copy(sx+4,20,4,12,dx+4,52);copy(sx,20,4,12,dx+8,52);copy(sx+12,20,4,12,dx+12,52);}
  }
  // Base layers in legacy exports must be opaque; overlays remain transparent.
  const pixels=ctx.getImageData(0,0,64,64);for(const [u,v,w,h] of [[0,0,32,16],[0,16,56,16],[16,48,32,16]])for(let y=v;y<v+h;y++)for(let x=u;x<u+w;x++)pixels.data[(y*64+x)*4+3]=255;ctx.putImageData(pixels,0,0);
  // Use the original pixels for slim detection because base opacity normalization changes alpha.
  const test=document.createElement('canvas');test.width=64;test.height=64;const tc=test.getContext('2d')!;tc.drawImage(image,0,0);
  const originalSlim=image.height===64&&[[54,20],[55,20],[54,31],[55,31],[46,52],[47,52]].every(([x,y])=>tc.getImageData(x,y,1,1).data[3]===0);
  return {canvas,model:originalSlim?'alex':'steve'};
}
export function defaultSkin():HTMLCanvasElement {
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d')!;
  const fill=(a:number,b:number,w:number,h:number,color:string)=>{x.fillStyle=color;x.fillRect(a,b,w,h);};
  fill(0,0,32,16,'#bd8b69');fill(0,0,32,8,'#50372c');fill(0,8,8,8,'#50372c');fill(24,8,8,8,'#50372c');fill(8,8,8,2,'#50372c');fill(8,10,2,1,'#50372c');fill(14,10,2,1,'#50372c');
  fill(9,11,2,1,'#eee8d8');fill(13,11,2,1,'#eee8d8');fill(10,11,1,1,'#5e7557');fill(13,11,1,1,'#5e7557');fill(11,13,2,1,'#9b644e');fill(10,14,4,1,'#5a3e34');
  fill(16,16,24,16,'#577568');fill(20,20,8,12,'#668b75');fill(20,20,2,12,'#728f75');fill(23,20,2,2,'#c39272');fill(22,22,4,1,'#354e43');fill(23,23,2,7,'#2d4539');fill(24,27,1,1,'#b1ce91');fill(21,29,6,2,'#344e43');
  for(const [u,v] of [[40,16],[32,48]]){fill(u,v,16,16,'#668b75');fill(u,v+8,16,8,'#bf906e');fill(u,v+14,16,2,'#506c5e');}
  for(const [u,v] of [[0,16],[16,48]]){fill(u,v,16,16,'#3b454e');fill(u,v+13,16,3,'#55483b');fill(u+4,v+4,4,9,'#45525a');}
  // Fine pixel variation, deterministic and deliberately low contrast.
  for(let i=0;i<80;i++){const a=(i*17)%64,b=20+(i*7)%12;if(a>=16&&a<40){x.fillStyle=i%2?'#ffffff0a':'#0000000c';x.fillRect(a,b,1,1);}}
  return c;
}
// BoxGeometry's six faces: +X, -X, +Y, -Y, +Z (front), -Z.
export function skinBox(w:number,h:number,d:number,u:number,v:number,texture:T.Texture,part?:{offset:number;full:number}):T.Mesh {
  const geometry=new T.BoxGeometry(w,h,d);const uv=geometry.attributes.uv;const full=part?.full??h,offset=part?.offset??0;
  const faces=[[u+d+w,v+d+offset,d,h],[u,v+d+offset,d,h],[u+d,v,w,d],[u+d+w,v,w,d],[u+d,v+d+offset,w,h],[u+2*d+w,v+d+offset,w,h]];
  // The outside bottom is on the UV cap at v, not at the last side row.
  // Internal joint caps sample their adjacent side row instead of stretching it.
  if(part){if(offset>0)faces[2]=[u+d,v+d+offset,w,1];if(offset+h<full)faces[3]=[u+d,v+d+offset+h-1,w,1];}
  faces.forEach(([x,y,fw,fh],face)=>{
    // Minecraft's bottom cap runs back-to-front in the skin image. BoxGeometry's
    // -Y vertices start at the front, so reverse V for exterior caps only.
    const bottom=face===3&&(!part||offset+h===full);
    const coords=bottom?[[x,y+fh],[x+fw,y+fh],[x,y],[x+fw,y]]:[[x,y],[x+fw,y],[x,y+fh],[x+fw,y+fh]];
    for(let i=0;i<4;i++){const [s,t]=coords[i];uv.setXY(face*4+i,s/64,1-t/64);}
  });uv.needsUpdate=true;
  return new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,alphaTest:.5,roughness:.95,side:T.FrontSide}));
}
export function skinTexture(canvas:HTMLCanvasElement):T.CanvasTexture {const t=new T.CanvasTexture(canvas);t.magFilter=t.minFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;return t;}
