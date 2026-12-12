/// <reference lib="webworker" />
import { FaceLandmarker, PoseLandmarker, HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type {FaceLandmarkerOptions,PoseLandmarkerOptions,HandLandmarkerOptions} from '@mediapipe/tasks-vision';
import { Euler, Quaternion, Vector3 } from 'three';
import { gesture, matrixRotation, qarr, eulerQ, solveLimb, vec, clamp } from './math';
import type { Landmark } from './math';
import { idlePose } from '../state';
import type { TrackingDiagnostics } from '../state';
import {HandGestureTracker} from './gestures';
import {Retargeter,faceFrame} from './retarget';
import type {Observation} from './retarget';
let face:FaceLandmarker|undefined,body:PoseLandmarker|undefined,hands:HandLandmarker|undefined;
let opts={face:true,body:true,torso:true,hands:true,legs:false,confidence:.5,accelerator:'auto',arms:true,head:true,armWidth:4};
const gestures={left:new HandGestureTracker(),right:new HandGestureTracker()};
async function createTask<O extends FaceLandmarkerOptions|PoseLandmarkerOptions|HandLandmarkerOptions,T>(factory:(options:O)=>Promise<T>,options:O):Promise<T>{
  if(opts.accelerator!=='cpu'&&typeof OffscreenCanvas!=='undefined'){
    try{const task=await factory({...options,canvas:new OffscreenCanvas(1,1),baseOptions:{...options.baseOptions,delegate:'GPU'}});accelerator='GPU';return task;}
    catch(error){if(opts.accelerator==='gpu')throw error;self.postMessage({type:'info',message:'GPU inference unavailable; using CPU.'});}
  }
  accelerator='CPU';return factory({...options,baseOptions:{...options.baseOptions,delegate:'CPU'}});
}
async function init(base:string,options:typeof opts){
  // MediaPipe exposes an async self.import fallback for module workers, but does
  // not provide it. Exported local Emscripten factories avoid eval/importScripts.
  const scope=self as unknown as {import:(url:string)=>Promise<void>;ModuleFactory:unknown};
  scope.import=async url=>{const target=new URL(url);if(target.origin!==new URL(base).origin||!target.pathname.startsWith('/wasm/'))throw new Error('Untrusted WASM loader URL');const module=await import(/* @vite-ignore */ target.href.replace(/\.js$/,'.mjs'));scope.ModuleFactory=module.default;};
  opts=options;const wasm=await FilesetResolver.forVisionTasks(base+'wasm');
  const task=(name:string)=>({modelAssetPath:base+'models/'+name+'.task',delegate:'CPU' as const});
  try{
    if(opts.face)face=await createTask((options:FaceLandmarkerOptions)=>FaceLandmarker.createFromOptions(wasm,options),{baseOptions:task('face'),runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:opts.confidence,minTrackingConfidence:opts.confidence,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
    if(opts.body)body=await createTask((options:PoseLandmarkerOptions)=>PoseLandmarker.createFromOptions(wasm,options),{baseOptions:task('pose'),runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:opts.confidence,minPosePresenceConfidence:opts.confidence,minTrackingConfidence:opts.confidence,outputSegmentationMasks:false});
    if(opts.hands)hands=await createTask((options:HandLandmarkerOptions)=>HandLandmarker.createFromOptions(wasm,options),{baseOptions:task('hand'),runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:opts.confidence,minHandPresenceConfidence:opts.confidence,minTrackingConfidence:opts.confidence});
    self.postMessage({type:'ready'});
  }catch(error){self.postMessage({type:'error',message:'Could not initialize tracking models. Run npm run models, then restart. '+String(error)});}
}
const retargeter=new Retargeter();let accelerator='CPU';
function processFrame(bitmap:ImageBitmap,time:number){
  const start=performance.now();const observation:Observation={};const diagnostics:TrackingDiagnostics={body:[],face:[],hands:[],inferenceMs:0,totalMs:0,resolution:[bitmap.width,bitmap.height],accelerator,capturedAt:time};
  try{
    if(face){const f=face.detectForVideo(bitmap,time);diagnostics.face=f.faceLandmarks[0]??[];if(f.faceLandmarks.length){observation.face={};for(const c of f.faceBlendshapes[0]?.categories??[])observation.face[c.categoryName]=c.score;observation.head=faceFrame(f.faceLandmarks[0],bitmap.height/bitmap.width);}}
    if(body){const b=body.detectForVideo(bitmap,time);observation.world=b.worldLandmarks[0];observation.screen=b.landmarks[0];diagnostics.body=b.landmarks[0]??[];}
    if(hands){const h=hands.detectForVideo(bitmap,time);observation.hands=h.landmarks.map((points,i)=>{
      // MediaPipe handedness assumes a mirrored image. Input frames here are raw.
      const label=h.handedness[i][0].categoryName.toLowerCase();let side: 'left'|'right'=label==='left'?'right':'left';const bodyPoints=observation.screen;if(bodyPoints?.[15]&&bodyPoints?.[16]&&(bodyPoints[15].visibility??0)>.5&&(bodyPoints[16].visibility??0)>.5){const distance=(i:number)=>Math.hypot(points[0].x-bodyPoints[i].x,points[0].y-bodyPoints[i].y);if(Math.abs(distance(15)-distance(16))>.02)side=distance(15)<distance(16)?'left':'right';}return {side,points};
    });diagnostics.hands=observation.hands;observation.handAspect=bitmap.height/bitmap.width;}
    const p=retargeter.solve(observation,time,{threshold:opts.confidence,legs:opts.legs,arms:opts.arms,body:opts.torso,head:opts.head,armWidth:opts.armWidth});
    for(const side of ['left','right'] as const)p.gestures[side]=gestures[side].update(observation.hands?.find(hand=>hand.side===side)?.points,time);
    diagnostics.inferenceMs=performance.now()-start;self.postMessage({type:'pose',pose:p,ms:diagnostics.inferenceMs,diagnostics});
  }catch(error){self.postMessage({type:'error',message:'Tracking frame failed: '+String(error)});}finally{bitmap.close();}
}
self.onmessage=(event:MessageEvent)=>{const m=event.data;if(m.type==='init')void init(m.base,m.options);if(m.type==='frame')processFrame(m.bitmap,m.time);if(m.type==='close'){face?.close();body?.close();hands?.close();self.close();}};
