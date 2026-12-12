async page => {
  const checks=[];
  await page.goto('http://127.0.0.1:5173/');
  await page.getByRole('button',{name:'Toggle settings',exact:true}).click();
  await page.getByLabel('Avatar name',{exact:true}).fill('QA explorer');
  await page.getByRole('switch',{name:'Explorer hat',exact:true}).click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('voxel.settings')).name==='QA explorer');
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('.avatar-name strong')?.textContent==='QA explorer');checks.push('settings persist after reload');
  await page.getByRole('button',{name:'Happy 1',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.studio-footer')?.textContent?.includes('Happy expression'));checks.push('expression changes the renderer');
  await page.getByRole('button',{name:'Avatar wardrobe 1',exact:true}).click();
  await page.getByRole('button',{name:'Save as preset',exact:true}).click();
  await page.waitForFunction(()=>document.querySelectorAll('.wardrobe-card').length===2);checks.push('wardrobe stores a real preset');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  const skinResults=await page.evaluate(async()=>{
    const {importSkin}=await import('/src/engine/skin.ts');
    const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,64,32);const legacy=await importSkin(c.toDataURL());
    c.width=c.height=64;x.fillStyle='#ff0000';x.fillRect(0,0,64,64);for(const [a,b] of [[54,20],[55,20],[54,31],[55,31],[46,52],[47,52]])x.clearRect(a,b,1,1);const slim=await importSkin(c.toDataURL());
    c.width=16;let rejected=false;try{await importSkin(c.toDataURL());}catch{rejected=true;}
    return {legacy:legacy.model,height:legacy.canvas.height,leftLimbRed:legacy.canvas.getContext('2d').getImageData(20,54,1,1).data[0],slim:slim.model,rejected};
  });
  if(skinResults.legacy!=='steve'||skinResults.height!==64||skinResults.leftLimbRed!==255||skinResults.slim!=='alex'||!skinResults.rejected)throw new Error('Skin validation failed: '+JSON.stringify(skinResults));checks.push('legacy skin conversion, slim detection, invalid skin rejection');
  await page.setViewportSize({width:390,height:844});
  if(!await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))throw new Error('Mobile horizontal overflow');
  await page.getByRole('button',{name:'Open settings',exact:true}).click();
  await page.getByRole('textbox',{name:'Search settings',exact:true}).fill('smoothing');
  if(await page.getByRole('slider',{name:'Movement smoothing',exact:true}).count()!==1)throw new Error('Settings search failed');checks.push('mobile layout and searchable settings');
  await page.getByRole('button',{name:'Close settings',exact:true}).click();
  await page.setViewportSize({width:1500,height:1100});
  await page.getByRole('button',{name:'OBS setup',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.url-field code')?.textContent?.includes('#token='));
  const url=await page.locator('.url-field code').innerText();
  const overlay=await page.context().newPage();await overlay.goto(url);
  await overlay.waitForFunction(()=>document.querySelector('.three-host canvas'));
  if(await overlay.getByRole('button').count())throw new Error('OBS overlay contains UI buttons');
  const transparent=await overlay.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor==='rgba(0, 0, 0, 0)');
  if(!transparent)throw new Error('OBS root is not transparent');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  await page.getByRole('button',{name:'Surprised 3',exact:true}).click();
  checks.push('authenticated OBS overlay renders without menus and with transparent background');
  await overlay.close();
  await page.getByRole('button',{name:'Hide interface',exact:true}).click();
  if(!await page.getByRole('button',{name:'Show interface Esc',exact:true}).isVisible())throw new Error('Hidden UI cannot be restored');
  await page.keyboard.press('Escape');checks.push('hide UI and Escape restore');
  return {checks,skinResults};
}
