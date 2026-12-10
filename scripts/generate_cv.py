"""Generate ATS-friendly, 2-page CV variants from one master content source.

Usage: python3 scripts/generate_cv.py
"""

import os
from xml.sax.saxutils import escape

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

NAME = 'KGOTHATSO NTSANE'
CONTACT = ('Pretoria, South Africa  |  082-844-7650  |  nvisionfactory@gmail.com  |  '
           'linkedin.com/in/kgothatsontsane  |  kgothatso.me')

LINKS = {
    'linkedin.com/in/kgothatsontsane': 'https://linkedin.com/in/kgothatsontsane',
    'kgothatso.me': 'https://kgothatso.me',
    'insight.kgothatso.me': 'https://insight.kgothatso.me',
    'cyberlaw.kgothatso.me': 'https://cyberlaw.kgothatso.me',
    'nvisionfactory@gmail.com': 'mailto:nvisionfactory@gmail.com',
}


def add_link(paragraph, text, url, size, bold=False, color=None):
    part = paragraph.part
    r_id = part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    hyperlink = OxmlElement('w:hyperlink')
    hyperlink.set(qn('r:id'), r_id)
    run = OxmlElement('w:r')
    fonts = OxmlElement('w:rFonts')
    fonts.set(qn('w:ascii'), 'Arial')
    fonts.set(qn('w:hAnsi'), 'Arial')
    run.append(fonts)
    props = OxmlElement('w:rPr')
    sz = OxmlElement('w:sz')
    sz.set(qn('w:val'), str(int(size * 2)))
    props.append(sz)
    if bold:
        b = OxmlElement('w:b')
        props.append(b)
    run.append(props)
    text_el = OxmlElement('w:t')
    text_el.set(qn('xml:space'), 'preserve')
    text_el.text = text
    run.append(text_el)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)
    return hyperlink


def add_text_runs(paragraph, text, size, bold=False, color=None, linkify=True):
    """Plain-text run with optional URL linking; keeps one Arial run style.

    ponytail: docx hyperlink objects need python-docx internals, hence OxmlElement directly
    """
    if not linkify:
        r = paragraph.add_run(text)
        r.bold = bold
        r.font.size = Pt(size)
        if color:
            r.font.color.rgb = RGBColor(*color)
        return
    parts = []
    pattern = '|'.join(sorted(LINKS.keys(), key=len, reverse=True))
    import re
    last = 0
    for m in re.finditer(pattern, text):
        if m.start() > last:
            r = paragraph.add_run(text[last:m.start()])
            r.bold = bold
            r.font.size = Pt(size)
            if color:
                r.font.color.rgb = RGBColor(*color)
        add_link(paragraph, m.group(0), LINKS[m.group(0)], size, bold, color)
        last = m.end()
    if last < len(text):
        r = paragraph.add_run(text[last:])
        r.bold = bold
        r.font.size = Pt(size)
        if color:
            r.font.color.rgb = RGBColor(*color)

PROJECTS = [
    ('Insight — AI-Powered Insider Threat Detection (2026)  |  insight.kgothatso.me',
     'Explainable AI for insider threat detection. Stacking ensemble (RF + XGBoost + LightGBM + '
     'CatBoost via logistic-regression meta-learner), FGSM/PGD adversarial training, SHAP + LIME '
     'dual explainability, MITRE ATT&CK mapping with forensic-ready audit trails.',
     'Python, XGBoost, LightGBM, SHAP, LIME, React'),
    ('CyberLaw Finder — AI-Powered Cybercrime Law Search (2026)  |  cyberlaw.kgothatso.me',
     'Semantic search across South African, US and EU cybercrime statutes. Sentence-transformers NLP '
     'finds relevant law from plain-language incident descriptions without keyword overlap. '
     '96 statutes indexed, 3 jurisdictions.',
     'Next.js, Python, sentence-transformers, AI Search'),
]

