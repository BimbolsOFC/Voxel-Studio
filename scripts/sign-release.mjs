import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {verifyManifest}=require('../electron/updater.cjs');
const config=require('../electron/release-config.json');
const pkg=JSON.parse(await fs.readFile(new URL('../package.json',import.meta.url)));
const filename=`Voxel-Studio-Setup-${pkg.version}.exe`;
const release=path.resolve('release');
const installer=await fs.readFile(path.join(release,filename));
if(installer.subarray(0,2).toString()!=='MZ')throw new Error('Not a Windows installer.');
const key=await fs.readFile(process.env.VOXEL_RELEASE_KEY||'.release-keys/voxel-update-private.pem');
const data={format:'voxel-update-1',version:pkg.version,filename,size:installer.length,sha256:crypto.createHash('sha256').update(installer).digest('hex'),url:`https://github.com/${config.repository}/releases/download/v${pkg.version}/${filename}`};
const bytes=Buffer.from(JSON.stringify(data));
const envelope={payload:bytes.toString('base64'),signature:crypto.sign(null,bytes,key).toString('base64')};
verifyManifest(envelope); // Fail if the private key does not match the shipped public key.
await fs.writeFile(path.join(release,'voxel-update.json'),JSON.stringify(envelope,null,2)+'\n');
console.log(`Signed ${filename}; upload it and release/voxel-update.json to v${pkg.version}. Keep the private key local.`);
