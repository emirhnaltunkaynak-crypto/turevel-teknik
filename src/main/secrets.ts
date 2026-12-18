import { safeStorage } from 'electron'
import { deleteSetting, getSetting, setSetting } from './db'

// API anahtarları Windows'ta DPAPI ile (Electron safeStorage) şifrelenip
// yerel veritabanında saklanır; düz metin olarak diske yazılmaz.
const PREFIX = 'secret:'

export function saveSecret(name: string, value: string): void {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error('Bu bilgisayarda şifreli saklama kullanılamıyor.')
  }
  setSetting(PREFIX + name, safeStorage.encryptString(value).toString('base64'))
}

export function readSecret(name: string): string | null {
  const stored = getSetting(PREFIX + name)
  if (!stored) return null
  return safeStorage.decryptString(Buffer.from(stored, 'base64'))
}

export function hasSecret(name: string): boolean {
  return getSetting(PREFIX + name) !== null
}

export function deleteSecret(name: string): void {
  deleteSetting(PREFIX + name)
}