EXPERIENCE = [
    ('Full Stack Software Engineer — Backend Focus', 'Nazwo Digital', 'Remote, Johannesburg', '2024 — 2025', [
        'Shipped 5+ production-grade web applications with Python, JavaScript, React and Node.js.',
        'Designed REST APIs and system architecture; worked through design reviews and agile standups.',
        'Containerised services with Docker and used PostgreSQL for relational data modelling.',
        'Owned features end-to-end in a delivery team with shared code review and release responsibility.',
    ]),
    ('Full-Stack Engineer / DevOps', 'Open Mic Productions', 'Southern Africa', '2018 — 2024', [
        'Built and maintained full-stack applications for media and entertainment clients across Southern Africa.',
        'Migrated a monolith to microservices on AWS; cut API response times 25% via query optimisation and caching.',
        'Implemented CI/CD pipelines, Git-based workflows and cloud deployments.',
        'Mentored and paired with junior engineers through code reviews and technical guidance.',
    ]),
    ('System Admin / Web Developer', 'SubbieNet (Pty) Ltd.', 'Pretoria', '2015 — 2017', [
        'Administered Windows/Linux servers and office networks; supported staff across departments.',
        'Reduced ticket resolution time 40% through structured triage and tracking.',
        'Rebuilt the company website with HTML, CSS and JavaScript.',
    ]),
]

EDUCATION = [
    ('BScHons in Computer Science', 'University of Pretoria', '2026'),
    ("Bachelor's Degree in Computing", 'University of South Africa', '2024'),
]

CERTS = [
    ('Google Cybersecurity Professional Certificate', 'Google', '2026'),
    ('Microsoft Azure Developer Associate (AZ-204)', 'Microsoft', '2026'),
    ('Microsoft AI Fundamentals (AI-900)', 'Microsoft', '2026'),
    ('Microsoft Azure Fundamentals (AZ-900)', 'Microsoft', '2025'),
    ('Full Stack Software Engineering (Back End)', 'ALX | Holberton', '2025'),
    ('CompTIA A+ (Mobile Engineering)', 'CompTIA', '2025'),
    ('Asana Workflow Specialist', 'Asana', '2025'),
    ('Google Analytics Certification', 'Google', '2024'),
]

BASE_SKILLS = [
    ('Languages & Frameworks', 'JavaScript (ES6+), TypeScript, Python, React, Node.js, Express.js, '
     'Next.js, C# / ASP.NET, Java / Spring Boot, Angular, HTML5, CSS3'),
    ('Backend & Data', 'REST API design, PostgreSQL, MongoDB, Redis, data modelling, GraphQL, '
     'API integrations, testing (Jest, Vitest), performance optimisation'),
    ('Cloud & DevOps', 'AWS, Azure, Docker, CI/CD pipelines, Git, containers, monitoring, '
     'deployment automation, Linux'),
    ('Additional strengths', 'AI-assisted development (Claude Code, Cursor), agentic coding workflows, '
     'prompt engineering, LLM integration, threat modelling, secure coding, vulnerability management, '
     'incident response, code reviews, mentoring, agile delivery'),
]

