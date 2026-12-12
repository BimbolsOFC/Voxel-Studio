async page=>{
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(()=>{const input=document.createElement('input');input.type='file';input.id='qa-benchmark';document.body.append(input);});
  await page.locator('#qa-benchmark').setInputFiles('../../work/reference-capture.mp4');
  const results=await page.evaluate(async()=>{
    const file=document.querySelector('#qa-benchmark').files[0],video=document.createElement('video');video.muted=true;video.preload='auto';video.src=URL.createObjectURL(file);await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=reject;});document.querySelector('#qa-benchmark').remove();
    const results=[];
    for(const model of ['fast']){
      const worker=new Worker(new URL('/src/engine/tracking.worker.ts',location.origin),{type:'module'});
      const exchange=(message,type,transfer=[])=>new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{worker.removeEventListener('message',onMessage);reject(Error('Benchmark worker timeout'));},60000);function onMessage(e){if(e.data.type==='error'){clearTimeout(timeout);worker.removeEventListener('message',onMessage);reject(Error(e.data.message));}if(e.data.type===type){clearTimeout(timeout);worker.removeEventListener('message',onMessage);resolve(e.data);}}worker.addEventListener('message',onMessage);worker.postMessage(message,transfer);});
      await exchange({type:'init',base:location.origin+'/',options:{face:false,body:true,torso:false,hands:false,legs:false,confidence:.5,accelerator:'auto',arms:true,head:false,armWidth:4,poseModel:model}},'ready');
      const summary={model,frames:0,leftArm:0,leftElbow:0,rightArm:0,rightElbow:0,longestGap:0,accelerator:'',samples:[]};let gap=0;
      try{for(let frame=0;frame<32;frame++){
        const time=.12+frame*.078;if(Math.abs(video.currentTime-time)>.0001)await new Promise(resolve=>{video.onseeked=resolve;video.currentTime=time;});
        const bitmap=await createImageBitmap(video,{resizeWidth:640,resizeHeight:480}),data=await exchange({type:'frame',bitmap,time:1000+frame*78},'pose',[bitmap]);
        if(frame<2)continue;summary.frames++;for(const bone of ['leftArm','leftElbow','rightArm','rightElbow'])if(data.pose.rotation[bone])summary[bone]++;
        gap=data.pose.rotation.leftArm&&data.pose.rotation.rightArm?0:gap+1;summary.longestGap=Math.max(summary.longestGap,gap);summary.samples.push(data.ms);summary.accelerator=data.diagnostics.accelerator;
      }}finally{worker.terminate();}
      const sorted=summary.samples.toSorted((a,b)=>a-b);summary.medianMs=sorted[Math.floor(sorted.length/2)];summary.p95Ms=sorted[Math.floor(sorted.length*.95)];delete summary.samples;results.push(summary);
    }
    URL.revokeObjectURL(video.src);return results;
  });
  if(results.some(r=>r.frames!==30||r.leftArm<15||r.rightArm<15))throw Error(JSON.stringify(results));
  return results;
}
