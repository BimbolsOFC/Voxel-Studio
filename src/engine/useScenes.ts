import {useEffect,useRef,useState} from 'react';
import type {Settings} from '../state';
import {snapshotScene,SceneHistory,readScenes,writeScenes,type SceneDocument,type ScenePreset} from './scenes';
export function useScenes(settings:Settings,background:Blob|undefined,assetsReady:boolean,apply:(document:SceneDocument)=>Promise<void>,notify:(text:string)=>void,fail:(text:string)=>void){
 const [presets,setPresets]=useState<ScenePreset[]>([]),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[revision,refresh]=useState(0);
 const history=useRef<SceneHistory|null>(null),running=useRef(false),alive=useRef(true),selected=useRef(''),latest=useRef({settings,background,apply,presets});latest.current={settings,background,apply,presets};
 useEffect(()=>{alive.current=true;void readScenes().then(p=>{if(alive.current){setPresets(p);setLoaded(true);}}).catch(e=>{if(alive.current)fail('Saved scenes could not be read: '+e.message);});return()=>{alive.current=false;};},[]);
 useEffect(()=>{if(!assetsReady)return;const document=snapshotScene(settings,background);if(!history.current)history.current=new SceneHistory(document);else if(history.current.observe(document))refresh(v=>v+1);},[settings,background,assetsReady]);
 const perform=async<T,>(fn:()=>Promise<T>)=>{if(running.current)throw Error('A scene operation is already running.');if(!assetsReady||!loaded)throw Error('Scene storage is still loading.');running.current=true;setBusy(true);try{return await fn();}finally{running.current=false;if(alive.current){setBusy(false);refresh(v=>v+1);}}};
 const save=async(name:string)=>perform(async()=>{const preset={id:crypto.randomUUID(),name,...snapshotScene(latest.current.settings,latest.current.background)},next=await writeScenes([...latest.current.presets,preset]);setPresets(next);notify('Scene saved on this device.');});
 const remove=async(id:string)=>perform(async()=>{const next=await writeScenes(latest.current.presets.filter(p=>p.id!==id));setPresets(next);notify('Saved scene removed.');});
 const select=async(id:string)=>perform(async()=>{const preset=latest.current.presets.find(p=>p.id===id);if(!preset)throw Error('The saved scene no longer exists.');history.current?.barrier();await latest.current.apply(preset);selected.current=id;notify('Scene selected: '+preset.name);return preset.name;});
 const next=async()=>{if(!latest.current.presets.length)throw Error('Save a scene preset on the computer first.');const index=latest.current.presets.findIndex(p=>p.id===selected.current);return select(latest.current.presets[(index+1)%latest.current.presets.length].id);};
 const travel=async(direction:'undo'|'redo')=>perform(async()=>{const h=history.current,document=h?.[direction]();if(!document)return;try{await latest.current.apply(document);}catch(e){h?.[direction==='undo'?'redo':'undo']();throw e;}notify(direction==='undo'?'Scene change undone.':'Scene change redone.');});
 // revision deliberately triggers capability refresh after history mutation.
 void revision;
 return {presets,busy,ready:loaded&&assetsReady,canUndo:!!history.current?.canUndo,canRedo:!!history.current?.canRedo,save,remove,select,next,undo:()=>travel('undo'),redo:()=>travel('redo'),report:(error:unknown)=>fail(error instanceof Error?error.message:String(error))};
}
export type SceneControls=ReturnType<typeof useScenes>;
