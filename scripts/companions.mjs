import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{jarMetadata}=require('../electron/minecraft.cjs');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),version='1.3.0';
const output=join(root,'public','companions');await mkdir(output,{recursive:true});
const companions=[];
for(const minecraftVersion of ['26.2','26.3','1.21.1']){
 const file=`voxel-capture-fabric-${minecraftVersion}-${version}.jar`,source=join(root,'minecraft-companion',...(minecraftVersion!=='1.21.1'?[minecraftVersion]:[]),'build','libs',file);
 const mod=await jarMetadata(source);if(mod?.id!=='voxel_capture'||mod.version!==version)throw new Error('Build the correct companion first: '+minecraftVersion);
 const bytes=await readFile(source),sha256=createHash('sha256').update(bytes).digest('hex');await copyFile(source,join(output,file));companions.push({minecraftVersion,modVersion:version,file,sha256,size:bytes.length,java:minecraftVersion!=='1.21.1'?25:21,loader:'Fabric'});
}
await writeFile(join(output,'manifest.json'),JSON.stringify({format:'voxel-companions-1',protocol:3,companions},null,2)+'\n');
console.log(JSON.stringify({bundled:companions.map(({file,size,sha256})=>({file,size,sha256}))}));
