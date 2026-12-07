'use client'
import { useState, useEffect, useRef } from 'react'
import { Profile } from '@/lib/supabase'
import AdminTab from './AdminTab'

// ─── 상수 ────────────────────────────────────────────────────────────────────
const THIS_YEAR = new Date().getFullYear()
const MONTHS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']

const CATEGORIES: Record<string, string[]> = {
  '프로그램수익': ['등록비','수강료','캠프비','프로그램수입'],
  '컨설팅수익': ['컨설팅','상담비','자문료'],
  '기타수익': ['기타수입','잡수익'],
  '인건비': ['급여','인건비','4대보험','퇴직금','강사료'],
  '임차료': ['임차료','월세','임대료'],
  '마케팅비': ['광고','마케팅','홍보'],
  '운영비': ['운영비','소모품','수도광열비','통신비'],
  '기타지출': ['기타','잡비'],
}

const INCOME_CATS = ['프로그램수익','컨설팅수익','기타수익']
const EXPENSE_CATS = ['인건비','임차료','마케팅비','운영비','기타지출']

function fmt(n: number | null | undefined) {
  if (n == null || isNaN(n as number)) return '-'
  if (n === 0) return '-'
  return (n as number).toLocaleString()
}

function cls(n: number) {
  return n > 0 ? '#4ade80' : n < 0 ? '#f87171' : '#94a3b8'
}

// ─── 기본 데이터 구조 ─────────────────────────────────────────────────────────
function defaultState() {
  return {
    year: THIS_YEAR,
    fixedCosts: [] as any[],
    realestate: [] as any[],
    plan: {} as Record<string, Record<string, number>>,
    actual: {} as Record<string, Record<string, any>>,
    transactions: [] as any[],
    extraRevenue: [] as any[],
  }
}

function mergeState(saved: any) {
  const def = defaultState()
  if (!saved) return def
  return { ...def, ...saved }
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  profile: Profile
  financeData: any
  onSave: (newData: any, section: string, oldData: any) => Promise<boolean>
  onRollback: (logId: number, beforeData: any) => Promise<boolean>
  onReload: () => void
  onLogout: () => void
}

