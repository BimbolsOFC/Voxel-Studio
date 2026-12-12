async page=>{
  await page.goto('http://127.0.0.1:5173/');
  const checks=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js'),{SkinFaceLayer}=await import('/src/engine/face.ts'),{Avatar}=await import('/src/engine/avatar.ts'),{Retargeter}=await import('/src/engine/retarget.ts'),{defaults,neutralCalibration}=await import('/src/state.ts'),{calibratePose,vec}=await import('/src/engine/math.ts');
    const s={...defaults,idle:false,blink:false,faceBrows:false,faceMouth:false,faceFill:'#00ff00',faceRegions:{...defaults.faceRegions,leftEye:{x:1,y:2,w:2,h:2},rightEye:{x:5,y:2,w:2,h:2}}};
    const source=document.createElement('canvas');source.width=source.height=64;const c=source.getContext('2d');
    for(const x of [9,13]){c.fillStyle='#0000ff';c.fillRect(x,10,2,1);c.fillStyle='#ff0000';c.fillRect(x,11,2,1);}
    const face=new SkinFaceLayer(source),images=[];
    for(const blink of [0,.25,.5,.75]){
      face.update({eyeBlinkLeft:blink,eyeBlinkRight:0},'Neutral',1,s);const ctx=face.texture.image.getContext('2d');
      for(let y=0;y<16;y++){const p=Array.from(ctx.getImageData(12,16+y,1,1).data).slice(0,3),expected=y<Math.round(blink*16)?[0,255,0]:y<8?[0,0,255]:[255,0,0];if(p.some((v,i)=>v!==expected[i]))throw Error('Eyelid did not close top-to-bottom at '+blink+' row '+y);}
      const right=Array.from(ctx.getImageData(44,17,1,1).data).slice(0,3);if(right.join(',')!=='0,0,255')throw Error('Left wink changed right eye');
      images.push({blink,url:face.texture.image.toDataURL()});
    }
    face.dispose();
    const world=Array.from({length:33},()=>({x:0,y:0,z:0})),screen=world.map(()=>({x:.5,y:.5,z:0,visibility:1,presence:1}));for(const [i,x,y,z] of [[11,.2,-.5,0],[12,-.2,-.5,0],[13,.35,-.2,-.04],[14,-.25,-.2,0],[15,.1,-.1,-.3],[16,-.25,.1,0],[23,.15,0,0],[24,-.15,0,0]])world[i]={x,y,z};
    const r=new Retargeter(),options={threshold:.5,legs:false,arms:true,body:true,head:false,armWidth:4},baseline=r.solve({world,screen},1,options);world[13]={x:.5,y:-.7,z:0};world[15]={x:.3,y:-.8,z:-.25};screen[15].visibility=0;
    const avatar=await Avatar.create(s);let now=performance.now();
    const settle=()=>{const p=calibratePose(r.solve({world,screen},now,options),{...neutralCalibration,rotation:baseline.rotation},1,85,0,false);for(let n=0;n<120;n++){now+=1000/60;p.time=now;avatar.update(1/60,{pose:p,tracking:true,now,clock:1000000+now,mic:0,expression:'Auto',animation:'Idle',animationAt:0});}avatar.root.updateMatrixWorld(true);return p;};
    const direction=(a,b)=>avatar.rig[b].getWorldPosition(new T.Vector3()).sub(avatar.rig[a].getWorldPosition(new T.Vector3())).normalize();
    const partial=settle();if(partial.rotation.leftElbow)throw Error('Invented hidden forearm');if(direction('leftArm','leftElbow').dot(vec(world[13]).sub(vec(world[11])).normalize())<.995)throw Error('Rendered upper arm froze or pointed incorrectly');
    screen[15].visibility=1;settle();if(direction('leftElbow','leftWrist').dot(vec(world[15]).sub(vec(world[13])).normalize())<.995)throw Error('Rendered forearm did not recover its observed direction');avatar.dispose();
    const proof=document.createElement('div');proof.id='blink-proof';proof.style.cssText='position:fixed;inset:0;z-index:10000;background:#181b22;color:white;padding:36px;font:18px sans-serif;display:flex;align-items:center;justify-content:center;gap:24px';for(const {blink,url} of images){const card=document.createElement('div');card.innerHTML='<h3>Left blink '+Math.round(blink*100)+'%</h3><p>Upper lid closes downward ↓</p>';const image=document.createElement('img');image.src=url;image.style.cssText='width:256px;height:256px;image-rendering:pixelated;background:#262b34';card.append(image);proof.append(card);}document.body.append(proof);
    return ['Actual face pixels close from top to bottom, preserve lower eye pixels, and wink independently','Rendered arm follows visible elbow without wrist; old calibration does not reverse direction','Rendered forearm returns to its measured direction when wrist reappears'];
  });
  await page.screenshot({path:'arms-blink-verification.png'});await page.reload();
  return checks;
}
