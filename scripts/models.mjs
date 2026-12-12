import { mkdir, writeFile, copyFile, readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const base = new URL('../public/',import.meta.url);
await mkdir(new URL('models/',base),{recursive:true}); await mkdir(new URL('wasm/',base),{recursive:true});
for (const name of await readdir(new URL('../node_modules/@mediapipe/tasks-vision/wasm/',import.meta.url))) {
  if (/\.(wasm|js)$/.test(name)) await copyFile(new URL('../node_modules/@mediapipe/tasks-vision/wasm/'+name,import.meta.url), new URL('wasm/'+name,base));
  if(name.endsWith('.js')){const source=await readFile(new URL('wasm/'+name,base),'utf8');await writeFile(new URL('wasm/'+name.replace(/\.js$/,'.mjs'),base),'const custom_dbg=(...args)=>console.debug(...args);\n'+source+'\nexport default ModuleFactory;\n');}
}
if(process.argv.includes('--wasm-only'))process.exit(0);
const models={face:'face_landmarker/face_landmarker/float16/1/face_landmarker.task',pose:'pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',hand:'hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'};
for (const [name,path] of Object.entries(models)) {
  const res=await fetch('https://storage.googleapis.com/mediapipe-models/'+path);
  if(!res.ok) throw new Error(`${name}: ${res.status}`);
  const bytes=Buffer.from(await res.arrayBuffer()); await writeFile(new URL(`models/${name}.task`,base),bytes);
  console.log(`Saved ${name}.task (${(bytes.length/1024/1024).toFixed(1)} MB)`);
}
console.log('Tracking assets are local in '+fileURLToPath(base));
