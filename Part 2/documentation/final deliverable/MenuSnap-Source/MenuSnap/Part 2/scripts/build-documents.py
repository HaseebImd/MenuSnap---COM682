#!/usr/bin/env python3
"""Build the five editable handover documents from reviewed Markdown sources."""
import re
import shutil
import textwrap
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'documentation'
ASSETS = OUT / 'assets'
OUT.mkdir(exist_ok=True)
ASSETS.mkdir(exist_ok=True)
FONT = 'Times New Roman'
FILES = [
 ('02-architecture-and-azure-resources.md','02-Architecture-and-Azure-Resources.docx'),
 ('03-api-documentation.md','03-API-Documentation.docx'),
 ('04-deployment-and-ci-cd.md','04-Deployment-and-CI-CD.docx'),
 ('05-testing-and-monitoring-evidence.md','05-Testing-and-Monitoring-Evidence.docx'),
 ('06-limitations-and-handover.md','06-Limitations-and-Handover.docx')]


def architecture():
    image = Image.new('RGB',(1200,720),'white')
    draw = ImageDraw.Draw(image)
    fonts = [Path('/usr/share/fonts/truetype/msttcorefonts/Times_New_Roman.ttf'), Path('/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf')]
    face = next(p for p in fonts if p.exists())
    ft = ImageFont.truetype(str(face),24)
    small = ImageFont.truetype(str(face),21)
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720"><rect width="1200" height="720" fill="white"/>']
    def node(x,y,w,h,title,sub):
        draw.rounded_rectangle((x,y,x+w,y+h),radius=14,fill='#f5f3ed',outline='#686e5d',width=2)
        draw.text((x+w/2,y+29),title,font=ft,fill='#262922',anchor='mm')
        draw.text((x+w/2,y+65),sub,font=small,fill='#43483e',anchor='mm')
        svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#f5f3ed" stroke="#686e5d" stroke-width="2"/><text x="{x+w/2}" y="{y+36}" text-anchor="middle" font-family="Times New Roman" font-size="24">{escape(title)}</text><text x="{x+w/2}" y="{y+72}" text-anchor="middle" font-family="Times New Roman" font-size="21">{escape(sub)}</text>')
    def arrow(points,label,xy):
        draw.line(points,fill='#a54127',width=3)
        x,y=points[-1];px,py=points[-2]
        import math
        angle=math.atan2(y-py,x-px)
        triangle=[(x,y),(x-13*math.cos(angle-.45),y-13*math.sin(angle-.45)),(x-13*math.cos(angle+.45),y-13*math.sin(angle+.45))]
        draw.polygon(triangle,fill='#a54127')
        box=draw.textbbox(xy,label,font=small,anchor='mm');draw.rectangle((box[0]-5,box[1]-3,box[2]+5,box[3]+3),fill='white');draw.text(xy,label,font=small,fill='#3f443b',anchor='mm')
        pts=' '.join(f'{x},{y}' for x,y in points)
        tri=' '.join(f'{x},{y}' for x,y in triangle)
        svg.append(f'<polyline points="{pts}" fill="none" stroke="#a54127" stroke-width="3"/><polygon points="{tri}" fill="#a54127"/><text x="{xy[0]}" y="{xy[1]+6}" text-anchor="middle" font-family="Times New Roman" font-size="21">{escape(label)}</text>')
    node(35,35,320,105,'GitHub Actions','Frontend CI/CD')
    node(455,35,310,105,'Browser','Diner and Staff demo')
    node(35,265,320,105,'Storage static website','$web: HTML, CSS, JavaScript')
    node(455,265,310,105,'Logic Apps Consumption','Five separate CRUD endpoints')
    node(865,265,300,105,'Azure Monitor','Upload metrics and alert rule')
    node(270,535,310,105,'Blob Storage','menu-photos: image bytes')
    node(690,535,310,105,'Cosmos DB','menusnap/photos: metadata')
    arrow([(195,140),(195,265)],'deploy',(195,202))
    arrow([(455,100),(340,265)],'frontend assets',(395,190))
    arrow([(610,140),(610,265)],'signed REST calls',(610,202))
    arrow([(765,317),(865,317)],'metrics',(814,298))
    arrow([(550,370),(425,535)],'image write/delete',(440,448))
    arrow([(675,370),(845,535)],'metadata CRUD',(800,448))
    draw.text((600,688),'Images are read directly by the browser from public Blob URLs.',font=small,fill='#43483e',anchor='mm')
    svg.append('<text x="600" y="694" text-anchor="middle" font-family="Times New Roman" font-size="21">Images are read directly by the browser from public Blob URLs.</text></svg>')
    image.save(ASSETS/'architecture.png')
    (ASSETS/'architecture.svg').write_text(''.join(svg))


def font(run,size=None,bold=None):
    run.font.name=FONT
    run._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),FONT)
    for key in ['asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme']:
        run._element.get_or_add_rPr().rFonts.attrib.pop(qn('w:'+key),None)
    if size:run.font.size=Pt(size)
    if bold is not None:run.bold=bold


