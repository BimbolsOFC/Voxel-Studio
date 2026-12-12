const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const releaseConfig = require('./release-config.json');

const MANIFEST = 'voxel-update.json';
const MAX_INSTALLER = 1024 * 1024 * 1024;
function versionParts(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) throw new Error('Invalid stable update version.');
  const parts = value.split('.').map(Number);
  if (parts.some(n => !Number.isSafeInteger(n) || n > 2147483647)) throw new Error('Invalid update version.');
  return parts;
}
function isNewer(candidate, current) {
  const a = versionParts(candidate), b = versionParts(current);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}
function verifyManifest(envelope, config = releaseConfig) {
  if (!envelope || typeof envelope.payload !== 'string' || typeof envelope.signature !== 'string' || envelope.payload.length > 20000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.payload)) throw new Error('Invalid update manifest.');
  const bytes = Buffer.from(envelope.payload, 'base64'), signature = Buffer.from(envelope.signature, 'base64');
  if (signature.length !== 64 || !crypto.verify(null, bytes, config.publicKey, signature)) throw new Error('Update signature could not be verified.');
  const data = JSON.parse(bytes.toString('utf8'));
  versionParts(data.version);
  const name = `Voxel-Studio-Setup-${data.version}.exe`;
  const expected = `https://github.com/${config.repository}/releases/download/v${data.version}/${name}`;
  if (data.format !== 'voxel-update-1' || data.filename !== name || data.url !== expected || !/^[a-f0-9]{64}$/.test(data.sha256) || !Number.isSafeInteger(data.size) || data.size < 2 || data.size > MAX_INSTALLER) throw new Error('Invalid signed update details.');
  return data;
}
function trustedHost(url) {
  const u = new URL(url);
  return u.protocol === 'https:' && !u.username && !u.password && !u.port && ['github.com', 'api.github.com', 'release-assets.githubusercontent.com', 'objects.githubusercontent.com'].includes(u.hostname);
}
async function request(url, fetchImpl, signal) {
  for (let redirects = 0; redirects < 6; redirects++) {
    if (!trustedHost(url)) throw new Error('Untrusted update download address.');
    const response = await fetchImpl(url, {redirect:'manual', signal, headers:{'User-Agent':'Voxel-Studio-Updater','Accept':'application/vnd.github+json'}});
    if ([301,302,303,307,308].includes(response.status)) {
      const location = response.headers.get('location');
      await response.body?.cancel();
      if (!location) throw new Error('Invalid update redirect.');
      url = new URL(location, url).href;
      continue;
    }
    return response;
  }
  throw new Error('Too many update redirects.');
}
async function readJson(url, fetchImpl) {
  const response = await request(url, fetchImpl, AbortSignal.timeout(60000));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'GitHub is limiting update checks. Try again later.' : 'GitHub updates are temporarily unavailable.');
  let length = 0; const chunks = [];
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > 1024 * 1024) throw new Error('Update metadata is too large.');
    chunks.push(Buffer.from(chunk));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
