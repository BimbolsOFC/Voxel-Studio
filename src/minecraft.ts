import {z} from 'zod';
export const minecraftEvents=['damage','death','respawn','diamonds','advancement','water','sleep','dimension','biome','afk','resume'] as const;
export type MinecraftEventName=typeof minecraftEvents[number];
const range=(v:number,min:number,max:number)=>z.number().finite().min(min).max(max).default(v);
const expression=z.enum(['Auto','Neutral','Happy','Angry','Sad','Surprised','Confused','Embarrassed','Laughing','Sleeping']);
export const reactionSchema=z.object({enabled:z.boolean().default(false),expression:expression.default('Auto'),animation:z.enum(['Idle','Wave','Dance','Laugh','Surprise']).default('Idle'),sound:z.enum(['None','Chime','Alert','Pop']).default('None'),effect:z.enum(['None','Pulse','Confetti','Vignette']).default('None'),intensity:range(1,0,2),duration:range(3,.2,30),cooldown:range(10,0,300),priority:range(1,0,10)});
export const minecraftSchema=z.object({
  enabled:z.boolean().default(true),headTracking:z.boolean().default(true),bodyTracking:z.boolean().default(true),faceTracking:z.boolean().default(true),reactiveExpressions:z.boolean().default(true),cpmLayers:z.boolean().default(true),disableWhileUsingItems:z.boolean().default(true),multiplayerConsent:z.boolean().default(false),lowPerformance:z.boolean().default(false),sensitivity:range(1,.1,2),blendingStrength:range(.9,0,1),updateRate:range(20,5,30),interpolationMillis:range(50,0,200),animationPriority:z.enum(['balanced','vanilla','tracking']).default('balanced'),weights:z.record(z.string().max(64),z.number().finite().min(0).max(1)).default({head:1,neck:1,torso:.8,pelvis:.6,leftShoulder:.7,rightShoulder:.7,leftArm:.7,rightArm:.7,leftElbow:.7,rightElbow:.7,leftWrist:.7,rightWrist:.7,leftLeg:.45,rightLeg:.45,leftKnee:.45,rightKnee:.45}),cpmMappings:z.record(z.string().max(64),z.string().regex(/^[a-zA-Z0-9_.-]{1,64}$/)).refine(v=>Object.keys(v).length<=128).default({}),
  cameraMode:z.enum(['gameplay','front','third','shoulder','orbit','fixed','studio']).default('gameplay'),cameraFov:range(45,25,100),cameraDistance:range(3,.8,6),cameraSmoothing:range(.3,0,1),cameraPreset:z.enum(['portrait','full','wide']).default('full'),studioBackground:z.enum(['studio','green','transparent','color']).default('studio'),studioColor:z.string().regex(/^#[0-9a-f]{6}$/i).default('#252933'),studioLight:range(1,.2,2),studioX:range(0,-1,1),studioY:range(0,-1,1),studioIdle:z.enum(['vanilla','still','turntable']).default('vanilla'),
  reactions:z.record(z.string().max(32),reactionSchema).default({})
});
export type MinecraftSettings=z.infer<typeof minecraftSchema>;
export type Reaction=z.infer<typeof reactionSchema>;
export interface MinecraftEvent {id:string;instanceId:string;event:MinecraftEventName;at:number;details:Record<string,string>}
export interface MinecraftStatus {protocol:number;supportedMinecraftVersions:string[];pending:{id:string;instanceId:string;label:string;minecraftVersion:string;modVersion:string;expiresAt:number}[];connections:{instanceId:string;label:string;connected:boolean;modVersion:string;minecraftVersion:string;latencyMs:number|null;trackingRate:number|null;renderFps:number|null;receivedPoses:number}[];events:MinecraftEvent[]}
export const emptyMinecraftStatus: MinecraftStatus={protocol:3,supportedMinecraftVersions:['26.2','26.3','1.21.1'],pending:[],connections:[],events:[]};
export interface MinecraftInstance {id:string;label:string;gameDir:string;launcher:string;minecraftVersion:string|null;loader:string;loaderVersion:string|null;installedVersion:string|null;bundledVersion:string|null;managed:boolean;enabled:boolean;approved:boolean;errors:string[];warnings:string[];dependencies:{id:string;version:string}[]}
export interface MinecraftInstallations {instances:MinecraftInstance[];warnings:string[];supportedMinecraftVersions:string[]}
/** Local time determines durations; remote timestamps cannot extend a reaction. */
export class ReactionController {
  private last=new Map<string,number>();private seen=new Set<string>();private active?:{event:MinecraftEvent;rule:Reaction;until:number};
  accept(event:MinecraftEvent,settings:MinecraftSettings,now:number,manual:boolean){
    if(this.seen.has(event.id)||!minecraftEvents.includes(event.event))return null;this.seen.add(event.id);if(this.seen.size>256)this.seen.delete(this.seen.values().next().value!);
    const rule=settings.reactions[event.event];if(manual||!settings.reactiveExpressions||!rule?.enabled||now-(this.last.get(event.event)??-Infinity)<rule.cooldown*1000)return null;
    if(this.active&&this.active.until>now&&this.active.rule.priority>rule.priority)return null;
    this.last.set(event.event,now);this.active={event,rule,until:now+rule.duration*1000};return this.active;
  }
  current(now:number,manual=false){if(manual||this.active&&now>=this.active.until)this.active=undefined;return this.active;}
}
