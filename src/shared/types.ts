export type Role = 'user' | 'assistant'

export interface ChatMessage {
  id: number
  conversationId: number
  role: Role
  content: string
  createdAt: string
}

export interface Conversation {
  id: number
  title: string
  model: string
  createdAt: string
}

export interface ModelOption {
  id: string
  label: string
}

export const CLAUDE_MODELS: ModelOption[] = [
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (dengeli)' },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (en güçlü)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (hızlı, ucuz)' }
]

export const DEFAULT_MODEL = 'claude-sonnet-5-5'

export interface SendResult {
  conversationId: number
  message: ChatMessage
}

export interface TurevelApi {
  hasAnthropicKey(): Promise<boolean>
  saveAnthropicKey(key: string): Promise<void>
  deleteAnthropicKey(): Promise<void>
  testAnthropicKey(): Promise<{ ok: boolean; error?: string }>
  listConversations(): Promise<Conversation[]>
  getMessages(conversationId: number): Promise<ChatMessage[]>
  deleteConversation(conversationId: number): Promise<void>
  sendMessage(input: { conversationId: number | null; text: string; model: string }): Promise<SendResult>
  onDelta(cb: (data: { conversationId: number; text: string }) => void): () => void
}
