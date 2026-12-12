import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {createRelay} from '../server/index.mjs';
let clock=1000;
const bootstrap='a'.repeat(64),instance={id:'fixture-instance',label:'Disposable Fabric fixture',minecraftVersion:'26.3',approved:false,enabled:true};
const relay=await createRelay({port:0,minecraftOptions:{now:()=>clock,authorize:async key=>key===bootstrap?instance:null,approve:async(id,allow)=>{assert.equal(id,instance.id);instance.approved=allow;}}});
const base='http://127.0.0.1:'+relay.port;
const sockets=[];after(async()=>{for(const socket of sockets)socket.terminate();await relay.close();});
const request=async(path,key,body)=>{const response=await fetch(base+path,{method:body?'POST':'GET',headers:key?{Authorization:'Bearer '+key,'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});return {status:response.status,data:await response.json()};};
const message=(socket,type)=>new Promise(resolve=>{const listener=raw=>{const data=JSON.parse(raw);if(data.type===type){socket.off('message',listener);resolve(data);}};socket.on('message',listener);});
async function connect(token,protocols){const socket=new WebSocket(base.replace('http','ws')+'/relay',{origin:base});sockets.push(socket);await once(socket,'open');const ready=message(socket,'ready');socket.send(JSON.stringify({type:'auth',token,...(protocols?{protocols}:{})}));await ready;return socket;}
test('real HTTP pairing and negotiated socket deliver corrected pose once',async()=>{
  const {data:session}=await request('/api/session');
  assert.deepEqual((await request('/api/minecraft/discovery')).data,{service:'voxel-studio',protocols:[3]});
  assert.equal((await request('/api/minecraft')).status,403);
  const input={protocols:[3],modVersion:'1.3.0',minecraftVersion:'26.3'};
  assert.equal((await request('/api/minecraft/pair',undefined,input)).status,403);
  const pending=await request('/api/minecraft/pair',bootstrap,input);assert.equal(pending.data.status,'pending');
  assert.equal((await request('/api/minecraft/approval',session.viewerToken,{requestId:pending.data.requestId,allow:true})).status,403);
  assert.equal((await request('/api/minecraft/approval',session.studioToken,{requestId:pending.data.requestId,allow:true})).status,200);
  const paired=await request('/api/minecraft/pair',bootstrap,input);assert.equal(paired.data.status,'approved');
  const studio=await connect(session.studioToken),client=await connect(paired.data.token,[3]);
  const latencyReply=message(studio,'pong');studio.send(JSON.stringify({type:'ping',id:42}));assert.equal((await latencyReply).id,42);
  const settings=message(client,'minecraft-settings');studio.send(JSON.stringify({type:'state',settings:{skin:'private-scene-data'},minecraft:{enabled:true,headTracking:true}}));assert.deepEqual((await settings).settings,{enabled:true,headTracking:true});
  const observed=message(client,'pose');const pose={time:1,valid:true,confidence:1,rotation:{neck:[0,0,0,1],head:[0,0,0,1]},position:[0,0,0],face:{voxelEyeYLeft:-.2},gestures:{left:'None',right:'None'}};
  studio.send(JSON.stringify({type:'pose',pose,mic:.2}));assert.deepEqual((await observed).pose,pose);
  const pong=message(client,'minecraft-pong');client.send(JSON.stringify({type:'minecraft-ping',id:10}));assert.equal((await pong).id,10);
  const event=message(studio,'minecraft-event');client.send(JSON.stringify({type:'minecraft-event',event:'damage',instanceId:'forged'}));assert.equal((await event).instanceId,instance.id);
  const preferences=message(studio,'minecraft-preferences');client.send(JSON.stringify({type:'minecraft-preferences',instanceId:'forged',settings:{headTracking:false}}));assert.deepEqual((await preferences).settings,{headTracking:false});
  const frame=message(studio,'minecraft-frame');const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==';client.send(JSON.stringify({type:'minecraft-frame',png,transparent:true,instanceId:'forged'}));const image=await frame;assert.equal(image.instanceId,instance.id);assert.equal(image.png,png);assert.equal(image.transparent,true);
  const status=await request('/api/minecraft',session.studioToken);assert.equal(status.data.connections[0].protocol,3);assert.ok(!JSON.stringify(status.data).includes(paired.data.token));
  const closed=once(client,'close');await request('/api/minecraft/revoke',session.studioToken,{instanceId:instance.id});assert.equal((await closed)[0],4003);
  studio.terminate();
});
test('same-length Unicode authentication cannot crash the local relay',async()=>{
  const socket=new WebSocket(base.replace('http','ws')+'/relay',{origin:base});sockets.push(socket);await once(socket,'open');const closed=once(socket,'close');socket.send(JSON.stringify({type:'auth',token:'é'.repeat(64)}));assert.equal((await closed)[0],4003);assert.equal((await request('/api/health')).status,200);
});
