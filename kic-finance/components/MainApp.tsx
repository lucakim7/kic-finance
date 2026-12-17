'use client'
// build: 20261214-v101-settledchart
import { useEffect, useRef, useState } from 'react'
import { Profile, supabase } from '@/lib/supabase'
import AdminTab from './AdminTab'

interface Props {
  profile: Profile
  onLogout: () => void
}

export default function MainApp({ profile, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<'finance' | 'admin'>('finance')
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const isAdmin = profile.role === 'admin' || profile.role === 'master'
  const canWrite = profile.role !== 'viewer'
  const [ready, setReady] = useState(false)
  const lastPushed = useRef('')
  const lastUpdated = useRef<string | null>(null)
  const conflict = useRef(false)

  // 아티팩트 HTML 그대로 (로그인 연동: nav 우측에 사용자명+로그아웃만 추가)
  const financeHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>루카 법인 재무관리 시스템</title>
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js"><\/script>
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

.main-layout { display: grid; grid-template-columns: 1fr; height: calc(100vh - 50px); overflow: hidden; }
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

.plan-table { width: auto; border-collapse: collapse; font-size: 12px; }
.plan-table th { background: #252840; color: #94a3b8; padding: 8px 11px; text-align: center; font-size: 11px; border-bottom: 1px solid #3d4166; white-space: nowrap; }
.plan-table td { padding: 8px 11px; text-align: right; border-bottom: 1px solid #1e2135; white-space: nowrap; font-size: 12px; }
.plan-table td:first-child { text-align: center; color: #94a3b8; }
.plan-table th,.plan-table td{border-left:1px solid #2d3148}
.plan-table th:first-child,.plan-table td:first-child{border-left:none}
.plan-table th:nth-child(2),.plan-table td:nth-child(2),.plan-table th:nth-child(3),.plan-table td:nth-child(3),.plan-table th:nth-child(4),.plan-table td:nth-child(4){border-left:2px solid #475569}
.dash-main{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.dm-left{display:flex;flex-direction:column;gap:14px;width:340px;flex:none}.dm-chart{width:560px;flex:none}.dm-dep{width:340px;flex:none;display:flex;flex-direction:column;gap:14px}.dm-right{display:flex;flex-direction:column;gap:14px;flex:none}
.dash-split{display:grid;grid-template-columns:max-content minmax(640px,720px);gap:14px;align-items:start;justify-content:start}
.side-col{display:grid;grid-template-columns:repeat(2,minmax(300px,1fr));grid-template-areas:"a b" "a c";gap:14px;align-items:start}
.sa{grid-area:a}.sb{grid-area:b}.sc{grid-area:c}
@media (min-width:1800px){.dash-split{grid-template-columns:max-content minmax(960px,1080px)}.side-col{grid-template-columns:repeat(3,minmax(290px,1fr));grid-template-areas:"a b c"}}
.side-col>.span2{grid-column:1/-1}
@media (max-width:1450px){.dash-split{grid-template-columns:max-content minmax(300px,340px)}.side-col{grid-template-columns:1fr;grid-template-areas:"a" "b" "c"}.side-col>.span2{grid-column:auto}}
.plan-addbox{width:0;min-width:100%;box-sizing:border-box}
@media (max-width:1100px){.dash-split{grid-template-columns:1fr}}
.plan-table tr:hover { background: rgba(255,255,255,.025); }
.plan-table tr.plan-sum td { background: #252840; font-weight: 700; border-top: 2px solid #3d4166; }

/* 행 편집 버튼 */
.row-edit-btn { background: none; border: none; color: #60a5fa; cursor: pointer; font-size: 11px; padding: 0 3px; opacity: 0.6; }
.row-edit-btn:hover { opacity: 1; }
.row-del-btn { background: none; border: none; color: #f87171; cursor: pointer; font-size: 11px; padding: 0 3px; opacity: 0.5; }
.row-del-btn:hover { opacity: 1; }
.btn-add-row { background: none; border: 1px dashed #334155; color: #60a5fa; cursor: pointer; font-size: 10px; padding: 2px 8px; border-radius: 4px; margin-top: 2px; }
.btn-add-row:hover { background: rgba(96,165,250,.08); }

.cat-uncat { background: rgba(251,191,36,.15); color: #fbbf24; }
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
    <span id="sync-status" style="font-size:10px;color:#64748b;margin-right:8px"></span><span id="nav-user" style="font-size:11px;color:#64748b"></span>
    <button onclick="window.parent.postMessage({type:'logout'},'*')" style="padding:5px 12px;background:#1e2135;border:1px solid #3d4166;border-radius:5px;color:#94a3b8;font-size:11px;cursor:pointer">로그아웃</button>
  </div>
</div>


<!-- 대시보드 -->
<div id="tab-dashboard" class="panel active">
  <div class="db-layout">
    <div id="db-networth"></div>
    <div class="dash-main">
      <div class="dm-left">
      <div class="card">
      <div>
        <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-bottom:8px">🆕 신규 입학생 <span style="font-size:10px;font-weight:400;color:#94a3b8">(아래 학년별 인원에 포함된 인원)</span></div>
        <table class="grade-table" style="margin-bottom:14px">
          <thead><tr><th style="width:72px">구분</th><th>1학기(3월)</th><th>2학기(9월)</th></tr></thead>
          <tbody><tr><td class="grade-label">입학생</td>
            <td><div class="counter"><button onclick="ch('new_mar',-1)">−</button><input id="inp-new_mar" type="number" value="0" min="0" onchange="set('new_mar',this.value)"><button onclick="ch('new_mar',1)">+</button></div></td>
            <td><div class="counter"><button onclick="ch('new_sep',-1)">−</button><input id="inp-new_sep" type="number" value="0" min="0" onchange="set('new_sep',this.value)"><button onclick="ch('new_sep',1)">+</button></div></td></tr></tbody>
        </table>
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
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px"><button onclick="saveGrades()" style="background:#10b981;color:white;border:none;border-radius:5px;padding:6px 18px;font-size:12px;cursor:pointer;font-weight:700;white-space:nowrap;flex:none">💾 저장</button><span id="grade-save-status" style="font-size:10px;color:#94a3b8"></span></div>
      </div>
      </div>
      <div class="card">
        <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-bottom:8px">➕ 추가 입력 (수입/지출)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
          <label style="font-size:10px;color:#94a3b8">시작월<select id="ex-month" onchange="syncExEnd()" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;width:100%;margin-top:2px"><option value="1">1월</option><option value="2">2월</option><option value="3">3월</option><option value="4">4월</option><option value="5">5월</option><option value="6">6월</option><option value="7">7월</option><option value="8">8월</option><option value="9">9월</option><option value="10">10월</option><option value="11">11월</option><option value="12">12월</option></select></label>
          <label style="font-size:10px;color:#94a3b8">종료월 (같으면 1회성)<select id="ex-end" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;width:100%;margin-top:2px"><option value="1">1월</option><option value="2">2월</option><option value="3">3월</option><option value="4">4월</option><option value="5">5월</option><option value="6">6월</option><option value="7">7월</option><option value="8">8월</option><option value="9">9월</option><option value="10">10월</option><option value="11">11월</option><option value="12">12월</option></select></label>
          <select id="ex-type" onchange="updateExCategory()" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;grid-column:1/-1"><option value="income">수입</option><option value="expense">지출</option><option value="rent_end">임대 계약 종료</option><option value="rent_start">임대 계약 시작</option></select>
          <select id="ex-category" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;grid-column:1/-1"></select>
          <input id="ex-amount" type="text" inputmode="text" placeholder="금액(원) 마이너스는 - 입력" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;text-align:right;grid-column:1/-1" oninput="var n=this.value.trim().charAt(0)==='-'?'-':'';this.value=n+this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')">
          <div id="ex-rent-box" style="display:none;grid-column:1/-1;gap:5px;grid-template-columns:1fr 1fr">
            <input id="ex-rent-name" placeholder="물건명" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;grid-column:1/-1">
            <input id="ex-deposit" type="text" inputmode="numeric" placeholder="보증금(원)" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;text-align:right" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')">
            <input id="ex-monthly" type="text" inputmode="numeric" placeholder="월세(원)" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;text-align:right" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')">
          </div>
          <input id="ex-label" placeholder="메모(선택)" style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:5px 6px;font-size:11px;grid-column:1/-1">
        </div>
        <button onclick="addExtra()" style="margin-top:6px;width:100%;background:#3b82f6;color:white;border:none;border-radius:5px;padding:7px;font-size:12px;cursor:pointer;font-weight:600">+ 추가</button>
        <div id="extra-list" style="margin-top:8px"></div>
      </div>
      </div>
      <div class="dm-right">
    <div class="card">
      <div class="card-title">📅 연간 계획</div>
      <div style="margin-bottom:10px">
      <div style="display:flex;gap:8px;margin-top:4px">
        <button class="btn-promote" style="background:linear-gradient(135deg,#374151,#4b5563)" onclick="changeYear(-1)">◀ 작년</button>
        <div id="year-display" style="display:flex;align-items:center;justify-content:center;min-width:60px;font-size:14px;font-weight:700;color:#e2e8f0"></div>
        <button class="btn-promote" style="background:linear-gradient(135deg,#3b82f6,#6366f1)" onclick="changeYear(1)">내년 ▶</button>
      </div>
      <button onclick="goThisYear()" id="btn-this-year" style="display:none;margin-top:6px;width:100%;padding:5px;border:1px solid #334155;border-radius:5px;background:transparent;color:#fbbf24;cursor:pointer;font-size:11px">🏠 올해로</button>
    
      </div>
      <div id="db-bep" style="overflow-x:auto"></div>
    </div>
      </div>
      <div class="dm-dep">
      <div class="card"><div class="card-title">💰 보증금 현황</div><div id="db-chart" style="overflow-x:auto"></div></div>
      <div class="card"><div class="card-title">⚠️ 특이사항</div><div id="db-alerts"></div></div>
      </div>
      <div class="dm-chart">
    <div class="card"><div class="card-title">📊 학기별 입학 · 총 학생 인원 (지나간 학기, 3월·9월 기준) <span style="font-size:10px;font-weight:400;color:#64748b">(막대 = 신규 입학, 선 = 총 인원)</span></div><div id="stu-chart"></div></div>
      </div>
    </div>
  </div>
</div>

<!-- 메인 -->
<div id="tab-main" class="panel">
  <div class="main-layout">
    <div class="right-panel">
      <div class="cf-title">
        <button style="background:#334155;border:1px solid #475569;color:#e2e8f0;border-radius:5px;padding:2px 8px;font-size:11px;cursor:pointer;margin:0 6px" onclick="changeYear(-1)">◀</button><span id="cf-year-label">📅 월별 현금흐름</span><button style="background:#334155;border:1px solid #475569;color:#e2e8f0;border-radius:5px;padding:2px 8px;font-size:11px;cursor:pointer;margin:0 6px" onclick="changeYear(1)">▶</button>
        <span id="cf-legend" style="font-size:11px;color:#64748b">│ <span style="color:#60a5fa">🔒</span> 정산완료</span>
        <span id="cf-warning"></span>
      </div>
      <div class="table-wrap">
        <table id="cf-table">
          <thead id="cf-head"></thead>
          <tbody id="cf-body"></tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- 실적 업로드 -->
<div id="tab-upload" class="panel">
  <div class="upload-panel">
    <!-- 단계 안내 -->
    <div style="display:flex;gap:12px;margin-bottom:16px;align-items:flex-start;flex-wrap:wrap">
     <div style="flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:12px">
      <div id="step1-card" style="background:#1a1d2e;border:2px solid #3b82f6;border-radius:10px;padding:16px">
        <div style="font-size:13px;font-weight:700;color:#60a5fa;margin-bottom:6px">① 1단계 — 거래내역 업로드</div>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:12px">은행 거래내역 엑셀을 올리면 분류 열을 추가해 다운로드해 드립니다. 분류를 검토 후 2단계에서 올려주세요.</div>
        <label for="file-input-step1" style="display:inline-block;padding:9px 20px;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer">
          📂 거래내역 파일 선택
        </label>
        <input type="file" id="file-input-step1" accept=".xlsx,.xls,.csv" onchange="loadStep1(this.files[0])" style="display:none">
        <div id="step1-status" style="margin-top:10px;font-size:11px;color:#64748b;padding:6px 8px;background:#0f1117;border-radius:5px">대기 중</div>
        <div id="step1-download" style="display:none;margin-top:10px">
          <button onclick="downloadClassified()" style="padding:8px 20px;background:#10b981;color:#fff;border:none;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer">⬇️ 분류된 엑셀 다운로드</button>
        </div>
      </div>
      <div id="step2-card" style="background:#1a1d2e;border:2px solid #2d3148;border-radius:10px;padding:16px">
        <div style="font-size:13px;font-weight:700;color:#a78bfa;margin-bottom:6px">② 2단계 — 확인된 파일 업로드</div>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:12px">분류 검토 완료된 파일을 올리면 집계에 반영됩니다.</div>
        <label for="file-input-step2" style="display:inline-block;padding:9px 20px;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer">
          📂 확인 파일 업로드
        </label>
        <input type="file" id="file-input-step2" accept=".xlsx,.xls,.csv" onchange="loadStep2(this.files[0])" style="display:none">
        <div id="step2-status" style="margin-top:10px;font-size:11px;color:#64748b;padding:6px 8px;background:#0f1117;border-radius:5px">대기 중</div>
      </div>
    <div class="card" style="margin:0">
      <div class="card-title">📊 월별 실적 집계 (업로드 기준) <span style="font-size:11px;color:#64748b">— 완료를 풀고 다시 업로드한 뒤 확정하면 그 값으로 수정됩니다</span></div>
      <div class="table-wrap">
        <table id="monthly-actual-tbl">
          <thead>
            <tr>
              <th>월</th><th>수입합계</th><th>지출합계</th><th>잔고</th><th>완료</th>
            </tr>
          </thead>
          <tbody id="monthly-actual-body"></tbody>
        </table>
      </div>
    </div>
     </div>
     <div id="step2-compare" style="flex:1.6 1 480px;min-width:0;background:#1a1d2e;border:2px solid #2d3148;border-radius:10px;padding:14px"><div style="color:#64748b;font-size:11px">2단계 파일을 올리면 건별 분류 내역이 여기에 표시됩니다.</div></div>
    </div>
  </div>
</div>

<!-- 비용 현황 -->
<div id="tab-fixedcost" class="panel">
  <div class="cost-panel">
    <div style="position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;margin-bottom:10px;padding:8px 12px;background:#1a1d2e;border:1px solid #2d3148;border-radius:8px"><button id="fc-save-btn" onclick="saveAll()" style="padding:8px 22px;background:#10b981;color:#fff;border:none;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer">💾 저장</button><span id="fc-save-msg" style="font-size:12px;color:#94a3b8">모든 값이 저장되어 있습니다.</span><span style="display:flex;align-items:center;gap:6px;order:-1;margin-right:14px"><button onclick="fcYear(-1)" style="background:#334155;border:1px solid #475569;color:#e2e8f0;border-radius:5px;padding:4px 10px;font-size:12px;cursor:pointer">◀</button><b id="fc-year-label" style="font-size:13px;color:#e2e8f0;min-width:64px;text-align:center"></b><button onclick="fcYear(1)" style="background:#334155;border:1px solid #475569;color:#e2e8f0;border-radius:5px;padding:4px 10px;font-size:12px;cursor:pointer">▶</button></span></div>
    <div style="font-size:11px;color:#64748b;margin-bottom:10px;padding:8px 12px;background:#1a1d2e;border-left:3px solid #60a5fa;border-radius:4px">ℹ／ 이 탭의 수치는 예측용 대략값입니다. 실적 업로드 탭에서 엑셀 데이터를 넣으면 실제 값으로 확정됩니다.</div>
    <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
    <div style="flex:0.8 1 340px;min-width:0;display:flex;flex-direction:column;gap:16px">
    <div class="cost-card" style="margin:0">
      <div class="card-title">💰 고정 비용 입력 <span style="font-size:11px;color:#64748b">(졸업반 반년 수업료는 연간 ÷ 2로 자동 계산 · 신규 입학생 등 인원은 대시보드에서 입력)</span></div>
      <div style="font-size:13px;font-weight:800;margin:18px 0 4px;padding-bottom:4px;border-bottom:1px solid #2d3148;color:#34d399">💵 학비</div>
      <div id="income-controls"></div>
      <div style="font-size:13px;font-weight:800;margin:18px 0 4px;padding-bottom:4px;border-bottom:1px solid #2d3148;color:#f87171">📤 지출</div>
      <div class="cost-row">
        <span style="color:#94a3b8;font-size:12px">직원 급여 <span style="font-size:10px;color:#475569">(직원 급여 내역이 있으면 이번 달 월 환산액)</span></span>
        <div style="display:flex;align-items:center"><div id="fc-salary-wrap"></div><span class="cost-unit">원/월</span></div>
      </div>
      <div class="cost-row">
        <span style="color:#94a3b8;font-size:12px">세금·보험료</span>
        <div style="display:flex;align-items:center"><div id="fc-tax-wrap"></div><span class="cost-unit">원/월</span></div>
      </div>
      <div class="cost-row">
        <span style="color:#94a3b8;font-size:12px">한국어 강사료</span>
        <div style="display:flex;align-items:center"><div id="fc-teacher-wrap"></div><span class="cost-unit">원/월(10개월)</span></div>
      </div>
      <div class="cost-row">
        <span style="color:#94a3b8;font-size:12px">사무실 임대료 <span style="font-size:10px;color:#475569">(부동산 '사무실' 월세+관리비 합계)</span></span>
        <div style="display:flex;align-items:center"><span id="fc-office-display" style="width:140px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block">0</span><span class="cost-unit">원/월</span></div>
      </div>
      <div class="cost-row"><span style="color:#94a3b8;font-size:12px">외부 기숙사비 <span style="font-size:10px;color:#475569">(부동산 '기숙사' 월세+관리비 합계)</span></span><div style="display:flex;align-items:center"><span id="fc-dorm-display" style="width:140px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block">0</span><span class="cost-unit">원/월</span></div></div>
      <div id="exp-controls"></div>
    </div>
    </div>
    <div style="flex:1.9 1 640px;min-width:0;display:flex;flex-direction:column;gap:16px">
    <div class="cost-card" style="margin:0">
      <div class="card-title">🏢 부동산 내역 <span style="font-size:11px;color:#64748b">(월세+관리비 합계가 현금흐름 등에 반영됩니다)</span></div>
      <table style="width:auto;table-layout:fixed;border-collapse:collapse;font-size:12px;margin-bottom:12px">
        <thead><tr><th id="reh-no" style="width:44px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;border-bottom:1px solid #3d4166;cursor:pointer;user-select:none;text-align:center" onclick="sortProps('no')">연번</th><th style="width:72px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">유형</th><th id="reh-start" style="width:190px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;border-bottom:1px solid #3d4166;cursor:pointer;user-select:none;text-align:center" onclick="sortProps('start')">계약 기간</th><th style="width:148px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">물건명</th><th id="reh-deposit" style="width:100px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;border-bottom:1px solid #3d4166;cursor:pointer;user-select:none;text-align:center" onclick="sortProps('deposit')">보증금 (원)</th><th id="reh-monthly_rent" style="width:104px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;border-bottom:1px solid #3d4166;cursor:pointer;user-select:none;text-align:center" onclick="sortProps('monthly_rent')">월세 (원/월)</th><th id="reh-maintenance" style="width:96px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px;border-bottom:1px solid #3d4166;cursor:pointer;user-select:none;text-align:center" onclick="sortProps('maintenance')">관리비 (원/월)</th><th style="width:170px;background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">메모</th><th style="width:50px;white-space:normal;background:#252840;color:#94a3b8;padding:7px 3px 7px 14px;text-align:center;border-bottom:1px solid #3d4166">삭제</th></tr></thead>
        <tbody id="re-tbody"></tbody>
      </table>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
        <div><button onclick="addProperty()" style="padding:7px 16px;background:#3b82f6;color:white;border:none;border-radius:6px;font-size:12px;cursor:pointer">+ 부동산 추가</button></div>
        <div id="re-total" style="font-size:12px;color:#94a3b8"></div>
      </div>
    </div>
    <div class="cost-card" style="margin:0">
      <div class="card-title">👥 직원 급여 내역 <span style="font-size:11px;color:#64748b">(연봉 입력 · 월 환산액(÷12)이 위 '직원 급여'에 자동 반영됩니다)</span></div>
      <table style="width:auto;border-collapse:collapse;font-size:12px;margin-bottom:12px">
        <thead><tr><th style="background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">이름</th><th style="background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">직책/구분</th><th style="background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">업무 기간 (시작~종료)</th><th style="background:#252840;color:#94a3b8;padding:7px 3px;text-align:center;border-bottom:1px solid #3d4166">연봉 (원)</th><th style="background:#252840;color:#94a3b8;padding:7px 3px 7px 14px;text-align:center;border-bottom:1px solid #3d4166">삭제</th></tr></thead>
        <tbody id="staff-tbody"></tbody>
      </table>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:10px;flex-wrap:wrap">
        <div><button onclick="addStaff()" style="padding:7px 16px;background:#3b82f6;color:white;border:none;border-radius:6px;font-size:12px;cursor:pointer">+ 직원 추가</button></div>
        <div style="display:flex;align-items:center;gap:10px"><span id="staff-total" style="font-size:12px;color:#94a3b8"></span></div>
      </div>
    </div>
    </div>
    </div>
  </div>
</div>

<!-- 분석 -->
<div id="tab-analysis" class="panel">
  <div class="analysis-panel">
    <div class="grid-2">
      <div class="card"><div class="card-title">🎯 인원별 시나리오</div><div id="scenario-tbl"></div></div>
      <div class="card"><div class="card-title">📐 1인당 수익 구조</div><div id="per-student"></div></div>
    </div>
    <div class="card"><div class="card-title">📋 계산 가정</div><div id="assumptions" style="font-size:12px;line-height:2.2;color:#94a3b8"></div></div>
  </div>
</div>

<script>
const THIS_YEAR = new Date().getFullYear();


// 지출 행 정의 (커스터마이즈 가능)
function getExpRowDefs() {
  if (!S.customExpRows) {
    S.customExpRows = [
      {id:'salary',  label:'급여'},
      {id:'tax',     label:'세금 및 보험료'},
      {id:'teacher', label:'한국어 강사료'},
      {id:'office',  label:'사무실 임대료'},
      {id:'dorm',    label:'외부기숙사 임대료'},
      {id:'tuition', label:'학비(수업료,운영지원비)'},
      {id:'dormfee', label:'기숙사비'},
      {id:'meals',   label:'급식비'},
      {id:'bus',     label:'통학 버스비'},
      {id:'card',    label:'법인카드'},
      {id:'car',     label:'법인차량'},
      {id:'promo',   label:'홍보 및 행사비'},
      {id:'misc',    label:'기타 지출'},
      {id:'refund',  label:'학생 보증금 출금'},
    ];
  }
  (function(d) {
    for (let i = d.length - 1; i >= 0; i--) if (d[i].id === 'event' || d[i].id === 'advance') d.splice(i, 1);
    const p = d.find(x => x.id === 'promo');
    if (p && p.label !== '홍보 및 행사비') {
      p.label = '홍보 및 행사비';
      d.splice(d.indexOf(p), 1);
      const ci = d.findIndex(x => x.id === 'car');
      d.splice(ci >= 0 ? ci + 1 : d.length, 0, p);
    }
  })(S.customExpRows);
  return S.customExpRows;
}

// 수입 행 정의 (커스터마이즈 가능)
function getIncRowDefs() {
  if (!S.customIncRows) {
    S.customIncRows = [
      {id:'ann',   label:'학비'},
      {id:'dep',   label:'학생 보증금 입금'},
      {id:'short', label:'가수금 입금'},
      {id:'other', label:'기타 수입'},
    ];
  }
  S.customIncRows.forEach(x => { if (x.id === 'short' && x.label === '가수금') x.label = '가수금 입금'; });
  return S.customIncRows;
}


// 확정된 1~12월 기본 실적(초기값). 호출할 때마다 새 객체를 돌려줌
function bakedActual() { return {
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
}; }
const propAmt = p => (parseInt(p.monthly_rent)||0) + (parseInt(p.maintenance)||0); // 월세+관리비 합계
const ymOf = v => { const m=/^(\\d{4})-(\\d{2})/.exec(v||''); return m && +m[2]>=1 && +m[2]<=12 ? (+m[1])*12+(+m[2]) : null; };
const activeYM = (o, y, m) => { const a=ymOf(o.start), b=ymOf(o.end), c=y*12+m; return (a==null||c>=a) && (b==null||c<=b); };
const propSum = (list, type, y, m) => list.filter(p => (!type || (p.type||'office') === type) && (y==null || activeYM(p,y,m))).reduce((s,p)=>s+propAmt(p),0);
const staffMonthly = (y, m) => S.staff.filter(x => activeYM(x,y,m)).reduce((a,x)=>a+(parseInt(x.pay)||0),0)/12;
const salaryAt = (y, m) => S.staff.length ? Math.round(staffMonthly(y,m)) : S.costs.salary.val;
const evList = () => S.events.concat(S.properties.flatMap(p => { const o=[]; const a=ymOf(p.start), b=ymOf(p.end), d=parseInt(p.deposit)||0; if(!d) return o;
  if(a!=null) o.push({year:Math.floor((a-1)/12), month:(a-1)%12+1, type:'rent_start', v:1, description:'', effects:{name:p.name||'물건', deposit:d, monthly:0}});
  if(b!=null) o.push({year:Math.floor((b-1)/12), month:(b-1)%12+1, type:'rent_end', v:1, description:'', effects:{name:p.name||'물건', deposit:d, monthly:0}}); return o; }));
const S = {
  startBalance: 235523832,
  viewYear: THIS_YEAR,
  yearData: {},
  extraEntries: [],
  students: {
    g1_mar:{val:4}, g1_sep:{val:0},
    g2_mar:{val:4}, g2_sep:{val:1},
    g3_mar:{val:4}, g3_sep:{val:2},
    new_mar:{val:0}, new_sep:{val:0},
  },
  costs: {
    salary: {label:'직원 급여',    val:22000000},
    dorm:   {label:'기숙사비',     val:7200000},
    bus:    {label:'통학버스비',   val:1760000},
    car:    {label:'법인차량비',   val:2500000},
    tax:    {label:'세금·보험료',  val:3500000},
    teacher:{label:'한국어 강사료',val:2700000},
    office: {label:'사무실 임대료',val:13000000},
    meals:  {label:'급식비',       val:3900000},
    dormfee:{label:'기숙사비(학생)',val:0},
    mealsm: {label:'급식비(월)',   val:0},
    card:   {label:'법인카드',     val:0},
    promo:  {label:'홍보 및 행사비',val:0},
    misc:   {label:'기타 지출',    val:3500000},
  },
  tuition: {
    regular:    {label:'정기 학비(분기당)',val:3100000,  unit:'원/명'},
    new_half:   {label:'신입 반년치 학비', val:6100000,  unit:'원/명'},
    annual_fee: {label:'연간비(1인당)',    val:40000000, unit:'원/명'},
    half_fee:   {label:'졸업반 반년비',   val:20000000, unit:'원/명'},
    deposit:    {label:'보증금(1인당)',    val:10000000, unit:'원/명'},
  },
  actualData: bakedActual(),
  yearData: {
    2027:{
      1:{income:160000000,ann:120000000,dep:40000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:13938930,tuition:65100000,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:121467373,bal:163760545},
      2:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:35738930,tuition:0,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:78167373,bal:85593172},
      3:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:15738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:90000000,advance:4000000,total_exp:158436363,bal:-72843191},
      4:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:15738930,tuition:40300000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:108736363,bal:-181579554},
      5:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:15738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:68436363,bal:-250015917},
      6:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:15738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:68436363,bal:-318452280},
      7:{income:97500000,ann:97500000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:15738930,tuition:52700000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:121136363,bal:-342088643},
      8:{income:320000000,ann:240000000,dep:80000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:59338930,tuition:64000000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:176036363,bal:-198125006},
      9:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:19338930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:72036363,bal:-270161369},
      10:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:19338930,tuition:52700000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:124736363,bal:-394897732},
      11:{income:266000000,ann:266000000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:19338930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:72036363,bal:-200934095},
      12:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:19338930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:72036363,bal:-272970458},
    },
    2028:{
      1:{income:800000000,ann:600000000,dep:200000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:19338930,tuition:176700000,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:238467373,bal:288562169},
      2:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:84738930,tuition:0,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:127167373,bal:161394796},
      3:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:24738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:80000000,advance:4000000,total_exp:157436363,bal:3958433},
      4:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:24738930,tuition:52700000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:130136363,bal:-126177930},
      5:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:24738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:77436363,bal:-203614293},
      6:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:24738930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:77436363,bal:-281050656},
      7:{income:292500000,ann:292500000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:24738930,tuition:114700000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:192136363,bal:-180687019},
      8:{income:480000000,ann:360000000,dep:120000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:90138930,tuition:96000000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:238836363,bal:60476618},
      9:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:30138930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:82836363,bal:-22359745},
      10:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:30138930,tuition:114700000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:197536363,bal:-219896108},
      11:{income:893000000,ann:893000000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:30138930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:82836363,bal:590267529},
      12:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:30138930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:82836363,bal:507431166},
    },
    2029:{
      1:{income:1200000000,ann:900000000,dep:300000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:30138930,tuition:311550000,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:384117373,bal:1323313793},
      2:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:0,office:12928443,dorm:147313930,tuition:0,dormfee:0,meals:0,event:0,bus:0,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:189742373,bal:1133571420},
      3:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:39813930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:85000000,advance:4000000,total_exp:177511363,bal:956060057},
      4:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:39813930,tuition:125550000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:218061363,bal:737998694},
      5:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:39813930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:92511363,bal:645487331},
      6:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:39813930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:92511363,bal:552975968},
      7:{income:497250000,ann:497250000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:39813930,tuition:218550000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:311061363,bal:739164605},
      8:{income:600000000,ann:450000000,dep:150000000,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:121563930,tuition:120000000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:294261363,bal:1044903242},
      9:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:46563930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:99261363,bal:945641879},
      10:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:46563930,tuition:218550000,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:317811363,bal:627830516},
      11:{income:1586500000,ann:1586500000,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:46563930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:99261363,bal:2115069153},
      12:{income:0,ann:0,dep:0,short:0,other:0,salary:15000000,tax:4000000,promo:0,teacher:4608990,office:12928443,dorm:46563930,tuition:0,dormfee:0,meals:3900000,event:0,bus:1760000,card:0,car:3000000,misc:3500000,refund:0,advance:4000000,total_exp:99261363,bal:2015807790},
    },
  },
  settledMonths: {1:true,2:true,3:true,4:true,5:true,6:true,7:true},
  events: [],
  transactions: [],
  monthEndBalances: {},
  staff: [],
  costItems: [],
  nwBal2026: null,
  yearNet: {},
  properties: [
    {name:'사무실', type:'office', deposit:0, monthly_rent:13000000, maintenance:0},
  ],
  salesTarget: 0,
  customCategoryMap: {},
  extraIncome: {},
  extraExpense: {},
  customExpRows: null,
  customIncRows: null,
  extraEntries: [],
  prevGrad: 0,
};

