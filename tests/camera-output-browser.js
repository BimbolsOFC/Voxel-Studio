async page=>{
  await page.goto('http://127.0.0.1:5173/');await page.locator('.three-host canvas').waitFor({state:'attached'});
  await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js'),{Avatar}=await import('/src/engine/avatar.ts'),{Tracker}=await import('/src/engine/tracking.ts'),{Retargeter}=await import('/src/engine/retarget.ts'),{Relay}=await import('/src/engine/relay.ts');
    const update=Avatar.prototype.update;Avatar.prototype.update=function(dt,live){window.__qaPose=structuredClone(live.pose);const result=update.call(this,dt,live);this.root.updateMatrixWorld(true);window.__qaHead=this.rig.head.getWorldQuaternion(new T.Quaternion()).toArray();return result;};
    const send=Relay.prototype.sendPose;Relay.prototype.sendPose=function(p,m){window.__qaRelay=this;window.__qaWire=structuredClone(p);return send.call(this,p,m);};
    window.__qaAngle=-12;window.__qaRaw=()=>new Retargeter().solve({head:new T.Quaternion().setFromEuler(new T.Euler(window.__qaAngle*Math.PI/180,0,0,'YXZ')).toArray(),face:{eyeLookUpLeft:.7,eyeLookUpRight:.7}},performance.now(),{threshold:.5,legs:false,arms:false,body:false,head:true,armWidth:4});
    Tracker.prototype.start=async function(){this.__qaTimer=setInterval(()=>this.onPose(window.__qaRaw(),30,1),33);};Tracker.prototype.stop=function(){clearInterval(this.__qaTimer);this.onStatus('Camera off');};
  });
  await page.getByRole('button',{name:'Start capture',exact:true}).click();
  await page.waitForFunction(()=>window.__qaWire?.valid);
  const credentials=await page.evaluate(async()=>{const r=await fetch('http://127.0.0.1:4173/api/session');const s=await r.json();return {viewer:s.viewerToken};});
  const overlay=await page.context().newPage();
  // Development has separate Vite (5173) and relay (4173) ports. Production's
  // OBS and native output use the same origin. Only this test redirects the
  // viewer's WebSocket to the real local development relay.
  await overlay.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(url,protocols){const u=new URL(url);if(u.port==='5173')u.port='4173';super(u,protocols);}};});
  await overlay.goto('http://127.0.0.1:5173/?overlay#token='+credentials.viewer);
  await overlay.locator('.three-host canvas').waitFor({state:'attached'});
  await overlay.evaluate(async()=>{const T=await import('/node_modules/three/build/three.module.js'),{Avatar}=await import('/src/engine/avatar.ts');const update=Avatar.prototype.update;Avatar.prototype.update=function(dt,live){window.__qaPose=structuredClone(live.pose);const result=update.call(this,dt,live);this.root.updateMatrixWorld(true);window.__qaHead=this.rig.head.getWorldQuaternion(new T.Quaternion()).toArray();return result;};});
  await overlay.waitForFunction(()=>window.__qaPose?.valid);
  const angle=async target=>target.evaluate(async()=>{const T=await import('/node_modules/three/build/three.module.js');return new T.Euler().setFromQuaternion(new T.Quaternion().fromArray(window.__qaPose.rotation.neck).multiply(new T.Quaternion().fromArray(window.__qaPose.rotation.head)),'YXZ').x*180/Math.PI;});
  // The preceding UI test stored neutral -30 degrees and manual +20 degrees.
  if(Math.abs(await angle(page)-38)>.05||Math.abs(await angle(overlay)-38)>.05)throw Error('Webcam/OBS compensation missing or applied twice');
  await page.evaluate(()=>{window.__qaPhoneTimer=setInterval(()=>window.__qaRelay.onPose(window.__qaRaw(),0,'phone'),33);});
  await page.getByText('Phone tracking',{exact:true}).first().waitFor();
  if(Math.abs(await angle(page)-38)>.05||Math.abs(await angle(overlay)-38)>.05)throw Error('Phone correction differs from webcam');
  await page.waitForFunction(()=>window.__qaHead?.[0]>.25);await overlay.waitForFunction(()=>window.__qaHead?.[0]>.25);
  const main=await page.evaluate(()=>({p:window.__qaPose,wire:window.__qaWire,head:window.__qaHead})),obs=await overlay.evaluate(()=>({p:window.__qaPose,head:window.__qaHead}));
  if(JSON.stringify(main.p.rotation)!==JSON.stringify(main.wire.rotation)||JSON.stringify(main.p.rotation)!==JSON.stringify(obs.p.rotation)||JSON.stringify(main.p.face)!==JSON.stringify(obs.p.face))throw Error('Relay changed corrected rotations or gaze');
  const headDifference=await page.evaluate(async data=>{const T=await import('/node_modules/three/build/three.module.js');return new T.Quaternion().fromArray(data.a).angleTo(new T.Quaternion().fromArray(data.b));},{a:main.head,b:obs.head});if(headDifference>.02)throw Error('Rendered OBS orientation differs from main viewport');
  await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Camera Compensation',exact:true}).click();
  await page.getByRole('button',{name:'Reset Offsets',exact:true}).click();
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('voxel.calibration')).headNeutral);
  if(Math.abs(await angle(page)+12)>.05)throw Error('Reset did not remove measured neutral and manual offset');
  await page.evaluate(()=>clearInterval(window.__qaPhoneTimer));await overlay.close();
  return {checks:['webcam and simulated incoming-phone handler use one desktop correction','actual authenticated relay sends identical corrected head/neck and gaze to OBS','main and OBS rendered world orientations agree','Reset Offsets clears measured head/eye neutral and manual offsets'],physical_phone:false};
}
