'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import {
  MessageSquare, ImageIcon, Settings, Code2,
  Menu, X, Zap, ChevronRight, Sparkles,
  Sun, Moon, Monitor, PanelLeft
} from 'lucide-react'
import AnimatedBackground from '@/components/AnimatedBackground'
import ChatInterface from '@/components/ChatInterface'
import ImageGenPanel from '@/components/ImageGenPanel'
import SettingsPanel from '@/components/SettingsPanel'
import ModelSelector from '@/components/ModelSelector'
import ChatSidebar from '@/components/ChatSidebar'
import { ChatSettings, AppMode } from '@/lib/types'
import { ChatSession, loadChats, saveChats, createChat, updateChatTitle, deleteChat } from '@/lib/chatStorage'
import { cn } from '@/lib/utils'

type Theme = 'dark' | 'light' | 'system'

const DEFAULT_SETTINGS: ChatSettings = {
  model: 'groq-llama-3.3-70b',
  temperature: 0.7,
  maxTokens: 8192,
  systemPrompt: '',
  streamEnabled: true,
  enableWebSearch: true,
}

const NAV_ITEMS: Array<{ id: AppMode; icon: any; label: string; color: string }> = [
  { id: 'chat', icon: MessageSquare, label: 'Chat', color: '#7c4dff' },
  { id: 'image-gen', icon: ImageIcon, label: 'Image Gen', color: '#4fc3bd' },
  { id: 'code', icon: Code2, label: 'Kode', color: '#60a5fa' },
]

