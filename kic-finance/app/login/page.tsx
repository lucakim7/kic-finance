'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/dashboard')
    })
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const email = `${username.trim().toLowerCase()}@kic-finance.internal`
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('아이디 또는 비밀번호가 올바르지 않습니다.')
      setLoading(false)
    } else {
      // last_login 업데이트
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('kic_profiles').update({ last_login: new Date().toISOString() }).eq('id', user.id)
      }
      router.push('/dashboard')
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
      <div style={{ background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 12, padding: '40px 36px', width: 360 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#7c6fcd', marginBottom: 6 }}>KIC 법인 재무관리 시스템</div>
        </div>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>아이디</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)} required
              style={{ width: '100%', background: '#0f1117', border: '1px solid #2d3148', borderRadius: 7, padding: '10px 12px', color: '#e2e8f0', fontSize: 14 }}
              placeholder="아이디 입력"
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>비밀번호</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)} required
              style={{ width: '100%', background: '#0f1117', border: '1px solid #2d3148', borderRadius: 7, padding: '10px 12px', color: '#e2e8f0', fontSize: 14 }}
              placeholder="비밀번호"
            />
          </div>
          {error && <div style={{ background: '#3d1515', color: '#f87171', borderRadius: 7, padding: '10px 12px', fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', background: '#7c6fcd', color: '#fff', border: 'none', borderRadius: 7, padding: '11px', fontWeight: 700, fontSize: 15 }}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}
