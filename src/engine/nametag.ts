import {z} from 'zod';
import type {Landmark} from '../state';
import type {HeadAnchor,NametagPacket} from '../../shared/nametag.mjs';
export type {HeadAnchor,NametagPacket};
export const usernameSchema=z.object({username:z.string().regex(/^[A-Za-z0-9_ -]{1,32}$/).refine(v=>!!v.trim()).default('Player'),height:z.number().min(0).max(2).default(.45),size:z.number().min(16).max(96).default(36),opacity:z.number().min(0).max(1).default(1),backgroundOpacity:z.number().min(.1).max(.9).default(.5),mirror:z.boolean().default(true),smoothing:z.number().min(.02).max(.4).default(.1),cameraId:z.string().max(256).default(''),trackingFps:z.number().int().min(10).max(30).default(24),resolution:z.union([z.literal(480),z.literal(640)]).default(640),visualize:z.boolean().default(false)});
export type UsernameSettings=z.infer<typeof usernameSchema>;
export function readUsernameSettings():UsernameSettings{try{return usernameSchema.parse(JSON.parse(localStorage.getItem('voxel.username')||'{}'));}catch{return usernameSchema.parse({});}}
/** Use forehead, temples and chin in the actual frame's normalized coordinates.
 * Apparent face width supplies perspective scaling, not an invented distance. */
export function headAnchor(points:Landmark[],width:number,height:number):HeadAnchor|null{
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)return null;
 const [top,left,right,chin]=[10,234,454,152].map(i=>points[i]);
 if([top,left,right,chin].some(p=>!p||![p.x,p.y,p.z].every(Number.isFinite)||p.x<0||p.x>1||p.y<0||p.y>1))return null;
 const span=Math.hypot((left.x-right.x),(left.y-right.y)*height/width),vertical=(chin.y-top.y)*height/width;
 if(span<.02||span>.95||vertical<.025||vertical>.95)return null;
 const aspect=width/height;if(aspect<.2||aspect>5)return null;
 return {x:(left.x+right.x)/2,y:top.y,width:span,aspect};
}
export class NametagMotion {
 private target:HeadAnchor|null=null;private at=-Infinity;private tick=0;private position:HeadAnchor|null=null;private alpha=0;
 accept(anchor:HeadAnchor|null,at:number){if(!Number.isFinite(at)||at<=this.at)return false;this.at=at;this.target=anchor;return true;}
 clear(){this.target=this.position=null;this.at=-Infinity;this.alpha=0;this.tick=0;}
 sample(now:number,smoothing=.1){const dt=this.tick?Math.max(0,Math.min(.1,(now-this.tick)/1000)):1/60;this.tick=now;const fresh=this.target&&now>=this.at&&now-this.at<=220;
  if(fresh){if(!this.position||this.alpha<.03)this.position={...this.target!};else{const k=1-Math.exp(-dt/Math.max(.02,smoothing));for(const key of ['x','y','width','aspect'] as const)this.position[key]+=(this.target![key]-this.position[key])*k;}}
  this.alpha+=((fresh?1:0)-this.alpha)*(1-Math.exp(-dt/(fresh ? .12 : .07)));if(!fresh&&now-this.at>700)this.alpha=0;
  return {anchor:this.position,alpha:this.alpha<.005?0:this.alpha};
 }
}
export function nametagPlacement(anchor:HeadAnchor,settings:Pick<UsernameSettings,'height'|'size'|'mirror'>,width:number,height:number){
 const frameWidth=Math.min(width,height*anchor.aspect),frameHeight=frameWidth/anchor.aspect;
 const scale=Math.max(.25,Math.min(3,anchor.width/.22));
 return {x:(width-frameWidth)/2+(settings.mirror?1-anchor.x:anchor.x)*frameWidth,y:(height-frameHeight)/2+anchor.y*frameHeight-settings.height*anchor.width*frameWidth,fontSize:settings.size*frameWidth/1280*scale,frameWidth,frameHeight};
}
