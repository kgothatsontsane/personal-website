import fs from 'node:fs'
import path from 'node:path'

const { render } = await import('../dist-ssr/entry-server.js')

const dist = path.resolve('dist')
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

const PAGES = {
  '/': ['Kgothatso Ntsane — AI First - Full-Stack Engineer', 'https://kgothatso.me/', 'AI First - Full-Stack Engineer with 7+ years across React, Node.js, TypeScript, Python, cloud and security.'],
  '/about': ['About — Kgothatso Ntsane', 'https://kgothatso.me/about', 'About Kgothatso Ntsane: self-taught engineer, security-minded full-stack development, Honours research and certifications.'],
  '/research': ['Research — Kgothatso Ntsane', 'https://kgothatso.me/research', 'Applied research in digital forensics, explainable AI and insider-threat detection by Kgothatso Ntsane.'],
  '/projects': ['Projects — Kgothatso Ntsane', 'https://kgothatso.me/projects', 'Selected projects: AI-powered insider threat detection and cybercrime law search.'],
  '/blog': ['Blog — Kgothatso Ntsane', 'https://kgothatso.me/blog', 'Notes on full-stack engineering, security, AI, databases and shipping software that holds up.'],
  '/contact': ['Contact — Kgothatso Ntsane', 'https://kgothatso.me/contact', 'Contact Kgothatso Ntsane for full-stack engineering, security and AI work.'],
}

function put(html, pattern, value) {
  return pattern.test(html) ? html.replace(pattern, value) : html
}

for (const [route, [title, url, description]] of Object.entries(PAGES)) {
  const set = (tag, id, attr = 'content') => new RegExp(`(<${tag}[^>]*${id}[^>]*${attr}=")[^"]*(")`)
  let html = template.replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`)
  html = put(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
  html = put(html, set('meta', 'name="description"'), `$1${description}$2`)
  html = put(html, set('link', 'rel="canonical"', 'href'), `$1${url}$2`)
  html = put(html, set('meta', 'property="og:title"'), `$1${title}$2`)
  html = put(html, set('meta', 'property="og:description"'), `$1${description}$2`)
  html = put(html, set('meta', 'property="og:url"'), `$1${url}$2`)
  html = put(html, set('meta', 'name="twitter:title"'), `$1${title}$2`)
  html = put(html, set('meta', 'name="twitter:description"'), `$1${description}$2`)
  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html)
  console.log(out)
}
fs.writeFileSync(path.join(dist, '404.html'), fs.readFileSync(path.join(dist, 'index.html')))
