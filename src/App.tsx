import { useState } from 'react'
import Home from './pages/Home'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import { useSmokingData } from './hooks/useSmokingData'
import './App.css'

type Tab = 'home' | 'stats' | 'settings'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const { data, logSmoke, setTarget } = useSmokingData()

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-logo">🚬</span>
        <span className="app-title">CigTracker</span>
      </header>

      <main className="app-main">
        {tab === 'home' && <Home data={data} logSmoke={logSmoke} />}
        {tab === 'stats' && <Stats data={data} />}
        {tab === 'settings' && <Settings data={data} setTarget={setTarget} />}
      </main>

      <nav className="app-nav">
        <button className={`nav-btn ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
          <span className="nav-icon">🏠</span>
          <span className="nav-label">Home</span>
        </button>
        <button className={`nav-btn ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
          <span className="nav-icon">📊</span>
          <span className="nav-label">Stats</span>
        </button>
        <button className={`nav-btn ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          <span className="nav-icon">⚙️</span>
          <span className="nav-label">Settings</span>
        </button>
      </nav>
    </div>
  )
}
