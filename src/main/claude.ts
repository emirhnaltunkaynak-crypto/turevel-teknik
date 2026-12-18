import Anthropic from '@anthropic-ai/sdk'
import type { WebContents } from 'electron'
import { addMessage, createConversation, getMessages } from './db'
import { readSecret } from './secrets'
import type { SendResult } from '../shared/types'

const SYSTEM_PROMPT =
  'Sen Turevel Teknik içinde çalışan bir yardımcısın. Turevel bir tur ve etkinlik firmasıdır. ' +
  'Kullanıcıya Türkçe, sade ve kısa cevap ver.'

function client(): Anthropic {
  const apiKey = readSecret('anthropic')
  if (!apiKey) throw new Error('Önce Bağlantılar ekranından Anthropic API anahtarını ekleyin.')
  return new Anthropic({ apiKey })
}

export async function testKey(): Promise<{ ok: boolean; error?: string }> {
  try {
    await client().models.list({ limit: 1 })
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function sendMessage(
  sender: WebContents,
  input: { conversationId: number | null; text: string; model: string }
): Promise<SendResult> {
  const text = input.text.trim()
  if (!text) throw new Error('Boş mesaj gönderilemez.')
  const anthropic = client()

  const conversationId = input.conversationId ?? createConversation(text.slice(0, 60), input.model)
  addMessage(conversationId, 'user', text)

  const history = getMessages(conversationId).map((m) => ({ role: m.role, content: m.content }))

  const stream = anthropic.messages.stream({
    model: input.model,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: history
  })
  stream.on('text', (delta) => {
    if (!sender.isDestroyed()) sender.send('chat:delta', { conversationId, text: delta })
  })

  const answer = await stream.finalText()
  const message = addMessage(conversationId, 'assistant', answer)
  return { conversationId, message }
}
