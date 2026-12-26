import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

if (import.meta.env.DEV) {
  await import('@theatre/core')
  const theatre = await import('@theatre/studio')
  type Studio = typeof theatre.default
  // Vite's CommonJS wrapper can expose Theatre's default export one level deeper.
  const exported = theatre.default as Studio | { default: Studio }
  const studio = 'initialize' in exported ? exported : exported.default
  await studio.initialize()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
