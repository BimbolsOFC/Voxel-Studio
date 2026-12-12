import {useEffect,useRef} from 'react';
import {Relay} from './engine/relay';
import {NametagMotion,usernameSchema,type NametagPacket} from './engine/nametag';
import NametagCanvas from './components/NametagCanvas';
export default function NametagOutput(){const motion=useRef(new NametagMotion()),state=useRef<NametagPacket>({...usernameSchema.parse({}),anchor:null});useEffect(()=>{document.documentElement.classList.add('overlay-mode');const token=new URLSearchParams(location.hash.slice(1)).get('token')||'',r=new Relay(location.origin,token);r.onNametag=packet=>{state.current=packet;motion.current.accept(packet.anchor,performance.now());};r.onStatus=status=>{if(status!=='Connected')motion.current.clear();};r.connect();return()=>{r.close();motion.current.clear();document.documentElement.classList.remove('overlay-mode');};},[]);return <div className="nametag-output"><NametagCanvas motion={motion.current} packet={()=>state.current}/></div>;}
