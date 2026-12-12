async page => {
  // A published MediaPipe test portrait, used only for automated inference QA.
  // No real webcam is opened in this test.
  const response=await fetch('https://storage.googleapis.com/mediapipe-assets/portrait.jpg');
  if(!response.ok)throw new Error('Could not fetch official MediaPipe test fixture');
  const data='data:image/jpeg;base64,'+Buffer.from(await response.arrayBuffer()).toString('base64');
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(async data=>{
    const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');const image=new Image();image.src=data;await image.decode();
    const ratio=Math.min(640/image.width,480/image.height),w=image.width*ratio,h=image.height*ratio;
    x.fillStyle='white';x.fillRect(0,0,640,480);x.drawImage(image,(640-w)/2,(480-h)/2,w,h);
    const draw=()=>{x.drawImage(image,(640-w)/2,(480-h)/2,w,h);};
    window.__fixtureTimer=setInterval(draw,33);
    navigator.mediaDevices.getUserMedia=async constraints=>{if(constraints.audio)throw new DOMException('Audio intentionally denied by QA','NotAllowedError');return c.captureStream(30);};
    const {defaults}=await import('/src/state.ts');localStorage.setItem('voxel.settings',JSON.stringify({...defaults,body:true,hands:true,name:'QA explorer'}));
    const {Tracker}=await import('/src/engine/tracking.ts');const video=document.createElement('video');video.muted=true;video.playsInline=true;
    window.__qa={ready:false,poses:0,valid:0,rotations:0,blendshapes:0,error:'',fps:0};
    const tracker=new Tracker(video,()=>({...defaults,body:true,hands:true,trackingFps:15}));window.__qaTracker=tracker;
    tracker.onStatus=status=>{window.__qa.status=status;};tracker.onError=error=>{window.__qa.error=error;};
    tracker.onPose=(p,f)=>{window.__qa.poses++;if(p.valid)window.__qa.valid++;window.__qa.rotations=Object.keys(p.rotation).length;window.__qa.blendshapes=Object.keys(p.face).length;window.__qa.fps=f;};
    await tracker.start();
  },data);
  await page.waitForFunction(()=>window.__qa.error||window.__qa.valid>=3,{timeout:45000});
  const result=await page.evaluate(()=>{window.__qaTracker.stop();clearInterval(window.__fixtureTimer);return window.__qa;});
  if(result.error||result.valid<3||result.blendshapes<40||result.rotations<1)throw new Error('MediaPipe smoke test failed: '+JSON.stringify(result));
  await page.reload();return result;
}
