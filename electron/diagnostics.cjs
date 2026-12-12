const os=require('node:os');
const finite=value=>Number.isFinite(value)&&value>=0?value:null;
/** Aggregate actual Electron metrics; no process IDs, paths, command lines or logs. */
function readDiagnostics(app,safeMode=false){
 let metrics=[];try{metrics=app.getAppMetrics();}catch{}
 const cpu=metrics.map(m=>finite(m.cpu?.percentCPUUsage)).filter(v=>v!==null),ram=metrics.map(m=>finite(m.memory?.workingSetSize)).filter(v=>v!==null);
 return {format:'voxel-diagnostics-1',at:new Date().toISOString(),version:app.getVersion(),safeMode,
  cpuPercent:cpu.length?cpu.reduce((a,b)=>a+b,0):null,cpuScope:'Sum of Electron process CPU percentages; 100% is one logical core. First sample may be zero.',
  appWorkingSetBytes:ram.length?ram.reduce((a,b)=>a+b,0)*1024:null,ramScope:'Sum of process working sets; shared pages may be counted more than once.',
  systemMemoryBytes:finite(os.totalmem()),systemFreeMemoryBytes:finite(os.freemem()),logicalCores:os.cpus().length,
  gpuUtilizationPercent:null,gpuMessage:'GPU utilization is not provided by this diagnostic API.'};
}
module.exports={readDiagnostics};
