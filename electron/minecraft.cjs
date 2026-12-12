const fs=require('node:fs/promises');
const path=require('node:path');
const {createHash,randomBytes,timingSafeEqual}=require('node:crypto');
const {inflateRawSync}=require('node:zlib');
const SUPPORTED=['26.2','26.3','1.21.1'];
const hash=b=>createHash('sha256').update(b).digest('hex');
const inside=(root,file)=>{const r=path.relative(root,file);return r===''||(!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r));};
const cleanLabel=v=>String(v||'Minecraft').replace(/[\x00-\x1f]/g,'').slice(0,100);
async function json(file,max=1048576){const st=await fs.lstat(file);if(st.isSymbolicLink()||!st.isFile()||st.size>max)throw new Error('Unsafe or oversized metadata: '+path.basename(file));return JSON.parse(await fs.readFile(file,'utf8'));}
async function maybe(file,max){try{return await json(file,max);}catch{return null;}}
async function directories(root){try{return (await fs.readdir(root,{withFileTypes:true})).filter(d=>d.isDirectory()&&!d.isSymbolicLink()).slice(0,128).map(d=>path.join(root,d.name));}catch{return [];}}
async function safeDirectory(dir,create=false){
  const absolute=path.resolve(dir);let current=path.parse(absolute).root;
  for(const name of absolute.slice(current.length).split(path.sep).filter(Boolean)){current=path.join(current,name);try{const st=await fs.lstat(current);if(st.isSymbolicLink()||!st.isDirectory())throw new Error('Installation paths must use real directories, without links.');}catch(e){if(e.code!=='ENOENT'||!create)throw e;await fs.mkdir(current);}}
  const real=await fs.realpath(absolute);if(path.normalize(real).toLowerCase()!==path.normalize(absolute).toLowerCase())throw new Error('Redirected installation paths are not supported.');return real;
}
async function fingerprint(file){try{const st=await fs.lstat(file);if(st.isSymbolicLink()||!st.isFile()||st.size>134217728)throw new Error('Unsafe file: '+path.basename(file));return hash(await fs.readFile(file));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
/** Read one bounded metadata entry. Never extracts JAR contents into an instance. */
const metadataCache=new Map();
async function jarMetadata(file){
  const st=await fs.lstat(file);if(st.isSymbolicLink()||!st.isFile()||st.size>134217728||st.size<22)throw new Error('Unsafe JAR');
  const signature=st.size+':'+st.mtimeMs+':'+st.ctimeMs,old=metadataCache.get(file);if(old?.signature===signature)return old.value;
  const handle=await fs.open(file,'r');
  const read=async(offset,length)=>{if(offset<0||length<0||offset+length>st.size)throw new Error('Invalid JAR offset');const b=Buffer.alloc(length);const {bytesRead}=await handle.read(b,0,length,offset);if(bytesRead!==length)throw new Error('Truncated JAR');return b;};
  try{
    const tailOffset=Math.max(0,st.size-65557),tail=await read(tailOffset,st.size-tailOffset);let end=-1;
    for(let i=tail.length-22;i>=0;i--)if(tail.readUInt32LE(i)===0x06054b50&&i+22+tail.readUInt16LE(i+20)===tail.length){end=i;break;}
    if(end<0||tail.readUInt16LE(end+4)!==0||tail.readUInt16LE(end+6)!==0)throw new Error('Unsupported JAR');
    const count=tail.readUInt16LE(end+10),size=tail.readUInt32LE(end+12),start=tail.readUInt32LE(end+16);if(count>30000||size>8388608||start+size>tailOffset+end)throw new Error('Invalid JAR directory');
    const central=await read(start,size);let off=0,value=null;
    for(let n=0;n<count;n++){
      if(off+46>size||central.readUInt32LE(off)!==0x02014b50)throw new Error('Invalid JAR entry');
      const flags=central.readUInt16LE(off+8),method=central.readUInt16LE(off+10),packed=central.readUInt32LE(off+20),length=central.readUInt32LE(off+24),nameLength=central.readUInt16LE(off+28),extra=central.readUInt16LE(off+30),comment=central.readUInt16LE(off+32),local=central.readUInt32LE(off+42);
      if(off+46+nameLength+extra+comment>size)throw new Error('Invalid JAR name');
      const name=central.toString('utf8',off+46,off+46+nameLength);off+=46+nameLength+extra+comment;if(name!=='fabric.mod.json')continue;
      if(flags&1||length>524288||packed>524288)throw new Error('Invalid mod metadata');const header=await read(local,30);if(header.readUInt32LE(0)!==0x04034b50)throw new Error('Invalid mod payload');
      const data=local+30+header.readUInt16LE(26)+header.readUInt16LE(28);if(data+packed>start)throw new Error('Invalid mod payload');const input=await read(data,packed);
      const bytes=method===0?input:method===8?inflateRawSync(input,{maxOutputLength:524288}):null;if(!bytes||bytes.length!==length)throw new Error('Unsupported mod metadata');
      value=JSON.parse(bytes.toString('utf8'));if(typeof value.id!=='string'||typeof value.version!=='string')throw new Error('Invalid mod identity');break;
    }
    if(metadataCache.size>=4096)metadataCache.clear();metadataCache.set(file,{signature,value});return value;
  }finally{await handle.close();}
}
async function versionMetadata(root,id,seen=new Set()){
  if(typeof id!=='string'||!/^[-\w.+]{1,160}$/.test(id)||seen.has(id)||seen.size>4)return null;seen.add(id);
  const d=await maybe(path.join(root,'versions',id,id+'.json'));if(!d)return null;
  const inherited=d.inheritsFrom?await versionMetadata(root,d.inheritsFrom,seen):null;
  const libs=Array.isArray(d.libraries)?d.libraries.slice(0,512):[];
  const fabric=libs.find(l=>typeof l.name==='string'&&l.name.startsWith('net.fabricmc:fabric-loader:'));
  const other=libs.some(l=>/^(net\.minecraftforge|net\.neoforged|org\.quiltmc):/.test(l.name||''));
  return {minecraftVersion:inherited?.minecraftVersion||d.inheritsFrom||d.id,loader:other?'Other':fabric?'Fabric':inherited?.loader||'Vanilla',loaderVersion:fabric?.name.split(':')[2]||inherited?.loaderVersion||null};
}
async function inspectFolder(folder){
  folder=await safeDirectory(folder);const prism=await maybe(path.join(folder,'mmc-pack.json'));
  if(prism?.components){const mc=prism.components.find(c=>c.uid==='net.minecraft'),fabric=prism.components.find(c=>c.uid==='net.fabricmc.fabric-loader');const config=await fs.readFile(path.join(folder,'instance.cfg'),'utf8').catch(()=> '');return {gameDir:path.join(folder,'.minecraft'),metadataRoot:folder,label:config.match(/^name=(.*)$/m)?.[1]||path.basename(folder),launcher:'Prism',minecraftVersion:mc?.version||null,loader:fabric?'Fabric':'Other',loaderVersion:fabric?.version||null};}
  const curse=await maybe(path.join(folder,'minecraftinstance.json'));
  if(curse){const loader=curse.baseModLoader||{};return {gameDir:folder,metadataRoot:folder,label:curse.name||path.basename(folder),launcher:'CurseForge',minecraftVersion:curse.gameVersion||loader.minecraftVersion||null,loader:/fabric/i.test(loader.name||loader.forgeVersion||'')?'Fabric':'Other',loaderVersion:loader.forgeVersion||null};}
  const modrinth=await maybe(path.join(folder,'profile.json'));
  if(modrinth?.game_version)return {gameDir:folder,metadataRoot:folder,label:modrinth.name||path.basename(folder),launcher:'Modrinth',minecraftVersion:modrinth.game_version,loader:modrinth.modloader==='fabric'?'Fabric':'Other',loaderVersion:modrinth.modloader_version||null};
  // A launcher-generated instance version descriptor is sufficient for custom folders.
  const descriptor=await maybe(path.join(folder,'version.json'));
  if(descriptor){const libs=descriptor.libraries||[];const fab=libs.find(l=>typeof l.name==='string'&&l.name.startsWith('net.fabricmc:fabric-loader:'));return {gameDir:folder,metadataRoot:folder,label:path.basename(folder),launcher:'Custom',minecraftVersion:descriptor.inheritsFrom||descriptor.minecraftVersion||descriptor.id,loader:fab?'Fabric':'Other',loaderVersion:fab?.name.split(':')[2]||null};}
  return {gameDir:folder,metadataRoot:folder,label:path.basename(folder),launcher:'Custom',minecraftVersion:null,loader:'Unknown',loaderVersion:null};
}
function readModrinth(root){
  // Fixed instance-only query; account tables and launcher credentials are never read.
  const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(path.join(root,'app.db'),{readOnly:true});
  try{const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('instances','instance_content_sets','profiles')").all().map(t=>t.name);
    if(tables.includes('instances')&&tables.includes('instance_content_sets'))return db.prepare('SELECT i.name,i.path,c.game_version,c.loader,c.loader_version FROM instances i JOIN instance_content_sets c ON c.id=i.applied_content_set_id LIMIT 128').all();
    if(tables.includes('profiles'))return db.prepare('SELECT name,path,game_version,modloader AS loader,modloader_version AS loader_version FROM profiles LIMIT 128').all();return [];
  }finally{db.close();}
}
class MinecraftManager {
  constructor({directory,bundles,home=process.env.USERPROFILE,roaming=process.env.APPDATA,local=process.env.LOCALAPPDATA,origin='http://127.0.0.1:4185'}){Object.assign(this,{directory,bundles,home,roaming,local,origin});this.records=[];this.custom=[];this.instances=new Map();this.plans=new Map();this.busy=false;this.saving=Promise.resolve();this.ready=this.load();}
  async load(){const saved=await maybe(path.join(this.directory,'minecraft-instances.json'));if(saved?.format===1){this.records=Array.isArray(saved.records)?saved.records.slice(0,64):[];this.custom=Array.isArray(saved.custom)?saved.custom.filter(p=>typeof p==='string').slice(0,32):[];}}
  async save(){const bytes=JSON.stringify({format:1,records:this.records,custom:this.custom});const operation=this.saving.catch(()=>{}).then(async()=>{await fs.mkdir(this.directory,{recursive:true});const target=path.join(this.directory,'minecraft-instances.json'),temp=target+'.'+randomBytes(8).toString('hex')+'.tmp';try{await fs.writeFile(temp,bytes,{mode:0o600,flag:'wx'});await fs.rename(temp,target);}catch(error){await fs.unlink(temp).catch(()=>{});throw error;}});this.saving=operation;return operation;}
  async authorize(key){await this.ready;const digest=hash(key);const r=this.records.find(r=>typeof r.keyHash==='string'&&r.keyHash.length===64&&timingSafeEqual(Buffer.from(r.keyHash),Buffer.from(digest)));return r?{id:r.id,label:r.label,minecraftVersion:r.minecraftVersion,approved:r.approved,enabled:r.enabled}:null;}
  async approve(id,allow){const r=this.records.find(r=>r.id===id);if(!r)throw new Error('Instance is not registered.');r.approved=allow;if(!allow)r.enabled=false;await this.save();}
  async enabled(id,enabled){await this.ready;const r=this.records.find(r=>r.id===id);if(!r)throw new Error('Install the companion first.');r.enabled=enabled;if(!enabled)r.approved=false;await this.save();return {ok:true};}
  async discover(){
    await this.ready;const found=[],warnings=[];const add=d=>{if(found.length<256)found.push(d);};
    for(const official of [path.join(this.roaming,'.minecraft'),...this.custom]){const launcher=await maybe(path.join(official,'launcher_profiles.json'),4194304);for(const p of Object.values(launcher?.profiles||{}).slice(0,128)){const info=await versionMetadata(official,p.lastVersionId);add({gameDir:p.gameDir||official,metadataRoot:official,profileVersionId:p.lastVersionId,label:p.name||p.lastVersionId||'Minecraft Launcher',launcher:'Official Launcher',...info});}}
    for(const root of [path.join(this.roaming,'PrismLauncher','instances'),path.join(this.home,'scoop','persist','prismlauncher','instances'),path.join(this.home,'curseforge','minecraft','Instances'),path.join(this.home,'Documents','Curse','Minecraft','Instances')])for(const dir of await directories(root))try{add(await inspectFolder(dir));}catch{warnings.push('An instance could not be inspected.');}
    for(const root of [path.join(this.roaming,'ModrinthApp'),path.join(this.local,'ModrinthApp'),...this.custom]){
      try{for(const r of readModrinth(root)){if(typeof r.path!=='string'||r.path.length>1024)continue;const gameDir=path.isAbsolute(r.path)?r.path:path.resolve(root,'profiles',r.path);if(!path.isAbsolute(r.path)&&!inside(path.join(root,'profiles'),gameDir))continue;add({gameDir,metadataRoot:root,label:r.name,launcher:'Modrinth',minecraftVersion:r.game_version,loader:r.loader==='fabric'?'Fabric':'Other',loaderVersion:r.loader_version});}}
      catch{if((await directories(path.join(root,'profiles'))).length)warnings.push('Modrinth metadata is unavailable or uses an unknown schema. Use folder selection to inspect an instance.');}
    }
    for(const dir of this.custom)try{if(await maybe(path.join(dir,'launcher_profiles.json'),4194304))continue;try{await fs.access(path.join(dir,'app.db'));continue;}catch{}add(await inspectFolder(dir));}catch{warnings.push('A saved custom folder is unavailable.');}
    this.instances.clear();
    for(const d of found){try{const real=await safeDirectory(d.gameDir);const id=hash(real.toLowerCase()+'\0'+(d.minecraftVersion||'unknown')).slice(0,32);if(this.instances.has(id))continue;this.instances.set(id,{...d,id,gameDir:real,label:cleanLabel(d.label)});}catch{}}
    const instances=[];for(const d of this.instances.values())instances.push(await this.status(d));return {instances,warnings,supportedMinecraftVersions:SUPPORTED};
  }
  async addFolder(folder){await this.ready;await safeDirectory(folder);const d=await inspectFolder(folder);await safeDirectory(d.gameDir);if(!this.custom.includes(path.resolve(folder))){if(this.custom.length>=32)throw new Error('Remove an old custom folder before adding more.');this.custom.push(path.resolve(folder));await this.save();}return this.discover();}
  async status(d){
    const errors=[];if(!SUPPORTED.includes(d.minecraftVersion))errors.push(d.minecraftVersion?'Minecraft '+d.minecraftVersion+' is not supported.':'Minecraft version could not be verified from launcher metadata.');if(d.loader!=='Fabric')errors.push('Fabric Loader is required. Detected: '+(d.loader||'Unknown')+'.');
    const mods=[];let unreadable=0;try{for(const f of (await fs.readdir(path.join(d.gameDir,'mods'),{withFileTypes:true})).filter(f=>f.name.endsWith('.jar')).slice(0,1024)){if(!f.isFile()||f.isSymbolicLink()){errors.push('Linked mod files are not supported.');continue;}try{const m=await jarMetadata(path.join(d.gameDir,'mods',f.name));if(m)mods.push({id:m.id,version:m.version,file:f.name,depends:m.depends||{}});}catch{unreadable++;}}}catch(e){if(e.code!=='ENOENT')errors.push('Mods folder is unavailable.');}
    const api=mods.find(m=>m.id==='fabric-api');if(!api)errors.push('Install Fabric API for this Minecraft version first.');else if(!api.version.includes('+'+d.minecraftVersion))errors.push('Fabric API does not match the selected Minecraft version.');
    const captures=mods.filter(m=>m.id==='voxel_capture');if(captures.length>1)errors.push('Multiple companion JARs are installed; resolve the duplicate before continuing.');
    const record=this.records.find(r=>r.id===d.id);const manifest=await maybe(path.join(this.bundles,'manifest.json'));const bundle=manifest?.companions?.find(b=>b.minecraftVersion===d.minecraftVersion);
    if(!bundle)errors.push('No verified bundled companion is available for this version.');
    const warnings=unreadable?[unreadable+' other JAR(s) had no readable Fabric metadata.']:[];if(captures.length&&!record)warnings.push('An existing Voxel Capture copy can be adopted with Update Mod after review and backup.');
    if(d.minecraftVersion==='26.2'&&mods.some(m=>m.id==='sodium'&&m.version==='0.9.4+mc26.2')&&mods.some(m=>m.id==='iris'&&m.version==='1.11.4+mc26.2'))errors.push('Sodium 0.9.4 rejects Iris 1.11.4 on Minecraft 26.2. Choose a compatible Sodium/Iris pair before installing the companion. No optional mods were changed.');
    // Verified against the published 26.2 CPM 0.6.27c JAR: its Mod Menu
    // entrypoint names a class absent from the archive. Keep optional mods intact.
    if(d.minecraftVersion==='26.2'&&mods.some(m=>m.id==='cpm'&&m.version==='0.6.27c')&&mods.some(m=>m.id==='modmenu'))warnings.push('CPM 0.6.27c on Minecraft 26.2 declares a missing Mod Menu entrypoint. This optional combination logs an error. Voxel Capture has its own settings keybinding; use CPM without Mod Menu or a CPM release verified with Mod Menu. No mods were changed.');
    return {...d,installedVersion:captures[0]?.version||null,installedFile:captures[0]?.file||null,managed:!!record,enabled:record?.enabled||false,approved:record?.approved||false,bundledVersion:bundle?.modVersion||null,dependencies:mods.filter(m=>['fabric-api','cpm','modmenu'].includes(m.id)).map(({id,version})=>({id,version})),errors,warnings};
  }
  async plan(id,action){
    await this.ready;if(!['install','update','repair'].includes(action))throw new Error('Unknown installation action.');const d=this.instances.get(id);if(!d)throw new Error('Refresh installations first.');
    const status=await this.status(d);if(status.errors.length)throw new Error(status.errors.join('\n'));if(action==='install'&&(status.managed||status.installedVersion))throw new Error('Use Update or Repair for a managed instance.');if(action==='repair'&&!status.managed||action==='update'&&!status.managed&&!status.installedVersion)throw new Error('Install or update a companion first.');
    const manifest=await json(path.join(this.bundles,'manifest.json'));const bundle=manifest.companions.find(b=>b.minecraftVersion===d.minecraftVersion);if(!/^voxel-capture[-\w.+]+\.jar$/.test(bundle.file)||!/^[a-f0-9]{64}$/.test(bundle.sha256))throw new Error('Invalid bundled companion manifest.');
    const source=path.join(this.bundles,bundle.file);if(await fingerprint(source)!==bundle.sha256)throw new Error('Bundled JAR failed its SHA-256 integrity check.');const metadata=await jarMetadata(source);if(metadata?.id!=='voxel_capture'||metadata.version!==bundle.modVersion)throw new Error('Bundled JAR identity does not match its manifest.');if(![d.minecraftVersion,'~'+d.minecraftVersion].includes(metadata.depends?.minecraft))throw new Error('Bundled companion targets a different Minecraft version.');
    const record=this.records.find(r=>r.id===id),mods=path.join(d.gameDir,'mods'),target=path.join(mods,bundle.file),identity=path.join(d.gameDir,'config','voxel-studio-pairing.json'),config=path.join(d.gameDir,'config','voxel-capture.json');
    const adopting=!record&&!!status.installedFile,ownedFiles=record?.files||(adopting?[status.installedFile]:[]);
    const files=[target,identity,config,...ownedFiles.map(f=>{if(path.basename(f)!==f||!f.endsWith('.jar'))throw new Error('Invalid installation record.');return path.join(mods,f);})];const before={};for(const file of new Set(files))before[file]=await fingerprint(file);
    if(before[target]&&!ownedFiles.includes(bundle.file))throw new Error('The target file already exists and is not owned by Voxel Studio.');
    if(!record&&!adopting&&(before[identity]||before[config]))throw new Error('Existing companion configuration is not managed by this installation. Back it up outside config before installing.');
    const previousIdentity=await maybe(identity,4096);const regenerateIdentity=!record||!previousIdentity||previousIdentity.instanceId!==id||typeof previousIdentity.key!=='string'||hash(previousIdentity.key)!==record.keyHash;
    if(record&&regenerateIdentity&&action!=='repair')throw new Error('Pairing identity is missing or changed. Use Repair to review a replacement identity.');
    if(!record&&this.records.length>=64)throw new Error('Managed instance limit reached.');
    const previous=await maybe(config,65536),resetConfig=!!before[config]&&!previous;
    if(resetConfig&&action!=='repair'&&!adopting)throw new Error('Use Repair to reset invalid companion settings after backup.');
    const token=randomBytes(16).toString('hex'),plan={token,id,action,label:d.label,gameDir:d.gameDir,minecraftVersion:d.minecraftVersion,modVersion:bundle.modVersion,expiresAt:Date.now()+120000,changes:['Install '+bundle.file,...(adopting?['Adopt existing Voxel Capture '+status.installedVersion+': '+status.installedFile]:[]),regenerateIdentity?'Create new private pairing identity; explicit pairing approval required':'Preserve approved private pairing identity','Enable local visual tracking',...(regenerateIdentity&&previous?.multiplayerConsent?['Disable multiplayer sharing until it is enabled again']:[]),...(resetConfig?['Reset invalid companion settings after preserving the original']:[]),...((ownedFiles.length||before[config]||before[identity])?['Preserve previous companion JARs and configuration in config/voxel-studio-backups']:[])]};
    if(this.plans.size>=16)this.plans.clear();this.plans.set(token,{...plan,before,bundle,source,ownedFiles,regenerateIdentity,record:record?JSON.stringify(record):null,previous});return plan;
  }
  async commit(token){
    if(this.busy)throw new Error('An installation is already in progress.');const p=this.plans.get(token);this.plans.delete(token);if(!p||p.expiresAt<Date.now())throw new Error('Installation plan expired. Review it again.');this.busy=true;
    try{
      const d=this.instances.get(p.id);if(!d||d.gameDir!==p.gameDir)throw new Error('Installation changed. Refresh first.');await safeDirectory(d.gameDir);await safeDirectory(path.join(d.gameDir,'mods'),true);await safeDirectory(path.join(d.gameDir,'config'),true);
      if(await fingerprint(p.source)!==p.bundle.sha256)throw new Error('Bundled JAR changed.');const record=this.records.find(r=>r.id===p.id);if((record?JSON.stringify(record):null)!==p.record)throw new Error('Installation state changed. Review a new plan.');
      for(const [file,digest] of Object.entries(p.before))if(await fingerprint(file)!==digest)throw new Error('An instance file changed after review. No files were replaced.');
      const backup=path.join(d.gameDir,'config','voxel-studio-backups',Date.now()+'-'+randomBytes(4).toString('hex'));await safeDirectory(backup,true);
      const mods=path.join(d.gameDir,'mods'),target=path.join(mods,p.bundle.file),identity=path.join(d.gameDir,'config','voxel-studio-pairing.json'),config=path.join(d.gameDir,'config','voxel-capture.json');
      // Reviewed files are managed or explicitly adopted Voxel Capture files; preserve each original.
      for(const [file,digest] of Object.entries(p.before))if(digest)await fs.copyFile(file,path.join(backup,path.basename(file)),require('node:fs').constants.COPYFILE_EXCL);
      const key=!p.regenerateIdentity&&record?(await json(identity,4096)).key:randomBytes(32).toString('hex');
      const written=new Map(),moved=[];const recordsBefore=structuredClone(this.records);
      try{
      const writeAtomic=async(file,bytes)=>{await safeDirectory(path.dirname(file));if(await fingerprint(file)!==p.before[file])throw new Error('An instance file changed during installation.');const temp=file+'.voxel-'+randomBytes(8).toString('hex');await fs.writeFile(temp,bytes,{flag:'wx',mode:0o600});try{if(p.before[file])await fs.rename(temp,file);else {await fs.link(temp,file);await fs.unlink(temp);}written.set(file,hash(bytes));}catch(e){await fs.unlink(temp).catch(()=>{});throw e;}};
      await writeAtomic(target,await fs.readFile(p.source));
      await writeAtomic(identity,JSON.stringify({format:'voxel-instance-1',instanceId:p.id,origin:this.origin,key}));
      await writeAtomic(config,JSON.stringify({...p.previous,...(!record?{url:this.origin,token:''}:{}),enabled:true,multiplayerConsent:!!record&&!p.regenerateIdentity&&p.previous?.multiplayerConsent===true},null,2));
      for(const f of p.ownedFiles)if(f!==p.bundle.file){const from=path.join(mods,f),to=path.join(backup,'previous-'+f);await fs.rename(from,to);moved.push({from,to});}
      const next={id:p.id,label:p.label,minecraftVersion:p.minecraftVersion,gameDir:p.gameDir,keyHash:hash(key),approved:!p.regenerateIdentity&&(record?.approved||false),enabled:true,files:[p.bundle.file],modVersion:p.modVersion,installedAt:Date.now()};
      if(record)Object.assign(record,next);else {if(this.records.length>=64)throw new Error('Managed instance limit reached.');this.records.push(next);}await this.save();return {ok:true,backup,instance:await this.status(d).catch(()=>null)};
      }catch(error){
        this.records=recordsBefore;
        for(const [file,digest] of [...written].reverse())try{if(await fingerprint(file)!==digest)continue;if(p.before[file]){const temporary=file+'.rollback-'+randomBytes(8).toString('hex');await fs.copyFile(path.join(backup,path.basename(file)),temporary,require('node:fs').constants.COPYFILE_EXCL);await fs.rename(temporary,file);}else await fs.unlink(file);}catch{}
        for(const {from,to} of moved)try{if(await fingerprint(from)===null)await fs.rename(to,from);}catch{}
        throw new Error('Installation did not complete. Preserved backups: '+backup+'\n'+error.message);
      }
    }finally{this.busy=false;}
  }
  async modsFolder(id){const d=this.instances.get(id);if(!d)throw new Error('Refresh installations first.');return safeDirectory(path.join(d.gameDir,'mods'));}
}
module.exports={MinecraftManager,jarMetadata,inspectFolder,versionMetadata,safeDirectory,readModrinth};
