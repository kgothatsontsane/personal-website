import { StrictMode, Component } from 'react'
import { hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <main id="main" style={{ padding: '4rem 1.5rem', fontFamily: 'var(--font-mono)', color: 'var(--fg)' }}>
          <h1>Something broke.</h1>
          <p>Reload the page, or <a href="/">go home</a>.</p>
        </main>
      )
    }
    return this.props.children
  }
}

hydrateRoot(
  document.getElementById('root'),
  <StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'))
}
performance.mark('app-mounted')
