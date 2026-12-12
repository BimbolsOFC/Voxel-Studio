// Downloads and verifies the actual public release. The installer is never executed.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {EventEmitter} from 'node:events';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {StudioUpdater}=require('../electron/updater.cjs');
const directory=await fs.mkdtemp(path.join(os.tmpdir(),'voxel-public-update-'));
try{
  let command,quit=false;
  const updater=new StudioUpdater({version:process.argv[2]||'1.1.0',directory,notify:s=>{if(s.progress%25===0&&s.status==='downloading')console.log(`Downloaded ${s.progress}%`);},launch:(file,args,options)=>{command={name:path.basename(file),args,shell:options.shell};const child=new EventEmitter();child.unref=()=>{};queueMicrotask(()=>child.emit('spawn'));return child;}});
  const state=await updater.check();
  if(state.status!=='ready')throw new Error(JSON.stringify(state));
  await updater.install(()=>{quit=true;});
  if(!quit||!command||command.shell!==false)throw new Error('Installer handoff failed');
  console.log(JSON.stringify({result:'PASS',version:state.availableVersion,signature:'verified',installer:'downloaded and SHA-256 verified',handoff:command,execution:'mocked; installer was not executed'}));
}finally{await fs.rm(directory,{recursive:true,force:true});}
