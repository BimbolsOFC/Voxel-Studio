async page => {
  await page.setViewportSize({width:1920,height:1080});
  await page.locator('.three-host canvas').waitFor({state:'attached'});
  const bridge=await page.evaluate(()=>({version:window.voxel?.version,node:typeof window.require,methods:['getUpdateState','checkForUpdates','installUpdate','onUpdateStatus'].every(k=>typeof window.voxel?.[k]==='function'),fits:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight}));
  if(bridge.version!=='1.2.4'||bridge.node!=='undefined'||!bridge.methods||!bridge.fits)throw new Error(JSON.stringify(bridge));
  await page.getByRole('button',{name:'Updates',exact:true}).click();
  await page.getByRole('dialog',{name:'Voxel Studio updates'}).waitFor();
  const state=await page.evaluate(()=>window.voxel.checkForUpdates());
  if(!['latest','ready'].includes(state.status))throw new Error('Public feed failed: '+JSON.stringify(state));
  await page.getByRole('button',{name:'Check for updates',exact:true}).waitFor();
  if(!await page.getByRole('link',{name:'BimbolsOFC/Voxel-Studio',exact:true}).isVisible())throw new Error('Missing releases link');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  const newWindow=page.context().waitForEvent('page');await page.evaluate(()=>window.voxel.openOutput());const output=await newWindow;
  await output.locator('.three-host canvas').waitFor({state:'attached'});
  const outputState=await output.evaluate(()=>({bridge:typeof window.voxel,buttons:document.querySelectorAll('button').length}));
  if(outputState.bridge!=='undefined'||outputState.buttons)throw new Error('Output received privileged bridge or controls');
  await output.close();
  return {bridge,updateStatus:state,outputState};
}
