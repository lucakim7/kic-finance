'use client'
// build: 20261209-v2
import { useState } from 'react'
import { Profile } from '@/lib/supabase'
import AdminTab from './AdminTab'

// ─── 타입 ──────────────────────────────────────────────────────────────────────
interface MonthData {
  type: 'actual' | 'forecast'
  income: number; ann: number; dep: number; short: number; other: number
  total_exp: number; salary: number; tax: number; promo: number; teacher: number
  office: number; dorm: number; tuition: number; dormfee: number; meals: number
  event: number; bus: number; card: number; car: number; misc: number
  refund: number; advance: number; bal: number
}
interface FinanceData {
  settings: {
    start_balance: number
    settled_months: number[]
    students: { g1_mar:number; g1_sep:number; g2_mar:number; g2_sep:number; g3_mar:number; g3_sep:number }
    costs: { salary:number; dorm:number; bus:number; car:number; tax:number; teacher:number; office:number; meals:number; misc:number }
    tuition: { regular:number; new_half:number; annual_fee:number; half_fee:number; deposit:number }
    income_rows: {id:string; label:string}[]
    expense_rows: {id:string; label:string}[]
    properties: {name:string; type:string; deposit:number; monthly_rent:number}[]
    view_year: number
  }
  actual: Record<string, Record<string, MonthData>>
  forecast: Record<string, Record<string, MonthData>>
}

interface Props {
  profile: Profile
  financeData: any
  onSave: (newData: any, section: string, oldData: any) => Promise<boolean>
  onRollback: (logId: number, beforeData: any) => Promise<boolean>
  onReload: () => void
  onLogout: () => void
}

// ─── 헬퍼 ──────────────────────────────────────────────────────────────────────
const MONTHS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']

function fmt(n: number | null | undefined) {
  if (n == null || isNaN(n as number) || n === 0) return '-'
  return (n as number).toLocaleString()
}
function fmtM(n: number) { return n === 0 ? '-' : (n / 1000000).toFixed(1) + 'M' }
function cls(n: number) { return n > 0 ? '#4ade80' : n < 0 ? '#f87171' : '#94a3b8' }

