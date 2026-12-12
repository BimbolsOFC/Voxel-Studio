"""Create a recoverable, unpublished source checkpoint without local secrets/caches.

Run from the application root with the bundled Python runtime. A new label is
required per checkpoint; existing archives are never overwritten.
"""
from pathlib import Path
import argparse, hashlib, json, zipfile, re

parser=argparse.ArgumentParser()
parser.add_argument('label',help='Unique checkpoint label, e.g. 20261212-stage1')
parser.add_argument('--installer',help='Explicit verified installer path; required unless --source-only')
parser.add_argument('--source-only',action='store_true',help='Checkpoint implementation before rebuilding an installer')
args=parser.parse_args()
assert re.fullmatch(r'[a-zA-Z0-9-]{1,60}',args.label)
root=Path.cwd().resolve(); outputs=root.parent
assert (root/'AGENTS.md').is_file() and (root/'src/App.tsx').is_file()
archive=outputs/f'VoxelStudio-Candidate-{args.label}-Source.zip'
receipt=outputs/f'VoxelStudio-Candidate-{args.label}-Checkpoint.json'
sums=outputs/f'SHA256SUMS-Candidate-{args.label}.txt'
assert not any(p.exists() for p in (archive,receipt,sums)), 'Choose a new checkpoint label'
version=json.loads((root/'package.json').read_text())['version']
folders=['src','server','shared','electron','public','scripts','tests','docs',
         'minecraft-companion/src','minecraft-companion/common','minecraft-companion/fabric-common',
         'minecraft-companion/gradle','minecraft-companion/26.2/src','minecraft-companion/26.2/gradle',
         'minecraft-companion/26.3/src','minecraft-companion/26.3/gradle']
names=['package.json','package-lock.json','tsconfig.json','vite.config.ts','index.html',
       'README.md','CHANGELOG.md','VERIFICATION.md','PROGRESS.md','AGENTS.md','.gitignore']
for base in ['minecraft-companion','minecraft-companion/26.2','minecraft-companion/26.3']:
    names += [base+'/'+f for f in ['README.md','build.gradle','settings.gradle','gradle.properties',
                                 'gradlew','gradlew.bat','GRADLE-LICENSE.txt'] if (root/base/f).exists()]
files={root/n for n in names if (root/n).is_file()}
for folder in folders:
    assert (root/folder).is_dir(),folder
    files.update(p for p in (root/folder).rglob('*') if p.is_file())
manifest=json.loads((root/'public/companions/manifest.json').read_text())
allowed_jars={'public/companions/'+c['file']:c['sha256'] for c in manifest['companions']}
deny={'.release-keys','node_modules','work','profile','profiles','.git','.gradle','build','release','.playwright-cli','__pycache__'}
hashes={}
for file in sorted(files):
    rel=file.relative_to(root)
    assert not file.is_symlink() and not any(p in deny for p in rel.parts),rel
    assert file.suffix.lower() not in {'.pem','.key','.pfx','.p12','.mp4','.webm','.db','.sqlite','.log'},rel
    assert not file.name.startswith('.env'),rel
    h=hashlib.sha256(file.read_bytes()).hexdigest()
    if file.suffix.lower()=='.jar' and file.name!='gradle-wrapper.jar':
        assert h==allowed_jars.get(rel.as_posix()),rel
    hashes[rel.as_posix()]=h
required=['PROGRESS.md','shared/deck.mjs','minecraft-companion/common','minecraft-companion/fabric-common',
          'minecraft-companion/26.2/src','minecraft-companion/26.3/src','docs/upgrade-2026-12-12/VERIFICATION.md']
for name in required:assert any(p==name or p.startswith(name+'/') for p in hashes),name
with zipfile.ZipFile(archive,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as out:
    for file in sorted(files):out.write(file,Path('voxel-studio')/file.relative_to(root))
    out.writestr('SOURCE-CHECKPOINT.json',json.dumps({'version':version,'label':args.label,'unpublished':True,'sourceSha256':hashes},indent=2))
with zipfile.ZipFile(archive) as check:
    assert check.testzip() is None
    for rel,h in hashes.items():assert hashlib.sha256(check.read('voxel-studio/'+rel)).hexdigest()==h
    assert len([n for n in check.namelist() if '/public/companions/' in n and n.endswith('.jar')])==3
installer=(root/args.installer).resolve() if args.installer else None
if not args.source_only:assert installer is not None and installer.is_relative_to(root/'release') and installer.is_file()
artifacts=([installer] if not args.source_only else [])+[archive]+[root/'public/companions'/c['file'] for c in manifest['companions']]
artifacts += [root/'docs/upgrade-2026-12-10/presentation'/name for name in ['VoxelStudio-Presentation.pptx','VoxelStudio-Presentation.pdf']]
artifacts += [root/'docs/upgrade-2026-12-10/VoxelStudio-Presentation-Package.zip']
checks=[{'file':f.relative_to(outputs).as_posix(),'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in artifacts]
sums.write_text(''.join(f"{a['sha256']}  {a['file']}\n" for a in checks),encoding='utf-8')
result={'label':args.label,'version':version,'unpublished':True,'unsignedInstaller':True if not args.source_only else None,'fullUpgradeComplete':False,
        'sourceFiles':len(files),'sourceBytes':archive.stat().st_size,'artifacts':checks,
        'sourceIncludes':'all three adapters/wrappers, shared core, app, tests, docs, presentation and root PROGRESS',
        'excludes':'keys, credentials, user data, profiles, caches, downloaded third-party game/mod JARs, SDKs and build trees',
        'resume':'Read voxel-studio/PROGRESS.md in this archive. Historical next-step paragraphs are superseded by its current resume point.'}
receipt.write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
