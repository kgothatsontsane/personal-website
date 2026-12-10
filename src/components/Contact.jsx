import { useState, useRef } from 'react'
import { m } from 'framer-motion'
import { contactInfo } from '../data'
import { storage } from '../storage'

const stagger = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.1 } },
}

const child = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

const projectTypes = [
  { value: '', label: 'Select project type' },
  { value: 'web', label: 'Web Application' },
  { value: 'mobile', label: 'Mobile App' },
  { value: 'api', label: 'API / Backend' },
  { value: 'fullstack', label: 'Full-Stack Build' },
  { value: 'consult', label: 'Consulting / Code Review' },
  { value: 'contract', label: 'Contract Role' },
  { value: 'other', label: 'Other' },
]

const budgets = [
  { value: '', label: 'Select budget range' },
  { value: '<5k', label: '< R50k' },
  { value: '5-15k', label: 'R50k - R150k' },
  { value: '15-50k', label: 'R150k - R500k' },
  { value: '50k+', label: 'R500k+' },
  { value: 'equity', label: 'Equity / Deferred' },
  { value: 'discuss', label: 'Open to discuss' },
]

const timelines = [
  { value: '', label: 'Select timeline' },
  { value: 'asap', label: 'ASAP' },
  { value: '1m', label: 'Within 1 month' },
  { value: '3m', label: '1-3 months' },
  { value: '6m', label: '3-6 months' },
  { value: 'flex', label: 'Flexible' },
]

