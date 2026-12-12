import { useState,useRef,useEffect } from 'react';
import Viewport from './components/Viewport';
import MinecraftFrame from './components/MinecraftFrame';
import type {CharacterFrame} from './components/MinecraftFrame';
import ReactionEffect from './components/ReactionEffect';
import type {VisualReaction} from './components/ReactionEffect';
import { Relay } from './engine/relay';
import { defaults,idlePose,expressions } from './state';
import type { Settings,Expression,Animation } from './state';
import type { LiveState } from './engine/avatar';
import type { StudioScene } from './engine/scene';
export default function Overlay(){
  const [settings,setSettings]=useState<Settings>({...defaults,background:'transparent'}),[error,setError]=useState('');
  const minecraftOutput=new URLSearchParams(location.search).has('minecraft');
  const [frame,setFrame]=useState<CharacterFrame>();
  const [reaction,setReaction]=useState<VisualReaction|undefined>();
  const live=useRef<LiveState>({pose:idlePose(),expression:'Auto',animation:'Idle',animationAt:0,mic:0,tracking:false,now:0});
  const scene=useRef<StudioScene|null>(null),relay=useRef<Relay|null>(null),assets=useRef<Record<string,string>>({}),generation=useRef(0),loaded=useRef<Record<string,string>>({}),lastAnimation=useRef(-1);
  const loadAssets=async(force=false)=>{const gen=++generation.current;if(force)loaded.current={};try{for(const kind of ['model','animation']){const id=assets.current[kind];if(!id||!relay.current||loaded.current[kind]===id)continue;const blob=await relay.current.getAsset(id);if(gen!==generation.current)return;if(kind==='model')await scene.current?.loadModel(blob);else await scene.current?.loadAnimation(blob);loaded.current[kind]=id;}setError('');}catch(e){setError((e as Error).message);}};
  useEffect(()=>{document.documentElement.classList.add('overlay-mode');const token=new URLSearchParams(location.hash.slice(1)).get('token');if(!token){setError('Missing session key. Copy a fresh OBS source URL from the studio.');return;}const r=new Relay(location.origin,token);relay.current=r;r.onMinecraftFrame=setFrame;r.onPose=(p,m)=>{if(p.valid){p.time=performance.now();live.current.pose=p;}live.current.tracking=p.valid;live.current.mic=m;};r.onState=state=>{setReaction(state.reaction);setSettings({...state.settings,background:'transparent'});if(state.expression==='Auto'||expressions.includes(state.expression as Expression))live.current.expression=state.expression;if(['Idle','Wave','Dance','Laugh','Surprise','Imported'].includes(state.animation)&&(state.animation!==live.current.animation||state.animationId!==lastAnimation.current)){lastAnimation.current=state.animationId??0;live.current.animation=state.animation as Animation;live.current.animationAt=state.animationId&&state.animationId>1000000000000?state.animationId:Date.now();}assets.current=state.assets;void loadAssets();};r.onStatus=status=>{if(status==='Connected')setError('');if(status==='Session expired')setError('Session expired. Copy a new OBS URL from the studio.');};r.connect();return()=>{r.close();document.documentElement.classList.remove('overlay-mode');};},[]);
  return <div className="overlay-root">{minecraftOutput?<MinecraftFrame frame={frame} overlay/>:<Viewport settings={settings} live={live} scene={scene} overlay onStats={()=>{}} onFace={()=>{}} onError={setError} onReady={()=>void loadAssets(true)}/>}<ReactionEffect reaction={reaction}/>{error&&<div className="overlay-error">{error}</div>}</div>;
}
