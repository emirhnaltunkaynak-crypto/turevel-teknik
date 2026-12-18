import { contextBridge, ipcRenderer } from 'electron'
import type { TurevelApi } from '../shared/types'

const api: TurevelApi = {
  hasAnthropicKey: () => ipcRenderer.invoke('secrets:hasAnthropic'),
  saveAnthropicKey: (key) => ipcRenderer.invoke('secrets:saveAnthropic', key),
  deleteAnthropicKey: () => ipcRenderer.invoke('secrets:deleteAnthropic'),
  testAnthropicKey: () => ipcRenderer.invoke('secrets:testAnthropic'),
  listConversations: () => ipcRenderer.invoke('chat:list'),
  getMessages: (id) => ipcRenderer.invoke('chat:messages', id),
  deleteConversation: (id) => ipcRenderer.invoke('chat:delete', id),
  sendMessage: (input) => ipcRenderer.invoke('chat:send', input),
  onDelta: (cb) => {
    const listener = (_e: unknown, data: { conversationId: number; text: string }): void => cb(data)
    ipcRenderer.on('chat:delta', listener)
    return () => ipcRenderer.removeListener('chat:delta', listener)
  }
}

contextBridge.exposeInMainWorld('turevel', api)