const RATE_LIMIT_MS = 60_000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitize(v) {
  return v.replace(/[<>]/g, '').trim().slice(0, 2000)
}

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [invalidField, setInvalidField] = useState(null)
  const [form, setForm] = useState({
    name: '', email: '', company: '', type: '', budget: '', timeline: '', message: '', website: ''
  })
  const lastSubmitRef = useRef(0)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError('')
    if (invalidField === e.target.name) setInvalidField(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setInvalidField(null)

    // Honeypot — bots fill hidden field
    if (form.website) {
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 4000)
      return
    }

    // Rate limit — 1 per 60s
    const now = Date.now()
    const last = Number(storage.get('contact_last') || 0)
    if (now - last < RATE_LIMIT_MS || now - lastSubmitRef.current < RATE_LIMIT_MS) {
      setError('Please wait a minute before sending another message.')
      return
    }

    const name = sanitize(form.name)
    const email = form.email.trim()
    const message = sanitize(form.message)

    const fail = (field, text) => {
      setError(text)
      setInvalidField(field)
      document.getElementById(field)?.focus()
      return true
    }
    if (name.length < 2 && fail('name', 'Please enter your full name.')) return
    if (!EMAIL_RE.test(email) && fail('email', 'Please enter a valid email address.')) return
    if (message.length < 10 && fail('message', 'Please add a bit more detail (at least 10 characters).')) return

    // Build mailto — works with Zoho/Gmail, no backend needed
    // TODO: replace with fetch to Zoho/Resend/Formspree when hire@kgothatso.me is live
    const to = contactInfo.email
    const subject = `Portfolio inquiry: ${form.type || 'General'} — ${name}`
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      form.company ? `Company: ${sanitize(form.company)}` : null,
      form.type ? `Project type: ${form.type}` : null,
      form.budget ? `Budget: ${form.budget}` : null,
      form.timeline ? `Timeline: ${form.timeline}` : null,
      '',
      message,
    ].filter(Boolean)
    const body = bodyLines.join('\n')
    const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

    lastSubmitRef.current = now
    storage.set('contact_last', String(now))

    // Open mail client
    window.location.href = mailto

    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setForm({ name: '', email: '', company: '', type: '', budget: '', timeline: '', message: '', website: '' })
    }, 4000)
  }

  return (
    <m.section
      id="contact"
      className="section contact-section"
      variants={stagger}
      initial="visible"
    >
      <div className="contact-layout">
        <m.div className="contact-left" variants={child}>
          <h1 className="contact-title">
            Let's <span>Talk</span>
          </h1>
          <p className="contact-intro">
            Tell me about the problem you're solving — I'll tell you if I can help.
          </p>

          <div className="contact-options">
            <a className="contact-option" href={`mailto:${contactInfo.email}`}>
              <span className="contact-option-num">01</span>
              <div className="contact-option-text">
                <div className="contact-option-title">Send Email</div>
                <div className="contact-option-sub">Direct, no form required</div>
              </div>
            </a>
            {contactInfo.linkedin && (
              <a className="contact-option" href={`https://${contactInfo.linkedin}`} target="_blank" rel="noopener noreferrer">
                <span className="contact-option-num">02</span>
                <div className="contact-option-text">
                  <div className="contact-option-title">LinkedIn</div>
                  <div className="contact-option-sub">Connect professionally</div>
                </div>
              </a>
            )}
            <div className="contact-option contact-cv" tabIndex={0}>
              <span className="contact-option-num">03</span>
              <div className="contact-option-text">
                <div className="contact-option-title">Download CV</div>
                <div className="contact-option-sub">Pick the version for your role</div>
              </div>
              <div className="contact-cv-menu" role="menu" aria-label="Download CV by role">
                <a role="menuitem" href="/kgothatso-ntsane-resume.pdf" download>Senior Full-Stack (React/Node)</a>
                <a role="menuitem" href="/cv/ai-first-fullstack.pdf" download>AI-First Full Stack</a>
                <a role="menuitem" href="/cv/dotnet-fullstack.pdf" download>.NET Full Stack</a>
                <a role="menuitem" href="/cv/engineering-lead.pdf" download>Engineering Lead</a>
                <a role="menuitem" href="/cv/ecommerce-fullstack.pdf" download>E-commerce Full Stack</a>
              </div>
            </div>
            <a className="contact-option" href="tel:+27828447650">
              <span className="contact-option-num">04</span>
              <div className="contact-option-text">
                <div className="contact-option-title">Schedule a Call</div>
                <div className="contact-option-sub">Phone or video, 30 min</div>
              </div>
            </a>
          </div>

        </m.div>

        <m.div className="contact-right" variants={child}>
          <div className="contact-terminal">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              {/* Honeypot — hidden from users, visible to bots */}
              <div aria-hidden="true" style={{ position: 'absolute', left: '-5000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
              </div>

              <div className="contact-grid">
                <div className="contact-field">
                  <label htmlFor="name">Name <span className="contact-req">*</span></label>
                  <input id="name" name="name" type="text" placeholder="Your full name" value={form.name} onChange={handleChange} required autoComplete="name" maxLength={100} aria-invalid={invalidField === 'name'} aria-describedby={invalidField === 'name' ? 'form-error' : undefined} />
                </div>
                <div className="contact-field">
                  <label htmlFor="email">Email <span className="contact-req">*</span></label>
                  <input id="email" name="email" type="email" placeholder="you@company.com" value={form.email} onChange={handleChange} required autoComplete="email" maxLength={150} inputMode="email" aria-invalid={invalidField === 'email'} aria-describedby={invalidField === 'email' ? 'form-error' : undefined} />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="company">Company / Organisation</label>
                <input id="company" name="company" type="text" placeholder="Optional" value={form.company} onChange={handleChange} autoComplete="organization" maxLength={120} />
              </div>

              <div className="contact-grid">
                <div className="contact-field">
                  <label htmlFor="type">Project Type</label>
                  <select id="type" name="type" value={form.type} onChange={handleChange}>
                    {projectTypes.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div className="contact-field">
                  <label htmlFor="budget">Budget Range</label>
                  <select id="budget" name="budget" value={form.budget} onChange={handleChange}>
                    {budgets.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="timeline">Timeline</label>
                <select id="timeline" name="timeline" value={form.timeline} onChange={handleChange}>
                  {timelines.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="message">Message <span className="contact-req">*</span></label>
                <textarea id="message" name="message" placeholder="Tell me about the project, the problem, the timeline, and what success looks like." rows={5} value={form.message} onChange={handleChange} required maxLength={2000} aria-invalid={invalidField === 'message'} aria-describedby={invalidField === 'message' ? 'form-error' : undefined} />
              </div>

              {error && <div id="form-error" role="alert" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#ff5555', border: '1px solid rgba(255,85,85,0.3)', padding: '8px 10px', borderRadius: '4px' }}>{error}</div>}

              <button type="submit" className="contact-submit" disabled={submitted} aria-live="polite">
                {submitted ? '✓ Opening your email app…' : 'Send Message'}
              </button>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--fg-dim)', marginTop: '8px', lineHeight: 1.5 }}>
                No backend — this opens your email client addressed to {contactInfo.email}.
              </p>
            </form>
          </div>
        </m.div>
      </div>
    </m.section>
  )
}
