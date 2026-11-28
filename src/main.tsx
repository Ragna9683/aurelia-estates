import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/plus-jakarta-sans'
import 'lenis/dist/lenis.css'
import App from './App'
import { homePath } from './routes'
import './styles.css'

const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
if (navigation?.type === 'reload') {
  history.scrollRestoration = 'manual'
  history.replaceState(history.state, '', homePath)
  window.scrollTo({ top: 0, behavior: 'instant' })
}

createRoot(document.getElementById('root')!).render(<App />)
