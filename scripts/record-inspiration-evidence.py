"""Validate and record the implemented inspiration extension without hardware claims."""
from pathlib import Path
import json,re,hashlib,zipfile
root=Path.cwd().resolve();workspace=(root/'../..').resolve();work=workspace/'work/inspiration-20261212'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def read(name):return (work/name).read_text(encoding='utf-8-sig')
def load(name):return json.loads(read(name))
assert re.search(r'Tests\s+146 passed',read('final-app-tests.log'))
assert re.search(r'pass 63\b',read('final-node-tests.log')) and re.search(r'fail 0\b',read('final-node-tests.log'))
assert not read('final-typescript.log').strip() and 'built in' in read('final-build.log')
browser=next(json.loads(line) for line in read('username-browser-current.log').splitlines() if line.startswith('{"checks"'))
assert len(browser['checks'])==7 and browser['inference']['faces']>0 and browser['inference']['lost']>0
assert browser['physicalCameraOpened'] is False
modes=load('modes-native-r7-result.json');assert modes['result']=='PASS' and len(modes['checks'])==4 and not modes['physicalCameraOpened']
native=json.loads((workspace/'work/upgrade-2026-12-12/native-candidate-r7-result.json').read_text(encoding='utf-8-sig'))
obs=json.loads((workspace/'work/final-pass-20261212/obs-packaged-r7-result.json').read_text(encoding='utf-8-sig'))
safe=json.loads((workspace/'work/final-pass-20261212/diagnostics-packaged-r7-result.json').read_text(encoding='utf-8-sig'))
assert native['result']==obs['result']==safe['result']=='PASS'
assert not native['actualInstallerExecuted'] and not obs['realObsApplication'] and not obs['actualCameraOpened']
integrity=load('packaged-source-integrity.json');assert integrity['result']=='PASS' and len(integrity['files'])==39
assert load('installer-signature-status.json')['Status']=='NotSigned'
presentation=load('presentation/delivery-checks.json');validation=load('presentation/validation-r3.json')
assert presentation['slides']==15 and presentation['notes_with_native_bullets']==15 and presentation['native_connectors']==13
assert validation['firstPartyImport']['passed'] and validation['presentationLayout']['finding_count']==0
for name,key in [('VoxelStudio-Presentation.pptx','pptx_sha256'),('VoxelStudio-Presentation.pdf','pdf_sha256')]:
 assert sha(root/'docs/upgrade-2026-12-10/presentation'/name)==presentation[key]
prior=json.loads((root/'docs/upgrade-2026-12-12/EVIDENCE.json').read_text(encoding='utf-8-sig'))
assert prior['javaTests']=={'26.2':29,'26.3':29,'legacy':15}
with zipfile.ZipFile(root.parent/'VoxelStudio-Candidate-20261212-final-pass-r2-Source.zip') as archive:
 original=json.loads(archive.read('SOURCE-CHECKPOINT.json'))['sourceSha256']
 companions={rel:h for rel,h in original.items() if rel.startswith('minecraft-companion/')}
 assert companions and all((root/rel).is_file() and sha(root/rel)==h for rel,h in companions.items())
manifest=json.loads((root/'public/companions/manifest.json').read_text())
paths=[root/'release/1.3.0-candidate-20261212-r7/Voxel-Studio-Candidate-1.3.0.exe']
for companion in manifest['companions']:
 file=root/'public/companions'/companion['file'];assert sha(file)==companion['sha256']==prior['artifactHashes'][file.relative_to(root).as_posix()]['sha256'];paths.append(file)
paths += [root/'docs/upgrade-2026-12-10/presentation'/n for n in ['VoxelStudio-Presentation.pptx','VoxelStudio-Presentation.pdf']]
logs=['final-app-tests.log','final-node-tests.log','final-typescript.log','final-build.log','username-browser-current.log','username-relay-tests.log',
      'modes-native-r7-final.log','native-candidate-r7.log','obs-packaged-r7.log','diagnostics-packaged-r7.log','candidate-package-r7.log',
      'packaged-source-integrity.json','installer-signature-status.json','presentation/validation-r3.json','presentation/delivery-checks.json']
result={'date':'2026-12-12','version':'1.3.0','candidate':'r7','unpublished':True,'signed':False,'fullUpgradeComplete':False,
        'applicationTests':146,'nodeTests':63,'typescript':'pass','productionBuild':'pass','browser':browser,'nativeModes':modes,
        'nativeCandidate':native,'packagedObsFixture':obs,'packagedSafeMode':safe,'packagedSourceFilesVerified':39,
        'companionVerification':{'unchangedSourceFiles':len(companions),'unchangedManifestHashes':True,'retainedPriorJavaTests':prior['javaTests'],
        'qualification':'Companion source/JAR bytes are unchanged from the verified stage10 archive. Prior build/startup/transport evidence retained; no redundant rebuild or new gameplay claim.'},
        'presentation':presentation,'artifactHashes':{p.relative_to(root).as_posix():{'bytes':p.stat().st_size,'sha256':sha(p)} for p in paths},
        'rawEvidenceSha256':{'work/inspiration-20261212/'+n:sha(work/n) for n in logs},
        'limits':['Recorded-video inference is not physical-camera/real-OBS acceptance. No raw clip/person frame is included in presentation assets.',
                  'One-person Username tracking; multiple-person identity association deferred. Apparent face size is a perspective cue, not measured distance in meters.',
                  'Clean camera composition requires OBS Window Capture; the Browser Source is transparent nametag only, requiring matched camera crop/aspect/mirror.',
                  'Virtual nametag anchors the built-in Minecraft rig; custom GLB name anchoring is not implemented.',
                  'No new physical smartphone, shader pack/world, CPM authored-model, multiplayer, installed NSIS upgrade, target-hardware benchmark or Canva/PowerPoint UI import pass.',
                  'Original named-expression, GLB finger, recording and other requirements remain open in PROGRESS.md.']}
destination=root/'docs/inspiration-2026-12-12/EVIDENCE.json';destination.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'result':'PASS','applicationTests':146,'nodeTests':63,'retainedJavaTests':prior['javaTests'],'installer':result['artifactHashes'][paths[0].relative_to(root).as_posix()],'fullUpgradeComplete':False}))
