import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import Dashboard, { TestBar } from './Dashboard'
const params=new URLSearchParams(location.search)
const run=params.get('test')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {params.has("dashboard") ? <Dashboard /> : <>{run && run===sessionStorage.getItem("gift.run") && <TestBar run={run}/>}<App /></>}
  </StrictMode>,
)
