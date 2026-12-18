import { useEffect, useState } from 'react'
import logo from './assets/turevel-tam-logo-beyaz.svg'
import Dashboard from './components/Dashboard'
import Chat from './components/Chat'
import Connections from './components/Connections'
import Placeholder from './components/Placeholder'

export type Page = 'panel' | 'projeler' | 'code' | 'cowork' | 'baglantilar'

const NAV: { id: Page; label: string }[] = [
  { id: 'panel', label: 'Ana panel' },
  { id: 'projeler', label: 'Projeler' },
  { id: 'code', label: 'Code' },
  { id: 'cowork', label: 'Co-work' },
  { id: 'baglantilar', label: 'Bağlantılar' }
]

export default function App(): React.JSX.Element {
  const [page, setPage] = useState<Page>('panel')
  const [hasKey, setHasKey] = useState(false)

  const refreshKey = (): void => {
    window.turevel.hasAnthropicKey().then(setHasKey)
  }
  useEffect(refreshKey, [])

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="Turevel" />
          <span>Teknik</span>
        </div>
        <nav>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? 'nav-item active' : 'nav-item'}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">Sürüm 0.1 · Faz 0</div>
      </aside>
      <main className="content">
        {page === 'panel' && <Dashboard hasKey={hasKey} go={setPage} />}
        {page === 'projeler' && (
          <Placeholder title="Projeler" phase="Faz 1" text="Görevler, sohbetler ve dosyalar projelere bağlanacak." />
        )}
        {page === 'code' && (
          <Placeholder
            title="Code"
            phase="Faz 2"
            text="Bilgisayardaki repolarda ajanla kod yazdırma, değişiklikleri inceleme ve PR açma."
          />
        )}
        {page === 'cowork' && <Chat hasKey={hasKey} go={setPage} />}
        {page === 'baglantilar' && <Connections hasKey={hasKey} onChange={refreshKey} />}
      </main>
    </div>
  )
}
