import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Laredo from './Laredo'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {location.hash === '#otras' && !document.getElementById('laredo')
      ? <><a href="./" className="block p-3 font-bold text-accent">← Volver a Laredo</a><App /></>
      : <Laredo volver={() => { location.hash = 'otras'; location.reload() }}/>}
  </React.StrictMode>,
)
