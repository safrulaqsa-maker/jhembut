export interface ChatSession {
  id: string
  title: string
  messages: any[]
  createdAt: string
  updatedAt: string
  model: string
}

const STORAGE_KEY = 'luxin-chats'
const MAX_CHATS = 50

export function loadChats(): ChatSession[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveChats(chats: ChatSession[]): void {
  if (typeof window === 'undefined') return
  try {
    // Keep only latest MAX_CHATS
    const trimmed = chats.slice(0, MAX_CHATS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch (e) {
    console.error('Failed to save chats:', e)
  }
}

export function createChat(model: string): ChatSession {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    title: 'Percakapan Baru',
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    model,
  }
}

export function updateChatTitle(messages: any[]): string {
  const firstUser = messages.find(m => m.role === 'user')
  if (!firstUser) return 'Percakapan Baru'
  const text = typeof firstUser.content === 'string' 
    ? firstUser.content 
    : firstUser.content.find((p: any) => p.type === 'text')?.text || ''
  return text.slice(0, 40) + (text.length > 40 ? '...' : '')
}

export function deleteChat(chats: ChatSession[], id: string): ChatSession[] {
  return chats.filter(c => c.id !== id)
}
