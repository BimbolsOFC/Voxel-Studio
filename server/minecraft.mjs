import {randomBytes,timingSafeEqual} from 'node:crypto';

export const MINECRAFT_PROTOCOL=3;
export const MINECRAFT_EVENTS=['damage','death','respawn','diamonds','advancement','water','sleep','dimension','biome','afk','resume'];
const token=()=>randomBytes(32).toString('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const bounded=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const version=v=>typeof v==='string'&&/^\d+\.\d+(?:\.\d+)?(?:[-+][\w.-]{1,32})?$/.test(v);
export class MinecraftError extends Error {constructor(status,message){super(message);this.status=status;}}

/** Private instance keys are provisioned by the native installer. Discovery is
 * read-only; pairing and every control operation require authentication. */
export class MinecraftHub {
  constructor({authorize=async()=>null,approve=async()=>{},now=Date.now,onChange=()=>{},onRevoke=()=>{}}={}){
    this.authorize=authorize;this.approve=approve;this.now=now;this.onChange=onChange;this.onRevoke=onRevoke;
    this.pending=new Map();this.sessions=new Map();this.connections=new Map();this.history=[];this.rates=new Map();
  }
  prune(){const now=this.now();for(const [id,p] of this.pending)if(p.expiresAt<=now)this.pending.delete(id);for(const [key,s] of this.sessions)if(s.expiresAt<=now){this.sessions.delete(key);this.onRevoke(s.instanceId);}}
  limit(key,maximum,window=1000){const now=this.now();let r=this.rates.get(key);if(!r||now-r.since>=window){r={since:now,count:0};this.rates.set(key,r);}if(++r.count>maximum)throw new MinecraftError(429,'Too many requests. Try again shortly.');if(this.rates.size>256)for(const [k,v] of this.rates)if(now-v.since>60000)this.rates.delete(k);}
  async pair(key,input){
    this.prune();
    if(typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key))throw new MinecraftError(403,'Instance authorization required.');
    const instance=await this.authorize(key);if(!instance)throw new MinecraftError(403,'Unknown instance. Install or repair the companion through Voxel Studio.');
    this.limit('pair:'+instance.id,2);
    if(!input||!Array.isArray(input.protocols)||input.protocols.length>4||!input.protocols.every(Number.isSafeInteger)||!input.protocols.includes(MINECRAFT_PROTOCOL))throw new MinecraftError(409,'No compatible Minecraft integration protocol.');
    if(!version(input.modVersion)||!['26.2','26.3','1.21.1'].includes(input.minecraftVersion)||input.minecraftVersion!==instance.minecraftVersion)throw new MinecraftError(409,'Minecraft or mod version does not match this instance.');
    if(instance.enabled===false)return {status:'disabled',protocol:MINECRAFT_PROTOCOL};
    if(!instance.approved){
      let request=[...this.pending.values()].find(p=>p.instanceId===instance.id);
      if(!request){if(this.pending.size>=16)throw new MinecraftError(429,'Too many pending pairing requests.');request={id:randomBytes(16).toString('hex'),instanceId:instance.id,label:String(instance.label).slice(0,100),minecraftVersion:input.minecraftVersion,modVersion:input.modVersion,expiresAt:this.now()+120000};this.pending.set(request.id,request);this.onChange();}
      return {status:'pending',requestId:request.id,expiresAt:request.expiresAt,pollAfterMillis:1500,protocol:MINECRAFT_PROTOCOL};
    }
    let session=[...this.sessions.values()].find(s=>s.instanceId===instance.id);
    if(!session){session={token:token(),instanceId:instance.id,label:String(instance.label).slice(0,100),minecraftVersion:input.minecraftVersion,modVersion:input.modVersion,expiresAt:this.now()+3600000,protocol:MINECRAFT_PROTOCOL};this.sessions.set(session.token,session);}
    return {status:'approved',token:session.token,expiresAt:session.expiresAt,protocol:MINECRAFT_PROTOCOL};
  }
  async decide(requestId,allow){
    this.prune();const p=this.pending.get(requestId);if(!p)throw new MinecraftError(404,'Pairing request expired.');
    if(typeof allow!=='boolean')throw new MinecraftError(400,'Choose Allow or Deny.');
    await this.approve(p.instanceId,allow);this.pending.delete(requestId);this.onChange();return {ok:true};
  }
  authenticate(key,protocols){
    this.prune();if(!Array.isArray(protocols)||protocols.length>4||!protocols.includes(MINECRAFT_PROTOCOL))return null;
    // Constant-time comparison avoids treating a partial key as valid.
    const session=[...this.sessions.values()].find(s=>equal(s.token,key));return session?{...session}:null;
  }
  connected(session){const previous=this.connections.get(session.instanceId);if(previous?.connected)throw new MinecraftError(409,'This instance is already connected.');this.connections.set(session.instanceId,{instanceId:session.instanceId,label:session.label,minecraftVersion:session.minecraftVersion,modVersion:session.modVersion,protocol:session.protocol,connected:true,connectedAt:this.now(),lastSeen:this.now(),latencyMs:null,trackingRate:null,renderFps:null,receivedPoses:0});this.onChange();}
  disconnected(instanceId){const c=this.connections.get(instanceId);if(c){c.connected=false;c.lastSeen=this.now();this.onChange();}}
  telemetry(instanceId,input){
    this.limit('telemetry:'+instanceId,2);const c=this.connections.get(instanceId);if(!c?.connected)return false;
    if(!input||!bounded(input.latencyMs,0,10000)||!bounded(input.trackingRate,0,120)||!bounded(input.renderFps,0,1000)||!Number.isSafeInteger(input.receivedPoses)||input.receivedPoses<0)return false;
    Object.assign(c,{latencyMs:input.latencyMs,trackingRate:input.trackingRate,renderFps:input.renderFps,receivedPoses:input.receivedPoses,lastSeen:this.now()});this.onChange();return true;
  }
  event(instanceId,input){
    this.limit('event:'+instanceId,10);const c=this.connections.get(instanceId);if(!c?.connected||!input||!MINECRAFT_EVENTS.includes(input.event))return null;
    const details={};for(const key of ['biome','dimension','advancement'])if(input.details?.[key]!==undefined){const value=input.details[key];if(typeof value!=='string'||!/^[a-z0-9_.-]+:[a-z0-9/_.-]+$/.test(value)||value.length>160)return null;details[key]=value;}
    const event={id:randomBytes(12).toString('hex'),instanceId,event:input.event,at:this.now(),details};this.history.push(event);if(this.history.length>100)this.history.shift();c.lastSeen=this.now();this.onChange();return event;
  }
  revoke(instanceId){for(const [key,s] of this.sessions)if(s.instanceId===instanceId)this.sessions.delete(key);for(const [id,p] of this.pending)if(p.instanceId===instanceId)this.pending.delete(id);this.onRevoke(instanceId);this.disconnected(instanceId);}
  status(){this.prune();return {protocol:MINECRAFT_PROTOCOL,supportedMinecraftVersions:['26.2','26.3','1.21.1'],pending:[...this.pending.values()].map(p=>({...p})),connections:[...this.connections.values()].map(c=>({...c})),events:this.history.map(e=>({...e,details:{...e.details}}))};}
  close(){for(const s of this.sessions.values())this.onRevoke(s.instanceId);this.pending.clear();this.sessions.clear();this.connections.clear();this.rates.clear();this.history=[];}
}
