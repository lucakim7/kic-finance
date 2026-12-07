'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'
import type { Profile } from './supabase'

export function useFinanceData(profile: Profile | null) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    const { data: rows } = await supabase.from('kic_finance_data').select('*').order('id', { ascending: true }).limit(1)
    if (rows && rows.length > 0) setData(rows[0].data || {})
    else setData({})
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const save = useCallback(async (newData: any, section: string, oldData: any) => {
    if (!profile || profile.role === 'viewer') return false
    // 현재 행 ID 가져오기
    const { data: rows } = await supabase.from('kic_finance_data').select('id').order('id').limit(1)
    if (!rows || rows.length === 0) return false
    const rowId = rows[0].id
    // 데이터 업데이트
    const { error } = await supabase.from('kic_finance_data').update({
      data: newData,
      updated_at: new Date().toISOString(),
      updated_by: profile.id
    }).eq('id', rowId)
    if (error) return false
    // 변경 로그 기록
    await supabase.from('kic_change_logs').insert({
      user_id: profile.id,
      username: profile.username,
      action: 'UPDATE',
      section,
      before_data: oldData,
      after_data: newData
    })
    setData(newData)
    return true
  }, [profile])

  const rollback = useCallback(async (logId: number, beforeData: any) => {
    if (!profile || profile.role !== 'admin') return false
    const { data: rows } = await supabase.from('kic_finance_data').select('id').order('id').limit(1)
    if (!rows || rows.length === 0) return false
    const { error } = await supabase.from('kic_finance_data').update({
      data: beforeData,
      updated_at: new Date().toISOString(),
      updated_by: profile.id
    }).eq('id', rows[0].id)
    if (error) return false
    await supabase.from('kic_change_logs').insert({
      user_id: profile.id,
      username: profile.username,
      action: 'ROLLBACK',
      section: `로그 #${logId} 롤백`,
      before_data: null,
      after_data: beforeData
    })
    setData(beforeData)
    return true
  }, [profile])

  return { data, loading, save, rollback, reload: load }
}
