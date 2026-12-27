import { createRoot } from 'react-dom/client'
import App from './App'
import './style.css'
import './dialogs.css'
import './study.css'

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Private browsing and embedded web views may not permit persistent caches.
    })
  })
}