def inline(p,text,size=None):
    pattern=re.compile(r'(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)')
    last=0
    for m in pattern.finditer(text):
        if m.start()>last:font(p.add_run(text[last:m.start()]),size)
        if m.group(2):
            rel=p.part.relate_to(m.group(3),RT.HYPERLINK,is_external=True)
            link=OxmlElement('w:hyperlink');link.set(qn('r:id'),rel)
            run=OxmlElement('w:r');pr=OxmlElement('w:rPr')
            rf=OxmlElement('w:rFonts');rf.set(qn('w:ascii'),FONT);rf.set(qn('w:hAnsi'),FONT);pr.append(rf)
            color=OxmlElement('w:color');color.set(qn('w:val'),'174D68');pr.append(color)
            u=OxmlElement('w:u');u.set(qn('w:val'),'single');pr.append(u)
            if size:
                sz=OxmlElement('w:sz');sz.set(qn('w:val'),str(int(size*2)));pr.append(sz)
            run.append(pr);t=OxmlElement('w:t');t.text=m.group(2);run.append(t);link.append(run);p._p.append(link)
        else:
            run=p.add_run(m.group(4) or m.group(5));font(run,size,bold=bool(m.group(4)))
        last=m.end()
    if last<len(text):font(p.add_run(text[last:]),size)


def setup(doc):
    sec=doc.sections[0]
    sec.page_width=Inches(8.5);sec.page_height=Inches(11)
    sec.top_margin=sec.bottom_margin=sec.left_margin=sec.right_margin=Inches(1)
    for name in ['Normal','Title','Heading 1','Heading 2','Heading 3','List Bullet','List Number','Caption','Footer','Header']:
        st=doc.styles[name];st.font.name=FONT;st.font.color.rgb=RGBColor(0,0,0)
        rfonts=st._element.get_or_add_rPr().rFonts
        rfonts.set(qn('w:eastAsia'),FONT)
        for key in ['asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme']:
            rfonts.attrib.pop(qn('w:'+key),None)
        st.font.size=Pt(12)
        st.paragraph_format.line_spacing=1.1;st.paragraph_format.space_after=Pt(6)
    doc.styles['Title'].font.size=Pt(18)
    doc.styles['Title'].paragraph_format.space_after=Pt(10)
    for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):border.set(qn('w:val'),'nil')
    for name,size in [('Heading 1',15),('Heading 2',13),('Heading 3',12)]:
        st=doc.styles[name];st.font.size=Pt(size);st.font.bold=True
        st.paragraph_format.space_before=Pt(12);st.paragraph_format.space_after=Pt(6);st.paragraph_format.keep_with_next=True
    f=sec.footer.paragraphs[0];font(f.add_run('MenuSnap technical handover'),10)
    tab=OxmlElement('w:ptab')
    for k,v in [('alignment','right'),('relativeTo','margin'),('leader','none')]:tab.set(qn('w:'+k),v)
    f.add_run()._r.append(tab)
    field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');f._p.append(field)
    doc.core_properties.author='MenuSnap project'
    doc.core_properties.subject='COM682 technical handover, verified 15 December 2026'


def table(doc,rows):
    cols=len(rows[0]);t=doc.add_table(rows=1,cols=cols);t.style='Table Grid';t.autofit=False
    ratios={2:[.32,.68],3:[.25,.30,.45],4:[.20,.20,.18,.42]}.get(cols,[1/cols]*cols)
    if rows[0][0]=='Repository Actions secret':ratios=[.55,.45]
    for col,ratio in zip(t.columns,ratios):col.width=Inches(6.5*ratio)
    for ri,row in enumerate(rows):
        cells=t.rows[0].cells if ri==0 else t.add_row().cells
        for ci,text in enumerate(row):
            cells[ci].width=Inches(6.5*ratios[ci]);cells[ci].vertical_alignment=0
            p=cells[ci].paragraphs[0];p.paragraph_format.line_spacing=1.0;p.paragraph_format.space_after=Pt(4);p.paragraph_format.space_before=Pt(3)
            inline(p,text,11)
            for run in p.runs:
                if ri==0:run.bold=True
            tcPr=cells[ci]._tc.get_or_add_tcPr();shd=OxmlElement('w:shd');shd.set(qn('w:fill'),'E8ECEF' if ri==0 else ('FAFAFA' if ri%2==0 else 'FFFFFF'));tcPr.append(shd)
        trPr=t.rows[ri]._tr.get_or_add_trPr();no=OxmlElement('w:cantSplit');trPr.append(no)
        if ri==0:
            repeat=OxmlElement('w:tblHeader');trPr.append(repeat)
            for c in cells:c.paragraphs[0].paragraph_format.keep_with_next=True
    # Deliberate light borders, including internal cells.
    borders=OxmlElement('w:tblBorders')
    for side in ['top','left','bottom','right','insideH','insideV']:
        e=OxmlElement('w:'+side);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9D9D9');borders.append(e)
    t._tbl.tblPr.append(borders)
    doc.add_paragraph().paragraph_format.space_after=Pt(0)


