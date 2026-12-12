async page=>{
  const checks=[];
  await page.goto('http://127.0.0.1:5173/');
  await page.evaluate(async()=>{const {defaults}=await import('/src/state.ts');localStorage.setItem('voxel.settings',JSON.stringify({...defaults,body:false,armTracking:false,hands:false,legs:false,idle:false,smoothing:0,deadzone:0}));localStorage.removeItem('voxel.calibration');});
  await page.reload();await page.locator('.three-host canvas').waitFor({state:'attached'});
  await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js'),{Tracker}=await import('/src/engine/tracking.ts'),{Retargeter}=await import('/src/engine/retarget.ts'),{Relay}=await import('/src/engine/relay.ts'),{Avatar}=await import('/src/engine/avatar.ts');
    window.__qaAngle=-30;window.__qaStarts=0;window.__qaStops=0;
    window.__qaRaw=()=>new Retargeter().solve({head:new T.Quaternion().setFromEuler(new T.Euler(window.__qaAngle*Math.PI/180,0,0,'YXZ')).toArray(),face:{eyeLookUpLeft:.7,eyeLookUpRight:.7}},performance.now(),{threshold:.5,legs:false,arms:false,body:false,head:true,armWidth:4});
    Tracker.prototype.start=async function(){window.__qaStarts++;this.__qaTimer=setInterval(()=>this.onPose(window.__qaRaw(),30,1),33);this.onStatus('Tracking live');};
    Tracker.prototype.stop=function(){window.__qaStops++;clearInterval(this.__qaTimer);this.onStatus('Camera off');};
    const update=Avatar.prototype.update;Avatar.prototype.update=function(dt,live){window.__qaPose=structuredClone(live.pose);return update.call(this,dt,live);};
    const connect=Relay.prototype.connect;Relay.prototype.connect=function(){window.__qaRelay=this;return connect.call(this);};
    // App has already connected before this instrumentation; retain the next
    // reconnect instance by opening its normal UI relay action if needed.
  });
  await page.getByRole('button',{name:'Start capture',exact:true}).click();
  await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Camera Compensation',exact:true}).click();
  for(const name of ['Enable compensation','Camera position','Head Pitch Offset · degrees','Head Yaw Offset · degrees','Head Roll Offset · degrees','Horizontal Eye Offset','Vertical Eye Offset'])await page.getByLabel(name,{exact:true}).waitFor();
  await page.getByRole('button',{name:'Recenter Head',exact:true}).click();
  if(await page.getByLabel('Calibration mode').inputValue()!=='head')throw Error('Recenter did not open head-only mode');
  await page.getByRole('button',{name:'Capture neutral head · 3 seconds',exact:true}).click();
  await page.getByRole('dialog',{name:'Make yourself comfortable'}).waitFor({state:'hidden',timeout:10000});
  await page.waitForFunction(()=>window.__qaPose?.rotation.head&&Math.abs(window.__qaPose.rotation.head[0])<.001);
  if(await page.evaluate(()=>window.__qaStarts!==1||window.__qaStops!==0))throw Error('Calibration restarted capture');
  checks.push('three-second head-only calibration with no body landmarks, without restarting capture');
  await page.evaluate(()=>window.__qaAngle=-10);await page.waitForFunction(()=>window.__qaPose.rotation.head[0]>.12);
  await page.evaluate(()=>window.__qaAngle=-50);await page.waitForFunction(()=>window.__qaPose.rotation.head[0]<-.12);
  checks.push('looking up and down remains directional after removing a 30-degree camera bias');
  await page.evaluate(()=>window.__qaAngle=-30);
  const range=page.getByLabel('Head Pitch Offset · degrees',{exact:true});
  await range.evaluate(el=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'20');el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>window.__qaPose.rotation.head[0]>.12);
  await page.getByLabel('Vertical Eye Offset',{exact:true}).evaluate(el=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'.3');el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>Math.abs(window.__qaPose.face.voxelEyeYLeft-.3)<.001);
  checks.push('manual head and eye offsets update the live processed pose immediately');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('voxel.settings')).headPitchOffset===20);
  await page.reload();await page.locator('.three-host canvas').waitFor({state:'attached'});
  const saved=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('voxel.settings')),c:JSON.parse(localStorage.getItem('voxel.calibration'))}));
  if(saved.s.headPitchOffset!==20||saved.s.verticalEyeOffset!==.3||!saved.c.headNeutral||saved.c.rotation.torso)throw Error('Head-only settings/calibration did not persist');
  checks.push('head-only neutral and live offsets persist after renderer reload');
  const eyeChecks=await page.evaluate(async()=>{
    const {SkinFaceLayer}=await import('/src/engine/face.ts'),{defaults}=await import('/src/state.ts');
    const source=document.createElement('canvas');source.width=source.height=64;const c=source.getContext('2d');
    const s={...defaults,blink:false,faceMouth:false,faceBrows:false,faceFill:'#00ff00',faceRegions:{...defaults.faceRegions,leftEye:{x:1,y:1,w:3,h:3},rightEye:{x:5,y:1,w:3,h:3}}};
    for(const x of [9,13]){c.fillStyle='#ffffff';c.fillRect(x,9,3,3);c.fillStyle='#ff0000';c.fillRect(x+1,10,1,1);}
    const layer=new SkinFaceLayer(source);
    const pupil=()=>{const ctx=layer.texture.image.getContext('2d'),d=ctx.getImageData(0,0,64,64).data;let y=64;for(let i=0;i<64*64;i++)if(i%64<32&&d[i*4]>200&&d[i*4+1]<20&&d[i*4+2]<20)y=Math.min(y,Math.floor(i/64));return y;};
    layer.update({},'Neutral',1,s);const neutral=pupil();layer.update({eyeLookUpLeft:1},'Neutral',1,s);if(pupil()!==neutral-2)throw Error('Up blendshape did not move pixels upward');layer.update({eyeLookDownLeft:1},'Neutral',1,s);if(pupil()!==neutral+2)throw Error('Down blendshape did not move pixels downward');
    layer.update({voxelEyeYLeft:.49},'Neutral',1,s);if(pupil()!==neutral)throw Error('Premature pixel gaze step');layer.update({voxelEyeYLeft:.51},'Neutral',1,s);if(pupil()!==neutral+2)throw Error('Gaze signature hid a pixel threshold crossing');
    layer.update({eyeLookUpLeft:1},'Sleeping',1,s);if(pupil()!==64)throw Error('Vertical gaze overrode closed expression');
    layer.update({eyeBlinkLeft:1,eyeLookDownRight:1},'Neutral',1,s);if(pupil()!==64)throw Error('Gaze broke independent blink');
    const pixels=layer.texture.image.getContext('2d').getImageData(0,0,1,1).data;if(pixels[3]!==0)throw Error('Eye rendering escaped configured regions');layer.dispose();
    return 'vertical gaze pixel direction, quantized threshold refresh, expression closure, independent blink and configured regions';
  });checks.push(eyeChecks);
  return {checks,physical_camera:false};
}
