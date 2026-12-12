import {z} from 'zod';
/** A single screen-wake request may be pending. Late grants after stop/hidden
 * are released immediately, and visibility restoration can safely request again. */
export class PhoneWakeLock {
  private active=false;private pending=false;private generation=0;private lock?:WakeLockSentinel;
  constructor(private request:()=>Promise<WakeLockSentinel>,private visible:()=>boolean,private changed:(active:boolean)=>void){}
  setActive(value:boolean){this.active=value;void this.sync();}
  async sync(){
    if(!this.active||!this.visible()){this.generation++;const old=this.lock;this.lock=undefined;this.changed(false);await old?.release().catch(()=>{});return;}
    if(this.pending||this.lock&&!this.lock.released)return;
    this.pending=true;const generation=this.generation;
    try{const lock=await this.request();this.pending=false;
      if(generation!==this.generation||!this.active||!this.visible()){await lock.release();if(this.active&&this.visible())void this.sync();return;}
      this.lock=lock;this.changed(true);lock.addEventListener('release',()=>{if(this.lock===lock){this.lock=undefined;this.changed(false);}},{once:true});
    }catch{this.pending=false;this.changed(false);}
  }
  dispose(){this.active=false;this.generation++;const lock=this.lock;this.lock=undefined;this.changed(false);void lock?.release().catch(()=>{});}
}

export const phonePreferencesSchema=z.object({cameraFacing:z.enum(['user','environment']).default('user'),trackingFps:z.union([z.literal(10),z.literal(15),z.literal(20),z.literal(30)]).default(20),resolution:z.union([z.literal(256),z.literal(480),z.literal(640)]).default(480),headTracking:z.boolean().default(true),face:z.boolean().default(true),body:z.boolean().default(true),armTracking:z.boolean().default(true),hands:z.boolean().default(false),legs:z.boolean().default(false)});
const preferenceKey='voxel.phone.preferences';
export function readPhonePreferences(storage:Pick<Storage,'getItem'>){try{const raw=storage.getItem(preferenceKey);if(raw&&raw.length>4096)throw new Error('Oversized preferences');return phonePreferencesSchema.parse(raw?JSON.parse(raw):{});}catch{return phonePreferencesSchema.parse({});}}
export function savePhonePreferences(storage:Pick<Storage,'setItem'>,settings:unknown){try{storage.setItem(preferenceKey,JSON.stringify(phonePreferencesSchema.parse(settings)));return true;}catch{return false;}}
