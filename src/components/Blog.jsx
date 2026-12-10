import { useMemo, useState } from 'react'
import { m } from 'framer-motion'
import { blogPosts, MEMES } from '../researchData'
import BlogMeme from './BlogMeme'

const child = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

function fmtDate(d) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' })
}

function PostCard({ p, index, featured, openIds, setOpenIds }) {
  const isOpen = openIds.has(p.id)
  const toggle = () => {
    setOpenIds(prev => {
      const next = new Set(prev)
      if (next.has(p.id)) next.delete(p.id)
      else next.add(p.id)
      return next
    })
  }
  return (
    <m.article className={`blog-item${featured ? ' blog-featured' : ''}`} variants={child}>
      <h3 className="blog-heading">
        <button
          className="blog-head"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={`blog-body-${p.id}`}
        >
          <span className="blog-head-main">
            <span className="blog-head-meta">
              <span className="blog-tag">{p.tag}</span>
              <span className="blog-date">{fmtDate(p.date)}</span>
              <span className="blog-mins">{p.readMins} min</span>
            </span>
            <span className="blog-title">{p.title}</span>
            <span className="blog-excerpt">{p.excerpt}</span>
          </span>
          <span className={`blog-chevron${isOpen ? ' open' : ''}`} aria-hidden="true" />
        </button>
      </h3>
      <BlogMeme meme={MEMES[p.id]} index={index} />
      {isOpen && (
        <div className="blog-body" id={`blog-body-${p.id}`}>
          {p.body.map((para, i) => <p key={i}>{para}</p>)}
          <div className="blog-end">— KG</div>
        </div>
      )}
    </m.article>
  )
}

export default function Blog() {
  const [openIds, setOpenIds] = useState(() => new Set())
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('All')
  const [year, setYear] = useState('All')
  const [order, setOrder] = useState('newest')
  const posts = useMemo(() => [...blogPosts].sort((a, b) => b.date.localeCompare(a.date)), [])
  const tags = useMemo(() => ['All', ...new Set(posts.map(p => p.tag))], [posts])
  const years = useMemo(() => ['All', ...[...new Set(posts.map(p => p.date.slice(0, 4)))].sort().reverse()], [posts])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = posts.filter(p =>
      (tag === 'All' || p.tag === tag) &&
      (year === 'All' || p.date.startsWith(year)) &&
      (!q || (p.title + ' ' + p.excerpt + ' ' + p.body.join(' ')).toLowerCase().includes(q))
    )
    if (order === 'oldest') list = [...list].reverse()
    return list
  }, [posts, query, tag, year, order])

  return (
    <m.section
      id="blog"
      className="section"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
      initial={false}
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
    >
      <m.div className="section-label" variants={child}>// DISPATCHES</m.div>
      <m.h1 className="section-title" variants={child}>
        Field <span>Notes</span>
      </m.h1>

      <m.p className="blog-intro" variants={child}>
        Opinions earned the hard way, on production systems — backend, devops, security,
        forensics and the occasional heresy. I change my mind when the logs do.
      </m.p>

      <m.div className="blog-board" variants={child}>
        <div className="blog-toolbar" role="search">
          <input
            className="blog-search"
            type="search"
            placeholder="Search articles…"
            aria-label="Search articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="blog-filter" aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)}>
            {tags.map(t => <option key={t} value={t}>{t === 'All' ? 'All tags' : t}</option>)}
          </select>
          <select className="blog-filter" aria-label="Filter by year" value={year} onChange={(e) => setYear(e.target.value)}>
            {years.map(y => <option key={y} value={y}>{y === 'All' ? 'All years' : y}</option>)}
          </select>
          <div className="blog-order" role="group" aria-label="Sort order">
            {['newest', 'oldest'].map(o => (
              <button
                key={o}
                className={`blog-order-btn${order === o ? ' active' : ''}`}
                aria-pressed={order === o}
                onClick={() => setOrder(o)}
              >
                {o === 'newest' ? 'Newest ↓' : 'Oldest ↑'}
              </button>
            ))}
          </div>
          <span className="blog-count" aria-live="polite">{filtered.length} of {posts.length} articles</span>
        </div>
        {filtered.length === 0 ? (
          <p className="blog-empty">No articles match — clear the search or pick another tag/year.</p>
        ) : (
          <>
            {order === 'newest' && tag === 'All' && year === 'All' && !query.trim() ? (
              <>
                <PostCard p={filtered[0]} index={0} featured openIds={openIds} setOpenIds={setOpenIds} />
                <div className="blog-grid">
                  {filtered.slice(1).map((p, i) => (
                    <PostCard key={p.id} p={p} index={i + 1} openIds={openIds} setOpenIds={setOpenIds} />
                  ))}
                </div>
              </>
            ) : (
              <div className="blog-grid">
                {filtered.map((p, i) => (
                  <PostCard key={p.id} p={p} index={i} openIds={openIds} setOpenIds={setOpenIds} />
                ))}
              </div>
            )}
          </>
        )}
      </m.div>
    </m.section>
  )
}
