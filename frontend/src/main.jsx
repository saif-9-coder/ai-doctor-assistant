/**
 * ============================================================================
 * FILE: frontend/src/main.jsx
 * ============================================================================
 * PURPOSE:
 *   Frontend client entry point. Bootstraps the root React 18 application,
 *   attaches it to the DOM container element (#root in index.html), and
 *   imports the global Tailwind CSS stylesheet (index.css).
 * ============================================================================
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
