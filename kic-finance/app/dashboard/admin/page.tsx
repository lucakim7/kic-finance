'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import { supabase } from '@/lib/supabase'

interface UserAccount {
  id: string
  username: string
  role: string
  created_at: string
  last_login: string | null
}

export default function AdminPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [accounts, setAccounts] = useState<UserAccount[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState<'admin' | 'editor' | 'viewer'>('viewer')
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState('')
  const [changingPw, setChangingPw] = useState<string | null>(null)
  const [newPw, setNewPw] = useState('')

  useEffect(() => {
    if (!loading && !user) router.push('/login')
    if (!loading && profile && profile.role !== 'admin') router.push('/dashboard')
  }, [loading, user, profile, router])

  useEffect(() => {
    if (profile?.role === 'admin') fetchAccounts()
  }, [profile])

  async function fetchAccounts() {
    setLoadingAccounts(true)
    const { data } = await supabase.from('kic_profiles').select('*').order('created_at')
    setAccounts(data ?? [])
    setLoadingAccounts(false)
  }

  async function createAccount(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    setMsg('')
    const email = `${newUsername.trim().toLowerCase()}@kic-finance.internal`
    const res = await fetch('/api/admin/create-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: newUsername.trim().toLowerCase(), password: newPassword, role: newRole, email })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ 계정 '${newUsername}' 생성 완료`)
      setNewUsername(''); setNewPassword(''); setNewRole('viewer')
      fetchAccounts()
    } else {
      setMsg(`❌ 오류: ${data.error}`)
    }
    setCreating(false)
  }

  async function deleteAccount(id: string, username: string) {
    if (!confirm(`'${username}' 계정을 삭제할까요?`)) return
    setMsg('')
    const res = await fetch('/api/admin/delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: id })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ '${username}' 계정 삭제 완료`)
      fetchAccounts()
    } else {
      setMsg(`❌ 오류: ${data.error}`)
    }
  }

  async function changePassword(id: string, username: string) {
    if (!newPw.trim()) return
    setMsg('')
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: id, password: newPw })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ '${username}' 비밀번호 변경 완료`)
      setChangingPw(null); setNewPw('')
    } else {
      setMsg(`❌ 오류: ${data.error}`)
    }
  }

  if (loading || !profile) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
      <div style={{ color: '#64748b', fontSize: 15 }}>로딩 중...</div>
    </div>
  )

  const s = {
    page: { minHeight: '100vh', background: '#0f1117', padding: '32px 24px' } as React.CSSProperties,
    card: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 12, padding: 24, marginBottom: 24 } as React.CSSProperties,
    h1: { fontSize: 20, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 } as React.CSSProperties,
    h2: { fontSize: 15, fontWeight: 700, color: '#94a3b8', marginBottom: 16 } as React.CSSProperties,
    label: { display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 } as React.CSSProperties,
    input: { background: '#0f1117', border: '1px solid #2d3148', borderRadius: 7, padding: '8px 12px', color: '#e2e8f0', fontSize: 14, width: '100%' } as React.CSSProperties,
    btn: (color: string) => ({ background: color, color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }) as React.CSSProperties,
    row: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #2d3148' } as React.CSSProperties,
  }

  return (
    <div style={s.page}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button onClick={() => router.push('/dashboard')} style={s.btn('#2d3148')}>← 대시보드</button>
          <div style={s.h1}>계정 관리</div>
        </div>

        {msg && (
          <div style={{ background: msg.startsWith('✅') ? '#0f2d1f' : '#3d1515', color: msg.startsWith('✅') ? '#4ade80' : '#f87171', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>
            {msg}
          </div>
        )}

        {/* 새 계정 추가 */}
        <div style={s.card}>
          <div style={s.h2}>새 계정 추가</div>
          <form onSubmit={createAccount} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={s.label}>아이디</label>
              <input style={s.input} value={newUsername} onChange={e => setNewUsername(e.target.value)} placeholder="아이디" required />
            </div>
            <div>
              <label style={s.label}>비밀번호</label>
              <input style={s.input} type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="비밀번호" required minLength={6} />
            </div>
            <div>
              <label style={s.label}>권한</label>
              <select style={{ ...s.input, cursor: 'pointer' }} value={newRole} onChange={e => setNewRole(e.target.value as any)}>
                <option value="viewer">viewer</option>
                <option value="editor">editor</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <button type="submit" disabled={creating} style={s.btn('#7c6fcd')}>
                {creating ? '생성 중...' : '계정 추가'}
              </button>
            </div>
          </form>
        </div>

        {/* 계정 목록 */}
        <div style={s.card}>
          <div style={s.h2}>계정 목록</div>
          {loadingAccounts ? (
            <div style={{ color: '#64748b', fontSize: 14 }}>불러오는 중...</div>
          ) : accounts.map(acc => (
            <div key={acc.id} style={s.row}>
              <div style={{ flex: 1 }}>
                <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{acc.username}</span>
                <span style={{ marginLeft: 10, fontSize: 12, color: acc.role === 'admin' ? '#a78bfa' : '#64748b', background: '#2d3148', borderRadius: 4, padding: '2px 7px' }}>{acc.role}</span>
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                {acc.last_login ? `최근: ${new Date(acc.last_login).toLocaleDateString('ko-KR')}` : '미로그인'}
              </div>
              {changingPw === acc.id ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input style={{ ...s.input, width: 140 }} type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="새 비밀번호" minLength={6} />
                  <button onClick={() => changePassword(acc.id, acc.username)} style={s.btn('#16a34a')}>확인</button>
                  <button onClick={() => { setChangingPw(null); setNewPw('') }} style={s.btn('#475569')}>취소</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setChangingPw(acc.id)} style={s.btn('#475569')}>비번변경</button>
                  {acc.id !== user?.id && (
                    <button onClick={() => deleteAccount(acc.id, acc.username)} style={s.btn('#dc2626')}>삭제</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
