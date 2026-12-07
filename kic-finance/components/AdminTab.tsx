'use client'
import { useEffect, useState } from 'react'
import { supabase, Profile, ChangeLog } from '@/lib/supabase'

interface Props {
  profile: Profile
  onRollback: (logId: number, beforeData: any) => Promise<boolean>
}

export default function AdminTab({ profile, onRollback }: Props) {
  const [tab, setTab] = useState<'users' | 'logs'>('users')
  const [users, setUsers] = useState<Profile[]>([])
  const [logs, setLogs] = useState<ChangeLog[]>([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  // 사용자 추가 폼
  const [newUsername, setNewUsername] = useState('')
  const [newPw, setNewPw] = useState('')
  const [newRole, setNewRole] = useState<'admin' | 'editor' | 'viewer'>('editor')
  const [changingPwId, setChangingPwId] = useState<string | null>(null)
  const [changePwVal, setChangePwVal] = useState('')

  useEffect(() => { loadUsers(); loadLogs() }, [])

  async function loadUsers() {
    const { data } = await supabase.from('kic_profiles').select('*').order('created_at')
    setUsers(data || [])
  }

  async function loadLogs() {
    const { data } = await supabase.from('kic_change_logs').select('*').order('created_at', { ascending: false }).limit(100)
    setLogs(data || [])
  }

  async function addUser(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    const username = newUsername.trim().toLowerCase()
    const email = `${username}@kic-finance.internal`
    const res = await fetch('/api/admin/create-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: newPw, role: newRole, email })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ 계정 '${username}' 생성 완료`)
      setNewUsername(''); setNewPw('')
      await loadUsers()
    } else {
      setMsg('❌ 오류: ' + data.error)
    }
    setLoading(false)
  }

  async function handleChangePassword(userId: string, username: string) {
    if (!changePwVal.trim()) return
    setMsg('')
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, password: changePwVal })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ '${username}' 비밀번호 변경 완료`)
      setChangingPwId(null); setChangePwVal('')
    } else {
      setMsg('❌ 오류: ' + data.error)
    }
  }

  async function changeRole(userId: string, role: 'admin' | 'editor' | 'viewer') {
    await supabase.from('kic_profiles').update({ role }).eq('id', userId)
    await loadUsers()
  }

  async function deleteUser(userId: string, username: string) {
    if (!confirm(`'${username}' 계정을 삭제할까요?`)) return
    setMsg('')
    const res = await fetch('/api/admin/delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
    const data = await res.json()
    if (res.ok) {
      setMsg(`✅ '${username}' 계정 삭제 완료`)
      await loadUsers()
    } else {
      setMsg('❌ 오류: ' + data.error)
    }
  }

  async function handleRollback(log: ChangeLog) {
    if (!log.before_data) { alert('이전 데이터가 없어 롤백할 수 없습니다.'); return }
    if (!confirm(`로그 #${log.id} (${log.section})로 데이터를 롤백하시겠습니까?\n이 작업은 현재 모든 데이터를 덮어씁니다.`)) return
    const ok = await onRollback(log.id, log.before_data)
    if (ok) { setMsg('롤백 완료'); await loadLogs() }
    else setMsg('롤백 실패')
  }

  const s = {
    wrap: { padding: '24px' } as React.CSSProperties,
    tabRow: { display: 'flex', gap: 8, marginBottom: 24 } as React.CSSProperties,
    tabBtn: (active: boolean): React.CSSProperties => ({
      padding: '8px 20px', borderRadius: 7, border: 'none', fontWeight: 600, fontSize: 13,
      background: active ? '#7c6fcd' : '#1e2235', color: active ? '#fff' : '#94a3b8', cursor: 'pointer'
    }),
    card: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 10, padding: 20, marginBottom: 20 } as React.CSSProperties,
    h3: { fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 } as React.CSSProperties,
    table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: 13 },
    th: { background: '#12142a', color: '#64748b', padding: '10px 12px', textAlign: 'left' as const, fontWeight: 600 },
    td: { padding: '10px 12px', borderBottom: '1px solid #2d3148', color: '#cbd5e1', verticalAlign: 'top' as const },
    input: { background: '#0f1117', border: '1px solid #2d3148', borderRadius: 6, padding: '8px 10px', color: '#e2e8f0', fontSize: 13, width: '100%' } as React.CSSProperties,
    btn: (color: string): React.CSSProperties => ({
      padding: '5px 12px', borderRadius: 6, border: 'none', fontSize: 12, fontWeight: 600,
      background: color, color: '#fff', cursor: 'pointer', marginRight: 4
    }),
    msg: { background: '#1e2d1e', color: '#4ade80', borderRadius: 7, padding: '10px 14px', fontSize: 13, marginBottom: 16 } as React.CSSProperties,
  }

  const roleLabel = { admin: '관리자', editor: '편집자', viewer: '뷰어' }
  const roleColor = { admin: '#7c6fcd', editor: '#3b82f6', viewer: '#64748b' }

  if (profile.role !== 'admin') return (
    <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>관리자만 접근 가능합니다.</div>
  )

  return (
    <div style={s.wrap}>
      <div style={s.tabRow}>
        <button style={s.tabBtn(tab === 'users')} onClick={() => setTab('users')}>👥 사용자 관리</button>
        <button style={s.tabBtn(tab === 'logs')} onClick={() => setTab('logs')}>📋 변경 로그</button>
      </div>

      {msg && <div style={s.msg}>{msg}</div>}

      {tab === 'users' && (
        <>
          <div style={s.card}>
            <div style={s.h3}>새 사용자 추가</div>
            <form onSubmit={addUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: 10, alignItems: 'end' }}>
              <div>
                <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 4 }}>아이디</label>
                <input style={s.input} type="text" value={newUsername} onChange={e => setNewUsername(e.target.value)} required placeholder="아이디 (영문/숫자)" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 4 }}>비밀번호</label>
                <input style={s.input} type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required placeholder="6자 이상" minLength={6} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 4 }}>권한</label>
                <select style={{ ...s.input, width: 'auto' }} value={newRole} onChange={e => setNewRole(e.target.value as any)}>
                  <option value="admin">관리자</option>
                  <option value="editor">편집자</option>
                  <option value="viewer">뷰어</option>
                </select>
              </div>
              <button type="submit" disabled={loading} style={s.btn('#7c6fcd')}>추가</button>
            </form>
          </div>

          <div style={s.card}>
            <div style={s.h3}>사용자 목록</div>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>아이디</th>
                  <th style={s.th}>권한</th>
                  <th style={s.th}>가입일</th>
                  <th style={s.th}>마지막 로그인</th>
                  <th style={s.th}>작업</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={s.td}>{u.username} {u.id === profile.id && <span style={{ color: '#7c6fcd', fontSize: 11 }}>(나)</span>}</td>
                    <td style={s.td}>
                      <span style={{ background: roleColor[u.role] + '33', color: roleColor[u.role], padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                        {roleLabel[u.role]}
                      </span>
                    </td>
                    <td style={s.td}>{new Date(u.created_at).toLocaleDateString('ko-KR')}</td>
                    <td style={s.td}>{u.last_login ? new Date(u.last_login).toLocaleString('ko-KR') : '-'}</td>
                    <td style={s.td}>
                      {changingPwId === u.id ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <input style={{ ...s.input, width: 120, padding: '4px 8px' }} type="password" value={changePwVal} onChange={e => setChangePwVal(e.target.value)} placeholder="새 비밀번호" minLength={6} />
                          <button style={s.btn('#16a34a')} onClick={() => handleChangePassword(u.id, u.username)}>확인</button>
                          <button style={s.btn('#475569')} onClick={() => { setChangingPwId(null); setChangePwVal('') }}>취소</button>
                        </div>
                      ) : (
                        <>
                          <button style={s.btn('#475569')} onClick={() => setChangingPwId(u.id)}>비번변경</button>
                          {u.id !== profile.id && (
                            <>
                              {u.role !== 'admin' && <button style={s.btn('#7c6fcd')} onClick={() => changeRole(u.id, 'admin')}>관리자</button>}
                              {u.role !== 'editor' && <button style={s.btn('#3b82f6')} onClick={() => changeRole(u.id, 'editor')}>편집자</button>}
                              {u.role !== 'viewer' && <button style={s.btn('#64748b')} onClick={() => changeRole(u.id, 'viewer')}>뷰어</button>}
                              <button style={s.btn('#ef4444')} onClick={() => deleteUser(u.id, u.username)}>삭제</button>
                            </>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'logs' && (
        <div style={s.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={s.h3}>변경 로그 (최근 100건)</div>
            <button style={s.btn('#3b82f6')} onClick={loadLogs}>새로고침</button>
          </div>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>#</th>
                <th style={s.th}>시각</th>
                <th style={s.th}>사용자</th>
                <th style={s.th}>작업</th>
                <th style={s.th}>섹션</th>
                <th style={s.th}>롤백</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id}>
                  <td style={s.td}>{log.id}</td>
                  <td style={{...s.td, whiteSpace: 'nowrap'}}>{new Date(log.created_at).toLocaleString('ko-KR')}</td>
                  <td style={s.td}>{log.username}</td>
                  <td style={s.td}>
                    <span style={{
                      background: log.action === 'ROLLBACK' ? '#7c6fcd33' : log.action === 'UPDATE' ? '#3b82f633' : '#64748b33',
                      color: log.action === 'ROLLBACK' ? '#7c6fcd' : log.action === 'UPDATE' ? '#3b82f6' : '#64748b',
                      padding: '2px 8px', borderRadius: 4, fontSize: 12
                    }}>{log.action}</span>
                  </td>
                  <td style={s.td}>{log.section}</td>
                  <td style={s.td}>
                    {log.before_data && log.action !== 'ROLLBACK' && (
                      <button style={s.btn('#f59e0b')} onClick={() => handleRollback(log)}>이 시점으로 롤백</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
