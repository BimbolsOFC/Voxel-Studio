const fs=require('node:fs/promises');
const path=require('node:path');
function mediaTypes(value){return Array.isArray(value)&&value.length>0&&value.every(t=>t==='audio'||t==='video')?[...new Set(value)]:null;}
class MediaPermissions{
  constructor(filename,origin){this.filename=filename;this.origin=origin;this.saved={audio:false,video:false};this.allowed={...this.saved};this.queue=Promise.resolve();this.ready=this.load();}
  async load(){try{const data=JSON.parse(await fs.readFile(this.filename,'utf8'));if(data.format===1&&data.origin===this.origin){for(const type of ['audio','video'])this.saved[type]=data[type]===true;this.allowed={...this.saved};}}catch{/* New installation or invalid storage: ask for consent. */}}
  async save(){await fs.mkdir(path.dirname(this.filename),{recursive:true});await fs.writeFile(this.filename+'.tmp',JSON.stringify({format:1,origin:this.origin,...this.saved}),{mode:0o600});await fs.rename(this.filename+'.tmp',this.filename);}
  check(type){return (type==='audio'||type==='video')&&this.allowed[type]===true;}
  getState(){return {...this.saved};}
  request(value,prompt){const types=mediaTypes(value);if(!types)return Promise.resolve(false);const job=this.queue.then(async()=>{await this.ready;const missing=types.filter(t=>!this.allowed[t]);if(!missing.length)return true;const {response,checkboxChecked}=await prompt(missing);if(response!==0)return false;for(const type of missing)this.allowed[type]=true;if(checkboxChecked){for(const type of missing)this.saved[type]=true;try{await this.save();}catch{for(const type of missing){this.saved[type]=false;this.allowed[type]=false;}throw new Error('Your choice could not be saved. Check free disk space, or uncheck Remember this choice and try again.');}}return true;});this.queue=job.catch(()=>{});return job;}
  reset(){const job=this.queue.then(async()=>{await this.ready;this.saved={audio:false,video:false};this.allowed={...this.saved};await this.save();return this.getState();});this.queue=job.catch(()=>{});return job;}
}
function trustedMediaRequest(wc,main,origin,requestingUrl,isMainFrame){try{return !!main&&wc===main&&!wc.isDestroyed()&&isMainFrame!==false&&new URL(wc.getURL()).origin===origin&&new URL(requestingUrl).origin===origin;}catch{return false;}}
function attachMediaHandlers({session,permissions,getWindow,origin,dialog}){
    session.setPermissionCheckHandler((wc,permission,requestingOrigin,details)=>permission==='media'&&trustedMediaRequest(wc,getWindow()?.webContents,origin,requestingOrigin,details.isMainFrame)&&permissions.check(details.mediaType));
    session.setPermissionRequestHandler(async(wc,permission,callback,details)=>{
      if(permission!=='media'||!trustedMediaRequest(wc,getWindow()?.webContents,origin,details.requestingUrl||wc?.getURL(),details.isMainFrame))return callback(false);
      try{const allowed=await permissions.request(details.mediaTypes,missing=>dialog.showMessageBox(getWindow(),{type:'question',title:'Camera and microphone access',message:`Allow Voxel Studio to use your ${missing.map(t=>t==='video'?'camera':'microphone').join(' and ')}?`,detail:'Media is processed locally. Nothing is recorded or sent to external servers. You can reset saved access in Settings → General settings.',checkboxLabel:'Remember this choice on this computer',checkboxChecked:true,buttons:['Allow','Cancel'],defaultId:0,cancelId:1}));callback(allowed);}catch(error){callback(false);void dialog.showMessageBox(getWindow(),{type:'error',title:'Could not save device access',message:error.message});}
    });
}
module.exports={MediaPermissions,mediaTypes,trustedMediaRequest,attachMediaHandlers};