export default function HomePage() {
  const { data: session } = useSession()
  const [mode, setMode] = useState<AppMode>('chat')
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [hasAnyKey, setHasAnyKey] = useState<boolean | null>(null)
  const [mounted, setMounted] = useState(false)
  const [theme, setTheme] = useState<Theme>('dark')
  const [showThemeMenu, setShowThemeMenu] = useState(false)

  // Chat history
  const [chats, setChats] = useState<ChatSession[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [activeMessages, setActiveMessages] = useState<any[]>([])

  useEffect(() => {
    setMounted(true)
    // Load settings
    try {
      const savedSettings = localStorage.getItem('luxin-settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed.model && !parsed.model.includes('-')) parsed.model = 'groq-llama-3.3-70b'
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      }
      // Load theme
      const savedTheme = localStorage.getItem('luxin-theme') as Theme
      if (savedTheme) setTheme(savedTheme)
      // Load chats
      const savedChats = loadChats()
      setChats(savedChats)
      if (savedChats.length > 0) {
        setActiveChatId(savedChats[0].id)
        setActiveMessages(savedChats[0].messages)
      }
    } catch (e) {}
    checkProviders()
  }, [])

  // Apply theme to document
  useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = theme === 'dark' || (theme === 'system' && prefersDark)
    root.classList.toggle('light', !isDark)
  }, [theme, mounted])

  const checkProviders = async () => {
    try {
      const res = await fetch('/api/models')
      const data = await res.json()
      setHasAnyKey(!!data.hasAnyKey)
    } catch { setHasAnyKey(false) }
  }

  const handleSaveSettings = (s: ChatSettings) => {
    setSettings(s)
    localStorage.setItem('luxin-settings', JSON.stringify(s))
  }

  const handleThemeChange = (t: Theme) => {
    setTheme(t)
    localStorage.setItem('luxin-theme', t)
    setShowThemeMenu(false)
  }

  const handleNewChat = useCallback(() => {
    const chat = createChat(settings.model)
    const updated = [chat, ...chats]
    setChats(updated)
    saveChats(updated)
    setActiveChatId(chat.id)
    setActiveMessages([])
    setMode('chat')
    setMobileSidebar(false)
  }, [chats, settings.model])

  const handleSelectChat = useCallback((id: string) => {
    const chat = chats.find(c => c.id === id)
    if (chat) {
      setActiveChatId(id)
      setActiveMessages(chat.messages)
      setMode('chat')
      setMobileSidebar(false)
    }
  }, [chats])

  const handleDeleteChat = useCallback((id: string) => {
    const updated = deleteChat(chats, id)
    setChats(updated)
    saveChats(updated)
    if (activeChatId === id) {
      if (updated.length > 0) {
        setActiveChatId(updated[0].id)
        setActiveMessages(updated[0].messages)
      } else {
        setActiveChatId(null)
        setActiveMessages([])
      }
    }
  }, [chats, activeChatId])

  const handleMessagesUpdate = useCallback((messages: any[]) => {
    if (!activeChatId) return
    const title = updateChatTitle(messages)
    const updated = chats.map(c =>
      c.id === activeChatId
        ? { ...c, messages, title, updatedAt: new Date().toISOString() }
        : c
    )
    // Move active chat to top
    const active = updated.find(c => c.id === activeChatId)
    const rest = updated.filter(c => c.id !== activeChatId)
    const sorted = active ? [active, ...rest] : updated
    setChats(sorted)
    saveChats(sorted)
    setActiveMessages(messages)
  }, [activeChatId, chats])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7c4dff, #4fc3bd)', boxShadow: '0 0 30px rgba(124,77,255,0.4)' }}>
            <span className="text-2xl font-bold text-white font-brand">L</span>
          </div>
          <div className="w-6 h-1 bg-gradient-to-r from-luxin-500 to-aqua-400 rounded-full animate-pulse" />
        </div>
      </div>
    )
  }

  const themeIcons = { dark: Moon, light: Sun, system: Monitor }
  const ThemeIcon = themeIcons[theme]

  return (
    <div className="h-screen bg-dark-bg text-slate-200 flex overflow-hidden">
      <AnimatedBackground />

      {/* Desktop Sidebar */}
      <div className="hidden md:block relative z-20">
        <ChatSidebar
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          collapsed={!sidebarOpen}
          onToggleCollapse={() => setSidebarOpen(o => !o)}
        />
      </div>

      {/* Sidebar collapsed toggle */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 items-center justify-center rounded-xl glass border border-dark-border text-dark-muted hover:text-white transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Mobile sidebar overlay */}
      {mobileSidebar && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMobileSidebar(false)}>
          <div className="absolute inset-0 bg-dark-bg/70 backdrop-blur-sm" />
          <div className="absolute top-0 left-0 bottom-0 w-72 z-50" onClick={e => e.stopPropagation()}
            style={{ animation: 'slideInRight 0.2s ease' }}>
            <ChatSidebar
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
              onDeleteChat={handleDeleteChat}
              collapsed={false}
              onToggleCollapse={() => setMobileSidebar(false)}
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* Header */}
        <header className="flex-shrink-0 border-b border-dark-border/50 relative z-30"
          style={{ background: 'rgba(8,9,15,0.85)', backdropFilter: 'blur(20px)' }}>
          <div className="flex items-center gap-2 px-3 h-13 py-2">

            {/* Mobile menu */}
            <button onClick={() => setMobileSidebar(true)}
              className="md:hidden p-2 rounded-lg text-dark-muted hover:text-white hover:bg-white/5 transition-all">
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #7c4dff, #4fc3bd)',
                  boxShadow: '0 0 12px rgba(124,77,255,0.4)',
                }}>
                <span className="text-white text-xs font-bold font-brand">L</span>
              </div>
              <span className="font-bold font-brand text-sm gradient-text-brand hidden sm:block">Luxin Asisten</span>
            </div>

            {/* Nav */}
            <nav className="hidden sm:flex items-center gap-0.5 ml-3">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => setMode(item.id)}
                    className={cn(
                      'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all',
                      active ? 'text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    )}
                    style={active ? {
                      background: item.color + '18',
                      border: `1px solid ${item.color}35`,
                      color: item.color,
                    } : {}}>
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                )
              })}
            </nav>

            <div className="ml-auto flex items-center gap-1.5">
              {/* API status */}
              <div className={cn(
                'hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono',
                hasAnyKey ? 'text-green-400 bg-green-950/25 border border-green-900/40' : 'text-red-400 bg-red-950/25 border border-red-900/40'
              )}>
                <Zap className="w-3 h-3" />
                {hasAnyKey === null ? '...' : hasAnyKey ? 'Online' : 'No Key'}
              </div>

              {/* Theme toggle */}
              <div className="relative">
                <button onClick={() => setShowThemeMenu(o => !o)}
                  className="p-2 rounded-lg text-dark-muted hover:text-white hover:bg-white/5 transition-all">
                  <ThemeIcon className="w-4 h-4" />
                </button>
                {showThemeMenu && (
                  <div className="absolute right-0 top-full mt-1 glass-strong rounded-xl border border-dark-border shadow-xl z-50 overflow-hidden"
                    style={{ animation: 'scaleIn 0.15s ease', minWidth: '140px' }}>
                    {(['dark', 'light', 'system'] as Theme[]).map(t => {
                      const Icon = themeIcons[t]
                      const labels = { dark: 'Gelap', light: 'Terang', system: 'Sistem' }
                      return (
                        <button key={t} onClick={() => handleThemeChange(t)}
                          className={cn(
                            'w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-all text-left',
                            theme === t ? 'text-luxin-300 bg-luxin-900/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                          )}>
                          <Icon className="w-4 h-4" />
                          {labels[t]}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Model selector */}
              <ModelSelector
                selectedModel={settings.model}
                onModelChange={model => handleSaveSettings({ ...settings, model })}
              />

              {/* Settings */}
              <button onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg text-dark-muted hover:text-white hover:bg-white/5 transition-all">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* API key warning */}
        {hasAnyKey === false && (
          <div className="flex-shrink-0 px-4 py-2 bg-red-950/20 border-b border-red-900/30 text-center">
            <p className="text-xs text-red-300 font-mono">
              ⚠️ Tambahkan minimal satu API key di Vercel Environment Variables (GROQ_API_KEY, GEMINI_API_KEY, atau DEEPSEEK_API_KEY)
            </p>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 overflow-hidden flex flex-col">
          {mode === 'chat' && (
            <ChatInterface
              key={activeChatId || 'new'}
              settings={settings}
              onSettingsChange={handleSaveSettings}
              initialMessages={activeMessages}
              onMessagesUpdate={handleMessagesUpdate}
              onNewChat={handleNewChat}
            />
          )}
          {mode === 'image-gen' && (
            <div className="flex-1 overflow-y-auto chat-scroll">
              <ImageGenPanel />
            </div>
          )}
          {mode === 'code' && (
            <div className="flex-1 overflow-y-auto chat-scroll">
              <CodeTemplates onStart={() => setMode('chat')} />
            </div>
          )}
        </main>
      </div>

      {showSettings && (
        <SettingsPanel settings={settings} onSave={handleSaveSettings} onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}

function CodeTemplates({ onStart }: { onStart: () => void }) {
  const TEMPLATES = [
    { title: 'Next.js Full-Stack', desc: 'App Router, Prisma, Auth.js, Tailwind', icon: '🚀', color: '#7c4dff', prompt: 'Buatkan project Next.js 14 full-stack dengan App Router, Prisma ORM + PostgreSQL, Auth.js, Tailwind CSS. Tampilkan struktur folder lengkap dan isi setiap file.' },
    { title: 'Python FastAPI', desc: 'JWT Auth, SQLAlchemy, Docker', icon: '🐍', color: '#10b981', prompt: 'Buatkan project REST API dengan Python FastAPI: autentikasi JWT, SQLAlchemy ORM, Docker. Tampilkan struktur folder lengkap dan isi setiap file.' },
    { title: 'React UI Library', desc: 'TypeScript, Tailwind, accessible', icon: '⚛️', color: '#60a5fa', prompt: 'Buatkan React component library dengan TypeScript: Button, Input, Modal, Table, Card. Tampilkan struktur folder lengkap dan isi setiap file.' },
    { title: 'WebSocket Chat', desc: 'Socket.IO, Redis, real-time', icon: '💬', color: '#ec4899', prompt: 'Buatkan chat real-time: Next.js, Socket.IO, Redis. Tampilkan struktur folder lengkap.' },
    { title: 'AI Chatbot Server', desc: 'Streaming, multi-model, vision', icon: '🤖', color: '#f0b94d', prompt: 'Buatkan AI chatbot server dengan Next.js 14, streaming response, multi-model, upload gambar. Tampilkan struktur folder lengkap.' },
    { title: 'Microservices', desc: 'Docker, API Gateway, queue', icon: '🏗️', color: '#4fc3bd', prompt: 'Rancang microservices: API Gateway, multiple services, message queue, Docker. Tampilkan struktur folder lengkap.' },
  ]
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-brand gradient-text-brand mb-2">Template Project</h2>
        <p className="text-dark-muted text-sm">Klik template — Luxin generate struktur file lengkap dan siap pakai</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TEMPLATES.map(t => (
          <button key={t.title} onClick={onStart}
            className="group p-4 rounded-2xl border border-dark-border text-left transition-all elevated-card"
            style={{ background: 'rgba(23,26,36,0.7)' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = t.color + '50' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '' }}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{t.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-200 font-brand mb-1">{t.title}</p>
                <p className="text-xs text-dark-muted">{t.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-dark-muted group-hover:text-slate-300 transition-colors mt-0.5" />
            </div>
            <div className="mt-3 pt-3 border-t border-dark-border/50 flex items-center gap-2">
              <Sparkles className="w-3 h-3" style={{ color: t.color }} />
              <span className="text-xs font-mono" style={{ color: t.color }}>Generate dengan file tree</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