VARIANTS = {
    'senior-fullstack': {
        'title': 'Senior Full-Stack Engineer — React / Node.js',
        'summary': 'Full-stack engineer with 7+ years delivering production web applications across '
                   'media, e-commerce and enterprise. Strong JavaScript (ES6+), Node.js/Express and React, '
                   'with TypeScript, Python, REST API design and relational/NoSQL databases. Ships scalable '
                   'features end-to-end — from data model and API to responsive UI — with Docker, AWS/Azure '
                   'and CI/CD. Threat-models before coding, reviews code, and mentors junior developers.',
    },
    'ai-first-fullstack': {
        'title': 'Full Stack Software Engineer — AI-First & Secure Systems',
        'summary': 'Full-stack engineer with 7+ years building and scaling production software, now focused '
                   'on AI-first delivery: orchestrating AI coding agents (Claude Code, Cursor), reviewing and '
                   'debugging generated code, and guiding implementation toward secure, maintainable architecture. '
                   'Hands-on with React, Node.js, Python, TypeScript, cloud deployment and application security. '
                   'Comfortable owning technical decisions, product direction and end-to-end delivery in remote, '
                   'autonomous teams.',
        'skills': [
            ('Languages & Frameworks', 'TypeScript, JavaScript (ES6+), Python, React, Node.js, Express.js, '
             'Next.js, HTML5, CSS3'),
            ('AI & Automation', 'AI-assisted development (Claude Code, Cursor), agentic coding workflows, '
             'LLM integration (XGBoost, SHAP/LIME, sentence-transformers), prompt engineering, RAG pipelines'),
            ('Backend & Data', 'REST API design, PostgreSQL, MongoDB, Redis, testing (Jest, Vitest), '
             'performance optimisation'),
            ('Cloud, DevOps & Security', 'AWS, Azure, Docker, CI/CD pipelines, Git, threat modelling, '
             'secure coding, vulnerability management, monitoring, Linux'),
        ],
    },
    'dotnet-fullstack': {
        'title': 'Senior Full Stack .NET Developer',
        'summary': 'Full-stack engineer with 7+ years across C#/ASP.NET, TypeScript and modern web clients '
                   '(React, Angular, JavaScript, CSS), backed by REST APIs, SQL/NoSQL data and cloud delivery. '
                   'Leads small development teams, breaks requirements into deliverables, conducts code reviews '
                   'and mentors juniors while staying hands-on. Experienced with Agile delivery, testable code '
                   'and automated CI/CD in enterprise environments.',
        'skills': [
            ('Languages & Frameworks', 'C# / ASP.NET, TypeScript, React, Angular, JavaScript (ES6+), '
             'HTML5, CSS3, Node.js'),
            ('Backend & Data', 'REST API design, SQL Server, PostgreSQL, MongoDB, Entity Framework, '
             'testing (Jest, Vitest), performance optimisation'),
            ('Cloud & DevOps', 'Azure, AWS, Docker, CI/CD pipelines, Git, deployment automation, Linux'),
            ('Delivery & Leadership', 'Agile delivery, code reviews, testable code, mentoring, breaking '
             'requirements into deliverables'),
        ],
    },
    'engineering-lead': {
        'title': 'Software Engineering Lead — Hands-On Full Stack',
        'summary': 'Hands-on engineering lead with 7+ years in software development, including team leadership, '
                   'mentoring and delivery ownership. Splits time between coding and allocating work, coaching '
                   'developers, running code reviews and maintaining quality standards. Strong full-stack background '
                   'in APIs, databases and integrations (Java/Spring Boot, React, TypeScript), cloud deployments '
                   'on AWS/Azure, production support and incident resolution. Translates roadmaps into clear '
                   'milestones and communicates risks and progress to management.',
        'skills': [
            ('Languages & Frameworks', 'Java / Spring Boot, TypeScript, React, JavaScript (ES6+), '
             'Python, HTML5, CSS3'),
            ('Backend & Data', 'REST API design, PostgreSQL, MongoDB, system integrations, '
             'testing (Jest, Vitest), performance optimisation'),
            ('Cloud & DevOps', 'AWS, Azure, Docker, CI/CD pipelines, Git, monitoring, observability, '
             'deployment automation, Linux, production support, incident resolution'),
            ('Leadership & Delivery', 'Team leadership, mentoring, code reviews, allocating work, '
             'roadmap-to-milestones planning, Agile delivery'),
        ],
    },
    'ecommerce-fullstack': {
        'title': 'Senior Full-Stack Developer — E-commerce & Scalable Web',
        'summary': 'Senior full-stack developer with 7+ years designing, developing and deploying both frontend '
                   'and backend components for web commerce and client-facing platforms. React and Node.js/Express '
                   'on the front and back, with PostgreSQL/MongoDB, REST APIs, Docker and AWS/Azure. Focused on '
                   'performance, scalability and clean architecture; drives technical decisions, mentors junior '
                   'developers and collaborates with product and design in hybrid teams.',
        'skills': [
            ('Languages & Frameworks', 'React, Node.js/Express, TypeScript, JavaScript (ES6+), '
             'Next.js, HTML5, CSS3'),
            ('Backend & Data', 'REST API design, PostgreSQL, MongoDB, testing (Jest, Vitest), '
             'performance optimisation, scalability, clean architecture'),
            ('Cloud & DevOps', 'AWS, Azure, Docker, CI/CD pipelines, Git, monitoring, '
             'deployment automation, Linux'),
            ('Delivery & Collaboration', 'Product/design collaboration, mentoring, code reviews, '
             'Agile delivery, secure coding'),
        ],
    },
}


