"""Promote only the inspected and validated local presentation revision."""
from pathlib import Path
import hashlib,json,shutil,zipfile,sys
from PIL import Image,ImageOps,ImageDraw
root=Path.cwd(); work=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else (root/'../../work/upgrade-2026-12-12/presentation-build').resolve()
out=root/'docs/upgrade-2026-12-10/presentation'; final=work/(sys.argv[2] if len(sys.argv)>2 else 'final-r2')
validation=json.loads((work/'delivery-checks.json').read_text())
assert validation['slides']==15 and validation['notes_with_native_bullets']==15
backup=work/(sys.argv[3] if len(sys.argv)>3 else 'prior-presentation');backup.mkdir(exist_ok=True)
for name,key in [('VoxelStudio-Presentation.pptx','pptx_sha256'),('VoxelStudio-Presentation.pdf','pdf_sha256')]:
    assert hashlib.sha256((final/name).read_bytes()).hexdigest()==validation[key]
    assert not (backup/name).exists(), 'Backup already exists; inspect checkpoint before rerunning'
    shutil.copy2(out/name,backup/name)
    shutil.copy2(final/name,out/name)
shutil.copy2(out/'Presentation-Notes.md',backup/'Presentation-Notes.md')
shutil.copy2(work/'Presentation-Notes.md',out/'Presentation-Notes.md')
archive=out.parent/'VoxelStudio-Presentation-Package.zip'
shutil.copy2(archive,backup/archive.name)
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
    for file in sorted(out.rglob('*')):
        if file.is_file():z.write(file,Path('VoxelStudio-Presentation')/file.relative_to(out))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert hashlib.sha256(z.read('VoxelStudio-Presentation/VoxelStudio-Presentation.pptx')).hexdigest()==validation['pptx_sha256']
# A contact sheet supports scanning for unintended changes after native import.
sheet=Image.new('RGB',(960,5*197),(28,29,32));draw=ImageDraw.Draw(sheet)
for i in range(15):
    img=Image.open(work/f'slide-{i+1:02}.png').convert('RGB');img.thumbnail((310,175))
    x=(i%3)*320;y=(i//3)*197
    sheet.paste(img,(x,y));draw.text((x+5,y+177),str(i+1),fill='white')
sheet.save(work/'montage.png')
print(json.dumps({'presentationUpdated':True,'slides':15,'backup':str(backup),'archiveBytes':archive.stat().st_size,'pptxSha256':validation['pptx_sha256']}))

