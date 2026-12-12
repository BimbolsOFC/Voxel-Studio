"""Export the deck's inspected page renders as a PDF; the PPTX remains editable."""
from pathlib import Path
import sys
from reportlab.pdfgen import canvas
from pypdf import PdfReader
source, target = Path(sys.argv[1]), Path(sys.argv[2])
images = sorted(source.glob('slide-??.png'))
if len(images) != 15:
    raise ValueError('Expected exactly 15 rendered slides')
pdf = canvas.Canvas(str(target), pagesize=(960, 540), pageCompression=1)
pdf.setTitle('Voxel Studio — Apresentação do projeto')
pdf.setAuthor('BimbolsOFC')
pdf.setSubject('Estado local do projeto em 12 de dezembro de 2026')
for image in images:
    pdf.drawImage(str(image), 0, 0, width=960, height=540)
    pdf.showPage()
pdf.save()
assert len(PdfReader(target).pages) == 15
print('PDF exported: 15 pages, matching slide renders')