async function verifyFile(filename, manifest) {
  const stat = await fs.lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size !== manifest.size) throw new Error('Update size does not match the signed release.');
  const hash = crypto.createHash('sha256'); const file = await fs.open(filename, 'r');
  try { for await (const chunk of file.createReadStream()) hash.update(chunk); } finally { await file.close(); }
  if (hash.digest('hex') !== manifest.sha256) throw new Error('Update checksum does not match the signed release.');
  const head = await fs.open(filename, 'r');
  try { const bytes = Buffer.alloc(2); await head.read(bytes, 0, 2, 0); if (bytes.toString() !== 'MZ') throw new Error('Update is not a Windows installer.'); } finally { await head.close(); }
}
class StudioUpdater {
  constructor({version, directory, enabled = true, notify = () => {}, fetchImpl = globalThis.fetch, config = releaseConfig, launch = spawn}) {
    this.version = version; this.directory = directory; this.enabled = enabled; this.notify = notify; this.fetch = fetchImpl; this.config = config; this.launch = launch;
    this.state = {status:enabled?'idle':'disabled',currentVersion:version,availableVersion:null,progress:0,message:enabled?'Updates are checked automatically.':'Updates are available in the packaged Windows app.',checkedAt:null};
  }
  getState() { return {...this.state}; }
  set(patch) { Object.assign(this.state, patch); this.notify(this.getState()); }
  async restore() {
    const envelope = JSON.parse(await fs.readFile(path.join(this.directory, 'pending.json'), 'utf8'));
    const manifest = verifyManifest(envelope, this.config);
    if (!isNewer(manifest.version, this.version)) return false;
    await verifyFile(path.join(this.directory, manifest.filename), manifest);
    this.pending = {manifest, envelope};
    this.set({status:'ready',availableVersion:manifest.version,progress:100,message:'Update verified. Restart when you are ready to install.'});
    return true;
  }
  check() {
    if (!this.enabled) return Promise.resolve(this.getState());
    if (this.busy) return this.busy;
    this.busy = this.performCheck().catch(error => {this.set({status:this.pending?'ready':'error',availableVersion:this.pending?.manifest.version||null,progress:this.pending?100:0,message:error.message || 'Update check failed. Try again later.'});return this.getState();}).finally(() => {this.busy = null;});
    return this.busy;
  }
  async performCheck() {
    this.set({status:'checking',message:'Checking GitHub Releases…'});
    // A verified, previously downloaded update remains usable when offline.
    if (!this.pending) {try {if (await this.restore()) return this.getState();} catch { /* No valid cached update. Check the release feed. */ }}
    const release = await readJson(`https://api.github.com/repos/${this.config.repository}/releases/latest`, this.fetch);
    this.set({checkedAt:new Date().toISOString()});
    if (!release || release.draft || release.prerelease) { this.set({status:this.pending?'ready':'latest',message:this.pending?'Update ready to install.':'No newer stable release is available.'}); return this.getState(); }
    const asset = release.assets?.find(a => a.name === MANIFEST);
    if (!asset || asset.browser_download_url !== `https://github.com/${this.config.repository}/releases/download/${release.tag_name}/${MANIFEST}`) throw new Error('The latest release does not contain signed Voxel Studio update metadata.');
    const envelope = await readJson(asset.browser_download_url, this.fetch);
    const manifest = verifyManifest(envelope, this.config);
    if (release.tag_name !== `v${manifest.version}`) throw new Error('Update version and release tag do not match.');
    if (!isNewer(manifest.version, this.version)) {this.set({status:this.pending?'ready':'latest',message:this.pending?'Update ready to install.':'Voxel Studio is up to date.'});return this.getState();}
    if (this.pending && !isNewer(manifest.version, this.pending.manifest.version)) {this.set({status:'ready',message:'Update ready to install.'});return this.getState();}
    const installer = release.assets.find(a => a.name === manifest.filename);
    if (!installer || installer.browser_download_url !== manifest.url || installer.size !== manifest.size) throw new Error('Release installer does not match the signed update.');
    await this.download(manifest, envelope);
    return this.getState();
  }
  async download(manifest, envelope) {
    await fs.mkdir(this.directory, {recursive:true});
    const destination = path.join(this.directory, manifest.filename), partial = destination + '.' + crypto.randomUUID() + '.part';
    this.set({status:'downloading',availableVersion:manifest.version,progress:0,message:'Downloading update in the background…'});
    let file;
    try {
      const response = await request(manifest.url, this.fetch, AbortSignal.timeout(10 * 60000));
      if (!response.ok) throw new Error('Could not download the update. Try again later.');
      const length = response.headers.get('content-length');
      if (length && Number(length) !== manifest.size) throw new Error('Update download size is incorrect.');
      file = await fs.open(partial, 'wx', 0o600); let received = 0, lastProgress = -1;
      for await (const chunk of response.body) {
        received += chunk.length;
        if (received > manifest.size) throw new Error('Update download exceeds its signed size.');
        await file.writeFile(chunk);
        const progress = Math.floor(received / manifest.size * 100);
        if (progress !== lastProgress) {this.set({progress});lastProgress = progress;}
      }
      await file.close(); file = null;
      await verifyFile(partial, manifest);
      await fs.rename(partial, destination);
      const pendingPath = path.join(this.directory, 'pending.json');
      await fs.writeFile(pendingPath + '.tmp', JSON.stringify(envelope));
      await fs.rename(pendingPath + '.tmp', pendingPath);
      this.pending = {manifest, envelope};
      this.set({status:'ready',progress:100,message:'Update verified. Restart when you are ready to install.'});
    } finally {await file?.close();await fs.rm(partial, {force:true});}
  }
  async install(quit) {
    if (!this.enabled || this.state.status !== 'ready' || !this.pending) throw new Error('No verified update is ready.');
    const manifest = verifyManifest(this.pending.envelope, this.config);
    if (!isNewer(manifest.version, this.version)) throw new Error('Older updates cannot be installed.');
    const filename = path.join(this.directory, manifest.filename);
    await verifyFile(filename, manifest); // Recheck immediately before executing, including after a restart.
    this.set({status:'installing',message:'Closing Voxel Studio to install the update…'});
    try {
      const child = this.launch(filename, ['/S','--updated','--force-run'], {detached:true,stdio:'ignore',windowsHide:true,shell:false});
      await new Promise((resolve,reject) => {child.once('error',reject);child.once('spawn',resolve);});
      child.unref();quit();
    } catch {this.set({status:'ready',message:'Windows could not start the installer. Try again or download it from GitHub Releases.'});throw new Error(this.state.message);}
  }
}
module.exports = {StudioUpdater, verifyManifest, verifyFile, isNewer, trustedHost};
