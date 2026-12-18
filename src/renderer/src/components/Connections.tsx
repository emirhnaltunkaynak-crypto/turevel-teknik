import { useState } from 'react'

export default function Connections(props: { hasKey: boolean; onChange: () => void }): React.JSX.Element {
  const [key, setKey] = useState('')
  const [status, setStatus] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const save = async (): Promise<void> => {
    if (!key.trim()) return
    setBusy(true)
    try {
      await window.turevel.saveAnthropicKey(key)
      setKey('')
      props.onChange()
      const r = await window.turevel.testAnthropicKey()
      setStatus(r.ok ? { kind: 'ok', text: 'Anahtar kaydedildi ve çalışıyor.' } : { kind: 'err', text: 'Anahtar kaydedildi ama bağlantı kurulamadı: ' + r.error })
    } catch (err) {
      setStatus({ kind: 'err', text: String(err) })
    } finally {
      setBusy(false)
    }
  }

  const test = async (): Promise<void> => {
    setBusy(true)
    const r = await window.turevel.testAnthropicKey()
    setStatus(r.ok ? { kind: 'ok', text: 'Bağlantı çalışıyor.' } : { kind: 'err', text: 'Bağlantı kurulamadı: ' + r.error })
    setBusy(false)
  }

  const remove = async (): Promise<void> => {
    if (!confirm('Anthropic API anahtarı silinsin mi?')) return
    await window.turevel.deleteAnthropicKey()
    props.onChange()
    setStatus({ kind: 'info', text: 'Anahtar silindi.' })
  }

  return (
    <section className="page">
      <h1>Bağlantılar</h1>
      <p className="muted">Model sağlayıcıları ve MCP sunucuları. Anahtarlar bu bilgisayarda şifreli saklanır.</p>

      <div className="card">
        <div className="row-between">
          <h2>Claude (Anthropic)</h2>
          <span className={props.hasKey ? 'badge ok' : 'badge warn'}>{props.hasKey ? 'Bağlı' : 'Bağlı değil'}</span>
        </div>
        <div className="form-row">
          <input
            type="password"
            placeholder={props.hasKey ? 'Yeni anahtarla değiştir' : 'sk-ant-...'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <button className="btn primary" disabled={busy || !key.trim()} onClick={save}>Kaydet</button>
          {props.hasKey && <button className="btn" disabled={busy} onClick={test}>Bağlantıyı test et</button>}
          {props.hasKey && <button className="btn danger" disabled={busy} onClick={remove}>Sil</button>}
        </div>
        {status && <div className={'status ' + status.kind}>{status.text}</div>}
        <p className="muted small">Anahtarı console.anthropic.com adresindeki API Keys sayfasından alabilirsiniz.</p>
      </div>

      <div className="card">
        <div className="row-between"><h2>ChatGPT (OpenAI)</h2><span className="badge info">Faz 1</span></div>
        <p className="muted">Sohbette seçilebilen model ve ikinci görüş.</p>
      </div>
      <div className="card">
        <div className="row-between"><h2>Gemini (Google)</h2><span className="badge info">Faz 1</span></div>
        <p className="muted">Sohbette seçilebilen model, uzun belge okuma ve ikinci görüş.</p>
      </div>
      <div className="card">
        <div className="row-between"><h2>MCP sunucuları</h2><span className="badge info">Faz 1</span></div>
        <p className="muted">Turevel MCP, GitHub ve diğer araçlar buradan eklenecek.</p>
      </div>
    </section>
  )
}
