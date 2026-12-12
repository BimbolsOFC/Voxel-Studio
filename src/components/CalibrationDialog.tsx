import {useEffect,useRef,useState} from 'react';
import {ScanFace,UserRound,Hand,Smile,RotateCcw} from 'lucide-react';
import {Modal} from './Dialogs';
import {neutralCalibration,type Calibration,type Pose,type Settings} from '../state';
import {HeadCalibrationCapture,BodyCalibrationCapture,FaceCalibrationCapture,cameraGuidance,resetHeadCalibration} from '../engine/calibration';
type Capture=HeadCalibrationCapture|BodyCalibrationCapture|FaceCalibrationCapture;
export default function CalibrationDialog({pose,save,close,current,settings,headOnly=false}:{pose:()=>Pose;save:(c:Calibration)=>void;close:()=>void;current:Calibration;settings:Settings;headOnly?:boolean}){
 const [mode,setMode]=useState(headOnly?'head':'full'),[step,setStep]=useState(0),[profile,setProfile]=useState<Calibration>({...current,name:current.name==='Default'?'My calibration':current.name}),[error,setError]=useState(''),[collecting,setCollecting]=useState(false),[elapsed,setElapsed]=useState(0),[count,setCount]=useState(0);
 const captureRef=useRef<Capture|null>(null);
 const steps=[{icon:ScanFace,title:'Find your neutral',text:cameraGuidance[settings.cameraPosition]},{icon:UserRound,title:'Center your body',text:profile.posture==='standing'?'Stand naturally in your streaming position with both shoulders visible. Hold your comfortable posture for three seconds.':'Sit naturally with both shoulders visible. Hips and legs may stay outside the frame. Hold your comfortable posture for three seconds.'},{icon:Hand,title:'Check your arms',text:'Keep your shoulders and elbows visible, then bend each arm. This step checks visibility and preserves the arm solver.'},{icon:Smile,title:'Relax your expression',text:'Close your mouth gently and look naturally at the monitor. Keep your eyes comfortably open for three seconds.'}],st=steps[step],Icon=st.icon;
 useEffect(()=>{
  if(!collecting)return;
  const timer=window.setInterval(()=>{const capture=captureRef.current;if(!capture)return;const now=performance.now();capture.add(pose(),now);setElapsed(Math.min(3,(now-capture.startedAt)/1000));setCount(capture.count);if(now-capture.startedAt<capture.duration)return;clearInterval(timer);setCollecting(false);try{const next=capture.finish(now,profile);setProfile(next);if(mode!=='full'||step===3){save(next);close();}else setStep(step+1);}catch(e){setError((e as Error).message);}},50);
  return()=>clearInterval(timer);
 },[collecting,mode,step]);
 const capture=()=>{
  setError('');const now=performance.now();
  if(step!==2){captureRef.current=step===0?new HeadCalibrationCapture(now,settings.confidence):step===1?new BodyCalibrationCapture(now,profile.posture??'seated',settings.confidence):new FaceCalibrationCapture(now,settings.confidence);setElapsed(0);setCount(0);setCollecting(true);return;}
  const p=pose();if(!p.valid||p.time>now||now-p.time>250){setError('Start tracking and stay visible before checking arms.');return;}
  if((['leftArm','rightArm'] as const).some(key=>!p.rotation[key]||(p.jointConfidence?.[key]??p.confidence)<settings.confidence)){setError('Both arms must be visible. Use Head only or Face only when body tracking is unavailable.');return;}
  const rotation={...profile.rotation};for(const key of ['leftArm','leftElbow','rightArm','rightElbow','leftWrist','rightWrist'] as const)delete rotation[key];setProfile({...profile,rotation});setStep(3);
 };
 return <Modal title="Make yourself comfortable" close={close}>
  <label className="setting">Calibration mode<select aria-label="Calibration mode" value={mode} disabled={collecting} onChange={e=>{setMode(e.target.value);setStep(e.target.value==='face'?3:0);setError('');}}><option value="head">Head only · camera compensation</option><option value="full">Head, body & expression</option><option value="face">Face only · neutral expression</option></select></label>
  {mode==='full'&&<label className="setting">Body posture<select aria-label="Body calibration posture" value={profile.posture??'seated'} disabled={collecting} onChange={e=>{setProfile({...profile,posture:e.target.value as 'seated'|'standing'});setStep(0);}}><option value="seated">Seated</option><option value="standing">Standing</option></select></label>}
  {mode==='full'&&<p className="muted center small">Step {step+1} of 4</p>}<div className="calibration-icon"><Icon size={42}/></div><h3 className="center">{st.title}</h3><p className="muted center">{st.text}</p>
  {step===0&&<p className="muted center">Look naturally at your monitor for three seconds. Head only uses fresh head samples without shoulders, hips or arms. Tracking keeps running.</p>}
  <label className="setting">Profile name<input disabled={collecting} maxLength={48} value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label>
  {collecting&&<div role="status" className="center"><progress aria-label="Calibration progress" max={3} value={elapsed}/><p>{Math.max(0,3-elapsed).toFixed(1)} seconds · {count} fresh samples</p></div>}{error&&<p className="error-text" role="alert">{error}</p>}
  <div className="modal-actions"><button className="button" disabled={collecting} onClick={()=>{save(mode==='head'?resetHeadCalibration(current):mode==='face'?{...current,face:{}}:neutralCalibration);close();}}><RotateCcw size={15}/>{mode==='head'?'Reset head neutral':mode==='face'?'Reset face neutral':'Reset calibration'}</button><button className="button primary" disabled={collecting} onClick={capture}>{collecting?'Collecting fresh samples…':step===0?'Capture neutral head · 3 seconds':step===1?'Capture neutral body · 3 seconds':step===3?'Capture neutral face · 3 seconds':'Check arms & continue'}</button></div>
 </Modal>;
}
