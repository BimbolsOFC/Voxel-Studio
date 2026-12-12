import {useEffect,useState} from 'react';
import {Download,RefreshCw} from 'lucide-react';
import {Modal} from './Dialogs';
import type {UpdateStatus} from '../desktop';

export default function Updates(){
  const [open,setOpen]=useState(false),[state,setState]=useState<UpdateStatus>(),[error,setError]=useState('');
  useEffect(()=>{const bridge=window.voxel;if(!bridge)return;let mounted=true;const off=bridge.onUpdateStatus(s=>{if(mounted)setState(s);});void bridge.getUpdateState().then(s=>{if(mounted)setState(s);}).catch(()=>{});return()=>{mounted=false;off();};},[]);
  if(!window.voxel)return null;
  const busy=state&&['checking','downloading','installing'].includes(state.status),ready=state?.status==='ready';
  const check=async()=>{setError('');try{setState(await window.voxel!.checkForUpdates());}catch{setError('Could not check for updates. Try again later.');}};
  const install=async()=>{setError('');try{await window.voxel!.installUpdate();}catch(e){setError((e as Error).message);}};
  return <><button className={ready?'update-ready':''} title="App updates" onClick={()=>setOpen(true)}><Download size={16}/>{ready?'Update ready':state?.status==='downloading'?`Updating ${state.progress}%`:'Updates'}</button>{open&&<Modal title="Voxel Studio updates" close={()=>setOpen(false)}><p className="muted">Installed version <strong>{state?.currentVersion||window.voxel.version}</strong>{state?.availableVersion&&<> · Update <strong>{state.availableVersion}</strong></>}</p><p role="status">{state?.message||'Loading update status…'}</p>{state?.status==='downloading'&&<progress aria-label="Update download" value={state.progress} max={100}/>}<p className="muted small">Voxel Studio checks GitHub Releases on startup and every four hours, then downloads newer versions in the background. Restart when you are ready; your local profiles and assets are kept.</p>{ready&&<p className="notice">Restarting stops the camera and OBS output while the update installs.</p>}{error&&<p role="alert">{error}</p>}<div className="modal-actions"><button className="button" disabled={!!busy||state?.status==='disabled'} onClick={()=>void check()}><RefreshCw size={15}/> Check for updates</button>{ready&&<button className="button primary" onClick={()=>void install()}><Download size={15}/> Restart &amp; install</button>}</div><p className="muted small">Official releases: <a href="https://github.com/BimbolsOFC/Voxel-Studio/releases" target="_blank" rel="noreferrer">BimbolsOFC/Voxel-Studio</a></p>{state?.checkedAt&&<p className="muted small">Last checked {new Date(state.checkedAt).toLocaleString()}</p>}</Modal>}</>;
}