// ─── 메인 컴포넌트 ─────────────────────────────────────────────────────────────
export default function MainApp({ profile, financeData, onSave, onRollback, onReload, onLogout }: Props) {
  const D: FinanceData | null = financeData
  const [activeTab, setActiveTab] = useState('dashboard')
  const [viewYear, setViewYear] = useState(() => financeData?.settings?.view_year || new Date().getFullYear())
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const canEdit = profile.role === 'admin' || profile.role === 'editor'

  // 해당 연도 월별 데이터 (actual + forecast 합쳐서)
  function getYearMonths(year: number): (MonthData | null)[] {
    const yr = String(year)
    return MONTHS.map((_, i) => {
      const m = String(i + 1)
      return D?.actual?.[yr]?.[m] || D?.forecast?.[yr]?.[m] || null
    })
  }

  async function saveData(newData: any, section: string) {
    if (!canEdit) return
    setSaving(true)
    const ok = await onSave(newData, section, D)
    setSaveMsg(ok ? '저장됨' : '저장 실패')
    setTimeout(() => setSaveMsg(''), 2000)
    setSaving(false)
  }

  // ─── 스타일 ───────────────────────────────────────────────────────────────
  const s = {
    app: { minHeight: '100vh', background: '#0f1117', color: '#e2e8f0' },
    header: { background: '#12142a', borderBottom: '1px solid #2d3148', padding: '0 24px', display: 'flex', alignItems: 'center', height: 52 } as React.CSSProperties,
    logo: { fontSize: 18, fontWeight: 800, color: '#7c6fcd', marginRight: 24 } as React.CSSProperties,
    nav: { display: 'flex', gap: 4, flex: 1 } as React.CSSProperties,
    navBtn: (active: boolean): React.CSSProperties => ({
      padding: '6px 14px', borderRadius: 7, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer',
      background: active ? '#7c6fcd22' : 'transparent', color: active ? '#7c6fcd' : '#64748b'
    }),
    content: { padding: 24 } as React.CSSProperties,
    card: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 10, padding: 20, marginBottom: 20 } as React.CSSProperties,
    h3: { fontSize: 15, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 } as React.CSSProperties,
    table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: 12 },
    th: { background: '#12142a', color: '#64748b', padding: '8px 10px', textAlign: 'left' as const, fontWeight: 600, whiteSpace: 'nowrap' as const },
    thR: { background: '#12142a', color: '#64748b', padding: '8px 10px', textAlign: 'right' as const, fontWeight: 600, whiteSpace: 'nowrap' as const },
    td: { padding: '7px 10px', borderBottom: '1px solid #1e2235', color: '#cbd5e1', whiteSpace: 'nowrap' as const },
    tdR: { padding: '7px 10px', borderBottom: '1px solid #1e2235', color: '#cbd5e1', textAlign: 'right' as const, whiteSpace: 'nowrap' as const },
    sumGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 } as React.CSSProperties,
    sumCard: { background: '#1a1d2e', border: '1px solid #2d3148', borderRadius: 9, padding: '12px 16px' } as React.CSSProperties,
    logoutBtn: { background: 'none', border: '1px solid #2d3148', borderRadius: 6, padding: '4px 10px', color: '#64748b', fontSize: 12, cursor: 'pointer' } as React.CSSProperties,
    roleTag: (role: string): React.CSSProperties => ({
      padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600,
      background: role === 'admin' ? '#7c6fcd33' : '#3b82f633',
      color: role === 'admin' ? '#7c6fcd' : '#3b82f6'
    }),
    yearBtn: (active: boolean): React.CSSProperties => ({
      padding: '4px 12px', borderRadius: 6, border: '1px solid #2d3148', fontSize: 13, fontWeight: 600, cursor: 'pointer',
      background: active ? '#7c6fcd' : 'transparent', color: active ? '#fff' : '#64748b'
    }),
    badge: (type: string): React.CSSProperties => ({
      display: 'inline-block', padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 600,
      background: type === 'actual' ? '#16a34a33' : '#7c6fcd33',
      color: type === 'actual' ? '#4ade80' : '#a78bfa'
    }),
  }

  // ─── 대시보드 탭 ──────────────────────────────────────────────────────────
  function renderDashboard() {
    if (!D) return <div style={{ color: '#64748b', padding: 40, textAlign: 'center' }}>데이터를 불러오는 중...</div>

    const months = getYearMonths(viewYear)
    const totalIncome = months.reduce((a, m) => a + (m?.income || 0), 0)
    const totalExp = months.reduce((a, m) => a + (m?.total_exp || 0), 0)
    const lastBal = months.filter(Boolean).at(-1)?.bal || 0
    const startBal = D.settings.start_balance

    const incRows = D.settings.income_rows || []
    const expRows = D.settings.expense_rows || []

    const availableYears = [...new Set([
      ...Object.keys(D.actual || {}),
      ...Object.keys(D.forecast || {})
    ])].map(Number).sort()

    return (
      <div>
        {/* 연도 선택 */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {availableYears.map(y => (
            <button key={y} style={s.yearBtn(y === viewYear)} onClick={() => setViewYear(y)}>{y}년</button>
          ))}
        </div>

        {/* 요약 카드 */}
        <div style={s.sumGrid}>
          {[
            { label: '시작 잔고', value: viewYear === new Date().getFullYear() ? startBal : months.filter(Boolean)[0]?.bal ?? 0, color: '#fbbf24' },
            { label: '총 수입', value: totalIncome, color: '#4ade80' },
            { label: '총 지출', value: totalExp, color: '#f87171' },
            { label: '순이익', value: totalIncome - totalExp, color: cls(totalIncome - totalExp) },
            { label: '기말 잔고', value: lastBal, color: cls(lastBal) },
          ].map(c => (
            <div key={c.label} style={s.sumCard}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: c.color }}>{fmt(c.value)}원</div>
            </div>
          ))}
        </div>

        {/* 월별 수입/지출/잔고 테이블 */}
        <div style={s.card}>
          <div style={s.h3}>{viewYear}년 월별 수입/지출 현황</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>구분</th>
                  {MONTHS.map(m => <th key={m} style={s.thR}>{m}</th>)}
                  <th style={s.thR}>합계</th>
                </tr>
              </thead>
              <tbody>
                {/* 확정/예측 구분 행 */}
                <tr>
                  <td style={{ ...s.td, color: '#64748b', fontSize: 11 }}>구분</td>
                  {months.map((m, i) => (
                    <td key={i} style={{ ...s.tdR }}>
                      {m ? <span style={s.badge(m.type)}>{m.type === 'actual' ? '확정' : '예측'}</span> : '-'}
                    </td>
                  ))}
                  <td style={s.tdR}></td>
                </tr>
                {/* 수입 항목 */}
                {incRows.map(row => {
                  const total = months.reduce((a, m) => a + ((m as any)?.[row.id] || 0), 0)
                  return (
                    <tr key={row.id}>
                      <td style={{ ...s.td, color: '#4ade80', paddingLeft: 20 }}>{row.label}</td>
                      {months.map((m, i) => <td key={i} style={s.tdR}>{fmt((m as any)?.[row.id])}</td>)}
                      <td style={{ ...s.tdR, fontWeight: 700 }}>{fmt(total)}</td>
                    </tr>
                  )
                })}
                {/* 총수입 */}
                <tr style={{ background: '#0d1420' }}>
                  <td style={{ ...s.td, color: '#4ade80', fontWeight: 700 }}>총 수입</td>
                  {months.map((m, i) => <td key={i} style={{ ...s.tdR, color: '#4ade80', fontWeight: 700 }}>{fmt(m?.income)}</td>)}
                  <td style={{ ...s.tdR, color: '#4ade80', fontWeight: 700 }}>{fmt(totalIncome)}</td>
                </tr>
                {/* 지출 항목 */}
                {expRows.map(row => {
                  const total = months.reduce((a, m) => a + ((m as any)?.[row.id] || 0), 0)
                  return (
                    <tr key={row.id}>
                      <td style={{ ...s.td, color: '#f87171', paddingLeft: 20 }}>{row.label}</td>
                      {months.map((m, i) => <td key={i} style={s.tdR}>{fmt((m as any)?.[row.id])}</td>)}
                      <td style={{ ...s.tdR, fontWeight: 700 }}>{fmt(total)}</td>
                    </tr>
                  )
                })}
                {/* 총지출 */}
                <tr style={{ background: '#0d1420' }}>
                  <td style={{ ...s.td, color: '#f87171', fontWeight: 700 }}>총 지출</td>
                  {months.map((m, i) => <td key={i} style={{ ...s.tdR, color: '#f87171', fontWeight: 700 }}>{fmt(m?.total_exp)}</td>)}
                  <td style={{ ...s.tdR, color: '#f87171', fontWeight: 700 }}>{fmt(totalExp)}</td>
                </tr>
                {/* 순이익 */}
                <tr style={{ background: '#0d1420' }}>
                  <td style={{ ...s.td, fontWeight: 700 }}>순이익</td>
                  {months.map((m, i) => {
                    const net = (m?.income || 0) - (m?.total_exp || 0)
                    return <td key={i} style={{ ...s.tdR, color: cls(net), fontWeight: 700 }}>{fmt(net)}</td>
                  })}
                  <td style={{ ...s.tdR, color: cls(totalIncome - totalExp), fontWeight: 700 }}>{fmt(totalIncome - totalExp)}</td>
                </tr>
                {/* 잔고 */}
                <tr style={{ background: '#12142a' }}>
                  <td style={{ ...s.td, color: '#fbbf24', fontWeight: 700 }}>잔고</td>
                  {months.map((m, i) => (
                    <td key={i} style={{ ...s.tdR, color: cls(m?.bal || 0), fontWeight: 700 }}>{fmt(m?.bal)}</td>
                  ))}
                  <td style={{ ...s.tdR, color: cls(lastBal), fontWeight: 700 }}>{fmt(lastBal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  // ─── 설정 탭 (기준값 조회) ────────────────────────────────────────────────
  function renderSettings() {
    if (!D) return null
    const { settings } = D
    return (
      <div>
        {/* 학생 현황 */}
        <div style={s.card}>
          <div style={s.h3}>학생 현황</div>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>구분</th>
                <th style={s.thR}>3월 입학</th>
                <th style={s.thR}>9월 입학</th>
                <th style={s.thR}>소계</th>
              </tr>
            </thead>
            <tbody>
              {[['1학년', settings.students.g1_mar, settings.students.g1_sep],
                ['2학년', settings.students.g2_mar, settings.students.g2_sep],
                ['3학년', settings.students.g3_mar, settings.students.g3_sep]].map(([grade, mar, sep]) => (
                <tr key={grade as string}>
                  <td style={s.td}>{grade}</td>
                  <td style={s.tdR}>{mar}명</td>
                  <td style={s.tdR}>{sep}명</td>
                  <td style={{ ...s.tdR, fontWeight: 700 }}>{(mar as number) + (sep as number)}명</td>
                </tr>
              ))}
              <tr style={{ background: '#12142a' }}>
                <td style={{ ...s.td, fontWeight: 700 }}>합계</td>
                <td style={{ ...s.tdR, fontWeight: 700 }}>
                  {settings.students.g1_mar + settings.students.g2_mar + settings.students.g3_mar}명
                </td>
                <td style={{ ...s.tdR, fontWeight: 700 }}>
                  {settings.students.g1_sep + settings.students.g2_sep + settings.students.g3_sep}명
                </td>
                <td style={{ ...s.tdR, fontWeight: 700 }}>
                  {Object.values(settings.students).reduce((a, b) => a + b, 0)}명
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 기준 비용 */}
        <div style={s.card}>
          <div style={s.h3}>월별 기준 비용</div>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>항목</th>
                <th style={s.thR}>월 기준액</th>
                <th style={s.thR}>연간 환산</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['급여', settings.costs.salary],
                ['기숙사 임대', settings.costs.dorm],
                ['통학버스', settings.costs.bus],
                ['법인차량', settings.costs.car],
                ['세금/보험', settings.costs.tax],
                ['강사료', settings.costs.teacher],
                ['사무실 임대', settings.costs.office],
                ['급식비', settings.costs.meals],
                ['기타', settings.costs.misc],
              ].map(([label, val]) => (
                <tr key={label as string}>
                  <td style={s.td}>{label}</td>
                  <td style={s.tdR}>{fmt(val as number)}원</td>
                  <td style={s.tdR}>{fmt((val as number) * 12)}원</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 학비 기준 */}
        <div style={s.card}>
          <div style={s.h3}>학비 기준</div>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>항목</th>
                <th style={s.thR}>금액</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['재학생 연간 학비(연납)', settings.tuition.annual_fee],
                ['재학생 연간 학비(반납)', settings.tuition.half_fee],
                ['신입생 반년치 학비', settings.tuition.new_half],
                ['월 등록금(기준)', settings.tuition.regular],
                ['학생 보증금', settings.tuition.deposit],
              ].map(([label, val]) => (
                <tr key={label as string}>
                  <td style={s.td}>{label}</td>
                  <td style={s.tdR}>{fmt(val as number)}원</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 시작 잔고 / 확정월 */}
        <div style={s.card}>
          <div style={s.h3}>기타 설정</div>
          <table style={s.table}>
            <tbody>
              <tr>
                <td style={s.td}>시작 잔고 (기초자산)</td>
                <td style={s.tdR}>{fmt(settings.start_balance)}원</td>
              </tr>
              <tr>
                <td style={s.td}>확정 월 (실적 고정)</td>
                <td style={s.tdR}>{settings.settled_months.join(', ')}월</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ─── 연도별 요약 탭 ───────────────────────────────────────────────────────
  function renderYearlySummary() {
    if (!D) return null
    const years = [...new Set([
      ...Object.keys(D.actual || {}),
      ...Object.keys(D.forecast || {})
    ])].map(Number).sort()

    return (
      <div style={s.card}>
        <div style={s.h3}>연도별 재무 요약</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>연도</th>
                <th style={s.thR}>총 수입</th>
                <th style={s.thR}>총 지출</th>
                <th style={s.thR}>순이익</th>
                <th style={s.thR}>기말 잔고</th>
                <th style={s.th}>비고</th>
              </tr>
            </thead>
            <tbody>
              {years.map(year => {
                const months = getYearMonths(year).filter(Boolean) as MonthData[]
                const inc = months.reduce((a, m) => a + m.income, 0)
                const exp = months.reduce((a, m) => a + m.total_exp, 0)
                const lastBal = months.at(-1)?.bal || 0
                const hasActual = months.some(m => m.type === 'actual')
                const hasForecast = months.some(m => m.type === 'forecast')
                return (
                  <tr key={year}>
                    <td style={{ ...s.td, fontWeight: 700 }}>{year}년</td>
                    <td style={{ ...s.tdR, color: '#4ade80' }}>{fmt(inc)}</td>
                    <td style={{ ...s.tdR, color: '#f87171' }}>{fmt(exp)}</td>
                    <td style={{ ...s.tdR, color: cls(inc - exp), fontWeight: 700 }}>{fmt(inc - exp)}</td>
                    <td style={{ ...s.tdR, color: cls(lastBal), fontWeight: 700 }}>{fmt(lastBal)}</td>
                    <td style={s.td}>
                      {hasActual && <span style={s.badge('actual')}>확정</span>}
                      {' '}
                      {hasForecast && <span style={s.badge('forecast')}>예측</span>}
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

  const tabs = [
    { id: 'dashboard', label: '📊 월별 현황' },
    { id: 'yearly', label: '📅 연도 요약' },
    { id: 'settings', label: '⚙️ 기준 설정' },
    ...(profile.role === 'admin' ? [{ id: 'admin', label: '🔧 관리자' }] : []),
  ]

  return (
    <div style={s.app}>
      {/* 헤더 */}
      <div style={s.header}>
        <div style={s.logo}>KIC 재무관리</div>
        <div style={s.nav}>
          {tabs.map(t => (
            <button key={t.id} style={s.navBtn(activeTab === t.id)} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
          {saveMsg && <span style={{ color: saveMsg.includes('실패') ? '#f87171' : '#4ade80', fontSize: 12 }}>{saveMsg}</span>}
          <span style={{ color: '#94a3b8' }}>{profile.username}</span>
          <span style={s.roleTag(profile.role)}>{profile.role}</span>
          <button style={s.logoutBtn} onClick={onLogout}>로그아웃</button>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div style={s.content}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'yearly' && renderYearlySummary()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'admin' && profile.role === 'admin' && (
          <AdminTab profile={profile} onRollback={onRollback} onReload={onReload} />
        )}
      </div>
    </div>
  )
}
