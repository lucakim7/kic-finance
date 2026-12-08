'use client'
// build: 20261209
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import { useFinanceData } from '@/lib/useFinanceData'
import MainApp from '@/components/MainApp'

export default function DashboardPage() {
  const router = useRouter()
  const { user, profile, loading, logout } = useAuth()
  const { data, save, rollback, reload } = useFinanceData(profile)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [loading, user, router])

  if (loading || !user || !profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
        <div style={{ color: '#64748b', fontSize: 15 }}>로딩 중...</div>
      </div>
    )
  }

  return <MainApp profile={profile} financeData={data} onSave={save} onRollback={rollback} onReload={reload} onLogout={logout} />
}
