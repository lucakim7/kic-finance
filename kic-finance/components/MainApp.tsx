'use client'
// build: 20261209-v4-exact-artifact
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

  // 아티팩트 HTML 그대로 (로그인 연동: nav 우측에 사용자명+로그아웃만 추가)
  const financeHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>루카 법인 재무관리 시스템</title>
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"><\/script>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; background: #0f1117; color: #e2e8f0; min-height: 100vh; font-size: 13px; }

.nav { display: flex; align-items: center; background: #1a1d2e; border-bottom: 1px solid #2d3148; padding: 0 16px; gap: 2px; flex-wrap: wrap; }
.nav-title { padding: 13px 0; margin-right: 20px; font-size: 15px; font-weight: 700; color: #60a5fa; white-space: nowrap; }
.nav-tab { padding: 13px 15px; cursor: pointer; font-size: 12px; color: #94a3b8; border-bottom: 3px solid transparent; transition: all .2s; white-space: nowrap; }
.nav-tab.active { color: #60a5fa; border-bottom-color: #60a5fa; }
.nav-tab:hover { color: #e2e8f0; }

.panel { display: none; }
.panel.active { display: block; }

.main-layout { display: grid; grid-template-columns: 370px 1fr; height: calc(100vh - 50px); overflow: hidden; }
.left-panel { background: #13162a; border-right: 1px solid #2d3148; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.right-panel { overflow-y: auto; padding: 14px; }

.grade-table { width: 100%; border-collapse: collapse; }
.grade-table th { background: #252840; color: #94a3b8; padding: 7px 8px; text-align: center; font-size: 11px; border: 1px solid #3d4166; }
.grade-table td { border: 1px solid #2d3148; padding: 6px; background: #1a1d2e; }
.grade-table td.grade-label { background: #1e2340; color: #e2e8f0; font-weight: 600; font-size: 12px; padding: 8px 10px; }
.counter { display: flex; align-items: center; gap: 5px; justify-content: center; }
.counter button { width: 26px; height: 26px; border: 1px solid #3d4166; border-radius: 5px; background: #252840; color: #e2e8f0; font-size: 15px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.counter button:hover { background: #3d4166; }
.counter input { width: 40px; height: 26px; background: #252840; border: 1px solid #3d4166; border-radius: 5px; color: #e2e8f0; text-align: center; font-size: 14px; font-weight: 700; }
.grad-row { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 7px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; }

.btn-promote { width: 100%; padding: 9px; background: linear-gradient(135deg, #3b82f6, #6366f1); color: white; border: none; border-radius: 7px; font-size: 12px; font-weight: 700; cursor: pointer; transition: opacity .15s; }
.btn-promote:hover { opacity: .85; }

.stat-row { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.stat-card { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 7px; padding: 9px 11px; }
.stat-card .label { font-size: 11px; color: #64748b; margin-bottom: 3px; }
.stat-card .value { font-size: 16px; font-weight: 700; }
.green { color: #34d399; } .red { color: #f87171; } .blue { color: #60a5fa; } .yellow { color: #fbbf24; } .gray { color: #64748b; }

.bep-wrap { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 7px; padding: 10px; }
.bep-bar-bg { background: #252840; border-radius: 5px; height: 12px; overflow: hidden; margin: 6px 0 3px; }
.bep-bar-fill { height: 100%; border-radius: 5px; background: linear-gradient(90deg, #f87171, #fbbf24, #34d399); transition: width .4s; }

.event-panel { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 7px; padding: 10px; }
.event-panel-title { font-size: 12px; font-weight: 700; color: #e2e8f0; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between; }
.event-form { display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; }
.event-form select, .event-form input { background: #252840; border: 1px solid #3d4166; border-radius: 5px; color: #e2e8f0; padding: 5px 8px; font-size: 11px; width: 100%; }
.event-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.btn-add-event { width: 100%; padding: 7px; background: linear-gradient(135deg, #059669, #0d9488); color: white; border: none; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; }
.btn-add-event:hover { opacity: .85; }
.event-list { display: flex; flex-direction: column; gap: 4px; max-height: 180px; overflow-y: auto; }
.event-item { background: #252840; border-radius: 5px; padding: 6px 8px; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.event-item-info { flex: 1; min-width: 0; }
.event-item-title { font-size: 11px; color: #e2e8f0; font-weight: 600; }
.event-item-sub { font-size: 10px; color: #64748b; margin-top: 2px; }
.event-item-badge { font-size: 9px; padding: 1px 5px; border-radius: 3px; white-space: nowrap; }
.badge-income { background: rgba(52,211,153,.15); color: #34d399; }
.badge-expense { background: rgba(248,113,113,.15); color: #f87171; }
.badge-property { background: rgba(251,191,36,.15); color: #fbbf24; }
.btn-del-event { background: #7f1d1d; border: 1px solid #991b1b; color: #fca5a5; border-radius: 4px; padding: 2px 7px; font-size: 10px; cursor: pointer; white-space: nowrap; }

.cf-title { font-size: 13px; font-weight: 700; color: #e2e8f0; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 11px; }
th { background: #252840; color: #94a3b8; padding: 7px 8px; text-align: center; white-space: nowrap; position: sticky; top: 0; font-weight: 600; border-bottom: 2px solid #3d4166; z-index: 1; }
td { padding: 7px 8px; text-align: right; border-bottom: 1px solid #1e2135; white-space: nowrap; }
td:first-child { text-align: center; font-weight: 600; }
tr:hover { background: rgba(255,255,255,.025); }
tr.sum-row td { background: #252840; font-weight: 700; border-top: 2px solid #3d4166; }
.cell-income { color: #34d399; }
.cell-expense { color: #f87171; }
.cell-pos { color: #34d399; font-weight: 700; }
.cell-neg { color: #f87171; font-weight: 700; }
.cell-bal-pos { color: #60a5fa; font-weight: 700; }
.cell-bal-neg { color: #f87171; font-weight: 700; }
tr.sum-row.row-cumbal td { background: #0a0f1e; font-size: 12px; padding: 11px 10px; border-top: 3px solid #60a5fa; border-bottom: 3px solid #60a5fa; }
tr.sum-row.row-cumbal td:first-child { color: #fbbf24; font-size: 12px; letter-spacing: 0.5px; font-weight: 800; }
.cell-bal-big-pos { color: #bfdbfe; font-weight: 800; font-size: 12px; text-shadow: 0 0 12px rgba(147,197,253,0.7); }
.cell-bal-big-neg { color: #fef2f2; font-weight: 900; font-size: 13px; background: linear-gradient(135deg, #dc2626, #991b1b) !important; text-shadow: 0 0 6px rgba(0,0,0,0.6); border-top: 3px solid #fca5a5 !important; border-bottom: 3px solid #fca5a5 !important; }
tr.row-danger { background: rgba(248,113,113,.07); }
tr.row-actual { background: rgba(52,211,153,.04); }
tr.row-actual td:first-child::after { content: ' ✓'; color: #34d399; font-size: 10px; }
tr.cf-section-row td { background:#1e2135; color:#60a5fa; font-size:11px; font-weight:600; padding:4px 8px; letter-spacing:.5px; }
#cf-table th:first-child, #cf-table td:first-child { position: sticky; left: 0; background: #1a1d2e; z-index: 2; box-shadow: 2px 0 4px rgba(0,0,0,0.3); }
#cf-table thead th:first-child { background: #252840; z-index: 3; }
#cf-table tr.sum-row td:first-child { background: #252840; }
#cf-table tr.cf-section-row td:first-child { background: #1e2135; }
#cf-table tr.sum-row.row-cumbal td:first-child { background: #0a0f1e; }
td.row-actual-cell { background: rgba(52,211,153,.04); }
tr.row-settled td { background: rgba(96,165,250,.04); }
.settled-icon { color: #60a5fa; font-size: 10px; }

.diff-pos { color: #34d399; font-size: 10px; }
.diff-neg { color: #f87171; font-size: 10px; }
.diff-warn { color: #fbbf24; font-size: 10px; }

.upload-panel { padding: 20px; }
.upload-box { border: 2px dashed #3d4166; border-radius: 12px; padding: 32px; text-align: center; cursor: pointer; transition: all .2s; background: #1a1d2e; }
.upload-box:hover, .upload-box.drag { border-color: #60a5fa; background: rgba(96,165,250,.05); }
.upload-box input[type=file] { display: none; }
.upload-box * { pointer-events: none; }
.upload-info { font-size: 12px; color: #64748b; margin-top: 8px; }

.card { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 10px; padding: 16px; }
.card-title { font-size: 13px; font-weight: 700; color: #e2e8f0; margin-bottom: 12px; }
.section-gap { margin-top: 16px; }

.mapping-row { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-bottom: 1px solid #252840; }
.mapping-row:last-child { border-bottom: none; }
.mapping-cat { font-size: 11px; color: #94a3b8; min-width: 80px; }
.mapping-keywords { flex: 1; background: #252840; border: 1px solid #3d4166; border-radius: 5px; padding: 4px 8px; color: #e2e8f0; font-size: 11px; }

.tx-item { padding: 7px 10px; border-bottom: 1px solid #1e2135; display: flex; align-items: center; gap: 8px; }
.tx-item:hover { background: #1e2135; }
.tx-date { color: #64748b; font-size: 11px; min-width: 50px; }
.tx-desc { flex: 1; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tx-amt { font-size: 12px; font-weight: 600; min-width: 80px; text-align: right; }
.tx-cat { font-size: 10px; padding: 2px 7px; border-radius: 3px; min-width: 60px; text-align: center; }
.cat-income { background: rgba(52,211,153,.15); color: #34d399; }
.cat-expense { background: rgba(248,113,113,.15); color: #f87171; }
.cat-uncat { background: rgba(100,116,139,.15); color: #64748b; }

.settle-row { background: #1a1d2e; }
.settle-row td { padding: 5px 8px; }
.settle-input { width: 100px; background: #252840; border: 1px solid #3d4166; border-radius: 4px; color: #e2e8f0; padding: 3px 6px; font-size: 11px; text-align: right; }
.settle-input:focus { outline: none; border-color: #60a5fa; }
.btn-settle { padding: 3px 10px; border-radius: 4px; font-size: 11px; cursor: pointer; border: none; font-weight: 600; }
.btn-settle-active { background: #3b82f6; color: white; }
.btn-settle-active:hover { background: #2563eb; }
.btn-settle-done { background: rgba(96,165,250,.12); color: #60a5fa; border: 1px solid #3b82f6; }
.btn-settle-mismatch { background: rgba(251,191,36,.12); color: #fbbf24; border: 1px solid #fbbf24; }

.db-layout { padding: 16px; display: flex; flex-direction: column; gap: 14px; }
.grid-4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; }
.grid-5 { display: grid; grid-template-columns: repeat(5,1fr); gap: 10px; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.sum-card { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 9px; padding: 12px 14px; }
.sum-card .lbl { font-size: 11px; color: #64748b; margin-bottom: 5px; }
.sum-card .val { font-size: 20px; font-weight: 700; }

.cost-panel { padding: 16px; }
.cost-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cost-card { background: #1a1d2e; border: 1px solid #2d3148; border-radius: 10px; padding: 16px; }
.cost-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #252840; }
.cost-row:last-child { border-bottom: none; }
.cost-input { width: 100px; height: 28px; background: #252840; border: 1px solid #3d4166; border-radius: 5px; color: #e2e8f0; text-align: right; font-size: 12px; padding: 0 7px; }
.cost-input:focus { outline: none; border-color: #60a5fa; }
.cost-unit { font-size: 10px; color: #64748b; margin-left: 6px; display: inline-block; width: 85px; text-align: left; }
.analysis-panel { padding: 16px; display: flex; flex-direction: column; gap: 14px; }

.alert-item { padding: 8px 12px; border-radius: 6px; margin-bottom: 6px; font-size: 12px; }
.alert-warn { background: rgba(251,191,36,.1); border-left: 3px solid #fbbf24; color: #fcd34d; }
.alert-err  { background: rgba(248,113,113,.1); border-left: 3px solid #f87171; color: #fca5a5; }
.alert-ok   { background: rgba(52,211,153,.1);  border-left: 3px solid #34d399; color: #6ee7b7; }

.bal-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.bal-table th { background: #252840; color: #94a3b8; padding: 6px 10px; text-align: center; font-size: 11px; border-bottom: 1px solid #3d4166; }
.bal-table td { padding: 7px 10px; text-align: right; border-bottom: 1px solid #1e2135; }
.bal-table td:first-child { text-align: center; color: #94a3b8; font-size: 11px; }
.bal-table tr:last-child td { border-bottom: none; }
.bal-table tr:hover { background: rgba(255,255,255,.025); }

.plan-table { width: 100%; border-collapse: collapse; font-size: 11px; }
.plan-table th { background: #252840; color: #94a3b8; padding: 5px 7px; text-align: center; font-size: 10px; border-bottom: 1px solid #3d4166; white-space: nowrap; }
.plan-table td { padding: 5px 7px; text-align: right; border-bottom: 1px solid #1e2135; white-space: nowrap; font-size: 11px; }
.plan-table td:first-child { text-align: center; color: #94a3b8; }
.plan-table tr:hover { background: rgba(255,255,255,.025); }
.plan-table tr.plan-sum td { background: #252840; font-weight: 700; border-top: 2px solid #3d4166; }

.row-edit-btn { background: none; border: none; color: #60a5fa; cursor: pointer; font-size: 11px; padding: 0 3px; opacity: 0.6; }
.row-edit-btn:hover { opacity: 1; }
.row-del-btn { background: none; border: none; color: #f87171; cursor: pointer; font-size: 11px; padding: 0 3px; opacity: 0.5; }
.row-del-btn:hover { opacity: 1; }
.btn-add-row { background: none; border: 1px dashed #334155; color: #60a5fa; cursor: pointer; font-size: 10px; padding: 2px 8px; border-radius: 4px; margin-top: 2px; }
.btn-add-row:hover { background: rgba(96,165,250,.08); }

.cat-uncat { background: rgba(251,191,36,.15); color: #fbbf24; }
@media (max-width: 1050px) { .main-layout { grid-template-columns: 300px 1fr; } }
@media (max-width: 750px) { .main-layout { grid-template-columns: 1fr; height: auto; } .grid-4 { grid-template-columns: repeat(2,1fr); } .cost-grid, .grid-2 { grid-template-columns: 1fr; } }
</style>
</head>
<body>

<div class="nav">
  <div class="nav-title">📊 루카 법인</div>
  <div class="nav-tab active" onclick="showTab('dashboard',this)">📈 대시보드</div>
  <div class="nav-tab" onclick="showTab('main',this)">🏠 현금흐름</div>
  <div class="nav-tab" onclick="showTab('fixedcost',this)">📋 비용 현황</div>
  <div class="nav-tab" onclick="showTab('upload',this)">📂 실적 업로드</div>
  <div class="nav-tab" onclick="showTab('analysis',this)">🎯 분석</div>
  <div style="margin-left:auto;display:flex;align-items:center;gap:10px;padding:0 4px">
    <span id="nav-user" style="font-size:11px;color:#64748b"></span>
    <button onclick="window.parent.postMessage({type:'logout'},'*')" style="padding:5px 12px;background:#1e2135;border:1px solid #3d4166;border-radius:5px;color:#94a3b8;font-size:11px;cursor:pointer">로그아웃</button>
  </div>
</div>


<!-- 대시보드 -->
<div id="tab-dashboard" class="panel active">
  <div class="db-layout">
    <div class="grid-4" id="db-cards"></div>
    <div class="card">
      <div class="card-title">📅 연간 계획</div>
      <div style="margin-bottom:12px;padding:10px 12px;background:#1a1d2e;border-radius:6px;border:1px solid #2d3148">
        <div style="font-size:11px;color:#94a3b8;font-weight:600;margin-bottom:8px">➕ 추가 입력 (월별 수입/지출)</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <select id="ex-month" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:6px 8px;font-size:12px">
            <option value="1">1월</option><option value="2">2월</option><option value="3">3월</option>
            <option value="4">4월</option><option value="5">5월</option><option value="6">6월</option>
            <option value="7">7월</option><option value="8">8월</option><option value="9">9월</option>
            <option value="10">10월</option><option value="11">11월</option><option value="12">12월</option>
          </select>
          <select id="ex-type" onchange="updateExCategory()" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:6px 8px;font-size:12px">
            <option value="income">수입</option>
            <option value="expense">지출</option>
          </select>
          <select id="ex-category" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:6px 8px;font-size:12px"></select>
          <input id="ex-amount" type="text" inputmode="numeric" placeholder="금액(원)" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:6px 8px;font-size:12px;width:140px;text-align:right"
            oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')">
          <input id="ex-label" placeholder="메모(선택)" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:6px 8px;font-size:12px;flex:1;min-width:140px">
          <button onclick="addExtra()" style="background:#3b82f6;color:white;border:none;border-radius:5px;padding:7px 16px;font-size:12px;cursor:pointer;font-weight:600">+ 추가</button>
        </div>
        <div id="extra-list" style="margin-top:8px"></div>
      </div>
      <div id="db-bep" style="overflow-x:auto"></div>
    </div>
    <div class="grid-2">
      <div class="card"><div class="card-title">⚠️ 특이사항</div><div id="db-alerts"></div></div>
      <div class="card"><div class="card-title">💰 보증금 현황</div><div id="db-chart" style="overflow-x:auto"></div></div>
    </div>
  </div>
</div>

<!-- 메인 -->
<div id="tab-main" class="panel">
  <div class="main-layout">
    <div class="left-panel">
      <div>
        <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-bottom:8px">👥 학년별 인원 설정 <span id="year-badge" style="display:none;font-size:10px;color:#fbbf24;background:#451a03;border-radius:4px;padding:2px 6px;margin-left:4px"></span></div>
        <table class="grade-table">
          <thead><tr><th style="width:72px">학년</th><th>1학기(3월)</th><th>2학기(9월)</th></tr></thead>
          <tbody>
            <tr><td class="grade-label">1학년</td>
              <td><div class="counter"><button onclick="ch('g1_mar',-1)">−</button><input id="inp-g1_mar" type="number" value="4" min="0" onchange="set('g1_mar',this.value)"><button onclick="ch('g1_mar',1)">+</button></div></td>
              <td><div class="counter"><button onclick="ch('g1_sep',-1)">−</button><input id="inp-g1_sep" type="number" value="0" min="0" onchange="set('g1_sep',this.value)"><button onclick="ch('g1_sep',1)">+</button></div></td>
            </tr>
            <tr><td class="grade-label">2학년</td>
              <td><div class="counter"><button onclick="ch('g2_mar',-1)">−</button><input id="inp-g2_mar" type="number" value="4" min="0" onchange="set('g2_mar',this.value)"><button onclick="ch('g2_mar',1)">+</button></div></td>
              <td><div class="counter"><button onclick="ch('g2_sep',-1)">−</button><input id="inp-g2_sep" type="number" value="1" min="0" onchange="set('g2_sep',this.value)"><button onclick="ch('g2_sep',1)">+</button></div></td>
            </tr>
            <tr><td class="grade-label">3학년</td>
              <td><div class="counter"><button onclick="ch('g3_mar',-1)">−</button><input id="inp-g3_mar" type="number" value="4" min="0" onchange="set('g3_mar',this.value)"><button onclick="ch('g3_mar',1)">+</button></div></td>
              <td><div class="counter"><button onclick="ch('g3_sep',-1)">−</button><input id="inp-g3_sep" type="number" value="2" min="0" onchange="set('g3_sep',this.value)"><button onclick="ch('g3_sep',1)">+</button></div></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="display:flex;gap:8px;margin-top:4px">
        <button onclick="changeYear(-1)" style="flex:1;padding:7px;background:#252840;border:1px solid #3d4166;border-radius:6px;color:#94a3b8;font-size:11px;cursor:pointer">◀ 이전년도</button>
        <span id="year-display" style="display:flex;align-items:center;font-size:14px;font-weight:700;color:#e2e8f0;white-space:nowrap;padding:0 6px">2026년</span>
        <button onclick="changeYear(1)" style="flex:1;padding:7px;background:#252840;border:1px solid #3d4166;border-radius:6px;color:#94a3b8;font-size:11px;cursor:pointer">다음년도 ▶</button>
      </div>
      <button id="btn-this-year" onclick="goThisYear()" style="display:none;width:100%;padding:7px;background:#1e3a5f;border:1px solid #3b82f6;border-radius:6px;color:#60a5fa;font-size:11px;font-weight:700;cursor:pointer"></button>

      <div class="grad-row">
        <div>
          <div style="font-size:11px;color:#94a3b8">전년도 졸업생 보증금 반환</div>
          <div id="grad-refund-display" style="font-size:12px;color:#fbbf24;margin-top:3px">0명</div>
        </div>
        <div class="counter" style="gap:4px">
          <button onclick="S.prevGrad=Math.max(0,(S.prevGrad||0)-1);updateGradDisplay();render()" style="width:24px;height:24px;border:1px solid #3d4166;border-radius:4px;background:#252840;color:#e2e8f0;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center">−</button>
          <input id="inp-prev-grad" type="number" value="0" min="0" style="width:36px;height:24px;background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;text-align:center;font-size:13px;font-weight:700" onchange="S.prevGrad=Math.max(0,parseInt(this.value)||0);updateGradDisplay();render()">
          <button onclick="S.prevGrad=(S.prevGrad||0)+1;updateGradDisplay();render()" style="width:24px;height:24px;border:1px solid #3d4166;border-radius:4px;background:#252840;color:#e2e8f0;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center">+</button>
        </div>
      </div>

      <div class="stat-row" id="stat-cards"></div>
      <div class="bep-wrap" id="bep-info"></div>

      <div class="event-panel">
        <div class="event-panel-title">
          <span>📌 이벤트 / 예외 항목</span>
          <button onclick="document.getElementById('event-form-wrap').style.display=document.getElementById('event-form-wrap').style.display==='none'?'block':'none'" style="background:none;border:none;color:#60a5fa;font-size:11px;cursor:pointer">+ 추가</button>
        </div>
        <div id="event-form-wrap" style="display:none">
          <div class="event-form">
            <div class="event-form-row">
              <select id="ev-type">
                <option value="income">수입</option><option value="expense">지출</option><option value="property">부동산</option>
              </select>
              <select id="ev-year-select"></select>
            </div>
            <div class="event-form-row">
              <select id="ev-month">
                <option value="0">전체</option><option value="1">1월</option><option value="2">2월</option><option value="3">3월</option>
                <option value="4">4월</option><option value="5">5월</option><option value="6">6월</option><option value="7">7월</option>
                <option value="8">8월</option><option value="9">9월</option><option value="10">10월</option><option value="11">11월</option><option value="12">12월</option>
              </select>
              <input id="ev-amount" type="number" placeholder="금액(원)">
            </div>
            <input id="ev-label" type="text" placeholder="내용">
            <button class="btn-add-event" onclick="addEvent()">이벤트 추가</button>
          </div>
        </div>
        <div class="event-list" id="event-list"></div>
      </div>

      <div style="background:#1a1d2e;border:1px solid #2d3148;border-radius:7px;padding:10px">
        <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-bottom:8px">🏢 임대 현황</div>
        <table id="re-table" style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:6px">
          <thead><tr style="border-bottom:1px solid #252840">
            <th style="padding:4px 6px;text-align:left;color:#64748b;font-weight:600">물건명</th>
            <th style="padding:4px;text-align:center;color:#64748b;font-weight:600">분류</th>
            <th style="padding:4px;text-align:right;color:#64748b;font-weight:600">보증금</th>
            <th style="padding:4px;text-align:right;color:#64748b;font-weight:600">월세</th>
            <th style="padding:4px;text-align:right;color:#64748b;font-weight:600">관리비</th>
            <th style="padding:4px"></th>
          </tr></thead>
          <tbody id="re-tbody"></tbody>
        </table>
        <div id="re-total" style="font-size:11px;color:#94a3b8;margin-bottom:6px"></div>
        <button onclick="addProperty()" style="width:100%;padding:5px;border:1px dashed #334155;border-radius:5px;background:transparent;color:#60a5fa;font-size:11px;cursor:pointer">+ 임대 추가</button>
      </div>

    </div>
    <div class="right-panel">
      <div class="cf-title">
        <span id="cf-year-label">📅 2026년 월별 현금흐름</span>
        <div style="display:flex;align-items:center;gap:8px;margin-left:auto">
          <label style="font-size:11px;color:#64748b">목표매출</label>
          <input id="sales-target" type="text" inputmode="numeric" style="width:120px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;font-size:12px;text-align:right"
            oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')" onchange="S.salesTarget=parseInt(this.value.replace(/,/g,''))||0;render()">
          <span style="font-size:11px;color:#64748b">원</span>
        </div>
      </div>
      <div class="table-wrap">
        <table id="cf-table"></table>
      </div>
    </div>
  </div>
</div>

<!-- 비용현황 -->
<div id="tab-fixedcost" class="panel">
  <div class="cost-panel">
    <div style="font-size:14px;font-weight:700;color:#e2e8f0;margin-bottom:16px">📋 비용 현황</div>
    <div class="cost-grid">
      <div>
        <div class="cost-card">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">💼 인건비</span>
          </div>
          <div id="fc-salary-rows"></div>
          <button class="btn-add-row" onclick="addExpRow('salary_group')">+ 행 추가</button>
        </div>
        <div class="cost-card section-gap">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">🏢 임대료</span>
          </div>
          <div class="cost-row">
            <span style="font-size:12px;color:#94a3b8">사무실 월세 합계</span>
            <span><span id="fc-office-display" style="font-size:13px;font-weight:700;color:#60a5fa">0</span><span class="cost-unit">만원/월</span></span>
          </div>
          <div id="fc-dorm-rows"></div>
          <button class="btn-add-row" onclick="addExpRow('dorm_group')">+ 행 추가</button>
        </div>
        <div class="cost-card section-gap">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">📚 수업료 설정</span>
          </div>
          <div id="fc-tuition-rows"></div>
        </div>
      </div>
      <div>
        <div class="cost-card">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">📦 기타 고정비</span>
          </div>
          <div id="fc-other-rows"></div>
          <button class="btn-add-row" onclick="addExpRow('other_group')">+ 행 추가</button>
        </div>
        <div class="cost-card section-gap">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">📥 수입 항목 설정</span>
          </div>
          <div id="fc-inc-rows"></div>
          <button class="btn-add-row" onclick="addIncRow()">+ 행 추가</button>
        </div>
        <div class="cost-card section-gap">
          <div class="cost-row" style="background:#1e2340;margin:-16px -16px 12px;padding:10px 16px;border-radius:10px 10px 0 0;border-bottom:1px solid #3d4166">
            <span style="font-size:12px;font-weight:700;color:#e2e8f0">🏦 초기잔고 / 시작잔고</span>
          </div>
          <div class="cost-row">
            <span style="font-size:12px;color:#94a3b8">1월 시작잔고</span>
            <span><input class="cost-input" id="inp-startbal" type="text" inputmode="numeric" value="0"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')"
              onchange="S.startBalance=parseInt(this.value.replace(/,/g,''))||0;render()"><span class="cost-unit">원</span></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- 업로드 -->
<div id="tab-upload" class="panel">
  <div class="upload-panel">
    <div class="card" style="margin-bottom:16px">
      <div class="card-title">📂 거래 내역 업로드</div>
      <div class="upload-box" id="drop-zone" onclick="document.getElementById('file-input').click()" ondragover="event.preventDefault();this.classList.add('drag')" ondragleave="this.classList.remove('drag')" ondrop="dropFile(event)">
        <input type="file" id="file-input" accept=".xlsx,.xls,.csv" onchange="loadFile(event)">
        <div style="font-size:32px;margin-bottom:8px">📄</div>
        <div style="font-size:14px;color:#94a3b8">엑셀/CSV 파일을 여기에 드래그하거나 클릭하여 업로드</div>
        <div class="upload-info">지원 형식: .xlsx, .xls, .csv · 거래일시, 적요, 출금, 입금, 거래후잔액 열 포함</div>
      </div>
      <div id="upload-status" style="margin-top:8px;font-size:12px;color:#64748b"></div>
    </div>
    <div id="upload-step2" style="display:none"></div>
    <div id="uncat-panel"></div>
  </div>
</div>

<!-- 분석 -->
<div id="tab-analysis" class="panel">
  <div class="analysis-panel">
    <div class="grid-4" id="an-cards"></div>
    <div class="grid-2">
      <div class="card"><div class="card-title">📊 월별 손익 분석</div><div id="an-monthly" style="overflow-x:auto"></div></div>
      <div class="card"><div class="card-title">📈 항목별 지출 분석</div><div id="an-category" style="overflow-x:auto"></div></div>
    </div>
    <div class="card"><div class="card-title">🔮 연간 계획 vs 실적</div><div id="an-plan" style="overflow-x:auto"></div></div>
  </div>
</div>

<script>
const THIS_YEAR = 2026;

function getExpRowDefs() {
  return [
    { id:'salary',    label:'기본급',       group:'salary_group', val:S.costs.salary.val },
    { id:'tax',       label:'4대보험/세금',  group:'salary_group', val:S.costs.tax.val },
    { id:'promo',     label:'판촉비',        group:'salary_group', val:S.costs.promo.val },
    { id:'teacher',   label:'강사비',        group:'salary_group', val:S.costs.teacher.val },
    { id:'dorm',      label:'기숙사 월세',   group:'dorm_group',   val:S.costs.dorm.val },
    { id:'dormfee',   label:'기숙사 관리비', group:'dorm_group',   val:S.costs.dormfee.val },
    { id:'meals',     label:'급식비',        group:'other_group',  val:S.costs.meals.val },
    { id:'event',     label:'행사비',        group:'other_group',  val:S.costs.event.val },
    { id:'bus',       label:'통학버스',      group:'other_group',  val:S.costs.bus.val },
    { id:'card',      label:'법인카드',      group:'other_group',  val:S.costs.card.val },
    { id:'car',       label:'차량유지',      group:'other_group',  val:S.costs.car.val },
    { id:'misc',      label:'기타',          group:'other_group',  val:S.costs.misc.val },
    { id:'refund',    label:'환불/반환',     group:'other_group',  val:S.costs.refund.val },
    { id:'advance',   label:'가지급금',      group:'other_group',  val:S.costs.advance.val },
    ...S.customExpRows,
  ];
}
function getIncRowDefs() {
  return [
    { id:'ann',     label:'연간수업료',  val:S.tuition.ann.val },
    { id:'dep',     label:'보증금수입',  val:S.tuition.dep.val },
    { id:'short',   label:'단기차입금',  val:S.tuition.short.val },
    { id:'other',   label:'기타수입',    val:S.tuition.other.val },
    ...S.customIncRows,
  ];
}

const S = {
  viewYear: THIS_YEAR,
  startBalance: 50488958,
  students: {
    g1_mar:{val:4,label:'1학년 1학기'},g1_sep:{val:0,label:'1학년 2학기'},
    g2_mar:{val:4,label:'2학년 1학기'},g2_sep:{val:1,label:'2학년 2학기'},
    g3_mar:{val:4,label:'3학년 1학기'},g3_sep:{val:2,label:'3학년 2학기'},
  },
  prevGrad: 0,
  costs: {
    salary:{val:16500000,label:'기본급'},tax:{val:3500000,label:'4대보험/세금'},
    promo:{val:0,label:'판촉비'},teacher:{val:0,label:'강사비'},
    office:{val:12928443,label:'사무실 월세'},dorm:{val:13938930,label:'기숙사 월세'},
    dormfee:{val:0,label:'기숙사 관리비'},meals:{val:0,label:'급식비'},
    event:{val:0,label:'행사비'},bus:{val:1760000,label:'통학버스'},
    card:{val:0,label:'법인카드'},car:{val:3000000,label:'차량유지'},
    misc:{val:3500000,label:'기타'},refund:{val:0,label:'환불/반환'},
    advance:{val:4000000,label:'가지급금'},
  },
  tuition: {
    ann:{val:52000000,label:'연간수업료'},dep:{val:0,label:'보증금수입'},
    short:{val:0,label:'단기차입금'},other:{val:0,label:'기타수입'},
    deposit:{val:7500000,label:'입학보증금'},
  },
  salesTarget: 0,
  actualData: {
    1:{income:113215763,ann:84418550,dep:0,short:0,other:28797213,salary:22828642,tax:3897840,promo:0,teacher:0,office:13511025,dorm:14189500,tuition:12948500,dormfee:8880000,meals:0,event:0,bus:0,card:577700,car:2921200,misc:16273730,refund:0,advance:15622482,total_exp:111650619,bal:237088976},
    2:{income:91198740,ann:0,dep:0,short:18000000,other:73198740,salary:25246433,tax:4654560,promo:0,teacher:0,office:13748537,dorm:8100400,tuition:965880,dormfee:0,meals:0,event:0,bus:1760000,card:83330,car:2455320,misc:70261490,refund:0,advance:148758708,total_exp:276034658,bal:52253058},
    3:{income:158606766,ann:0,dep:0,short:147000000,other:11606766,salary:16510465,tax:3181750,promo:0,teacher:2739810,office:13036053,dorm:12681720,tuition:41170350,dormfee:8360000,meals:7848360,event:0,bus:1760000,card:386100,car:2458520,misc:3341600,refund:85248942,advance:0,total_exp:198723670,bal:12136154},
    4:{income:116688628,ann:0,dep:0,short:100000000,other:16688628,salary:16277285,tax:3227940,promo:0,teacher:2533550,office:12812412,dorm:10097740,tuition:0,dormfee:8360000,meals:2917980,event:0,bus:1760000,card:1387770,car:2455320,misc:5559840,refund:0,advance:10153741,total_exp:77543578,bal:51281204},
    5:{income:51108111,ann:21073349,dep:0,short:30000000,other:34762,salary:16484835,tax:3909270,promo:0,teacher:2264040,office:12647866,dorm:10688590,tuition:41170350,dormfee:0,meals:4024800,event:0,bus:1760000,card:4630980,car:2455320,misc:1437860,refund:0,advance:6500000,total_exp:107973911,bal:-5584596},
    6:{income:96790018,ann:21763896,dep:0,short:63120000,other:11906122,salary:16379805,tax:3281880,promo:0,teacher:2648660,office:14226344,dorm:11624610,tuition:6393408,dormfee:0,meals:0,event:0,bus:1760000,card:71940,car:2455320,misc:2991776,refund:0,advance:0,total_exp:61833743,bal:29371679},
    7:{income:88641826,ann:84362014,dep:0,short:0,other:4279812,salary:16524188,tax:3281220,promo:0,teacher:963890,office:11485232,dorm:11010080,tuition:14992000,dormfee:8360000,meals:2113020,event:0,bus:1760000,card:2284641,car:2895340,misc:4080371,refund:0,advance:3642780,total_exp:83392762,bal:34620743},
    8:{income:80000000,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:13938930,tuition:52000000,dormfee:0,meals:0,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:110127373,bal:4493370},
    9:{income:456000000,ann:456000000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:8360000,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:74996363,bal:385497007},
    10:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:66636363,bal:318860644},
    11:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:52000000,dormfee:8360000,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:126996363,bal:191864281},
    12:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:66636363,bal:125227918},
  },
  customExpRows: [],
  customIncRows: [],
  properties: [
    {name:'교육청 사무실', type:'office', deposit:0, monthly_rent:0, maintenance:0},
    {name:'영등포 사무실', type:'office', deposit:0, monthly_rent:12928443, maintenance:0},
    {name:'기숙사 A', type:'dorm', deposit:0, monthly_rent:13938930, maintenance:0},
  ],
  settledMonths: {1:true,2:true,3:true,4:true,5:true,6:true,7:true},
  monthEndBalances: {},
  events: [],
  salesTarget: 0,
  customCategoryMap: {},
  transactions: [],
  extraIncome: {},
  extraExpense: {},
  extraEntries: [],
  yearData: {
    2027: {
      students: {g1_mar:4, g1_sep:0, g2_mar:4, g2_sep:0, g3_mar:4, g3_sep:1},
      startBalance: 125227918,
      actualData: {},
      prevGrad: 4,
    },
    2028: {
      students: {g1_mar:4, g1_sep:0, g2_mar:4, g2_sep:0, g3_mar:4, g3_sep:0},
      startBalance: 0,
      actualData: {},
      prevGrad: 4,
    },
    2029: {
      students: {g1_mar:4, g1_sep:0, g2_mar:4, g2_sep:0, g3_mar:4, g3_sep:0},
      startBalance: 0,
      actualData: {},
      prevGrad: 4,
    },
  },
};

const CATEGORIES = {
  salary:  {label:'인건비',   color:'#f87171', keywords:['급여','임금','인건']},
  tax:     {label:'세금/보험',color:'#fb923c', keywords:['4대보험','국민연금','건강보험','고용보험','세금','소득세']},
  office:  {label:'사무실비', color:'#60a5fa', keywords:['사무실','임대','관리비','월세']},
  dorm:    {label:'기숙사비', color:'#a78bfa', keywords:['기숙사','숙소']},
  meals:   {label:'급식',     color:'#34d399', keywords:['급식','식사','식비','식대']},
  bus:     {label:'통학버스', color:'#fbbf24', keywords:['버스','통학','교통']},
  car:     {label:'차량',     color:'#f59e0b', keywords:['차량','주유','주차','자동차','보험']},
  card:    {label:'법인카드', color:'#94a3b8', keywords:['카드','법인카드']},
  teacher: {label:'강사비',   color:'#e879f9', keywords:['강사','강의비','수업료']},
  misc:    {label:'기타',     color:'#64748b', keywords:[]},
  income:  {label:'수입',     color:'#34d399', keywords:['입금','수납','수업료수입']},
};

function initEventYearSelect() {
  const sel = document.getElementById('ev-year-select');
  if (!sel) return;
  sel.innerHTML = '';
  for (let y = THIS_YEAR; y <= THIS_YEAR + 3; y++) {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y + '년';
    if (y === THIS_YEAR) opt.selected = true;
    sel.appendChild(opt);
  }
}

function toggleEventFields() {
  const type = document.getElementById('ev-type').value;
  const amountRow = document.getElementById('ev-amount');
  if (amountRow) amountRow.style.display = type === 'property' ? 'none' : '';
}

function addEvent() {
  const type = document.getElementById('ev-type').value;
  const year = parseInt(document.getElementById('ev-year-select').value) || THIS_YEAR;
  const month = parseInt(document.getElementById('ev-month').value) || 0;
  const amount = parseInt(document.getElementById('ev-amount').value) || 0;
  const label = document.getElementById('ev-label').value.trim();
  if (!label) return;
  S.events.push({ type, year, month, amount, label });
  document.getElementById('ev-amount').value = '';
  document.getElementById('ev-label').value = '';
  document.getElementById('event-form-wrap').style.display = 'none';
  renderEventList(); render(); saveData();
}

function removeEvent(idx) {
  S.events.splice(idx, 1);
  renderEventList(); render(); saveData();
}

function renderEventList() {
  const container = document.getElementById('event-list');
  if (!container) return;
  if (!S.events.length) { container.innerHTML = '<div style="font-size:11px;color:#475569;text-align:center;padding:8px">이벤트 없음</div>'; return; }
  container.innerHTML = S.events.map((ev, i) => {
    const badgeClass = ev.type === 'income' ? 'badge-income' : ev.type === 'expense' ? 'badge-expense' : 'badge-property';
    const typeLabel = ev.type === 'income' ? '수입' : ev.type === 'expense' ? '지출' : '부동산';
    const monthStr = ev.month === 0 ? '전체' : ev.month + '월';
    const amtStr = ev.type === 'property' ? '' : ' · ' + (ev.amount >= 0 ? '+' : '') + Math.round(ev.amount/10000) + '만';
    return \`<div class="event-item">
      <div class="event-item-info">
        <div class="event-item-title">\${ev.label}</div>
        <div class="event-item-sub">\${ev.year}년 \${monthStr}\${amtStr}</div>
      </div>
      <span class="event-item-badge \${badgeClass}">\${typeLabel}</span>
      <button class="btn-del-event" onclick="removeEvent(\${i})">삭제</button>
    </div>\`;
  }).join('');
}

function getEventEffects(year, month) {
  let incAdj = 0, expAdj = 0;
  S.events.forEach(ev => {
    if (ev.year !== year) return;
    if (ev.month !== 0 && ev.month !== month) return;
    if (ev.type === 'income') incAdj += ev.amount;
    else if (ev.type === 'expense') expAdj += ev.amount;
  });
  return { incAdj, expAdj };
}

function getRentAdjustment(year, month) {
  let officeAdj = 0, dormAdj = 0;
  S.events.forEach(ev => {
    if (ev.type !== 'property' || ev.year !== year) return;
    if (ev.month !== 0 && ev.month !== month) return;
  });
  return { officeAdj, dormAdj };
}

function calc(month) {
  const yr = S.viewYear;
  const isActual = S.actualData[month] && S.settledMonths[month];
  if (isActual) {
    const a = S.actualData[month];
    const extraInc = (S.extraIncome[month] || []).reduce((s,e)=>s+(e.amount||0),0);
    const extraExp = (S.extraExpense[month]||{}).amount || 0;
    return {
      income: a.income, ann: a.ann, dep: a.dep, short: a.short, other: a.other,
      salary: a.salary, tax: a.tax, promo: a.promo||0, teacher: a.teacher,
      office: a.office, dorm: a.dorm, tuition: a.tuition, dormfee: a.dormfee||0,
      meals: a.meals, event: a.event, bus: a.bus, card: a.card||0, car: a.car,
      misc: a.misc, refund: a.refund||0, advance: a.advance||0,
      total_exp: a.total_exp, bal: a.bal,
      extraInc, extraExp, isActual: true,
      customExp: S.customExpRows.reduce((o,r)=>{o[r.id]=a[r.id]||0;return o;},{}),
      customInc: S.customIncRows.reduce((o,r)=>{o[r.id]=a[r.id]||0;return o;},{}),
    };
  }
  const s = S.students;
  const { incAdj, expAdj } = getEventEffects(yr, month);
  const extraEntries = S.extraEntries.filter(e=>e.year===yr&&(e.month===month||e.month===0));
  const extraEntryInc = extraEntries.filter(e=>e.type==='income').reduce((s,e)=>s+e.amount,0);
  const extraEntryExp = extraEntries.filter(e=>e.type==='expense').reduce((s,e)=>s+e.amount,0);
  const extraInc = (S.extraIncome[month] || []).reduce((s,e)=>s+(e.amount||0),0);
  const extraExp = (S.extraExpense[month]||{}).amount || 0;
  const isSep = month === 9;
  const isMar = month === 3;
  const isFeb = month === 2;
  let annInc = 0;
  if (isMar) {
    const g2m = s.g2_mar.val, g3m = s.g3_mar.val;
    annInc = (g2m + g3m) * S.tuition.ann.val;
  } else if (isSep) {
    const g1s = s.g1_sep.val, g2s = s.g2_sep.val, g3s = s.g3_sep.val;
    const g1m = s.g1_mar.val;
    annInc = (g1m + g1s + g2s + g3s) * S.tuition.ann.val;
  }
  let tuitionInc = 0;
  if (isMar) {
    const g1m = s.g1_mar.val;
    tuitionInc = g1m * S.tuition.ann.val;
  }
  let dormfeeInc = 0;
  if ([3,7,9,11].includes(month)) dormfeeInc = totalActive() * S.costs.dormfee.val;
  const depInc = (isMar || isSep) ? S.tuition.dep.val : 0;
  const shortInc = S.tuition.short.val;
  const otherInc = S.tuition.other.val;
  const customIncVals = {};
  S.customIncRows.forEach(r => { customIncVals[r.id] = r.val; });
  const totalCustomInc = S.customIncRows.reduce((s,r)=>s+r.val,0);
  let refundInc = 0;
  if (isFeb) {
    const prevGrad = S.prevGrad || 0;
    refundInc = prevGrad * S.tuition.deposit.val;
  }
  const income = annInc + tuitionInc + depInc + shortInc + otherInc + totalCustomInc + incAdj + extraEntryInc + extraInc + refundInc;
  const officeRent = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const dormRent = S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const salary = S.costs.salary.val;
  const tax = S.costs.tax.val;
  const promo = S.costs.promo.val;
  const teacher = S.costs.teacher.val;
  const meals = isMar || isSep ? S.costs.meals.val * totalActive() : 0;
  const event = S.costs.event.val;
  const bus = S.costs.bus.val;
  const card = S.costs.card.val;
  const car = S.costs.car.val;
  const misc = S.costs.misc.val;
  const refund = S.costs.refund.val;
  const advance = S.costs.advance.val;
  const customExpVals = {};
  S.customExpRows.forEach(r => { customExpVals[r.id] = r.val; });
  const totalCustomExp = S.customExpRows.reduce((s,r)=>s+r.val,0);
  const total_exp = salary + tax + promo + teacher + officeRent + dormRent + dormfeeInc + meals + event + bus + card + car + misc + refund + advance + totalCustomExp + expAdj + extraEntryExp + extraExp;
  return {
    income, ann: annInc, dep: depInc, short: shortInc, other: otherInc,
    salary, tax, promo, teacher, office: officeRent, dorm: dormRent,
    tuition: tuitionInc, dormfee: dormfeeInc, meals, event, bus, card, car, misc, refund, advance,
    total_exp, bal: income - total_exp,
    extraInc, extraExp, isActual: false,
    customExp: customExpVals, customInc: customIncVals,
  };
}

function totalActive() {
  const s = S.students;
  return s.g1_mar.val + s.g1_sep.val + s.g2_mar.val + s.g2_sep.val + s.g3_mar.val + s.g3_sep.val;
}

function bepInfo() {
  const officeRent = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const dormRent = S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const fixedMonthly = S.costs.salary.val + S.costs.tax.val + S.costs.promo.val + officeRent + dormRent + S.costs.bus.val + S.costs.car.val + S.costs.misc.val;
  const annualFixed = fixedMonthly * 12;
  const totalStu = totalActive();
  const annRevPerStu = totalStu > 0 ? (S.tuition.ann.val * 2 * totalStu) / totalStu : 0;
  const bepStudents = annualFixed > 0 ? Math.ceil(annualFixed / (S.tuition.ann.val * 2 || 1)) : 0;
  return { fixedMonthly, annualFixed, bepStudents, totalStu, annRevPerStu };
}

function fmt(n) { return Math.round(n).toLocaleString(); }
function fmtS(n) { const v = Math.round(n/10000); return (v===0?'0':v.toLocaleString()); }
function fmtA(n) { return Math.round(n).toLocaleString(); }
function numInp(val, style, placeholder, onchange) {
  return \`<input type="text" inputmode="numeric" value="\${val?val.toLocaleString():''}" placeholder="\${placeholder}" style="\${style}" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')" onchange="\${onchange}">\`;
}
function parseComma(v) { return parseInt(String(v).replace(/,/g,''))||0; }

function render() {
  renderMain(); renderDashboard(); renderAnalysis(); saveData();
}

function renderMain() {
  const months = Array.from({length:12},(_,i)=>i+1);
  const rows = getExpRowDefs();
  const incRows = getIncRowDefs();
  const colCount = 14;

  let html = '<thead><tr><th style="min-width:110px">항목</th>';
  months.forEach(m => { html += \`<th style="min-width:68px">\${m}월\${S.settledMonths[m]?'<br><span class=\\"settled-icon\\">✓</span>':''}</th>\`; });
  html += '<th style="min-width:80px">합계</th></tr></thead><tbody>';

  const incSectionRows = [
    {id:'ann',label:'연간수업료'},{id:'dep',label:'보증금수입'},{id:'short',label:'단기차입금'},
    {id:'other',label:'기타수입'},{id:'tuition',label:'월납수업료'},
    ...S.customIncRows.map(r=>({id:r.id,label:r.label})),
  ];

  html += '<tr class="cf-section-row"><td colspan="' + (colCount) + '">▶ 수입</td></tr>';
  const incomeRow = months.map(m => calc(m));

  html += '<tr><td style="padding:7px 8px;text-align:left;font-weight:700;color:#34d399">총 수입</td>';
  let totalIncome = 0;
  incomeRow.forEach(c => {
    const cls = c.isActual ? 'row-actual-cell' : '';
    html += \`<td class="\${cls} cell-income">\${fmtS(c.income)}</td>\`;
    totalIncome += c.income;
  });
  html += \`<td class="cell-income" style="font-weight:700">\${fmtS(totalIncome)}</td></tr>\`;

  incSectionRows.forEach(row => {
    html += \`<tr><td style="padding:6px 8px 6px 20px;text-align:left;color:#94a3b8;font-size:11px">\${row.label}\`;
    if (row.id === 'other' || row.id === 'short') {
      html += ' <button class="row-del-btn" onclick="deleteIncRow(\\''+row.id+'\\')" title="삭제">✕</button>';
    }
    html += '</td>';
    let rowTotal = 0;
    months.forEach((m,i) => {
      const c = incomeRow[i];
      const val = row.id === 'tuition' ? c.tuition : (c[row.id] !== undefined ? c[row.id] : (c.customInc[row.id]||0));
      const cls = c.isActual ? 'row-actual-cell' : '';
      html += \`<td class="\${cls}" style="color:\${val>0?'#4ade80':'#64748b'}">\${val>0?fmtS(val):'-'}</td>\`;
      rowTotal += val;
    });
    html += \`<td style="color:\${rowTotal>0?'#4ade80':'#64748b'};font-weight:\${rowTotal>0?'700':'400'}">\${rowTotal>0?fmtS(rowTotal):'-'}</td></tr>\`;
  });

  const extraIncRow = months.map(m => (S.extraIncome[m]||[]).reduce((s,e)=>s+(e.amount||0),0));
  const totalExtraInc = extraIncRow.reduce((s,v)=>s+v,0);
  if (totalExtraInc > 0 || true) {
    html += '<tr><td style="padding:6px 8px 6px 20px;text-align:left;color:#94a3b8;font-size:11px">추가수입</td>';
    months.forEach((m,i) => {
      const v = extraIncRow[i];
      const c = incomeRow[i];
      const cls = c.isActual ? 'row-actual-cell' : '';
      html += \`<td class="\${cls}" style="color:\${v>0?'#a78bfa':'#64748b'};cursor:pointer" onclick="editPlanIncome(\${m})">\${v>0?fmtS(v)+'✎':'+추가'}</td>\`;
    });
    html += \`<td style="color:\${totalExtraInc>0?'#a78bfa':'#64748b'}">\${totalExtraInc>0?fmtS(totalExtraInc):'-'}</td></tr>\`;
  }

  html += '<button class="btn-add-row" style="margin:4px 0 0 20px" onclick="addIncRow()">+ 수입 항목 추가</button>';

  html += '<tr class="cf-section-row"><td colspan="' + (colCount) + '">▶ 지출</td></tr>';

  html += '<tr><td style="padding:7px 8px;text-align:left;font-weight:700;color:#f87171">총 지출</td>';
  let totalExp = 0;
  incomeRow.forEach(c => {
    const cls = c.isActual ? 'row-actual-cell' : '';
    html += \`<td class="\${cls} cell-expense">\${fmtS(c.total_exp)}</td>\`;
    totalExp += c.total_exp;
  });
  html += \`<td class="cell-expense" style="font-weight:700">\${fmtS(totalExp)}</td></tr>\`;

  const expGroups = [
    {id:'salary_group', label:'💼 인건비', color:'#f87171'},
    {id:'dorm_group',   label:'🏢 임대료', color:'#60a5fa'},
    {id:'other_group',  label:'📦 기타고정비', color:'#94a3b8'},
  ];
  expGroups.forEach(grp => {
    const grpRows = rows.filter(r => r.group === grp.id);
    html += \`<tr class="cf-section-row"><td colspan="\${colCount}" style="padding-left:20px;color:\${grp.color};font-size:10px">\${grp.label}</td></tr>\`;
    grpRows.forEach(row => {
      html += \`<tr><td style="padding:6px 8px 6px 28px;text-align:left;color:#94a3b8;font-size:11px">\${row.label}\`;
      if (row.id !== 'salary' && row.id !== 'tax' && row.id !== 'office' && row.id !== 'dorm') {
        html += \` <button class="row-del-btn" onclick="deleteExpRow('\${row.id}')" title="삭제">✕</button>\`;
      }
      html += '</td>';
      let rowTotal = 0;
      months.forEach((m,i) => {
        const c = incomeRow[i];
        const val = c[row.id] !== undefined ? c[row.id] : (c.customExp[row.id]||0);
        const cls = c.isActual ? 'row-actual-cell' : '';
        html += \`<td class="\${cls}" style="color:\${val>0?'#f87171':'#64748b'}">\${val>0?fmtS(val):'-'}</td>\`;
        rowTotal += val;
      });
      html += \`<td style="color:\${rowTotal>0?'#f87171':'#64748b'};font-weight:\${rowTotal>0?'700':'400'}">\${rowTotal>0?fmtS(rowTotal):'-'}</td></tr>\`;
    });
  });

  const extraExpRow = months.map(m => (S.extraExpense[m]||{}).amount || 0);
  const totalExtraExp = extraExpRow.reduce((s,v)=>s+v,0);
  html += '<tr><td style="padding:6px 8px 6px 28px;text-align:left;color:#94a3b8;font-size:11px">추가지출</td>';
  months.forEach((m,i) => {
    const v = extraExpRow[i];
    const c = incomeRow[i];
    const cls = c.isActual ? 'row-actual-cell' : '';
    html += \`<td class="\${cls}" style="color:\${v>0?'#fb923c':'#64748b'};cursor:pointer" onclick="editExtraExpense(\${m},this)">\${v>0?fmtS(v)+'✎':'+추가'}</td>\`;
  });
  html += \`<td style="color:\${totalExtraExp>0?'#fb923c':'#64748b'}">\${totalExtraExp>0?fmtS(totalExtraExp):'-'}</td></tr>\`;

  html += '<tr class="cf-section-row"><td colspan="' + (colCount) + '">▶ 월별 손익 / 누적 잔고</td></tr>';

  html += '<tr><td style="padding:7px 8px;text-align:left;font-weight:700;color:#94a3b8">월 손익</td>';
  let cumBal = S.startBalance;
  const cumBals = [];
  months.forEach((m,i) => {
    const c = incomeRow[i];
    const bal = c.bal;
    const cls2 = c.isActual ? ' row-actual' : (bal < 0 ? ' row-danger' : '');
    html += \`<td class="\${bal>=0?'cell-pos':'cell-neg'}">\${bal>=0?'+':''}\${fmtS(bal)}</td>\`;
  });
  html += '</tr>';

  html += '<tr class="sum-row row-cumbal"><td>📊 누적 잔고</td>';
  cumBal = S.startBalance;
  months.forEach((m,i) => {
    const c = incomeRow[i];
    if (c.isActual && c.bal !== undefined) {
      cumBal = c.bal; // 실적의 경우 해당 월의 잔고 사용
    } else {
      cumBal += c.bal;
    }
    cumBals.push(cumBal);
    const cls = cumBal >= 0 ? 'cell-bal-big-pos' : 'cell-bal-big-neg';
    html += \`<td class="\${cls}">\${fmtS(cumBal)}</td>\`;
  });
  html += '</tr>';

  html += '<tr class="settle-row"><td style="padding:7px 8px;text-align:left;color:#60a5fa;font-size:11px;font-weight:700">🏦 월말잔고 결산</td>';
  months.forEach((m) => {
    const isSettled = S.settledMonths[m];
    const bankBal = S.monthEndBalances[m];
    const calcBal = cumBals[m-1];
    let diffHtml = '';
    if (isSettled && bankBal != null) {
      const diff = bankBal - calcBal;
      const absDiff = Math.abs(diff);
      if (absDiff < 100000) diffHtml = \`<div class="diff-pos">✓ 일치</div>\`;
      else if (absDiff < 1000000) diffHtml = \`<div class="diff-warn">△ \${fmtS(diff)}</div>\`;
      else diffHtml = \`<div class="diff-neg">✗ \${fmtS(diff)}</div>\`;
    }
    if (isSettled) {
      html += \`<td class="row-settled" style="text-align:center">
        <div style="font-size:10px;color:#60a5fa">결산완료</div>
        \${bankBal != null ? \`<div style="font-size:10px;color:#94a3b8">\${fmtS(bankBal)}</div>\` : ''}
        \${diffHtml}
        <button class="btn-settle btn-settle-done" onclick="unsettleMonth(\${m})">해제</button>
      </td>\`;
    } else {
      html += \`<td style="text-align:center">
        <input class="settle-input" id="bank-bal-\${m}" type="text" inputmode="numeric" placeholder="잔고입력" onchange="savePendingBank(\${m},this.value)" style="display:block;margin:0 auto 3px">
        <button class="btn-settle btn-settle-active" onclick="trySettle(\${m})">결산</button>
      </td>\`;
    }
  });
  html += '</tr></tbody>';

  const tbl = document.getElementById('cf-table');
  if (tbl) tbl.innerHTML = html;

  const startInp = document.getElementById('inp-startbal');
  if (startInp && document.activeElement !== startInp) startInp.value = S.startBalance.toLocaleString();

  const salesInp = document.getElementById('sales-target');
  if (salesInp && document.activeElement !== salesInp) salesInp.value = S.salesTarget ? S.salesTarget.toLocaleString() : '';

  renderFixedCost();
}

function renderDashboard() {
  const months = Array.from({length:12},(_,i)=>i+1);
  const calcs = months.map(m => calc(m));
  const totalInc = calcs.reduce((s,c)=>s+c.income,0);
  const totalExp = calcs.reduce((s,c)=>s+c.total_exp,0);
  const netProfit = totalInc - totalExp;
  const totalStu = totalActive();
  const { bepStudents } = bepInfo();

  const dbCards = document.getElementById('db-cards');
  if (dbCards) dbCards.innerHTML = \`
    <div class="sum-card"><div class="lbl">📥 연간 수입</div><div class="val green">\${fmtS(totalInc)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">📤 연간 지출</div><div class="val red">\${fmtS(totalExp)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">💰 순이익</div><div class="val \${netProfit>=0?'green':'red'}">\${netProfit>=0?'+':''}\${fmtS(netProfit)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">👥 재학생</div><div class="val blue">\${totalStu}<span style="font-size:12px;color:#64748b">명 (BEP \${bepStudents}명)</span></div></div>
  \`;

  const dbBep = document.getElementById('db-bep');
  if (dbBep) {
    const months2 = Array.from({length:12},(_,i)=>i+1);
    let tableHtml = '<table class="plan-table"><thead><tr><th>월</th>';
    months2.forEach(m => { tableHtml += \`<th>\${m}월</th>\`; });
    tableHtml += '<th>합계</th></tr></thead><tbody>';

    const planInc = months2.map(m=>calc(m).income);
    const planExp = months2.map(m=>calc(m).total_exp);
    const planBal = months2.map(m=>calc(m).bal);

    tableHtml += '<tr><td>수입</td>' + planInc.map(v=>\`<td class="cell-income">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-income" style="font-weight:700">\${fmtS(planInc.reduce((s,v)=>s+v,0))}</td></tr>\`;
    tableHtml += '<tr><td>지출</td>' + planExp.map(v=>\`<td class="cell-expense">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-expense" style="font-weight:700">\${fmtS(planExp.reduce((s,v)=>s+v,0))}</td></tr>\`;
    tableHtml += '<tr class="plan-sum"><td>손익</td>' + planBal.map(v=>\`<td class="\${v>=0?'cell-pos':'cell-neg'}">\${v>=0?'+':''}\${fmtS(v)}</td>\`).join('') + \`<td class="\${netProfit>=0?'cell-pos':'cell-neg'}">\${netProfit>=0?'+':''}\${fmtS(netProfit)}</td></tr>\`;
    tableHtml += '</tbody></table>';
    dbBep.innerHTML = tableHtml;
  }

  const dbAlerts = document.getElementById('db-alerts');
  if (dbAlerts) {
    const alerts = [];
    const negMonths = months.filter(m=>calc(m).bal<0);
    if (negMonths.length > 0) alerts.push({ type:'warn', msg:\`\${negMonths.join(', ')}월 월간 적자 예상\` });
    let cumBal2 = S.startBalance;
    months.forEach(m => {
      const c = calc(m);
      if (c.isActual) cumBal2 = c.bal;
      else cumBal2 += c.bal;
      if (cumBal2 < 0) alerts.push({ type:'err', msg:\`\${m}월 말 누적잔고 적자 (\${fmtS(cumBal2)}만원)\` });
    });
    const { bepStudents:b, totalStu:t } = bepInfo();
    if (t < b) alerts.push({ type:'warn', msg:\`현재 재학생 \${t}명이 BEP \${b}명 미만\` });
    if (alerts.length === 0) alerts.push({ type:'ok', msg:'특이사항 없음' });
    dbAlerts.innerHTML = alerts.map(a=>\`<div class="alert-item alert-\${a.type}">\${a.msg}</div>\`).join('');
  }

  const dbChart = document.getElementById('db-chart');
  if (dbChart) {
    const totDep = S.properties.reduce((s,p)=>s+(parseInt(p.deposit)||0), 0);
    const typeColors = {office:'#60a5fa', dorm:'#fbbf24', other:'#94a3b8'};
    const typeLabels = {office:'사무실', dorm:'기숙사', other:'기타'};
    let chartHtml = '<table class="bal-table"><thead><tr><th>물건명</th><th>분류</th><th>보증금</th><th>월세</th></tr></thead><tbody>';
    if (S.properties.length === 0) {
      chartHtml += '<tr><td colspan="4" style="text-align:center;color:#475569;padding:12px">임대 현황 없음</td></tr>';
    } else {
      S.properties.forEach(p => {
        const ptype = p.type||'office';
        chartHtml += \`<tr><td style="text-align:left">\${p.name||'-'}</td><td style="text-align:center;color:\${typeColors[ptype]}">\${typeLabels[ptype]}</td><td style="color:#60a5fa">\${(parseInt(p.deposit)||0).toLocaleString()}만</td><td style="color:#94a3b8">\${(parseInt(p.monthly_rent)||0).toLocaleString()}만</td></tr>\`;
      });
    }
    chartHtml += \`<tr><td colspan="2" style="text-align:center;font-weight:700;color:#e2e8f0">합계</td><td style="color:#60a5fa;font-weight:700">\${totDep.toLocaleString()}만</td><td></td></tr>\`;
    chartHtml += '</tbody></table>';
    dbChart.innerHTML = chartHtml;
  }
}

function renderAnalysis() {
  const months = Array.from({length:12},(_,i)=>i+1);
  const calcs = months.map(m => calc(m));
  const totalInc = calcs.reduce((s,c)=>s+c.income,0);
  const totalExp = calcs.reduce((s,c)=>s+c.total_exp,0);
  const netProfit = totalInc - totalExp;
  const totalStu = totalActive();

  const anCards = document.getElementById('an-cards');
  if (anCards) anCards.innerHTML = \`
    <div class="sum-card"><div class="lbl">📥 연간 수입</div><div class="val green">\${fmtS(totalInc)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">📤 연간 지출</div><div class="val red">\${fmtS(totalExp)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">💰 순이익</div><div class="val \${netProfit>=0?'green':'red'}">\${netProfit>=0?'+':''}\${fmtS(netProfit)}<span style="font-size:12px;color:#64748b">만</span></div></div>
    <div class="sum-card"><div class="lbl">👥 재학생</div><div class="val blue">\${totalStu}<span style="font-size:12px;color:#64748b">명</span></div></div>
  \`;

  const anMonthly = document.getElementById('an-monthly');
  if (anMonthly) {
    let html = '<table class="bal-table"><thead><tr><th>월</th><th>수입</th><th>지출</th><th>손익</th></tr></thead><tbody>';
    calcs.forEach((c,i) => {
      const bal = c.income - c.total_exp;
      html += \`<tr><td>\${i+1}월</td><td class="cell-income">\${fmtS(c.income)}</td><td class="cell-expense">\${fmtS(c.total_exp)}</td><td class="\${bal>=0?'cell-pos':'cell-neg'}">\${bal>=0?'+':''}\${fmtS(bal)}</td></tr>\`;
    });
    html += '</tbody></table>';
    anMonthly.innerHTML = html;
  }

  const anCategory = document.getElementById('an-category');
  if (anCategory) {
    const expKeys = ['salary','tax','office','dorm','meals','bus','car','card','misc'];
    const catTotals = expKeys.map(k => ({ key:k, label:S.costs[k]?.label||k, total:calcs.reduce((s,c)=>s+(c[k]||0),0) }));
    catTotals.sort((a,b) => b.total-a.total);
    let html = '<table class="bal-table"><thead><tr><th>항목</th><th>연간 합계</th><th>비율</th></tr></thead><tbody>';
    catTotals.forEach(cat => {
      if (cat.total === 0) return;
      const pct = totalExp > 0 ? Math.round(cat.total/totalExp*100) : 0;
      html += \`<tr><td style="text-align:left">\${cat.label}</td><td class="cell-expense">\${fmtS(cat.total)}</td><td><div style="display:flex;align-items:center;gap:6px">\${pct}%<div style="flex:1;background:#252840;border-radius:3px;height:6px;overflow:hidden"><div style="width:\${pct}%;height:100%;background:#f87171;border-radius:3px"></div></div></div></td></tr>\`;
    });
    html += '</tbody></table>';
    anCategory.innerHTML = html;
  }

  const anPlan = document.getElementById('an-plan');
  if (anPlan) {
    const actualMonths = Object.keys(S.actualData).map(Number).filter(m => S.settledMonths[m]);
    if (actualMonths.length === 0) {
      anPlan.innerHTML = '<div style="color:#475569;font-size:12px;padding:12px">결산된 실적 데이터가 없습니다.</div>';
      return;
    }
    let html = '<table class="plan-table"><thead><tr><th>항목</th>';
    actualMonths.sort((a,b)=>a-b).forEach(m => { html += \`<th>\${m}월</th>\`; });
    html += '<th>합계</th></tr></thead><tbody>';

    const planInc = actualMonths.map(m => {
      const c = calc(m); return c.income;
    });
    const actInc = actualMonths.map(m => S.actualData[m]?.income||0);
    const planExp = actualMonths.map(m => { const c = calc(m); return c.total_exp; });
    const actExp = actualMonths.map(m => S.actualData[m]?.total_exp||0);

    html += '<tr><td>계획수입</td>' + planInc.map(v=>\`<td class="cell-income">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-income">\${fmtS(planInc.reduce((s,v)=>s+v,0))}</td></tr>\`;
    html += '<tr><td>실적수입</td>' + actInc.map(v=>\`<td class="cell-income" style="font-weight:700">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-income" style="font-weight:700">\${fmtS(actInc.reduce((s,v)=>s+v,0))}</td></tr>\`;
    html += '<tr><td>계획지출</td>' + planExp.map(v=>\`<td class="cell-expense">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-expense">\${fmtS(planExp.reduce((s,v)=>s+v,0))}</td></tr>\`;
    html += '<tr><td>실적지출</td>' + actExp.map(v=>\`<td class="cell-expense" style="font-weight:700">\${fmtS(v)}</td>\`).join('') + \`<td class="cell-expense" style="font-weight:700">\${fmtS(actExp.reduce((s,v)=>s+v,0))}</td></tr>\`;
    html += '</tbody></table>';
    anPlan.innerHTML = html;
  }
}

function renderMonthlyActual() { render(); }

function savePendingBank(month, val) {
  const n = parseInt(String(val).replace(/,/g,''))||0;
  if (n > 0) S.monthEndBalances[month] = n;
}

function updateSettleDiff(month) {
  renderMain();
}

function trySettle(month) {
  const inp = document.getElementById('bank-bal-'+month);
  const bankBal = inp ? (parseInt(String(inp.value).replace(/,/g,''))||0) : 0;
  if (bankBal > 0) S.monthEndBalances[month] = bankBal;
  S.settledMonths[month] = true;
  render(); saveData();
}

function unsettleMonth(month) {
  delete S.settledMonths[month];
  render(); saveData();
}

const EXTRA_ENTRY_INC_CATEGORIES = [
  {id:'ann',label:'연간수업료'},{id:'dep',label:'보증금수입'},{id:'short',label:'단기차입금'},{id:'other',label:'기타수입'},
];
const EXTRA_ENTRY_EXP_CATEGORIES = [
  {id:'salary',label:'인건비'},{id:'tax',label:'세금/보험'},{id:'office',label:'사무실비'},{id:'dorm',label:'기숙사비'},
  {id:'meals',label:'급식'},{id:'bus',label:'통학버스'},{id:'car',label:'차량'},{id:'misc',label:'기타'},
];

function updateExCategory() {
  const type = document.getElementById('ex-type').value;
  const catSel = document.getElementById('ex-category');
  const cats = type === 'income' ? EXTRA_ENTRY_INC_CATEGORIES : EXTRA_ENTRY_EXP_CATEGORIES;
  catSel.innerHTML = cats.map(c=>\`<option value="\${c.id}">\${c.label}</option>\`).join('');
}

function addExtra() {
  const month = parseInt(document.getElementById('ex-month').value);
  const type = document.getElementById('ex-type').value;
  const cat = document.getElementById('ex-category').value;
  const amount = parseInt(document.getElementById('ex-amount').value.replace(/,/g,''))||0;
  const label = document.getElementById('ex-label').value.trim();
  if (!amount) return;
  S.extraEntries.push({ year: S.viewYear, month, type, cat, amount, label });
  document.getElementById('ex-amount').value = '';
  document.getElementById('ex-label').value = '';
  renderExtraList(); render();
}

function removeExtra(idx) {
  S.extraEntries.splice(idx, 1);
  renderExtraList(); render();
}

function renderExtraList() {
  const container = document.getElementById('extra-list');
  if (!container) return;
  const entries = S.extraEntries.filter(e => e.year === S.viewYear);
  if (!entries.length) { container.innerHTML = ''; return; }
  container.innerHTML = entries.map((e, i) => {
    const globalIdx = S.extraEntries.indexOf(e);
    return \`<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #252840;font-size:11px">
      <span style="color:\${e.type==='income'?'#34d399':'#f87171'}">\${e.type==='income'?'▲':'▼'}</span>
      <span style="color:#94a3b8">\${e.month}월</span>
      <span style="color:#e2e8f0">\${e.label||e.cat}</span>
      <span style="color:\${e.type==='income'?'#34d399':'#f87171'};margin-left:auto">\${e.type==='income'?'+':'-'}\${fmtS(e.amount)}</span>
      <button onclick="removeExtra(\${globalIdx})" style="background:#7f1d1d;border:none;color:#fca5a5;border-radius:3px;padding:1px 5px;font-size:10px;cursor:pointer">삭제</button>
    </div>\`;
  }).join('');
}

function renderFixedCost() {
  const expRows = getExpRowDefs();
  const incRows = getIncRowDefs();

  const renderGroup = (groupId, containerId) => {
    const el = document.getElementById(containerId);
    if (!el) return;
    const groupRows = expRows.filter(r => r.group === groupId);
    el.innerHTML = groupRows.map(row => {
      const isCore = ['salary','tax','office','dorm'].includes(row.id);
      const delBtn = isCore ? '' : \`<button class="row-del-btn" onclick="deleteExpRow('\${row.id}')" style="margin-left:4px">✕</button>\`;
      return \`<div class="cost-row">
        <span style="font-size:12px;color:#94a3b8">\${row.label}\${delBtn}</span>
        <span>
          \${row.id === 'office' ?
            \`<span id="fc-office-display-alt" style="font-size:13px;font-weight:700;color:#60a5fa">\${(S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0)).toLocaleString()}</span><span class="cost-unit">원/월 (임대 현황에서)</span>\` :
            row.id === 'dorm' ?
            \`<input class="cost-input" type="text" inputmode="numeric" value="\${(S.costs[row.id]?.val||0).toLocaleString()}"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
              onchange="setCost('\${row.id}',this.value)"><span class="cost-unit">원/월</span>\` :
            row.id.startsWith('custom_') ?
            \`<input class="cost-input" type="text" inputmode="numeric" value="\${(row.val||0).toLocaleString()}"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
              onchange="updateCustomExpVal('\${row.id}',this.value)"><span class="cost-unit">원/월</span>\` :
            \`<input class="cost-input" type="text" inputmode="numeric" value="\${(S.costs[row.id]?.val||0).toLocaleString()}"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
              onchange="setCost('\${row.id}',this.value)"><span class="cost-unit">원/월</span>\`
          }
        </span>
      </div>\`;
    }).join('');
  };

  renderGroup('salary_group', 'fc-salary-rows');
  renderGroup('dorm_group', 'fc-dorm-rows');
  renderGroup('other_group', 'fc-other-rows');

  const incEl = document.getElementById('fc-inc-rows');
  if (incEl) {
    incEl.innerHTML = incRows.map(row => {
      const delBtn = ['dep','short','other'].includes(row.id) ? \`<button class="row-del-btn" onclick="deleteIncRow('\${row.id}')" style="margin-left:4px">✕</button>\` : '';
      return \`<div class="cost-row">
        <span style="font-size:12px;color:#94a3b8">\${row.label}\${delBtn}</span>
        <span>
          \${row.id.startsWith('custom_') ?
            \`<input class="cost-input" type="text" inputmode="numeric" value="\${(row.val||0).toLocaleString()}"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
              onchange="updateCustomIncVal('\${row.id}',this.value)"><span class="cost-unit">원/월</span>\` :
            \`<input class="cost-input" type="text" inputmode="numeric" value="\${(S.tuition[row.id]?.val||0).toLocaleString()}"
              oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
              onchange="setTuition('\${row.id}',this.value)"><span class="cost-unit">원/월</span>\`
          }
        </span>
      </div>\`;
    }).join('');

    const depositRow = \`<div class="cost-row">
      <span style="font-size:12px;color:#94a3b8">입학보증금 (인당)</span>
      <span><input class="cost-input" type="text" inputmode="numeric" value="\${(S.tuition.deposit.val||0).toLocaleString()}"
        oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
        onchange="setTuition('deposit',this.value)"><span class="cost-unit">원/명</span></span>
    </div>\`;
    incEl.insertAdjacentHTML('beforeend', depositRow);
  }

  const tuitionEl = document.getElementById('fc-tuition-rows');
  if (tuitionEl) {
    tuitionEl.innerHTML = \`
      <div class="cost-row">
        <span style="font-size:12px;color:#94a3b8">연간수업료 (인당)</span>
        <span><input class="cost-input" type="text" inputmode="numeric" value="\${S.tuition.ann.val.toLocaleString()}"
          oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
          onchange="setTuition('ann',this.value)"><span class="cost-unit">원/년</span></span>
      </div>
      <div class="cost-row">
        <span style="font-size:12px;color:#94a3b8">입기숙사관리비</span>
        <span><input class="cost-input" type="text" inputmode="numeric" value="\${(S.costs.dormfee?.val||0).toLocaleString()}"
          oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
          onchange="setCost('dormfee',this.value)"><span class="cost-unit">원/명/분기</span></span>
      </div>
    \`;
  }

  const offEl = document.getElementById('fc-office-display');
  if (offEl) offEl.textContent = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0).toLocaleString();
}

function addExpRow(group) {
  const label = prompt('항목 이름을 입력하세요:');
  if (!label) return;
  const id = 'custom_' + Date.now();
  S.customExpRows.push({ id, label, group, val: 0 });
  renderFixedCost(); render();
}
function deleteExpRow(id) {
  const idx = S.customExpRows.findIndex(r=>r.id===id);
  if (idx >= 0) { S.customExpRows.splice(idx, 1); renderFixedCost(); render(); }
}
function addIncRow() {
  const label = prompt('항목 이름을 입력하세요:');
  if (!label) return;
  const id = 'custom_' + Date.now();
  S.customIncRows.push({ id, label, val: 0 });
  renderFixedCost(); render();
}
function deleteIncRow(id) {
  const baseIds = ['ann','dep','short','other'];
  if (baseIds.includes(id)) {
    if (!confirm(\`'\${id}' 항목을 삭제하시겠습니까?\`)) return;
    const idx = S.customIncRows.findIndex(r=>r.id===id);
    if (idx >= 0) S.customIncRows.splice(idx, 1);
    else { S.customIncRows.push({ id, label: id, val: 0, deleted: true }); }
    renderFixedCost(); render(); return;
  }
  const idx = S.customIncRows.findIndex(r=>r.id===id);
  if (idx >= 0) { S.customIncRows.splice(idx, 1); renderFixedCost(); render(); }
}
function updateCustomExpVal(id, v) {
  const r = S.customExpRows.find(r=>r.id===id);
  if (r) { r.val = parseComma(v); render(); }
}
function updateCustomIncVal(id, v) {
  const r = S.customIncRows.find(r=>r.id===id);
  if (r) { r.val = parseComma(v); render(); }
}

function renderKeywordMapping() {
  const container = document.querySelector('.card-title + div');
}

function addNewCategory() {}
function deleteCategory(id) {}
function saveKeywords() {}
function getKeywords(id) { return CATEGORIES[id]?.keywords || []; }

function categorize(desc) {
  const d = desc.toLowerCase();
  for (const [id, cat] of Object.entries(CATEGORIES)) {
    if (id === 'misc' || id === 'income') continue;
    if (cat.keywords.some(k => d.includes(k.toLowerCase()))) return id;
  }
  return 'misc';
}

function assignCategory(txIdx, cat) {
  S.transactions[txIdx].cat = cat;
  if (S.transactions[txIdx].out > 0) rebuildActualData();
  renderUncatPanel();
}

function rebuildActualData() {
  const settled = { ...S.settledMonths };
  const hardcoded = {1:true,2:true,3:true,4:true,5:true,6:true,7:true};
  S.transactions.forEach(tx => {
    if (hardcoded[tx.month]) return;
    if (!S.actualData[tx.month]) S.actualData[tx.month] = {};
    const a = S.actualData[tx.month];
    if (tx.inc > 0) { a.income = (a.income||0) + tx.inc; }
    if (tx.out > 0) {
      a[tx.cat] = (a[tx.cat]||0) + tx.out;
      a.total_exp = (a.total_exp||0) + tx.out;
    }
  });
}

function renderUncatPanel() {
  const container = document.getElementById('uncat-panel');
  if (!container) return;
  const uncat = S.transactions.filter(tx => tx.cat === 'misc' && tx.out > 0);
  if (!uncat.length) { container.innerHTML = ''; return; }
  let html = \`<div class="card section-gap"><div class="card-title">❓ 미분류 거래 (\${uncat.length}건)</div>\`;
  html += '<div style="max-height:300px;overflow-y:auto">';
  uncat.forEach((tx, i) => {
    const globalIdx = S.transactions.indexOf(tx);
    html += \`<div class="tx-item">
      <span class="tx-date">\${tx.month}월</span>
      <span class="tx-desc">\${tx.desc}</span>
      <span class="tx-amt cell-expense">-\${tx.out.toLocaleString()}</span>
      <select style="background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;padding:3px 6px;font-size:11px" onchange="assignCategory(\${globalIdx},this.value)">
        <option value="misc">미분류</option>
        \${Object.entries(CATEGORIES).filter(([k])=>k!=='income').map(([k,v])=>\`<option value="\${k}" \${tx.cat===k?'selected':''}>\${v.label}</option>\`).join('')}
      </select>
    </div>\`;
  });
  html += '</div></div>';
  container.innerHTML = html;
}

function dropFile(event) {
  event.preventDefault();
  document.getElementById('drop-zone').classList.remove('drag');
  const file = event.dataTransfer.files[0];
  if (file) loadFileObj(file);
}

function loadFile(event) {
  const file = event.target.files[0];
  if (file) loadFileObj(file);
}

function loadFileObj(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    loadStep1(rows);
  };
  reader.readAsArrayBuffer(file);
}

function loadStep1(rows) {
  const container = document.getElementById('upload-step2');
  if (!container) return;
  container.style.display = 'block';
  container.innerHTML = \`<div class="card" style="margin-bottom:16px">
    <div class="card-title">📋 미리보기 (상위 5행)</div>
    <div style="overflow-x:auto;font-size:11px">
      <table style="border-collapse:collapse">
        \${rows.slice(0, 6).map((row, i) => \`<tr>\${row.map(cell => \`<\${i===0?'th':'td'} style="border:1px solid #2d3148;padding:4px 8px;\${i===0?'background:#252840;color:#94a3b8;':'background:#1a1d2e;color:#e2e8f0;'}">\${cell}\`+(\`</\${i===0?'th':'td'}>\`)).join('')}</tr>\`).join('')}
      </table>
    </div>
    <div style="margin-top:12px;display:flex;gap:8px">
      <button onclick="loadStep2()" style="background:#3b82f6;color:white;border:none;border-radius:6px;padding:8px 20px;font-size:12px;font-weight:700;cursor:pointer">📊 분석하기</button>
      <button onclick="downloadClassified()" style="background:#059669;color:white;border:none;border-radius:6px;padding:8px 16px;font-size:12px;cursor:pointer">⬇️ 분류 결과 다운로드</button>
    </div>
  </div>\`;
  window._uploadRows = rows;
}

function loadStep2() {
  if (!window._uploadRows) return;
  parseTransactions(window._uploadRows);
}

function downloadClassified() {
  if (!S.transactions.length) return;
  const wsData = [['월','일자','적요','출금','입금','분류']];
  S.transactions.forEach(tx => {
    wsData.push([tx.month, tx.desc, tx.detail||'', tx.out||0, tx.inc||0, CATEGORIES[tx.cat]?.label||tx.cat]);
  });
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '분류결과');
  XLSX.writeFile(wb, '거래분류결과.xlsx');
}

function parseTransactions(rows) {
  let headerIdx=-1, colDate=-1, colDesc=-1, colDetail=-1, colOut=-1, colIn=-1, colAmt=-1, colBal=-1, colCat=-1;
  for(let i=0;i<Math.min(10,rows.length);i++){
    const r=rows[i].map(c=>String(c||'').toLowerCase());
    const dIdx=r.findIndex(c=>c.includes('거래일시')||c.includes('날짜')||c.includes('일자')||c.includes('거래일')||c.includes('date'));
    const descIdx=r.findIndex(c=>c.includes('적요'));
    const detailIdx=r.findIndex(c=>c.includes('기재내용'));
    const outIdx=r.findIndex(c=>c.includes('출금')||c.includes('지급')||c.includes('지출')||c.includes('debit'));
    const inIdx=r.findIndex(c=>c.includes('입금')||c.includes('수입')||c.includes('credit'));
    const amtIdx=r.findIndex(c=>c.includes('금액')||c.includes('amount'));
    const balIdx=r.findIndex(c=>c.includes('거래후')&&c.includes('잔액'));
    const catIdx=r.findIndex(c=>c.includes('카테고리')||c.includes('category')||c.includes('분류'));
    if(dIdx>=0){
      headerIdx=i; colDate=dIdx;
      colDesc=descIdx>=0?descIdx:(dIdx+1); colDetail=detailIdx;
      colOut=outIdx; colIn=inIdx; colAmt=amtIdx; colBal=balIdx; colCat=catIdx;
      break;
    }
  }
  if(headerIdx<0){ headerIdx=-1; colDate=0; colDesc=1; colOut=2; colIn=3; colAmt=2; }

  const txList=[];
  for(let i=headerIdx+1;i<rows.length;i++){
    const r=rows[i];
    if(!r||r.length<2)continue;
    const rawDate=r[colDate];
    if(!rawDate)continue;
    let month=null;
    const ds=String(rawDate).replace(/\\./g,'-').trim();
    const dm=ds.match(/(\\d{4})[.\\-\\/](\\d{1,2})/);
    if(dm) month=parseInt(dm[2]);
    else { if(!isNaN(rawDate)){ const d=new Date(Math.round((rawDate-25569)*86400*1000)); month=d.getMonth()+1; } }
    if(!month||month<1||month>12)continue;
    const desc=String(r[colDesc]||'');
    const detail=colDetail>=0?String(r[colDetail]||''):'';
    let out=0,inc=0;
    if(colOut>=0&&colIn>=0){ out=parseNum(r[colOut]); inc=parseNum(r[colIn]); }
    else { const amt=parseNum(r[colAmt>=0?colAmt:2]); if(amt>0)inc=amt; else out=-amt; }
    if(out===0&&inc===0)continue;
    let cat;
    if(colCat>=0){
      const rawCat=String(r[colCat]||'').trim();
      cat=Object.entries(CATEGORIES).find(([,v])=>v.label===rawCat)?.[0]||(rawCat?rawCat:'misc');
    } else { cat=categorize(desc); }
    txList.push({ month, desc, detail, out, inc, cat });
  }

  if(colBal>=0){
    const balByMonth={};
    for(let i=headerIdx+1;i<rows.length;i++){
      const r2=rows[i]; if(!r2||r2.length<2)continue;
      const rawDate2=r2[colDate]; if(!rawDate2)continue;
      let m2=null;
      const ds2=String(rawDate2).replace(/\\./g,'-').trim();
      const dm2=ds2.match(/(\\d{4})[.\\-\\/](\\d{1,2})/);
      if(dm2) m2=parseInt(dm2[2]);
      else if(!isNaN(rawDate2)){ const d2=new Date(Math.round((rawDate2-25569)*86400*1000)); m2=d2.getMonth()+1; }
      if(!m2||m2<1||m2>12)continue;
      const bv=parseFloat(String(r2[colBal]||'').replace(/[,\\s]/g,''));
      if(!isNaN(bv)&&bv>0) balByMonth[m2]=bv;
    }
    Object.assign(S.monthEndBalances, balByMonth);
  }
  S.transactions = txList;
  rebuildActualData(); renderUncatPanel();
  const detMonths=Object.keys(S.monthEndBalances).map(Number).filter(m=>m>0);
  const statusEl=document.getElementById('upload-status');
  if(statusEl){
    if(detMonths.length>0){
      const maxM=Math.max(...detMonths);
      statusEl.style.color='#34d399';
      statusEl.textContent='✅ '+maxM+'월까지 거래 내역 감지됨 ('+detMonths.sort((a,b)=>a-b).join(', ')+'월)';
    } else {
      statusEl.style.color='#f59e0b';
      statusEl.textContent='⚠️ 월말 잔고 콜럼 미감지';
    }
  }
  render();
}

function parseNum(v){
  if(v===null||v===undefined||v==='')return 0;
  const n=parseFloat(String(v).replace(/[,\\s]/g,''));
  return isNaN(n)?0:Math.abs(n);
}

function ch(key,delta){
  if(S.viewYear < THIS_YEAR) return;
  S.students[key].val=Math.max(0,S.students[key].val+delta);
  document.getElementById('inp-'+key).value=S.students[key].val;
  render();
}
function set(key,v){
  if(S.viewYear < THIS_YEAR) return;
  S.students[key].val=Math.max(0,parseInt(v)||0);
  render();
}

function saveYearSnapshot(year) {
  S.yearData[year] = {
    students: Object.fromEntries(Object.entries(S.students).map(([k,v])=>[k,v.val])),
    startBalance: S.startBalance,
    actualData: JSON.parse(JSON.stringify(S.actualData)),
    prevGrad: S.prevGrad,
  };
}

function loadYearSnapshot(year) {
  const d = S.yearData[year];
  if (d) {
    if (d.students) Object.entries(d.students).forEach(([k,v])=>{ if(S.students[k]) S.students[k].val=v; });
    if (d.startBalance != null) S.startBalance = d.startBalance;
    if (d.actualData) S.actualData = d.actualData;
    S.prevGrad = d.prevGrad != null ? d.prevGrad : 0;
  }
}

function changeYear(delta) {
  saveYearSnapshot(S.viewYear);
  const newYear = S.viewYear + delta;
  if (delta > 0) {
    const s = S.students;
    const prevData = S.yearData[newYear] || {};
    S.yearData[newYear] = {
      students: {
        g1_mar: prevData.students ? prevData.students.g1_mar : 0,
        g1_sep: prevData.students ? prevData.students.g1_sep : 0,
        g2_mar: s.g1_mar.val, g2_sep: s.g1_sep.val,
        g3_mar: s.g2_mar.val, g3_sep: s.g2_sep.val,
      },
      startBalance: prevData.startBalance || S.startBalance,
      actualData: prevData.actualData || {},
      prevGrad: s.g3_mar.val,
    };
  }
  S.viewYear = newYear;
  loadYearSnapshot(newYear);
  updateYearUI(); render();
}

function goThisYear() {
  if (S.viewYear === THIS_YEAR) return;
  saveYearSnapshot(S.viewYear);
  S.viewYear = THIS_YEAR;
  loadYearSnapshot(THIS_YEAR);
  updateYearUI(); render();
}

function updateYearUI() {
  const isPast = S.viewYear < THIS_YEAR;
  const yd = document.getElementById('year-display');
  if (yd) yd.textContent = S.viewYear + '년';
  const yl = document.getElementById('cf-year-label');
  if (yl) yl.textContent = \`📅 \${S.viewYear}년 월별 현금흐름\`;
  const btn = document.getElementById('btn-this-year');
  if (btn) { btn.style.display = S.viewYear === THIS_YEAR ? 'none' : 'block'; btn.textContent = \`🏠 \${THIS_YEAR}년(올해)으로\`; }
  ['g1_mar','g1_sep','g2_mar','g2_sep','g3_mar','g3_sep'].forEach(k=>{
    const inp = document.getElementById('inp-'+k);
    if (!inp) return;
    inp.value = S.students[k].val;
    inp.disabled = isPast; inp.style.opacity = isPast ? '0.5' : '1';
  });
  const btns = document.querySelectorAll('.counter button');
  btns.forEach(b=>{ b.disabled=isPast; b.style.opacity=isPast?'0.5':'1'; });
  const badge = document.getElementById('year-badge');
  if (badge) { badge.style.display = isPast ? 'inline' : 'none'; badge.textContent = isPast ? '📌 실적(고정)' : ''; }
  updateGradDisplay();
}

function updateGradDisplay() {
  const inp = document.getElementById('inp-prev-grad');
  if (inp) inp.value = S.prevGrad || 0;
  const el = document.getElementById('grad-refund-display');
  if (el) {
    const n = S.prevGrad || 0;
    el.textContent = n > 0 ? \`\${n}명 → \${(n * S.tuition.deposit.val).toLocaleString()}\` : '0명';
  }
}

function setCost(k,v){S.costs[k].val=parseComma(v); render();}
function setTuition(k,v){S.tuition[k].val=parseComma(v); render();}

function renderRealestate() {
  const tbody = document.getElementById('re-tbody');
  if (!tbody) return;
  const typeColors = {office:'#60a5fa', dorm:'#fbbf24', other:'#94a3b8'};
  const typeLabels = {office:'사무실', dorm:'기숙사', other:'기타'};
  tbody.innerHTML = S.properties.map((p, i) => {
    const ptype = p.type||'office';
    const typeSelect = \`<select style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:\${typeColors[ptype]};padding:4px 6px;font-size:12px;width:72px" onchange="S.properties[\${i}].type=this.value;renderRealestate();render()">\${['office','dorm','other'].map(t=>\`<option value="\${t}"\${ptype===t?' selected':''} >\${typeLabels[t]}</option>\`).join('')}</select>\`;
    return \`<tr style="border-bottom:1px solid #1e2135">
      <td style="padding:5px 8px"><input style="width:120px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;font-size:12px" value="\${p.name}" onchange="S.properties[\${i}].name=this.value;renderRealestate()"></td>
      <td style="padding:5px 8px;text-align:center">\${typeSelect}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.deposit,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].deposit=parseComma(this.value);renderRealestate();render()\`)}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.monthly_rent,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].monthly_rent=parseComma(this.value);renderRealestate();render()\`)}</td>
      <td style="padding:5px 8px;text-align:right">\${numInp(p.maintenance,'width:90px;background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 8px;text-align:right;font-size:12px','0',\`S.properties[\${i}].maintenance=parseComma(this.value);render()\`)}</td>
      <td style="padding:5px 8px;text-align:center"><button onclick="removeProperty(\${i})" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:5px;padding:3px 10px;font-size:11px;cursor:pointer">삭제</button></td>
    </tr>\`;
  }).join('');
  const totDep = S.properties.reduce((s,p)=>s+(parseInt(p.deposit)||0), 0);
  const offRent2 = S.properties.filter(p=>(p.type||'office')==='office').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const domRent2 = S.properties.filter(p=>(p.type||'office')==='dorm').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const othRent2 = S.properties.filter(p=>(p.type||'office')==='other').reduce((s,p)=>s+(parseInt(p.monthly_rent)||0),0);
  const el = document.getElementById('re-total');
  if (el) el.innerHTML = \`보증금 <b style="color:#60a5fa">\${totDep.toLocaleString()}만원</b> &nbsp;│&nbsp; 사무실 <b style="color:#60a5fa">\${offRent2.toLocaleString()}만원</b> │ 기숙사 <b style="color:#fbbf24">\${domRent2.toLocaleString()}만원</b> │ 기타 <b style="color:#94a3b8">\${othRent2.toLocaleString()}만원</b> /월\`;
  const offEl=document.getElementById('fc-office-display');
  if(offEl) offEl.textContent=offRent2.toLocaleString();
}

function addProperty() {
  S.properties.push({name:'', deposit:0, monthly_rent:0, maintenance:0});
  renderRealestate();
}
function removeProperty(i) {
  S.properties.splice(i, 1);
  renderRealestate(); render();
}

function ensureEIA(month) {
  if (!S.extraIncome[month]) S.extraIncome[month] = [];
  return S.extraIncome[month];
}

function editPlanIncome(month) {
  ensureEIA(month);
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center';

  function refreshList() {
    const list = S.extraIncome[month];
    const container = overlay.querySelector('#ei-list');
    container.innerHTML = '';
    if (!list.length) {
      container.innerHTML = '<div style="color:#475569;font-size:12px;padding:8px 0">항목 없음. 아래 버튼으로 추가하세요.</div>';
      return;
    }
    list.forEach((ei, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #252840';
      const amtInp = document.createElement('input');
      amtInp.type = 'number'; amtInp.min = '0'; amtInp.value = ei.amount || 0; amtInp.placeholder = '금액(만원)';
      amtInp.style.cssText = 'width:90px;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px;color:#e2e8f0;font-size:13px';
      amtInp.onchange = () => { S.extraIncome[month][idx].amount = parseInt(amtInp.value) || 0; };
      const lblInp = document.createElement('input');
      lblInp.type = 'text'; lblInp.value = ei.label || ''; lblInp.placeholder = '내역';
      lblInp.style.cssText = 'flex:1;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:6px;color:#e2e8f0;font-size:13px';
      lblInp.onchange = () => { S.extraIncome[month][idx].label = lblInp.value; };
      const delBtn = document.createElement('button');
      delBtn.textContent = '삭제'; delBtn.style.cssText = 'padding:4px 8px;border:none;border-radius:4px;background:#7f1d1d;color:#fca5a5;cursor:pointer;font-size:12px';
      delBtn.onclick = () => { S.extraIncome[month].splice(idx, 1); refreshList(); };
      row.appendChild(amtInp); row.appendChild(lblInp); row.appendChild(delBtn);
      container.appendChild(row);
    });
  }

  overlay.innerHTML = \`<div style="background:#1e2235;border:1px solid #334155;border-radius:12px;padding:24px;min-width:320px;max-width:420px;width:90%">
    <div style="font-size:14px;color:#a78bfa;font-weight:700;margin-bottom:14px">\${month}월 추가수입 목록</div>
    <div id="ei-list" style="max-height:240px;overflow-y:auto;margin-bottom:4px"></div>
    <button id="ei-add" style="margin-top:10px;width:100%;padding:8px;border:1px dashed #334155;border-radius:6px;background:transparent;color:#a78bfa;cursor:pointer;font-size:13px">+ 항목 추가</button>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
      <button id="ei-ok" style="padding:8px 20px;border:none;border-radius:6px;background:#7c3aed;color:#fff;cursor:pointer">확인</button>
    </div>
  </div>\`;
  document.body.appendChild(overlay);
  refreshList();
  overlay.querySelector('#ei-add').onclick = () => { S.extraIncome[month].push({amount:0, label:''}); refreshList(); };
  overlay.querySelector('#ei-ok').onclick = () => { overlay.remove(); saveData(); render(); };
  overlay.addEventListener('keydown', e => { if(e.key==='Escape'){ overlay.remove(); saveData(); render(); } });
}

function editExtraExpense(month, td) {
  const cur = S.extraExpense[month] || {};
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center';
  overlay.innerHTML = \`<div style="background:#1e2235;border:1px solid #334155;border-radius:12px;padding:24px;min-width:280px">
    <div style="font-size:14px;color:#94a3b8;margin-bottom:12px">\${month}월 추가지출 입력</div>
    <div style="margin-bottom:10px">
      <label style="font-size:12px;color:#64748b;display:block;margin-bottom:4px">금액 (만원)</label>
      <input id="ee-amount" type="number" min="0" value="\${cur.amount||0}" style="width:100%;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:8px;color:#e2e8f0;font-size:14px;box-sizing:border-box">
    </div>
    <div style="margin-bottom:16px">
      <label style="font-size:12px;color:#64748b;display:block;margin-bottom:4px">내역</label>
      <input id="ee-label" type="text" value="\${cur.label||''}" placeholder="예: 장비 구입" style="width:100%;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:8px;color:#e2e8f0;font-size:14px;box-sizing:border-box">
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button onclick="this.closest('div[style*=fixed]').remove()" style="padding:8px 16px;border:1px solid #334155;border-radius:6px;background:transparent;color:#94a3b8;cursor:pointer">취소</button>
      <button id="ee-del" style="padding:8px 16px;border:none;border-radius:6px;background:#7f1d1d;color:#fca5a5;cursor:pointer">삭제</button>
      <button id="ee-ok" style="padding:8px 16px;border:none;border-radius:6px;background:#ea580c;color:#fff;cursor:pointer">확인</button>
    </div>
  </div>\`;
  document.body.appendChild(overlay);
  document.getElementById('ee-amount').focus();
  document.getElementById('ee-del').onclick = () => { delete S.extraExpense[month]; overlay.remove(); render(); };
  document.getElementById('ee-ok').onclick = () => {
    const amt = parseInt(document.getElementById('ee-amount').value)||0;
    const lbl = document.getElementById('ee-label').value.trim();
    if (amt > 0) S.extraExpense[month] = {amount:amt, label:lbl};
    else delete S.extraExpense[month];
    overlay.remove(); render();
  };
  overlay.addEventListener('keydown', e => { if(e.key==='Enter') document.getElementById('ee-ok').click(); if(e.key==='Escape') overlay.remove(); });
}

function showTab(id,el){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('tab-'+id).classList.add('active');
  el.classList.add('active');
  if (id === 'fixedcost') renderFixedCost();
}

const SAVE_KEY = 'luca_data_v2';

function saveData() {
  try {
    saveYearSnapshot(S.viewYear);
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      startBalance: S.startBalance,
      students: Object.fromEntries(Object.entries(S.students).map(([k,v])=>[k,v.val])),
      costs: Object.fromEntries(Object.entries(S.costs).map(([k,v])=>[k,v.val])),
      tuition: Object.fromEntries(Object.entries(S.tuition).map(([k,v])=>[k,v.val])),
      actualData: S.actualData,
      customExpRows: S.customExpRows,
      customIncRows: S.customIncRows,
      properties: S.properties,
      viewYear: S.viewYear,
      yearData: S.yearData,
      settledMonths: S.settledMonths,
      events: S.events,
      salesTarget: S.salesTarget,
      customCategoryMap: S.customCategoryMap,
      categoryKeywords: Object.fromEntries(Object.entries(CATEGORIES).map(([k,v])=>[k,v.keywords])),
      transactions: S.transactions,
      extraIncome: S.extraIncome,
      extraExpense: S.extraExpense,
      extraEntries: S.extraEntries,
      prevGrad: S.prevGrad,
      monthEndBalances: S.monthEndBalances,
    }));
  } catch(e) {}
}

function loadData() {
  try {
    let raw = localStorage.getItem(SAVE_KEY);
    let needsMigrate = false;
    if (!raw) {
      raw = localStorage.getItem('luca_data_v1');
      needsMigrate = !!raw;
    }
    const d = raw ? JSON.parse(raw) : null;
    if (!d) return;
    const mig = (v) => (needsMigrate && typeof v === 'number' && v > 0 && v < 100000) ? v * 10000 : v;
    if (d.startBalance != null) S.startBalance = mig(d.startBalance);
    if (d.students) Object.entries(d.students).forEach(([k,v])=>{ if(S.students[k]) S.students[k].val=v; });
    if (d.costs) Object.entries(d.costs).forEach(([k,v])=>{ if(S.costs[k]) S.costs[k].val=mig(v); });
    if (d.tuition) Object.entries(d.tuition).forEach(([k,v])=>{ if(S.tuition[k]) S.tuition[k].val=mig(v); });
    if (d.actualData) {
      const hardcoded = {1:true,2:true,3:true,4:true,5:true,6:true,7:true};
      S.actualData = Object.assign({}, d.actualData, {
        1:{income:113215763,ann:84418550,dep:0,short:0,other:28797213,salary:22828642,tax:3897840,promo:0,teacher:0,office:13511025,dorm:14189500,tuition:12948500,dormfee:8880000,meals:0,event:0,bus:0,card:577700,car:2921200,misc:16273730,refund:0,advance:15622482,total_exp:111650619,bal:237088976},
        2:{income:91198740,ann:0,dep:0,short:18000000,other:73198740,salary:25246433,tax:4654560,promo:0,teacher:0,office:13748537,dorm:8100400,tuition:965880,dormfee:0,meals:0,event:0,bus:1760000,card:83330,car:2455320,misc:70261490,refund:0,advance:148758708,total_exp:276034658,bal:52253058},
        3:{income:158606766,ann:0,dep:0,short:147000000,other:11606766,salary:16510465,tax:3181750,promo:0,teacher:2739810,office:13036053,dorm:12681720,tuition:41170350,dormfee:8360000,meals:7848360,event:0,bus:1760000,card:386100,car:2458520,misc:3341600,refund:85248942,advance:0,total_exp:198723670,bal:12136154},
        4:{income:116688628,ann:0,dep:0,short:100000000,other:16688628,salary:16277285,tax:3227940,promo:0,teacher:2533550,office:12812412,dorm:10097740,tuition:0,dormfee:8360000,meals:2917980,event:0,bus:1760000,card:1387770,car:2455320,misc:5559840,refund:0,advance:10153741,total_exp:77543578,bal:51281204},
        5:{income:51108111,ann:21073349,dep:0,short:30000000,other:34762,salary:16484835,tax:3909270,promo:0,teacher:2264040,office:12647866,dorm:10688590,tuition:41170350,dormfee:0,meals:4024800,event:0,bus:1760000,card:4630980,car:2455320,misc:1437860,refund:0,advance:6500000,total_exp:107973911,bal:-5584596},
        6:{income:96790018,ann:21763896,dep:0,short:63120000,other:11906122,salary:16379805,tax:3281880,promo:0,teacher:2648660,office:14226344,dorm:11624610,tuition:6393408,dormfee:0,meals:0,event:0,bus:1760000,card:71940,car:2455320,misc:2991776,refund:0,advance:0,total_exp:61833743,bal:29371679},
        7:{income:88641826,ann:84362014,dep:0,short:0,other:4279812,salary:16524188,tax:3281220,promo:0,teacher:963890,office:11485232,dorm:11010080,tuition:14992000,dormfee:8360000,meals:2113020,event:0,bus:1760000,card:2284641,car:2895340,misc:4080371,refund:0,advance:3642780,total_exp:83392762,bal:34620743},
        8:{income:80000000,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:13938930,tuition:52000000,dormfee:0,meals:0,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:110127373,bal:4493370},
        9:{income:456000000,ann:456000000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:8360000,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:74996363,bal:385497007},
        10:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:66636363,bal:318860644},
        11:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:52000000,dormfee:8360000,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:126996363,bal:191864281},
        12:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:13938930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:66636363,bal:125227918},
      });
    }
    if (d.customExpRows) {
      const hasNew = d.customExpRows.some(r => r.id === 'promo' || r.id === 'dormfee' || r.id === 'advance');
      if (hasNew) S.customExpRows = d.customExpRows;
    }
    if (d.customIncRows) {
      const hasNew = d.customIncRows.some(r => r.id === 'short' || r.id === 'other');
      if (hasNew) S.customIncRows = d.customIncRows;
    }
    if (d.properties) S.properties = d.properties.map(p=>({
      type:'office', ...p,
      monthly_rent: mig(parseInt(p.monthly_rent)||0),
      deposit: mig(parseInt(p.deposit)||0),
      maintenance: mig(parseInt(p.maintenance)||0)
    }));
    if (d.viewYear) S.viewYear = d.viewYear;
    if (d.yearData) { S.yearData = Object.assign({}, S.yearData, d.yearData); }
    if (d.settledMonths) {
      S.settledMonths = Object.assign({}, d.settledMonths, {1:true,2:true,3:true,4:true,5:true,6:true,7:true});
    }
    if (d.events) S.events = d.events;
    if (d.salesTarget != null) S.salesTarget = d.salesTarget;
    if (d.customCategoryMap) S.customCategoryMap = d.customCategoryMap;
    if (d.categoryKeywords) Object.entries(d.categoryKeywords).forEach(([k,v])=>{ if(CATEGORIES[k]) CATEGORIES[k].keywords=v; });
    if (d.transactions) S.transactions = d.transactions;
    if (d.extraIncome) { S.extraIncome = d.extraIncome; Object.keys(S.extraIncome).forEach(m => ensureEIA(parseInt(m))); }
    if (d.extraExpense) S.extraExpense = d.extraExpense;
    if (d.extraEntries) S.extraEntries = d.extraEntries;
    if (d.prevGrad != null) S.prevGrad = d.prevGrad;
    if (d.monthEndBalances) S.monthEndBalances = d.monthEndBalances;
  } catch(e) {}
}

// postMessage로 사용자명 받기 (로그인 연동)
window.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'setUser') {
    const el = document.getElementById('nav-user');
    if (el) el.textContent = e.data.username ? e.data.username + ' 님' : '';
  }
});

const _origRenderRealestate = renderRealestate;
renderRealestate = function() { _origRenderRealestate(); saveData(); };

loadData();
initEventYearSelect();
renderFixedCost();
renderKeywordMapping();
renderRealestate();
render();
renderEventList();
if (S.transactions.length > 0) { renderUncatPanel(); }
updateYearUI();
updateExCategory();
<\/script>
</body>
</html>`

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'logout') onLogout()
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onLogout])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const doc = iframe.contentDocument || iframe.contentWindow?.document
    if (!doc) return
    doc.open()
    doc.write(financeHtml)
    doc.close()
    // 사용자명 전달
    setTimeout(() => {
      iframe.contentWindow?.postMessage({ type: 'setUser', username: profile.username }, '*')
    }, 500)
  }, [financeHtml, profile.username])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0f1117' }}>
      {isAdmin && (
        <div style={{ display: 'flex', background: '#1a1d2e', borderBottom: '1px solid #2d3148', padding: '0 16px', gap: '2px' }}>
          <button
            onClick={() => setActiveTab('finance')}
            style={{
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'finance' ? '2px solid #60a5fa' : '2px solid transparent',
              color: activeTab === 'finance' ? '#60a5fa' : '#94a3b8',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            📊 재무관리
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            style={{
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'admin' ? '2px solid #a78bfa' : '2px solid transparent',
              color: activeTab === 'admin' ? '#a78bfa' : '#94a3b8',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            ⚙️ 관리자
          </button>
        </div>
      )}
      {activeTab === 'finance' ? (
        <iframe
          ref={iframeRef}
          style={{ flex: 1, border: 'none', width: '100%' }}
          title="루카 법인 재무관리 시스템"
        />
      ) : (
        <AdminTab profile={profile} onLogout={onLogout} />
      )}
    </div>
  )
}
