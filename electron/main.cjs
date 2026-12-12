const {app,BrowserWindow,Tray,Menu,globalShortcut,ipcMain,session,dialog,shell,safeStorage}=require('electron');
const safeMode=(process.argv||[]).includes('--voxel-safe-mode');
const requireNormal=()=>{if(safeMode)throw Error('Optional integrations are disabled in safe mode.');};
const path=require('node:path');const {pathToFileURL}=require('node:url');
const {MinecraftManager}=require('./minecraft.cjs');
const {StudioUpdater}=require('./updater.cjs');
const {MediaPermissions,attachMediaHandlers}=require('./media-permissions.cjs');
let window,tray,relay,output,updater,minecraft,mediaPermissions,obs,updateTimer,updateInterval,quitting=false,origin;
const allowedActions=new Set(['Neutral','Happy','Angry','Sad','Surprised','Confused','Embarrassed','Laughing','Sleeping','Idle','Wave','Dance','Laugh','Surprise','Imported','Calibrate','Mute','Tracking','Avatar','SceneNext','SceneUndo','SceneRedo']);
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{window?.show();window?.focus();});
  app.whenReady().then(async()=>{
    const {createRelay}=await import(pathToFileURL(path.join(__dirname,'../server/index.mjs')).href);
    // A stable origin is required for browser storage to survive app restarts.
    if(!safeMode)minecraft=new MinecraftManager({directory:app.getPath('userData'),bundles:path.join(__dirname,'../dist/companions')});if(minecraft)await minecraft.ready;
    relay=await createRelay({minecraftOptions:{authorize:key=>safeMode?null:minecraft.authorize(key),approve:(id,allow)=>safeMode?false:minecraft.approve(id,allow)},port:Number(process.env.VOXEL_DESKTOP_PORT||4185),root:path.join(__dirname,'../dist')});origin=`${process.env.VOXEL_TLS_CERT?'https':'http'}://localhost:${relay.port}`;
    if(minecraft)minecraft.origin=`${process.env.VOXEL_TLS_CERT?'https':'http'}://127.0.0.1:${relay.port}`;
    if(!safeMode){mediaPermissions=new MediaPermissions(path.join(app.getPath('userData'),'media-permissions.json'),origin);await mediaPermissions.ready;
    attachMediaHandlers({session:session.defaultSession,permissions:mediaPermissions,getWindow:()=>window,origin,dialog});}else{session.defaultSession.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));session.defaultSession.setPermissionCheckHandler(()=>false);}
    window=new BrowserWindow({width:1480,height:1000,minWidth:900,minHeight:650,backgroundColor:'#101114',title:'Voxel Studio',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,backgroundThrottling:false}});
    updater=new StudioUpdater({version:app.getVersion(),directory:path.join(app.getPath('userData'),'updates'),enabled:!safeMode&&app.isPackaged&&process.platform==='win32'&&process.env.VOXEL_DISABLE_UPDATES!=='1',notify:state=>{if(!window.isDestroyed())window.webContents.send('voxel:update-status',state);}});
    const trustedUpdateSender=event=>{if(event.sender!==window.webContents||event.senderFrame!==window.webContents.mainFrame||!event.senderFrame?.url.startsWith(origin+'/'))throw new Error('Untrusted IPC sender');};
    const {readDiagnostics}=require(path.join(__dirname,'diagnostics.cjs'));
    ipcMain.handle('voxel:diagnostics',event=>{trustedUpdateSender(event);return readDiagnostics(app,safeMode);});
    if(!safeMode){const {ObsClient}=require(path.join(__dirname,'obs.cjs'));
    obs=new ObsClient({directory:app.getPath('userData'),safeStorage,notify:state=>{if(!window.isDestroyed())window.webContents.send('voxel:obs-status',state);}});await obs.ready;}
    ipcMain.handle('voxel:obs-state',event=>{trustedUpdateSender(event);return obs?obs.status():{phase:'disabled',connected:false,message:'Disabled in safe mode.',url:'',version:'',scenes:[],currentScene:'',recording:null,streaming:null,supported:[]};});
    ipcMain.handle('voxel:obs-config',event=>{trustedUpdateSender(event);requireNormal();return obs.configuration();});
    ipcMain.handle('voxel:obs-connect',(event,config)=>{trustedUpdateSender(event);requireNormal();return obs.connect(config);});
    ipcMain.handle('voxel:obs-disconnect',event=>{trustedUpdateSender(event);requireNormal();return obs.disconnect();});
    ipcMain.handle('voxel:obs-forget',event=>{trustedUpdateSender(event);requireNormal();return obs.forget();});
    ipcMain.handle('voxel:obs-action',(event,command)=>{trustedUpdateSender(event);requireNormal();return obs.action(command);});
    ipcMain.handle('voxel:show',event=>{trustedUpdateSender(event);window.show();window.focus();});
    ipcMain.handle('voxel:minecraft-scan',async event=>{trustedUpdateSender(event);requireNormal();return minecraft.discover();});
    ipcMain.handle('voxel:minecraft-folder',async event=>{trustedUpdateSender(event);requireNormal();const result=await dialog.showOpenDialog(window,{title:'Choose a Minecraft instance folder',properties:['openDirectory']});if(result.canceled)return null;return minecraft.addFolder(result.filePaths[0]);});
    ipcMain.handle('voxel:minecraft-install',async(event,{id,action}={})=>{
      trustedUpdateSender(event);requireNormal();const plan=await minecraft.plan(id,action);
      const answer=await dialog.showMessageBox(window,{type:'question',title:'Review Minecraft installation',message:`${action==='repair'?'Repair':action==='update'?'Update':'Install'} Voxel Capture ${plan.modVersion} for ${plan.label}?`,detail:`Minecraft ${plan.minecraftVersion}\n${plan.gameDir}\n\n${plan.changes.join('\n')}\n\nClose this Minecraft instance before continuing. Other mods are preserved.`,buttons:['Cancel','Confirm installation'],defaultId:0,cancelId:0,noLink:true});
      if(answer.response!==1)return {canceled:true};const result=await minecraft.commit(plan.token);relay.minecraftHub.revoke(id);return result;
    });
    ipcMain.handle('voxel:minecraft-open-mods',async(event,id)=>{trustedUpdateSender(event);requireNormal();const error=await shell.openPath(await minecraft.modsFolder(id));if(error)throw new Error(error);});
    ipcMain.handle('voxel:minecraft-enabled',async(event,{id,enabled}={})=>{trustedUpdateSender(event);requireNormal();if(typeof enabled!=='boolean')throw new Error('Choose Connect or Disconnect.');const result=await minecraft.enabled(id,enabled);if(!enabled)relay.minecraftHub.revoke(id);return result;});
    ipcMain.handle('voxel:update-state',event=>{trustedUpdateSender(event);return updater.getState();});
    ipcMain.handle('voxel:update-check',event=>{trustedUpdateSender(event);return updater.check();});
    ipcMain.handle('voxel:update-install',async event=>{trustedUpdateSender(event);await updater.install(()=>app.quit());});
    ipcMain.handle('voxel:media-permissions',event=>{trustedUpdateSender(event);requireNormal();return mediaPermissions.getState();});
    ipcMain.handle('voxel:media-permissions-reset',async event=>{trustedUpdateSender(event);requireNormal();return mediaPermissions.reset();});
    window.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith(origin+'/')||url==='https://github.com/BimbolsOFC/Voxel-Studio/releases'){shell.openExternal(url);}return {action:'deny'};});
    window.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(origin+'/'))e.preventDefault();});
    window.on('close',e=>{if(!quitting){if(safeMode){app.quit();return;}e.preventDefault();window.hide();}});
    window.on('minimize',()=>window.hide());
    const openOutput=async(mode)=>{requireNormal();const outputTitle=mode==='minecraft'?'Voxel Studio · Minecraft Output':'Voxel Studio · OBS Output';const outputURL=origin+'/?overlay'+(mode==='minecraft'?'&minecraft=1':'')+'#token='+relay.viewerToken;if(output&&!output.isDestroyed()){output.setTitle(outputTitle);await output.loadURL(outputURL);output.show();output.focus();return;}output=new BrowserWindow({width:1280,height:720,title:outputTitle,backgroundColor:'#00000000',transparent:true,autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,backgroundThrottling:false}});output.on('page-title-updated',event=>event.preventDefault());output.webContents.setWindowOpenHandler(()=>({action:'deny'}));output.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(origin+'/?overlay'))e.preventDefault();});await output.loadURL(outputURL);};
    ipcMain.handle('voxel:output',async(event,mode)=>{trustedUpdateSender(event);await openOutput(mode);});
    tray=new Tray(path.join(__dirname,'icon.png'));tray.setToolTip('Voxel Studio — your local avatar studio');tray.setContextMenu(Menu.buildFromTemplate([{label:'Open studio',click:()=>window.show()},{label:'Open OBS output',enabled:!safeMode,click:()=>void openOutput()},{label:'Global shortcuts: Ctrl + Alt + your studio key',enabled:false},{type:'separator'},{label:'Quit Voxel Studio',click:()=>app.quit()}]));tray.on('double-click',()=>window.show());
    ipcMain.handle('voxel:hotkeys',(event,keys)=>{trustedUpdateSender(event);globalShortcut.unregisterAll();const registered=[];if(safeMode)return registered;if(!keys||typeof keys!=='object')return registered;for(const [action,key] of Object.entries(keys).slice(0,32)){if(!allowedActions.has(action)||typeof key!=='string'||!/^[a-z0-9]$/i.test(key))continue;const shortcut='CommandOrControl+Alt+'+key.toUpperCase();if(globalShortcut.register(shortcut,()=>window.webContents.send('voxel:hotkey',action)))registered.push(shortcut);}return registered;});
    await window.loadURL(origin+(safeMode?'/?safe-mode':''));
    updateTimer=setTimeout(()=>void updater.check(),6000);updateTimer.unref();
    updateInterval=setInterval(()=>void updater.check(),4*60*60*1000);updateInterval.unref();
  }).catch(async error=>{await dialog.showMessageBox({type:'error',title:'Voxel Studio could not start',message:String(error.message||error)});app.quit();});
  app.on('before-quit',()=>{quitting=true;obs?.disconnect();clearTimeout(updateTimer);clearInterval(updateInterval);globalShortcut.unregisterAll();void relay?.close();});
  app.on('window-all-closed',()=>{if(!tray)app.quit();});
  app.on('activate',()=>window?.show());
}

