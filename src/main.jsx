import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// fonts are installed with npm, so they load from this site and not from Google
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
