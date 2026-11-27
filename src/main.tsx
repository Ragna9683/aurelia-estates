import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/plus-jakarta-sans'
import 'lenis/dist/lenis.css'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)
