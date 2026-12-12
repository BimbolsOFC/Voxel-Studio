// Strict, small metadata-only channel. Camera frames never enter this protocol.
export function parseNametag(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['username','height','size','opacity','backgroundOpacity','mirror','smoothing','anchor'].includes(k)))return null;
 const range=(key,min,max)=>typeof value[key]==='number'&&Number.isFinite(value[key])&&value[key]>=min&&value[key]<=max;
 if(typeof value.username!=='string'||!/^[A-Za-z0-9_ -]{1,32}$/.test(value.username)||!value.username.trim()||!range('height',0,2)||!range('size',16,96)||!range('opacity',0,1)||!range('backgroundOpacity',.1,.9)||typeof value.mirror!=='boolean'||!range('smoothing',.02,.4))return null;
 let anchor=null;
 if(value.anchor!==null){const a=value.anchor;if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).some(k=>!['x','y','width','aspect'].includes(k)))return null;for(const [key,min,max] of [['x',0,1],['y',0,1],['width',.02,.95],['aspect',.2,5]])if(!Number.isFinite(a[key])||a[key]<min||a[key]>max)return null;anchor={x:a.x,y:a.y,width:a.width,aspect:a.aspect};}
 return {username:value.username,height:value.height,size:value.size,opacity:value.opacity,backgroundOpacity:value.backgroundOpacity,mirror:value.mirror,smoothing:value.smoothing,anchor};
}
