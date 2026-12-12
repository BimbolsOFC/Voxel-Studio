import {z} from 'zod';
import {settingsSchema,type Settings} from '../state';

export const avatarSchema=z.object({id:z.string().min(1).max(64),name:z.string().min(1).max(48),favorite:z.boolean().default(false),settings:settingsSchema});
export const avatarLibrarySchema=z.array(avatarSchema).max(12).refine(list=>new Set(list.map(p=>p.id)).size===list.length,'Duplicate avatar identifiers');
export type AvatarPreset=z.infer<typeof avatarSchema>;
export function filterAvatars(list:AvatarPreset[],search:string,filter:'all'|'favorites'|'skin'|'model'){
 return list.filter(p=>p.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())&&(filter==='all'||filter==='favorites'&&p.favorite||filter==='model'&&p.settings.customModel||filter==='skin'&&!p.settings.customModel));
}
export function nextAvatar(list:AvatarPreset[],currentId:string){if(!list.length)throw Error('Save an avatar preset on the computer first.');return list[(list.findIndex(p=>p.id===currentId)+1)%list.length];}
export function createAvatar(settings:Settings,name=settings.name):AvatarPreset{const label=name.trim()||'My avatar';return avatarSchema.parse({id:crypto.randomUUID(),name:label,settings:{...settings,name:label}});}

// Metadata and model bytes commit together. A quota/transaction failure cannot
// publish a preset without its model or orphan a deleted preset's bytes.
export async function writeAvatarLibrary(list:AvatarPreset[],put?:{id:string;model:Blob},remove?:string):Promise<void>{
 const encoded=JSON.stringify(avatarLibrarySchema.parse(list));
 return new Promise((resolve,reject)=>{const request=indexedDB.open('voxel.assets',1);request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;try{const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');store.put(encoded,'presets');if(put)store.put(put.model,'preset-'+put.id);if(remove)store.delete('preset-'+remove);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('Avatar library could not be saved.'));};}catch(e){db.close();reject(e);}};});
}

