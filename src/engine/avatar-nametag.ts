import {Sprite,SpriteMaterial,CanvasTexture,NearestFilter,SRGBColorSpace,type Object3D} from 'three';
import type {Settings} from '../state';
import {nameplateBitmap} from './pixel-font';
/** Camera-facing, world-space pixel nametag for the built-in Minecraft rig. */
export class AvatarNametag {
 readonly sprite=new Sprite(new SpriteMaterial({transparent:true,depthWrite:false}));private key='';private height=2;
 constructor(){this.sprite.name='Voxel Studio avatar nametag';this.sprite.center.set(.5,0);this.sprite.visible=false;}
 configure(s:Settings){this.sprite.visible=s.avatarNametag&&!s.customModel&&!!s.name.trim();this.height=s.avatarNametagHeight;if(!this.sprite.visible)return;const key=s.name;if(this.key!==key||!this.sprite.material.map){const texture=new CanvasTexture(nameplateBitmap(s.name));texture.magFilter=texture.minFilter=NearestFilter;texture.generateMipmaps=false;texture.colorSpace=SRGBColorSpace;this.sprite.material.map?.dispose();this.sprite.material.map=texture;this.sprite.material.needsUpdate=true;this.key=key;}const image=this.sprite.material.map!.image as HTMLCanvasElement;this.sprite.scale.set(s.avatarNametagSize*image.width/image.height,s.avatarNametagSize,1);this.sprite.material.opacity=s.avatarNametagOpacity;}
 update(head?:Object3D){if(!this.sprite.visible)return;if(!head){this.sprite.visible=false;return;}head.updateWorldMatrix(true,false);head.localToWorld(this.sprite.position.set(0,8,0));this.sprite.position.y+=this.height;}
 dispose(){this.sprite.material.map?.dispose();this.sprite.material.dispose();this.sprite.removeFromParent();}
}


