'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import MainApp from '@/components/MainApp'

export default function ClientDashboard() {
  const router = useRouter()
  const { user, profile, loading, logout } = useAuth()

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

  return <MainApp profile={profile} onLogout={logout} />
}
