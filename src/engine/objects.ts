import * as T from 'three';
import {disposeTree} from './avatar';
import type {Settings} from '../state';
export type SceneObject=Settings['objects'][number];
export function newSceneObject(type:SceneObject['type'],id=crypto.randomUUID()):SceneObject{return {id,type,name:type,visible:true,x:12,y:3,z:-4,rotationX:0,rotationY:0,rotationZ:0,scale:1};}
export function moveSceneObject(objects:SceneObject[],id:string,delta:-1|1){const next=[...objects],i=next.findIndex(o=>o.id===id),j=i+delta;if(i<0||j<0||j>=next.length)return objects;[next[i],next[j]]=[next[j],next[i]];return next;}
export function duplicateSceneObject(objects:SceneObject[],id:string,newId=crypto.randomUUID()){if(objects.length>=12)return objects;const index=objects.findIndex(o=>o.id===id);if(index<0)return objects;const original=objects[index];return [...objects.slice(0,index+1),{...original,id:newId,name:(original.name||original.type).slice(0,43)+' copy',x:Math.min(40,original.x+2)},...objects.slice(index+1)];}
// Reuse geometry/materials for transform, rename, visibility and order edits.
export class SceneObjects {
 readonly root=new T.Group();
 private entries=new Map<string,{type:SceneObject['type'];group:T.Group}>();
 sync(objects:SceneObject[]){
  const ids=new Set(objects.map(o=>o.id));
  for(const [id,entry] of this.entries)if(!ids.has(id)){this.root.remove(entry.group);disposeTree(entry.group);this.entries.delete(id);}
  for(const object of objects){
   let entry=this.entries.get(object.id);
   if(entry&&entry.type!==object.type){this.root.remove(entry.group);disposeTree(entry.group);this.entries.delete(object.id);entry=undefined;}
   if(!entry){const group=new T.Group(),geometry=object.type==='Crystal'?new T.OctahedronGeometry(3):new T.BoxGeometry(5,object.type==='Lantern'?6:5,5),material=new T.MeshStandardMaterial({color:object.type==='Crystal'?'#bcacd7':object.type==='Lantern'?'#e4bb75':'#7c9855',emissive:object.type==='Lantern'?'#8c5f22':'#000000',emissiveIntensity:1,roughness:.7}),mesh=new T.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);group.userData.voxelObjectId=object.id;entry={type:object.type,group};this.entries.set(object.id,entry);this.root.add(group);}
   entry.group.name=object.name||object.type;entry.group.visible=object.visible!==false;entry.group.position.set(object.x,object.y,object.z);entry.group.rotation.set((object.rotationX||0)*Math.PI/180,(object.rotationY||0)*Math.PI/180,(object.rotationZ||0)*Math.PI/180);entry.group.scale.setScalar(object.scale);
  }
  // Hierarchy ordering is organizational; 3D depth still controls visibility.
  this.root.children.sort((a,b)=>objects.findIndex(o=>o.id===a.userData.voxelObjectId)-objects.findIndex(o=>o.id===b.userData.voxelObjectId));
  this.root.updateMatrixWorld(true);
 }
 get(id:string){return this.entries.get(id)?.group;}
 pick(raycaster:T.Raycaster){const hits=raycaster.intersectObjects(this.root.children.filter(o=>o.visible),true);for(const hit of hits){let node:T.Object3D|null=hit.object;while(node&&node!==this.root){if(typeof node.userData.voxelObjectId==='string')return node.userData.voxelObjectId;node=node.parent;}}return '';}
 dispose(){disposeTree(this.root);this.root.clear();this.entries.clear();}
}