// 업로드 분류 = 현금흐름표 항목(getIncRowDefs/getExpRowDefs)을 그대로 따름. 현금흐름 항목을 바꾸면 여기도 자동 반영.
const CAT_ROW = { transport:'bus', tuitionin:'ann', deposit:'dep', income:'other', advance:'short' }; // 업로드 id → 현금흐름 행 id
const CAT_KW = { salary:'급여,월급,인건비,salary,wages', tax:'세금,보험,사회보험,국민연금,국민건강,건강보험,고용보험,고용,산재,연금,근로복지,4대보험', teacher:'강사,강의,lecture,tutor', office:'임대,월세,rent,사무실,려산에이엠', dorm:'외부기숙사,기숙사 임대,기숙사임대,마곡대방,디엠시티,아토즈,차진선,도시가스', tuition:'학교,학비,등록금,tuition,납부', dormfee:'기숙,dormitory,숙소', meals:'급식,조식,중식,석식,식사,식비,meal,식당,구내', transport:'버스,교통,transport', card:'법인카드,현대카드', car:'차량,주유,톨게이트,하이패스', promo:'홍보,행사,출장,문화체험', deposit:'보증금', tuitionin:'연간비,학부모,수납', income:'입금,fee' };
const CAT_PRIORITY = ['deposit','refund','dorm','dormfee','car','card','promo','meals'];
const CATEGORIES = {};
function syncCategories() {
  const toCat = {}; Object.keys(CAT_ROW).forEach(k => toCat[CAT_ROW[k]] = k);
  const old = Object.assign({}, CATEGORIES), next = {};
  const add = (d, dir) => { const id = toCat[d.id] || d.id; next[id] = { label: id === 'advance' ? d.label.replace(/\\s*입금$/, '') : d.label, dir: id === 'advance' ? 'both' : dir, keywords: old[id] && old[id].keywords !== undefined ? old[id].keywords : (CAT_KW[id] || '') }; };
  getIncRowDefs().forEach(d => add(d, 'in'));
  getExpRowDefs().forEach(d => add(d, 'out'));
  Object.keys(CATEGORIES).forEach(k => delete CATEGORIES[k]);
  Object.assign(CATEGORIES, next);
}
syncCategories();
function catRule(k) { const v = CATEGORIES[k]; if (!v) return ''; return k === 'advance' ? '출금액 → 가수금 지출, 입금액 → 가수금 입금 (대표자 지급은 날짜별로 학습한 분류를 따름)' : (v.dir === 'in' ? '입금액 → ' : '출금액 → ') + v.label; }
const isInCat = k => !!(CATEGORIES[k] && CATEGORIES[k].dir === 'in');

function initEventYearSelect() {}

function removeEvent(idx) {
  S.events.splice(idx, 1);
  renderEventList(); render();
}

function renderEventList() { renderExtraList(); }

const isSettledYM = (y, m) => y === 2026 && !!S.settledMonths[m];
function getEventEffects(year, month) {
  if (isSettledYM(year, month)) return { incomeBonus: 0, expenseBonus: 0, rentDelta: 0 };
  const evs = evList().filter(ev => ev.year === year && ev.month === month);
  let incomeBonus = 0, expenseBonus = 0, rentDelta = 0;
  evs.forEach(ev => {
    if (ev.type === 'income') incomeBonus += ev.effects.amount || 0;
    if (ev.type === 'expense') expenseBonus += ev.effects.amount || 0;
    if (ev.type === 'rent_end') { incomeBonus += ev.effects.deposit || 0; rentDelta -= ev.effects.monthly || 0; }
    if (ev.type === 'rent_start') { expenseBonus += ev.effects.deposit || 0; rentDelta += ev.effects.monthly || 0; }
  });
  return { incomeBonus, expenseBonus, rentDelta };
}

function getRentAdjustment(year, upToMonth) {
  let delta = 0;
  evList().forEach(ev => {
    if (ev.year !== year || ev.month > upToMonth || isSettledYM(year, ev.month)) return;
    if (ev.type === 'rent_end') delta -= ev.effects.monthly || 0;
    if (ev.type === 'rent_start') delta += ev.effects.monthly || 0;
  });
  return delta;
}

