import {parseNametag} from '../shared/nametag.mjs';
import {parseDeckCommand,validDeckId} from '../shared/deck.mjs';
import http from 'node:http';
import https from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { WebSocketServer, WebSocket } from 'ws';
import {MinecraftHub,MINECRAFT_PROTOCOL} from './minecraft.mjs';
export async function createRelay({port=Number(process.env.PORT||4173),host=process.env.VOXEL_LAN==='1'?'0.0.0.0':'127.0.0.1',root=resolve(fileURLToPath(new URL('../dist',import.meta.url))),cert=process.env.VOXEL_TLS_CERT,key=process.env.VOXEL_TLS_KEY,minecraftOptions={}}={}){
  root=resolve(root);
  if(host==='0.0.0.0'&&(!cert||!key))throw new Error('LAN mode requires VOXEL_TLS_CERT and VOXEL_TLS_KEY. Camera access on phones requires trusted HTTPS.');
  const secure=!!(cert&&key),secret=()=>randomBytes(32).toString('hex'),studio=secret(),viewer=secret(),minecraft=secret();
  let pairing,phoneToken,phoneExpiry=0,snapshot,remoteEnabled=false,hub;const controlPending=new Map();const controlSeen=new Map();const clients=new Map(),assets=new Map(),attempts=new Map();let totalAssets=0;
  const local=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
  const auth=req=>{const token=(req.headers.authorization||'').replace(/^Bearer /,'');return eq(token,studio)?'studio':eq(token,viewer)?'overlay':null;};
  const reply=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj));};
  const body=async(req,max=4096)=>{const parts=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>max)throw new Error('Payload too large');parts.push(chunk);}return Buffer.concat(parts);};
  const validHost=req=>{try{const h=new URL('http://'+req.headers.host).hostname;return ['localhost','127.0.0.1','[::1]'].includes(h)|| (secure&&host==='0.0.0.0'&&(Object.values(networkInterfaces()).flat().some(n=>n?.address===h)||h===process.env.VOXEL_PUBLIC_HOST));}catch{return false;}};
  const handler=async(req,res)=>{
    if(!validHost(req))return reply(res,403,{error:'Untrusted Host header.'});
    const url=new URL(req.url,'http://local');
    const origin=req.headers.origin;if(origin){try{const o=new URL(origin);if(o.host!==req.headers.host&&!(local(req)&&['localhost','127.0.0.1'].includes(o.hostname)&&o.port==='5173'))return reply(res,403,{error:'Untrusted origin.'});res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');}catch{return reply(res,403,{error:'Invalid origin.'});}}
    if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS'});return res.end();}
    try{
      if(url.pathname==='/api/health')return reply(res,200,{ok:true,secure});
      if(url.pathname.startsWith('/api/minecraft')){
        if(!local(req))return reply(res,403,{error:'Minecraft desktop access is loopback-only.'});
        if(url.pathname==='/api/minecraft/discovery'&&req.method==='GET')return reply(res,200,{service:'voxel-studio',protocols:[MINECRAFT_PROTOCOL]});
        if(url.pathname==='/api/minecraft/pair'&&req.method==='POST')return reply(res,200,await hub.pair((req.headers.authorization||'').replace(/^Bearer /,''),JSON.parse((await body(req)).toString())));
        if(auth(req)!=='studio')return reply(res,403,{error:'Studio authorization required.'});
        if(url.pathname==='/api/minecraft'&&req.method==='GET')return reply(res,200,hub.status());
        if(url.pathname==='/api/minecraft/approval'&&req.method==='POST'){const input=JSON.parse((await body(req)).toString());return reply(res,200,await hub.decide(input.requestId,input.allow));}
        if(url.pathname==='/api/minecraft/revoke'&&req.method==='POST'){const input=JSON.parse((await body(req)).toString());if(typeof input.instanceId!=='string'||input.instanceId.length>128)return reply(res,400,{error:'Invalid instance.'});await hub.approve(input.instanceId,false);hub.revoke(input.instanceId);return reply(res,200,{ok:true});}
        return reply(res,404,{error:'Minecraft endpoint not found.'});
      }
      if(url.pathname==='/api/session'&&req.method==='GET'){
        if(!local(req))return reply(res,403,{error:'Open the studio on this computer to create a pairing code.'});
        const addresses=secure?Object.values(networkInterfaces()).flat().filter(n=>n?.family==='IPv4'&&!n.internal).map(n=>`https://${n.address}:${server.address().port}/?phone`):[];
        return reply(res,200,{studioToken:studio,viewerToken:viewer,minecraftToken:minecraft,secure,addresses});
      }
      if(url.pathname==='/api/pairing'&&req.method==='POST'){
        if(!local(req)||auth(req)!=='studio')return reply(res,403,{error:'Studio authorization required.'});
        pairing={code:String(randomInt(100000,1000000)),expires:Date.now()+120000};remoteEnabled=true;return reply(res,200,pairing);
      }
      if(url.pathname==='/api/pair'&&req.method==='POST'){
        if(!secure)return reply(res,400,{error:'Phone pairing requires HTTPS.'});
        const address=req.socket.remoteAddress;let rate=attempts.get(address);if(!rate||Date.now()-rate.since>60000){rate={since:Date.now(),count:0};attempts.set(address,rate);}if(++rate.count>5)return reply(res,429,{error:'Too many attempts. Wait one minute.'});
        const input=JSON.parse((await body(req)).toString());if(!pairing||Date.now()>pairing.expires||!eq(input.code,pairing.code))return reply(res,403,{error:'Pairing code expired or incorrect.'});
        pairing=undefined;for(const [socket,client] of clients)if(client.role==='phone')socket.close(4003,'Phone authorization replaced');phoneToken=secret();phoneExpiry=Date.now()+8*3600000;return reply(res,200,{token:phoneToken});
      }
      if(url.pathname==='/api/remote'&&req.method==='DELETE'){
        if(auth(req)!=='studio')return reply(res,403,{error:'Studio authorization required.'});remoteEnabled=false;pairing=undefined;phoneToken=undefined;for(const [ws,c] of clients)if(c.role==='phone')ws.close(4003,'Pairing revoked');return reply(res,200,{ok:true});
      }
      if(url.pathname==='/api/assets'&&req.method==='POST'){
        if(auth(req)!=='studio')return reply(res,403,{error:'Studio authorization required.'});const data=await body(req,25*1024*1024);if(totalAssets+data.length>100*1024*1024)return reply(res,413,{error:'Session asset limit reached (100 MB). Restart the relay to clear assets.'});
        const id=randomBytes(12).toString('hex');assets.set(id,{data,type:req.headers['content-type']||'application/octet-stream'});totalAssets+=data.length;return reply(res,200,{id});
      }
      if(url.pathname.startsWith('/api/assets/')&&req.method==='GET'){
        if(!auth(req))return reply(res,403,{error:'Session authorization required.'});const a=assets.get(url.pathname.split('/').pop());if(!a)return reply(res,404,{error:'Asset missing.'});res.writeHead(200,{'Content-Type':a.type,'Content-Length':a.data.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end(a.data);
      }
      if(url.pathname.startsWith('/api/'))return reply(res,404,{error:'Endpoint not found.'});
      if(req.method!=='GET'&&req.method!=='HEAD')return reply(res,405,{error:'Method not allowed.'});
      let path=resolve(root,'.'+decodeURIComponent(url.pathname));if(path!==root&&!path.startsWith(root+sep))return reply(res,403,{error:'Invalid path.'});
      try{if((await stat(path)).isDirectory())path=resolve(path,'index.html');}catch{path=resolve(root,'index.html');}
      const data=await readFile(path);const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.wasm':'application/wasm','.task':'application/octet-stream','.ico':'image/x-icon'};
      res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Permissions-Policy':'camera=(self), microphone=(self)','Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self' ws://localhost:* ws://127.0.0.1:* wss:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"});res.end(req.method==='HEAD'?undefined:data);
    }catch(error){reply(res,error.status||400,{error:error.code==='ENOENT'?'Build the client first: npm run build.':String(error.message||error)});}
  };
  const server=secure?https.createServer({cert:await readFile(cert),key:await readFile(key)},handler):http.createServer(handler);
  const wss=new WebSocketServer({noServer:true,maxPayload:2*1024*1024,perMessageDeflate:false});
  server.on('upgrade',(req,socket,head)=>{if(!validHost(req)||req.url!=='/relay'){socket.destroy();return;}const o=req.headers.origin;try{const u=new URL(o);if(u.host!==req.headers.host&&!(local(req)&&['127.0.0.1','localhost'].includes(u.hostname)&&u.port==='5173')){socket.destroy();return;}}catch{socket.destroy();return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));});
  const send=(ws,data)=>{const c=clients.get(ws);if(data.type==='state'&&c?.role==='minecraft'&&c.protocol===3)data={type:'minecraft-settings',settings:data.minecraft||{}};if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<1024*1024)ws.send(JSON.stringify(data));};
  const broadcast=(message,roles)=>{for(const [ws,c] of clients)if(roles.includes(c.role))send(ws,message);};
  hub=new MinecraftHub({...minecraftOptions,onChange:()=>broadcast({type:'minecraft-status',...hub.status()},['studio']),onRevoke:instanceId=>{for(const [ws,c] of clients)if(c.instanceId===instanceId)ws.close(4003,'Minecraft session expired or revoked');}});
  const validPose=p=>p&&typeof p.valid==='boolean'&&Number.isFinite(p.time)&&Number.isFinite(p.confidence)&&p.confidence>=0&&p.confidence<=1&&Array.isArray(p.position)&&p.position.length===3&&p.position.every(n=>Number.isFinite(n)&&Math.abs(n)<100)&&p.rotation&&!Array.isArray(p.rotation)&&Object.keys(p.rotation).length<=24&&Object.values(p.rotation).every(q=>Array.isArray(q)&&q.length===4&&q.every(n=>Number.isFinite(n)&&Math.abs(n)<=1.01)&&Math.hypot(...q)>.01)&&(!p.jointConfidence||Object.keys(p.jointConfidence).length<=24&&Object.values(p.jointConfidence).every(n=>Number.isFinite(n)&&n>=0&&n<=1))&&p.face&&!Array.isArray(p.face)&&Object.keys(p.face).length<=96&&Object.values(p.face).every(n=>Number.isFinite(n)&&n>=-2&&n<=2)&&p.gestures&&[p.gestures.left,p.gestures.right].every(g=>typeof g==='string'&&g.length<32);
  wss.on('connection',(ws,req)=>{
    const timeout=setTimeout(()=>ws.close(4001,'Authentication timeout'),5000);let lastPose=0,lastState=0,lastPing=0,lastNametag=0;const controls=[];
    ws.on('message',raw=>{
      if(ws.readyState!==WebSocket.OPEN)return;
      let m;try{m=JSON.parse(raw.toString());}catch{return ws.close(4002,'Invalid JSON');}
      if(!clients.has(ws)){
        if(m.type!=='auth')return ws.close(4001,'Authenticate first');const paired=local(req)?hub.authenticate(m.token,m.protocols):null;const role=eq(m.token,studio)&&local(req)?'studio':paired||eq(m.token,minecraft)&&local(req)?'minecraft':eq(m.token,viewer)?'overlay':remoteEnabled&&Date.now()<phoneExpiry&&eq(m.token,phoneToken)?'phone':null;
        if(!role)return ws.close(4003,'Invalid session');if(role==='phone'&&[...clients].some(([socket,c])=>c.role==='phone'&&socket.readyState===WebSocket.OPEN))return ws.close(4003,'A phone is already connected');
        if(paired)try{hub.connected(paired);}catch{return ws.close(4003,'Minecraft instance already connected');}
        clearTimeout(timeout);clients.set(ws,{role,alive:true,protocol:paired?3:2,instanceId:paired?.instanceId});send(ws,{type:'ready',role,protocol:paired?3:2});if(snapshot&&role!=='phone')send(ws,{type:'state',...snapshot});if(role==='studio')send(ws,{type:'minecraft-status',...hub.status()});broadcast({type:'clients',overlay:[...clients.values()].filter(c=>c.role==='overlay').length,minecraft:[...clients.values()].filter(c=>c.role==='minecraft').length,phone:[...clients.values()].some(c=>c.role==='phone')},['studio']);return;
      }
      const role=clients.get(ws).role;
      if(role==='phone'&&(!remoteEnabled||Date.now()>=phoneExpiry))return ws.close(4003,'Phone authorization expired');
      if(m.type==='deck-command'){
        if(role!=='phone')return;
        const command=parseDeckCommand(m.command);if(!command||!validDeckId(m.id))return;
        const now=Date.now();while(controls.length&&now-controls[0]>=1000)controls.shift();
        const reply=(ok,message)=>send(ws,{type:'deck-result',id:m.id,ok,message});
        if(controls.length>=8)return reply(false,'Too many commands. Wait a moment.');controls.push(now);
        if(controlSeen.has(m.id))return reply(false,'This command was already received.');
        controlSeen.set(m.id,now);if(controlSeen.size>256)controlSeen.delete(controlSeen.keys().next().value);
        const studio=[...clients].find(([socket,client])=>client.role==='studio'&&socket.readyState===WebSocket.OPEN)?.[0];
        if(!studio)return reply(false,'Open Voxel Studio on the computer first.');
        if(controlPending.size>=32)return reply(false,'Studio is busy. Try again shortly.');
        const timer=setTimeout(()=>{if(controlPending.delete(m.id))reply(false,'Studio did not respond. The command will not be replayed.');},8000);timer.unref();
        controlPending.set(m.id,{phone:ws,studio,timer});send(studio,{type:'deck-command',id:m.id,command});return;
      }
      if(m.type==='deck-result'&&role==='studio'&&validDeckId(m.id)){
        const pending=controlPending.get(m.id);if(!pending||pending.studio!==ws)return;
        clearTimeout(pending.timer);controlPending.delete(m.id);send(pending.phone,{type:'deck-result',id:m.id,ok:m.ok===true,message:typeof m.message==='string'?m.message.slice(0,160):'Command finished'});return;
      }
      if(m.type==='ping'&&['studio','phone','overlay'].includes(role)&&Number.isSafeInteger(m.id)&&m.id>=0&&Date.now()-lastPing>=1000){lastPing=Date.now();send(ws,{type:'pong',id:m.id});return;}
      const instanceId=clients.get(ws).instanceId;
      if(role==='minecraft'&&instanceId){try{
        if(m.type==='minecraft-frame'){
          hub.limit('frame:'+instanceId,6);if(typeof m.png!=='string'||m.png.length>524288||!/^[A-Za-z0-9+/]+={0,2}$/.test(m.png)||typeof m.transparent!=='boolean')return;
          const bytes=Buffer.from(m.png,'base64');if(bytes.length<33||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.toString('ascii',12,16)!=='IHDR'||bytes.readUInt32BE(16)<1||bytes.readUInt32BE(16)>640||bytes.readUInt32BE(20)<1||bytes.readUInt32BE(20)>640)return;
          broadcast({type:'minecraft-frame',instanceId,at:Date.now(),png:m.png,transparent:m.transparent},['studio','overlay']);
        }
        if(m.type==='minecraft-preferences'&&m.settings&&typeof m.settings==='object'&&!Array.isArray(m.settings)&&JSON.stringify(m.settings).length<=32768){hub.limit('preferences:'+instanceId,10);broadcast({type:'minecraft-preferences',instanceId,settings:m.settings},['studio']);}
        if(m.type==='minecraft-ping'&&Number.isSafeInteger(m.id)&&m.id>=0){hub.limit('ping:'+instanceId,5);send(ws,{type:'minecraft-pong',id:m.id});}
        if(m.type==='minecraft-telemetry')hub.telemetry(instanceId,m);
        if(m.type==='minecraft-event'){const event=hub.event(instanceId,m);if(event)broadcast({type:'minecraft-event',...event},['studio']);}
        if(m.type==='minecraft-action'&&['recenter','emergency-disable'].includes(m.action)){hub.limit('action:'+instanceId,2);broadcast({type:'minecraft-action',instanceId,action:m.action},['studio']);}
      }catch{ws.close(4008,'Minecraft rate limit exceeded');}}
      if(m.type==='nametag'&&role==='studio'&&Date.now()-lastNametag>=30){const frame=parseNametag(m.frame);if(frame){lastNametag=Date.now();broadcast({type:'nametag',frame},['overlay']);}return;}
      if(m.type==='pose'&&['studio','phone'].includes(role)&&Date.now()-lastPose>12&&validPose(m.pose)){
        lastPose=Date.now();const packet={type:'pose',version:2,pose:m.pose,mic:role==='studio'&&Number.isFinite(m.mic)?Math.max(0,Math.min(1,m.mic)):0,source:role};broadcast(packet,role==='phone'?['studio']:['overlay','minecraft']);
      }
      if(m.type==='state'&&role==='studio'&&Date.now()-lastState>80&&m.settings&&typeof m.settings==='object'){
        lastState=Date.now();snapshot={settings:m.settings,expression:m.expression,animation:m.animation,animationId:Number(m.animationId)||0,assets:m.assets||{},reaction:m.reaction&&['None','Pulse','Confetti','Vignette'].includes(m.reaction.effect)&&Number.isFinite(m.reaction.until)&&Number.isFinite(m.reaction.intensity)?{effect:m.reaction.effect,until:Math.min(Date.now()+30000,m.reaction.until),intensity:Math.max(0,Math.min(2,m.reaction.intensity))}:undefined,minecraft:m.minecraft&&typeof m.minecraft==='object'&&JSON.stringify(m.minecraft).length<32768?m.minecraft:{}};broadcast({type:'state',...snapshot},['overlay','minecraft']);
      }
    });
    ws.on('pong',()=>{const c=clients.get(ws);if(c)c.alive=true;});
    ws.on('close',()=>{clearTimeout(timeout);for(const [id,p] of controlPending)if(p.phone===ws||p.studio===ws){clearTimeout(p.timer);controlPending.delete(id);if(p.phone!==ws)send(p.phone,{type:'deck-result',id,ok:false,message:'Studio disconnected. Command will not be replayed.'});}const instanceId=clients.get(ws)?.instanceId;clients.delete(ws);if(instanceId)hub.disconnected(instanceId);broadcast({type:'clients',overlay:[...clients.values()].filter(c=>c.role==='overlay').length,minecraft:[...clients.values()].filter(c=>c.role==='minecraft').length,phone:[...clients.values()].some(c=>c.role==='phone')},['studio']);});
    ws.on('error',()=>{});
  });
  const heartbeat=setInterval(()=>{hub.prune();for(const [ws,c] of clients){if(!c.alive){ws.terminate();continue;}c.alive=false;ws.ping();}},15000);heartbeat.unref();
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,host,ok);});
  return {server,port:server.address().port,viewerToken:viewer,minecraftHub:hub,close:async()=>{clearInterval(heartbeat);for(const p of controlPending.values())clearTimeout(p.timer);controlPending.clear();hub.close();for(const ws of wss.clients)ws.terminate();await new Promise(r=>wss.close(r));await new Promise(r=>server.close(r));}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  createRelay().then(r=>console.log(`Voxel relay and studio: ${process.env.VOXEL_TLS_CERT?'https':'http'}://localhost:${r.port}`)).catch(e=>{console.error(e.message);process.exit(1);});
}
