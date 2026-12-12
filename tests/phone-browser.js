async page=>{
 for(const old of page.context().pages())if(old!==page)await old.close();
 await page.goto('about:blank');page=await page.context().newPage();
 const checks=[],base='https://127.0.0.1:4187';
 try {
 await page.addInitScript(()=>{
  if(location.protocol!=='https:')return;
  window.__phoneQA={constraints:[],stops:0,locks:[],sockets:[],visibility:'visible'};
  const qa=window.__phoneQA,RealSocket=window.WebSocket;
  window.WebSocket=class extends RealSocket{constructor(...args){super(...args);qa.sockets.push(this);}};
  Object.defineProperty(document,'visibilityState',{get:()=>qa.visibility});
  Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{const lock=new EventTarget();lock.released=false;lock.release=async()=>{lock.released=true;lock.dispatchEvent(new Event('release'));};qa.locks.push(lock);return lock;}}});
  navigator.mediaDevices.getUserMedia=async constraints=>{
   qa.constraints.push(constraints);const c=document.createElement('canvas');c.width=480;c.height=360;const ctx=c.getContext('2d');let n=0;
   const tick=setInterval(()=>{ctx.fillStyle=n++%2?'#8b5cf6':'#202329';ctx.fillRect(0,0,c.width,c.height);},30),stream=c.captureStream(30);
   for(const track of stream.getTracks()){const stop=track.stop.bind(track);track.stop=()=>{qa.stops++;clearInterval(tick);stop();};}return stream;
  };
  // Deterministic inference fixture: exercises actual capture scheduling and UI, not model accuracy.
  window.Worker=class{postMessage(m){if(m.type==='init')queueMicrotask(()=>this.onmessage?.({data:{type:'ready'}}));if(m.type==='frame'){m.bitmap.close();queueMicrotask(()=>this.onmessage?.({data:{type:'pose',pose:{time:m.time,valid:true,confidence:1,rotation:{head:[0,0,0,1]},position:[0,0,0],face:{eyeBlinkLeft:0,jawOpen:.1},gestures:{left:'None',right:'None'}},ms:2}}));}}terminate(){} };
 });
 await page.goto(base+'/?phone');
 const pairing=await page.evaluate(async()=>{const s=await(await fetch('/api/session')).json();window.__studioToken=s.studioToken;return await(await fetch('/api/pairing',{method:'POST',headers:{Authorization:'Bearer '+s.studioToken}})).json();});
 await page.getByLabel('Six digit pairing code').fill(pairing.code);await page.getByRole('button',{name:'Pair device',exact:true}).click();
 await page.getByRole('button',{name:'Start tracking',exact:true}).waitFor();
 await page.getByLabel('Camera',{exact:true}).selectOption('environment');await page.getByLabel('Tracking FPS',{exact:true}).selectOption('15');await page.getByLabel('Tracking quality',{exact:true}).selectOption('256');
 await page.getByRole('button',{name:'Start tracking',exact:true}).click();await page.waitForFunction(()=>window.__phoneQA.constraints.length===1&&window.__phoneQA.locks.length===1);
 await page.waitForFunction(()=>document.querySelector('.phone-status').textContent.includes('Sending local pose'));
 if(!await page.getByLabel('Camera',{exact:true}).isDisabled())throw Error('Camera changes were enabled during capture');
 let state=await page.evaluate(()=>({c:window.__phoneQA.constraints[0].video,mirror:document.querySelector('video').style.transform}));
 if(state.c.facingMode!=='environment'||state.c.frameRate.ideal!==15||state.c.width.ideal!==256||state.mirror!=='none')throw Error('Rear capture constraints/preview wrong '+JSON.stringify(state));checks.push('rear camera/FPS/resolution reach real capture scheduling; unmirrored preview');
 await page.evaluate(()=>{window.__phoneQA.visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));});await page.waitForFunction(()=>window.__phoneQA.locks[0].released);
 await page.evaluate(()=>{window.__phoneQA.visibility='visible';document.dispatchEvent(new Event('visibilitychange'));});await page.waitForFunction(()=>window.__phoneQA.locks.length===2);checks.push('wake-lock releases hidden and reacquires visible');
 await page.evaluate(()=>window.__phoneQA.sockets[0].close());await page.waitForFunction(()=>document.querySelector('.phone-status').textContent.includes('Reconnecting'));
 if(!await page.getByRole('button',{name:'Stop camera',exact:true}).isVisible())throw Error('Temporary reconnect hid capture controls');
 await page.waitForFunction(()=>window.__phoneQA.sockets.length===2&&window.__phoneQA.sockets[1].readyState===1);await page.waitForFunction(()=>document.body.textContent.includes('Connection round trip:'));checks.push('real authenticated WebSocket reconnect retains capture controls and measures RTT');
 await page.evaluate(async()=>fetch('/api/remote',{method:'DELETE',headers:{Authorization:'Bearer '+window.__studioToken}}));await page.getByRole('button',{name:'Pair device',exact:true}).waitFor();
 await page.waitForFunction(()=>window.__phoneQA.stops>0&&window.__phoneQA.locks.every(l=>l.released));checks.push('actual studio revocation stops camera and releases wake lock');
 await page.reload();await page.getByRole('button',{name:'Pair device',exact:true}).waitFor();
 const preferences=await page.evaluate(()=>JSON.parse(localStorage.getItem('voxel.phone.preferences')));if(preferences.cameraFacing!=='environment'||preferences.trackingFps!==15||preferences.resolution!==256||'token' in preferences)throw Error('Preferences were not restored safely');
 const next=await page.evaluate(async()=>{const s=await(await fetch('/api/session')).json();return await(await fetch('/api/pairing',{method:'POST',headers:{Authorization:'Bearer '+s.studioToken}})).json();});await page.getByLabel('Six digit pairing code').fill(next.code);await page.getByRole('button',{name:'Pair device',exact:true}).click();await page.getByRole('button',{name:'Start tracking',exact:true}).waitFor();
 if(await page.getByLabel('Camera',{exact:true}).inputValue()!=='environment')throw Error('Camera preference UI not restored');checks.push('preferences restore after reload, authorization does not');
 await page.getByLabel('Camera',{exact:true}).selectOption('user');await page.getByRole('button',{name:'Start tracking',exact:true}).click();await page.waitForFunction(()=>window.__phoneQA.constraints.length===1);
 state=await page.evaluate(()=>({c:window.__phoneQA.constraints[0].video,mirror:document.querySelector('video').style.transform}));if(state.c.facingMode!=='user'||state.mirror!=='scaleX(-1)')throw Error('Front camera preview/constraints wrong');
 await page.getByRole('button',{name:'Stop camera',exact:true}).click();await page.waitForFunction(()=>window.__phoneQA.locks.every(l=>l.released));checks.push('front camera uses mirrored preview; stop releases resources');
 await page.setViewportSize({width:844,height:390});if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))throw Error('Landscape horizontal overflow');checks.push('phone landscape layout fits viewport');
 await page.close();
 return {checks,limitation:'Camera frames, inference and wake-lock platform API are simulated. Pairing, HTTPS relay, WebSocket reconnect, RTT and revocation use the real local implementation.'};
 }catch(error){const observed=await page.evaluate(()=>({status:document.querySelector('.phone-status')?.textContent,error:document.querySelector('[role="alert"]')?.textContent,constraints:window.__phoneQA?.constraints.length,locks:window.__phoneQA?.locks.map(l=>l.released),sockets:window.__phoneQA?.sockets.map(s=>s.readyState),visibility:document.visibilityState})).catch(()=>null);throw Error(JSON.stringify({message:error.message,completedChecks:checks,observed}));}
}
