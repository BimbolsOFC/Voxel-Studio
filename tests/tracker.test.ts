import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {Tracker} from '../src/engine/tracking';
import {defaults,idlePose} from '../src/state';
let frames:number[],workers:FakeWorker[],callbacks:Map<number,VideoFrameRequestCallback>,nextCallback:number,video:HTMLVideoElement,track:{stop:ReturnType<typeof vi.fn>;onended:unknown};
class FakeWorker {
  onmessage?:({data}:{data:unknown})=>void;onerror?:unknown;frames:{time:number}[]=[];terminate=vi.fn();
  constructor(){workers.push(this);}
  postMessage(message:{type:string;time:number}){if(message.type==='init')this.onmessage?.({data:{type:'ready'}});if(message.type==='frame')this.frames.push(message);}
  complete(ms=10){const capture=this.frames.at(-1)!;this.onmessage?.({data:{type:'pose',pose:{...idlePose(),valid:true},ms,diagnostics:{capturedAt:capture.time}}});}
}
beforeEach(()=>{
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout','setInterval','clearInterval','performance']});frames=[];workers=[];callbacks=new Map();nextCallback=0;track={stop:vi.fn(),onended:null};
  video={readyState:2,currentTime:0,videoWidth:640,videoHeight:480,srcObject:null,play:vi.fn(async()=>{}),requestVideoFrameCallback:vi.fn((cb:VideoFrameRequestCallback)=>{callbacks.set(++nextCallback,cb);return nextCallback;}),cancelVideoFrameCallback:vi.fn(id=>callbacks.delete(id))} as unknown as HTMLVideoElement;
  vi.stubGlobal('window',Object.assign(globalThis,{isSecureContext:true}));vi.stubGlobal('location',{href:'http://localhost:4185/'});vi.stubGlobal('navigator',{mediaDevices:{getUserMedia:vi.fn(async()=>({getTracks:()=>[track],getVideoTracks:()=>[track]}))}});vi.stubGlobal('Worker',FakeWorker);vi.stubGlobal('createImageBitmap',vi.fn(async()=>{frames.push(video.currentTime);return {close:vi.fn()};}));
});
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
async function frame(ms:number){await vi.advanceTimersByTimeAsync(ms-performance.now());video.currentTime=ms/1000;const pending=[...callbacks.values()];callbacks.clear();for(const callback of pending)callback(ms,{presentedFrames:ms} as VideoFrameCallbackMetadata);await Promise.resolve();}
describe('Camera inference scheduling',()=>{
  it('keeps one frame in flight and takes the newest image when inference completes',async()=>{const t=new Tracker(video,()=>defaults);await t.start();await frame(40);await frame(80);await frame(120);expect(workers[0].frames).toHaveLength(1);workers[0].complete();await Promise.resolve();expect(workers[0].frames).toHaveLength(2);expect(frames).toEqual([.04,.12]);t.stop();expect(callbacks.size).toBe(0);expect(vi.getTimerCount()).toBe(0);});
  it('uses the capture timestamp and includes resizing/transport in latency',async()=>{const t=new Tracker(video,()=>defaults),poses:number[]=[],latencies:number[]=[];t.onPose=p=>poses.push(p.time);t.onDiagnostics=d=>latencies.push(d.totalMs);await t.start();await frame(40);await vi.advanceTimersByTimeAsync(80);workers[0].complete();expect(poses[0]).toBe(40);expect(latencies[0]).toBe(80);t.stop();});
  it('continues via the watchdog when hidden-video frame callbacks stop',async()=>{const t=new Tracker(video,()=>defaults);await t.start();video.currentTime=.3;await vi.advanceTimersByTimeAsync(260);expect(workers[0].frames).toHaveLength(1);t.stop();expect(vi.getTimerCount()).toBe(0);});
  it('closes a pending bitmap after capture is stopped instead of sending it',async()=>{let finish!:(value:unknown)=>void;const bitmap={close:vi.fn()};vi.stubGlobal('createImageBitmap',vi.fn(()=>new Promise(resolve=>{finish=resolve;})));const t=new Tracker(video,()=>defaults);await t.start();await frame(40);t.stop();finish(bitmap);await Promise.resolve();expect(bitmap.close).toHaveBeenCalledOnce();expect(workers[0].frames).toHaveLength(0);expect(workers[0].terminate).toHaveBeenCalledOnce();});
  it('releases a camera stream if permission completes after stopping',async()=>{let finish!:(value:unknown)=>void;vi.stubGlobal('navigator',{mediaDevices:{getUserMedia:()=>new Promise(resolve=>{finish=resolve;})}});const t=new Tracker(video,()=>defaults),starting=t.start();t.stop();finish({getTracks:()=>[track],getVideoTracks:()=>[track]});await starting;expect(track.stop).toHaveBeenCalledOnce();expect(workers).toHaveLength(0);});
  it('adapts resolution to measured inference cost instead of resetting FPS counters',async()=>{const t=new Tracker(video,()=>({...defaults,resolution:640,adaptive:true}));await t.start();await frame(40);expect(vi.mocked(createImageBitmap).mock.calls[0][1]).toMatchObject({resizeWidth:640});workers[0].complete(100);await frame(100);expect(vi.mocked(createImageBitmap).mock.calls[1][1]).toMatchObject({resizeWidth:480});t.stop();});
  it('does not report a canceled video startup as a camera failure',async()=>{let rejectPlay!:(error:Error)=>void;video.play=vi.fn(()=>new Promise<void>((_resolve,reject)=>{rejectPlay=reject;}));const t=new Tracker(video,()=>defaults),error=vi.fn();t.onError=error;const starting=t.start();await Promise.resolve();await Promise.resolve();t.stop();rejectPlay(new Error('Playback canceled'));await starting;expect(error).not.toHaveBeenCalled();expect(workers).toHaveLength(0);});
});