// ─── 메인 컴포넌트 ─────────────────────────────────────────────────────────────
export default function MainApp({ profile, financeData, onSave, onRollback, onReload, onLogout }: Props) {
  const [S, setS] = useState(() => mergeState(financeData))
  const [activeTab, setActiveTab] = useState('dashboard')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const prevData = useRef<any>(null)

  const canEdit = profile.role === 'admin' || profile.role === 'editor'

  useEffect(() => {
    if (financeData) setS(mergeState(financeData))
  }, [financeData])

  async function saveData(newS: any, section: string) {
    if (!canEdit) return
    setSaving(true)
    const ok = await onSave(newS, section, prevData.current || S)
    if (ok) setSaveMsg('저장됨')
    else setSaveMsg('저장 실패')
    setTimeout(() => setSaveMsg(''), 2000)
    setSaving(false)
  }

  function update(section: string, updater: (s: any) => any) {
    prevData.current = { ...S }
    setS((prev: any) => {
      const next = updater({ ...prev })
      saveData(next, section)
      return next
    })
  }

  // ─── 계산 ─────────────────────────────────────────────────────────────────
  function calcAnnualPlan() {
    let inc = 0, exp = 0
    INCOME_CATS.forEach(c => MONTHS.forEach((_, i) => { inc += S.plan[c]?.[i] || 0 }))
    EXPENSE_CATS.forEach(c => MONTHS.forEach((_, i) => { exp += S.plan[c]?.[i] || 0 }))
    const fixed = S.fixedCosts.reduce((a: number, f: any) => a + (f.monthly || 0) * 12, 0)
    return { inc, exp: exp + fixed, net: inc - exp - fixed }
  }

  function calcDeposit() {
    return S.realestate.reduce((a: number, r: any) => a + (r.deposit || 0), 0)
  }

  function calcActualMonth(m: number) {
    let inc = 0, exp = 0
    INCOME_CATS.forEach(c => { inc += S.actual[c]?.[m]?.value || 0 })
    EXPENSE_CATS.forEach(c => { exp += S.actual[c]?.[m]?.value || 0 })
    const fixed = S.fixedCosts.reduce((a: number, f: any) => a + (f.monthly || 0), 0)
    return { inc, exp: exp + fixed, net: inc - exp - fixed }
  }

  // ─── 스타일 ───────────────────────────────────────────────────────────────
  const style = {
    app: { minHeight: '100vh', background: '#0f1117', color: '#e2e8f0' },
    header: { background: '#12142a', borderBottom: '1px solid #2d3148', padding: '0 24px', display: 'flex', alignItems: 'center', height: 52 },
    logo: { fontSize: 20, fontWeight: 800, color: '#7c6fcd', marginRight: 24 },
    nav: { display: 'flex', gap: 4, flex: 1 },
    navBtn: (active: boolean): React.CSSProperties => ({
      padding: '6px 14px', borderRadius: 7, border: 'none', fontSize: 13, fontWeight: 600,
      background: active ? '#7c6fcd22' : 'transparent', color: active ? '#7c6fcd' : '#64748b', cursor: 'pointer'
    }),
    userInfo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 },
    roleTag: (role: string): React.CSSProperties => ({
      padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600,
      background: role === 'admin' ? '#7c6fcd33' : role === 'editor' ? '#3b82f633' : '#64748b33',
      color: role === 'admin' ? '#7c6fcd' : role === 'editor' ? '#3b82f6' : '#64748b'
    }),
    logoutBtn: { background: 'none', border: '1px solid #2d3148', borderRadius: 6, padding: '4px 10px', color: '#64748b', fontSize: 12, cursor: 'pointer' } as React.CSSProperties,
    content: { padding: 24 },
    card: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 10, padding: 20, marginBottom: 20 } as React.CSSProperties,
    h3: { fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 } as React.CSSProperties,
    sumGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 },
    sumCard: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 9, padding: '12px 14px' } as React.CSSProperties,
    table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: 13 },
    th: { background: '#12142a', color: '#64748b', padding: '10px 12px', textAlign: 'left' as const, fontWeight: 600 },
    td: { padding: '9px 12px', borderBottom: '1px solid #1e2235', color: '#cbd5e1' },
    input: { background: '#0f1117', border: '1px solid #2d3148', borderRadius: 6, padding: '7px 10px', color: '#e2e8f0', fontSize: 13, width: '100%' } as React.CSSProperties,
    addBtn: { background: '#7c6fcd', color: '#fff', border: 'none', borderRadius: 7, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' } as React.CSSProperties,
    delBtn: { background: 'none', border: 'none', color: '#ef4444', fontSize: 16, cursor: 'pointer', padding: '0 4px' } as React.CSSProperties,
  }

  const ann = calcAnnualPlan()
  const dep = calcDeposit()

  // ─── 대시보드 탭 ──────────────────────────────────────────────────────────
  function renderDashboard() {
    return (
      <div>
        <div style={style.sumGrid}>
          {[
            { label: '연간 총 매출', value: ann.inc, color: '#4ade80' },
            { label: '연간 총 지출', value: ann.exp, color: '#f87171' },
            { label: '예상 순이익', value: ann.net, color: cls(ann.net) },
            { label: '보증금 총액', value: dep, color: '#fbbf24' },
          ].map(c => (
            <div key={c.label} style={style.sumCard}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 5 }}>{c.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>{fmt(c.value)}원</div>
            </div>
          ))}
        </div>

        <div style={style.card}>
          <div style={style.h3}>연간 계획 ({S.year}년)</div>
          <table style={style.table}>
            <thead>
              <tr>
                <th style={style.th}>항목</th>
                {MONTHS.map(m => <th key={m} style={{ ...style.th, textAlign: 'right' as const }}>{m}</th>)}
                <th style={{ ...style.th, textAlign: 'right' as const }}>합계</th>
              </tr>
            </thead>
            <tbody>
              {[...INCOME_CATS, ...EXPENSE_CATS].map(cat => {
                const total = MONTHS.reduce((a, _, i) => a + (S.plan[cat]?.[i] || 0), 0)
                return (
                  <tr key={cat}>
                    <td style={{ ...style.td, color: INCOME_CATS.includes(cat) ? '#4ade80' : '#f87171', fontWeight: 600 }}>{cat}</td>
                    {MONTHS.map((_, i) => (
                      <td key={i} style={{ ...style.td, textAlign: 'right' as const }}>{fmt(S.plan[cat]?.[i])}</td>
                    ))}
                    <td style={{ ...style.td, textAlign: 'right' as const, fontWeight: 700 }}>{fmt(total)}</td>
                  </tr>
                )
              })}
              <tr style={{ background: '#12142a' }}>
                <td style={{ ...style.td, fontWeight: 700 }}>순이익</td>
                {MONTHS.map((_, i) => {
                  const inc = INCOME_CATS.reduce((a, c) => a + (S.plan[c]?.[i] || 0), 0)
                  const exp = EXPENSE_CATS.reduce((a, c) => a + (S.plan[c]?.[i] || 0), 0)
                  const fixed = S.fixedCosts.reduce((a: number, f: any) => a + (f.monthly || 0), 0)
                  const net = inc - exp - fixed
                  return <td key={i} style={{ ...style.td, textAlign: 'right' as const, color: cls(net) }}>{fmt(net)}</td>
                })}
                <td style={{ ...style.td, textAlign: 'right' as const, color: cls(ann.net), fontWeight: 700 }}>{fmt(ann.net)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ─── 고정비 탭 ────────────────────────────────────────────────────────────
  function renderFixed() {
    function add() {
      update('고정비', s => ({ ...s, fixedCosts: [...s.fixedCosts, { name: '', monthly: 0 }] }))
    }
    function del(i: number) {
      update('고정비', s => ({ ...s, fixedCosts: s.fixedCosts.filter((_: any, j: number) => j !== i) }))
    }
    function change(i: number, key: string, val: any) {
      update('고정비', s => {
        const arr = [...s.fixedCosts]; arr[i] = { ...arr[i], [key]: key === 'monthly' ? Number(val) : val }
        return { ...s, fixedCosts: arr }
      })
    }
    return (
      <div style={style.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={style.h3}>고정비 관리</div>
          {canEdit && <button style={style.addBtn} onClick={add}>+ 추가</button>}
        </div>
        <table style={style.table}>
          <thead>
            <tr>
              <th style={style.th}>항목명</th>
              <th style={{ ...style.th, textAlign: 'right' as const }}>월 금액</th>
              <th style={{ ...style.th, textAlign: 'right' as const }}>연간 합계</th>
              {canEdit && <th style={style.th}></th>}
            </tr>
          </thead>
          <tbody>
            {S.fixedCosts.map((f: any, i: number) => (
              <tr key={i}>
                <td style={style.td}>
                  {canEdit ? <input style={style.input} value={f.name} onChange={e => change(i, 'name', e.target.value)} /> : f.name}
                </td>
                <td style={{ ...style.td, textAlign: 'right' as const }}>
                  {canEdit ? <input style={{ ...style.input, textAlign: 'right' as const }} type="number" value={f.monthly || ''} onChange={e => change(i, 'monthly', e.target.value)} /> : fmt(f.monthly)}
                </td>
                <td style={{ ...style.td, textAlign: 'right' as const }}>{fmt((f.monthly || 0) * 12)}</td>
                {canEdit && <td style={style.td}><button style={style.delBtn} onClick={() => del(i)}>✕</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  // ─── 부동산 탭 ────────────────────────────────────────────────────────────
  function renderRealestate() {
    function add() {
      update('부동산', s => ({ ...s, realestate: [...s.realestate, { name: '', deposit: 0, monthly: 0 }] }))
    }
    function del(i: number) {
      update('부동산', s => ({ ...s, realestate: s.realestate.filter((_: any, j: number) => j !== i) }))
    }
    function change(i: number, key: string, val: any) {
      update('부동산', s => {
        const arr = [...s.realestate]; arr[i] = { ...arr[i], [key]: key === 'name' ? val : Number(val) }
        return { ...s, realestate: arr }
      })
    }
    return (
      <div style={style.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={style.h3}>부동산 현황</div>
          {canEdit && <button style={style.addBtn} onClick={add}>+ 추가</button>}
        </div>
        <table style={style.table}>
          <thead>
            <tr>
              <th style={style.th}>공간명</th>
              <th style={{ ...style.th, textAlign: 'right' as const }}>보증금</th>
              <th style={{ ...style.th, textAlign: 'right' as const }}>월세</th>
              {canEdit && <th style={style.th}></th>}
            </tr>
          </thead>
          <tbody>
            {S.realestate.map((r: any, i: number) => (
              <tr key={i}>
                <td style={style.td}>
                  {canEdit ? <input style={style.input} value={r.name} onChange={e => change(i, 'name', e.target.value)} /> : r.name}
                </td>
                <td style={{ ...style.td, textAlign: 'right' as const }}>
                  {canEdit ? <input style={{ ...style.input, textAlign: 'right' as const }} type="number" value={r.deposit || ''} onChange={e => change(i, 'deposit', e.target.value)} /> : fmt(r.deposit)}
                </td>
                <td style={{ ...style.td, textAlign: 'right' as const }}>
                  {canEdit ? <input style={{ ...style.input, textAlign: 'right' as const }} type="number" value={r.monthly || ''} onChange={e => change(i, 'monthly', e.target.value)} /> : fmt(r.monthly)}
                </td>
                {canEdit && <td style={style.td}><button style={style.delBtn} onClick={() => del(i)}>✕</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  // ─── 계획 탭 ──────────────────────────────────────────────────────────────
  function renderPlan() {
    function change(cat: string, monthIdx: number, val: string) {
      update('연간계획', s => {
        const plan = { ...s.plan, [cat]: { ...(s.plan[cat] || {}), [monthIdx]: Number(val) || 0 } }
        return { ...s, plan }
      })
    }
    return (
      <div style={style.card}>
        <div style={style.h3}>연간 계획 입력 ({S.year}년)</div>
        {[{ label: '수익', cats: INCOME_CATS }, { label: '지출', cats: EXPENSE_CATS }].map(group => (
          <div key={group.label} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>{group.label}</div>
            <table style={style.table}>
              <thead>
                <tr>
                  <th style={style.th}>카테고리</th>
                  {MONTHS.map(m => <th key={m} style={{ ...style.th, textAlign: 'right' as const, fontSize: 11 }}>{m}</th>)}
                </tr>
              </thead>
              <tbody>
                {group.cats.map(cat => (
                  <tr key={cat}>
                    <td style={{ ...style.td, fontWeight: 600 }}>{cat}</td>
                    {MONTHS.map((_, i) => (
                      <td key={i} style={{ ...style.td, padding: '4px 6px' }}>
                        {canEdit ? (
                          <input
                            style={{ ...style.input, padding: '5px 6px', fontSize: 12, textAlign: 'right' as const }}
                            type="number"
                            value={S.plan[cat]?.[i] || ''}
                            onChange={e => change(cat, i, e.target.value)}
                          />
                        ) : (
                          <span style={{ display: 'block', textAlign: 'right' as const }}>{fmt(S.plan[cat]?.[i])}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    )
  }

  // ─── 실적 탭 ──────────────────────────────────────────────────────────────
  function renderActual() {
    const [selMonth, setSelMonth] = useState(new Date().getMonth())
    function change(cat: string, val: string) {
      update('실적', s => {
        const actual = {
          ...s.actual,
          [cat]: { ...(s.actual[cat] || {}), [selMonth]: { value: Number(val) || 0, settled: true } }
        }
        return { ...s, actual }
      })
    }
    const { inc, exp, net } = calcActualMonth(selMonth)
    return (
      <div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {MONTHS.map((m, i) => (
            <button key={i} style={style.navBtn(i === selMonth)} onClick={() => setSelMonth(i)}>{m}</button>
          ))}
        </div>
        <div style={style.sumGrid}>
          {[
            { label: `${MONTHS[selMonth]} 수익`, value: inc, color: '#4ade80' },
            { label: `${MONTHS[selMonth]} 지출`, value: exp, color: '#f87171' },
            { label: '순이익', value: net, color: cls(net) },
          ].map(c => (
            <div key={c.label} style={style.sumCard}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 5 }}>{c.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>{fmt(c.value)}원</div>
            </div>
          ))}
        </div>
        <div style={style.card}>
          <div style={style.h3}>실적 입력 — {MONTHS[selMonth]}</div>
          <table style={style.table}>
            <thead>
              <tr>
                <th style={style.th}>카테고리</th>
                <th style={style.th}>계획</th>
                <th style={style.th}>실적</th>
                <th style={style.th}>달성률</th>
              </tr>
            </thead>
            <tbody>
              {[...INCOME_CATS, ...EXPENSE_CATS].map(cat => {
                const plan = S.plan[cat]?.[selMonth] || 0
                const actual = S.actual[cat]?.[selMonth]?.value || 0
                const rate = plan > 0 ? Math.round(actual / plan * 100) : 0
                return (
                  <tr key={cat}>
                    <td style={{ ...style.td, fontWeight: 600 }}>{cat}</td>
                    <td style={style.td}>{fmt(plan)}</td>
                    <td style={style.td}>
                      {canEdit ? (
                        <input
                          style={{ ...style.input, width: 140 }}
                          type="number"
                          value={actual || ''}
                          onChange={e => change(cat, e.target.value)}
                        />
                      ) : fmt(actual)}
                    </td>
                    <td style={{ ...style.td, color: rate >= 100 ? '#4ade80' : rate >= 70 ? '#fbbf24' : '#f87171' }}>
                      {plan > 0 ? `${rate}%` : '-'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ─── 엑셀 다운로드 ────────────────────────────────────────────────────────
  async function downloadExcel() {
    const XLSX = (await import('xlsx')).default
    const wb = XLSX.utils.book_new()
    // 대시보드 시트
    const dashRows = [
      ['항목', ...MONTHS, '합계'],
      ...([...INCOME_CATS, ...EXPENSE_CATS].map(cat => {
        const vals = MONTHS.map((_, i) => S.plan[cat]?.[i] || 0)
        return [cat, ...vals, vals.reduce((a, v) => a + v, 0)]
      }))
    ]
    const ws = XLSX.utils.aoa_to_sheet(dashRows)
    XLSX.utils.book_append_sheet(wb, ws, '연간계획')
    XLSX.writeFile(wb, `KIC_재무_${S.year}.xlsx`)
  }

  // ─── 렌더 ─────────────────────────────────────────────────────────────────
  const tabs = [
    { id: 'dashboard', label: '📊 대시보드' },
    { id: 'plan', label: '📋 연간계획' },
    { id: 'actual', label: '📈 실적' },
    { id: 'fixed', label: '🔒 고정비' },
    { id: 'realestate', label: '🏢 부동산' },
    ...(profile.role === 'admin' ? [{ id: 'admin', label: '⚙️ 관리' }] : []),
  ]

  const roleLabel: Record<string, string> = { admin: '관리자', editor: '편집자', viewer: '뷰어' }

  return (
    <div style={style.app}>
      <div style={style.header}>
        <div style={style.logo}>루카</div>
        <nav style={style.nav}>
          {tabs.map(t => (
            <button key={t.id} style={style.navBtn(activeTab === t.id)} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div style={style.userInfo}>
          {saveMsg && <span style={{ color: '#4ade80', fontSize: 12 }}>{saveMsg}</span>}
          <button style={{ ...style.addBtn, fontSize: 12, padding: '5px 12px' }} onClick={downloadExcel}>엑셀 다운로드</button>
          <span style={style.roleTag(profile.role)}>{roleLabel[profile.role]}</span>
          <span style={{ color: '#64748b', fontSize: 12 }}>{profile.username}</span>
          <button style={style.logoutBtn} onClick={onLogout}>로그아웃</button>
        </div>
      </div>

      <div style={style.content}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'plan' && renderPlan()}
        {activeTab === 'actual' && renderActual()}
        {activeTab === 'fixed' && renderFixed()}
        {activeTab === 'realestate' && renderRealestate()}
        {activeTab === 'admin' && <AdminTab profile={profile} onRollback={onRollback} />}
      </div>
    </div>
  )
}
