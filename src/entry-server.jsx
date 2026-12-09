import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { RouteContext } from './router.jsx'

export function render(path) {
  return renderToString(
    <RouteContext.Provider value={path}>
      <App />
    </RouteContext.Provider>,
  )
}
