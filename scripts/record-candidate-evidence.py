"""Record sanitized verification summaries and hashes, not private raw relay logs."""
from pathlib import Path
import json,hashlib,re
root=Path.cwd();workspace=(root/'../..').resolve();work=workspace/'work/upgrade-2026-12-12'
def load(name):return (work/name).read_text(encoding='utf-8-sig')
assert re.search(r'Tests\s+114 passed',load('final-app-tests.log'))
assert re.search(r'pass 51',load('final-node-tests.log')) and re.search(r'fail 0',load('final-node-tests.log'))
assert not load('final-typescript.log').strip()
assert 'built in' in load('final-build.log')
browser={}
for name,count in [('scenes-browser.log',6),('phone-browser-fixed.log',7),('deck-browser-stage2.log',9),('expression-render-browser.log',4)]:
    result=next(json.loads(line) for line in load(name).splitlines() if line.startswith('{"checks"'))
    assert len(result['checks'])==count
    browser[name]=result
native=json.loads(load('native-candidate-final-result.json'));assert native['result']=='PASS' and not native['actualInstallerExecuted']
presentation=json.loads(load('presentation-scenes/delivery-checks.json'));assert presentation['slides']==15
logs=['final-app-tests.log','final-node-tests.log','final-build.log','final-typescript.log',
      'scenes-browser.log','phone-browser-fixed.log','deck-browser-stage2.log','expression-render-browser.log',
      'native-candidate-final-result.json','candidate-package-r2.log','presentation-scenes/validation.json']
hashes={'work/upgrade-2026-12-12/'+n:hashlib.sha256((work/n).read_bytes()).hexdigest() for n in logs}
for name in ['fabric-262-render-mods-compatible.log','fabric-263-render-mods.log']:
    file=workspace/'work/upgrade-2026-12-10'/name
    log=file.read_text(encoding='utf-8-sig');assert 'VOXEL_SMOKE_PASS' in log and 'BUILD SUCCESSFUL' in log
    hashes['work/upgrade-2026-12-10/'+name]=hashlib.sha256(file.read_bytes()).hexdigest()
directory=root/'release/1.3.0-candidate-20261212-r2'
artifacts={f.relative_to(root).as_posix():{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in [directory/'Voxel-Studio-Candidate-1.3.0.exe',directory/'win-unpacked/Voxel Studio.exe',directory/'win-unpacked/resources/app.asar']}
result={'date':'2026-12-12','status':'local unsigned candidate, full upgrade incomplete, unpublished','applicationTests':114,'nodeTests':51,'typescript':'pass','productionBuild':'pass','browser':browser,'native':native,'presentation':presentation,'artifactHashes':artifacts,'rawEvidenceSha256':hashes,'limits':['No real camera/microphone/phone tracking, authored rig, shader pack, gameplay, actual OBS, multiplayer or hardware benchmark verification.','Native executable QA used a temporary profile; NSIS installation/upgrade was not executed.','PowerPoint/Canva UI import was not performed.'],'nextImplementation':'Scene object hierarchy/selection and text/image overlays; other original requirements remain in PROGRESS.md.'}
destination=root/'docs/upgrade-2026-12-12/EVIDENCE.json'
destination.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'evidence':str(destination),'app':114,'node':51,'browserGroups':sum(len(v['checks']) for v in browser.values()),'native':native['result'],'installer':artifacts[next(iter(artifacts))]}))
