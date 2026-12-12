"""Record observed local evidence; fail if expected reports are absent or failing."""
from pathlib import Path
from xml.etree import ElementTree as ET
import json, re, hashlib

root=Path.cwd().resolve(); workspace=(root/'../..').resolve(); work=workspace/'work/final-pass-20261212'
def read(name): return (work/name).read_text(encoding='utf-8-sig')
def load(name): return json.loads(read(name))
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
app=int(re.search(r'Tests\s+(\d+) passed',read('final-app-tests.log'))[1])
node=int(re.search(r'pass (\d+)',read('final-node-tests-native.log'))[1])
assert app==136 and node==60 and re.search(r'fail 0\b',read('final-node-tests-native.log'))
assert not read('final-typescript.log').strip() and 'built in' in read('final-build.log')
java={}
for target,expected,log in [('26.2',29,'fabric-262-build.log'),('26.3',29,'fabric-263-build.log'),('legacy',15,'legacy-build.log')]:
    folder=root/'minecraft-companion'/('' if target=='legacy' else target)/'build/test-results/test'
    suites=[ET.parse(p).getroot() for p in folder.glob('TEST-*.xml')]
    assert suites and all(int(s.get('failures','0'))==int(s.get('errors','0'))==0 for s in suites)
    count=sum(int(s.get('tests')) for s in suites); assert count==expected
    assert 'BUILD SUCCESSFUL' in read(log); java[target]=count
for target in ['262','263']:
    text=read(f'final-{target}-compatibility.log'); assert 'VOXEL_SMOKE_PASS' in text and 'BUILD SUCCESSFUL' in text
    transport=load(f'final-java-{target}-transport-native.log'); assert transport['result']=='PASS' and not transport['physicalMinecraftGameplay']
browser={}
for name,count in [('editor-browser.log',8),('calibration-browser.log',4),('cpm-mapping-browser.log',3),('avatars-browser.log',4)]:
    result=next(json.loads(line) for line in read(name).splitlines() if line.startswith('{"checks"'))
    assert len(result['checks'])==count; browser[name]=result
native=json.loads((workspace/'work/upgrade-2026-12-12/native-candidate-r5-result.json').read_text(encoding='utf-8-sig'))
assert native['result']=='PASS' and not native['actualInstallerExecuted'] and not native['cameraOpened']
obs=load('obs-packaged-r5-result.json'); diagnostic=load('diagnostics-packaged-r5-result.json')
assert obs['result']==diagnostic['result']=='PASS' and len(obs['checks'])==6 and len(diagnostic['checks'])==4
assert obs['windowsEncryptionVerified'] and not obs['realObsApplication'] and not obs['actualCameraOpened']
integrity=load('packaged-source-integrity.json'); assert integrity['result']=='PASS' and len(integrity['files'])==28
signature=load('installer-signature-status.json'); assert signature['Status']=='NotSigned'
presentation=load('presentation/delivery-checks.json'); assert presentation['slides']==15 and presentation['notes_with_native_bullets']==15 and presentation['native_connectors']==13
validation=load('presentation/validation-r4.json'); assert validation['firstPartyImport']['passed'] and validation['presentationLayout']['finding_count']==0
for name,key in [('VoxelStudio-Presentation.pptx','pptx_sha256'),('VoxelStudio-Presentation.pdf','pdf_sha256')]:
    assert sha(root/'docs/upgrade-2026-12-10/presentation'/name)==presentation[key]
artifact_paths=[root/'release/1.3.0-candidate-20261212-r5'/n for n in ['Voxel-Studio-Candidate-1.3.0.exe','win-unpacked/Voxel Studio.exe','win-unpacked/resources/app.asar']]
manifest=json.loads((root/'public/companions/manifest.json').read_text())
for companion in manifest['companions']:
    file=root/'public/companions'/companion['file']; assert sha(file)==companion['sha256']; artifact_paths.append(file)
artifact_paths += [root/'docs/upgrade-2026-12-10/presentation'/n for n in ['VoxelStudio-Presentation.pptx','VoxelStudio-Presentation.pdf']]
logs=['final-app-tests.log','final-node-tests-native.log','final-typescript.log','final-build.log',
      'fabric-262-build.log','fabric-263-build.log','legacy-build.log','final-262-compatibility.log','final-263-compatibility.log',
      'final-java-262-transport-native.log','final-java-263-transport-native.log','obs-race-reproduction.log','obs-race-tests.log',
      'editor-browser.log','calibration-browser.log','cpm-mapping-browser.log','avatars-browser.log',
      'final-candidate-package-r5.log','packaged-source-integrity.json','installer-signature-status.json',
      'obs-packaged-r5-result.json','diagnostics-packaged-r5-result.json','presentation/delivery-checks.json','presentation/validation-r4.json']
result={'date':'2026-12-12','version':'1.3.0','status':'local unsigned candidate; full upgrade incomplete; unpublished',
        'fullUpgradeComplete':False,'releaseApproved':False,'applicationTests':app,'nodeTests':node,'javaTests':java,
        'typescript':'pass','productionBuild':'pass','browser':browser,'native':native,'packagedObsFixture':obs,'packagedDiagnostics':diagnostic,
        'packagedSourceFilesVerified':len(integrity['files']),'installerSignature':signature['Status'],'presentation':presentation,
        'artifactHashes':{p.relative_to(root).as_posix():{'bytes':p.stat().st_size,'sha256':sha(p)} for p in artifact_paths},
        'rawEvidenceSha256':{'work/final-pass-20261212/'+n:sha(work/n) for n in logs},
        'limits':['No physical smartphone/webcam, authored CPM model, GLB finger-bone mapping, shader pack/world gameplay, actual OBS application or two-player acceptance pass.',
                  'Native candidate tests use disposable profiles. Actual NSIS installation/upgrade was not executed.',
                  'GPU utilization is unavailable; real native CPU/RAM telemetry is not a target-hardware benchmark.',
                  'Editable PPTX package/notes/rendering/reimport and PDF decoding passed; Canva/PowerPoint UI import remains untested.',
                  'Interface verification covers listed workflows, not every existing control or original requirement.'],
        'nextImplementation':'Named expression presets: bounded validated import/export and temporary/toggle activation, preserving manual/reactive/automatic priorities. Then transitions/shortcuts, GLB finger mapping, remaining recording/diagnostic requirements.'}
destination=root/'docs/upgrade-2026-12-12/EVIDENCE.json'
if destination.exists():
    backup=destination.with_name('EVIDENCE-before-final-pass.json')
    if not backup.exists(): backup.write_bytes(destination.read_bytes())
destination.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'result':'PASS','applicationTests':app,'nodeTests':node,'javaTests':java,'installer':result['artifactHashes'][artifact_paths[0].relative_to(root).as_posix()],'fullUpgradeComplete':False}))
