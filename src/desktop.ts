export interface UpdateStatus {
  status:'idle'|'disabled'|'checking'|'latest'|'downloading'|'ready'|'installing'|'error';
  currentVersion:string;
  availableVersion:string|null;
  progress:number;
  message:string;
  checkedAt:string|null;
}
export interface NativeDiagnostics {format:string;at:string;version:string;safeMode:boolean;cpuPercent:number|null;cpuScope:string;appWorkingSetBytes:number|null;ramScope:string;systemMemoryBytes:number|null;systemFreeMemoryBytes:number|null;logicalCores:number;gpuUtilizationPercent:null;gpuMessage:string;}
export interface DesktopBridge {
  getDiagnostics:()=>Promise<NativeDiagnostics>;
  getObsState:()=>Promise<ObsStatus>;
  getObsConfiguration:()=>Promise<{url:string;remembered:boolean;canStorePassword:boolean}>;
  connectObs:(config:{url:string;password:string;remember:boolean})=>Promise<ObsStatus>;
  disconnectObs:()=>Promise<ObsStatus>;
  forgetObsPassword:()=>Promise<{url:string;remembered:boolean;canStorePassword:boolean}>;
  obsAction:(command:{action:'refresh'|'scene'|'recordStart'|'recordStop'|'streamStart'|'streamStop';scene?:string})=>Promise<ObsStatus>;
  onObsStatus:(callback:(state:ObsStatus)=>void)=>()=>void;
  version:string;
  showStudio:()=>Promise<void>;
  scanMinecraft:()=>Promise<import('./minecraft').MinecraftInstallations>;
  addMinecraftFolder:()=>Promise<import('./minecraft').MinecraftInstallations|null>;
  installMinecraft:(id:string,action:'install'|'update'|'repair')=>Promise<{canceled?:boolean;ok?:boolean}>;
  openMinecraftMods:(id:string)=>Promise<void>;
  enableMinecraft:(id:string,enabled:boolean)=>Promise<{ok:boolean}>;
  onHotkey:(callback:(action:string)=>void)=>()=>void;
  setHotkeys:(keys:Record<string,string>)=>Promise<string[]>;
  openOutput:(mode?:'minecraft')=>Promise<void>;
  getMediaPermissions:()=>Promise<{audio:boolean;video:boolean}>;
  resetMediaPermissions:()=>Promise<{audio:boolean;video:boolean}>;
  getUpdateState:()=>Promise<UpdateStatus>;
  checkForUpdates:()=>Promise<UpdateStatus>;
  installUpdate:()=>Promise<void>;
  onUpdateStatus:(callback:(state:UpdateStatus)=>void)=>()=>void;
}
export interface ObsStatus {phase:string;connected:boolean;message:string;url:string;version:string;scenes:string[];currentScene:string;recording:boolean|null;streaming:boolean|null;supported:string[]}
