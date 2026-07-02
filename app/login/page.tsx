'use client'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Chrome, Sparkles, Zap, Code2, Globe, Shield } from 'lucide-react'

export default function LoginPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (session) router.push('/')
  }, [session, router])

  const handleGoogleLogin = async () => {
    setLoading(true)
    await signIn('google', { callbackUrl: '/' })
  }

  const handleGuestLogin = () => {
    router.push('/?guest=true')
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="w-8 h-8 rounded-full border-2 border-luxin-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, rgba(124,77,255,0.4) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, rgba(79,195,189,0.5) 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 left-0 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, rgba(240,185,77,0.4) 0%, transparent 70%)' }} />
        {/* Grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(124,77,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(124,77,255,0.03) 1px, transparent 1px)',
          backgroundSize: '56px 56px'
        }} />
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6">
            {/* Main logo */}
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative"
              style={{
                background: 'linear-gradient(135deg, #7c4dff 0%, #5c2df0 50%, #4fc3bd 100%)',
                boxShadow: '0 0 50px rgba(124,77,255,0.5), 0 0 100px rgba(124,77,255,0.2)',
              }}>
              {/* Inner design */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/5" />
              </div>
              <span className="text-4xl font-bold text-white relative z-10" style={{ fontFamily: 'var(--font-brand)', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>L</span>
              {/* Sparkle dots */}
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-gold-400 animate-pulse" />
              <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-aqua-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
            </div>
            {/* Ring */}
            <div className="absolute inset-0 rounded-2xl border border-luxin-400/30 scale-110 animate-pulse" style={{ animationDuration: '3s' }} />
          </div>

          <h1 className="text-3xl font-bold font-brand gradient-text-brand mb-2">Luxin Asisten</h1>
          <p className="text-dark-muted text-sm text-center">Asisten AI canggih bertenaga Groq, Gemini & DeepSeek</p>
        </div>

        {/* Features pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {[
            { icon: Zap, text: 'Ultra Cepat', color: '#f0b94d' },
            { icon: Code2, text: 'Generate Kode', color: '#7c4dff' },
            { icon: Globe, text: 'Riset Internet', color: '#4fc3bd' },
            { icon: Shield, text: 'Aman & Privat', color: '#86efac' },
          ].map(f => (
            <div key={f.text} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium"
              style={{ borderColor: f.color + '40', background: f.color + '10', color: f.color }}>
              <f.icon className="w-3 h-3" />
              {f.text}
            </div>
          ))}
        </div>

        {/* Login card */}
        <div className="glass-strong rounded-3xl p-8 border border-luxin-500/15"
          style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,77,255,0.1)' }}>
          
          <h2 className="text-lg font-semibold text-white text-center mb-1 font-brand">Masuk ke Luxin</h2>
          <p className="text-dark-muted text-sm text-center mb-6">Simpan riwayat chat kamu di semua perangkat</p>

          {/* Google login button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl font-semibold text-sm transition-all btn-shine mb-4"
            style={{
              background: loading ? 'rgba(255,255,255,0.05)' : 'white',
              color: loading ? '#71768a' : '#1a1a2e',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(255,255,255,0.15)',
            }}
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-luxin-500 border-t-transparent animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            {loading ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-dark-border" />
            <span className="text-xs text-dark-muted">atau</span>
            <div className="flex-1 h-px bg-dark-border" />
          </div>

          {/* Guest button */}
          <button
            onClick={handleGuestLogin}
            className="w-full py-3 rounded-2xl text-sm font-medium text-slate-400 border border-dark-border hover:border-luxin-500/40 hover:text-white hover:bg-luxin-900/20 transition-all"
          >
            Lanjut sebagai Tamu
          </button>

          <p className="text-xs text-dark-muted text-center mt-4 leading-relaxed">
            Dengan masuk, kamu setuju dengan ketentuan penggunaan. Chat tamu tidak tersimpan permanen.
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-dark-muted mt-6">
          Luxin Asisten v3.0 • Powered by Groq + Gemini + DeepSeek
        </p>
      </div>
    </div>
  )
}
