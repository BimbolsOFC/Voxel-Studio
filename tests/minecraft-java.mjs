import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {createRelay} from '../server/index.mjs';

const target=process.argv[2]||'26.3';if(!['26.2','26.3'].includes(target))throw new Error('Choose a supported modern test target.');
const root=path.resolve(import.meta.dirname,'..');
const directory=await fs.mkdtemp(path.join(os.tmpdir(),'voxel-java-pairing-'));
const key='d'.repeat(64),instance={id:'disposable-instance-1234',label:'Java integration fixture',minecraftVersion:target,approved:false,enabled:true};
let offset=0,child,studio,timer,approvalTimer,completed=false,stderr='';const stages=[];
const relay=await createRelay({port:0,minecraftOptions:{now:()=>Date.now()+offset,authorize:async token=>token===key?instance:null,approve:async(id,allow)=>{assert.equal(id,instance.id);instance.approved=allow;instance.enabled=allow;}}});
try{
  const origin='http://127.0.0.1:'+relay.port;
  await fs.writeFile(path.join(directory,'voxel-studio-pairing.json'),JSON.stringify({format:'voxel-instance-1',instanceId:instance.id,origin,key}),{mode:0o600});
  const session=await (await fetch(origin+'/api/session')).json();
  studio=new WebSocket(origin.replace('http','ws')+'/relay',{origin});await once(studio,'open');const ready=once(studio,'message');studio.send(JSON.stringify({type:'auth',token:session.studioToken}));await ready;
  const classpath=(await fs.readFile(path.join(root,'minecraft-companion/'+target+'/build/smoke-classpath.txt'),'utf8')).replaceAll('\\','/');
  const args=path.join(directory,'arguments.txt');await fs.writeFile(args,['-cp','"'+classpath+'"','studio.voxel.capture.PairingSmoke','"'+directory.replaceAll('\\','/')+'"'].join('\n'));
  const java=process.env.VOXEL_JAVA||path.resolve(root,'../../work/tools/jdk-25.0.5.1+2/bin/java.exe');
  child=spawn(java,['@'+args],{cwd:root,windowsHide:true,stdio:['ignore','pipe','pipe']});
  child.stderr.on('data',data=>{stderr+=data.toString();});
  let output='';child.stdout.on('data',data=>{output+=data;let end;while((end=output.indexOf('\n'))>=0){const line=output.slice(0,end).trim();output=output.slice(end+1);try{const result=JSON.parse(line);stages.push(result);if(result.stage==='pose'){offset+=3600001;relay.minecraftHub.prune();}}catch{}}});
  approvalTimer=setInterval(async()=>{for(const pending of relay.minecraftHub.status().pending){await fetch(origin+'/api/minecraft/approval',{method:'POST',headers:{Authorization:'Bearer '+session.studioToken,'Content-Type':'application/json'},body:JSON.stringify({requestId:pending.id,allow:true})});}},100);
  const pose={time:1,valid:true,confidence:1,rotation:{head:[0,0,0,1],neck:[0,0,0,1]},position:[0,0,0],face:{voxelEyeYLeft:-.3},gestures:{left:'None',right:'None'}};
  timer=setInterval(()=>{pose.time++;studio.send(JSON.stringify({type:'pose',pose,mic:0}));},40);
  const deadline=setTimeout(()=>child.kill(),25000);
  const [code]=await once(child,'exit');clearTimeout(deadline);
  assert.equal(code,0,stderr);assert.deepEqual(stages.map(s=>s.stage),['connected','pose','reconnected']);
  assert.ok(Number.isFinite(stages[1].latencyMs)&&stages[1].latencyMs>=0);
  completed=true;console.log(JSON.stringify({result:'PASS',minecraftVersion:target,stages,transport:'actual Java HTTP/WebSocket client and Node relay',physicalMinecraftGameplay:false}));
}finally{
  clearInterval(timer);clearInterval(approvalTimer);studio?.terminate();if(!completed)child?.kill();await relay.close();await fs.rm(directory,{recursive:true,force:true});
}
