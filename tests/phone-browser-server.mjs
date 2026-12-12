import {createRelay} from '../server/index.mjs';
import path from 'node:path';
if(!process.argv[2]||!process.argv[3])throw Error('Provide disposable certificate and key paths.');
const relay=await createRelay({port:Number(process.env.VOXEL_PHONE_TEST_PORT||4187),host:'127.0.0.1',cert:path.resolve(process.argv[2]),key:path.resolve(process.argv[3])});
console.log('PHONE_FIXTURE_READY',relay.port);
const stop=async()=>{await relay.close();process.exit(0);};
process.on('SIGINT',stop);process.on('SIGTERM',stop);
setTimeout(stop,15*60*1000).unref();
