import { useEffect, useState } from 'react'
import type { Page } from '../App'

export default function Dashboard(props: { hasKey: boolean; go: (p: Page) => void }): React.JSX.Element {
  const [count, setCount] = useState(0)
  useEffect(() => {
    window.turevel.listConversations().then((list) => setCount(list.length))
  }, [])

  return (
    <section className="page">
      <h1>Ana panel</h1>
      <p className="muted">Code ve Co-work işlerinin tek merkezi.</p>
      {!props.hasKey && (
        <div className="card notice warn">
          <strong>Claude bağlı değil.</strong> Sohbeti kullanmak için Anthropic API anahtarını ekleyin.{' '}
          <button className="btn primary sm" onClick={() => props.go('baglantilar')}>
            Anahtarı ekle
          </button>
        </div>
      )}
      <div className="grid">
        <div className="card stat">
          <div className="stat-value">{count}</div>
          <div className="muted">Sohbet</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{props.hasKey ? 1 : 0} / 3</div>
          <div className="muted">Bağlı model (Claude, ChatGPT, Gemini)</div>
        </div>
        <div className="card stat">
          <div className="stat-value">0</div>
          <div className="muted">MCP bağlantısı</div>
        </div>
      </div>
      <div className="card">
        <h2>Yol haritası</h2>
        <ul className="roadmap">
          <li><span className="badge ok">Şimdi</span> Faz 0: Masaüstü iskeleti ve Claude sohbeti</li>
          <li><span className="badge info">Sırada</span> Faz 1: ChatGPT, Gemini, Turevel MCP ve projeler</li>
          <li><span className="badge info">Sonra</span> Faz 2: Code çalışma alanı</li>
          <li><span className="badge info">Sonra</span> Faz 3: Co-work, raporlar ve zamanlanmış görevler</li>
        </ul>
      </div>
    </section>
  )
}