FONT = 'Poppins'
FONT_MEDIUM = 'Poppins Medium'


def setup(doc):
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Inches(8.27), Inches(11.69)
    sec.top_margin = sec.bottom_margin = Inches(0.6)
    sec.left_margin = sec.right_margin = Inches(0.7)
    normal = doc.styles['Normal']
    normal.font.name = 'Arial'
    normal.font.size = Pt(10.5)
    normal.paragraph_format.space_after = Pt(2)
    normal.paragraph_format.line_spacing = 1.12


def para(doc, text, size=10.5, bold=False, color=None, before=0, after=2, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)
    if color:
        r.font.color.rgb = RGBColor(*color)
    return p


def heading(doc, text):
    p = para(doc, text.upper(), size=11, color=(0x1F, 0x4E, 0x79), before=6, after=3)
    p.runs[0].font.name = FONT_MEDIUM
    p.paragraph_format.keep_with_next = True


def build(variant_key, spec, path):
    doc = Document()
    setup(doc)
    p = para(doc, NAME, size=22, after=2)
    p.runs[0].font.name = 'Cormorant Garamond SemiBold'
    para(doc, spec['title'], size=11.5, bold=True, color=(0x1F, 0x4E, 0x79), after=2)
    p = para(doc, '')
    p.paragraph_format.space_after = Pt(4)
    add_text_runs(p, CONTACT, 9)

    heading(doc, 'Professional Summary')
    para(doc, spec['summary'])

    heading(doc, 'Core Skills')
    for label, content in spec.get('skills', BASE_SKILLS):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(label + ': ')
        r.bold = True
        r.font.size = Pt(10.5)
        r = p.add_run(content)
        r.font.size = Pt(10.5)

    heading(doc, 'Selected Projects')
    for title, description, stack in PROJECTS:
        p = para(doc, '')
        add_text_runs(p, title, 10.5, bold=True)
        para(doc, description)
        p = para(doc, '')
        r = p.add_run('Stack: ' + stack)
        r.italic = True
        r.font.size = Pt(9.5)

    heading(doc, 'Professional Experience')
    for role, company, location, dates, bullets in EXPERIENCE:
        para(doc, f'{role} | {company}', bold=True)
        p = para(doc, '')
        p.paragraph_format.tab_stops.add_tab_stop(Inches(7.17), WD_TAB_ALIGNMENT.RIGHT)
        r = p.add_run(f'{location}\t{dates}')
        r.font.size = Pt(8)
        r.italic = True
        for b in bullets:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.12
            p.paragraph_format.left_indent = Inches(0.25)
            r = p.add_run('• ' + b)
            r.font.size = Pt(10.5)

    heading(doc, 'Education')
    for name, issuer, year in EDUCATION:
        p = para(doc, '')
        p.paragraph_format.tab_stops.add_tab_stop(Inches(7.17), WD_TAB_ALIGNMENT.RIGHT)
        p.add_run(f'{name} — {issuer}\t{year}').font.size = Pt(10)

    heading(doc, 'Certifications')
    for name, issuer, year in CERTS:
        p = para(doc, '')
        p.paragraph_format.tab_stops.add_tab_stop(Inches(7.17), WD_TAB_ALIGNMENT.RIGHT)
        p.add_run(f'{name} — {issuer}\t{year}').font.size = Pt(10)

    for p in doc.paragraphs:
        for r in p.runs:
            if not r.font.name:
                r.font.name = 'Arial'

    doc.save(path)
    print(path)


FONT_DIR = os.path.join(os.path.dirname(__file__), 'fonts')
pdfmetrics.registerFont(TTFont('Poppins', os.path.join(FONT_DIR, 'Poppins-Regular.ttf')))
pdfmetrics.registerFont(TTFont('Poppins-Medium', os.path.join(FONT_DIR, 'Poppins-Medium.ttf')))
pdfmetrics.registerFontFamily('Poppins', normal='Poppins', bold='Poppins-Medium')
pdfmetrics.registerFont(TTFont('Cormorant SemiBold', os.path.join(FONT_DIR, 'CormorantGaramond-SemiBold.ttf')))

