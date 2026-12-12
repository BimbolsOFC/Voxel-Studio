import {describe,it,expect} from 'vitest';
import {ReactionController,minecraftSchema,reactionSchema} from '../src/minecraft';
import {settingsSchema} from '../src/state';
const event=(name='damage',id=name)=>({id,instanceId:'test-instance',event:name as 'damage',at:1,details:{}});
describe('Minecraft settings and reactive events',()=>{
 it('loads older profiles with local multiplayer and every reaction disabled',()=>{const settings=settingsSchema.parse({name:'Existing profile'});expect(settings.name).toBe('Existing profile');expect(settings.minecraft.multiplayerConsent).toBe(false);expect(settings.minecraft.reactions).toEqual({});});
 it('honors event cooldown, duplicate protection, intensity and expiry',()=>{const c=new ReactionController(),s=minecraftSchema.parse({reactions:{damage:{enabled:true,intensity:.4,duration:2,cooldown:10}}});expect(c.accept(event(),s,100,false)?.rule.intensity).toBe(.4);expect(c.accept(event(),s,200,false)).toBeNull();expect(c.current(2200)).toBeUndefined();expect(c.accept(event('damage','new'),s,5000,false)).toBeNull();expect(c.accept(event('damage','later'),s,11000,false)).not.toBeNull();});
 it('prioritizes reactions and allows manual expressions to override them',()=>{const c=new ReactionController(),s=minecraftSchema.parse({reactions:{damage:{enabled:true,priority:5},death:{enabled:true,priority:10},water:{enabled:true,priority:1}}});expect(c.accept(event(),s,1,false)).not.toBeNull();expect(c.accept(event('water'),s,2,false)).toBeNull();expect(c.accept(event('death'),s,3,false)?.event.event).toBe('death');expect(c.current(4,true)).toBeUndefined();expect(c.accept(event('damage','manual'),s,20000,true)).toBeNull();});
 it('rejects invalid mappings, offsets and unbounded durations',()=>{expect(minecraftSchema.safeParse({cameraDistance:100}).success).toBe(false);expect(minecraftSchema.safeParse({cpmMappings:{'leftElbow.x':'../other'}}).success).toBe(false);expect(reactionSchema.safeParse({duration:1000}).success).toBe(false);});
});
