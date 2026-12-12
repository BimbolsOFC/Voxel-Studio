async page => {
  const checks=[];
  await page.reload();
  await page.locator('.three-host canvas').waitFor({state:'attached',timeout:45000});
  const bridge=await page.evaluate(()=>window.voxel?.version);if(bridge!=='1.0.0')throw new Error('Desktop bridge not available');
  const isolated=await page.evaluate(()=>typeof window.require==='undefined'&&typeof window.process==='undefined');
  if(!isolated)throw new Error('Node is exposed to the renderer');checks.push('Electron bridge present; Node globals isolated');
  const assetResponse=await fetch('https://storage.googleapis.com/mediapipe-assets/portrait.jpg');
  const imageData='data:image/jpeg;base64,'+Buffer.from(await assetResponse.arrayBuffer()).toString('base64');
  await page.evaluate(async data=>{
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const image=new Image();image.src=data;await image.decode();const ctx=canvas.getContext('2d');const ratio=Math.min(640/image.width,480/image.height),w=image.width*ratio,h=image.height*ratio;
    const draw=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,640,480);ctx.drawImage(image,(640-w)/2,(480-h)/2,w,h);};draw();window.__qaTimer=setInterval(draw,33);
    navigator.mediaDevices.getUserMedia=async constraints=>{if(constraints.audio)throw new DOMException('Denied intentionally by QA','NotAllowedError');return canvas.captureStream(30);};
  },imageData);
  await page.getByRole('button',{name:'Start tracking t',exact:true}).click();
  await page.getByText('Tracking live',{exact:true}).waitFor({timeout:45000});
  const error=await page.locator('.error-banner').allTextContents();if(error.length)throw new Error(error.join());checks.push('production local WASM worker tracks the official sample portrait');
  await page.getByRole('button',{name:'Calibrate',exact:true}).click();
  await page.getByRole('button',{name:'Capture & continue',exact:true}).click();
  await page.getByRole('heading',{name:'Center your shoulders',exact:true}).waitFor();checks.push('neutral calibration captures a real tracked pose');
  await page.getByRole('button',{name:'Reset offsets',exact:true}).click();
  await page.getByRole('button',{name:'Stop tracking t',exact:true}).click();
  await page.getByRole('button',{name:'Enable microphone +',exact:true}).click();
  await page.getByRole('alert').waitFor();const denial=await page.getByRole('alert').innerText();if(!denial.includes('Could not open microphone'))throw new Error('Missing microphone denial feedback');checks.push('microphone permission denial is handled');
  await page.getByRole('button',{name:'Dismiss error',exact:true}).click();
  await page.evaluate(()=>clearInterval(window.__qaTimer));await page.reload();
  return checks;
}
