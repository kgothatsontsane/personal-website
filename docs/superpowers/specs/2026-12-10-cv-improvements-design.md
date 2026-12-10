# CV Improvements — Design

Date: 2026-12-10. Approved choices: Gmail canonical, education without "Expected 2026", per-variant skill keywords, popover CV chooser on site.

## Decisions
- Contact: `nvisionfactory@gmail.com`, `082-844-7650`, Pretoria, `https://` link schemes. No `hire@` cutover.
- Education: `BScHons in Computer Science — University of Pretoria` (also synced in `src/data.js:144`).
- `CORE SKILLS` tailored per variant (not identical): AI-first leads AI/XGBoost/Shap/sentence-transformers; .NET leads C#/ASP.NET/SQL Server; Lead adds Kubernetes/Terraform/GitHub Actions; E-commerce leads performance/API integrations.
- CV chooser popover on `Hero.jsx:278` (`Download CV`) and `Contact.jsx:165`; default = Senior Full-Stack (React/Node). Palette entries + `public/_headers:14` block + `public/sitemap.xml` entries.

## Generator changes (`scripts/generate_cv.py`)
1. Hyperlinks everywhere: docx `w:hyperlink` + ReportLab `<link href>` for LinkedIn, site, project URLs.
2. Force `BODY_FONT='Arial'` (drop bare-Helvetica fallback); verify `pdffonts` all-embedded.
3. `VARIANTS[key]['skills']` override dict; keep master string as fallback.
4. Education line without year phrase; bullet `left_indent=Inches(0.2)`.
5. Balance pages toward ~60/40: heading `spaceBefore` 8→6, `keep_with_next` on headings.

## Verification
- `pdftotext` layout check each PDF: URLs present, bullets `•`, 2 pages.
- `pdffonts`: all embedded, no bare Type1.
- Preview: 5 PDFs 200, chooser opens/closes, palette entries navigate, sitemap lists PDFs.
- `gitleaks detect`, single commit + push, Render auto-deploy, live curl.