SYSTEM_ARIAL = '/System/Library/Fonts/Supplemental/Arial.ttf'
SYSTEM_ARIAL_BOLD = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
# ponytail: Arial is a guaranteed macOS system font; no fallback branch means
# no stray unembedded Helvetica object in the PDF
pdfmetrics.registerFont(TTFont('Arial', SYSTEM_ARIAL))
pdfmetrics.registerFont(TTFont('Arial-Bold', SYSTEM_ARIAL_BOLD))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='Arial-Bold')
BODY_FONT = 'Arial'

BLUE = HexColor('#1F4E79')
GREY = HexColor('#555555')


def ps(name, size, leading, font=BODY_FONT, before=0, after=2, color=None):
    return ParagraphStyle(name, fontName=font, fontSize=size, leading=leading,
                          alignment=TA_LEFT, spaceBefore=before, spaceAfter=after,
                          textColor=color or HexColor('#000000'))


S_NAME = ps('name', 22, 26, 'Cormorant SemiBold', after=2)
S_TITLE = ps('title', 11.5, 14, BODY_FONT, after=2, color=BLUE)
S_SMALL = ps('small', 9, 11, after=4)
S_BODY = ps('body', 10.5, 13.2)
S_HEAD = ps('head', 11, 13, 'Poppins-Medium', before=6, after=4, color=BLUE)
S_BULLET = ps('bullet', 10.5, 13.2, after=3)
S_META = ps('meta', 8, 10, after=2, color=GREY)
S_LINE = ps('line', 10, 12, after=2)


def med(text, size=None):
    return f'<b>{escape(text)}</b>'


def linkify(text):
    """Wrap known URLs/emails in ReportLab link tags for clickable PDF annotations."""
    import re
    pattern = '|'.join(sorted(LINKS.keys(), key=len, reverse=True))

    def swap(m):
        return f'<link href="{LINKS[m.group(0)]}">{escape(m.group(0))}</link>'

    return re.sub(pattern, swap, escape(text))


def build_pdf(spec, path):
    story = [
        Paragraph(escape(NAME), S_NAME),
        Paragraph(escape(spec['title']), S_TITLE),
        Paragraph(linkify(CONTACT), S_SMALL),
        Paragraph('PROFESSIONAL SUMMARY', S_HEAD),
        Paragraph(escape(spec['summary']), S_BODY),
        Paragraph('CORE SKILLS', S_HEAD),
    ]
    for label, content in spec.get('skills', BASE_SKILLS):
        story.append(Paragraph(med(label + ': ') + escape(content), S_BODY))
    story.append(Paragraph('SELECTED PROJECTS', S_HEAD))
    for title, description, stack in PROJECTS:
        name, sep, url = title.partition('|')
        title_html = med(name.strip() + sep + ' ') + linkify(url.strip()) if sep else med(name.strip())
        story.append(Paragraph(title_html, S_BODY))
        story.append(Paragraph(escape(description), S_BODY))
        story.append(Paragraph(f'<font color="#555555">{escape("Stack: " + stack)}</font>', S_SMALL))
    story.append(Paragraph('PROFESSIONAL EXPERIENCE', S_HEAD))
    for role, company, location, dates, bullets in EXPERIENCE:
        story.append(Paragraph(med(f'{role} | {company}'), S_BODY))
        story.append(Paragraph(escape(f'{location}  |  {dates}'), S_META))
        for b in bullets:
            story.append(Paragraph('• ' + escape(b), S_BULLET))
    for section, rows in (('EDUCATION', EDUCATION), ('CERTIFICATIONS', CERTS)):
        story.append(Paragraph(section, S_HEAD))
        for name, issuer, year in rows:
            story.append(Paragraph(escape(f'{name} — {issuer}  |  {year}'), S_LINE))
    SimpleDocTemplate(path, pagesize=A4, leftMargin=0.7 * inch, rightMargin=0.7 * inch,
                      topMargin=0.6 * inch, bottomMargin=0.6 * inch,
                      title=spec['title'], author=NAME).build(story)
    print(path)


if __name__ == '__main__':
    for key, spec in VARIANTS.items():
        build(key, spec, f'public/cv/{key}.docx')
        build_pdf(spec, f'public/cv/{key}.pdf')
