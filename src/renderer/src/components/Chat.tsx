import { useEffect, useRef, useState } from 'react'
import { CLAUDE_MODELS, DEFAULT_MODEL, type ChatMessage, type Conversation } from '../../../shared/types'
import type { Page } from '../App'

export default function Chat(props: { hasKey: boolean; go: (p: Page) => void }): React.JSX.Element {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [model, setModel] = useState(DEFAULT_MODEL)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const loadList = (): void => {
    window.turevel.listConversations().then(setConversations)
  }
  useEffect(loadList, [])

  useEffect(() => {
    if (activeId === null) {
      setMessages([])
      return
    }
    window.turevel.getMessages(activeId).then(setMessages)
    const conv = conversations.find((c) => c.id === activeId)
    if (conv) setModel(conv.model)
  }, [activeId])

  useEffect(() => window.turevel.onDelta((d) => setStreaming((s) => (s ?? '') + d.text)), [])
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages, streaming])

  const send = async (): Promise<void> => {
    const text = input.trim()
    if (!text || streaming !== null) return
    setError(null)
    setInput('')
    setMessages((m) => [
      ...m,
      { id: -Date.now(), conversationId: activeId ?? 0, role: 'user', content: text, createdAt: '' }
    ])
    setStreaming('')
    try {
      const res = await window.turevel.sendMessage({ conversationId: activeId, text, model })
      if (activeId === null) setActiveId(res.conversationId)
      setMessages(await window.turevel.getMessages(res.conversationId))
      loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message.replace(/^Error invoking remote method '[^']+': /, '') : String(err))
    } finally {
      setStreaming(null)
    }
  }

  const remove = async (id: number): Promise<void> => {
    if (!confirm('Bu sohbet silinsin mi?')) return
    await window.turevel.deleteConversation(id)
    if (activeId === id) setActiveId(null)
    loadList()
  }

  if (!props.hasKey) {
    return (
      <section className="page">
        <h1>Co-work</h1>
        <div className="card notice warn">
          <strong>Claude bağlı değil.</strong> Sohbet için önce Anthropic API anahtarını ekleyin.{' '}
          <button className="btn primary sm" onClick={() => props.go('baglantilar')}>Anahtarı ekle</button>
        </div>
      </section>
    )
  }

  return (
    <section className="chat">
      <div className="chat-list">
        <button className="btn primary block" onClick={() => setActiveId(null)}>Yeni sohbet</button>
        {conversations.length === 0 && <p className="muted small">Henüz sohbet yok. İlk mesajınızı yazın.</p>}
        {conversations.map((c) => (
          <div key={c.id} className={c.id === activeId ? 'conv active' : 'conv'} onClick={() => setActiveId(c.id)}>
            <span className="conv-title">{c.title}</span>
            <button className="icon" title="Sil" onClick={(e) => { e.stopPropagation(); remove(c.id) }}>×</button>
          </div>
        ))}
      </div>
      <div className="chat-main">
        <div className="chat-head">
          <h1>Co-work</h1>
          <select value={model} onChange={(e) => setModel(e.target.value)} disabled={activeId !== null}>
            {CLAUDE_MODELS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="messages">
          {messages.length === 0 && streaming === null && (
            <p className="muted empty">Ne üzerinde çalışalım? Bir soru sorun ya da bir iş verin.</p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={'msg ' + m.role}>{m.content}</div>
          ))}
          {streaming !== null && <div className="msg assistant">{streaming || 'Yazıyor…'}</div>}
          {error && <div className="status err">{error}</div>}
          <div ref={endRef} />
        </div>
        <div className="composer">
          <textarea
            value={input}
            placeholder="Mesajınızı yazın (Enter ile gönderin, Shift+Enter yeni satır)"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
          />
          <button className="btn primary" disabled={!input.trim() || streaming !== null} onClick={send}>Gönder</button>
        </div>
      </div>
    </section>
  )
}
