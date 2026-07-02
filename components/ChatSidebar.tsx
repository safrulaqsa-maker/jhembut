'use client'
import { useState } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'
import {
  Plus, MessageSquare, Trash2, LogOut, LogIn,
  ChevronLeft, ChevronRight, User, Search, X
} from 'lucide-react'
import { ChatSession } from '@/lib/chatStorage'
import { cn } from '@/lib/utils'

interface Props {
  chats: ChatSession[]
  activeChatId: string | null
  onSelectChat: (id: string) => void
  onNewChat: () => void
  onDeleteChat: (id: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export default function ChatSidebar({
  chats, activeChatId, onSelectChat, onNewChat, onDeleteChat, collapsed, onToggleCollapse
}: Props) {
  const { data: session } = useSession()
  const [search, setSearch] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const filtered = chats.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = {
    today: filtered.filter(c => isToday(c.updatedAt)),
    yesterday: filtered.filter(c => isYesterday(c.updatedAt)),
    older: filtered.filter(c => !isToday(c.updatedAt) && !isYesterday(c.updatedAt)),
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (deleteConfirm === id) {
      onDeleteChat(id)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(id)
      setTimeout(() => setDeleteConfirm(null), 3000)
    }
  }

  return (
    <div className={cn(
      'flex flex-col h-full transition-all duration-300 ease-in-out flex-shrink-0',
      collapsed ? 'w-0 overflow-hidden' : 'w-64'
    )} style={{
      background: 'rgba(10, 11, 18, 0.95)',
      borderRight: '1px solid rgba(38, 42, 58, 0.8)',
    }}>

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-dark-border/50">
        <div className="flex items-center gap-2.5">
          {/* Logo mini */}
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #7c4dff, #4fc3bd)',
              boxShadow: '0 0 10px rgba(124,77,255,0.4)',
            }}>
            <span className="text-white text-xs font-bold font-brand">L</span>
          </div>
          <span className="text-sm font-semibold text-white font-brand">Luxin</span>
        </div>
        <button onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-dark-muted hover:text-white hover:bg-white/5 transition-all">
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* New chat button */}
      <div className="p-3">
        <button onClick={onNewChat}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all btn-shine"
          style={{
            background: 'linear-gradient(135deg, rgba(124,77,255,0.2), rgba(79,195,189,0.1))',
            border: '1px solid rgba(124,77,255,0.3)',
            color: '#b8a6ff',
          }}>
          <Plus className="w-4 h-4" />
          Chat Baru
        </button>
      </div>

      {/* Search */}
      {chats.length > 3 && (
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dark-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari chat..."
              className="w-full bg-dark-elevated border border-dark-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-300 placeholder:text-dark-muted focus:outline-none focus:border-luxin-500/50 transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-dark-muted hover:text-white">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto chat-scroll px-2 pb-2">
        {chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center px-4">
            <MessageSquare className="w-8 h-8 text-dark-border mb-2" />
            <p className="text-xs text-dark-muted">Belum ada chat</p>
          </div>
        ) : (
          <>
            <ChatGroup label="Hari Ini" chats={grouped.today} activeChatId={activeChatId}
              onSelect={onSelectChat} onDelete={handleDelete} deleteConfirm={deleteConfirm} />
            <ChatGroup label="Kemarin" chats={grouped.yesterday} activeChatId={activeChatId}
              onSelect={onSelectChat} onDelete={handleDelete} deleteConfirm={deleteConfirm} />
            <ChatGroup label="Lebih Lama" chats={grouped.older} activeChatId={activeChatId}
              onSelect={onSelectChat} onDelete={handleDelete} deleteConfirm={deleteConfirm} />
          </>
        )}
      </div>

      {/* User section */}
      <div className="p-3 border-t border-dark-border/50">
        {session ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl">
              {session.user?.image ? (
                <img src={session.user.image} alt="avatar" className="w-7 h-7 rounded-full ring-1 ring-luxin-500/40" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-luxin-600/30 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-luxin-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{session.user?.name}</p>
                <p className="text-xs text-dark-muted truncate">{session.user?.email}</p>
              </div>
            </div>
            <button onClick={() => signOut({ callbackUrl: '/login' })}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-dark-muted hover:text-red-400 hover:bg-red-950/20 transition-all font-mono">
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        ) : (
          <button onClick={() => signIn('google')}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-luxin-300 hover:bg-luxin-900/20 border border-dark-border hover:border-luxin-500/40 transition-all">
            <LogIn className="w-3.5 h-3.5" />
            Masuk dengan Google
          </button>
        )}
      </div>
    </div>
  )
}

function ChatGroup({ label, chats, activeChatId, onSelect, onDelete, deleteConfirm }: any) {
  if (chats.length === 0) return null
  return (
    <div className="mb-3">
      <p className="text-xs text-dark-muted font-mono uppercase tracking-wider px-2 py-1.5">{label}</p>
      {chats.map((chat: ChatSession) => (
        <button
          key={chat.id}
          onClick={() => onSelect(chat.id)}
          className={cn(
            'group w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-all mb-0.5',
            activeChatId === chat.id
              ? 'bg-luxin-900/30 border border-luxin-500/25'
              : 'hover:bg-white/5 border border-transparent'
          )}
        >
          <MessageSquare className={cn('w-3.5 h-3.5 flex-shrink-0', activeChatId === chat.id ? 'text-luxin-400' : 'text-dark-muted')} />
          <span className={cn('flex-1 text-xs truncate', activeChatId === chat.id ? 'text-slate-200' : 'text-slate-400')}>
            {chat.title}
          </span>
          <button
            onClick={(e) => onDelete(e, chat.id)}
            className={cn(
              'opacity-0 group-hover:opacity-100 p-1 rounded-lg transition-all flex-shrink-0',
              deleteConfirm === chat.id
                ? 'opacity-100 text-red-400 bg-red-950/30'
                : 'text-dark-muted hover:text-red-400'
            )}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </button>
      ))}
    </div>
  )
}

function isToday(dateStr: string) {
  const d = new Date(dateStr)
  const now = new Date()
  return d.toDateString() === now.toDateString()
}

function isYesterday(dateStr: string) {
  const d = new Date(dateStr)
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return d.toDateString() === yesterday.toDateString()
}