function calc() {
  const s = S.students, c = S.costs, t = S.tuition;
  const g1m=s.g1_mar.val, g1s=s.g1_sep.val, g2m=s.g2_mar.val, g2s=s.g2_sep.val;
  const g3m=s.g3_mar.val, g3s=s.g3_sep.val;
  const grad=g3m+g3s;

  function getIncome(m) {
    let dep=0, ann=0;
    if (m===1) { dep+=t.deposit.val*s.new_mar.val; ann+=t.annual_fee.val*s.new_mar.val; }
    if (m===6) { ann+=t.annual_fee.val*g2s; ann+=Math.round(t.annual_fee.val/2)*g3s; }
    if (m===7) { dep+=t.deposit.val*s.new_sep.val; ann+=t.annual_fee.val*s.new_sep.val; }
    if (m===10){ ann+=t.annual_fee.val*(g3m+g2m+g1m); }
    return {dep, ann, total: dep+ann};
  }
  // 🔒 잠금(사용자 확정): 1학기 납입 인원 = 전체 − 1학기 신규 − 2학기 신규 / 2학기 납입 인원 = 전체 − 2학기 신규. 사용자 컨펌 없이 변경 금지.
  function getTuition(m) {
    const N1=s.new_mar.val, N2=s.new_sep.val, all=g1m+g1s+g2m+g2s+g3m+g3s;
    let v=0;
    if (m===1)  v+=t.new_half.val*N1;
    else if (m===3||m===5) v+=t.regular.val*Math.max(0,all-N1-N2);
    else if (m===7) v+=t.new_half.val*N2;
    else if (m===8||m===11) v+=t.regular.val*Math.max(0,all-N2);
    return v;
  }
  function getFixedCost(m) {
    const hasT=(m>=3&&m<=7)||(m>=9&&m<=12);
    const totalRent = propSum(S.properties,null,S.viewYear,m);
    const rentAdj = getRentAdjustment(S.viewYear, m);
    return salaryAt(S.viewYear,m)+c.bus.val+c.car.val+c.tax.val+(totalRent+rentAdj)+c.misc.val+(hasT?c.teacher.val:0);
  }

  const detectedMonths = Object.keys(S.monthEndBalances||{}).map(Number).filter(m=>m>0);
  const settledMonths2 = Object.keys(S.settledMonths||{}).filter(k=>S.settledMonths[k]).map(Number).filter(m=>m>0);
  const actualMonth = settledMonths2.length>0 ? Math.max(...settledMonths2) : (detectedMonths.length>0 ? Math.max(...detectedMonths) : 0);
  const dataSource = S.viewYear === 2026 ? S.actualData : ((S.yearData && S.yearData[S.viewYear]) || {});
  const rows=[];
  let bal=S.startBalance, totalInc=0, totalExp=0;

  for (let m=1; m<=12; m++) {
    const hasData = dataSource[m] !== undefined;
    const isActual = S.viewYear === 2026 && m <= actualMonth && hasData;
    const isSettled = S.viewYear === 2026 && !!S.settledMonths[m];
    // 확정(실적) 월만 actualData 사용. 그 이후는 비용 현황의 설정값으로 예측 재계산
    const ad = isActual ? dataSource[m] : null;
    const inc = getIncome(m);
    const tuition = getTuition(m);
    const refund = m===3 ? t.deposit.val*(S.prevGrad||grad) : 0;
    const fixed = getFixedCost(m);
    const hasTeacher = (m>=3&&m<=7)||(m>=9&&m<=12);
    const evEff = getEventEffects(S.viewYear, m);

    let rowInc, rowDep, rowAnn, rowSalary, rowDorm, rowTransport, rowTax, rowTeacher, rowOffice, rowMeals, rowTuition, rowRefund, rowTotalExp;
    let rowShort=0, rowOther=0, rowEventInc=0, rowEventExp=0;
    const rowExtraItems = {}; let extraEntInc = 0, extraEntExp = 0;

    if (ad) {
      rowInc=ad.income; rowDep=ad.dep||0; rowAnn=ad.ann||0;
      rowShort=ad.short||0; rowOther=ad.other||0;
      rowSalary=ad.salary||0; rowDorm=ad.dorm||0;
      rowTax=ad.tax||0; rowTeacher=ad.teacher||0; rowOffice=ad.office||0;
      rowMeals=ad.meals||0; rowTuition=ad.tuition||0; rowRefund=ad.refund||0;
      rowTotalExp=ad.total_exp||0;
    } else {
      rowEventInc = evEff.incomeBonus;
      rowEventExp = evEff.expenseBonus;
      const extraInc = ensureEIA(m).reduce((s,x)=>s+(x.amount||0),0);
      rowInc=inc.total + rowEventInc + extraInc; rowDep=inc.dep; rowAnn=inc.ann;
      const rentAdj = getRentAdjustment(S.viewYear, m);
      const officeRentCalc = propSum(S.properties,'office',S.viewYear,m);
      const dormRentCalc = propSum(S.properties,'dorm',S.viewYear,m);
      rowSalary=salaryAt(S.viewYear,m); rowDorm=dormRentCalc;
      rowTax=c.tax.val; rowTeacher=hasTeacher?c.teacher.val:0;
      rowOffice=officeRentCalc+rentAdj; rowMeals=0;
      rowTuition=tuition; rowRefund=refund;
      rowTotalExp=fixed+tuition+refund+rowEventExp;
    }

    const rowExtraInc = !ad ? ensureEIA(m).reduce((s,x)=>s+(x.amount||0),0) : 0;
    const rowExtraExp = (!ad && S.extraExpense[m]) ? (S.extraExpense[m].amount || 0) : 0;
    if (!ad) {
      S.extraEntries.filter(e => exApplies(e, S.viewYear, m)).forEach(e => {
        const id = exCatId(e), a = e.amount || 0;
        rowExtraItems[id] = (rowExtraItems[id] || 0) + a;
        if (e.type === 'income') { rowInc += a; extraEntInc += a; } else { rowTotalExp += a; extraEntExp += a; }
      });
    }
    if (!ad) [['dormfee','dormfee'],['meals','mealsm'],['card','card'],['promo','promo']].forEach(([id,k]) => {
      const a = c[k].val || 0; if (!a) return;
      rowExtraItems[id] = (rowExtraItems[id] || 0) + a; rowTotalExp += a; extraEntExp += a;
    });
    const rowNet=rowInc-rowTotalExp;
    if (ad && ad.bal !== undefined) {
      bal = ad.bal;  // 엑셀 법인계좌 잔고 직접 사용
    } else {
      bal += rowNet;
    }
    totalInc += rowInc;
    totalExp += rowTotalExp;

    const alerts = [];
    if (ad) {
      const predInc=inc.total, predExp=fixed+tuition+refund;
      const incDiff=rowInc-predInc, expDiff=rowTotalExp-predExp;
      if (Math.abs(incDiff)>100) alerts.push({type:incDiff>0?'ok':'warn',msg:\`수입 \${incDiff>0?'+':''}\${Math.round(incDiff/10)/10}백만\`});
      if (Math.abs(expDiff)>100) alerts.push({type:expDiff>0?'warn':'ok',msg:\`지출 \${expDiff>0?'+':''}\${Math.round(expDiff/10)/10}백만\`});
    }

    const monthEvents = evList().filter(ev => ev.year === S.viewYear && ev.month === m && !isSettledYM(ev.year, m));

    const rowObj = ({ m, isActual:!!ad, isSettled, bal, net:rowNet,
      dep:rowDep, ann:rowAnn, short:rowShort, other:rowOther, totalInc:rowInc,
      salary:rowSalary, dorm:rowDorm,
      promo: ad?(ad.promo||0)+(ad.event||0):0, dormfee: ad?ad.dormfee||0:0,
      event: ad?ad.event||0:0, bus: ad?ad.bus||0:(c.bus?c.bus.val:0),
      card: ad?ad.card||0:0, car: ad?ad.car||0:(c.car?c.car.val:0),
      misc: ad?ad.misc||0:(c.misc?c.misc.val:0),
      advance: ad?ad.advance||0:0,
      tax:rowTax, teacher:rowTeacher, office:rowOffice, meals:rowMeals,
      tuition:rowTuition, refund:rowRefund, totalExp:rowTotalExp,
      alerts, monthEvents, eventInc:rowEventInc, eventExp:rowEventExp,
      extraInc: rowExtraInc, extraExp: rowExtraExp, extraEntInc, extraEntExp
    });
    getExpRowDefs().concat(getIncRowDefs()).forEach(d => { if (rowObj[d.id] === undefined) rowObj[d.id] = ad ? (ad[d.id] || 0) : 0; });
    rows.push(rowObj);
    Object.entries(rowExtraItems).forEach(([k, v]) => { rows[rows.length-1][k] = (rows[rows.length-1][k] || 0) + v; });
  }
  (S.yearEnd=S.yearEnd||{})[S.viewYear]=rows[11].bal;
  if (S.viewYear===2026) S.nwBal2026=rows[11].bal;
  const sm = (f) => rows.reduce((a,x)=>a+(f(x)||0),0);
  const bizInc = totalInc - sm(x=>x.short) - sm(x=>x.dep) - sm(x=>x.eventInc);
  const bizExp = totalExp - sm(x=>x.refund) - sm(x=>x.eventExp);
  S.yearNet[S.viewYear]=bizInc-bizExp;
  return { rows, totalInc, totalExp, bizInc, bizExp, annualNet:bizInc-bizExp, finalBal:rows[11].bal };
}

function totalActive() {
  const s=S.students;
  return s.g1_mar.val+s.g1_sep.val+s.g2_mar.val+s.g2_sep.val+s.g3_mar.val+s.g3_sep.val;
}
function bepInfo() {
  const c=S.costs, t=S.tuition;
  const rentTotal=propSum(S.properties);
  const fixedAnnual=(c.salary.val+c.bus.val+c.car.val+c.tax.val+rentTotal+c.misc.val)*12+c.teacher.val*10;
  const perStudent=t.annual_fee.val-t.regular.val*4;
  return { fixedAnnual, perStudent, bep: Math.ceil(fixedAnnual/perStudent) };
}

const MN=['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
function fmt(n){if(n==null||isNaN(n))return '-';return n===0?'-':n.toLocaleString();}
function fmtS(n){return (n>=0?'+':'')+n.toLocaleString();}
function fmtA(n){return Math.abs(n)>=100000000?(n/100000000).toFixed(1)+'억':n.toLocaleString();}

function numInp(val, style, placeholder, onchangeCode) {
  const disp = val ? val.toLocaleString() : '';
  return \`<input type="text" inputmode="numeric" style="\${style}" placeholder="\${placeholder}" value="\${disp}"
    oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,',')"
    onchange="\${onchangeCode}">\`;
}
function parseComma(v){return parseInt((v+'').replace(/,/g,''))||0;}

function render() {
  const r = calc();
  if (!r) return;
  renderMain(r);
  renderDashboard(r);
  renderAnalysis(r);
  renderMonthlyActual();
  renderExtraList();
  saveData();
}

function renderMain(r) {
  const yl = document.getElementById('cf-year-label');
  if (yl) yl.textContent = \`📅 \${S.viewYear}년 월별 현금흐름\`;
  const yd = document.getElementById('year-display');
  if (yd) yd.textContent = S.viewYear + '년';
  const { bep } = bepInfo();
  const cur = totalActive();
  const negMonths = r.rows.filter(x=>x.bal<0);
  const actualCount = r.rows.filter(x=>x.isActual).length;

  const elTotal = document.getElementById('stat-total'); if(elTotal) elTotal.textContent = cur+'명';
  const elBep = document.getElementById('stat-bep'); if(elBep) elBep.textContent = bep+'명';
  const ne = document.getElementById('stat-net');
  if(ne){ ne.textContent = fmtA(r.annualNet)+'원'; ne.className = 'value '+(r.annualNet>=0?'green':'red'); }
  const elAM = document.getElementById('stat-actual-months');
  if(elAM){ elAM.textContent = actualCount>0 ? actualCount+'개월 ✅' : '없음'; elAM.className = 'value '+(actualCount>0?'green':'gray'); }

  const warn = document.getElementById('cf-warning');
  if (warn) {
    if (negMonths.length>0) {
      warn.innerHTML = \`<span style="font-size:11px;color:#f87171;background:rgba(248,113,113,.12);padding:2px 8px;border-radius:4px">⚠️ \${negMonths.map(x=>MN[x.m-1]).join(', ')} 잔고부족</span>\`;
    } else {
      warn.innerHTML = \`<span style="font-size:11px;color:#34d399">✅ 연간 플러스</span>\`;
    }
  }

  const R = r.rows;
  function thd(txt) { return \`<th>\${txt}</th>\`; }
  function td(txt, cls='', raw=false) {
    return \`<td\${cls?\` class="\${cls}"\`:''}>\${raw ? txt : txt}</td>\`;
  }

  const headRow = \`<tr>\${thd('내역')}\${R.map((_,i)=>{
    const danger=R[i].bal<0, settled=R[i].isSettled;
    const tag = settled ? '<span class="settled-icon">🔒</span>' : '';
    return \`<th\${danger?' style="color:#f87171"':''}>\${MN[i]}\${tag}</th>\`;
  }).join('')}\${thd('합계')}</tr>\`;
  const elHead = document.getElementById('cf-head'); if(elHead) elHead.innerHTML = headRow;

  let bodyHtml = '';

  // ── 수입 ──
  bodyHtml += \`<tr class="cf-section-row"><td colspan="\${R.length+2}">▸ 수입</td></tr>\`;

  const incDefs = getIncRowDefs();
  incDefs.forEach((def, ri) => {
    const vals = R.map(row => {
      const v = row[def.id] || 0;
      return \`<td class="\${v>0?'cell-income':''}">\${v>0?fmt(v):'-'}</td>\`;
    }).join('');
    const sumV = R.reduce((s,row)=>s+(row[def.id]||0),0);
    bodyHtml += \`<tr><td style="white-space:nowrap">\${def.label}</td>\${vals}\${td(fmt(sumV),'cell-income')}</tr>\`;
  });


  if (R.some(row=>row.eventInc>0)) {
    bodyHtml += \`<tr>\${td('이벤트수입')}\${R.map(row=>\`<td class="\${row.eventInc>0?'cell-income':''}" style="color:#a78bfa">\${row.eventInc>0?fmt(row.eventInc):'-'}</td>\`).join('')}\${td(fmt(R.reduce((s,x)=>s+x.eventInc,0)))}</tr>\`;
  }
  bodyHtml += \`<tr class="sum-row">\${td('수입합계')}\${R.map(row=>\`<td class="\${row.totalInc>0?'cell-income':''}">\${row.totalInc>0?fmt(row.totalInc):'-'}</td>\`).join('')}\${td(fmt(r.totalInc),'cell-income')}</tr>\`;

  // ── 지출 ──
  bodyHtml += \`<tr class="cf-section-row"><td colspan="\${R.length+2}">▸ 지출</td></tr>\`;

  const expDefs = getExpRowDefs();
  expDefs.forEach((def, ri) => {
    const vals = R.map(row => {
      const v = row[def.id] || 0;
      const hide = (def.id === 'teacher' || def.id === 'tuition' || def.id === 'refund') && v === 0;
      return \`<td>\${hide ? '-' : fmt(v)}</td>\`;
    }).join('');
    const sumV = R.reduce((s,row)=>s+(row[def.id]||0),0);
    bodyHtml += \`<tr><td style="white-space:nowrap">\${def.label}</td>\${vals}\${td(fmt(sumV),'cell-expense')}</tr>\`;
  });


  if (R.some(row=>row.eventExp>0)) {
    bodyHtml += \`<tr>\${td('이벤트지출')}\${R.map(row=>\`<td class="\${row.eventExp>0?'cell-expense':''}" style="color:#fb923c">\${row.eventExp>0?fmt(row.eventExp):'-'}</td>\`).join('')}\${td(fmt(R.reduce((s,x)=>s+x.eventExp,0)),'cell-expense')}</tr>\`;
  }

  bodyHtml += \`<tr class="sum-row">\${td('지출합계')}\${R.map(row=>\`<td class="cell-expense">\${fmt(row.totalExp)}</td>\`).join('')}\${td(fmt(r.totalExp),'cell-expense')}</tr>\`;

  bodyHtml += \`<tr class="cf-section-row"><td colspan="\${R.length+2}">▸ 현금</td></tr>\`;
  bodyHtml += \`<tr class="sum-row row-cumbal">\${td('💰 누적잔고')}\${R.map(row=>\`<td class="\${row.bal>=0?'cell-bal-big-pos':'cell-bal-big-neg'}">\${fmtS(row.bal)}</td>\`).join('')}\${td(fmtS(r.finalBal), r.finalBal>=0?'cell-bal-big-pos':'cell-bal-big-neg')}</tr>\`;




  const elBody = document.getElementById('cf-body'); if(elBody) elBody.innerHTML = bodyHtml;
}


function renderNetWorth(r, annualNet) {
  const el = document.getElementById('db-networth'); if (!el) return;
  const Y = S.viewYear;
  const card = (lbl, v, cls, note) => \`<div class="sum-card"><div class="lbl">\${lbl}</div>\${v==null?\`<div style="font-size:12px;color:#fbbf24">\${note}</div>\`:\`<div class="val \${cls}" style="font-size:18px;white-space:nowrap">\${v.toLocaleString()}원</div>\`}</div>\`;
  const y26 = Y===2026 ? S.tuition : ((S.yearData[2026]||{}).tuition ? {annual_fee:{val:S.yearData[2026].tuition.annual_fee}, deposit:{val:S.yearData[2026].tuition.deposit}} : S.tuition);
  const bal26 = Y===2026 ? r.rows[11].bal : S.nwBal2026;
  const re26 = S.properties.filter(p=>activeYM(p,2026,12)).reduce((a,p)=>a+(parseInt(p.deposit)||0),0);
  const base = bal26==null ? null : bal26 + re26 - Math.round(9.5*y26.annual_fee.val) - 11*y26.deposit.val - 500000000;
  let nw = null, note = '';
  if (Y < 2026) note = '2026년부터 계산됩니다.';
  else if (base==null) note = '2026년 화면을 한 번 열어야 계산됩니다.';
  else if (Y === 2026) nw = base;
  else {
    nw = base; const miss = [];
    for (let y=2027; y<=Y; y++) { if (y===Y) nw += annualNet; else if (S.yearNet[y]==null) miss.push(y); else nw += S.yearNet[y]; }
    if (miss.length) { nw = null; note = miss.join('·')+'년 화면을 한 번 열어야 계산됩니다.'; }
  }
  el.innerHTML = \`<div style="display:grid;grid-template-columns:repeat(4,minmax(150px,230px));gap:10px;margin-bottom:14px">\`
    + card('총 수입', r.bizInc, 'green') + card('총 지출', r.bizExp, 'red')
    + card('올해 순이익', annualNet, annualNet>=0?'green':'red')
    + card(\`순자산 <span style="font-size:10px;color:#64748b">(\${Y}년 말)</span>\`, nw, nw!=null&&nw<0?'red':'blue', note) + \`</div>\`;
}

function renderStuChart() {
  const el = document.getElementById('stu-chart'); if (!el) return;
  const v = o => (o && typeof o==='object' && 'val' in o) ? (o.val||0) : (o||0);
  const pts = [];
  // 2021-1~2025-2: 학생명단(학생명단_1234.xlsx) 기준 [신규 입학, 재학생]. 2026년부터는 학년별 인원 설정 값 사용
  const HIST = {2021:[[7,7],[7,12]],2022:[[11,23],[14,36]],2023:[[23,43],[4,37]],2024:[[17,38],[1,35]],2025:[[10,27],[1,27]]};
  Object.keys(HIST).forEach(y=>HIST[y].forEach((h,i)=>pts.push({l:y+'년 '+(i+1)+'학기', s:i?'9월':'3월', n:h[0], t:h[1]})));
  Object.keys(S.yearData).map(Number).concat([S.viewYear]).filter((y,i,a)=>a.indexOf(y)===i && y>=2026).sort((a,b)=>a-b).forEach(y=>{
    const st = y===S.viewYear ? S.students : (S.yearData[y]||{}).students; if (!st) return;
    const all = ['g1_mar','g1_sep','g2_mar','g2_sep','g3_mar','g3_sep'].reduce((a,k)=>a+v(st[k]),0);
    const n1 = v(st.new_mar), n2 = v(st.new_sep);
    // 3월·9월 지남 여부 = 현금흐름표에서 해당 월 결산(확정) 여부 (현재 결산 정보는 2026년만 있음)
    const sm = y===2026 ? S.settledMonths||{} : {};
    if (sm[3]) pts.push({l:y+'년 1학기', s:'3월', n:n1, t:all-n2});
    if (sm[9]) pts.push({l:y+'년 2학기', s:'9월', n:n2, t:all});
  });
  if (!pts.length) { el.innerHTML=''; return; }
  const W=500,H=330,L=34,R=34,T=26,B=52, pw=(W-L-R)/pts.length;
  const nice=m=>[1,2,5,10,20,50].find(st=>st*5>=m)||100;
  const stN=nice(Math.max(...pts.map(p=>p.n))), stT=nice(Math.max(...pts.map(p=>p.t))), topN=stN*5, topT=stT*5;
  const X=i=>L+pw*i+pw/2, YN=val=>T+(H-T-B)*(1-val/topN), YT=val=>T+(H-T-B)*(1-val/topT);
  let g='';
  for (let k=0;k<=5;k++) g+=\`<line x1="\${L}" x2="\${W-R}" y1="\${YN(k*stN)}" y2="\${YN(k*stN)}" stroke="#2d3148"/><text x="\${L-5}" y="\${YN(k*stN)+3}" text-anchor="end" font-size="11" fill="#a5b4fc">\${k*stN}</text><text x="\${W-R+5}" y="\${YN(k*stN)+3}" font-size="11" fill="#6ee7b7">\${k*stT}</text>\`;
  const bw=Math.min(22,pw*0.55);
  pts.forEach((p,i)=>{ g+=\`<rect x="\${X(i)-bw/2}" y="\${YN(p.n)}" width="\${bw}" height="\${YN(0)-YN(p.n)}" fill="#6366f1" rx="2"/>\`+(p.n?\`<text x="\${X(i)}" y="\${YN(p.n)-3}" text-anchor="middle" font-size="11" fill="#a5b4fc">\${p.n}</text>\`:'')+\`<text x="\${X(i)}" y="\${H-B+15}" text-anchor="middle" font-size="11" fill="#cbd5e1">\${pts.length>8?p.l.slice(2,4)+'-'+p.l.slice(-3,-2):p.l.replace('년 ','년')}</text>\${pts.length>8?'':\`<text x="\${X(i)}" y="\${H-B+28}" text-anchor="middle" font-size="10" fill="#64748b">(\${p.s} 기준)</text>\`}\`; });
  g+=\`<polyline fill="none" stroke="#34d399" stroke-width="2" points="\${pts.map((p,i)=>X(i)+','+YT(p.t)).join(' ')}"/>\`+pts.map((p,i)=>\`<circle cx="\${X(i)}" cy="\${YT(p.t)}" r="4" fill="#34d399"/><text x="\${X(i)}" y="\${YT(p.t)-7}" text-anchor="middle" font-size="11" fill="#6ee7b7">\${p.t}</text>\`).join('');
  g+=\`<text x="\${L}" y="\${H-5}" font-size="11" fill="#94a3b8"></text><rect x="\${W-250}" y="\${H-14}" width="9" height="9" fill="#6366f1"/><text x="\${W-238}" y="\${H-6}" font-size="11" fill="#a5b4fc">신규 입학 (왼쪽 축)</text><line x1="\${W-125}" x2="\${W-113}" y1="\${H-9}" y2="\${H-9}" stroke="#34d399" stroke-width="2"/><text x="\${W-109}" y="\${H-6}" font-size="11" fill="#6ee7b7">총 인원 (오른쪽 축)</text>\`;
  el.innerHTML = \`<svg viewBox="0 0 \${W} \${H}" style="width:100%;max-width:none;display:block">\${g}</svg>\`;
}

function renderDashboard(r) {
  const annualNet = r.bizInc - r.bizExp;
  const reDep = S.properties.reduce((s,p)=>s+(parseInt(p.deposit)||0), 0);
  const stuCnt = S.students.g1_mar.val + S.students.g1_sep.val +
    S.students.g2_mar.val + S.students.g2_sep.val +
    S.students.g3_mar.val + S.students.g3_sep.val;
  const stuDep = S.tuition.deposit.val * stuCnt;
  const totalDep = reDep + stuDep;

  renderNetWorth(r, annualNet);
  renderStuChart();

  let planRows = '';
  r.rows.forEach((row, i) => {
    const m = i+1;
    const eiList = ensureEIA(m);
    const badge = row.isSettled
      ? '<span style="font-size:9px;color:#60a5fa;background:rgba(96,165,250,.12);padding:1px 5px;border-radius:3px">🔒정산</span>'
      : row.isActual
        ? '<span style="font-size:9px;color:#34d399;background:rgba(52,211,153,.12);padding:1px 5px;border-radius:3px">실적</span>'
        : '<span style="font-size:9px;color:#60a5fa;background:rgba(96,165,250,.12);padding:1px 5px;border-radius:3px">예측</span>';

    const balCls = row.bal >= 0 ? 'color:#60a5fa' : 'color:#f87171';

    planRows += \`<tr>
      <td style="text-align:center;white-space:nowrap">\${MN[i]} \${badge}</td>
      <td style="text-align:right;color:#34d399;font-weight:700">\${fmt(row.totalInc)}</td>
      <td style="text-align:right;color:#f87171;font-weight:700">\${fmt(row.totalExp)}</td>
      <td style="text-align:right;font-weight:800;\${balCls}">\${fmtS(row.bal)}</td>
    </tr>\`;
  });

  document.getElementById('db-bep').innerHTML = \`
    <table class="plan-table">
      <thead><tr>
        <th>월</th>
        <th>총 수입</th>
        <th>총 지출</th>
        <th>월말 잔고</th>
      </tr></thead>
      <tbody>\${planRows}</tbody>
    </table>\`;

  const negM=r.rows.filter(x=>x.bal<0&&!x.isSettled);
  let alertHtml='';
  negM.forEach(x=>{ alertHtml+=\`<div class="alert-item alert-err">💸 \${MN[x.m-1]} 잔고 부족: \${fmtS(x.bal)}</div>\`; });
  if (!alertHtml) alertHtml='<div class="alert-item alert-ok">✅ 특이사항 없음</div>';
  document.getElementById('db-alerts').innerHTML=alertHtml;

  document.getElementById('db-chart').innerHTML = \`
    <div style="padding:4px">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#1e2135;border-radius:7px;margin-bottom:10px">
        <div>
          <div style="color:#e2e8f0;font-size:12px;font-weight:600;margin-bottom:4px">🎓 학생 보증금</div>
          <div style="color:#64748b;font-size:10px">재학생 \${stuCnt}명 × \${fmt(S.tuition.deposit.val)}원</div>
        </div>
        <div style="color:#34d399;font-weight:800;font-size:16px">\${fmt(stuDep)}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#1e2135;border-radius:7px;margin-bottom:10px">
        <div>
          <div style="color:#e2e8f0;font-size:12px;font-weight:600;margin-bottom:4px">🏢 부동산 보증금</div>
          <div style="color:#64748b;font-size:10px">부동산 \${S.properties.length}건</div>
        </div>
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
  document.getElementById('scenario-tbl').innerHTML=\`<table style="width:100%"><thead><tr><th style="text-align:left;padding:6px;color:#94a3b8;font-size:11px">시나리오</th><th style="padding:6px;color:#94a3b8;font-size:11px">연수입</th><th style="padding:6px;color:#94a3b8;font-size:11px">순이익</th></tr></thead><tbody>
    \${sc.map(x=>{const inc=x.n*S.tuition.annual_fee.val;const net=inc-fixedAnnual;return\`<tr style="border-bottom:1px solid #252840"><td style="padding:6px;font-size:12px">\${x.l} <strong>\${x.n}명</strong></td><td style="padding:6px;text-align:right;font-size:12px;color:#60a5fa">\${(inc/100000000).toFixed(1)}억</td><td style="padding:6px;text-align:right;font-size:12px;font-weight:700" class="\${net>=0?'green':'red'}">\${fmtS(net)}</td></tr>\`;}).join('')}
    </tbody></table>\`;
  document.getElementById('per-student').innerHTML=\`<div style="font-size:12px;line-height:2.4">
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #252840"><span style="color:#94a3b8">학비 수입</span><span class="green">+\${fmt(S.tuition.annual_fee.val)}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #252840"><span style="color:#94a3b8">학비 지출(분기 4회)</span><span class="red">-\${fmt(S.tuition.regular.val*4)}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #3d4166;margin-top:4px"><span style="font-weight:700">순기여</span><span style="font-weight:700;color:#60a5fa">+\${fmt(perStudent)}</span></div>
    <div style="margin-top:10px;padding:10px;background:#252840;border-radius:7px;font-size:12px">고정비 \${fmtA(fixedAnnual)}원 ÷ \${fmt(perStudent)} = <strong style="color:#fbbf24">\${bep}명</strong></div>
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
    • 3학년 9월 \${s.g3_sep.val}명: 6월 반년비 \${fmt(Math.round(S.tuition.annual_fee.val/2))}<br>
    • 한국어 강사료: 1·2월, 8월 미발생 / 시작잔고: \${fmt(S.startBalance)}\`;
}

// 확정 조건: 전월 확정 잔고 + 당월 총 수입 − 총 지출 = 내역의 맨 마지막 잔고
function settleCheck(m) {
  const txs = S.transactions.filter(t => t.month === m);
  if (!txs.length) return { ok: false, reason: '내역 없음' };
  const pend = txs.filter(t => t.pend).length;
  if (pend) return { ok: false, reason: '확인필요 ' + pend + '건 남음' };
  const last = S.monthEndBalances[m];
  if (last === undefined || last === null) return { ok: false, reason: '내역 잔고 미감지' };
  let prev;
  if (m === 1) prev = S.startBalance;
  else {
    const ps = S.settledMonths[m - 1], pa = S.actualData[m - 1];
    if (!ps) return { ok: false, reason: '전월 확정 필요' };
    prev = (ps && ps.bankBalance != null) ? ps.bankBalance : (pa ? pa.bal : null);
  }
  if (prev === null || prev === undefined) return { ok: false, reason: '전월 잔고 없음' };
  const inc = txs.reduce((a, t) => a + t.inc, 0), out = txs.reduce((a, t) => a + t.out, 0);
  const calc = Math.round(prev + inc - out), diff = calc - Math.round(last);
  return { ok: diff === 0, reason: diff === 0 ? '' : '잔고 불일치 (차이 ' + diff.toLocaleString() + ')', prev, inc, out, calc, last };
}

function renderMonthlyActual() {
  const tbody = document.getElementById('monthly-actual-body');
  if (!tbody) return;
  let rows = '';
  for (let m = 1; m <= 12; m++) {
    const ad = S.actualData[m];
    const settled = S.settledMonths[m];
    if (!ad) {
      rows += \`<tr><td style="text-align:center;color:#64748b">\${MN[m-1]}</td><td colspan="4" style="text-align:center;color:#3d4166">-</td></tr>\`;
      continue;
    }
    const tdInc = \`<td class="cell-income">\${fmt(ad.income)}</td><td class="cell-expense">\${fmt(ad.total_exp)}</td>\`;
    if (settled) {
      rows += \`<tr class="row-settled"><td style="text-align:center">\${MN[m-1]} 🔒</td>\${tdInc}
        <td style="text-align:right;font-size:12px;color:#60a5fa;font-weight:600">\${((settled.bankBalance!=null?settled.bankBalance:ad.bal)||0).toLocaleString()}</td>
        <td><button class="btn-settle btn-settle-done" onclick="unsettleMonth(\${m})">🔒 완료</button></td></tr>\`;
    } else {
      const isCurMonth = (S.viewYear===THIS_YEAR && m===new Date().getMonth()+1);
      const chk = settleCheck(m);
      const btnHtml = isCurMonth
        ? \`<button class="btn-settle" style="background:#374151;color:#6b7280;cursor:not-allowed" disabled title="이번 달은 마감 전">확정불가</button>\`
        : (chk.ok ? \`<button class="btn-settle btn-settle-active" onclick="trySettle(\${m})">확정</button>\`
          : \`<button class="btn-settle" style="background:#374151;color:#6b7280;cursor:not-allowed" disabled title="\${chk.reason}">확정불가</button>\`);
      const detBal = S.monthEndBalances[m];
      if (!S._pendingBank) S._pendingBank = {};
      if (detBal && S._pendingBank[m] === undefined) S._pendingBank[m] = String(detBal);
      const cur = S._pendingBank[m];
      const dispBank = (cur !== undefined && cur !== '') ? parseInt(cur).toLocaleString() : '';
      rows += \`<tr class="row-actual"><td style="text-align:center">\${MN[m-1]} ✓</td>\${tdInc}
        <td><input id="bank-inp-\${m}" class="settle-input" type="text" inputmode="numeric" placeholder="잔고입력" value="\${dispBank}"
          oninput="savePendingBank(\${m},this.value)"
          style="width:110px;background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;padding:3px 6px;font-size:11px;text-align:right">\${detBal?'<span style="font-size:10px;color:#34d399;margin-left:4px">🔍감지</span>':''}\${!chk.ok&&!isCurMonth?\`<div style="font-size:10px;color:#f87171;margin-top:2px">\${chk.reason}</div>\`:''}</td>
        <td>\${btnHtml}</td></tr>\`;
    }
  }
  tbody.innerHTML = rows;
}

function savePendingBank(m, rawVal) {
  if (!S._pendingBank) S._pendingBank = {};
  const cleaned = rawVal.replace(/,/g, '');
  S._pendingBank[m] = cleaned ? parseInt(cleaned) : '';
}

function trySettle(m) {
  const chk = settleCheck(m);
  if (!chk.ok) { alert(chk.reason); return; }
  const bankBalance = chk.last;
  const r = calc();
  const confirmed = confirm(
    \`\${MN[m-1]} 정산 완료 처리하시겠습니까?

수입합계: \${(S.actualData[m]||{}).income?.toLocaleString()||0}
지출합계: \${(S.actualData[m]||{}).total_exp?.toLocaleString()||0}
잔고: \${bankBalance.toLocaleString()}
(전월 잔고 \${chk.prev.toLocaleString()} + 수입 \${chk.inc.toLocaleString()} − 지출 \${chk.out.toLocaleString()} = 내역 마지막 잔고 일치)\`
  );
  if (!confirmed) return;
  if (S.actualData[m]) S.actualData[m].bal = bankBalance;
  S.settledMonths[m] = { bankBalance, net: r.rows[m-1].net };
  S.events = S.events.filter(ev => !(ev.year === S.viewYear && ev.month === m));
  renderEventList(); render();
}

function unsettleMonth(m) {
  if (!confirm(\`\${MN[m-1]} 정산 완료를 취소하시겠습니까?\`)) return;
  S.settledMonths[m] = false;
  render();
}

const INP_STYLE = 'width:110px;background:#252840;border:1px solid #3d4166;border-radius:6px;color:#e2e8f0;padding:5px 8px;text-align:right;font-size:13px';
const EX_LEGACY = { income:{'학비':'ann','단기프로그램':'short','기타 수입':'other','가수금 입금':'short'}, expense:{'고정비':'salary','학비':'tuition','기타':'misc','가수금 출금':'advance'} };
function exEndMonth(e) { return e.repeat === 'monthly' ? 12 : e.repeat === 'range' ? (e.endMonth || e.month) : e.month; }
function exApplies(e, y, m) { return e.year === y && m >= e.month && m <= exEndMonth(e); }
function exCatId(e) { if (e.catId === 'event') return 'promo'; return e.catId || (EX_LEGACY[e.type] && EX_LEGACY[e.type][e.category]) || (e.type === 'income' ? 'other' : 'misc'); }
function exCatLabel(e) {
  const id = exCatId(e);
  const d = (e.type === 'income' ? getIncRowDefs() : getExpRowDefs()).find(x => x.id === id);
  return d ? d.label : (e.category || id);
}
function syncExEnd() {
  const m = parseInt(document.getElementById('ex-month').value), en = document.getElementById('ex-end');
  if (parseInt(en.value) < m) en.value = String(m);
}
function updateExCategory() {
  const t = document.getElementById('ex-type'); const s = document.getElementById('ex-category');
  if (!t || !s) return;
  const rent = t.value === 'rent_end' || t.value === 'rent_start';
  s.style.display = rent ? 'none' : '';
  document.getElementById('ex-amount').style.display = rent ? 'none' : '';
  document.getElementById('ex-rent-box').style.display = rent ? 'grid' : 'none';
  if (rent) return;
  const keep = s.value;
  const defs = t.value === 'income' ? getIncRowDefs() : getExpRowDefs();
  s.innerHTML = defs.map(d=>\`<option value="\${d.id}">\${d.label}</option>\`).join('');
  if (defs.some(d => d.id === keep)) s.value = keep;
}
function addExtra() {
  const month = parseInt(document.getElementById('ex-month').value);
  const endMonth = parseInt(document.getElementById('ex-end').value);
  const type = document.getElementById('ex-type').value;
  const label = document.getElementById('ex-label').value.trim();
  if (endMonth < month) { alert('종료월은 시작월보다 빠를 수 없습니다.'); return; }
  const rent = type === 'rent_end' || type === 'rent_start';
  if (rent) {
    const name = document.getElementById('ex-rent-name').value.trim() || '물건';
    const deposit = parseComma(document.getElementById('ex-deposit').value);
    const monthly = parseComma(document.getElementById('ex-monthly').value);
    if (!deposit && !monthly) { alert('보증금 또는 월세를 입력해주세요.'); return; }
    S.events.push({ year: S.viewYear, month, type, description: label, effects: { name, deposit, monthly } });
    ['ex-rent-name','ex-deposit','ex-monthly','ex-label'].forEach(id => document.getElementById(id).value = '');
    saveData(); render(); return;
  }
  if (S.viewYear === 2026 && S.settledMonths[month]) {
    alert(\`⚠️ \${S.viewYear}년 \${month}월은 정산 마감된 월입니다.\\n정산 완료된 월에는 추가 입력할 수 없습니다.\`);
    return;
  }
  const amount = parseComma(document.getElementById('ex-amount').value);
  if (!amount) { alert('금액을 입력해주세요.'); return; }
  const catId = document.getElementById('ex-category').value;
  const def = (type === 'income' ? getIncRowDefs() : getExpRowDefs()).find(x => x.id === catId);
  S.extraEntries.push({year: S.viewYear, month, type, catId, category: def ? def.label : catId, amount, label, repeat: endMonth === month ? 'once' : 'range', endMonth});
  document.getElementById('ex-amount').value = '';
  document.getElementById('ex-label').value = '';
  saveData(); render();
}
function removeExtra(idx) {
  S.extraEntries.splice(idx, 1);
  saveData(); render();
}
function renderExtraList() {
  const list = document.getElementById('extra-list');
  if (!list) return;
  updateExCategory();
  const period = (m, e2) => e2 === m ? \`\${m}월\` : \`\${m}~\${e2}월\`;
  const items = [];
  S.extraEntries.forEach((e, i) => { if (e.year === S.viewYear) { const inc = e.type === 'income'; items.push({ m: e.month, color: inc ? '#34d399' : '#f87171', when: period(e.month, exEndMonth(e)), kind: inc ? '수입' : '지출', item: exCatLabel(e), amt: e.amount, memo: e.label || '', del: \`removeExtra(\${i})\`, cancel: false }); } });
  S.events.forEach((ev, i) => { if (ev.year === S.viewYear && (ev.type === 'rent_end' || ev.type === 'rent_start')) { const x = ev.effects || {};
    items.push({ m: ev.month, color: '#a78bfa', when: \`\${ev.month}월\`, kind: ev.type === 'rent_end' ? '임대종료' : '임대시작', item: x.name || '물건', amt: (x.deposit || 0) + (x.monthly || 0), memo: \`보증금 \${(x.deposit||0).toLocaleString()} / 월세 \${(x.monthly||0).toLocaleString()}\` + (ev.description ? ' · ' + ev.description : ''), del: \`removeEvent(\${i})\`, cancel: isSettledYM(ev.year, ev.month) }); } });
  const th = t => \`<th style="padding:4px 5px;background:#252840;color:#94a3b8;font-size:10px;text-align:left;white-space:nowrap">\${t}</th>\`;
  let html = \`<div style="font-size:11px;font-weight:700;color:#e2e8f0;margin:6px 0 4px">📋 \${S.viewYear}년 입력 내역 (\${items.length}건)</div>\`;
  if (!items.length) { list.innerHTML = html + '<div style="color:#64748b;text-align:center;padding:10px;font-size:11px">입력 내역 없음</div>'; return; }
  html += \`<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr>\${th('언제')}\${th('구분')}\${th('항목')}\${th('금액')}\${th('')}</tr></thead><tbody>\`;
  html += items.sort((a, b) => a.m - b.m).map(x => \`<tr style="border-bottom:1px solid #1e2135\${x.cancel?';opacity:.5;text-decoration:line-through':''}">
    <td style="padding:5px;white-space:nowrap">\${x.when}</td><td style="padding:5px;color:\${x.color};font-weight:700;white-space:nowrap">\${x.kind}</td>
    <td style="padding:5px">\${x.item}\${x.memo ? \`<div style="font-size:9px;color:#94a3b8">\${x.memo}</div>\` : ''}</td>
    <td style="padding:5px;text-align:right;font-weight:600;white-space:nowrap">\${x.amt.toLocaleString()}</td>
    <td style="padding:5px"><button onclick="\${x.del}" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:4px;padding:1px 6px;font-size:10px;cursor:pointer">삭제</button></td></tr>\`).join('');
  list.innerHTML = html + '</tbody></table></div>';
}


const CI_GROUPS = [
  {el:'ci-income',  type:'income',  cats:[['short','가수금 입금'],['other','기타 수입']]},
  {el:'ci-program', type:'expense', cats:[['dormfee','기숙사비'],['meals','급식비'],['promo','홍보 및 행사비']]},
  {el:'ci-other',   type:'expense', cats:[['card','법인카드']]}
];
const costApplies = (it, y, m) => { const a=ymOf(it.start), b=ymOf(it.end), c=y*12+m; return a!=null && b!=null && c>=a && c<=b; };
const ciOk = it => ymOf(it.start)!=null && ymOf(it.end)!=null && ymOf(it.end)>=ymOf(it.start) && (parseInt(it.amount)||0)!==0;
function renderCostItems() {
  const inp = 'background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 6px;font-size:12px';
  CI_GROUPS.forEach((g,gi) => {
    const el = document.getElementById(g.el); if (!el) return;
    const list = S.costItems.filter(it => g.cats.some(c => c[0]===it.cat));
    el.innerHTML = list.map(it => \`<div data-ci="1" style="display:flex;align-items:center;gap:4px;padding:5px 0 5px 6px;border-bottom:1px solid #1e2135;\${ciOk(it)?'':'border-left:2px solid #f87171'}">
      <select style="\${inp};width:96px" onchange="costItemSet('\${it.id}','cat',this.value,this)">\${g.cats.map(c=>\`<option value="\${c[0]}"\${c[0]===it.cat?' selected':''}>\${c[1]}</option>\`).join('')}</select>
      \${numInp(it.amount,'width:92px;text-align:right;'+inp,'월 금액',\`costItemSet('\${it.id}','amount',parseComma(this.value),this)\`)}<span class="cost-unit">원/월</span>
      \${dateInp(it.start,'width:84px;'+inp,\`costItemSet('\${it.id}','start',this.value,this)\`)}~\${dateInp(it.end,'width:84px;'+inp,\`costItemSet('\${it.id}','end',this.value,this)\`)}
      <button onclick="removeCostItem('\${it.id}')" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:5px;padding:3px 10px;font-size:11px;cursor:pointer">삭제</button></div>\`).join('')
;
  });
}
function costItemSet(id,k,v,el){ const it=S.costItems.find(x=>String(x.id)===String(id)); if(!it) return; it[k]=v; saveData(); render(); const row=el&&el.closest('[data-ci]'); if(row) row.style.borderLeft=ciOk(it)?'':'2px solid #f87171'; }
function addCostItem(gi){ const g=CI_GROUPS[gi]; S.costItems.push({id:Date.now()+Math.floor(Math.random()*1000), type:g.type, cat:g.cats[0][0], amount:0, start:'', end:''}); saveData(); renderCostItems(); }
function removeCostItem(id){ S.costItems=S.costItems.filter(x=>String(x.id)!==String(id)); saveData(); render(); renderCostItems(); }

function renderFixedCost() {
  ['salary','teacher','tax'].forEach(k=>{
    const el=document.getElementById('fc-'+k+'-wrap');
    if(el) el.innerHTML= k==='salary' ? salaryCell() : numInp(pv('c',k), INP_STYLE,'',\`setCost('\${k}',parseComma(this.value))\`);
  });
  const dormRentFC = propSum(S.properties,'dorm');
  const officeTotalFC = propSum(S.properties,'office');
  const offEl=document.getElementById('fc-office-display');
  if(offEl) offEl.textContent=officeTotalFC.toLocaleString();

  const DISP_STYLE = 'width:110px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block';
  const dEl=document.getElementById('fc-dorm-display'); if(dEl) dEl.textContent=dormRentFC.toLocaleString();
  const xEl=document.getElementById('exp-controls');
  if(xEl) xEl.innerHTML = \`<div class="cost-row"><span style="color:#94a3b8;font-size:12px">\${S.tuition.regular.label}</span><div style="display:flex;align-items:center">\${numInp(pv('t','regular'),INP_STYLE,'',\`setTuition('regular',parseComma(this.value))\`)}<span class="cost-unit">\${S.tuition.regular.unit}</span></div></div>\`
    + [['dormfee','기숙사비'],['mealsm','급식비'],['bus','통학버스비'],['card','법인카드'],['car','법인차량비'],['promo','홍보 및 행사비'],['misc','기타 지출']].map(([k,l])=>
      \`<div class="cost-row"><span style="color:#94a3b8;font-size:12px">\${l}</span><div style="display:flex;align-items:center">\${numInp(pv('c',k),INP_STYLE,'',\`setCost('\${k}',parseComma(this.value))\`)}<span class="cost-unit">원/월</span></div></div>\`).join('');
  const icEl=document.getElementById('income-controls');
  if(icEl) icEl.innerHTML = [['annual_fee','연간 수업료 (1인당)'],['deposit','보증금 (1인당)']].map(([k,l])=>
    \`<div class="cost-row"><span style="color:#94a3b8;font-size:12px">\${l}</span><div style="display:flex;align-items:center">\${numInp(pv('t',k),INP_STYLE,'',\`setTuition('\${k}',parseComma(this.value))\`)}<span class="cost-unit">\${S.tuition[k].unit}</span></div></div>\`).join('');
  renderRealestate(); renderStaff();
}

function kwText(v) { return Array.isArray(v) ? v.join(',') : (typeof v === 'string' ? v : (v == null ? '' : String(v))); }

function getKeywords(cat) {
  const el = document.getElementById('kw-' + cat);
  return el ? el.value.split(',').map(k=>k.trim().toLowerCase()).filter(Boolean)
    : kwText(CATEGORIES[cat].keywords).split(',').map(k=>k.trim().toLowerCase()).filter(Boolean);
}

function categorize(desc, extra, noLearn) {
  const d0 = (desc || '').toLowerCase(), d = d0.replace(/#d\\d+$/, '');
  if (!noLearn && S.customCategoryMap[d0]) return S.customCategoryMap[d0];
  if (!noLearn && d !== d0 && S.customCategoryMap[d]) return S.customCategoryMap[d];
  const text = (d + ' ' + String(extra || '').toLowerCase());
  const order = CAT_PRIORITY.filter(k => CATEGORIES[k]).concat(Object.keys(CATEGORIES).filter(k => CAT_PRIORITY.indexOf(k) < 0));
  for (const cat of order) {
    if (cat === 'misc') continue;
    const kws = getKeywords(cat);
    if (kws.some(k => k && text.includes(k))) return cat;
  }
  return 'misc';
}

function assignCategory(desc, cat) {
  S.customCategoryMap[desc.toLowerCase()] = cat;
  S.transactions.forEach(tx => { if ((tx.lk||tx.key||tx.desc).toLowerCase() === desc.toLowerCase()) tx.cat = cat; });
  rebuildActualData(); renderUncatPanel(); render(); saveData();
}

function rebuildActualData() {
  const txList = S.transactions;
  const prevActual = S.actualData;
  S.actualData = {};
  for (let m = 1; m <= 12; m++) {
    if (S.settledMonths[m] && prevActual[m]) { S.actualData[m] = prevActual[m]; continue; }
    const mTx = txList.filter(x => x.month === m);
    if (!mTx.length) continue;
    const shortIn = mTx.reduce((s,x) => s+(x.cat==='advance'?x.inc:0), 0);
    const KNOWN=['salary','tax','teacher','office','dorm','tuition','dormfee','meals','bus','card','car','promo','misc','refund','ann','dep','short','other'], cust={}; let custExp=0, custInc=0;
    getExpRowDefs().concat(getIncRowDefs()).forEach(function(d){ if(KNOWN.indexOf(d.id)>=0) return; const cid=Object.keys(CAT_ROW).find(k=>CAT_ROW[k]===d.id)||d.id; const isIn=isInCat(cid); const v=mTx.reduce((s,x)=>s+(x.cat===cid?(isIn?x.inc:x.out):0),0); cust[d.id]=v; if(isIn) custInc+=v; else custExp+=v; });
    const tuitIn = mTx.reduce((s,x) => s+(x.cat==='tuitionin'?x.inc:0), 0);
    const otherIn = mTx.reduce((s,x) => s+(x.cat==='income'?x.inc:0), 0);
    const depIn = mTx.reduce((s,x) => s+(x.cat==='deposit'?x.inc:0), 0);
    const income = tuitIn + otherIn + depIn + shortIn + custInc;
    const sumCat = (c) => mTx.reduce((s,x) => s+(x.cat===c?x.out:0), 0);  
    const salary=sumCat('salary'), dorm=sumCat('dorm'), bus=sumCat('transport');
    const dormfee=sumCat('dormfee'), card=sumCat('card'), car=sumCat('car'), promo=sumCat('promo');
    const tax=sumCat('tax'), teacher=sumCat('teacher'), office=sumCat('office');
    const meals=sumCat('meals'), tuition=sumCat('tuition'), misc=sumCat('misc'), advance=sumCat('advance');
    const depKw=mTx.reduce((s,x)=>s+(x.cat==='income'&&((x.key||'')+x.desc).includes('보증금')?x.inc:0),0);
    const dep=depIn+depKw, refund=sumCat('refund');
    const ann=tuitIn, other=otherIn-depKw;
    const transport=bus;
    const misc_exp=misc;
    const total_exp=salary+dorm+bus+tax+teacher+office+meals+tuition+misc+advance+refund+dormfee+card+car+promo+custExp;
    const bal=S.monthEndBalances[m]||undefined;
    S.actualData[m]=Object.assign({},cust,{income,dep,ann,short:shortIn,advance,other,refund,dormfee,card,car,promo,salary,dorm,transport,bus,tax,teacher,office,meals,tuition,misc,misc_exp,total_exp,net:income-total_exp,bal});
  }
}

function renderUncatPanel() {
  const uncatTx = S.transactions.filter(tx => tx.cat === 'misc' && tx.out > 0);
  const panel = document.getElementById('uncat-panel');
  if (!panel) return;
  document.getElementById('uncat-count').textContent = uncatTx.length > 0 ? \`(\${uncatTx.length}건)\` : '';
  if (!uncatTx.length) { panel.innerHTML='<div style="color:#64748b;text-align:center;padding:20px">미분류 항목이 없습니다</div>'; return; }
  const sorted = [...uncatTx].sort((a,b) => a.month - b.month);
  panel.innerHTML = sorted.map(tx => { const disp=tx.detail||tx.desc; return \`<div class="tx-item" style="align-items:center">
    <span class="tx-date">\${tx.month}월</span>
    <span class="tx-desc" title="\${disp}" style="flex:1">\${disp}</span>
    <span class="tx-amt red">−\${tx.out.toLocaleString()}</span>
    <select style="background:#252840;border:1px solid #3d4166;border-radius:4px;color:#e2e8f0;font-size:11px;padding:2px 4px;margin-left:6px"
      onchange="assignCategory('\${(tx.lk||tx.key||tx.desc).replace(/'/g,"\\\\'")}', this.value);this.blur()">
      <option value="misc">분류선택</option>
      \${Object.entries(CATEGORIES).filter(([k])=>k!=='misc').map(([k,v])=>\`<option value="\${k}">\${v.label}</option>\`).join('')}
    </select>
  </div>\`; }).join('');
}



let _step1Rows=null, _step1Res=null;

// 날짜/시간 해석 → {m:월, ts:시각(ms)} (엑셀 일련번호, 2026.07.31 14:22:10, 2026-07-31 등)
function _parseDateTime(raw){
  if(raw===null||raw===undefined||raw==='') return null;
  const s=String(raw).trim();
  if(s==='') return null;
  // 엑셀 일련번호 (숫자 또는 숫자 문자열, 시간은 소수부)
  if(typeof raw==='number' || /^\\d+(\\.\\d+)?$/.test(s)){
    const d=new Date(Math.round((Number(raw)-25569)*86400*1000));
    if(isNaN(d.getTime())) return null;
    return {m:d.getUTCMonth()+1, ts:d.getTime()};
  }
  const mt=s.match(/(\\d{4})[.\\-\\/](\\d{1,2})[.\\-\\/](\\d{1,2})(?:\\D+(\\d{1,2}):(\\d{2})(?::(\\d{2}))?)?/);
  if(mt) return {m:+mt[2], ts:Date.UTC(+mt[1],+mt[2]-1,+mt[3],+(mt[4]||0),+(mt[5]||0),+(mt[6]||0))};
  const ym=s.match(/(\\d{4})[.\\-\\/](\\d{1,2})/);
  if(ym) return {m:+ym[2], ts:Date.UTC(+ym[1],+ym[2]-1,1)};
  return null;
}

// 파일 읽기(반영하지 않음): 거래 목록 + 월말 결산 잔고 계산
const SALARY_PEOPLE = ['김시형','이지희'];
// 직원 판단: 기재내용이 한글 2~4자 사람 이름처럼 보이고(회사·기관 단어 제외), 키워드·학습된 분류가 없는 출금
const ORG_WORDS = /(은행|보험|공단|학교|학원|회사|주식|카드|협회|통신|전력|가스|세무|센터|병원|약국|마트|식당|여행|운수|렌터카|국고|지로|이체)/;
function salaryDays(p) { return Object.keys(S.customCategoryMap).filter(k => k.indexOf(p + '#급여일#d') === 0).map(k => +k.split('#d')[1]); }
function isPersonPay(detail, desc, key, out) {
  const nm = String(detail || desc || '').trim();
  return out > 0 && /^[가-힣]{2,4}$/.test(nm) && !ORG_WORDS.test(nm) && categorize(nm, '') === 'misc';
}
// 엑셀 카테고리 열에 현금흐름표 이름으로 적힌 경우도 인식 (공백 제거 후 비교)
const CAT_ALIAS = { '외부기숙사비':'dorm','외부기숙사임대료':'dorm','외부기숙사':'dorm','외부':'dorm','통학버스비':'transport','통학버스':'transport','교통비':'transport','법인차량':'car','법인차량비':'car','법인카드':'card','사무실임대료':'office','임대료':'office','기타수입':'income','수입':'income','기타지출':'misc','행사비':'promo','홍보':'promo','홍보및행사비':'promo','홍보및출장비':'promo','행사비및문화체험':'promo','가수금출금':'advance','가수금입금':'advance','가수금지출':'advance','가수금수입':'advance','급식비':'meals','급식':'meals','급식·기타':'meals','세금및보험료':'tax','세금보험':'tax','세금·보험':'tax','강사료':'teacher','강사비':'teacher','한국어강사료':'teacher','한국어강사비':'teacher','학비(학교)':'tuition','학비(수업료,운영지원비)':'tuition','직원급여':'salary','학비수입':'tuitionin','학비입금':'tuitionin','학생보증금입금':'deposit','보증금입금':'deposit','학생보증금출금':'refund','보증금출금':'refund' };
function extractTx(rows) {
  let colReview=-1, headerIdx=-1, colDate=-1, colDesc=-1, colDetail=-1, colOut=-1, colIn=-1, colAmt=-1, colBal=-1, colCat=-1;
  for(let i=0;i<Math.min(10,rows.length);i++){
    const r=rows[i].map(c=>String(c||'').toLowerCase().replace(/\\s/g,''));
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
      colDesc=descIdx>=0?descIdx:(detailIdx>=0?detailIdx:(dIdx+1)); colDetail=detailIdx;
      colOut=outIdx; colIn=inIdx; colAmt=amtIdx; colBal=balIdx; colCat=catIdx; colReview=r.findIndex(c=>c==='검토');
      break;
    }
  }
  if(headerIdx<0){ headerIdx=-1; colDate=0; colDesc=1; colOut=2; colIn=3; colAmt=2; }

  const txList=[], balCand=[], unknown={};
  let firstTs=null, lastTs=null;
  for(let i=headerIdx+1;i<rows.length;i++){
    const r=rows[i];
    if(!r||r.length<2)continue;
    const dt=_parseDateTime(r[colDate]);
    if(!dt||dt.m<1||dt.m>12)continue;
    if(firstTs===null)firstTs=dt.ts;
    lastTs=dt.ts;
    // 거래후 잔액 후보 (월말 결산 잔고 계산용)
    if(colBal>=0){
      const rb=r[colBal];
      const bv=parseFloat(String(rb===null||rb===undefined?'':rb).replace(/[,\\s]/g,''));
      if(!isNaN(bv)) balCand.push({m:dt.m, ts:dt.ts, i:i, bv:bv});
    }
    const desc=String(r[colDesc]||'');
    const detail=colDetail>=0?String(r[colDetail]||''):'';
    let out=0,inc=0;
    if(colOut>=0&&colIn>=0){ out=parseNum(r[colOut]); inc=parseNum(r[colIn]); }
    else { const amt=parseNum(r[colAmt>=0?colAmt:2]); if(amt>0)inc=amt; else out=-amt; }
    if(out===0&&inc===0)continue;
    // 카테고리 열이 있으면 그 값 우선 사용 (이름 또는 코드), 모르는 이름은 기타지출 + 경고
    const _day=new Date(dt.ts).getUTCDate();
    const textCols=function(skip){ const o=[]; r.forEach(function(v,idx){ if(idx===colDate||idx===colOut||idx===colIn||idx===colAmt||idx===colBal||idx===colCat||idx===colReview||skip.indexOf(idx)>=0) return; const t=String(v===null||v===undefined?'':v).trim(); if(t===''||/^[\\d,.\\-\\s]+$/.test(t)) return; o.push(t); }); return o; };
    const extraTxt=textCols([]).join(' ');
    const key=(detail+' '+textCols([colDesc,colDetail]).join(' ')).trim()||desc;
    const amt=inc||out, kl=key.toLowerCase();
    const sp=SALARY_PEOPLE.some(function(n){ return (desc+' '+detail+' '+extraTxt).indexOf(n)>=0; });
    const person=SALARY_PEOPLE.find(function(n){ return (desc+' '+detail+' '+extraTxt).indexOf(n)>=0; })||'';
    const emp=isPersonPay(detail, desc, key, out)||(sp&&out>0);
    const _dim=new Date(Date.UTC(new Date(dt.ts).getUTCFullYear(),new Date(dt.ts).getUTCMonth()+1,0)).getUTCDate();
    const dayKey=_day===_dim?99:_day, lk=key+'#d'+dayKey; // 말일은 달마다 28~31일이라 하나로 묶어 학습
    let cat, ask=false, sug='', blank=false, spAuto=false, explicit=false;
    const guess=function(n){ let g=categorize(n,'',true); if(g==='misc') g=categorize(lk,''); if(g==='misc'&&inc>0&&out===0) g='income'; if(g==='deposit'&&out>0) g='refund'; return g; };
    if(colCat>=0){
      const rawCat=String(r[colCat]||'').trim();
      const byLabel=Object.entries(CATEGORIES).find(([,v])=>v.label===rawCat);
      if(rawCat.replace(/\\s/g,'')==='학비') cat=(inc>0&&out===0)?'tuitionin':'tuition';
      else if(byLabel) cat=byLabel[0];
      else if(!rawCat){ cat=(inc>0&&out===0)?'income':'misc'; ask=true; sug=guess(rawCat); if(sp&&out>0) spAuto=true; }
      else if(CATEGORIES[rawCat]) cat=rawCat;
      else if(/^(학생)?보증금$/.test(rawCat.replace(/\\s/g,''))) cat=(inc>0&&out===0)?'deposit':'refund';
      else if(rawCat.replace(/\\s/g,'')==='학비') cat=(inc>0&&out===0)?'tuitionin':'tuition';
      else if(CAT_ALIAS[rawCat.replace(/\\s/g,'')]) cat=CAT_ALIAS[rawCat.replace(/\\s/g,'')];
      else if((cat=categorize(rawCat,'',true))!=='misc'&&isInCat(cat)===(inc>0&&out===0)){}
      else { cat=(inc>0&&out===0)?'income':'misc'; ask=true; sug=guess(rawCat); unknown[rawCat]=(unknown[rawCat]||0)+1; }
      explicit=!!rawCat&&!ask;
    } else {
      cat=categorize(lk, '');
      blank=cat==='misc'&&S.customCategoryMap[lk.toLowerCase()]===undefined&&S.customCategoryMap[key.toLowerCase()]===undefined; // 학습된 기타지출은 빈칸이 아님
      if(sp&&out>0&&(cat==='misc'||cat==='salary')){ spAuto=true; cat='advance'; } // 대표자 지급: 아래에서 급여일·건수로 판단
      // 키워드에 안 걸린 입금은 수입으로 (출금은 기타지출 유지)
      if(cat==='misc' && inc>0 && out===0) cat='income';
      if(cat==='deposit' && out>0) cat='refund';
      // 대표자: 입금은 가수금, 지급은 학습된 분류(날짜별)를 따르고 없으면 확인 요청
      if(sp&&inc>0&&out===0){ cat='advance'; blank=false; }
    }
        const origCat = cat;
    const mism = isInCat(cat) ? (out>0&&inc===0) : (cat==='advance' ? false : (inc>0&&out===0));
    if (mism) cat = (inc>0&&out===0) ? 'income' : 'misc';
    const note = mism?'입출금 방향과 분류 불일치':'';
    txList.push({ month:dt.m, desc, detail, key, lk, emp, sp, person, dayKey, spAuto, explicit, note, ask, sug, blank, mism, origCat, day:_day, out, inc, cat, rowIdx:i, extra: extraTxt });
  }

  // 대표자(김시형·이지희) 지급: 월급날(학습된 급여일)에 그 사람 지급이 1건이면 급여, 2건 이상이면 빈칸(확인 요청), 월급날이 아니면 가수금
  { const cnt={}; txList.forEach(function(t){ if(t.sp&&t.out>0){ const k=t.person+'|'+t.month+'|'+t.dayKey; cnt[k]=(cnt[k]||0)+1; } });
    txList.forEach(function(t){ if(!t.spAuto) return;
      const n=salaryDays(t.person).indexOf(t.dayKey)>=0?cnt[t.person+'|'+t.month+'|'+t.dayKey]:0;
      if(n>=2){ t.cat='advance'; t.blank=true; t.hold=true; if(t.ask) t.sug='advance'; return; } // 월급날 2건 이상: 빈칸으로 두고 확인 요청
      t.cat=n===1?'salary':'advance'; t.blank=false; t.hold=false; t.ask=false; }); }
  // 월말 결산 잔고 = 그 달 마지막 거래일의 마지막 거래 후 잔액
  // (파일이 최신순이면 같은 날 안에서는 맨 위 행이 마지막 거래)
  const asc=(firstTs===null||lastTs===null)?true:firstTs<=lastTs;
  const best={};
  balCand.forEach(function(c){
    const b=best[c.m];
    if(!b||c.ts>b.ts||(c.ts===b.ts&&(asc?c.i>b.i:c.i<b.i))) best[c.m]=c;
  });
  const balByMonth={}, balInfo={};
  Object.keys(best).forEach(function(m){ balByMonth[m]=best[m].bv; balInfo[m]={ts:best[m].ts,row:best[m].i+1}; });
  return {txList:txList, headerIdx:headerIdx, colBal:colBal, colCat:colCat, balByMonth:balByMonth, balInfo:balInfo, unknown:unknown};
}

// 읽은 결과를 화면/데이터에 반영
function applyParsed(res) {
  S.transactions = res.txList.map(function(t){ return {month:t.month, desc:t.desc, detail:t.detail, key:t.key, lk:t.lk, out:t.out, inc:t.inc, cat:t.cat, pend:!!(t.ask||t.mism||(res.colCat<0&&(t.blank||t.hold)))}; });
  Object.assign(S.monthEndBalances, res.balByMonth);
  rebuildActualData(); renderUncatPanel();
  const detMonths=Object.keys(S.monthEndBalances).map(Number).filter(m=>m>0);
  render();
}


function _fmtDate(ts){ const d=new Date(ts); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); }

// 분류별 반영 방식 (rebuildActualData 기준)


// 처리 내용 요약 (월별 / 분류별 / 미반영)
function summarizeTx(txList, balByMonth, balInfo) {
  const months={}, cats={}; let ignoredIn=0, ignoredOut=0, nIgnored=0;
  txList.forEach(function(t){
    const mm=months[t.month]||(months[t.month]={inc:0,out:0}); mm.inc+=t.inc; mm.out+=t.out;
    const cc=cats[t.cat]||(cats[t.cat]={n:0,inc:0,out:0}); cc.n++; cc.inc+=t.inc; cc.out+=t.out;
    if(isInCat(t.cat)){ if(t.out>0){ignoredOut+=t.out;nIgnored++;} } else if(t.inc>0 && t.cat!=='advance'){ ignoredIn+=t.inc;nIgnored++; }
  });
  return {months:months, cats:cats, ignoredIn:ignoredIn, ignoredOut:ignoredOut, nIgnored:nIgnored};
}

function loadStep1(file) {
  if(!file)return;
  const st=document.getElementById('step1-status');
  st.style.color='#64748b'; st.textContent='읽는 중...';
  const reader=new FileReader();
  reader.onload=function(e){
    try {
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
      const res=extractTx(rows);
      if(!res.txList.length) throw new Error('읽을 수 있는 거래 행이 없습니다. 날짜·금액 열을 확인하세요.');
      _step1Rows=rows; _step1Res=res;
      const bm=Object.keys(res.balByMonth).length;
      st.style.color='#34d399';
      st.textContent='✅ '+res.txList.length+'건 분류 완료'+(bm?' · 월말 결산 잔고 '+bm+'개월 감지':' · ⚠️ 거래후잔액 열 미감지')+' — 엑셀을 다운로드해 검토한 뒤 2단계에 올려주세요. (아직 반영되지 않았습니다)';
      document.getElementById('step1-download').style.display='block';
    } catch(err){ st.style.color='#f87171'; st.textContent='오류: '+err.message; }
  };
  reader.readAsArrayBuffer(file);
}

function downloadClassified() {
  if(!_step1Rows||!_step1Res||!_step1Res.txList.length){ alert('먼저 1단계 파일을 업로드하세요.'); return; }
  const res=_step1Res;
  const catLabel={};
  Object.entries(CATEGORIES).forEach(([k,v])=>catLabel[k]=v.label);
  const hi=res.headerIdx;
  const byRow={}; res.txList.forEach(function(t){ byRow[t.rowIdx]=t; });
  const width=_step1Rows.reduce((w,r)=>Math.max(w,r.length),0);
  const pad=function(r){ const a=[...r]; while(a.length<width)a.push(''); return a; };
  const out=[], yellow=[];
  for(let i=0;i<=hi;i++) out.push(pad(_step1Rows[i]));
  if(hi>=0) { out[hi].push('카테고리'); out[hi].push('검토'); }
  for(let i=hi+1;i<_step1Rows.length;i++){
    const row=pad(_step1Rows[i]);
    const t=byRow[i];
    row.push(t&&!t.hold?(catLabel[t.cat]||t.cat):''); row.push(t?t.note:'');
    if(t&&(t.blank||t.hold)) yellow.push(out.length);
    out.push(row);
  }
  const sm=summarizeTx(res.txList,res.balByMonth,res.balInfo);
  const monthRows=[['월','입금 합계','출금 합계','월말 결산 잔고','잔고 기준 일자','원본 행 번호']];
  Object.keys(sm.months).map(Number).sort((a,b)=>a-b).forEach(function(m){
    const b=res.balByMonth[m], bi=res.balInfo[m];
    monthRows.push([m+'월', sm.months[m].inc, sm.months[m].out, b===undefined?'':b, bi?_fmtDate(bi.ts):'', bi?bi.row:'']);
  });
  const catRows=[['카테고리','건수','입금 합계','출금 합계','반영 방식']];
  Object.keys(sm.cats).forEach(function(k){
    catRows.push([catLabel[k]||k, sm.cats[k].n, sm.cats[k].inc, sm.cats[k].out, catRule(k)]);
  });
  catRows.push(['(미반영)', sm.nIgnored, sm.ignoredIn, sm.ignoredOut, '수입 외 분류의 입금 / 수입 분류의 출금은 집계에 반영되지 않음']);
  if(window.ExcelJS){
    // 카테고리 칸을 현금흐름 항목 드롭다운으로 제한 (목록에 없는 값은 입력 불가)
    const ew=new ExcelJS.Workbook(), dirTxt={in:'수입',out:'지출',both:'수입·지출'};
    const items=Object.values(CATEGORIES).map(v=>[v.label,dirTxt[v.dir]||'']);
    const addSheet=function(name,rows,hr){ const w=ew.addWorksheet(name); rows.forEach(r=>w.addRow(r)); const h=w.getRow(hr); h.font={bold:true}; w.columns.forEach(c=>c.width=18); return w; };
    const w1=addSheet('거래내역',out,hi+1);
    const cc=width+1, ref="'항목 목록'!$A$2:$A$"+(items.length+1);
    for(let r=hi+2;r<=out.length;r++) w1.getCell(r,cc).dataValidation={type:'list',allowBlank:true,formulae:[ref],showErrorMessage:true,errorStyle:'stop',errorTitle:'항목 오류',error:'현금흐름 항목만 입력할 수 있습니다. 칸의 ▼ 버튼으로 선택하세요. (항목 목록 시트 참고)'};
    w1.getColumn(cc).width=22;
    yellow.forEach(function(i){ w1.getCell(i+1,cc).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFF00'}}; }); // 처음 보는 거래(제 판단)는 노란 음영
    addSheet('월별 요약',monthRows,1); addSheet('분류별 요약',catRows,1);
    addSheet('항목 목록',[['항목(카테고리)','구분']].concat(items),1).getColumn(1).width=26;
    ew.xlsx.writeBuffer().then(function(buf){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([buf],{type:'application/octet-stream'})); a.download='분류_거래내역.xlsx'; document.body.appendChild(a); a.click(); a.remove(); });
    return;
  }
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(out),'거래내역');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(monthRows),'월별 요약');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(catRows),'분류별 요약');
  XLSX.writeFile(wb,'분류_거래내역.xlsx');
}

function loadStep2(file) {
  if(!file)return;
  const st=document.getElementById('step2-status');
  st.style.color='#64748b'; st.textContent='읽는 중...';
  const reader=new FileReader();
  reader.onload=function(e){
    try {
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
      const res=extractTx(rows);
      if(!res.txList.length) throw new Error('읽을 수 있는 거래 행이 없습니다. 날짜·금액 열을 확인하세요.');
      const cmp=compareLearn(res.txList);
      applyParsed(res);
      renderCompare(cmp, st, res.txList);
      const months=Object.keys(S.actualData).filter(m=>S.actualData[m]).length;
      const unk=Object.keys(res.unknown);
      st.style.color=unk.length?'#f59e0b':'#34d399';
      st.textContent='✅ '+S.transactions.length+'건 집계 완료 — '+months+'개월 반영됨'+(res.txList.some(t=>t.mism)?' · ⚠️ 입출금 방향과 분류가 안 맞는 건 '+res.txList.filter(t=>t.mism).length+'건(입금→수입, 지급→기타지출로 배분)':'')+(unk.length?' · ⚠️ 알 수 없는 카테고리('+unk.join(', ')+')는 입금은 수입, 출금은 기타지출로 처리':'');
      // step2 카드 테두리 강조
      document.getElementById('step2-card').style.borderColor='#a78bfa';
    } catch(err){ st.style.color='#f87171'; st.textContent='오류: '+err.message; }
  };
  reader.readAsArrayBuffer(file);
}

// 확인된 분류를 기본 데이터로 학습하고, 기존 분류와 다르거나 처음 보는 적요를 정리
function compareLearn(txList) {
  const g = {};
  txList.forEach(function(t){
    if (t.mism || t.ask) return;
    const key = (t.lk || t.key || t.desc || '').toLowerCase();
    if (!key.trim()) return;
    const o = g[key] || (g[key] = { desc: (t.key || t.desc) + (/#d(\\d+)$/.test(t.lk || '') ? ' (' + (RegExp.$1 === '99' ? '말일' : RegExp.$1 + '일') + ')' : ''), emp: !!t.emp, sp: !!t.sp, expl: true, n: 0, inc: 0, out: 0, cats: {}, known: S.customCategoryMap[key] !== undefined || S.customCategoryMap[key.replace(/#d\\d+$/, '')] !== undefined, prev: null, det: {} });
    if (o.prev === null) { let p = categorize(t.lk || t.key || t.desc, ''); if (p === 'misc' && t.inc > 0 && t.out === 0) p = 'income'; if (p === 'deposit' && t.out > 0) p = 'refund'; o.prev = S.customCategoryMap[key] !== undefined ? S.customCategoryMap[key] : p; }
    const dk = (t.detail || t.desc || '').trim(); o.det[dk] = (o.det[dk] || 0) + 1;
    o.expl = o.expl && !!t.explicit; o.n++; o.inc += t.inc; o.out += t.out; o.cats[t.cat] = (o.cats[t.cat] || 0) + 1;
  });
  const lab = k => (CATEGORIES[k] && CATEGORIES[k].label) || k;
  const rows = [], bases = {}, info = {};
  Object.keys(g).forEach(function(key){
    const o = g[key], cs = Object.keys(o.cats);
    if (cs.length > 1) { info[key] = { kind: '충돌', prev: lab(o.prev) }; rows.push({ kind: '충돌', o, prev: lab(o.prev), now: cs.map(c => lab(c) + ' ' + o.cats[c] + '건').join(' / ') }); return; }
    const cat = cs[0];
    if (!o.emp || (cat !== 'salary' && !o.sp)) { const bk = key.replace(/#d\\d+$/, ''); (bases[bk] || (bases[bk] = {}))[cat] = 1; }
    if (o.emp && cat === 'misc' && !o.expl) { info[key] = { kind: '확인필요', prev: '-' }; rows.push({ kind: '확인필요', o, prev: '-', now: lab(cat) }); return; }
    S.customCategoryMap[key] = cat;
    info[key] = { kind: o.prev !== cat ? '변경' : (o.known ? '동일' : '신규'), prev: lab(o.prev) };
    if (o.prev !== cat) rows.push({ kind: '변경', o, prev: lab(o.prev), now: lab(cat) });
  });
  txList.forEach(function(t){ if (t.sp && t.out > 0 && t.cat === 'salary' && !t.ask && !t.mism && t.person) S.customCategoryMap[t.person + '#급여일#d' + t.dayKey] = 'salary'; });
  Object.keys(bases).forEach(function(bk){ const cs = Object.keys(bases[bk]); if (cs.length === 1) { S.customCategoryMap[bk] = cs[0]; if (cs[0] === 'teacher') Object.keys(S.customCategoryMap).forEach(function(k){ if (k.indexOf(bk + '#d') === 0) delete S.customCategoryMap[k]; }); } }); // 강사료는 날짜와 무관하게 이름만으로 적용
  const ord = { '확인필요': 0, '충돌': 1, '변경': 2, '신규': 3 };
  rows.sort((a, b) => ord[a.kind] - ord[b.kind] || (b.o.inc + b.o.out) - (a.o.inc + a.o.out));
  return { rows, info, total: Object.keys(g).length };
}
function renderCompare(cmp, st, txList) {
  const box = document.getElementById('step2-compare');
  const lab = k => (CATEGORIES[k] && CATEGORIES[k].label) || k;
  const color = { '방향확인': '#ef4444', '확인필요': '#fb923c', '충돌': '#f87171', '변경': '#fbbf24', '신규': '#38bdf8', '동일': '#64748b' };
  const ord = { '방향확인': 0, '확인필요': 1, '충돌': 2, '변경': 3, '신규': 4, '동일': 5 };
  let list = (txList || []).map(function(t, i){
    const key = (t.lk || t.key || t.desc || '').toLowerCase();
    let inf = cmp.info[key];
    if (t.ask) inf = { kind: '확인필요', prev: '-' };
    if (t.mism) inf = { kind: '방향확인', prev: '입력: ' + lab(t.origCat) };
    if (!inf) inf = { kind: '동일', prev: '-' };
    return { i, t, kind: inf.kind, prev: inf.prev };
  }).sort((a, b) => ord[a.kind] - ord[b.kind] || a.t.month - b.t.month || a.t.day - b.t.day || a.i - b.i);
  const allN = list.length;
  list = list.filter(r => r.kind !== '동일'); // 기존에 처리한 내역은 숨김
  const cnt = k => list.filter(r => r.kind === k).length;
  const th = x => \`<th style="padding:4px 6px;background:#252840;color:#94a3b8;text-align:left;position:sticky;top:0">\${x}</th>\`;
  box.innerHTML = \`<div style="margin-top:10px;font-size:12px;font-weight:700;color:#e2e8f0">🔎 건별 분류 내역 (확인 대상 \${list.length}건 · 기존 처리 \${allN - list.length}건 숨김 · 방향확인 \${cnt('방향확인')} · 확인필요 \${cnt('확인필요')} · 충돌 \${cnt('충돌')} · 변경 \${cnt('변경')} · 신규 \${cnt('신규')})</div>
    <div style="font-size:10px;color:#94a3b8;margin:3px 0 6px">이 파일의 분류는 기본 데이터로 저장되어 다음 업로드부터 자동 적용됩니다. 확인필요(카테고리가 비어 있거나 알 수 없는 건, 사람 이름 수취인에게 지급했는데 아직 학습된 항목이 없는 건 — 확정 분류 칸에 제 의견을 적었으니 확인 후 엑셀 카테고리 열에 적어 다시 올려주세요)와 충돌(같은 항목이 다르게 분류됨)은 저장하지 않았습니다. 확인필요는 엑셀 카테고리 열에 항목을 적어 다시 올려주세요. 방향확인은 입금인데 지출 분류이거나 지급인데 수입 분류인 건으로, 금액은 입금→수입, 지급→기타지출로 배분했고 학습은 하지 않았습니다. 카테고리를 고쳐 다시 올려주세요.</div>\`
    + (list.length ? \`<div style="max-height:78vh;overflow:auto"><table style="width:100%;font-size:11px;border-collapse:collapse"><thead><tr>\${['구분','기재내용','날짜','금액','기존 분류','확정 분류'].map(th).join('')}</tr></thead><tbody>\`
    + list.map(r => { const t = r.t, isIn = t.inc > 0 && t.out === 0;
      return \`<tr style="border-bottom:1px solid #1e2135"><td style="padding:4px 6px;color:\${color[r.kind]};font-weight:700;white-space:nowrap">\${r.kind}</td><td style="padding:4px 6px;text-align:left">\${t.key || t.desc}</td><td style="padding:4px 6px;text-align:left;white-space:nowrap">\${t.month}월 \${t.day}일</td><td style="padding:4px 6px;text-align:right;color:\${isIn ? '#34d399' : '#f87171'}">\${isIn ? '+' : '-'}\${(t.inc || t.out).toLocaleString()}</td><td style="padding:4px 6px;text-align:left">\${r.prev}</td><td style="padding:4px 6px;text-align:left">\${t.ask ? '<span style="color:#fb923c">의견: ' + lab(t.sug) + ' (확인 필요)</span>' : lab(t.cat)}</td></tr>\`; }).join('')
    + \`</tbody></table></div>\` : '<div style="color:#34d399;font-size:12px;padding:8px 0">✅ 확인할 내역이 없습니다. 모두 기존에 처리한 내역과 같습니다.</div>');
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
    costs: Object.fromEntries(Object.entries(S.costs).map(([k,v])=>[k,v.val])),
    tuition: Object.fromEntries(Object.entries(S.tuition).map(([k,v])=>[k,v.val])),
  };
}

function loadYearSnapshot(year) {
  const d = S.yearData[year];
  if (d) {
    if (d.students) { Object.entries(d.students).forEach(([k,v])=>{ if(S.students[k]) S.students[k].val=v; }); S.students.new_mar.val=d.students.new_mar||0; S.students.new_sep.val=d.students.new_sep||0; }
    if (d.startBalance != null) S.startBalance = d.startBalance;
    if (d.actualData) S.actualData = d.actualData;
    S.prevGrad = d.prevGrad != null ? d.prevGrad : 0;
    if (d.costs) Object.entries(d.costs).forEach(([k,v])=>{ if(S.costs[k]) S.costs[k].val=v; });
    if (d.tuition) Object.entries(d.tuition).forEach(([k,v])=>{ if(S.tuition[k]) S.tuition[k].val=v; });
  } else if (year !== THIS_YEAR) {
    Object.values(S.students).forEach(o=>{ o.val=0; }); S.prevGrad = 0;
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
        new_mar: prevData.students ? (prevData.students.new_mar||0) : 0, new_sep: prevData.students ? (prevData.students.new_sep||0) : 0,
        g1_mar: prevData.students ? prevData.students.g1_mar : 0,
        g1_sep: prevData.students ? prevData.students.g1_sep : 0,
        g2_mar: s.g1_mar.val, g2_sep: s.g1_sep.val,
        g3_mar: s.g2_mar.val, g3_sep: s.g2_sep.val,
      },
      startBalance: prevData.startBalance || S.startBalance,
      actualData: prevData.actualData || {},
      prevGrad: s.g3_mar.val + s.g3_sep.val,
      costs: prevData.costs, tuition: prevData.tuition,
    };
  }
  S.viewYear = newYear;
  loadYearSnapshot(newYear);
  if (newYear > THIS_YEAR && S.yearEnd && S.yearEnd[newYear-1] != null) S.startBalance = S.yearEnd[newYear-1];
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
  ['g1_mar','g1_sep','g2_mar','g2_sep','g3_mar','g3_sep','new_mar','new_sep'].forEach(k=>{
    const inp = document.getElementById('inp-'+k);
    if (!inp) return;
    inp.value = S.students[k].val;
    inp.disabled = isPast; inp.style.opacity = isPast ? '0.5' : '1';
  });
  const btns = document.querySelectorAll('.counter button');
  btns.forEach(b=>{ b.disabled=isPast; b.style.opacity=isPast?'0.5':'1'; });
  const badge = document.getElementById('year-badge');
  if (badge) { badge.style.display = isPast ? 'inline' : 'none'; badge.textContent = isPast ? '📌 실적(고정)' : ''; }
  const fy=document.getElementById('fc-year-label'); if(fy) fy.textContent=S.viewYear+'년';
  S.pend={}; renderFixedCost();
  updateGradDisplay();
}

const GRADE_KEY = 'luca_saved_grades_v1';
function gradeSnap() {
  saveYearSnapshot(S.viewYear);
  const o = {};
  Object.keys(S.yearData).forEach(y => { const d = S.yearData[y]; if (d && d.students) o[y] = { students: d.students, prevGrad: d.prevGrad || 0 }; });
  return o;
}
function saveGrades() {
  try { localStorage.setItem(GRADE_KEY, JSON.stringify({ at: Date.now(), data: gradeSnap() })); } catch(e) {}
  updateSaveStatus(true);
  pushServer(true);
}
function applySavedGrades() {
  try {
    const raw = localStorage.getItem(GRADE_KEY);
    if (raw) {
      const sv = JSON.parse(raw).data || {};
      Object.keys(sv).forEach(y => { S.yearData[y] = Object.assign({}, S.yearData[y], sv[y]); });
    }
    S.viewYear = THIS_YEAR;
    if (S.yearData[THIS_YEAR]) loadYearSnapshot(THIS_YEAR);
    if (!raw) localStorage.setItem(GRADE_KEY, JSON.stringify({ at: Date.now(), data: gradeSnap() }));
  } catch(e) {}
}
function updateSaveStatus(justSaved) {
  const el = document.getElementById('grade-save-status'); if (!el) return;
  let dirty = true;
  try {
    const sv = JSON.parse(localStorage.getItem(GRADE_KEY) || '{}').data || {};
    const cur = S.yearData[S.viewYear];
    dirty = !(sv[S.viewYear] && cur && JSON.stringify(sv[S.viewYear].students) === JSON.stringify(cur.students) && (sv[S.viewYear].prevGrad||0) === (cur.prevGrad||0));
  } catch(e) {}
  el.innerHTML = dirty ? '<span style="color:#fbbf24;white-space:nowrap">저장 안됨</span>' : (justSaved ? '<span style="color:#34d399;white-space:nowrap">저장됨</span>' : '<span style="color:#34d399;white-space:nowrap">저장됨</span>');
}
const _origRender6 = render;
render = function() { _origRender6(); updateSaveStatus(); };

function updateGradDisplay() {
  const inp = document.getElementById('inp-prev-grad');
  if (inp) inp.value = S.prevGrad || 0;
  const el = document.getElementById('grad-refund-display');
  if (el) {
    const n = S.prevGrad || 0;
    el.textContent = n > 0 ? \`\${n}명 → \${(n * S.tuition.deposit.val).toLocaleString()}\` : '0명';
  }
}

// 비용 현황 입력값은 '저장'을 누를 때 한꺼번에 반영 (그 전에는 임시값)
S.pend = {};
const pv = (t, k) => S.pend[t + ':' + k] !== undefined ? S.pend[t + ':' + k] : (t === 'c' ? S.costs[k].val : S.tuition[k].val);
function fcYear(d){ if(isFcDirty() && !confirm('저장하지 않은 변경이 있습니다. 저장하지 않고 연도를 이동하면 변경 내용이 사라집니다. 이동할까요?')) return; S.propDraft=null; changeYear(d); }
function setCost(k,v){ S.pend['c:'+k]=parseComma(v); updateSaveBar(); }
function setTuition(k,v){ S.pend['t:'+k]=parseComma(v); updateSaveBar(); }
function isFcDirty(){ return Object.keys(S.pend).length>0 || (S.propDraft && JSON.stringify(S.propDraft)!==JSON.stringify(S.properties)); }
function updateSaveBar(){
  const el=document.getElementById('fc-save-msg'); if(!el) return;
  el.innerHTML = isFcDirty() ? '<b style="color:#fbbf24">저장하지 않은 변경이 있습니다. 저장을 눌러야 현황·현금흐름표·대시보드에 반영됩니다.</b>' : '모든 값이 저장되어 있습니다.';
}
function saveAll(){
  Object.keys(S.pend).forEach(function(x){ const t=x[0], k=x.slice(2); if(t==='c') S.costs[k].val=S.pend[x]; else S.tuition[k].val=S.pend[x]; });
  S.pend={};
  if(S.propDraft) S.properties=JSON.parse(JSON.stringify(S.propDraft));
  S.propDraft=null;
  render(); renderFixedCost(); updateSaveBar();
  const b=document.getElementById('fc-save-btn');
  if(b){ const t=b.textContent; b.textContent='✅ 저장되었습니다'; setTimeout(function(){ b.textContent=t; },1500); }
}


function dateInp(v, style, code) { return \`<input type="text" inputmode="numeric" maxlength="10" placeholder="YYYY-MM-DD" style="\${style}" value="\${v||''}" oninput="maskDate(event)" onchange="\${code}">\`; }
function maskDate(e) { const el=e.target, d=el.value.replace(/\\D/g,'').slice(0,8); let o=d.slice(0,4); if(d.length>4) o+='-'+d.slice(4,6); if(d.length>6) o+='-'+d.slice(6,8);
  if(e.inputType && e.inputType.startsWith('insert') && (d.length===4||d.length===6)) o+='-'; el.value=o; }
function renderStaff() {
  const tb = document.getElementById('staff-tbody'); if (!tb) return;
  const inp = 'background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 6px;font-size:12px';
  tb.innerHTML = S.staff.map((x,i)=>\`<tr style="border-bottom:1px solid #1e2135">
    <td style="padding:5px 3px"><input style="width:80px;\${inp}" value="\${x.name||''}" onchange="S.staff[\${i}].name=this.value;staffSave()"></td>
    <td style="padding:5px 3px"><input style="width:90px;\${inp}" value="\${x.role||''}" onchange="S.staff[\${i}].role=this.value;staffSave()"></td>
    <td style="padding:5px 3px;white-space:nowrap">\${dateInp(x.start,'width:92px;'+inp,\`S.staff[\${i}].start=this.value;staffSave()\`)} ~ \${dateInp(x.end,'width:92px;'+inp,\`S.staff[\${i}].end=this.value;staffSave()\`)}</td>
    <td style="padding:5px 3px;text-align:right">\${numInp(x.pay,'width:100px;text-align:right;'+inp,'0',\`S.staff[\${i}].pay=parseComma(this.value);staffSave()\`)}</td>
    <td style="padding:5px 3px 5px 14px;text-align:center"><button onclick="removeStaff(\${i})" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:5px;padding:3px 10px;font-size:11px;cursor:pointer">삭제</button></td></tr>\`).join('');
  staffTotal();
}
function staffSum(){ return S.staff.reduce((a,x)=>a+(parseInt(x.pay)||0),0); }
function staffTotal(){ const el=document.getElementById('staff-total'); if(el) el.innerHTML=\`\${S.staff.length}명 │ 연봉 합계 <b style="color:#60a5fa">\${staffSum().toLocaleString()}원</b> │ 월 환산(÷12) <b style="color:#34d399">\${Math.round(staffSum()/12).toLocaleString()}원</b>\`; }
function salaryCell(){ if(!S.staff.length) return numInp(pv('c','salary'),INP_STYLE,'',\`setCost('salary',parseComma(this.value))\`);
  const d=new Date(); return \`<span style="width:110px;background:#1a1d2e;border:1px solid #2d3148;border-radius:6px;color:#94a3b8;padding:5px 8px;text-align:right;font-size:13px;display:inline-block">\${salaryAt(d.getFullYear(),d.getMonth()+1).toLocaleString()}</span>\`; }
function syncSalary(){ const w=document.getElementById('fc-salary-wrap'); if(w) w.innerHTML=salaryCell(); }
function staffSave(){ staffTotal(); saveData(); syncSalary(); }
function addStaff(){ S.staff.push({name:'',role:'',start:'',end:'',pay:0}); renderStaff(); saveData(); syncSalary(); }
function removeStaff(i){ S.staff.splice(i,1); renderStaff(); saveData(); syncSalary(); }

function renderRealestate() {
  const tbody = document.getElementById('re-tbody');
  if (!tbody) return;
  const P = S.propDraft || (S.propDraft = JSON.parse(JSON.stringify(S.properties)));
  const typeColors = {office:'#60a5fa', dorm:'#fbbf24', other:'#94a3b8'};
  const typeLabels = {office:'사무실', dorm:'기숙사', other:'기타'};
  const inp = 'background:#252840;border:1px solid #3d4166;border-radius:5px;color:#e2e8f0;padding:4px 6px;font-size:12px';
  tbody.innerHTML = P.map((p, i) => {
    const ptype = p.type||'office';
    const typeSelect = \`<select style="background:#252840;border:1px solid #3d4166;border-radius:5px;color:\${typeColors[ptype]};padding:4px 6px;font-size:12px;width:72px" onchange="S.propDraft[\${i}].type=this.value;this.style.color=({office:'#60a5fa',dorm:'#fbbf24',other:'#94a3b8'})[this.value];reTotals()">\${['office','dorm','other'].map(t=>\`<option value="\${t}"\${ptype===t?' selected':''}>\${typeLabels[t]}</option>\`).join('')}</select>\`;
    return \`<tr style="border-bottom:1px solid #1e2135">
      <td style="padding:5px 8px;text-align:center;color:#94a3b8">\${i+1}</td>
      <td style="padding:5px 3px;text-align:center">\${typeSelect}</td>
      <td style="padding:5px 3px;white-space:nowrap">\${dateInp(p.start,'width:92px;'+inp,\`S.propDraft[\${i}].start=this.value;reTotals()\`)} ~ \${dateInp(p.end,'width:92px;'+inp,\`S.propDraft[\${i}].end=this.value;reTotals()\`)}</td>
      <td style="padding:5px 3px"><input style="width:100%;box-sizing:border-box;\${inp}" value="\${p.name}" onchange="S.propDraft[\${i}].name=this.value;reTotals()"></td>
      <td style="padding:5px 3px;text-align:right">\${numInp(p.deposit,'width:100%;box-sizing:border-box;text-align:right;'+inp,'0',\`S.propDraft[\${i}].deposit=parseComma(this.value);reTotals()\`)}</td>
      <td style="padding:5px 3px;text-align:right">\${numInp(p.monthly_rent,'width:100%;box-sizing:border-box;text-align:right;'+inp,'0',\`S.propDraft[\${i}].monthly_rent=parseComma(this.value);reTotals()\`)}</td>
      <td style="padding:5px 3px;text-align:right">\${numInp(p.maintenance,'width:100%;box-sizing:border-box;text-align:right;'+inp,'0',\`S.propDraft[\${i}].maintenance=parseComma(this.value);reTotals()\`)}</td>
      <td style="padding:5px 3px"><input style="width:100%;box-sizing:border-box;\${inp}" value="\${p.memo||''}" onchange="S.propDraft[\${i}].memo=this.value;reTotals()"></td>
      <td style="padding:5px 3px 5px 14px;text-align:center"><button onclick="removeProperty(\${i})" style="background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;border-radius:5px;padding:3px 10px;font-size:11px;cursor:pointer">삭제</button></td>
    </tr>\`;
  }).join('');
  reTotals();
}
function sortProps(key) {
  const st = S.reSort || (S.reSort = {key:'', dir:'desc'});
  st.dir = (st.key === key && st.dir === 'desc') ? 'asc' : 'desc'; st.key = key;
  const P = S.propDraft || (S.propDraft = JSON.parse(JSON.stringify(S.properties)));
  const clean = JSON.stringify(P) === JSON.stringify(S.properties);
  const sg = st.dir === 'desc' ? -1 : 1;
  const val = (p, i) => key==='no' ? i : key==='start' ? (ymOf(p.start)==null ? null : ymOf(p.start)*100+(+(p.start||'').slice(8,10)||0)) : (parseInt(p[key])||0);
  const arr = P.map((p,i)=>({p,i,v:val(p,i)}));
  arr.sort((a,b)=> a.v==null ? (b.v==null?0:1) : b.v==null ? -1 : sg*(a.v-b.v) || a.i-b.i);
  S.propDraft = arr.map(x=>x.p);
  if (clean) S.properties = JSON.parse(JSON.stringify(S.propDraft));
  renderRealestate(); sortMark();
}
function sortMark() {
  const st = S.reSort; ['no','start','deposit','monthly_rent','maintenance'].forEach(k=>{ const el=document.getElementById('reh-'+k); if(!el) return; el.textContent = el.textContent.replace(/ [▼▲]$/,'') + (st && st.key===k ? (st.dir==='desc'?' ▼':' ▲') : ''); });
}
function reTotals() {
  const P = S.propDraft; if (!P) return;
  const typeColors = {office:'#60a5fa', dorm:'#fbbf24', other:'#94a3b8'};
  const totDep = P.reduce((s,p)=>s+(parseInt(p.deposit)||0), 0);
  const dirty = JSON.stringify(P) !== JSON.stringify(S.properties);
  const el = document.getElementById('re-total');
  if (el) el.innerHTML = \`보증금 <b style="color:#60a5fa">\${totDep.toLocaleString()}원</b> &nbsp;│&nbsp; 사무실 <b style="color:#60a5fa">\${propSum(P,'office').toLocaleString()}원</b> │ 기숙사 <b style="color:#fbbf24">\${propSum(P,'dorm').toLocaleString()}원</b> │ 기타 <b style="color:#94a3b8">\${propSum(P,'other').toLocaleString()}원</b> /월\` + (dirty ? ' &nbsp;<b style="color:#fbbf24">· 저장 전</b>' : '');
  updateSaveBar();
}

function addProperty() {
  renderRealestate();
  S.propDraft.push({name:'', type:'office', start:'', end:'', memo:'', deposit:0, monthly_rent:0, maintenance:0});
  renderRealestate();
}
function removeProperty(i) {
  S.propDraft.splice(i, 1);
  renderRealestate();
}

function ensureEIA(month) {
  if (!S.extraIncome[month]) S.extraIncome[month] = [];
  return S.extraIncome[month];
}


function editExtraExpense(month, td) {
  const cur = S.extraExpense[month] || {};
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center';
  overlay.innerHTML = \`<div style="background:#1e2235;border:1px solid #334155;border-radius:12px;padding:24px;min-width:280px">
    <div style="font-size:14px;color:#94a3b8;margin-bottom:12px">\${month}월 추가지출 입력</div>
    <div style="margin-bottom:10px">
      <label style="font-size:12px;color:#64748b;display:block;margin-bottom:4px">금액 (원)</label>
      <input id="ee-amount" type="text" inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')" value="\${cur.amount?cur.amount.toLocaleString():''}" style="width:100%;background:#0f1117;border:1px solid #334155;border-radius:6px;padding:8px;color:#e2e8f0;font-size:14px;box-sizing:border-box">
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
    const amt = parseComma(document.getElementById('ee-amount').value)||0;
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
      startBalance: (S.viewYear !== THIS_YEAR && S.yearData[THIS_YEAR] && S.yearData[THIS_YEAR].startBalance != null) ? S.yearData[THIS_YEAR].startBalance : S.startBalance,
      students: Object.fromEntries(Object.entries(S.students).map(([k,v])=>[k,v.val])),
      costs: Object.fromEntries(Object.entries(S.costs).map(([k,v])=>[k,v.val])),
      tuition: Object.fromEntries(Object.entries(S.tuition).map(([k,v])=>[k,v.val])),
      actualData: S.actualData,
      customExpRows: S.customExpRows,
      customIncRows: S.customIncRows,
      properties: S.properties,
      staff: S.staff,
      costItems: S.costItems,
      nwBal2026: S.nwBal2026,
      yearNet: S.yearNet,
      viewYear: S.viewYear,
      yearData: S.yearData,
      settledMonths: S.settledMonths,
      events: S.events,
      salesTarget: S.salesTarget,
      customCategoryMap: S.customCategoryMap, mapVer: 2, kwVer: 9,
      categoryKeywords: Object.fromEntries(Object.entries(CATEGORIES).map(([k,v])=>[k,v.keywords])),
      transactions: S.transactions,
      extraIncome: S.extraIncome,
      extraExpense: S.extraExpense,
      extraEntries: S.extraEntries,
      prevGrad: S.prevGrad,
      monthEndBalances: S.monthEndBalances,
    }));
  } catch(e) {}
  pushServer(false);
}
let _pushT;
function pushServer(now) {
  clearTimeout(_pushT);
  const go = function() { try { parent.postMessage({ type: 'persist', data: localStorage.getItem(SAVE_KEY), grades: localStorage.getItem(GRADE_KEY) }, '*'); } catch(e) {} };
  if (now) go(); else _pushT = setTimeout(go, 1500);
}

function loadData() {
  try {
    // v2 우선, 없으면 v1(옵 만원 단위) 부터 복원 + 마이그레이션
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
      // 하드코딩된 1~7월 실적은 localStorage보다 우선 (항상 유지)
      S.actualData = Object.assign({}, bakedActual(), d.actualData);
    }
    if (d.customExpRows) {
      // 신버전 항목(promo, dormfee, advance) 있으면 사용, 없으면 초기화
      const hasNew = d.customExpRows.some(r => r.id === 'promo' || r.id === 'dormfee' || r.id === 'advance');
      if (hasNew) S.customExpRows = d.customExpRows;
    }
    if (d.customIncRows) {
      const hasNew = d.customIncRows.some(r => r.id === 'short' || r.id === 'other');
      if (hasNew) S.customIncRows = d.customIncRows;
    }
    syncCategories();
    S.propDraft = null; S.pend = {};
    if (d.properties) S.properties = d.properties.map(p=>({
      type:'office', ...p,
      monthly_rent: mig(parseInt(p.monthly_rent)||0),
      deposit: mig(parseInt(p.deposit)||0),
      maintenance: mig(parseInt(p.maintenance)||0)
    }));
    if (Array.isArray(d.staff)) S.staff = d.staff;
    if (Array.isArray(d.costItems)) S.costItems = d.costItems;
    if (d.nwBal2026 != null) S.nwBal2026 = d.nwBal2026;
    if (d.yearNet) S.yearNet = d.yearNet;
    if (d.viewYear) S.viewYear = d.viewYear;
    if (d.yearData) { S.yearData = Object.assign({}, S.yearData, d.yearData); }
    if (d.settledMonths) {
      S.settledMonths = Object.assign({1:true,2:true,3:true,4:true,5:true,6:true,7:true}, d.settledMonths);
    }
    if (d.events) S.events = d.events;
    if (d.salesTarget != null) S.salesTarget = d.salesTarget;
    if (d.customCategoryMap && d.mapVer === 2) S.customCategoryMap = d.customCategoryMap;
    if (d.categoryKeywords && d.kwVer === 9) Object.entries(d.categoryKeywords).forEach(([k,v])=>{ if(CATEGORIES[k]) CATEGORIES[k].keywords=kwText(v); });
    if (d.transactions) S.transactions = d.transactions;
    if (d.extraIncome) { S.extraIncome = d.extraIncome; Object.keys(S.extraIncome).forEach(m => ensureEIA(parseInt(m))); }
    if (d.extraExpense) S.extraExpense = d.extraExpense;
    if (d.extraEntries) S.extraEntries = d.extraEntries;
    if (d.prevGrad != null) S.prevGrad = d.prevGrad;
    if (d.monthEndBalances) S.monthEndBalances = d.monthEndBalances;
  } catch(e) {}
}

const _origRenderRealestate = renderRealestate;
renderRealestate = function() { _origRenderRealestate(); saveData(); };

loadData();
(function(){ const keep=[]; S.events.forEach(ev=>{ if(ev.type==='income'||ev.type==='expense'){ const inc=ev.type==='income'; S.extraEntries.push({year:ev.year,month:ev.month,type:ev.type,catId:inc?'other':'misc',category:inc?'기타 수입':'기타 지출',amount:(ev.effects&&ev.effects.amount)||0,label:ev.description||'',repeat:'once',endMonth:ev.month}); } else keep.push(ev); }); S.events=keep; })();
applySavedGrades();
initEventYearSelect();
renderFixedCost();
renderRealestate(); renderStaff();
render();
renderEventList();
if (S.transactions.length > 0) { renderUncatPanel(); }
updateYearUI();
window.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'syncStatus') {
    const s = document.getElementById('sync-status');
    if (s) { s.textContent = e.data.text || ''; s.style.color = e.data.ok === false ? '#f87171' : '#64748b'; }
  }
  if (e.data && e.data.type === 'setUser') {
    const el = document.getElementById('nav-user');
    if (el) el.textContent = e.data.username ? e.data.username + ' 님' : '';
  }
});
<\/script>
</body>
</html>
`

  const say = (text: string, ok = true) => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'syncStatus', text, ok }, '*')
  }

  // 서버에 저장된 최신 데이터를 먼저 불러온 뒤 화면을 시작
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await supabase.from('kic_app_state').select('value,updated_at').eq('key', 'luca_state').maybeSingle()
        if (data?.value) {
          const v: any = data.value
          if (v.data) localStorage.setItem('luca_data_v2', v.data)
          if (v.grades) localStorage.setItem('luca_saved_grades_v1', v.grades)
          else localStorage.removeItem('luca_saved_grades_v1')
          lastPushed.current = (v.data || '') + '|' + (v.grades || '')
          lastUpdated.current = data.updated_at
        }
      } catch (e) { /* 서버 연결 실패 시 이 브라우저의 저장값으로 시작 */ }
      if (!cancelled) setReady(true)
    })()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const handleMessage = async (e: MessageEvent) => {
      if (e.data?.type === 'logout') onLogout()
      if (e.data?.type === 'persist') {
        if (!canWrite) { say('읽기 전용'); return }
        if (conflict.current || !e.data.data) return
        const sig = e.data.data + '|' + (e.data.grades || '')
        if (sig === lastPushed.current) return
        const value = { data: e.data.data, grades: e.data.grades || null }
        const now = new Date().toISOString()
        try {
          let ok = false
          if (lastUpdated.current === null) {
            const { error } = await supabase.from('kic_app_state').insert({ key: 'luca_state', value, updated_at: now, updated_by: profile.id })
            if (error) { conflict.current = true; say('⚠ 다른 곳에서 먼저 저장됨 — 새로고침(F5) 필요', false); return }
            ok = true
          } else {
            const { data: rows, error } = await supabase.from('kic_app_state').update({ value, updated_at: now, updated_by: profile.id })
              .eq('key', 'luca_state').eq('updated_at', lastUpdated.current).select('updated_at')
            if (error) { say('⚠ 서버 저장 실패', false); return }
            if (!rows || rows.length === 0) { conflict.current = true; say('⚠ 다른 곳에서 먼저 수정됨 — 새로고침(F5) 필요', false); return }
            ok = true
          }
          if (ok) {
            lastUpdated.current = now
            lastPushed.current = sig
            const t = new Date()
            say('☁ 서버 저장됨 ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'))
          }
        } catch (err) { say('⚠ 서버 저장 실패', false) }
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onLogout, canWrite, profile.id])

  useEffect(() => {
    if (!ready) return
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
      if (!canWrite) iframe.contentWindow?.postMessage({ type: 'syncStatus', text: '읽기 전용', ok: true }, '*')
    }, 500)
  }, [financeHtml, profile.username, ready, canWrite])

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
      <iframe
        ref={iframeRef}
        style={{ flex: 1, border: 'none', width: '100%', display: activeTab === 'finance' ? 'block' : 'none' }}
        title="루카 법인 재무관리 시스템"
      />
      {activeTab === 'admin' && <AdminTab profile={profile} onLogout={onLogout} />}
    </div>
  )
}
