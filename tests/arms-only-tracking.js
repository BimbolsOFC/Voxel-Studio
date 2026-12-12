async page=>{
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(()=>{const input=document.createElement('input');input.type='file';input.id='qa-arms-video';document.body.append(input);});
  await page.locator('#qa-arms-video').setInputFiles('../../work/reference-capture.mp4');
  await page.evaluate(async()=>{
    const file=document.querySelector('#qa-arms-video').files[0],clip=document.createElement('video');clip.loop=true;clip.muted=true;clip.src=URL.createObjectURL(file);await clip.play();document.querySelector('#qa-arms-video').remove();const stream=clip.captureStream();navigator.mediaDevices.getUserMedia=async()=>stream;
    const {Tracker}=await import('/src/engine/tracking.ts'),{defaults}=await import('/src/state.ts');const output=document.createElement('video');output.muted=true;
    const result={frames:0,left:0,right:0,error:''};window.__armTest={clip,result};const tracker=new Tracker(output,()=>({...defaults,face:false,headTracking:false,body:false,armTracking:true,hands:false,legs:false,trackingFps:15}));window.__armTest.tracker=tracker;tracker.onError=e=>result.error=e;tracker.onPose=p=>{result.frames++;if(p.rotation.leftArm)result.left++;if(p.rotation.rightArm)result.right++;};await tracker.start();
  });
  await page.waitForFunction(()=>window.__armTest.result.error||window.__armTest.result.frames>=12,undefined,{timeout:60000});
  const result=await page.evaluate(()=>{const t=window.__armTest;t.tracker.stop();t.clip.pause();URL.revokeObjectURL(t.clip.src);return t.result;});if(result.error||result.left<3||result.right<3)throw Error(JSON.stringify(result));await page.reload();return result;
}
