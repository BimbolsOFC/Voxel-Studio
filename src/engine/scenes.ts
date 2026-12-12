import {z} from 'zod';
import {settingsSchema,type Settings} from '../state';
// Scene documents cannot carry capture, tracking, credentials or avatar skins.
export const sceneSchema=settingsSchema.pick({background:true,bgColor:true,bgBlur:true,bgBrightness:true,shadow:true,ambient:true,light:true,camera:true,zoom:true,yaw:true,fov:true,avatarX:true,avatarY:true,scale:true,customCamera:true,objects:true,overlays:true,prop:true,secondary:true});
export type SceneSettings=z.infer<typeof sceneSchema>;
export interface SceneDocument {scene:SceneSettings;background?:Blob}
export interface ScenePreset extends SceneDocument {id:string;name:string}
const MAX_BACKGROUND=20*1024*1024,MAX_LIBRARY=60*1024*1024;
const mediaTypes=['image/png','image/jpeg','image/webp','video/mp4','video/webm'];
export function snapshotScene(settings:Settings,background?:Blob):SceneDocument{return {scene:sceneSchema.parse(settings),background};}
export function mergeScene(settings:Settings,document:SceneDocument):Settings{return {...settings,...sceneSchema.parse(document.scene)};}
export function validateSceneLibrary(input:unknown):ScenePreset[]{
 if(!Array.isArray(input)||input.length>12)throw Error('Scene library must contain at most 12 presets.');
 let bytes=0;const ids=new Set<string>();
 return input.map(value=>{
  const parsed=z.object({id:z.string().uuid(),name:z.string().trim().min(1).max(48),scene:sceneSchema}).parse(value);
  if(ids.has(parsed.id))throw Error('Duplicate scene identifier.');ids.add(parsed.id);
  const background=(value as ScenePreset).background;
  if(background!==undefined){if(!(background instanceof Blob)||background.size>MAX_BACKGROUND||!mediaTypes.includes(background.type))throw Error('Invalid scene background.');bytes+=background.size;}
  if(bytes>MAX_LIBRARY)throw Error('Saved scene backgrounds exceed 60 MB. Remove a preset before saving more.');
  if(['image','video'].includes(parsed.scene.background)&&(!background||!background.type.startsWith(parsed.scene.background+'/')))throw Error('This scene needs its original background file.');
  return {...parsed,background};
 });
}
function equal(a:SceneDocument,b:SceneDocument){return a.background===b.background&&JSON.stringify(a.scene)===JSON.stringify(b.scene);}
function changeKey(a:SceneDocument,b:SceneDocument){const keys=(Object.keys(a.scene) as (keyof SceneSettings)[]).filter(k=>JSON.stringify(a.scene[k])!==JSON.stringify(b.scene[k]));if(a.background!==b.background)keys.push('background');return keys.length===1?keys[0]:'';}
export class SceneHistory {
 private past:SceneDocument[]=[];private future:SceneDocument[]=[];private current:SceneDocument;private lastKey='';private at=-Infinity;
 constructor(initial:SceneDocument){this.current=initial;}
 get canUndo(){return this.past.length>0;}get canRedo(){return this.future.length>0;}
 barrier(){this.lastKey='';this.at=-Infinity;}
 observe(next:SceneDocument,now=performance.now()){
  if(equal(this.current,next))return false;
  const key=changeKey(this.current,next);
  if(!key||key!==this.lastKey||now-this.at>400)this.past.push(this.current);
  this.current=next;this.future=[];this.lastKey=key;this.at=now;
  while(this.past.length>30||this.backgroundBytes()>MAX_LIBRARY)this.past.shift();
  return true;
 }
 private backgroundBytes(){return [...new Set([this.current,...this.past].map(d=>d.background))].reduce((n,b)=>n+(b?.size??0),0);}
 undo(){const next=this.past.pop();if(!next)return null;this.future.push(this.current);this.current=next;this.lastKey='';return next;}
 redo(){const next=this.future.pop();if(!next)return null;this.past.push(this.current);this.current=next;this.lastKey='';return next;}
}
// Same local asset database, one atomic structured-clone record including Blobs.
// Never serializes background files or credentials to phone packets/localStorage.
async function sceneStore(write?:ScenePreset[]):Promise<ScenePreset[]>{
 if(write)validateSceneLibrary(write);
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('voxel.assets',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{const db=request.result;try{const tx=db.transaction('files',write?'readwrite':'readonly'),store=tx.objectStore('files');let result:ScenePreset[]=[];
   const operation=write?store.put(write,'scene-presets-v1'):store.get('scene-presets-v1');
   operation.onsuccess=()=>{try{result=write??validateSceneLibrary(operation.result??[]);}catch(e){tx.abort();reject(e);}};
   tx.oncomplete=()=>{db.close();resolve(result);};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('Scene storage failed.'));};
  }catch(e){db.close();reject(e);}};
 });
}
export const readScenes=()=>sceneStore();
export const writeScenes=(presets:ScenePreset[])=>sceneStore(validateSceneLibrary(presets));
export async function writeActiveSceneBackground(background?:Blob):Promise<void>{
 return new Promise((resolve,reject)=>{const request=indexedDB.open('voxel.assets',1);request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;try{const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');if(background)store.put(background,'background');else store.delete('background');tx.oncomplete=()=>{db.close();resolve();};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('Background could not be saved.'));};}catch(e){db.close();reject(e);}};});
}
