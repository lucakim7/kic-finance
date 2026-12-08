'use client'
// build: 20261209-v3-artifact-embed
import { useEffect, useRef, useState } from 'react'
import { Profile } from '@/lib/supabase'
import AdminTab from './AdminTab'

interface Props {
  profile: Profile
  onLogout: () => void
}

export default function MainApp({ profile, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<'finance' | 'admin'>('finance')
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const isAdmin = profile.role === 'admin' || profile.role === 'master'

  // 아티팩트 완전 재현 HTML (루카 법인 재무관리 시스템)
  const financeHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>KIC 법인 재무관리</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Malgun Gothic',sans-serif;background:#0f1117;color:#e2e8f0;font-size:13px}
.nav{display:flex;align-items:center;gap:0;background:#1a1d2e;border-bottom:1px solid #2d3148;padding:0 16px;height:50px;position:sticky;top:0;z-index:100}
.nav-title{color:#60a5fa;font-size:15px;font-weight:700;margin-right:20px;white-space:nowrap}
.nav-tab{padding:0 16px;height:50px;line-height:50px;cursor:pointer;color:#94a3b8;font-size:13px;border-bottom:3px solid transparent;white-space:nowrap;transition:color .15s}
.nav-tab:hover{color:#cbd5e1}
.nav-tab.active{color:#60a5fa;border-bottom:3px solid #60a5fa}
.nav-right{margin-left:auto;display:flex;align-items:center;gap:10px}
.nav-user{color:#64748b;font-size:12px}
.btn-logout{padding:4px 10px;background:transparent;border:1px solid #334155;border-radius:5px;color:#94a3b8;font-size:12px;cursor:pointer}
.btn-logout:hover{color:#e2e8f0;border-color:#94a3b8}
.panel{display:none}.panel.active{display:block}
.main-layout{display:grid;grid-template-columns:370px 1fr;height:calc(100vh - 50px);overflow:hidden}
.left-panel{background:#13162a;border-right:1px solid #2d3148;overflow-y:auto;padding:14px}
.right-panel{overflow-y:auto;padding:14px}
.section{background:#1a1d2e;border:1px solid #2d3148;border-radius:9px;padding:12px 14px;margin-bottom:12px}
.section-title{color:#94a3b8;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px}
.grade-table{width:100%;border-collapse:collapse}
.grade-table th{color:#64748b;font-size:11px;font-weight:500;padding:4px 6px;text-align:center;border-bottom:1px solid #2d3148}
.grade-table td{padding:5px 6px;text-align:center;vertical-align:middle}
.counter{display:flex;align-items:center;gap:4px;justify-content:center}
.counter button{width:20px;height:20px;border:1px solid #334155;background:#252840;color:#94a3b8;border-radius:4px;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center;line-height:1}
.counter button:hover{background:#334155;color:#e2e8f0}
.counter input{width:30px;text-align:center;background:#0f1117;border:1px solid #334155;border-radius:4px;color:#e2e8f0;padding:3px;font-size:13px}
.year-nav{display:flex;align-items:center;gap:8px;justify-content:center;margin-bottom:4px}
.year-nav button{padding:4px 10px;background:#1e2135;border:1px solid #2d3148;border-radius:5px;color:#94a3b8;cursor:pointer;font-size:12px}
.year-nav button:hover{background:#252840;color:#e2e8f0}
#year-display{color:#60a5fa;font-weight:700;font-size:15px}
#btn-this-year{display:none;background:#1d4ed8;border:none;border-radius:5px;color:#bfdbfe;font-size:11px;padding:3px 10px;cursor:pointer;margin:0 auto;display:block}
.bep-bar{background:#0f1117;border-radius:6px;padding:8px 10px;margin-bottom:4px}
.bep-label{font-size:11px;color:#64748b;margin-bottom:5px}
.bep-track{height:8px;background:#1e2135;border-radius:4px;overflow:hidden;position:relative}
.bep-fill{height:100%;background:linear-gradient(90deg,#f87171,#fbbf24,#34d399);border-radius:4px;transition:width .3s}
.bep-markers{display:flex;justify-content:space-between;margin-top:4px;font-size:10px;color:#475569}
.stat-card{background:#1a1d2e;border:1px solid #2d3148;border-radius:7px;padding:9px 11px}
.stat-label{font-size:10px;color:#64748b;margin-bottom:3px}
.stat-value{font-size:14px;font-weight:700;color:#e2e8f0}
.stat-sub{font-size:10px;color:#475569;margin-top:2px}
.db-layout{padding:16px;display:flex;flex-direction:column;gap:14px}
.grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.sum-card{background:#1a1d2e;border:1px solid #2d3148;border-radius:9px;padding:12px 14px}
.plan-table{width:100%;border-collapse:collapse;font-size:12px}
.plan-table th{background:#252840;padding:7px 10px;color:#94a3b8;font-weight:600;font-size:11px;border-bottom:1px solid #334155;text-align:center}
.plan-table td{padding:6px 10px;border-bottom:1px solid #1e2135;vertical-align:top}
.alert-item{padding:7px 11px;border-radius:6px;font-size:12px;margin-bottom:5px}
.alert-err{background:#2d1515;border:1px solid #991b1b;color:#fca5a5}
.alert-ok{background:#0f2d1a;border:1px solid #166534;color:#86efac}
#cf-table{width:100%;border-collapse:collapse;font-size:12px;min-width:600px}
#cf-table th{background:#252840;padding:7px 10px;color:#94a3b8;font-weight:600;font-size:11px;text-align:center;border-bottom:1px solid #334155;white-space:nowrap;position:sticky;top:0;z-index:3}
#cf-table th:first-child{position:sticky;left:0;z-index:4;background:#252840}
#cf-table td{padding:6px 10px;border-bottom:1px solid #1e2135;white-space:nowrap}
#cf-table td:first-child{position:sticky;left:0;background:#1a1d2e;z-index:2;font-weight:600;text-align:center}
tr.row-inc td{background:#0d1f12}
tr.row-inc td:first-child{background:#0d1f12}
tr.row-exp td{background:#1f0d0d}
tr.row-exp td:first-child{background:#1f0d0d}
tr.sum-row td{background:#13162a;font-weight:700}
tr.sum-row td:first-child{background:#13162a}
tr.sum-row.row-cumbal{background:#0a0f1e;border-top:3px solid #60a5fa;border-bottom:3px solid #60a5fa}
tr.sum-row.row-cumbal td{background:#0a0f1e}
tr.sum-row.row-cumbal td:first-child{background:#0a0f1e}
tr.row-settled td{color:#475569}
.cell-r{text-align:right}
.upload-layout{padding:16px;display:flex;flex-direction:column;gap:14px}
.upload-card{background:#1a1d2e;border:1px solid #2d3148;border-radius:9px;padding:14px 16px}
.upload-card h3{color:#94a3b8;font-size:12px;font-weight:600;margin-bottom:10px}
.drop-zone{border:2px dashed #334155;border-radius:8px;padding:24px;text-align:center;cursor:pointer;transition:all .2s;background:#13162a}
.drop-zone:hover,.drop-zone.drag{border-color:#60a5fa;background:#0d1529}
.drop-zone p{color:#64748b;font-size:12px;margin-top:4px}
.btn{padding:6px 14px;border-radius:6px;border:none;cursor:pointer;font-size:12px;font-weight:600}
.btn-primary{background:#1d4ed8;color:#bfdbfe}.btn-primary:hover{background:#1e40af}
.btn-green{background:#166534;color:#86efac}.btn-green:hover{background:#14532d}
.btn-sm{padding:4px 10px;font-size:11px}
.tx-item{display:flex;gap:8px;padding:5px 0;border-bottom:1px solid #1e2135;font-size:12px;align-items:flex-start}
.tx-date{color:#64748b;min-width:28px}
.tx-desc{color:#94a3b8;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tx-amt{font-weight:600;min-width:80px;text-align:right}
.fixedcost-layout{padding:16px;display:flex;flex-direction:column;gap:14px}
.cost-card{background:#1a1d2e;border:1px solid #2d3148;border-radius:9px;padding:14px}
.cost-card h3{color:#94a3b8;font-size:12px;font-weight:600;margin-bottom:10px}
.cost-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid #1e2135}
.cost-unit{color:#64748b;font-size:11px;margin-left:6px}
.re-table{width:100%;border-collapse:collapse;font-size:12px}
.re-table th{background:#252840;padding:6px 8px;color:#94a3b8;font-weight:600;font-size:11px;text-align:center;border-bottom:1px solid #334155}
.re-table td{padding:5px 8px;border-bottom:1px solid #1e2135}
.mapping-row{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #1e2135}
.mapping-cat{color:#94a3b8;font-size:12px;min-width:90px;font-weight:600}
.mapping-keywords{flex:1;background:#0f1117;border:1px solid #334155;border-radius:5px;color:#e2e8f0;padding:5px 8px;font-size:12px}
.analysis-layout{padding:16px;display:flex;flex-direction:column;gap:14px}
.green{color:#34d399}.red{color:#f87171}.blue{color:#60a5fa}.yellow{color:#fbbf24}.gray{color:#94a3b8}
.badge{display:inline-block;padding:1px 6px;border-radius:3px;font-size:10px;font-weight:600}
.badge-settled{background:#1e3a2f;color:#34d399;border:1px solid #166534}
.badge-cur{background:#1e2d4a;color:#60a5fa;border:1px solid #1d4ed8}
.badge-fut{background:#1a1a2e;color:#64748b;border:1px solid #334155}
.row-settled td{color:#34d399!important}.row-actual td{color:#60a5fa!important}
.cell-income{color:#34d399!important;font-weight:700}.cell-expense{color:#f87171!important;font-weight:700}
.cell-pos{color:#34d399!important;font-weight:700}.cell-neg{color:#f87171!important;font-weight:700}
.settle-input{font-family:'Malgun Gothic',sans-serif}
.btn-settle{padding:3px 10px;border-radius:4px;font-size:11px;cursor:pointer;border:1px solid #334155;background:#1e2135;color:#94a3b8}
.btn-settle-active{background:#1d4ed8;border-color:#1d4ed8;color:#bfdbfe}
.btn-settle-done{background:#166534;border-color:#166534;color:#86efac}
.event-form{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.event-form input,.event-form select{background:#0f1117;border:1px solid #334155;border-radius:5px;color:#e2e8f0;padding:5px 8px;font-size:12px}
.event-item{display:flex;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid #1e2135;font-size:12px}
.ex-form{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.ex-form select,.ex-form input{background:#0f1117;border:1px solid #334155;border-radius:5px;color:#e2e8f0;padding:5px 8px;font-size:12px}
input:focus,select:focus{outline:1px solid #60a5fa}
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-track{background:#13162a}
::-webkit-scrollbar-thumb{background:#2d3148;border-radius:3px}
</style>
</head>
<body>

<div class="nav">
  <div class="nav-title">📊 KIC 법인</div>
  <div class="nav-tab active" onclick="showTab('dashboard',this)">📈 대시보드</div>
  <div class="nav-tab" onclick="showTab('main',this)">🏠 현금흐름</div>
  <div class="nav-tab" onclick="showTab('fixedcost',this)">📋 비용 현황</div>
  <div class="nav-tab" onclick="showTab('upload',this)">📂 실적 업로드</div>
  <div class="nav-tab" onclick="showTab('analysis',this)">🎯 분석</div>
  <div class="nav-right">
    <span class="nav-user" id="nav-username"></span>
    <button class="btn-logout" onclick="window.parent.postMessage({type:'logout'},'*')">로그아웃</button>
  </div>
</div>

<!-- 대시보드 탭 -->
<div id="tab-dashboard" class="panel active">
  <div class="db-layout">
    <div class="grid-4" id="db-cards"></div>
    <div class="grid-2">
      <div class="sum-card">
        <div class="section-title" style="margin-bottom:10px">📥 추가 수입/지출 입력</div>
        <div class="ex-form">
          <select id="ex-month">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1}월</option>`).join('')}</select>
          <select id="ex-type" onchange="updateExCategory()"><option value="income">수입</option><option value="expense">지출</option></select>
          <select id="ex-category"></select>
          <input id="ex-amount" type="text" placeholder="금액" style="width:90px" oninput="this.value=this.value.replace(/[^0-9,]/g,'')">
          <input id="ex-label" type="text" placeholder="메모" style="width:100px">
          <button class="btn btn-primary btn-sm" onclick="addExtra()">추가</button>
        </div>
        <div id="extra-list"></div>
      </div>
      <div class="sum-card">
        <div class="section-title" style="margin-bottom:10px">⚠️ 알림</div>
        <div id="db-alerts"></div>
      </div>
    </div>
    <div class="sum-card">
      <div class="section-title" style="margin-bottom:10px">📅 연간 계획</div>
      <div id="db-bep"></div>
    </div>
    <div class="sum-card">
      <div class="section-title" style="margin-bottom:10px">🔑 보증금 현황</div>
      <div id="db-chart"></div>
    </div>
  </div>
</div>

<!-- 현금흐름 탭 -->
<div id="tab-main" class="panel">
  <div class="main-layout">
    <div class="left-panel">
      <div class="section">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div class="section-title" style="margin-bottom:0">👥 학생 현황</div>
          <span id="year-badge" class="badge badge-settled" style="display:none"></span>
        </div>
        <div class="year-nav">
          <button onclick="changeYear(-1)">◀</button>
          <span id="year-display">2026년</span>
          <button onclick="changeYear(1)">▶</button>
        </div>
        <button id="btn-this-year" onclick="goThisYear()"></button>
        <div style="margin-top:10px">
          <table class="grade-table">
            <thead><tr><th>학년</th><th>3월 입학</th><th>9월 입학</th></tr></thead>
            <tbody>
              <tr><td style="color:#94a3b8">1학년</td>
                <td><div class="counter"><button onclick="ch('g1_mar',-1)">-</button><input id="inp-g1_mar" value="4" oninput="set('g1_mar',this.value)"><button onclick="ch('g1_mar',1)">+</button></div></td>
                <td><div class="counter"><button onclick="ch('g1_sep',-1)">-</button><input id="inp-g1_sep" value="0" oninput="set('g1_sep',this.value)"><button onclick="ch('g1_sep',1)">+</button></div></td>
              </tr>
              <tr><td style="color:#94a3b8">2학년</td>
                <td><div class="counter"><button onclick="ch('g2_mar',-1)">-</button><input id="inp-g2_mar" value="4" oninput="set('g2_mar',this.value)"><button onclick="ch('g2_mar',1)">+</button></div></td>
                <td><div class="counter"><button onclick="ch('g2_sep',-1)">-</button><input id="inp-g2_sep" value="1" oninput="set('g2_sep',this.value)"><button onclick="ch('g2_sep',1)">+</button></div></td>
              </tr>
              <tr><td style="color:#94a3b8">3학년</td>
                <td><div class="counter"><button onclick="ch('g3_mar',-1)">-</button><input id="inp-g3_mar" value="4" oninput="set('g3_mar',this.value)"><button onclick="ch('g3_mar',1)">+</button></div></td>
                <td><div class="counter"><button onclick="ch('g3_sep',-1)">-</button><input id="inp-g3_sep" value="2" oninput="set('g3_sep',this.value)"><button onclick="ch('g3_sep',1)">+</button></div></td>
              </tr>
              <tr><td style="color:#64748b;font-size:11px" colspan="3">전년도 졸업생
                <div class="counter" style="justify-content:flex-start;gap:4px;margin-top:4px">
                  <button onclick="S.prevGrad=Math.max(0,S.prevGrad-1);updateGradDisplay();render()">-</button>
                  <input id="inp-prev-grad" value="0" style="width:36px" oninput="S.prevGrad=Math.max(0,parseInt(this.value)||0);updateGradDisplay();render()">
                  <button onclick="S.prevGrad++;updateGradDisplay();render()">+</button>
                  <span id="grad-refund-display" style="font-size:11px;color:#64748b;margin-left:4px">0명</span>
                </div>
              </td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="section">
        <div class="section-title">📊 손익분기</div>
        <div class="bep-bar">
          <div class="bep-label" id="bep-label-text"></div>
          <div class="bep-track"><div class="bep-fill" id="bep-fill" style="width:0%"></div></div>
          <div class="bep-markers"><span>0명</span><span id="bep-mid"></span><span>40명</span></div>
        </div>
        <div style="font-size:11px;color:#64748b;text-align:center" id="bep-detail"></div>
      </div>
      <div class="section">
        <div class="section-title">📅 이벤트 등록</div>
        <div class="event-form">
          <select id="ev-month">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1}월</option>`).join('')}</select>
          <select id="ev-type" onchange="toggleEventFields()">
            <option value="income">수입</option>
            <option value="expense">지출</option>
            <option value="rent_change">임차료 변경</option>
          </select>
          <input id="ev-amount" type="text" placeholder="금액" style="width:85px">
          <input id="ev-label" type="text" placeholder="내역" style="width:100px">
          <input id="ev-prop-idx" type="number" placeholder="부동산#" style="width:65px;display:none" min="0">
          <button class="btn btn-primary btn-sm" onclick="addEvent()">추가</button>
        </div>
        <div id="event-list"></div>
      </div>
    </div>
    <div class="right-panel">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <div style="font-size:14px;font-weight:700;color:#94a3b8" id="cf-year-label">📅 2026년 월별 현금흐름</div>
        <div style="font-size:11px;color:#64748b">💡 수입행 클릭 → 추가수입 편집 / 지출행 클릭 → 추가지출 편집</div>
      </div>
      <div style="overflow-x:auto">
        <table id="cf-table">
          <thead id="cf-head"></thead>
          <tbody id="cf-body"></tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- 비용 현황 탭 -->
<div id="tab-fixedcost" class="panel">
  <div class="fixedcost-layout">
    <div class="grid-4">
      <div class="cost-card">
        <h3>👥 인건비</h3>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">급여</span>
          <div style="display:flex;align-items:center"><div id="fc-salary-wrap"></div><span class="cost-unit">원/월</span></div></div>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">세금/보험</span>
          <div style="display:flex;align-items:center"><div id="fc-tax-wrap"></div><span class="cost-unit">원/월</span></div></div>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">강사료</span>
          <div style="display:flex;align-items:center"><div id="fc-teacher-wrap"></div><span class="cost-unit">원/월</span></div></div>
      </div>
      <div class="cost-card">
        <h3>🏢 사무실/기타고정비</h3>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">사무실 임차료<br><span style="font-size:10px;color:#475569">(부동산 사무실 월세 합계)</span></span>
          <div style="display:flex;align-items:center"><span id="fc-office-display" style="width:110px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block">0</span><span class="cost-unit">원/월</span></div></div>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">기타 고정비</span>
          <div style="display:flex;align-items:center"><div id="fc-misc-wrap"></div><span class="cost-unit">원/월</span></div></div>
      </div>
      <div class="cost-card" id="program-cost-card">
        <h3>📚 프로그램 비용</h3>
        <div id="program-controls"></div>
      </div>
      <div class="cost-card">
        <h3>🚗 교통/차량</h3>
        <div class="cost-row"><span style="color:#94a3b8;font-size:12px">차량 유지비</span>
          <div style="display:flex;align-items:center"><div id="fc-car-wrap"></div><span class="cost-unit">원/월</span></div></div>
      </div>
    </div>
    <div class="cost-card">
      <h3>🏢 부동산 현황</h3>
      <div style="overflow-x:auto">
        <table class="re-table">
          <thead><tr><th>이름</th><th>유형</th><th>보증금</th><th>월세</th><th>관리비</th><th></th></tr></thead>
          <tbody id="re-tbody"></tbody>
        </table>
      </div>
      <div style="margin-top:8px;font-size:12px;color:#64748b" id="re-total"></div>
      <button class="btn btn-primary btn-sm" style="margin-top:8px" onclick="addProperty()">+ 부동산 추가</button>
    </div>
    <div class="cost-card">
      <h3>🔑 키워드 매핑 (거래 자동 분류)</h3>
      <div id="keyword-mapping"></div>
      <button class="btn btn-green btn-sm" style="margin-top:10px" onclick="saveKeywords()">키워드 저장 & 재분류</button>
    </div>
  </div>
</div>

<!-- 실적 업로드 탭 -->
<div id="tab-upload" class="panel">
  <div class="upload-layout">
    <div style="display:flex;gap:14px;flex-wrap:wrap">
      <div class="upload-card" style="flex:1;min-width:280px">
        <h3>1단계: 거래내역 업로드 & 분류</h3>
        <div class="drop-zone" id="step1-zone"
          ondragover="event.preventDefault();this.classList.add('drag')"
          ondragleave="this.classList.remove('drag')"
          ondrop="this.classList.remove('drag');loadStep1(event.dataTransfer.files[0])"
          onclick="document.getElementById('step1-file').click()">
          <div style="font-size:24px">📂</div>
          <div style="color:#94a3b8;font-size:13px;font-weight:600;margin-top:4px">클릭 또는 드래그</div>
          <p>엑셀 거래내역 파일</p>
        </div>
        <input type="file" id="step1-file" accept=".xlsx,.xls,.csv" style="display:none" onchange="loadStep1(this.files[0])">
        <div id="step1-status" style="margin-top:8px;font-size:12px;color:#64748b"></div>
        <button class="btn btn-green btn-sm" id="step1-download" style="display:none;margin-top:6px" onclick="downloadClassified()">📥 분류 결과 다운로드</button>
      </div>
      <div class="upload-card" style="flex:1;min-width:280px" id="step2-card">
        <h3>2단계: 분류 완료 파일 업로드</h3>
        <div class="drop-zone"
          ondragover="event.preventDefault();this.classList.add('drag')"
          ondragleave="this.classList.remove('drag')"
          ondrop="this.classList.remove('drag');loadStep2(event.dataTransfer.files[0])"
          onclick="document.getElementById('step2-file').click()">
          <div style="font-size:24px">✅</div>
          <div style="color:#94a3b8;font-size:13px;font-weight:600;margin-top:4px">클릭 또는 드래그</div>
          <p>검토 완료된 분류 파일</p>
        </div>
        <input type="file" id="step2-file" accept=".xlsx,.xls,.csv" style="display:none" onchange="loadStep2(this.files[0])">
        <div id="step2-status" style="margin-top:8px;font-size:12px;color:#64748b"></div>
      </div>
    </div>
    <div class="upload-card">
      <h3 style="display:flex;align-items:center;gap:6px">🔍 미분류 항목 <span id="uncat-count" style="color:#f87171;font-size:11px"></span></h3>
      <div id="uncat-panel" style="max-height:300px;overflow-y:auto"></div>
    </div>
    <div class="upload-card">
      <h3>📋 월별 실적 (확정/업로드 데이터)</h3>
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:11px;min-width:900px">
          <thead>
            <tr style="background:#252840;border-bottom:1px solid #334155">
              <th style="padding:6px 8px;color:#94a3b8;text-align:center">월</th>
              <th style="padding:6px 8px;color:#34d399;text-align:right">수입</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">급여</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">기숙사</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">교통</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">세금</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">강사</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">사무실</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">급식</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">학비</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">기타</th>
              <th style="padding:6px 8px;color:#f87171;text-align:right">지출계</th>
              <th style="padding:6px 8px;color:#60a5fa;text-align:right">순손익</th>
              <th style="padding:6px 8px;color:#a78bfa;text-align:right">법인잔고</th>
              <th style="padding:6px 8px;color:#94a3b8;text-align:right">차이</th>
              <th style="padding:6px 8px;text-align:center">확정</th>
            </tr>
          </thead>
          <tbody id="monthly-actual-body"></tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- 분석 탭 -->
<div id="tab-analysis" class="panel">
  <div class="analysis-layout">
    <div class="grid-2">
      <div class="sum-card">
        <div class="section-title" style="margin-bottom:10px">📊 시나리오 분석 (학생 수 기준)</div>
        <div id="scenario-tbl"></div>
      </div>
      <div class="sum-card">
        <div class="section-title" style="margin-bottom:10px">💰 1인당 수익 계산</div>
        <div id="per-student"></div>
      </div>
    </div>
    <div class="sum-card">
      <div class="section-title" style="margin-bottom:10px">📝 계산 가정</div>
      <div id="assumptions" style="font-size:12px;line-height:2;color:#94a3b8"></div>
    </div>
  </div>
</div>

<script>
const THIS_YEAR = 2026;
const MN = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

function getExpRowDefs() { return S.customExpRows; }
function getIncRowDefs() { return S.customIncRows; }

const S = {
  startBalance: 235523832,
  viewYear: THIS_YEAR,
  yearData: { 2027:{}, 2028:{}, 2029:{} },
  students: { g1_mar:{val:4}, g1_sep:{val:0}, g2_mar:{val:4}, g2_sep:{val:1}, g3_mar:{val:4}, g3_sep:{val:2} },
  costs: {
    salary:{val:22000000}, dorm:{val:7200000}, bus:{val:1760000}, car:{val:2500000},
    tax:{val:3500000}, teacher:{val:2700000}, office:{val:13000000}, meals:{val:3900000}, misc:{val:3500000}
  },
  tuition: {
    regular:{val:3100000,label:'학비(분기별)',unit:'원/회'},
    new_half:{val:6100000,label:'신입 반년비',unit:'원'},
    annual_fee:{val:40000000,label:'연간학비',unit:'원/년'},
    half_fee:{val:20000000,label:'반년학비',unit:'원'},
    deposit:{val:10000000,label:'보증금',unit:'원/명'}
  },
  customExpRows:[
    {id:'salary',label:'급여'},{id:'tax',label:'세금/보험'},{id:'promo',label:'홍보비'},
    {id:'teacher',label:'강사료'},{id:'office',label:'사무실임차료'},{id:'dorm',label:'기숙사비'},
    {id:'tuition',label:'학비지출(분기)'},{id:'dormfee',label:'기숙사학비'},{id:'meals',label:'급식비'},
    {id:'event',label:'행사비'},{id:'bus',label:'통학버스'},{id:'card',label:'법인카드'},
    {id:'car',label:'차량유지'},{id:'misc',label:'기타지출'},{id:'refund',label:'보증금환불'},
    {id:'advance',label:'가수금 출금'}
  ],
  customIncRows:[
    {id:'ann',label:'연간학비수입'},{id:'dep',label:'보증금수입'},
    {id:'short',label:'단기프로그램'},{id:'other',label:'기타수입'}
  ],
  actualData: {
    1:{income:113215763,ann:84418550,dep:0,short:0,other:28797213,salary:22828642,tax:3897840,promo:0,teacher:0,office:13511025,dorm:14189500,tuition:12948500,dormfee:8880000,meals:0,event:0,bus:0,card:577700,car:2921200,misc:16273730,refund:0,advance:15622482,total_exp:111650619,bal:237088976},
    2:{income:91198740,ann:0,dep:0,short:18000000,other:73198740,salary:25246433,tax:4654560,promo:0,teacher:0,office:13748537,dorm:8100400,tuition:965880,dormfee:0,meals:0,event:0,bus:1760000,card:83330,car:2455320,misc:70261490,refund:0,advance:148758708,total_exp:276034658,bal:52253058},
    3:{income:158606766,ann:0,dep:0,short:147000000,other:11606766,salary:16510465,tax:3181750,promo:0,teacher:2739810,office:13036053,dorm:12681720,tuition:41170350,dormfee:8360000,meals:7848360,event:0,bus:1760000,card:386100,car:2458520,misc:3341600,refund:85248942,advance:0,total_exp:198723670,bal:12136154},
    4:{income:116688628,ann:0,dep:0,short:100000000,other:16688628,salary:16277285,tax:3227940,promo:0,teacher:2533550,office:12812412,dorm:10097740,tuition:0,dormfee:8360000,meals:2917980,event:0,bus:1760000,card:1387770,car:2455320,misc:5559840,refund:0,advance:10153741,total_exp:77543578,bal:51281204},
    5:{income:51108111,ann:21073349,dep:0,short:30000000,other:34762,salary:16484835,tax:3909270,promo:0,teacher:2264040,office:12647866,dorm:10688590,tuition:41170350,dormfee:0,meals:4024800,event:0,bus:1760000,card:4630980,car:2455320,misc:1437860,refund:0,advance:6500000,total_exp:107973911,bal:-5584596},
    6:{income:96790018,ann:21763896,dep:0,short:63120000,other:11906122,salary:16379805,tax:3281880,promo:0,teacher:2648660,office:14226344,dorm:11624610,tuition:6393408,dormfee:0,meals:0,event:0,bus:1760000,card:71940,car:2455320,misc:2991776,refund:0,advance:0,total_exp:61833743,bal:29371679},
    7:{income:88641826,ann:84362014,dep:0,short:0,other:4279812,salary:16524188,tax:3281220,promo:0,teacher:963890,office:11485232,dorm:11010080,tuition:14992000,dormfee:8360000,meals:2113020,event:0,bus:1760000,card:2284641,car:2895340,misc:4080371,refund:0,advance:3642780,total_exp:83392762,bal:34620743}
  },
  settledMonths: {1:true,2:true,3:true,4:true,5:true,6:true,7:true},
  events: [], transactions: [], monthEndBalances: {},
  properties: [{name:'사무실', type:'office', deposit:0, monthly_rent:13000000, maintenance:0}],
  extraIncome: {}, extraExpense: {}, extraEntries: [], prevGrad: 0,
  customCategoryMap: {}, salesTarget: 0,
};

const CATEGORIES = {
  salary: {label:'급여', keywords:'급여,월급,salary,인건비'},
  dorm: {label:'기숙사', keywords:'기숙사,dormitory,숙소'},
  transport: {label:'교통/버스', keywords:'버스,교통,transport,주유,톨게이트,고속도로'},
  tax: {label:'세금/보험', keywords:'세금,보험,4대보험,국민연금,건강보험,고용보험,산재,세무'},
  teacher: {label:'강사료', keywords:'강사,tutor,선생,코치,instructor'},
  office: {label:'사무실', keywords:'임차,월세,관리비,사무실,office'},
  meals: {label:'급식', keywords:'급식,식비,식당,meals,점심,저녁,catering'},
  tuition: {label:'학비지출', keywords:'학비,등록금,tuition fee,수업료'},
  income: {label:'수입', keywords:'입금,수입,income,학비수입,프로그램수입,보증금'},
  misc: {label:'기타', keywords:''}
};

function extraByCat(type, cat) {
  return S.extraEntries.filter(e => e.year===S.viewYear && e.type===type && e.category===cat)
    .reduce((s, e) => s + (e.amount||0), 0);
}

function getEventEffects(year, month) {
  let incExtra = 0, expExtra = 0;
  S.events.filter(ev => ev.year===year && ev.month===month).forEach(ev => {
    if (ev.type === 'income') incExtra += (ev.amount||0);
    else if (ev.type === 'expense') expExtra += (ev.amount||0);
  });
  return { incExtra, expExtra };
}

function getRentAdjustment(year, upToMonth) {
  let adj = 0;
  S.events.filter(ev => ev.year===year && ev.type==='rent_change' && ev.month<=upToMonth).forEach(ev => {
    const propIdx = parseInt(ev.propIdx)||0;
    if (S.properties[propIdx]) adj += (ev.amount||0);
  });
  return adj;
}

function totalActive() {
  const s = S.students;
  return s.g1_mar.val + s.g1_sep.val + s.g2_mar.val + s.g2_sep.val + s.g3_mar.val + s.g3_sep.val;
}

function bepInfo() {
  const s = S.students;
  const fixedAnnual = (
    S.costs.salary.val + S.costs.tax.val + S.costs.teacher.val +
    S.costs.office.val + S.costs.dorm.val + S.costs.meals.val +
    S.costs.bus.val + S.costs.car.val + S.costs.misc.val
  ) * 12;
  const perStudent = S.tuition.annual_fee.val - S.tuition.regular.val * 4;
  const bep = perStudent > 0 ? Math.ceil(fixedAnnual / perStudent) : 0;
  return { bep, perStudent, fixedAnnual };
}

function fmt(n) { return (n||0).toLocaleString(); }
function fmtS(n) { return (n>=0?'+':'')+n.toLocaleString(); }
function fmtA(n) { return (n/100000000).toFixed(1); }
function parseComma(v) { return parseInt(String(v||'0').replace(/[,]/g,''))||0; }
function numInp(val, style, placeholder, oninput) {
  return \`<input type="text" inputmode="numeric" value="\${(val||0).toLocaleString()}" placeholder="\${placeholder||''}" style="\${style}" oninput="this.value=this.value.replace(/[^0-9,]/g,'');\${oninput}" onblur="\${oninput}">\`;
}

function calc() {
  const s = S.students;
  const yr = S.viewYear;
  const isHistorical = yr < THIS_YEAR;
  const rows = [];
  let runBal = S.startBalance;

  for (let m = 1; m <= 12; m++) {
    const isSettled = S.settledMonths[m] && yr === THIS_YEAR;
    const ad = isSettled || isHistorical ? S.actualData[m] : null;

    if (ad && (isSettled || isHistorical)) {
      runBal += (ad.income||0) - (ad.total_exp||0);
      rows.push({...ad, m, bal:runBal, isSettled:true, net:(ad.income||0)-(ad.total_exp||0)});
      continue;
    }

    const { incExtra, expExtra } = getEventEffects(yr, m);
    const rentAdj = getRentAdjustment(yr, m);
    const ei = (S.extraIncome[m]||[]).reduce((s,x)=>s+(x.amount||0),0);
    const ee = (S.extraExpense[m]||{}).amount||0;
    const extraIncEntries = S.extraEntries.filter(e=>e.year===yr&&e.month===m&&e.type==='income').reduce((s,e)=>s+(e.amount||0),0);
    const extraExpEntries = S.extraEntries.filter(e=>e.year===yr&&e.month===m&&e.type==='expense').reduce((s,e)=>s+(e.amount||0),0);

    // 수입 계산
    let ann = 0, dep = 0, short = 0, other = 0;
    // 1월: 1학년 3월 입학 보증금 + 연간비
    if (m === 1) {
      dep += s.g1_mar.val * S.tuition.deposit.val;
      ann += s.g1_mar.val * S.tuition.annual_fee.val;
    }
    // 3월: 보증금 환불(전년도 졸업생), 2학년 3월 갱신
    if (m === 3) {
      dep -= (S.prevGrad||0) * S.tuition.deposit.val;
      ann += s.g2_mar.val * S.tuition.annual_fee.val;
    }
    // 6월: 1학년 9월 입학 보증금+연간비, 2학년9월·3학년9월 갱신
    if (m === 6) {
      dep += s.g1_sep.val * S.tuition.deposit.val;
      ann += s.g1_sep.val * S.tuition.annual_fee.val;
      ann += s.g2_sep.val * S.tuition.annual_fee.val;
      ann += s.g3_sep.val * S.tuition.half_fee.val;
    }
    // 7월: 1학년 3월 연간비 (실제는 7월 재납입)
    // 10월: 3학년3월 연간비, 2학년3월 갱신
    if (m === 10) {
      ann += s.g3_mar.val * S.tuition.annual_fee.val;
      ann += s.g2_mar.val * S.tuition.annual_fee.val;
    }

    ann += incExtra + ei + extraIncEntries;
    const totalInc = ann + dep + short + other;

    // 지출 계산
    const noTeacher = [1,2,8].includes(m);
    const salary = S.costs.salary.val;
    const tax = S.costs.tax.val;
    const teacher = noTeacher ? 0 : S.costs.teacher.val;
    const officeBase = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
    const officeAdj = officeBase + rentAdj + S.properties.reduce((s,p)=>s+(parseInt(p.maintenance)||0),0);
    const dorm = S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
    const noMeals = [1,2,6,8].includes(m);
    const meals = noMeals ? 0 : S.costs.meals.val;
    const bus = S.costs.bus.val;
    const car = S.costs.car.val;
    const misc = S.costs.misc.val;
    // 학비 지출: 3월, 6월, 9월, 12월 분기별
    const tuitionOut = [3,6,9,12].includes(m) ? S.tuition.regular.val * totalActive() : 0;
    // 기숙사 학비: 3,9월
    const dormfee = [3,9].includes(m) ? S.costs.dorm.val * totalActive() : 0;
    const eventExp = expExtra + ee + extraExpEntries;
    const advance = 0;

    const total_exp = salary+tax+teacher+officeAdj+dorm+tuition+dormfee+meals+bus+car+misc+tuitionOut+eventExp+advance;
    const net = totalInc - total_exp;
    runBal += net;

    rows.push({
      m, ann, dep, short, other, totalInc,
      salary, tax, promo:0, teacher, office:officeAdj, dorm, tuition:tuitionOut, dormfee,
      meals, event:expExtra, bus, card:0, car, misc, refund:0, advance,
      total_exp, net, bal:runBal, isSettled:false
    });
  }

  const totalInc = rows.reduce((s,r)=>s+(r.totalInc||r.income||0),0);
  const totalExp = rows.reduce((s,r)=>s+(r.total_exp||0),0);
  return { rows, totalInc, totalExp, annualNet: totalInc-totalExp, finalBal: runBal };
}

function render() {
  const r = calc();
  renderMain(r);
  renderDashboard(r);
  renderAnalysis(r);
  renderMonthlyActual();
  renderExtraList();
  saveData();
  // BEP bar
  const { bep, perStudent, fixedAnnual } = bepInfo();
  const cur = totalActive();
  const pct = Math.min(100, Math.round(cur/40*100));
  const bepEl = document.getElementById('bep-fill');
  if (bepEl) bepEl.style.width = pct + '%';
  const lbl = document.getElementById('bep-label-text');
  if (lbl) lbl.textContent = \`현재 \${cur}명 / 손익분기 \${bep}명\`;
  const mid = document.getElementById('bep-mid');
  if (mid) mid.textContent = bep + '명(BEP)';
  const det = document.getElementById('bep-detail');
  if (det) {
    const diff = cur - bep;
    det.textContent = diff >= 0 ? \`✅ BEP 초과 +\${diff}명 / 연 추정순이익 \${fmtS(r.annualNet)}\` : \`⚠️ BEP 미달 \${diff}명\`;
    det.style.color = diff >= 0 ? '#34d399' : '#f87171';
  }
}

function renderMain(r) {
  const incRows = getIncRowDefs();
  const expRows = getExpRowDefs();
  const months = Array.from({length:12},(_,i)=>i+1);

  let headHtml = '<tr><th>항목</th>' + months.map(m => {
    const row = r.rows[m-1];
    const cls = row.isSettled ? 'badge-settled' : (S.viewYear===THIS_YEAR&&m===new Date().getMonth()+1?'badge-cur':'badge-fut');
    const badge = \`<span class="badge \${cls}">\${row.isSettled?'확정':'예측'}</span>\`;
    return \`<th>\${MN[m-1]}<br>\${badge}</th>\`;
  }).join('') + '<th>합계</th></tr>';
  document.getElementById('cf-head').innerHTML = headHtml;

  let bodyHtml = '';
  // 수입 그룹
  bodyHtml += \`<tr class="row-inc"><td colspan="\${14}" style="color:#34d399;font-weight:700;padding:5px 10px;font-size:11px">▼ 수입</td></tr>\`;
  incRows.forEach(row => {
    const vals = r.rows.map(rx => rx[row.id]||rx.income&&row.id==='totalInc'?rx[row.id]||0:0);
    // ann,dep,short,other 맵핑
    const getVal = (rx) => {
      if (row.id === 'ann') return rx.ann||0;
      if (row.id === 'dep') return rx.dep||0;
      if (row.id === 'short') return rx.short||0;
      if (row.id === 'other') return rx.other||0;
      return 0;
    };
    const total = r.rows.reduce((s,rx)=>s+getVal(rx),0);
    bodyHtml += \`<tr class="row-inc"><td style="padding-left:16px;color:#94a3b8">\${row.label}</td>\` +
      r.rows.map(rx => \`<td class="cell-r">\${getVal(rx)?fmt(getVal(rx)):'-'}</td>\`).join('') +
      \`<td class="cell-r green">\${total?fmt(total):'-'}</td></tr>\`;
  });
  // 수입 합계
  const totalIncArr = r.rows.map(rx=>rx.totalInc||rx.income||0);
  bodyHtml += \`<tr class="sum-row"><td style="color:#34d399">수입 합계</td>\` +
    r.rows.map((rx,i) => {
      const v = totalIncArr[i];
      const hasEI = (S.extraIncome[i+1]||[]).length > 0;
      return \`<td class="cell-r"><span class="green" style="cursor:\${hasEI?'pointer':'default'}" onclick="editPlanIncome(\${i+1})">\${fmt(v)}\${hasEI?'✏️':''}</span></td>\`;
    }).join('') +
    \`<td class="cell-r green">\${fmt(r.totalInc)}</td></tr>\`;

  // 지출 그룹
  bodyHtml += \`<tr class="row-exp"><td colspan="\${14}" style="color:#f87171;font-weight:700;padding:5px 10px;font-size:11px">▼ 지출</td></tr>\`;
  expRows.forEach(row => {
    const getVal = (rx) => rx[row.id]||0;
    const total = r.rows.reduce((s,rx)=>s+getVal(rx),0);
    if (!total && !r.rows.some(rx=>getVal(rx))) return;
    bodyHtml += \`<tr class="row-exp"><td style="padding-left:16px;color:#94a3b8">\${row.label}</td>\` +
      r.rows.map(rx => \`<td class="cell-r">\${getVal(rx)?fmt(getVal(rx)):'-'}</td>\`).join('') +
      \`<td class="cell-r red">\${total?fmt(total):'-'}</td></tr>\`;
  });
  // 지출 합계
  bodyHtml += \`<tr class="sum-row"><td style="color:#f87171">지출 합계</td>\` +
    r.rows.map((rx,i) => {
      const hasEE = (S.extraExpense[i+1]);
      return \`<td class="cell-r"><span class="red" style="cursor:\${hasEE?'pointer':'default'}" onclick="editExtraExpense(\${i+1})">\${fmt(rx.total_exp||0)}\${hasEE?'✏️':''}</span></td>\`;
    }).join('') +
    \`<td class="cell-r red">\${fmt(r.totalExp)}</td></tr>\`;

  // 월 순손익
  bodyHtml += \`<tr class="sum-row"><td>월 순손익</td>\` +
    r.rows.map(rx => { const v=rx.net||(rx.income||rx.totalInc||0)-(rx.total_exp||0); return \`<td class="cell-r \${v>=0?'green':'red'}">\${fmtS(v)}</td>\`; }).join('') +
    \`<td class="cell-r \${r.annualNet>=0?'green':'red'}">\${fmtS(r.annualNet)}</td></tr>\`;

  // 누적 잔고
  bodyHtml += \`<tr class="sum-row row-cumbal"><td>📊 누적 잔고</td>\` +
    r.rows.map(rx => \`<td class="cell-r" style="color:#60a5fa;font-weight:800">\${fmt(rx.bal)}</td>\`).join('') +
    \`<td class="cell-r" style="color:#60a5fa;font-weight:800">\${fmt(r.finalBal)}</td></tr>\`;

  document.getElementById('cf-body').innerHTML = bodyHtml;
}

function renderDashboard(r) {
  const stuCnt = totalActive();
  const stuDep = stuCnt * S.tuition.deposit.val;
  const reDep = S.properties.reduce((s,p)=>s+(parseInt(p.deposit)||0),0);
  const totalDep = stuDep + reDep;
  const { bep } = bepInfo();

  document.getElementById('db-cards').innerHTML = [
    {label:'💰 시작 잔고', val:fmt(S.startBalance), sub:'기초잔고', cls:''},
    {label:'📈 연간 수입', val:fmt(r.totalInc), sub:'예측', cls:'green'},
    {label:'📉 연간 지출', val:fmt(r.totalExp), sub:'예측', cls:'red'},
    {label:'🎯 연말 잔고', val:fmt(r.finalBal), sub:r.finalBal>=0?'흑자':'적자', cls:r.finalBal>=0?'green':'red'},
  ].map(c=>\`<div class="stat-card"><div class="stat-label">\${c.label}</div><div class="stat-value \${c.cls}">\${c.val}</div><div class="stat-sub">\${c.sub}</div></div>\`).join('');

  let planRows = '';
  r.rows.forEach((row, i) => {
    const m = i + 1;
    const isSettled = !!S.settledMonths[m];
    const badge = isSettled ? '<span class="badge badge-settled">확정</span>' : '<span class="badge badge-fut">예측</span>';
    const incText = [
      ['연간학비', row.ann||0],['보증금', row.dep||0],['단기프로그램', row.short||0],['기타', row.other||0]
    ].filter(([,v])=>v>0).map(([k,v])=>\`<span style="color:#34d399">\${k}</span> \${fmt(v)}\`).join('<br>') || '-';

    const fixedSum = (row.salary||0)+(row.dorm||0)+(row.office||0)+(row.tax||0)+(row.car||0)+(row.bus||0)+(row.teacher||0);
    const tuitionSum = (row.tuition||0)+(row.dormfee||0)+(row.meals||0);
    const miscSum = (row.misc||0)+(row.card||0)+(row.refund||0)+(row.event||0);
    const expText = [['고정비',fixedSum],['학비',tuitionSum],['기타',miscSum]]
      .filter(([,v])=>v>0).map(([k,v])=>\`<span style="color:#f87171">\${k}</span> \${fmt(v)}\`).join('<br>') || '-';
    const balCls = row.bal >= 0 ? 'color:#60a5fa' : 'color:#f87171';
    planRows += \`<tr>
      <td style="text-align:center;white-space:nowrap;vertical-align:top;padding-top:8px">\${MN[i]}<br>\${badge}</td>
      <td style="text-align:left;font-size:10px;line-height:1.7;vertical-align:top;padding-top:8px">\${incText}</td>
      <td style="text-align:right;color:#34d399;font-weight:700;vertical-align:top;padding-top:8px">\${fmt(row.totalInc||row.income||0)}</td>
      <td style="text-align:left;font-size:10px;line-height:1.7;vertical-align:top;padding-top:8px">\${expText}</td>
      <td style="text-align:right;color:#f87171;font-weight:700;vertical-align:top;padding-top:8px">\${fmt(row.total_exp||0)}</td>
      <td style="text-align:right;font-weight:800;\${balCls};vertical-align:top;padding-top:8px">\${fmtS(row.bal)}</td>
    </tr>\`;
  });

  document.getElementById('db-bep').innerHTML = \`<table class="plan-table">
    <thead><tr><th>월</th><th style="text-align:left">수입 내역</th><th>수입 금액</th><th style="text-align:left">지출 내역</th><th>지출 금액</th><th>월말 잔고</th></tr></thead>
    <tbody>\${planRows}</tbody>
  </table>\`;

  const negM = r.rows.filter(x=>x.bal<0&&!x.isSettled);
  let alertHtml = '';
  negM.forEach(x=>{ alertHtml+=\`<div class="alert-item alert-err">💸 \${MN[x.m-1]} 잔고 부족: \${fmtS(x.bal)}</div>\`; });
  if (!alertHtml) alertHtml = '<div class="alert-item alert-ok">✅ 특이사항 없음</div>';
  document.getElementById('db-alerts').innerHTML = alertHtml;

  document.getElementById('db-chart').innerHTML = \`<div style="padding:4px">
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#1e2135;border-radius:7px;margin-bottom:10px">
      <div><div style="color:#e2e8f0;font-size:12px;font-weight:600;margin-bottom:4px">🎓 학생 보증금</div>
      <div style="color:#64748b;font-size:10px">재학생 \${stuCnt}명 × \${fmt(S.tuition.deposit.val)}원</div></div>
      <div style="color:#34d399;font-weight:800;font-size:16px">\${fmt(stuDep)}</div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#1e2135;border-radius:7px;margin-bottom:10px">
      <div><div style="color:#e2e8f0;font-size:12px;font-weight:600;margin-bottom:4px">🏢 부동산 보증금</div>
      <div style="color:#64748b;font-size:10px">부동산 \${S.properties.length}건</div></div>
      <div style="color:#fbbf24;font-weight:800;font-size:16px">\${fmt(reDep)}</div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#252840;border-top:1px solid #3d4166;border-radius:6px;margin-top:4px">
      <div style="color:#94a3b8;font-weight:600;font-size:12px">합계</div>
      <div style="color:#e2e8f0;font-weight:700;font-size:13px">\${fmt(totalDep)}</div>
    </div>
  </div>\`;
}

function renderAnalysis(r) {
  const { bep, perStudent, fixedAnnual } = bepInfo();
  const sc=[{n:Math.max(1,bep-5),l:'현재 수준'},{n:bep,l:'손익분기'},{n:25,l:'적정'},{n:30,l:'이상적'},{n:40,l:'목표'}];
  document.getElementById('scenario-tbl').innerHTML=\`<table style="width:100%"><thead><tr>
    <th style="text-align:left;padding:6px;color:#94a3b8;font-size:11px">시나리오</th>
    <th style="padding:6px;color:#94a3b8;font-size:11px">연수입</th>
    <th style="padding:6px;color:#94a3b8;font-size:11px">순이익</th>
  </tr></thead><tbody>
  \${sc.map(x=>{const inc=x.n*S.tuition.annual_fee.val;const net=inc-fixedAnnual;return\`<tr style="border-bottom:1px solid #252840"><td style="padding:6px;font-size:12px">\${x.l} <strong>\${x.n}명</strong></td><td style="padding:6px;text-align:right;font-size:12px;color:#60a5fa">\${(inc/100000000).toFixed(1)}억</td><td style="padding:6px;text-align:right;font-size:12px;font-weight:700" class="\${net>=0?'green':'red'}">\${fmtS(net)}</td></tr>\`;}).join('')}
  </tbody></table>\`;

  document.getElementById('per-student').innerHTML=\`<div style="font-size:12px;line-height:2.4">
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #252840"><span style="color:#94a3b8">학비 수입</span><span class="green">+\${fmt(S.tuition.annual_fee.val)}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #252840"><span style="color:#94a3b8">학비 지출(분기 4회)</span><span class="red">-\${fmt(S.tuition.regular.val*4)}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #3d4166;margin-top:4px"><span style="font-weight:700">순기여</span><span style="font-weight:700;color:#60a5fa">+\${fmt(perStudent)}</span></div>
    <div style="margin-top:10px;padding:10px;background:#252840;border-radius:7px;font-size:12px">고정비 \${fmtA(fixedAnnual)}억원 ÷ \${fmt(perStudent)} = <strong style="color:#fbbf24">\${bep}명</strong></div>
  </div>\`;

  const s=S.students;
  const gradN=s.g3_mar.val+s.g3_sep.val;
  document.getElementById('assumptions').innerHTML=\`
    • 3월 보증금 환불: 전년도 졸업생 \${S.prevGrad}명 × \${S.tuition.deposit.val.toLocaleString()} = \${fmt(S.tuition.deposit.val*(S.prevGrad||0))} (올해 3학년 \${gradN}명은 내년 3월 환불)<br>
    • 1학년 3월 \${s.g1_mar.val}명: 1월 보증금+연간비 / 10월 갱신<br>
    • 1학년 9월 \${s.g1_sep.val}명: 7월 보증금+연간비<br>
    • 2학년 3월 \${s.g2_mar.val}명: 10월 연간비 갱신<br>
    • 2학년 9월 \${s.g2_sep.val}명: 6월 연간비 갱신<br>
    • 3학년 3월 \${s.g3_mar.val}명: 10월 연간비(마지막)<br>
    • 3학년 9월 \${s.g3_sep.val}명: 6월 반년비 \${fmt(S.tuition.half_fee.val)}<br>
    • 한국어 강사료: 1·2월, 8월 미발생 / 시작잔고: \${fmt(S.startBalance)}\`;
}

function renderMonthlyActual() {
  const tbody = document.getElementById('monthly-actual-body');
  if (!tbody) return;
  const r = calc();
  let rows = '';
  for (let m = 1; m <= 12; m++) {
    const ad = S.actualData[m];
    const settled = S.settledMonths[m];
    const calcRow = r.rows[m - 1];
    if (!ad) {
      rows += \`<tr><td style="text-align:center;color:#64748b">\${MN[m-1]}</td><td colspan="15" style="text-align:center;color:#3d4166">-</td></tr>\`;
    } else {
      const predictedCumBal = calcRow.bal;
      let diffHtml = '-', btnHtml = '';
      if (settled) {
        const diff = settled.bankBalance - predictedCumBal;
        const diffCls = diff===0?'green':Math.abs(diff)<50?'yellow':'red';
        diffHtml = \`<span class="\${diffCls}">\${diff>=0?'+':''}\${diff.toLocaleString()}</span>\`;
        btnHtml = \`<button class="btn-settle btn-settle-done" onclick="unsettleMonth(\${m})">🔒 완료</button>\`;
        rows += \`<tr class="row-settled">
          <td style="text-align:center">\${MN[m-1]} 🔒</td>
          <td class="cell-income">\${fmt(ad.income)}</td>
          <td>\${fmt(ad.salary)}</td><td>\${fmt(ad.dorm)}</td><td>\${fmt(ad.transport||ad.bus||0)}</td>
          <td>\${fmt(ad.tax)}</td><td>\${fmt(ad.teacher)}</td><td>\${fmt(ad.office)}</td>
          <td>\${fmt(ad.meals)}</td><td>\${fmt(ad.tuition)}</td><td>\${fmt(ad.misc_exp||ad.misc||0)}</td>
          <td class="cell-expense">\${fmt(ad.total_exp)}</td>
          <td class="\${(ad.income-ad.total_exp)>=0?'cell-pos':'cell-neg'}">\${fmtS(ad.income-ad.total_exp)}</td>
          <td style="text-align:right;font-size:12px;color:#60a5fa;font-weight:600">\${(settled.bankBalance||0).toLocaleString()}</td>
          <td>\${diffHtml}</td><td>\${btnHtml}</td>
        </tr>\`;
      } else {
        const inputId = \`bank-inp-\${m}\`;
        const isCurMonth = (S.viewYear===THIS_YEAR && m===new Date().getMonth()+1);
        btnHtml = isCurMonth
          ? \`<button class="btn-settle" style="background:#374151;color:#6b7280;cursor:not-allowed" disabled>확정불가</button>\`
          : \`<button class="btn-settle btn-settle-active" onclick="trySettle(\${m})">확정</button>\`;
        const detBal = S.monthEndBalances[m];
        if (!S._pendingBank) S._pendingBank={};
        if(detBal && S._pendingBank[m]===undefined) S._pendingBank[m]=String(detBal);
        const curBank = (S._pendingBank && S._pendingBank[m] !== undefined) ? S._pendingBank[m] : '';
        const dispBank = curBank!==''?parseInt(curBank).toLocaleString():'';
        if (curBank !== '') {
          const bk = parseInt(curBank);
          const diff = bk - predictedCumBal;
          const diffCls = diff===0?'green':Math.abs(diff)<50?'yellow':'red';
          diffHtml = \`<span class="\${diffCls}">\${diff>=0?'+':''}\${diff.toLocaleString()}</span>\`;
        }
        const detTag = detBal ? \`<span style="font-size:10px;color:#34d399;margin-left:4px">🔍감지</span>\` : '';
        rows += \`<tr class="row-actual">
          <td style="text-align:center">\${MN[m-1]} ✓</td>
          <td class="cell-income">\${fmt(ad.income)}</td>
          <td>\${fmt(ad.salary)}</td><td>\${fmt(ad.dorm||0)}</td><td>\${fmt(ad.transport||ad.bus||0)}</td>
          <td>\${fmt(ad.tax)}</td><td>\${fmt(ad.teacher)}</td><td>\${fmt(ad.office)}</td>
          <td>\${fmt(ad.meals)}</td><td>\${fmt(ad.tuition)}</td><td>\${fmt(ad.misc_exp||ad.misc||0)}</td>
          <td class="cell-expense">\${fmt(ad.total_exp)}</td>
          <td class="\${(ad.income-ad.total_exp)>=0?'cell-pos':'cell-neg'}">\${fmtS(ad.income-ad.total_exp)}</td>
          <td><input id="\${inputId}" class="settle-input" type="text" inputmode="numeric" placeholder="잔고입력" value="\${dispBank}"
            oninput="savePendingBank(\${m},this.value);updateSettleDiff(\${m})"
            style="width:90px;background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;padding:3px 6px;font-size:11px;text-align:right">\${detTag}</td>
          <td id="diff-cell-\${m}">\${diffHtml}</td><td>\${btnHtml}</td>
        </tr>\`;
      }
    }
  }
  tbody.innerHTML = rows;
}

function savePendingBank(m, rawVal) {
  if (!S._pendingBank) S._pendingBank = {};
  S._pendingBank[m] = rawVal.replace(/,/g,'');
}
function updateSettleDiff(m) {
  const r = calc();
  const predictedCumBal = r.rows[m-1].bal;
  const cell = document.getElementById(\`diff-cell-\${m}\`);
  if (!cell) return;
  const bkRaw = S._pendingBank && S._pendingBank[m] !== undefined ? S._pendingBank[m] : '';
  if (bkRaw===''||bkRaw===undefined){cell.innerHTML='-';return;}
  const diff = parseInt(bkRaw) - predictedCumBal;
  const diffCls = diff===0?'green':Math.abs(diff)<50?'yellow':'red';
  cell.innerHTML = \`<span class="\${diffCls}">\${diff>=0?'+':''}\${diff.toLocaleString()}</span>\`;
}
function trySettle(m) {
  if (!S._pendingBank||S._pendingBank[m]===''||S._pendingBank[m]===undefined){alert('법인계좌 잔고를 먼저 입력해주세요.');return;}
  const bankBalance = parseInt(S._pendingBank[m]);
  const r = calc();
  const predictedCumBal = r.rows[m-1].bal;
  const diff = bankBalance - predictedCumBal;
  if (!confirm(\`\${MN[m-1]} 정산 완료 처리하시겠습니까?\\n\\n법인계좌 잔고: \${bankBalance.toLocaleString()}\\n표의 누적잔고: \${predictedCumBal.toLocaleString()}\\n차이: \${diff>=0?'+':''}\${diff.toLocaleString()}\`)) return;
  S.settledMonths[m] = { bankBalance, net: r.rows[m-1].net };
  S.events = S.events.filter(ev => !(ev.year===S.viewYear && ev.month===m));
  renderEventList(); render();
}
function unsettleMonth(m) {
  if (!confirm(\`\${MN[m-1]} 정산 완료를 취소하시겠습니까?\`)) return;
  delete S.settledMonths[m]; render();
}

const INP_STYLE = 'width:110px;background:#252840;border:1px solid #3d4166;border-radius:6px;color:#e2e8f0;padding:5px 8px;text-align:right;font-size:13px';
const EX_CATEGORIES = { income: ['학비','단기프로그램','기타 수입','가수금 입금'], expense: ['고정비','학비','기타','가수금 출금'] };
function updateExCategory() {
  const t = document.getElementById('ex-type'); const s = document.getElementById('ex-category');
  if (!t||!s) return;
  s.innerHTML = EX_CATEGORIES[t.value].map(c=>\`<option value="\${c}">\${c}</option>\`).join('');
}
function addExtra() {
  const month = parseInt(document.getElementById('ex-month').value);
  const type = document.getElementById('ex-type').value;
  const category = document.getElementById('ex-category').value;
  const amount = parseComma(document.getElementById('ex-amount').value);
  const label = document.getElementById('ex-label').value.trim();
  if (!amount){alert('금액을 입력해주세요.');return;}
  S.extraEntries.push({year:S.viewYear, month, type, category, amount, label});
  document.getElementById('ex-amount').value='';
  document.getElementById('ex-label').value='';
  saveData(); render();
}
function removeExtra(idx) { S.extraEntries.splice(idx,1); saveData(); render(); }
function renderExtraList() {
  const list = document.getElementById('extra-list');
  if (!list) return;
  updateExCategory();
  const indexed = S.extraEntries.map((e,i)=>({...e,_idx:i}));
  const yearEntries = indexed.filter(e=>e.year===S.viewYear).sort((a,b)=>a.month-b.month);
  if (!yearEntries.length){list.innerHTML='<div style="color:#64748b;text-align:center;padding:16px;font-size:12px">추가 입력 없음</div>';return;}
  list.innerHTML='<table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr>'+
    '<th style="text-align:center;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">월</th>'+
    '<th style="text-align:center;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">구분</th>'+
    '<th style="text-align:center;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">내역</th>'+
    '<th style="text-align:right;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">금액</th>'+
    '<th style="text-align:left;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">메모</th>'+
    '<th style="text-align:center;padding:6px;color:#94a3b8;border-bottom:1px solid #3d4166;background:#252840">삭제</th>'+
    '</tr></thead><tbody>'+
    yearEntries.map(e=>\`<tr style="border-bottom:1px solid #1e2135">
      <td style="text-align:center;padding:6px">\${e.month}월</td>
      <td style="text-align:center;padding:6px;color:\${e.type==='income'?'#34d399':'#f87171'};font-weight:600">\${e.type==='income'?'수입':'지출'}</td>
      <td style="text-align:center;padding:6px">\${e.category}</td>
      <td style="text-align:right;padding:6px;font-weight:600">\${fmt(e.amount)}</td>
      <td style="text-align:left;padding:6px;color:#94a3b8">\${e.label||''}</td>
      <td style="text-align:center;padding:6px"><button onclick="removeExtra(\${e._idx})" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:4px;padding:2px 10px;font-size:11px;cursor:pointer">삭제</button></td>
    </tr>\`).join('')+
    '</tbody></table>';
}

function renderFixedCost() {
  ['salary','teacher','tax','misc','car'].forEach(k=>{
    const el=document.getElementById('fc-'+k+'-wrap');
    if(el) el.innerHTML=numInp(S.costs[k].val,INP_STYLE,'',\`setCost('\${k}',parseComma(this.value))\`);
  });
  const officeRentFC = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const dormRentFC = S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const maintFC = S.properties.reduce((s,p)=>s+(parseInt(p.maintenance)||0),0);
  const officeTotalFC = officeRentFC + maintFC;
  const offEl=document.getElementById('fc-office-display');
  if(offEl) offEl.textContent=officeTotalFC.toLocaleString();
  const DISP_STYLE='width:110px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block';
  const pcEl=document.getElementById('program-controls');
  if(pcEl) {
    pcEl.innerHTML=\`
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">\${S.tuition.regular.label}</span>
        <div style="display:flex;align-items:center">\${numInp(S.tuition.regular.val,INP_STYLE,'',\`setTuition('regular',parseComma(this.value))\`)}<span class="cost-unit">\${S.tuition.regular.unit}</span></div></div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">외부 기숙사비</span>
        <div style="display:flex;align-items:center"><span style="\${DISP_STYLE}">\${dormRentFC.toLocaleString()}</span><span class="cost-unit">원/월</span></div></div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">관리비</span>
        <div style="display:flex;align-items:center"><span style="\${DISP_STYLE}">\${maintFC.toLocaleString()}</span><span class="cost-unit">원/월</span></div></div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">급식비</span>
        <div style="display:flex;align-items:center">\${numInp(S.costs.meals.val,INP_STYLE,'',\`setCost('meals',parseComma(this.value))\`)}<span class="cost-unit">원/월</span></div></div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">통학버스비</span>
        <div style="display:flex;align-items:center">\${numInp(S.costs.bus.val,INP_STYLE,'',\`setCost('bus',parseComma(this.value))\`)}<span class="cost-unit">원/월</span></div></div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">\${S.tuition.deposit.label}</span>
        <div style="display:flex;align-items:center">\${numInp(S.tuition.deposit.val,INP_STYLE,'',\`setTuition('deposit',parseComma(this.value))\`)}<span class="cost-unit">\${S.tuition.deposit.unit}</span></div></div>\`;
  }
  renderRealestate();
}

function renderKeywordMapping() {
  const el = document.getElementById('keyword-mapping');
  if (!el) return;
  el.innerHTML = Object.entries(CATEGORIES).map(([k,v])=>\`
    <div class="mapping-row">
      <span class="mapping-cat" style="display:flex;align-items:center;gap:6px">\${v.label}\${k.startsWith('custom_')?
        \`<button onclick="deleteCategory('\${k}')" style="background:#7f1d1d;border:none;color:#fca5a5;border-radius:3px;padding:1px 6px;font-size:10px;cursor:pointer">삭제</button>\`:''}</span>
      <input class="mapping-keywords" id="kw-\${k}" value="\${v.keywords}" placeholder="키워드 (콤마 구분)" onchange="CATEGORIES['\${k}'].keywords=this.value;saveData()" onblur="CATEGORIES['\${k}'].keywords=this.value;saveData()">
    </div>\`).join('') +
    \`<div style="margin-top:10px;padding-top:10px;border-top:1px solid #252840">
      <div style="display:flex;gap:8px;align-items:center">
        <input id="new-cat-label" placeholder="새 카테고리 이름" style="flex:1;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px 10px;color:#e2e8f0;font-size:12px">
        <input id="new-cat-keywords" placeholder="키워드 (콤마 구분)" style="flex:2;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px 10px;color:#e2e8f0;font-size:12px">
        <button onclick="addNewCategory()" style="background:#1d4ed8;border:none;color:#bfdbfe;border-radius:6px;padding:6px 12px;font-size:12px;cursor:pointer">+ 추가</button>
      </div>
    </div>\`;
}
function addNewCategory() {
  const label=document.getElementById('new-cat-label').value.trim();
  if(!label){alert('카테고리 이름을 입력하세요');return;}
  const keywords=document.getElementById('new-cat-keywords').value.trim();
  CATEGORIES['custom_'+Date.now()]={label,keywords};
  renderKeywordMapping(); saveData();
}
function deleteCategory(key) {
  if(!key.startsWith('custom_'))return;
  delete CATEGORIES[key]; renderKeywordMapping(); saveData();
}
function saveKeywords() {
  Object.keys(CATEGORIES).forEach(k=>{
    const el=document.getElementById('kw-'+k);
    if(el) CATEGORIES[k].keywords=el.value;
  });
  if(S.transactions.length>0){S.transactions.forEach(tx=>{tx.cat=categorize(tx.desc);});rebuildActualData();renderUncatPanel();renderTxPreview();}
  saveData();
}
function getKeywords(cat) {
  const el=document.getElementById('kw-'+cat);
  return el?el.value.split(',').map(k=>k.trim().toLowerCase()).filter(Boolean)
    :CATEGORIES[cat].keywords.split(',').map(k=>k.trim().toLowerCase()).filter(Boolean);
}
function categorize(desc) {
  const d=(desc||'').toLowerCase();
  if(S.customCategoryMap[d])return S.customCategoryMap[d];
  for(const[cat]of Object.entries(CATEGORIES)){
    if(cat==='misc')continue;
    const kws=getKeywords(cat);
    if(kws.some(k=>k&&d.includes(k)))return cat;
  }
  return 'misc';
}
function assignCategory(desc,cat) {
  S.customCategoryMap[desc.toLowerCase()]=cat;
  S.transactions.forEach(tx=>{if(tx.desc.toLowerCase()===desc.toLowerCase())tx.cat=cat;});
  rebuildActualData();renderUncatPanel();render();saveData();
}
function rebuildActualData() {
  const txList=S.transactions;
  S.actualData={};
  for(let m=1;m<=12;m++){
    const mTx=txList.filter(x=>x.month===m);
    if(!mTx.length)continue;
    const income=mTx.reduce((s,x)=>s+(x.cat==='income'?x.inc:0),0);
    const sumCat=(c)=>mTx.reduce((s,x)=>s+(x.cat===c?x.out:0),0);
    const salary=sumCat('salary'),dorm=sumCat('dorm'),bus=sumCat('transport');
    const tax=sumCat('tax'),teacher=sumCat('teacher'),office=sumCat('office');
    const meals=sumCat('meals'),tuition=sumCat('tuition'),misc=sumCat('misc');
    const total_exp=salary+dorm+bus+tax+teacher+office+meals+tuition+misc;
    S.actualData[m]={income,dep:0,ann:income,short:0,other:0,salary,dorm,transport:bus,bus,tax,teacher,office,meals,tuition,misc,misc_exp:misc,total_exp,net:income-total_exp};
  }
}
function renderUncatPanel() {
  const uncatTx=S.transactions.filter(tx=>tx.cat==='misc'&&tx.out>0);
  const panel=document.getElementById('uncat-panel');
  if(!panel)return;
  document.getElementById('uncat-count').textContent=uncatTx.length>0?\`(\${uncatTx.length}건)\`:'';
  if(!uncatTx.length){panel.innerHTML='<div style="color:#64748b;text-align:center;padding:20px">미분류 항목이 없습니다</div>';return;}
  const sorted=[...uncatTx].sort((a,b)=>a.month-b.month);
  panel.innerHTML=sorted.map(tx=>{const disp=tx.detail||tx.desc;return\`<div class="tx-item" style="align-items:center">
    <span class="tx-date">\${tx.month}월</span>
    <span class="tx-desc" title="\${disp}" style="flex:1">\${disp}</span>
    <span class="tx-amt red">−\${tx.out.toLocaleString()}</span>
    <select style="background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;font-size:11px;padding:2px 4px;margin-left:6px"
      onchange="assignCategory('\${tx.desc.replace(/'/g,"\\\\'")}',this.value);this.blur()">
      <option value="misc">분류선택</option>
      \${Object.entries(CATEGORIES).filter(([k])=>k!=='misc').map(([k,v])=>\`<option value="\${k}">\${v.label}</option>\`).join('')}
    </select>
  </div>\`;}).join('');
}
function renderTxPreview(){}

function loadStep1(file) {
  if(!file)return;
  const st=document.getElementById('step1-status');
  st.style.color='#64748b';st.textContent='읽는 중...';
  const reader=new FileReader();
  reader.onload=function(e){
    try{
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
      _step1Rows=rows; parseTransactions(rows);
      st.style.color='#34d399';st.textContent='✅ '+S.transactions.length+'건 읽음 — 분류 열 추가 완료.';
      document.getElementById('step1-download').style.display='block';
    }catch(err){st.style.color='#f87171';st.textContent='오류: '+err.message;}
  };
  reader.readAsArrayBuffer(file);
}
let _step1Rows=null;
function downloadClassified() {
  if(!_step1Rows||!S.transactions.length){alert('먼저 1단계 파일을 업로드하세요.');return;}
  const catLabel={};
  Object.entries(CATEGORIES).forEach(([k,v])=>catLabel[k]=v.label);
  let hi=-1;
  for(let i=0;i<Math.min(10,_step1Rows.length);i++){
    const r=_step1Rows[i].map(c=>String(c||'').toLowerCase());
    if(r.some(c=>c.includes('거래일시')||c.includes('날짜')||c.includes('일자'))){hi=i;break;}
  }
  const out=[];
  for(let i=0;i<=hi;i++)out.push([..._step1Rows[i]]);
  if(hi>=0)out[hi].push('카테고리');
  let txIdx=0;
  for(let i=hi+1;i<_step1Rows.length;i++){
    const row=[..._step1Rows[i]];
    if(txIdx<S.transactions.length){row.push(catLabel[S.transactions[txIdx].cat]||S.transactions[txIdx].cat);txIdx++;}
    else row.push('');
    out.push(row);
  }
  const ws=XLSX.utils.aoa_to_sheet(out);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'거래내역');
  XLSX.writeFile(wb,'분류_거래내역.xlsx');
}
function loadStep2(file) {
  if(!file)return;
  const st=document.getElementById('step2-status');
  st.style.color='#64748b';st.textContent='읽는 중...';
  const reader=new FileReader();
  reader.onload=function(e){
    try{
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
      parseTransactions(rows); rebuildActualData(); render();
      const months=Object.keys(S.actualData).filter(m=>S.actualData[m]).length;
      st.style.color='#34d399';st.textContent='✅ '+S.transactions.length+'건 집계 완료 — '+months+'개월 반영됨';
      document.getElementById('step2-card').style.borderColor='#a78bfa';
    }catch(err){st.style.color='#f87171';st.textContent='오류: '+err.message;}
  };
  reader.readAsArrayBuffer(file);
}
function parseTransactions(rows) {
  let headerIdx=-1,colDate=-1,colDesc=-1,colDetail=-1,colOut=-1,colIn=-1,colAmt=-1,colBal=-1,colCat=-1;
  for(let i=0;i<Math.min(10,rows.length);i++){
    const r=rows[i].map(c=>String(c||'').toLowerCase());
    const dIdx=r.findIndex(c=>c.includes('거래일시')||c.includes('날짜')||c.includes('일자')||c.includes('거래일')||c.includes('date'));
    if(dIdx>=0){
      headerIdx=i;colDate=dIdx;
      colDesc=r.findIndex(c=>c.includes('적요'))>=0?r.findIndex(c=>c.includes('적요')):(dIdx+1);
      colDetail=r.findIndex(c=>c.includes('기재내용'));
      colOut=r.findIndex(c=>c.includes('출금')||c.includes('지급')||c.includes('지출')||c.includes('debit'));
      colIn=r.findIndex(c=>c.includes('입금')||c.includes('수입')||c.includes('credit'));
      colAmt=r.findIndex(c=>c.includes('금액')||c.includes('amount'));
      colBal=r.findIndex(c=>c.includes('거래후')&&c.includes('잔액'));
      colCat=r.findIndex(c=>c.includes('카테고리')||c.includes('category')||c.includes('분류'));
      break;
    }
  }
  if(headerIdx<0){headerIdx=-1;colDate=0;colDesc=1;colOut=2;colIn=3;colAmt=2;}
  const txList=[];
  for(let i=headerIdx+1;i<rows.length;i++){
    const r=rows[i];
    if(!r||r.length<2)continue;
    const rawDate=r[colDate];if(!rawDate)continue;
    let month=null;
    const ds=String(rawDate).replace(/\./g,'-').trim();
    const dm=ds.match(/(\d{4})[.\-\/](\d{1,2})/);
    if(dm)month=parseInt(dm[2]);
    else if(!isNaN(rawDate)){const d=new Date(Math.round((rawDate-25569)*86400*1000));month=d.getMonth()+1;}
    if(!month||month<1||month>12)continue;
    const desc=String(r[colDesc]||'');
    const detail=colDetail>=0?String(r[colDetail]||''):'';
    let out=0,inc=0;
    if(colOut>=0&&colIn>=0){out=parseNum(r[colOut]);inc=parseNum(r[colIn]);}
    else{const amt=parseNum(r[colAmt>=0?colAmt:2]);if(amt>0)inc=amt;else out=-amt;}
    if(out===0&&inc===0)continue;
    let cat;
    if(colCat>=0){
      const rawCat=String(r[colCat]||'').trim();
      cat=Object.entries(CATEGORIES).find(([,v])=>v.label===rawCat)?.[0]||(rawCat?rawCat:'misc');
    }else{cat=categorize(desc);}
    txList.push({month,desc,detail,out,inc,cat});
  }
  if(colBal>=0){
    const balByMonth={};
    for(let i=headerIdx+1;i<rows.length;i++){
      const r2=rows[i];if(!r2||r2.length<2)continue;
      const rawDate2=r2[colDate];if(!rawDate2)continue;
      let m2=null;
      const ds2=String(rawDate2).replace(/\./g,'-').trim();
      const dm2=ds2.match(/(\d{4})[.\-\/](\d{1,2})/);
      if(dm2)m2=parseInt(dm2[2]);
      else if(!isNaN(rawDate2)){const d2=new Date(Math.round((rawDate2-25569)*86400*1000));m2=d2.getMonth()+1;}
      if(!m2||m2<1||m2>12)continue;
      const bv=parseFloat(String(r2[colBal]||'').replace(/[,\\s]/g,''));
      if(!isNaN(bv)&&bv>0)balByMonth[m2]=bv;
    }
    Object.assign(S.monthEndBalances,balByMonth);
  }
  S.transactions=txList;
  rebuildActualData();renderUncatPanel();
  const statusEl=document.getElementById('upload-status');
  if(statusEl){
    const detMonths=Object.keys(S.monthEndBalances).map(Number).filter(m=>m>0);
    if(detMonths.length>0){statusEl.style.color='#34d399';statusEl.textContent='✅ '+Math.max(...detMonths)+'월까지 감지됨';}
    else{statusEl.style.color='#f59e0b';statusEl.textContent='⚠️ 월말 잔고 콜럼 미감지';}
  }
  render();
}
function parseNum(v){if(v===null||v===undefined||v==='')return 0;const n=parseFloat(String(v).replace(/[,\\s]/g,''));return isNaN(n)?0:Math.abs(n);}

function ch(key,delta){if(S.viewYear<THIS_YEAR)return;S.students[key].val=Math.max(0,S.students[key].val+delta);document.getElementById('inp-'+key).value=S.students[key].val;render();}
function set(key,v){if(S.viewYear<THIS_YEAR)return;S.students[key].val=Math.max(0,parseInt(v)||0);render();}

function saveYearSnapshot(year) {
  S.yearData[year]={
    students:Object.fromEntries(Object.entries(S.students).map(([k,v])=>[k,v.val])),
    startBalance:S.startBalance, actualData:JSON.parse(JSON.stringify(S.actualData)), prevGrad:S.prevGrad,
  };
}
function loadYearSnapshot(year) {
  const d=S.yearData[year];
  if(d){
    if(d.students)Object.entries(d.students).forEach(([k,v])=>{if(S.students[k])S.students[k].val=v;});
    if(d.startBalance!=null)S.startBalance=d.startBalance;
    if(d.actualData)S.actualData=d.actualData;
    S.prevGrad=d.prevGrad!=null?d.prevGrad:0;
  }
}
function changeYear(delta) {
  saveYearSnapshot(S.viewYear);
  const newYear=S.viewYear+delta;
  if(delta>0){
    const s=S.students;const prevData=S.yearData[newYear]||{};
    S.yearData[newYear]={
      students:{g1_mar:prevData.students?prevData.students.g1_mar:0,g1_sep:prevData.students?prevData.students.g1_sep:0,g2_mar:s.g1_mar.val,g2_sep:s.g1_sep.val,g3_mar:s.g2_mar.val,g3_sep:s.g2_sep.val},
      startBalance:prevData.startBalance||S.startBalance,actualData:prevData.actualData||{},prevGrad:s.g3_mar.val,
    };
  }
  S.viewYear=newYear;loadYearSnapshot(newYear);updateYearUI();render();
}
function goThisYear(){if(S.viewYear===THIS_YEAR)return;saveYearSnapshot(S.viewYear);S.viewYear=THIS_YEAR;loadYearSnapshot(THIS_YEAR);updateYearUI();render();}
function updateYearUI() {
  const isPast=S.viewYear<THIS_YEAR;
  const yd=document.getElementById('year-display');if(yd)yd.textContent=S.viewYear+'년';
  const yl=document.getElementById('cf-year-label');if(yl)yl.textContent=\`📅 \${S.viewYear}년 월별 현금흐름\`;
  const btn=document.getElementById('btn-this-year');
  if(btn){btn.style.display=S.viewYear===THIS_YEAR?'none':'block';btn.textContent=\`🏠 \${THIS_YEAR}년(올해)으로\`;}
  ['g1_mar','g1_sep','g2_mar','g2_sep','g3_mar','g3_sep'].forEach(k=>{
    const inp=document.getElementById('inp-'+k);
    if(!inp)return;inp.value=S.students[k].val;inp.disabled=isPast;inp.style.opacity=isPast?'0.5':'1';
  });
  document.querySelectorAll('.counter button').forEach(b=>{b.disabled=isPast;b.style.opacity=isPast?'0.5':'1';});
  const badge=document.getElementById('year-badge');
  if(badge){badge.style.display=isPast?'inline':'none';badge.textContent=isPast?'📌 실적(고정)':'';}
  updateGradDisplay();
}
function updateGradDisplay() {
  const inp=document.getElementById('inp-prev-grad');if(inp)inp.value=S.prevGrad||0;
  const el=document.getElementById('grad-refund-display');
  if(el){const n=S.prevGrad||0;el.textContent=n>0?\`\${n}명 → \${(n*S.tuition.deposit.val).toLocaleString()}\`:'0명';}
}
function setCost(k,v){S.costs[k].val=parseComma(v);render();}
function setTuition(k,v){S.tuition[k].val=parseComma(v);render();}

function renderRealestate() {
  const tbody=document.getElementById('re-tbody');if(!tbody)return;
  const typeColors={office:'#60a5fa',dorm:'#fbbf24',other:'#94a3b8'};
  const typeLabels={office:'사무실',dorm:'기숙사',other:'기타'};
  tbody.innerHTML=S.properties.map((p,i)=>{
    const ptype=p.type||'office';
    const typeSelect=\`<select style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:\${typeColors[ptype]};padding:4px 6px;font-size:12px;width:72px" onchange="S.properties[\${i}].type=this.value;renderRealestate();render()">\${['office','dorm','other'].map(t=>\`<option value="\${t}"\${ptype===t?' selected':''}>\${typeLabels[t]}</option>\`).join('')}</select>\`;
    return \`<tr style="border-bottom:1px solid #1e2135">
      <td style="padding:5px 8px"><input style="width:120px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;font-size:12px" value="\${p.name}" onchange="S.properties[\${i}].name=this.value;renderRealestate()"></td>
      <td style="padding:5px 8px;text-align:center">\${typeSelect}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.deposit,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].deposit=parseComma(this.value);renderRealestate();render()\`)}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.monthly_rent,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].monthly_rent=parseComma(this.value);renderRealestate();render()\`)}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.maintenance,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].maintenance=parseComma(this.value);render()\`)}</td>
      <td style="padding:5px 8px;text-align:center"><button onclick="removeProperty(\${i})" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:5px;padding:3px 10px;font-size:11px;cursor:pointer">삭제</button></td>
    </tr>\`;
  }).join('');
  const totDep=S.properties.reduce((s,p)=>s+(parseInt(p.deposit)||0),0);
  const offRent2=S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const domRent2=S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const othRent2=S.properties.filter(p=>(p.type||'office')==='other').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const el=document.getElementById('re-total');
  if(el)el.innerHTML=\`보증금 <b style="color:#60a5fa">\${totDep.toLocaleString()}만원</b> &nbsp;│&nbsp; 사무실 <b style="color:#60a5fa">\${offRent2.toLocaleString()}만원</b> │ 기숙사 <b style="color:#fbbf24">\${domRent2.toLocaleString()}만원</b> │ 기타 <b style="color:#94a3b8">\${othRent2.toLocaleString()}만원</b> /월\`;
  const offEl2=document.getElementById('fc-office-display');if(offEl2)offEl2.textContent=offRent2.toLocaleString();
  saveData();
}
function addProperty(){S.properties.push({name:'',deposit:0,monthly_rent:0,maintenance:0,type:'office'});renderRealestate();}
function removeProperty(i){S.properties.splice(i,1);renderRealestate();render();}

function ensureEIA(month){if(!S.extraIncome[month])S.extraIncome[month]=[];return S.extraIncome[month];}
function editPlanIncome(month) {
  ensureEIA(month);
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center';
  function refreshList(){
    const list=S.extraIncome[month];
    const container=overlay.querySelector('#ei-list');container.innerHTML='';
    if(!list.length){container.innerHTML='<div style="color:#475569;font-size:12px;padding:8px 0">항목 없음. 아래 버튼으로 추가하세요.</div>';return;}
    list.forEach((ei,idx)=>{
      const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #252840';
      const amtInp=document.createElement('input');amtInp.type='number';amtInp.min='0';amtInp.value=ei.amount||0;amtInp.placeholder='금액';
      amtInp.style.cssText='width:90px;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px;color:#e2e8f0;font-size:13px';
      amtInp.onchange=()=>{S.extraIncome[month][idx].amount=parseInt(amtInp.value)||0;};
      const lblInp=document.createElement('input');lblInp.type='text';lblInp.value=ei.label||'';lblInp.placeholder='내역';
      lblInp.style.cssText='flex:1;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px;color:#e2e8f0;font-size:13px';
      lblInp.onchange=()=>{S.extraIncome[month][idx].label=lblInp.value;};
      const delBtn=document.createElement('button');delBtn.textContent='삭제';delBtn.style.cssText='padding:4px 8px;border:none;border-radius:4px;background:#7f1d1d;color:#fca5a5;cursor:pointer;font-size:12px';
      delBtn.onclick=()=>{S.extraIncome[month].splice(idx,1);refreshList();};
      row.appendChild(amtInp);row.appendChild(lblInp);row.appendChild(delBtn);container.appendChild(row);
    });
  }
  overlay.innerHTML=\`<div style="background:#1e2235;border:1px solid #334155;border-radius:12px;padding:24px;min-width:320px;max-width:420px;width:90%">
    <div style="font-size:14px;color:#a78bfa;font-weight:700;margin-bottom:14px">\${month}월 추가수입 목록</div>
    <div id="ei-list" style="max-height:240px;overflow-y:auto;margin-bottom:4px"></div>
    <button id="ei-add" style="margin-top:10px;width:100%;padding:8px;border:1px dashed #334155;border-radius:6px;background:transparent;color:#a78bfa;cursor:pointer;font-size:13px">+ 항목 추가</button>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
      <button id="ei-ok" style="padding:8px 20px;border:none;border-radius:6px;background:#7c3aed;color:#fff;cursor:pointer">확인</button>
    </div>
  </div>\`;
  document.body.appendChild(overlay);refreshList();
  overlay.querySelector('#ei-add').onclick=()=>{S.extraIncome[month].push({amount:0,label:''});refreshList();};
  overlay.querySelector('#ei-ok').onclick=()=>{overlay.remove();saveData();render();};
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){overlay.remove();saveData();render();}});
}
function editExtraExpense(month) {
  const cur=S.extraExpense[month]||{};
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center';
  overlay.innerHTML=\`<div style="background:#1e2235;border:1px solid #334155;border-radius:12px;padding:24px;min-width:280px">
    <div style="font-size:14px;color:#94a3b8;margin-bottom:12px">\${month}월 추가지출 입력</div>
    <div style="margin-bottom:10px"><label style="font-size:12px;color:#64748b;display:block;margin-bottom:4px">금액</label>
      <input id="ee-amount" type="number" min="0" value="\${cur.amount||0}" style="width:100%;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:8px;color:#e2e8f0;font-size:14px;box-sizing:border-box"></div>
    <div style="margin-bottom:16px"><label style="font-size:12px;color:#64748b;display:block;margin-bottom:4px">내역</label>
      <input id="ee-label" type="text" value="\${cur.label||''}" placeholder="예: 장비 구입" style="width:100%;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:8px;color:#e2e8f0;font-size:14px;box-sizing:border-box"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button onclick="this.closest('div[style*=fixed]').remove()" style="padding:8px 16px;border:1px solid #334155;border-radius:6px;background:transparent;color:#94a3b8;cursor:pointer">취소</button>
      <button id="ee-del" style="padding:8px 16px;border:none;border-radius:6px;background:#7f1d1d;color:#fca5a5;cursor:pointer">삭제</button>
      <button id="ee-ok" style="padding:8px 16px;border:none;border-radius:6px;background:#ea580c;color:#fff;cursor:pointer">확인</button>
    </div>
  </div>\`;
  document.body.appendChild(overlay);
  document.getElementById('ee-amount').focus();
  document.getElementById('ee-del').onclick=()=>{delete S.extraExpense[month];overlay.remove();render();};
  document.getElementById('ee-ok').onclick=()=>{
    const amt=parseInt(document.getElementById('ee-amount').value)||0;
    const lbl=document.getElementById('ee-label').value.trim();
    if(amt>0)S.extraExpense[month]={amount:amt,label:lbl};else delete S.extraExpense[month];
    overlay.remove();render();
  };
  overlay.addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('ee-ok').click();if(e.key==='Escape')overlay.remove();});
}

function initEventYearSelect() {
  const sel=document.getElementById('ev-year');if(!sel)return;
  sel.innerHTML=[THIS_YEAR,THIS_YEAR+1,THIS_YEAR+2].map(y=>\`<option value="\${y}"\${y===S.viewYear?' selected':''}>\${y}년</option>\`).join('');
}
function toggleEventFields() {
  const type=document.getElementById('ev-type').value;
  const propIdxEl=document.getElementById('ev-prop-idx');
  if(propIdxEl)propIdxEl.style.display=type==='rent_change'?'inline':'none';
}
function addEvent() {
  const month=parseInt(document.getElementById('ev-month').value);
  const type=document.getElementById('ev-type').value;
  const amount=parseComma(document.getElementById('ev-amount').value);
  const label=document.getElementById('ev-label').value.trim();
  if(!amount){alert('금액을 입력해주세요.');return;}
  const propIdx=type==='rent_change'?parseInt(document.getElementById('ev-prop-idx').value)||0:0;
  S.events.push({year:S.viewYear,month,type,amount,label,propIdx});
  document.getElementById('ev-amount').value='';
  document.getElementById('ev-label').value='';
  renderEventList();render();
}
function removeEvent(idx){S.events.splice(idx,1);renderEventList();render();}
function renderEventList() {
  const list=document.getElementById('event-list');if(!list)return;
  const yearEvents=S.events.filter(ev=>ev.year===S.viewYear);
  if(!yearEvents.length){list.innerHTML='<div style="color:#64748b;font-size:11px;text-align:center;padding:8px">등록된 이벤트 없음</div>';return;}
  list.innerHTML=yearEvents.map((ev,i)=>{
    const typeLabel={income:'수입',expense:'지출',rent_change:'임차료변경'}[ev.type]||ev.type;
    const typeColor={income:'#34d399',expense:'#f87171',rent_change:'#fbbf24'}[ev.type]||'#94a3b8';
    const globalIdx=S.events.indexOf(ev);
    return\`<div class="event-item">
      <span style="color:\${typeColor};font-weight:600;min-width:50px">\${typeLabel}</span>
      <span style="color:#64748b;min-width:28px">\${ev.month}월</span>
      <span style="color:#94a3b8;flex:1">\${ev.label||''}</span>
      <span style="color:#e2e8f0;font-weight:600">\${fmt(ev.amount)}</span>
      <button onclick="removeEvent(\${globalIdx})" style="background:#7f1d1d;border:none;color:#fca5a5;border-radius:3px;padding:1px 8px;font-size:10px;cursor:pointer">삭제</button>
    </div>\`;
  }).join('');
}

function showTab(id,el) {
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('tab-'+id).classList.add('active');
  el.classList.add('active');
  if(id==='fixedcost')renderFixedCost();
}

const SAVE_KEY='kic_data_v1';
function saveData() {
  try {
    saveYearSnapshot(S.viewYear);
    localStorage.setItem(SAVE_KEY,JSON.stringify({
      startBalance:S.startBalance,
      students:Object.fromEntries(Object.entries(S.students).map(([k,v])=>[k,v.val])),
      costs:Object.fromEntries(Object.entries(S.costs).map(([k,v])=>[k,v.val])),
      tuition:Object.fromEntries(Object.entries(S.tuition).map(([k,v])=>[k,v.val])),
      actualData:S.actualData,properties:S.properties,viewYear:S.viewYear,
      yearData:S.yearData,settledMonths:S.settledMonths,events:S.events,
      customCategoryMap:S.customCategoryMap,
      categoryKeywords:Object.fromEntries(Object.entries(CATEGORIES).map(([k,v])=>[k,v.keywords])),
      transactions:S.transactions,extraIncome:S.extraIncome,extraExpense:S.extraExpense,
      extraEntries:S.extraEntries,prevGrad:S.prevGrad,monthEndBalances:S.monthEndBalances,
    }));
  }catch(e){}
}
function loadData() {
  try {
    const raw=localStorage.getItem(SAVE_KEY)||localStorage.getItem('luca_data_v2');
    const d=raw?JSON.parse(raw):null;if(!d)return;
    if(d.startBalance!=null)S.startBalance=d.startBalance;
    if(d.students)Object.entries(d.students).forEach(([k,v])=>{if(S.students[k])S.students[k].val=v;});
    if(d.costs)Object.entries(d.costs).forEach(([k,v])=>{if(S.costs[k])S.costs[k].val=v;});
    if(d.tuition)Object.entries(d.tuition).forEach(([k,v])=>{if(S.tuition[k])S.tuition[k].val=v;});
    if(d.actualData){
      const hardcoded={1:true,2:true,3:true,4:true,5:true,6:true,7:true};
      const hcData={
        1:{income:113215763,ann:84418550,dep:0,short:0,other:28797213,salary:22828642,tax:3897840,promo:0,teacher:0,office:13511025,dorm:14189500,tuition:12948500,dormfee:8880000,meals:0,event:0,bus:0,card:577700,car:2921200,misc:16273730,refund:0,advance:15622482,total_exp:111650619,bal:237088976},
        2:{income:91198740,ann:0,dep:0,short:18000000,other:73198740,salary:25246433,tax:4654560,promo:0,teacher:0,office:13748537,dorm:8100400,tuition:965880,dormfee:0,meals:0,event:0,bus:1760000,card:83330,car:2455320,misc:70261490,refund:0,advance:148758708,total_exp:276034658,bal:52253058},
        3:{income:158606766,ann:0,dep:0,short:147000000,other:11606766,salary:16510465,tax:3181750,promo:0,teacher:2739810,office:13036053,dorm:12681720,tuition:41170350,dormfee:8360000,meals:7848360,event:0,bus:1760000,card:386100,car:2458520,misc:3341600,refund:85248942,advance:0,total_exp:198723670,bal:12136154},
        4:{income:116688628,ann:0,dep:0,short:100000000,other:16688628,salary:16277285,tax:3227940,promo:0,teacher:2533550,office:12812412,dorm:10097740,tuition:0,dormfee:8360000,meals:2917980,event:0,bus:1760000,card:1387770,car:2455320,misc:5559840,refund:0,advance:10153741,total_exp:77543578,bal:51281204},
        5:{income:51108111,ann:21073349,dep:0,short:30000000,other:34762,salary:16484835,tax:3909270,promo:0,teacher:2264040,office:12647866,dorm:10688590,tuition:41170350,dormfee:0,meals:4024800,event:0,bus:1760000,card:4630980,car:2455320,misc:1437860,refund:0,advance:6500000,total_exp:107973911,bal:-5584596},
        6:{income:96790018,ann:21763896,dep:0,short:63120000,other:11906122,salary:16379805,tax:3281880,promo:0,teacher:2648660,office:14226344,dorm:11624610,tuition:6393408,dormfee:0,meals:0,event:0,bus:1760000,card:71940,car:2455320,misc:2991776,refund:0,advance:0,total_exp:61833743,bal:29371679},
        7:{income:88641826,ann:84362014,dep:0,short:0,other:4279812,salary:16524188,tax:3281220,promo:0,teacher:963890,office:11485232,dorm:11010080,tuition:14992000,dormfee:8360000,meals:2113020,event:0,bus:1760000,card:2284641,car:2895340,misc:4080371,refund:0,advance:3642780,total_exp:83392762,bal:34620743}
      };
      S.actualData=Object.assign({},d.actualData,hcData);
    }
    if(d.properties)S.properties=d.properties.map(p=>({type:'office',...p}));
    if(d.viewYear)S.viewYear=d.viewYear;
    if(d.yearData)S.yearData=Object.assign({},S.yearData,d.yearData);
    if(d.settledMonths)S.settledMonths=Object.assign({},d.settledMonths,{1:true,2:true,3:true,4:true,5:true,6:true,7:true});
    if(d.events)S.events=d.events;
    if(d.customCategoryMap)S.customCategoryMap=d.customCategoryMap;
    if(d.categoryKeywords)Object.entries(d.categoryKeywords).forEach(([k,v])=>{if(CATEGORIES[k])CATEGORIES[k].keywords=v;});
    if(d.transactions)S.transactions=d.transactions;
    if(d.extraIncome){S.extraIncome=d.extraIncome;Object.keys(S.extraIncome).forEach(m=>ensureEIA(parseInt(m)));}
    if(d.extraExpense)S.extraExpense=d.extraExpense;
    if(d.extraEntries)S.extraEntries=d.extraEntries;
    if(d.prevGrad!=null)S.prevGrad=d.prevGrad;
    if(d.monthEndBalances)S.monthEndBalances=d.monthEndBalances;
  }catch(e){}
}

// 로그아웃 메시지 수신 처리는 parent에서 처리
window.addEventListener('message', function(ev) {
  if (ev.data && ev.data.type === 'setUser') {
    const el = document.getElementById('nav-username');
    if (el) el.textContent = ev.data.username || '';
  }
});

loadData();
toggleEventFields();
renderFixedCost();
renderKeywordMapping();
renderRealestate();
renderEventList();
render();
if(S.transactions.length>0)renderUncatPanel();
updateYearUI();
<\/script>
</body>
</html>`

  // iframe에 HTML 직접 로드
  useEffect(() => {
    if (iframeRef.current) {
      const iframe = iframeRef.current
      const doc = iframe.contentDocument || iframe.contentWindow?.document
      if (doc) {
        doc.open()
        doc.write(financeHtml)
        doc.close()
        // 사용자명 전달
        setTimeout(() => {
          iframe.contentWindow?.postMessage({
            type: 'setUser',
            username: profile.username || profile.email?.split('@')[0] || ''
          }, '*')
        }, 500)
      }
    }
  }, [financeHtml, profile])

  // 로그아웃 메시지 수신
  useEffect(() => {
    const handler = (ev: MessageEvent) => {
      if (ev.data?.type === 'logout') onLogout()
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [onLogout])

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#0f1117' }}>
      {/* 재무 탭 (iframe) */}
      <div style={{ display: activeTab === 'finance' ? 'block' : 'none', width: '100%', height: '100%' }}>
        <iframe
          ref={iframeRef}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title="KIC 법인 재무관리"
        />
      </div>

      {/* 관리자 탭 */}
      {isAdmin && activeTab === 'admin' && (
        <div style={{
          width: '100%', height: '100%', background: '#0f1117', color: '#e2e8f0',
          fontFamily: "'Malgun Gothic', sans-serif", overflow: 'auto'
        }}>
          {/* 관리자 탭 상단 nav */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 0,
            background: '#1a1d2e', borderBottom: '1px solid #2d3148',
            padding: '0 16px', height: 50, position: 'sticky', top: 0, zIndex: 100
          }}>
            <div style={{ color: '#60a5fa', fontSize: 15, fontWeight: 700, marginRight: 20 }}>📊 KIC 법인</div>
            <div
              onClick={() => setActiveTab('finance')}
              style={{ padding: '0 16px', height: 50, lineHeight: '50px', cursor: 'pointer', color: '#94a3b8', fontSize: 13, borderBottom: '3px solid transparent' }}
            >📈 대시보드</div>
            <div style={{ padding: '0 16px', height: 50, lineHeight: '50px', color: '#94a3b8', fontSize: 13 }}>🏠 현금흐름</div>
            <div style={{ padding: '0 16px', height: 50, lineHeight: '50px', color: '#94a3b8', fontSize: 13 }}>📋 비용 현황</div>
            <div style={{ padding: '0 16px', height: 50, lineHeight: '50px', color: '#94a3b8', fontSize: 13 }}>📂 실적 업로드</div>
            <div style={{ padding: '0 16px', height: 50, lineHeight: '50px', color: '#94a3b8', fontSize: 13 }}>🎯 분석</div>
            <div style={{
              padding: '0 16px', height: 50, lineHeight: '50px', cursor: 'pointer',
              color: '#60a5fa', fontSize: 13, borderBottom: '3px solid #60a5fa'
            }}>🔧 관리자</div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#64748b', fontSize: 12 }}>{profile.username || profile.email?.split('@')[0]}</span>
              <button onClick={onLogout} style={{
                padding: '4px 10px', background: 'transparent', border: '1px solid #334155',
                borderRadius: 5, color: '#94a3b8', fontSize: 12, cursor: 'pointer'
              }}>로그아웃</button>
            </div>
          </div>
          <AdminTab
            profile={profile}
            onRollback={async () => false}
            onReload={() => {}}
          />
        </div>
      )}

      {/* 관리자 탭 버튼 (iframe 위에 오버레이) */}
      {isAdmin && activeTab === 'finance' && (
        <button
          onClick={() => setActiveTab('admin')}
          style={{
            position: 'fixed', bottom: 20, right: 20, zIndex: 9999,
            padding: '8px 16px', background: '#1d4ed8', border: 'none',
            borderRadius: 8, color: '#bfdbfe', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,.5)',
            fontFamily: "'Malgun Gothic', sans-serif"
          }}
        >🔧 관리자</button>
      )}
    </div>
  )
}
