import {useEffect,useState} from 'react';
export default function MediaAccess(){
  const [grants,setGrants]=useState<{audio:boolean;video:boolean}>(),[message,setMessage]=useState('');
  useEffect(()=>{void window.voxel?.getMediaPermissions().then(setGrants).catch(()=>setMessage('Could not read saved permissions.'));},[]);
  if(!window.voxel)return null;
  const reset=async()=>{try{setGrants(await window.voxel!.resetMediaPermissions());setMessage('Saved access cleared. Restart Voxel Studio to ask again.');}catch{setMessage('Could not reset saved access. Try again.');}};
  return <div className="setting"><strong>Camera &amp; microphone access</strong><p className="muted small">Camera: {grants?.video?'remembered':'not remembered'} · Microphone: {grants?.audio?'remembered':'not remembered'}. Choose “Remember this choice” when allowing an input to keep access after restarting.</p><button className="button" onClick={()=>void reset()}>Reset saved camera &amp; microphone access</button>{message&&<p role="status" className="muted small">{message}</p>}</div>;
}
