import {AvatarNametag} from './avatar-nametag';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Avatar, disposeTree } from './avatar';
import type { LiveState } from './avatar';
import type { Settings } from '../state';
import {SceneObjects} from './objects';
export class StudioScene {
  readonly renderer:T.WebGLRenderer;readonly scene=new T.Scene();readonly camera=new T.PerspectiveCamera(35,1,.1,1000);readonly controls:OrbitControls;
  private avatar?:Avatar;private ambient=new T.AmbientLight('#e7eee4',2);private key=new T.DirectionalLight('#fff0df',3);private rim=new T.DirectionalLight('#b4c9ff',2);private ground:T.Mesh;private prop=new T.Group();private second?:T.Group;
  private axes=new T.AxesHelper(8);private rigLines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#b7a3df',depthTest:false,transparent:true,opacity:.8}));
  private nametag=new AvatarNametag();
  private decorations=new SceneObjects();private selection?:T.BoxHelper;private pointerStart?:[number,number];
  onSelectObject:(id:string)=>void=()=>{};
  private pointerDown=(event:PointerEvent)=>{if(event.button===0)this.pointerStart=[event.clientX,event.clientY];};
  private pointerUp=(event:PointerEvent)=>{const start=this.pointerStart;this.pointerStart=undefined;if(this.overlay||event.button!==0||!start||Math.hypot(event.clientX-start[0],event.clientY-start[1])>5)return;const rect=this.renderer.domElement.getBoundingClientRect();if(!rect.width||!rect.height)return;const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),this.camera);this.onSelectObject(this.decorations.pick(ray));};
  private resize:ResizeObserver;private previous=0;private epoch=0;private count=0;private disposed=false;private settings:Settings;private generation=0;private lastCamera='';private lastProp='';
  onStats:(fps:number,triangles:number)=>void=()=>{};onFace:(expression:string,mouth:string)=>void=()=>{};onError:(message:string)=>void=()=>{};
  constructor(private host:HTMLElement,s:Settings,private getLive:()=>LiveState,private overlay=false){
    this.settings=s;this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,s.pixelRatio));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.setClearColor(0,0);host.append(this.renderer.domElement);
    this.camera.position.set(25,20,75);this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.target.set(0,16,0);this.controls.enableDamping=true;this.controls.enablePan=true;this.controls.minDistance=18;this.controls.maxDistance=160;this.controls.maxPolarAngle=Math.PI*.85;this.controls.enabled=!overlay;
    this.key.position.set(-24,55,35);this.key.castShadow=true;this.key.shadow.mapSize.set(1024,1024);this.key.shadow.camera.left=-35;this.key.shadow.camera.right=35;this.key.shadow.camera.top=45;this.key.shadow.camera.bottom=-25;this.key.shadow.normalBias=.08;this.rim.position.set(30,25,-20);this.scene.add(this.ambient,this.key,this.rim);
    this.ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.35}));this.ground.rotation.x=-Math.PI/2;this.ground.position.y=-.12;this.ground.receiveShadow=true;this.scene.add(this.nametag.sprite,this.ground,this.prop,this.decorations.root,this.axes,this.rigLines);if(!overlay){this.renderer.domElement.addEventListener('pointerdown',this.pointerDown);this.renderer.domElement.addEventListener('pointerup',this.pointerUp);}this.axes.visible=this.rigLines.visible=false;
    this.resize=new ResizeObserver(()=>this.resizeView());this.resize.observe(host);this.resizeView();this.configure(s);this.renderer.setAnimationLoop(this.frame);
  }
  private resizeView(){const w=this.host.clientWidth,h=this.host.clientHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/Math.max(h,1);this.camera.updateProjectionMatrix();}
  async rebuild(s:Settings){const generation=++this.generation;const avatar=await Avatar.create(s);if(this.disposed||generation!==this.generation){avatar.dispose();return;}if(this.avatar){this.scene.remove(this.avatar.root);this.avatar.dispose();}this.avatar=avatar;this.scene.add(avatar.root);this.lastProp='';this.configure(s);}
  async loadModel(blob:Blob){if(!this.avatar)throw new Error('Avatar is still loading. Try again in a moment.');const result=await this.avatar.loadModel(blob);this.lastProp='';this.configure(this.settings);return result;}
  async loadAnimation(blob:Blob){if(!this.avatar)throw new Error('Avatar is still loading. Try again in a moment.');return this.avatar.loadAnimation(blob);}
  jointDiagnostics(){return Object.entries(this.avatar?.rig??{}).map(([name,node])=>{const e=new T.Euler().setFromQuaternion(node.quaternion,'XYZ');return {name:name as import('../state').Bone,angles:[e.x,e.y,e.z].map(v=>v*180/Math.PI),quaternion:node.quaternion.toArray()};});}
  configure(s:Settings){this.settings=s;this.nametag.configure(s);this.avatar?.configure(s);this.avatar?.mapBones();this.ambient.intensity=s.ambient;this.key.intensity=s.light;(this.ground.material as T.ShadowMaterial).opacity=s.shadow;this.ground.visible=s.shadow>0;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,s.pixelRatio));
    const hash=[s.camera,s.zoom,s.yaw,s.fov,...s.customCamera].join();if(hash!==this.lastCamera){this.lastCamera=hash;const preset={head:[27,29],upper:[23,44],half:[20,55],full:[16,77],custom:[16,77]}[s.camera];const yaw=s.yaw*Math.PI/180;this.controls.target.set(0,preset[0],0);const distance=preset[1]/s.zoom;this.camera.position.set(Math.sin(yaw)*distance,preset[0]+distance*.08,Math.cos(yaw)*distance);if(s.camera==='custom'){this.controls.target.fromArray(s.customCamera,3);this.camera.position.fromArray(s.customCamera);this.camera.position.sub(this.controls.target).divideScalar(s.zoom).add(this.controls.target);}this.camera.fov=s.fov;this.camera.updateProjectionMatrix();this.controls.update();}
    this.decorations.sync(s.objects);
    const selected=!this.overlay&&this.decorations.get(s.selectedSceneObject);
    if(selected&&selected.visible){if(!this.selection){this.selection=new T.BoxHelper(selected,'#b1ee8b');this.selection.material.depthTest=false;this.scene.add(this.selection);}this.selection.setFromObject(selected);this.selection.visible=true;}else if(this.selection)this.selection.visible=false;
    const propHash=JSON.stringify([s.prop,s.secondary]);if(propHash!==this.lastProp){this.lastProp=propHash;disposeTree(this.prop);this.prop.clear();
      if(s.prop==='Grass block'){const m=new T.Mesh(new T.BoxGeometry(5,5,5),[0,1,2,3,4,5].map(i=>new T.MeshStandardMaterial({color:i===2?'#759354':i===3?'#5c4535':'#68744b',roughness:1})));m.position.set(-12,2.5,-4);m.castShadow=true;this.prop.add(m);const grass=new T.Mesh(new T.BoxGeometry(5.04,.7,5.04),new T.MeshStandardMaterial({color:'#8aaf68'}));grass.position.set(-12,4.7,-4);this.prop.add(grass);}
      if(s.prop==='Crystal'){const m=new T.Mesh(new T.OctahedronGeometry(3,0),new T.MeshStandardMaterial({color:'#bdabe8',emissive:'#5e4678',emissiveIntensity:.4,roughness:.2}));m.position.set(12,6,0);this.prop.add(m);}
      if(s.prop==='Lantern'){const m=new T.Mesh(new T.BoxGeometry(3,4,3),new T.MeshStandardMaterial({color:'#e4bb75',emissive:'#db9b44',emissiveIntensity:1}));m.position.set(-12,5,0);this.prop.add(m);const l=new T.PointLight('#ffd18c',40,25);l.position.copy(m.position);this.prop.add(l);}
      if(this.second){this.scene.remove(this.second);this.second=undefined;}if(s.secondary&&this.avatar){this.second=this.avatar.root.clone(true);this.second.position.set(15,0,-8);this.second.scale.setScalar(.8);this.scene.add(this.second);}
    }
  }
  private frame=(now:number)=>{
    if(this.disposed)return;const s=this.settings;if(now-this.previous<1000/s.renderFps-1)return;const dt=Math.min((now-this.previous)/1000,.1);this.previous=now;const live=this.getLive();live.now=now;live.clock=Date.now();
    const face=this.avatar?.update(dt,live);this.axes.visible=!this.overlay&&s.axes;this.rigLines.visible=!this.overlay&&s.debug;
    if(this.rigLines.visible&&this.avatar){this.avatar.root.updateMatrixWorld(true);const points:number[]=[];const nodes=this.avatar.rig;for(const node of Object.values(nodes)){if(!node?.parent)continue;const a=node.getWorldPosition(new T.Vector3()),b=node.parent.getWorldPosition(new T.Vector3());points.push(...a.toArray(),...b.toArray());}const attribute=this.rigLines.geometry.getAttribute('position');if(attribute?.count===points.length/3){(attribute as T.BufferAttribute).array.set(points);attribute.needsUpdate=true;}else this.rigLines.geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));}
    this.nametag.update(this.avatar?.rig.head);this.controls.update();this.renderer.render(this.scene,this.camera);this.count++;
    if(now-this.epoch>500){this.onStats(this.count*1000/(now-this.epoch),this.renderer.info.render.triangles);if(face)this.onFace(face.expression,face.mouth);this.count=0;this.epoch=now;}
  };
  capture(){this.renderer.render(this.scene,this.camera);return new Promise<Blob>((resolve,reject)=>this.renderer.domElement.toBlob(b=>b?resolve(b):reject(new Error('Could not capture preview.')),'image/png'));}
  dispose(){this.disposed=true;this.generation++;this.resize.disconnect();this.renderer.setAnimationLoop(null);this.controls.dispose();this.renderer.domElement.removeEventListener('pointerdown',this.pointerDown);this.renderer.domElement.removeEventListener('pointerup',this.pointerUp);this.decorations.dispose();this.nametag.dispose();if(this.selection){this.scene.remove(this.selection);this.selection.geometry.dispose();this.selection.material.dispose();}if(this.second)this.scene.remove(this.second);this.avatar?.dispose();disposeTree(this.prop);this.ground.geometry.dispose();(this.ground.material as T.Material).dispose();this.renderer.dispose();this.renderer.domElement.remove();}
}
