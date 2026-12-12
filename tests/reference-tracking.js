async page => {
  // Replay a cropped webcam segment from the user-provided reference video.
  // No real camera access and no outbound frame upload.
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(()=>{const input=document.createElement('input');input.type='file';input.id='qa-reference-video';document.body.append(input);});
  await page.locator('#qa-reference-video').setInputFiles('../../work/reference-capture.mp4');
  await page.evaluate(async()=>{
    const file=document.querySelector('#qa-reference-video').files[0],clip=document.createElement('video');clip.muted=true;clip.loop=true;clip.playsInline=true;clip.src=URL.createObjectURL(file);await clip.play();document.querySelector('#qa-reference-video').remove();
    const {Tracker}=await import('/src/engine/tracking.ts'),{defaults}=await import('/src/state.ts');const output=document.createElement('video');output.muted=true;const source=clip.captureStream();navigator.mediaDevices.getUserMedia=async()=>source;
    window.__referenceResult={poses:0,head:0,left:0,right:0,seatedFrames:0,error:'',samples:[]};
    const tracker=new Tracker(output,()=>({...defaults,accelerator:'auto',trackingFps:15,hands:true,legs:false}));window.__referenceTracker=tracker;window.__referenceClip=clip;
    tracker.onError=error=>window.__referenceResult.error=error;
    tracker.onPose=(p,fps,ms)=>{const r=window.__referenceResult;r.poses++;if(p.rotation.head)r.head++;if(p.rotation.leftArm)r.left++;if(p.rotation.rightArm)r.right++;if(p.rotation.leftArm&&p.rotation.rightArm)r.seatedFrames++;r.fps=fps;r.latency=ms;if(r.samples.length<30)r.samples.push(p.rotation);};await tracker.start();
  });
  await page.waitForFunction(()=>window.__referenceResult.error||window.__referenceResult.poses>=12,undefined,{timeout:60000,polling:100});
  const result=await page.evaluate(()=>{window.__referenceTracker.stop();window.__referenceClip.pause();URL.revokeObjectURL(window.__referenceClip.src);return window.__referenceResult;});
  if(result.error||result.head<3||result.left<3||result.right<3)throw new Error('Reference tracking failed: '+JSON.stringify(result));
  await page.reload();return {...result,samples:undefined};
}