def numbering(doc):
    definitions=doc.part.numbering_part.element
    abstract_id=max([int(x.get(qn('w:abstractNumId'))) for x in definitions.findall(qn('w:abstractNum'))]+[-1])+1
    num_id=max([int(x.get(qn('w:numId'))) for x in definitions.findall(qn('w:num'))]+[0])+1
    abstract=OxmlElement('w:abstractNum');abstract.set(qn('w:abstractNumId'),str(abstract_id))
    lvl=OxmlElement('w:lvl');lvl.set(qn('w:ilvl'),'0')
    for tag,value in [('start','1'),('numFmt','decimal'),('lvlText','%1.'),('lvlJc','left')]:
        element=OxmlElement('w:'+tag);element.set(qn('w:val'),value);lvl.append(element)
    abstract.append(lvl);definitions.append(abstract)
    num=OxmlElement('w:num');num.set(qn('w:numId'),str(num_id))
    reference=OxmlElement('w:abstractNumId');reference.set(qn('w:val'),str(abstract_id));num.append(reference);definitions.append(num)
    return num_id


def build(source,destination):
    doc=Document();setup(doc)
    lines=source.read_text().splitlines();i=0;number_id=None
    while i<len(lines):
        line=lines[i].strip()
        if not line:i+=1;number_id=None;continue
        if line.startswith('```'):
            code=[];i+=1
            while i<len(lines) and not lines[i].strip().startswith('```'):code.append(lines[i]);i+=1
            p=doc.add_paragraph();p.paragraph_format.line_spacing=1.0;p.paragraph_format.keep_together=True
            font(p.add_run('\n'.join(code)),10.5);i+=1;continue
        if line.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].strip().startswith('|'):
                cells=[x.strip() for x in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-+:?',x.replace(' ','')) for x in cells):rows.append(cells)
                i+=1
            table(doc,rows);continue
        if line.startswith('Diagram specification:'):
            p=doc.add_paragraph();p.paragraph_format.keep_with_next=True
            p.add_run().add_picture(str(ASSETS/'architecture.png'),width=Inches(6.5))
            p=doc.add_paragraph('Figure 1. Deployed MenuSnap data flow. Frontend deployment and backend workflow updates are separate.',style='Caption')
            for run in p.runs:font(run,10.5)
            i+=1;continue
        heading=re.match(r'^(#{1,4}) (.*)',line)
        if heading:
            level=len(heading.group(1));p=doc.add_paragraph(style='Title' if level==1 else f'Heading {min(level-1,3)}')
            if destination.name.startswith('02-') and heading.group(2).startswith('6. '):p.paragraph_format.page_break_before=True
            inline(p,heading.group(2));i+=1;continue
        bullet=re.match(r'^([-*]|\d+\.) (.*)',line)
        if bullet:
            numbered=bullet.group(1) not in ['-','*']
            p=doc.add_paragraph(style='List Number' if numbered else 'List Bullet')
            if numbered:
                if number_id is None:number_id=numbering(doc)
                numPr=p._p.get_or_add_pPr().get_or_add_numPr()
                numPr.get_or_add_ilvl().val=0;numPr.get_or_add_numId().val=number_id
            inline(p,bullet.group(2));i+=1;continue
        text=[line];i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r'^(#|\||```|[-*] |\d+\. )',lines[i].strip()):text.append(lines[i].strip());i+=1
        p=doc.add_paragraph();inline(p,' '.join(text))
    if destination.name.startswith('05-') and (ASSETS/'mobile-gallery-390.png').exists():
        doc.add_page_break()
        p=doc.add_paragraph(style='Heading 1');inline(p,'Mobile layout exhibit')
        doc.add_paragraph('Actual public-site capture at 390 by 844 pixels. This illustrates layout; the recorded interaction checks, rather than this still image, establish CRUD and persistence.')
        p=doc.add_paragraph();p.alignment=1
        p.add_run().add_picture(str(ASSETS/'mobile-gallery-390.png'),width=Inches(2.6))
        p=doc.add_paragraph('Figure 1. Verified mobile gallery layout, 15 December 2026.',style='Caption')
        for run in p.runs:font(run,10.5)
    doc.save(destination)
    print(destination.name)


if __name__=='__main__':
    architecture()
    mobile=ROOT/'evidence/local/mobile-gallery-390.png'
    if mobile.exists():shutil.copyfile(mobile,ASSETS/'mobile-gallery-390.png')
    for source,destination in FILES:build(ROOT/'docs/handover'/source,OUT/destination)
    with zipfile.ZipFile(OUT/'MenuSnap-Documentation.zip','w',zipfile.ZIP_DEFLATED) as bundle:
        bundle.write(ROOT/'README.md','01-Project-README.md')
        for _,name in FILES:bundle.write(OUT/name,name)
        bundle.write(OUT/'README.md','README.md')
        for file in ASSETS.iterdir():
            if file.is_file():bundle.write(file,'assets/'+file.name)
