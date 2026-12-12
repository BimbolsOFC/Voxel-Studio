"""Verify the delivered presentation package and render the PDF for review."""
from pathlib import Path
import sys, zipfile, re, json, hashlib
from xml.etree import ElementTree as ET
from pypdf import PdfReader
root=Path(sys.argv[1]); build=Path(sys.argv[2]); ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main'}
pptx=root/'VoxelStudio-Presentation.pptx'; pdf=root/'VoxelStudio-Presentation.pdf'
with zipfile.ZipFile(pptx) as z:
    slides=sorted((n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml',n)),key=lambda p:int(re.search(r'(\d+)\.xml',p).group(1)))
    assert len(slides)==15
    all_text=[]; notes=[]; connections=0
    for i,slide in enumerate(slides,1):
        doc=ET.fromstring(z.read(slide)); all_text.extend(t.text or '' for t in doc.findall('.//a:t',ns)); connections+=len(doc.findall('.//p:cxnSp',ns))
        note=ET.fromstring(z.read(f'ppt/notesSlides/notesSlide{i}.xml'))
        paragraphs=note.findall('.//p:sp[p:nvSpPr/p:nvPr/p:ph]',ns) if False else note.findall('.//a:p',ns)
        body=' '.join(t.text or '' for t in note.findall('.//a:t',ns))
        assert 'Notas' in body and 'Fontes' in body, (i,body[:100])
        assert note.findall('.//a:buChar',ns), f'Missing native note bullets on {i}'
        notes.append(body)
    assert connections>=10
    assert len(ET.fromstring(z.read('ppt/slides/slide9.xml')).findall('.//a:tbl',ns))==1
    assert 'BimbolsOFC' in ' '.join(all_text)
    assert not re.search(r'#token=|Bearer [A-Za-z0-9]{20,}', ' '.join(all_text+notes))
    sldsz=ET.fromstring(z.read('ppt/presentation.xml')).find('p:sldSz',ns)
    assert (sldsz.get('cx'),sldsz.get('cy'))==('12192000','6858000')
    native_text=len(all_text)
reader=PdfReader(pdf); assert len(reader.pages)==15
for page in reader.pages:
    assert float(page.mediabox.width)==960 and float(page.mediabox.height)==540
    assert len(page.images)>0
# Same inspected slide PNGs were embedded into each PDF page. Render the saved PDF
# independently to ensure all pages decode, including alpha-containing screenshots.
import subprocess, os
poppler=Path(os.environ['RUNTIME_POPPLER'])
subprocess.run([str(poppler),'-png','-r','72',str(pdf),str(build/'pdf-page')],check=True,capture_output=True)
assert len(list(build.glob('pdf-page-*.png'))) == 15
result={'slides':15,'pdf_pages':15,'native_connectors':connections,'native_table_slides':[9],'native_text_runs':native_text,'notes_with_native_bullets':len(notes),'pptx_sha256':hashlib.sha256(pptx.read_bytes()).hexdigest(),'pdf_sha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'claims':'Package/notes/PDF decoding verified. PowerPoint and Canva UI import not performed. PDF is a static export of the slide renders.'}
(build/'delivery-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))
