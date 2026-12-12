async page=>{
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(()=>{const input=document.createElement('input');input.type='file';input.id='qa-live-benchmark';document.body.append(input);});
  await page.locator('#qa-live-benchmark').setInputFiles('../../work/reference-capture.mp4');
  await page.evaluate(async()=>{
    const file=document.querySelector('#qa-live-benchmark').files[0],clip=document.createElement('video');clip.loop=true;clip.muted=true;clip.src=URL.createObjectURL(file);await clip.play();document.querySelector('#qa-live-benchmark').remove();const stream=clip.captureStream();navigator.mediaDevices.getUserMedia=async()=>stream;
    const {Tracker}=await import('/src/engine/tracking.ts'),{defaults}=await import('/src/state.ts');const output=document.createElement('video');output.muted=true;const tracker=new Tracker(output,()=>({...defaults,trackingFps:30}));const result={count:0,head:0,left:0,right:0,error:'',times:[],inference:[]};window.__liveBenchmark={tracker,clip,result};tracker.onError=e=>result.error=e;tracker.onPose=(p,_fps,ms)=>{result.count++;if(result.count>5){result.times.push(performance.now());result.inference.push(ms);if(p.rotation.head)result.head++;if(p.rotation.leftArm)result.left++;if(p.rotation.rightArm)result.right++;}};await tracker.start();
  });
  await page.waitForFunction(()=>window.__liveBenchmark?.result.error||window.__liveBenchmark?.result.count>=45,undefined,{timeout:60000});
  const result=await page.evaluate(()=>{const t=window.__liveBenchmark;t.tracker.stop();t.clip.pause();URL.revokeObjectURL(t.clip.src);const r=t.result,intervals=r.times.slice(1).map((v,i)=>v-r.times[i]).sort((a,b)=>a-b);return {frames:r.times.length,head:r.head,left:r.left,right:r.right,error:r.error,fps:(r.times.length-1)*1000/(r.times.at(-1)-r.times[0]),medianIntervalMs:intervals[Math.floor(intervals.length/2)],p95IntervalMs:intervals[Math.floor(intervals.length*.95)],meanInferenceMs:r.inference.reduce((a,b)=>a+b,0)/r.inference.length};});
  if(result.error||result.frames!==40)throw Error(JSON.stringify(result));await page.reload();return result;
}
