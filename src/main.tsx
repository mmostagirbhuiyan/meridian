import React from 'react'
import ReactDOM from 'react-dom/client'
// Import chart config first to ensure ChartJS is configured before any chart components load
import './utils/chartConfig'
import App from './App.tsx'
import './index.css'
import { ThemeProvider } from './contexts/ThemeContext'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)
