import { useEffect, useRef } from 'react';
import SceneOverlays from './SceneOverlays';
import { StudioScene } from '../engine/scene';
import type { Settings } from '../state';
import type { LiveState } from '../engine/avatar';
export interface ViewportProps {settings:Settings;live:React.RefObject<LiveState>;scene:React.RefObject<StudioScene|null>;overlay?:boolean;background?:string;onStats:(fps:number,triangles:number)=>void;onFace:(expression:string,mouth:string)=>void;onError:(message:string)=>void;onReady:()=>void;onSelectObject?:(id:string)=>void;}
export default function Viewport({settings,live,scene,overlay,background,onStats,onFace,onError,onReady,onSelectObject}:ViewportProps){
  const host=useRef<HTMLDivElement>(null),callbacks=useRef({onStats,onFace,onError,onReady,onSelectObject});callbacks.current={onStats,onFace,onError,onReady,onSelectObject};
  const rebuilding=useRef(0);
  useEffect(()=>{if(!host.current)return;let view:StudioScene;try{view=new StudioScene(host.current,settings,()=>live.current,overlay);scene.current=view;view.onSelectObject=id=>callbacks.current.onSelectObject?.(id);view.onStats=(...a)=>callbacks.current.onStats(...a);view.onFace=(...a)=>callbacks.current.onFace(...a);}catch(e){callbacks.current.onError('WebGL could not start. Enable hardware acceleration or try another browser. '+String(e));return;}return()=>{view.dispose();scene.current=null;};},[]);
  useEffect(()=>{const n=++rebuilding.current;void scene.current?.rebuild(settings).then(()=>{if(n===rebuilding.current)callbacks.current.onReady();}).catch(e=>callbacks.current.onError(String(e.message||e)));},[settings.skin,settings.model,settings.layers]);
  useEffect(()=>scene.current?.configure(settings),[settings]);
  const bg=overlay?'transparent':settings.background;
  const style={background:bg==='color'?settings.bgColor:bg==='green'?'#00ff00':undefined};
  return <div className={'viewport '+(bg==='studio'?'studio-bg':bg==='transparent'&&!overlay?'checker-bg':'')} style={style}>
    {!overlay&&['image','video'].includes(bg)&&background&&<div className="scene-background" style={{filter:`blur(${settings.bgBlur}px) brightness(${settings.bgBrightness})`}}>{bg==='video'?<video src={background} autoPlay loop muted playsInline/>:<img src={background} alt="Custom scene background"/>}</div>}
    {bg==='studio'&&<><div className="stage-halo"/><div className="stage-grid"/></>}
    <SceneOverlays items={settings.overlays}/><div ref={host} className="three-host" aria-label="Interactive 3D avatar preview"/>
  </div>;
}
