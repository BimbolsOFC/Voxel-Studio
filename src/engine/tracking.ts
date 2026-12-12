import type { Pose, Settings,TrackingDiagnostics } from '../state';
import {importSkin} from './skin';
export class Tracker {
  private worker?:Worker;private stream?:MediaStream;private running=false;private timer=0;private videoFrame?:number;private generation=0;private busy=false;private ready=false;private previousTime=-1;private count=0;private epoch=0;private lastFrame=0;private inferenceAverage=0;
  private wake=0;private decodedAt=0;private useVideoFrames=false;
  onPose:(pose:Pose,fps:number,ms:number)=>void=()=>{};onDiagnostics:(d:TrackingDiagnostics)=>void=()=>{};onStatus:(status:string)=>void=()=>{};onError:(message:string)=>void=()=>{};
  constructor(private video:HTMLVideoElement,private settings:()=>Settings){}
  async start(){
    if(this.running)return;this.running=true;const generation=++this.generation;this.previousTime=-1;this.lastFrame=0;this.count=0;this.inferenceAverage=0;const s=this.settings();this.onStatus('Requesting camera');
    try{
      if(!window.isSecureContext||!navigator.mediaDevices)throw new Error('Camera access needs HTTPS or localhost. Open the secure local address.');
      if(!s.face&&!s.headTracking&&!s.body&&!s.armTracking&&!s.hands&&!s.legs)throw new Error('Enable at least one tracking channel in Settings first.');
      const stream=await navigator.mediaDevices.getUserMedia({video:{deviceId:s.cameraId?{exact:s.cameraId}:undefined,facingMode:s.cameraFacing,width:{ideal:s.resolution},height:{ideal:s.resolution*3/4},frameRate:{ideal:Math.min(30,s.trackingFps),max:30}},audio:false});
      if(!this.running||generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}this.stream=stream;
      this.video.srcObject=stream;await this.video.play();if(!this.running||generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}this.onStatus('Loading local models');
      this.worker=new Worker(new URL('./tracking.worker.ts',import.meta.url),{type:'module'});
      this.worker.onerror=(e)=>{if(generation!==this.generation)return;this.onError('Tracking worker could not start: '+e.message);this.stop();};
      this.worker.onmessage=({data})=>{if(generation!==this.generation)return;if(data.type==='ready'){this.ready=true;this.onStatus('Searching for you');this.epoch=this.decodedAt=performance.now();this.useVideoFrames=typeof this.video.requestVideoFrameCallback==='function';if(this.useVideoFrames)this.timer=window.setInterval(()=>{if(performance.now()-this.decodedAt>200)this.capture();},50);this.capture();this.schedule();}if(data.type==='pose'){const received=performance.now();if(data.diagnostics){data.diagnostics.totalMs=received-data.diagnostics.capturedAt;this.onDiagnostics(data.diagnostics);}data.pose.time=data.diagnostics?.capturedAt??received;this.inferenceAverage=this.inferenceAverage?this.inferenceAverage*.85+data.ms*.15:data.ms;this.busy=false;this.count++;const elapsed=(received-this.epoch)/1000;this.onPose(data.pose,this.count/Math.max(elapsed,.01),data.ms);if(elapsed>2){this.epoch=received;this.count=0;}const delay=this.lastFrame+1000/this.settings().trackingFps-performance.now();if(delay>0){clearTimeout(this.wake);this.wake=window.setTimeout(this.capture,delay);}else this.capture();}if(data.type==='error'){this.onError(data.message);this.stop();}};
      const armWidth=s.model==='alex'||s.model==='auto'&&s.skin&&(await importSkin(s.skin)).model==='alex'?3:4;
      if(!this.running||generation!==this.generation)return;
      this.worker.postMessage({type:'init',base:new URL('.',window.location.href).origin+'/',options:{face:s.face||s.headTracking,body:s.body||s.armTracking||s.legs,torso:s.body,hands:s.hands,legs:s.legs,confidence:s.confidence,accelerator:s.accelerator,arms:s.armTracking,head:s.headTracking,armWidth}});
      this.stream.getVideoTracks()[0].onended=()=>{this.onError('Camera disconnected. Reconnect it and start tracking again.');this.stop();};
    }catch(error){if(generation!==this.generation)return;this.stop();this.onError(error instanceof Error?(error.name==='NotAllowedError'?'Camera permission was denied. Allow camera access in your browser and try again.':error.message):String(error));}
  }
  private schedule=()=>{
    if(!this.running||!this.ready)return;
    if(this.useVideoFrames)this.videoFrame=this.video.requestVideoFrameCallback(()=>{this.videoFrame=undefined;this.decodedAt=performance.now();this.capture();this.schedule();});
    else this.timer=window.setTimeout(()=>{this.capture();this.schedule();},16);
  };
  private capture=()=>{
    if(!this.running||!this.ready)return;const now=performance.now(),s=this.settings();
    if(!this.busy&&this.video.readyState>=2&&this.video.currentTime!==this.previousTime&&now-this.lastFrame>=1000/s.trackingFps-1){
      this.busy=true;this.previousTime=this.video.currentTime;this.lastFrame=now;const generation=this.generation;
      // Resize before transferring. Backpressure guarantees only one inference is in flight.
      // Use measured inference cost, not a FPS counter that resets every 2s.
      const width=s.adaptive&&this.inferenceAverage>1000/12?Math.min(s.resolution,480):s.resolution;
      void createImageBitmap(this.video,{resizeWidth:width,resizeHeight:Math.round(width*this.video.videoHeight/this.video.videoWidth)}).then(bitmap=>{if(this.running&&generation===this.generation)this.worker?.postMessage({type:'frame',bitmap,time:now},[bitmap]);else bitmap.close();}).catch(error=>{if(generation!==this.generation)return;this.busy=false;this.onError('Could not capture camera frame: '+String(error));});
    }
  };
  stop(){this.running=false;this.generation++;this.ready=false;this.busy=false;clearTimeout(this.timer);clearInterval(this.timer);clearTimeout(this.wake);if(this.videoFrame!==undefined)this.video.cancelVideoFrameCallback(this.videoFrame);this.videoFrame=undefined;this.worker?.postMessage({type:'close'});this.worker?.terminate();this.worker=undefined;this.stream?.getTracks().forEach(t=>t.stop());this.stream=undefined;this.video.srcObject=null;this.onStatus('Camera off');}
}
export class Microphone {
  private context?:AudioContext;private stream?:MediaStream;private analyser?:AnalyserNode;private source?:MediaStreamAudioSourceNode;private data?:Float32Array<ArrayBuffer>;
  async start(deviceId:string){this.stop();try{this.stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:deviceId?{exact:deviceId}:undefined,echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false});this.context=new AudioContext();await this.context.resume();this.source=this.context.createMediaStreamSource(this.stream);this.analyser=this.context.createAnalyser();this.analyser.fftSize=1024;this.source.connect(this.analyser);this.data=new Float32Array(1024);}catch(error){this.stop();throw error;}}
  sample(muted:boolean){this.stream?.getAudioTracks().forEach(t=>{t.enabled=!muted;});if(!this.analyser||!this.data||muted)return 0;this.analyser.getFloatTimeDomainData(this.data);return Math.sqrt(this.data.reduce((sum,v)=>sum+v*v,0)/this.data.length);}
  stop(){this.stream?.getTracks().forEach(t=>t.stop());void this.context?.close();this.source?.disconnect();this.stream=undefined;this.analyser=undefined;this.context=undefined;}
}
