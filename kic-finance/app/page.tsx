'use client'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import { useFinanceData } from '@/lib/useFinanceData'
import MainApp from '@/components/MainApp'

export default function Home() {
  const router = useRouter()
  const { user, profile, loading, logout } = useAuth()
  const { data, save, rollback, reload } = useFinanceData(profile)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [loading, user, router])

  // 5초 후에도 로딩 중이면 로그인 페이지로 이동
  useEffect(() => {
    if (loading) {
      timeoutRef.current = setTimeout(() => { router.push('/login') }, 5000)
    } else {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }
  }, [loading, router])

  if (loading || !user || !profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
        <div style={{ color: '#64748b', fontSize: 15 }}>로딩 중...</div>
      </div>
    )
  }

  return <MainApp profile={profile} financeData={data} onSave={save} onRollback={rollback} onReload={reload} onLogout={logout} />
}
