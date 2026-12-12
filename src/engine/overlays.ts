import {z} from 'zod';
const number=(value:number,min:number,max:number)=>z.number().finite().min(min).max(max).default(value);
const image=z.string().max(90000).refine(value=>value===''||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value),'Use a local raster image.');
export const overlaySchema=z.object({id:z.string().min(1).max(64),name:z.string().max(48).default('Overlay'),kind:z.enum(['text','image']),visible:z.boolean().default(true),text:z.string().max(240).default(''),image:image.default(''),x:number(5,0,95),y:number(5,0,95),width:number(40,5,100),fontSize:number(40,12,120),color:z.string().regex(/^#[0-9a-f]{6}$/i).default('#ffffff'),opacity:number(1,0,1)}).refine(o=>o.kind!=='image'||o.image.length>0,'Choose an image for this overlay.');
export const overlaysSchema=z.array(overlaySchema).max(12).default([]).refine(list=>new Set(list.map(o=>o.id)).size===list.length,'Overlay identifiers must be unique.').refine(list=>list.reduce((sum,o)=>sum+o.image.length,0)<=256000,'Overlay images exceed the scene storage limit.');
export type SceneOverlay=z.infer<typeof overlaySchema>;
export function newTextOverlay():SceneOverlay{return overlaySchema.parse({id:crypto.randomUUID(),kind:'text',name:'Text',text:'Your stream title'});}
export function moveOverlay(items:SceneOverlay[],id:string,delta:-1|1){const next=[...items],i=next.findIndex(o=>o.id===id),j=i+delta;if(i<0||j<0||j>=next.length)return items;[next[i],next[j]]=[next[j],next[i]];return next;}
export async function importOverlayImage(file:File):Promise<string>{
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>4*1024*1024)throw Error('Choose a PNG, JPEG or WebP under 4 MB.');
 const bitmap=await createImageBitmap(file);
 try{
  if(bitmap.width>4096||bitmap.height>4096)throw Error('Overlay images must be at most 4096 pixels per side.');
  const scale=Math.min(1,1024/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const context=canvas.getContext('2d');if(!context)throw Error('Image processing is unavailable.');context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  // Rasterize once. No external URL, HTML, SVG or metadata reaches the output.
  let encoded=canvas.toDataURL('image/png');
  if(encoded.length>87500)encoded=canvas.toDataURL('image/webp',.8);
  if(encoded.length>87500){const small=document.createElement('canvas');small.width=Math.max(1,Math.round(canvas.width/2));small.height=Math.max(1,Math.round(canvas.height/2));small.getContext('2d')!.drawImage(canvas,0,0,small.width,small.height);encoded=small.toDataURL('image/webp',.7);}
  if(encoded.length>87500)throw Error('Image remains too large for an overlay. Choose a simpler or smaller image.');
  return encoded;
 }finally{bitmap.close();}
}
