import { join } from 'node:path'
import { app } from 'electron'
import { DatabaseSync } from 'node:sqlite'
import type { ChatMessage, Conversation, Role } from '../shared/types'

// Electron'un içindeki Node'un yerleşik SQLite modülü kullanılır; derlenmesi gereken yerel modül yoktur.
let db: DatabaseSync | null = null

export function getDb(): DatabaseSync {
  if (db) return db
  db = new DatabaseSync(join(app.getPath('userData'), 'turevel-teknik.db'))
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      model TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `)
  return db
}

export function getSetting(key: string): string | null {
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value ?? null
}

export function setSetting(key: string, value: string): void {
  getDb()
    .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(key, value)
}

export function deleteSetting(key: string): void {
  getDb().prepare('DELETE FROM settings WHERE key = ?').run(key)
}

export function createConversation(title: string, model: string): number {
  const info = getDb().prepare('INSERT INTO conversations (title, model) VALUES (?, ?)').run(title, model)
  return Number(info.lastInsertRowid)
}

export function listConversations(): Conversation[] {
  return getDb()
    .prepare('SELECT id, title, model, created_at AS createdAt FROM conversations ORDER BY id DESC')
    .all() as unknown as Conversation[]
}

export function deleteConversation(id: number): void {
  getDb().prepare('DELETE FROM conversations WHERE id = ?').run(id)
}

export function addMessage(conversationId: number, role: Role, content: string): ChatMessage {
  const info = getDb()
    .prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)')
    .run(conversationId, role, content)
  return getDb()
    .prepare(
      'SELECT id, conversation_id AS conversationId, role, content, created_at AS createdAt FROM messages WHERE id = ?'
    )
    .get(Number(info.lastInsertRowid)) as unknown as ChatMessage
}

export function getMessages(conversationId: number): ChatMessage[] {
  return getDb()
    .prepare(
      'SELECT id, conversation_id AS conversationId, role, content, created_at AS createdAt FROM messages WHERE conversation_id = ? ORDER BY id'
    )
    .all(conversationId) as unknown as ChatMessage[]
}
