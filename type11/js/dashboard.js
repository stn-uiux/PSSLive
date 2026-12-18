/**
 * PSS Live — Type 4 Spatial Topology Command OS Dashboard
 *
 * Architectural Spatial Command Center inspired by modern AI/IoT spatial canvases:
 *  1. Top Telemetry & Filter Ribbon (Path Filter, Quick Node Search, Inline Sparkline KPIs,
 *     Obsidian Action Pills: Routing Display, 집계 기준·API, Theme Toggle, Refresh)
 *  2. Full-Bleed Interactive Spatial Optical Topology Canvas (5 Real PSS Live ROADM Nodes,
 *     Smooth Orthogonal Working/Protection Optical Spans, Loss/OSNR Floating Pills,
 *     Cursor-Anchored Wheel Zoom + Drag-to-Pan + Floating Zoom Control)
 *  3. Floating Left Translucent Glass Panel (Collapsible Network Health Overview +
 *     4-State Filter + Health by Resource Type + Deduplication Callout)
 *  4. Bottom Collapsible Frosted Glass Analytics Drawer (Interactive Alarm Donut,
 *     Borderless Real-Time Fault Table ↔ Network & Service Status Switcher, Hardware Inventory)
 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function ico(name, sw) {
    return window.STNIcon ? window.STNIcon.html(name, sw != null ? { strokeWidth: sw } : undefined) : '';
  }

  /* Semantic icon bindings powered 100% by local offline Lucide STNIcon component */
  const ICONS = {
    ne: ico('lucide:server', 1.85),
    ports: ico('lucide:cable', 1.85),
    pcon: ico('lucide:git-fork', 1.85),
    conn: ico('lucide:network', 1.85),
    inf: ico('lucide:layers', 1.85),
    svc: ico('lucide:box', 1.85),
    ok: ico('lucide:check-circle-2', 2),
    warn: ico('lucide:alert-triangle', 2),
    info: ico('lucide:info', 2),
    search: ico('lucide:search', 2),
    sun: ico('lucide:sun', 2),
    moon: ico('lucide:moon', 2),
    refresh: ico('lucide:refresh-cw', 2),
    terminal: ico('lucide:server', 2),
    amp: ico('lucide:play', 2.1),
    stOk: ico('lucide:check', 2.6),
    stWarn: ico('lucide:alert-circle', 2.4),
    stCrit: ico('lucide:x', 2.6),
    chevL: ico('lucide:chevron-left', 2.2),
    chevR: ico('lucide:chevron-right', 2.2),
    chevD: ico('lucide:chevron-down', 2.1),
    chevU: ico('lucide:chevron-up', 2.1),
    minus: ico('lucide:minus', 2.5),
    plus: ico('lucide:plus', 2.5)
  };

  /* Real PSS Live ROADM 5-Node Spatial Topology Graph */
  const TOPO_NODES = [
    {
      id: 'TEST-A',
      model: 'PSS-32',
      role: 'Terminal · 400GbE',
      x: 56,
      y: 100,
      tone: 'terminal',
      badge: 'CR 6',
      badgeCls: 'is-crit',
      pathRole: 'both',
      modules: [
        { name: 'OPSB5 · 1/10', meta: '400GbE SIG1', state: 'ok' },
        { name: 'S6AD600E · 1/16', meta: '모듈 미완료 (CR)', state: 'crit' },
        { name: 'IR9 · 1/2 · 1/6', meta: 'ROADM 9-Deg', state: 'warn' }
      ]
    },
    {
      id: 'ILA-A',
      model: 'PSS-16',
      role: 'Working Amp',
      x: 424,
      y: 34,
      tone: 'working',
      badge: 'MJ 1',
      badgeCls: 'is-maj',
      pathRole: 'W',
      modules: [
        { name: 'AHPHG · 1/3', meta: 'LINE -17.15 dBm', state: 'warn' },
        { name: 'AHPHG · 1/2', meta: 'LINE -0.98 dBm', state: 'ok' }
      ]
    },
    {
      id: 'ILA-B',
      model: 'PSS-16',
      role: 'Protection Amp',
      x: 318,
      y: 222,
      tone: 'prot',
      badge: '광파워 주의',
      badgeCls: 'is-maj',
      pathRole: 'P',
      modules: [
        { name: 'AHPHG · 1/3', meta: 'LINE -14.23 dBm', state: 'warn' },
        { name: 'AHPHG · 1/2', meta: 'PWRADJ +2.7dB', state: 'warn' }
      ]
    },
    {
      id: 'ILA-C',
      model: 'PSS-16',
      role: 'Protection Amp',
      x: 556,
      y: 222,
      tone: 'prot',
      badge: '광파워 주의',
      badgeCls: 'is-maj',
      pathRole: 'P',
      modules: [
        { name: 'AHPHG · 1/3', meta: 'LINE -12.36 dBm', state: 'warn' },
        { name: 'AHPHG · 1/2', meta: 'Margin -2.1 dB', state: 'ok' }
      ]
    },
    {
      id: 'TEST-B',
      model: 'PSS-32',
      role: 'Terminal · 400GbE',
      x: 806,
      y: 100,
      tone: 'terminal',
      badge: 'CR 6',
      badgeCls: 'is-crit',
      pathRole: 'both',
      modules: [
        { name: 'OPSB5 · 1/10', meta: '400GbE SIG1', state: 'ok' },
        { name: 'S6AD600E · 1/16', meta: '모듈 미완료 (CR)', state: 'crit' },
        { name: 'IR9 · 1/2 · 1/6', meta: 'ROADM 9-Deg', state: 'ok' }
      ]
    }
  ];

  /* Smooth Orthogonal Rounded-Corner Optical Spans (Canvas coordinate space 1060×410) */
  const TOPO_SPANS = [
    {
      id: 'w1',
      leg: 'W',
      from: 'TEST-A',
      to: 'ILA-A',
      d: 'M 264 156 L 336 156 Q 350 156 350 142 L 350 112 Q 350 98 364 98 L 424 98',
      p1: [264, 156],
      p2: [424, 98],
      lx: 334,
      ly: 84,
      label: '30 km · 13.0/15.2 dB',
      alert: false
    },
    {
      id: 'w2',
      leg: 'W',
      from: 'ILA-A',
      to: 'TEST-B',
      d: 'M 632 98 L 714 98 Q 728 98 728 112 L 728 142 Q 728 156 742 156 L 806 156',
      p1: [632, 98],
      p2: [806, 156],
      lx: 726,
      ly: 84,
      label: '30 km · 12.9/15.7 dB',
      alert: false
    },
    {
      id: 'p1',
      leg: 'P',
      from: 'TEST-A',
      to: 'ILA-B',
      d: 'M 264 214 L 284 214 Q 294 214 294 224 L 294 282 Q 294 292 304 292 L 318 292',
      p1: [264, 214],
      p2: [318, 292],
      lx: 224,
      ly: 368,
      label: '20 km · 11.9/13.2 dB',
      alert: true
    },
    {
      id: 'p2',
      leg: 'P',
      from: 'ILA-B',
      to: 'ILA-C',
      d: 'M 526 292 L 556 292',
      p1: [526, 292],
      p2: [556, 292],
      lx: 541,
      ly: 416,
      label: '20 km · 11.8/12.2 dB',
      alert: true
    },
    {
      id: 'p3',
      leg: 'P',
      from: 'ILA-C',
      to: 'TEST-B',
      d: 'M 764 292 L 778 292 Q 786 292 786 282 L 786 224 Q 786 214 794 214 L 806 214',
      p1: [764, 292],
      p2: [806, 214],
      lx: 856,
      ly: 368,
      label: '20 km · 12.1/11.5 dB',
      alert: true
    }
  ];

  const uiState = {
    statusFilter: null,   // null | 'healthy' | 'warning' | 'fault' | 'unknown'
    selectedSev: null,    // null | 'Critical' | 'Major' | 'Minor' | 'Warning'
    pathFilter: 'all',    // 'all' | 'W' | 'P' | 'alert'
    selectedNode: null,   // null | 'TEST-A' | 'ILA-A' | ...
    collapsedNodes: {},   // { 'TEST-A': true, ... }
    searchQuery: '',
    healthOpen: true,
    drawerOpen: true,
    drawerTab: 'faults',  // 'faults' | 'status'
    zoom: window.innerWidth < 1200 ? Math.max(0.28, Math.min(0.95, (window.innerWidth - 16) / 1060)) : window.innerWidth < 1520 ? 0.7 : window.innerWidth < 1780 ? 0.78 : 0.86,
    panX: 0,
    panY: 0,
    userAdjustedZoom: false,
    // Type 11 Multi-Project Tree & Scope State
    selectedProject: null, // null = All 23 Projects overview, or 'prj-01'..'prj-23'
    treeOpen: true,
    treeQuery: '',
    collapsedGroups: {},
    projSevFilter: 'all'   // 'all' | 'critical' | 'major' | 'healthy'
  };

  function getActiveScope() {
    if (window.PSS_PROJECTS && window.PSS_PROJECTS.getScopeData) {
      return window.PSS_PROJECTS.getScopeData(uiState.selectedProject);
    }
    return {
      isAll: false,
      project: null,
      topoNodes: TOPO_NODES,
      topoSpans: TOPO_SPANS,
      osnrW: 29.5,
      osnrP: 29.7,
      headerAlarms: window.PSS_MOCK.header.alarms,
      dashboard: window.PSS_MOCK.dashboard
    };
  }

  function syncHeaderAlarms(scope) {
    const bLive = document.getElementById('bLive');
    if (!bLive || !scope || !scope.headerAlarms) return;
    const ha = scope.headerAlarms;
    const setCnt = (cls, val) => {
      const el = bLive.querySelector('.ac.' + cls);
      if (el) el.textContent = String(val);
    };
    setCnt('cr', ha.cr);
    setCnt('mj', ha.mj);
    setCnt('mn', ha.mn);
    setCnt('wr', ha.wr);
  }

  /* Backward-compatible helpers */
  function skinRows(D) {
    const palette = window.PSS_MOCK.dashboard.skinCol;
    const tot = D.rows.reduce((s, x) => s + x[1], 0);
    return {
      tot,
      rows: D.rows.map(([k, v], i) => ({
        k,
        v,
        col: (D.col && D.col[k]) || palette[i % palette.length],
        pct: tot ? Math.round((v / tot) * 100) : 0
      }))
    };
  }

  function skinBars(D) {
    const R = skinRows(D);
    if (!R.tot) return '<div class="skb"><div class="skbar"><div class="e"></div></div></div>';
    return (
      '<div class="skb"><div class="skbar">' +
      R.rows.map((r) => '<div style="flex:' + r.v + ' 1 0;background:' + r.col + '"></div>').join('') +
      '</div></div>'
    );
  }

  /* ------------------------------------------------------------------------
     1. Top Spatial Control & Telemetry Ribbon (Type 11 Multi-Project Scope)
     ------------------------------------------------------------------------ */
  function renderTopStrip(scope, ts) {
    const D = scope.dashboard;
    const nh = D.networkHealth;
    const healthyPct = ((nh.healthy / (nh.totalMonitored || 1)) * 100).toFixed(2);
    const totalProjects = window.PSS_PROJECTS ? window.PSS_PROJECTS.list.length : 0;

    let leftControls = '';
    if (scope.isAll) {
      const projFilters = [
        { id: 'all', label: '전체 사업 (' + totalProjects + ')' },
        { id: 'critical', label: 'Critical' },
        { id: 'major', label: 'Major' },
        { id: 'healthy', label: '정상' }
      ];
      leftControls =
        '<div class="t4-seg-group" role="tablist" aria-label="사업 상태 필터">' +
        projFilters
          .map(
            (p) =>
              '<button type="button" role="tab" class="t4-seg" data-t11-proj-filter="' + p.id +
              '" aria-selected="' + (uiState.projSevFilter === p.id ? 'true' : 'false') + '">' +
              esc(p.label) + '</button>'
          )
          .join('') +
        '</div>';
    } else {
      const pathPills = [
        { id: 'all', label: '전체 경로' },
        { id: 'W', label: 'Working' },
        { id: 'P', label: 'Protection' },
        { id: 'alert', label: '광파워 주의' }
      ];
      leftControls =
        '<button type="button" class="t11-back-btn" data-t11-select-proj="" title="전체 23개 사업 아이콘 보기로 돌아가기">' +
        ICONS.chevL + '<span>전체 사업</span>' +
        '</button>' +
        (scope.project
          ? '<span class="t11-scope-pill" title="' + esc(scope.project.regionLabel + ' · ' + scope.project.carrier) + '">' +
            '<b>' + esc(scope.project.code) + '</b>' + esc(scope.project.name) +
            '</span>'
          : '') +
        '<div class="t4-seg-group" role="tablist" aria-label="광 경로 필터">' +
        pathPills
          .map(
            (p) =>
              '<button type="button" role="tab" class="t4-seg" data-t4-path="' + p.id +
              '" aria-selected="' + (uiState.pathFilter === p.id ? 'true' : 'false') + '">' +
              esc(p.label) + '</button>'
          )
          .join('') +
        '</div>';
    }

    return (
      '<div class="t4-topstrip t10-card-topstrip">' +
      '<div class="t4-ts-left">' +
      leftControls +
      '</div>' +

      /* Inline Architectural Sparkline KPIs (Synced to Selected Project or All 23) */
      '<div class="t4-inline-kpis">' +
      '<div class="t4-ikpi" title="전체 관제 대상">' +
      '<div class="t4-ikpi-main"><strong>' + fmtNum(nh.totalMonitored) + '</strong><span class="t4-ikpi-tag is-indigo">NE ' + fmtNum(D.summary.nodes) + '</span></div>' +
      '<span class="t4-ikpi-lbl">Monitored Objects</span>' +
      '</div>' +
      '<div class="t4-ikpi-spark" aria-hidden="true">' +
      '<i style="height:38%"></i><i style="height:56%"></i><i style="height:82%" class="is-ok"></i><i style="height:96%" class="is-ok"></i><i style="height:64%"></i>' +
      '</div>' +
      '<div class="t4-ikpi" title="정상 대상 비율">' +
      '<div class="t4-ikpi-main"><strong class="is-ok">' + healthyPct + '%</strong><span class="t4-ikpi-tag is-ok">↗ 정상</span></div>' +
      '<span class="t4-ikpi-lbl">Healthy Rate</span>' +
      '</div>' +
      '<div class="t4-ikpi-spark" aria-hidden="true">' +
      '<i style="height:44%"></i><i style="height:70%" class="is-crit"></i><i style="height:92%" class="is-crit"></i><i style="height:54%" class="is-warn"></i><i style="height:36%"></i>' +
      '</div>' +
      '<div class="t4-ikpi" data-dash="go" data-v="fm" title="Fault Management 열기">' +
      '<div class="t4-ikpi-main"><strong>' + fmtNum(D.cards.alm.total) + '</strong><span class="t4-ikpi-tag is-crit">CR ' + fmtNum(D.cards.alm.rows[0][1]) + '</span></div>' +
      '<span class="t4-ikpi-lbl">Active Alarms</span>' +
      '</div>' +
      '</div>' +

      /* Right Deep Navy Primary Action Pills */
      '<div class="t4-ts-right">' +
      '<span class="t4-ts-time"><i class="nh-live-dot"></i>' + esc(ts) + '</span>' +
      '<button type="button" class="t4-pill-btn" data-dash="open-rd" title="End-to-End Routing Display 열기">Routing Display ↗</button>' +
      '<button type="button" class="t4-pill-btn is-obsidian" data-dash="spec">집계 기준 · API</button>' +
      '<button type="button" class="t4-icon-circle" data-dash="refresh" title="Dashboard 새로고침" aria-label="새로고침">' +
      ICONS.refresh +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     2. Left Anchored Deep-Navy Executive Hero Health Card (Type 6 Signature UI)
     ------------------------------------------------------------------------ */
  function renderFloatingHealth(scope) {
    const D = scope.dashboard;
    const nh = D.networkHealth;
    const heroTitle = scope.isAll
      ? '전체 ' + (window.PSS_PROJECTS ? window.PSS_PROJECTS.list.length : 23) + '개 사업 통합 관제'
      : scope.project.name;
    const tot = nh.totalMonitored || 1;
    const healthyPct = ((nh.healthy / tot) * 100).toFixed(2);
    const alm = D.cards.alm;
    const cr = (alm.rows.find((x) => x[0] === 'Critical') || [0, 0])[1];
    const mj = (alm.rows.find((x) => x[0] === 'Major') || [0, 0])[1];
    const selSev = uiState.selectedSev;

    const sev = nh.sev || { critical: 0, major: 0, minor: 0, warning: 0 };
    const affectedTotal = (sev.critical || 0) + (sev.major || 0) + (sev.minor || 0) + (sev.warning || 0);
    const ringR = 26;
    const ringC = 2 * Math.PI * ringR;
    const nonHealthyPct = Math.max(0, 100 - Number(healthyPct)).toFixed(2);
    const segGap = 1.4;
    const ringSpecs = [
      { key: 'critical', cls: 't9-hr-crit', count: sev.critical || 0, min: 3.6 },
      { key: 'major', cls: 't9-hr-maj', count: sev.major || 0, min: 3.2 },
      { key: 'minor', cls: 't9-hr-min', count: sev.minor || 0, min: 3.2 },
      { key: 'warning', cls: 't9-hr-wrn', count: sev.warning || 0, min: 4.0 }
    ].filter((s) => s.count > 0);
    ringSpecs.forEach((s) => {
      s.arc = Math.max(s.min, (s.count / tot) * ringC);
    });
    const activeSegCount = ringSpecs.length;
    const nonHealthyTotal =
      ringSpecs.reduce((acc, s) => acc + s.arc, 0) + (activeSegCount > 0 ? segGap * (activeSegCount + 1) : 0);
    const healthyArc = Math.max(0, ringC - nonHealthyTotal);
    let cursorOffset = -(healthyArc + segGap);
    const ringSevCircles = ringSpecs
      .map((s) => {
        const html =
          '<circle class="' + s.cls + '" cx="32" cy="32" r="' + ringR +
          '" fill="none" stroke-width="6.5" stroke-linecap="butt" transform="rotate(-90 32 32)" stroke-dasharray="' +
          s.arc.toFixed(2) + ' ' + ringC.toFixed(2) + '" stroke-dashoffset="' + cursorOffset.toFixed(2) + '"/>';
        cursorOffset -= s.arc + segGap;
        return html;
      })
      .join('');
    const ringTip =
      '정상 ' + healthyPct + '% (' + fmtNum(nh.healthy) + ') · 비정상 ' + nonHealthyPct + '%' +
      ' (Critical ' + sev.critical + ' · Major ' + sev.major + ' · Minor ' + sev.minor + ' · Warning ' + sev.warning +
      (nh.unknown ? ' · 미확인 ' + nh.unknown : '') + ')';

    const rows = nh.resources
      .map((r) => {
        const rs = r.sev || { critical: 0, major: 0, minor: 0, warning: 0 };
        const crC = rs.critical || 0;
        const mjC = rs.major || 0;
        const mnC = rs.minor || 0;
        const wrC = rs.warning || 0;
        const unkC = r.unknown || 0;
        const affected = crC + mjC + mnC + wrC + unkC;
        const healthyCnt = Math.max(0, r.total - affected);
        const statusCls =
          crC > 0 ? 'is-critical' : mjC > 0 ? 'is-major' : mnC > 0 ? 'is-minor' : wrC > 0 ? 'is-warning' : 'is-healthy';
        const pctHealthy = r.total ? (healthyCnt / r.total) * 100 : 100;
        const pctWr = r.total ? (wrC / r.total) * 100 : 0;
        const pctMn = r.total ? (mnC / r.total) * 100 : 0;
        const pctMj = r.total ? (mjC / r.total) * 100 : 0;
        const pctCr = r.total ? (crC / r.total) * 100 : 0;
        const pctUnk = r.total ? (unkC / r.total) * 100 : 0;

        const sevChips = [];
        if (crC > 0) sevChips.push('<em class="t10-rr-item is-crit" title="Critical ' + crC + '"><i class="t10-rr-dot"></i>' + fmtNum(crC) + '</em>');
        if (mjC > 0) sevChips.push('<em class="t10-rr-item is-maj" title="Major ' + mjC + '"><i class="t10-rr-dot"></i>' + fmtNum(mjC) + '</em>');
        if (mnC > 0) sevChips.push('<em class="t10-rr-item is-min" title="Minor ' + mnC + '"><i class="t10-rr-dot"></i>' + fmtNum(mnC) + '</em>');
        if (wrC > 0) sevChips.push('<em class="t10-rr-item is-wrn" title="Warning ' + wrC + '"><i class="t10-rr-dot"></i>' + fmtNum(wrC) + '</em>');
        const ratioHtml =
          (sevChips.length
            ? sevChips.join('')
            : '<em class="t10-rr-ok">정상 ' + fmtNum(healthyCnt) + '</em>') +
          '<span class="t10-rr-tot">/ ' + fmtNum(r.total) + '</span>';
        const tipText =
          r.label + ' — 정상 ' + fmtNum(healthyCnt) +
          (crC ? ' · Critical ' + crC : '') +
          (mjC ? ' · Major ' + mjC : '') +
          (mnC ? ' · Minor ' + mnC : '') +
          (wrC ? ' · Warning ' + wrC : '') +
          (unkC ? ' · 미확인 ' + unkC : '') +
          ' (전체 ' + fmtNum(r.total) + ')' +
          (r.note ? ' — ' + r.note : '');

        return (
          '<button type="button" class="nh-res-row ' + statusCls +
          '" data-dash="go" data-v="' + esc(r.go) + '" title="' + esc(tipText) + '">' +
          '<div class="nh-res-top">' +
          '<span class="nh-res-ico">' + (ICONS[r.id] || ICONS.ne) + '</span>' +
          '<span class="nh-res-name">' + esc(r.label) +
          (r.source === 'proposal' ? '<em class="nh-api-badge">API</em>' : '') +
          '</span>' +
          '<span class="nh-res-ratio t10-res-ratio">' + ratioHtml + '</span>' +
          '</div>' +
          '<div class="nh-res-bar" aria-hidden="true">' +
          (pctHealthy > 0 ? '<i class="is-healthy" style="width:' + pctHealthy.toFixed(2) + '%"></i>' : '') +
          (pctWr > 0 ? '<i class="is-wrn" style="width:' + Math.max(pctWr, 1.4).toFixed(2) + '%"></i>' : '') +
          (pctMn > 0 ? '<i class="is-min" style="width:' + Math.max(pctMn, 1.4).toFixed(2) + '%"></i>' : '') +
          (pctMj > 0 ? '<i class="is-maj" style="width:' + Math.max(pctMj, 1.5).toFixed(2) + '%"></i>' : '') +
          (pctCr > 0 ? '<i class="is-crit" style="width:' + Math.max(pctCr, 1.8).toFixed(2) + '%"></i>' : '') +
          (pctUnk > 0 ? '<i class="is-unknown" style="width:' + Math.max(pctUnk, 1.2).toFixed(2) + '%"></i>' : '') +
          '</div>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<aside class="t4-float-health t9-exec-hero t10-exec-hero" aria-label="Network Health Overview — Executive Hero">' +
      '<div class="t10-hero-top">' +
      '<span class="t10-hero-kicker">NETWORK HEALTH OVERVIEW</span>' +
      '<h2>' + esc(heroTitle) + '</h2>' +
      '<div class="t10-hero-meta-row">' +
      '<span class="t10-hero-status"><i class="t10-live-dot"></i><span>' + esc(D.src) + '</span></span>' +
      '<span class="t10-hero-meta">노드 ' + fmtNum(D.summary.nodes) + ' <em>|</em> 선로 ' + fmtNum(D.summary.spans) + ' <em>|</em> 서비스 ' + fmtNum(D.summary.svc) + '</span>' +
      '</div>' +
      '</div>' +

      '<div class="t10-hero-mid">' +
      '<div class="t10-hero-ring" title="' + esc(ringTip) + '">' +
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle class="t9-hr-bg" cx="32" cy="32" r="' + ringR + '" fill="none" stroke-width="6.5"/>' +
      '<circle class="t9-hr-fg" cx="32" cy="32" r="' + ringR + '" fill="none" stroke-width="6.5" stroke-linecap="butt" transform="rotate(-90 32 32)" stroke-dasharray="' +
      healthyArc.toFixed(2) + ' ' + ringC.toFixed(2) + '"/>' +
      ringSevCircles +
      '</svg>' +
      '</div>' +
      '<div class="t10-hero-pct">' +
      '<strong>' + healthyPct + '%</strong>' +
      '<span>정상 대상 비율<br>제외: 유지보수 ' + nh.excluded.maintenance + ' · 미사용 ' + nh.excluded.unused + '</span>' +
      '</div>' +
      '<div class="t10-hero-nums">' +
      '<div><span>전체</span><b>' + fmtNum(nh.totalMonitored) + '</b></div>' +
      '<div><span>정상</span><b>' + fmtNum(nh.healthy) + '</b></div>' +
      '<div class="is-sev is-crit"><span><i class="t10-hn-dot"></i>Critical</span><b>' + sev.critical + '</b></div>' +
      '<div class="is-sev is-maj"><span><i class="t10-hn-dot"></i>Major</span><b>' + sev.major + '</b></div>' +
      '<div class="is-sev is-min"><span><i class="t10-hn-dot"></i>Minor</span><b>' + sev.minor + '</b></div>' +
      '<div class="is-sev is-wrn"><span><i class="t10-hn-dot"></i>Warning</span><b>' + sev.warning + '</b></div>' +
      '</div>' +
      '</div>' +

      '<div class="t4-fh-res t9-hero-res t10-hero-res">' +
      '<div class="nh-res-head t10-res-head">' +
      '<h4>By Resource Type</h4>' +
      '<div class="t10-sev-legend" aria-label="알람 등급 범례">' +
      '<span class="is-crit"><i></i>Critical</span>' +
      '<span class="is-maj"><i></i>Major</span>' +
      '<span class="is-min"><i></i>Minor</span>' +
      '<span class="is-wrn"><i></i>Warning</span>' +
      '</div>' +
      '</div>' +
      '<div class="t4-fh-res-list t10-res-list">' + rows + '</div>' +
      '</div>' +

      '<div class="t10-hero-bot">' +
      '<div class="t4-fh-note t9-fh-note t10-fh-note">' + ICONS.info + '<span>알람 <b>' + alm.total + '건</b> ≠ 영향 대상 <b>' + affectedTotal + '개</b> (최고 등급 기준 · 중복제거)</span></div>' +
      '</div>' +
      '</aside>'
    );
  }

  /* ------------------------------------------------------------------------
     2-B. Left Multi-Project Navigation Tree (23 Projects in 4 Regional Groups)
     ------------------------------------------------------------------------ */
  function renderProjectTree(scope) {
    const P = window.PSS_PROJECTS;
    if (!P) return '';
    const q = uiState.treeQuery.trim().toLowerCase();
    const isOpen = uiState.treeOpen;
    const totalCount = P.list.length;

    const sevBadge = (p) => {
      const s = p.dashboard.networkHealth.sev;
      if (s.critical > 0) return '<span class="t11-tr-cnt is-crit">CR ' + s.critical + '</span>';
      if (s.major > 0) return '<span class="t11-tr-cnt is-maj">MJ ' + s.major + '</span>';
      if (s.minor > 0) return '<span class="t11-tr-cnt is-min">MN ' + s.minor + '</span>';
      if (s.warning > 0) return '<span class="t11-tr-cnt is-wrn">WR ' + s.warning + '</span>';
      return '<span class="t11-tr-cnt is-ok">정상</span>';
    };

    const groupsHtml = P.groups
      .map((g) => {
        const items = P.list.filter(
          (p) =>
            p.region === g.id &&
            (!q ||
              p.name.toLowerCase().includes(q) ||
              p.code.toLowerCase().includes(q) ||
              p.regionLabel.toLowerCase().includes(q) ||
              p.carrier.toLowerCase().includes(q))
        );
        if (q && items.length === 0) return '';
        const collapsed = !q && !!uiState.collapsedGroups[g.id];
        return (
          '<div class="t11-tr-group' + (collapsed ? ' is-collapsed' : '') + '">' +
          '<button type="button" class="t11-tr-ghead" data-t11-group-toggle="' + esc(g.id) + '" aria-expanded="' + (!collapsed) + '">' +
          '<span class="t11-tr-chev">' + (collapsed ? ICONS.chevR : ICONS.chevD) + '</span>' +
          '<span class="t11-tr-gname">' + esc(g.label) + '</span>' +
          '<span class="t11-tr-gcnt">' + items.length + '</span>' +
          '</button>' +
          (collapsed
            ? ''
            : '<div class="t11-tr-list">' +
              items
                .map((p) => {
                  const active = uiState.selectedProject === p.id;
                  return (
                    '<button type="button" class="t11-tr-item' + (active ? ' is-active' : '') +
                    '" data-t11-select-proj="' + esc(p.id) + '" title="' + esc(p.code + ' · ' + p.name + ' (' + p.carrier + ')') + '">' +
                    '<i class="t11-tr-dot is-' + p.highestSev + '"></i>' +
                    '<span class="t11-tr-name">' + esc(p.name) + '</span>' +
                    sevBadge(p) +
                    '</button>'
                  );
                })
                .join('') +
              '</div>') +
          '</div>'
        );
      })
      .join('');

    return (
      '<aside class="t11-tree-pane' + (isOpen ? '' : ' is-collapsed') + '" aria-label="사업별 이동 트리">' +
      '<div class="t11-tree-head">' +
      (isOpen
        ? '<div class="t11-tree-title">' +
          '<span class="t11-tree-ico">' + ico('lucide:layout-grid', 2) + '</span>' +
          '<strong>사업 목록</strong>' +
          '<span class="t11-tree-tot">' + totalCount + '</span>' +
          '</div>'
        : '') +
      '<button type="button" class="t11-tree-toggle" data-t11-tree-toggle title="' + (isOpen ? '사업 트리 접기' : '사업 트리 펼치기') + '" aria-label="' + (isOpen ? '사업 트리 접기' : '사업 트리 펼치기') + '">' +
      (isOpen ? ICONS.chevL : ICONS.chevR) +
      '</button>' +
      '</div>' +
      (isOpen
        ? '<div class="t11-tree-search">' +
          '<span class="t11-ts-ico" aria-hidden="true">' + ICONS.search + '</span>' +
          '<input type="search" data-t11-tree-search value="' + esc(uiState.treeQuery) + '" placeholder="사업명·코드 검색..." aria-label="사업 검색">' +
          '</div>' +
          '<button type="button" class="t11-tr-root' + (scope.isAll ? ' is-active' : '') + '" data-t11-select-proj="">' +
          '<span class="t11-tr-rico">' + ico('lucide:globe', 2) + '</span>' +
          '<span class="t11-tr-rname">전체 사업</span>' +
          '<span class="t11-tr-rcnt">' + totalCount + '개</span>' +
          '</button>' +
          '<div class="t11-tree-scroll">' +
          (groupsHtml || '<div class="t11-tr-empty">일치하는 사업이 없습니다</div>') +
          '</div>'
        : '<button type="button" class="t11-tree-vert" data-t11-tree-toggle title="사업 트리 펼치기">' +
          '<span>사업 (' + totalCount + ')</span>' +
          '</button>') +
      '</aside>'
    );
  }

  /* ------------------------------------------------------------------------
     3. Centerpiece Spatial Canvas: 23-Project Icon Grid OR Project Topology
     ------------------------------------------------------------------------ */
  function renderTopologyStage(scope) {
    const D = scope.dashboard;

    /* Initial View: All 23 Projects Displayed as Standalone Icons (Zero Connecting Lines) */
    if (scope.isAll && window.PSS_PROJECTS) {
      const q = uiState.treeQuery.trim().toLowerCase();
      const sf = uiState.projSevFilter;
      const list = window.PSS_PROJECTS.list.filter((p) => {
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.regionLabel.toLowerCase().includes(q) ||
          p.carrier.toLowerCase().includes(q);
        if (!matchQ) return false;
        if (sf === 'critical') return p.dashboard.networkHealth.sev.critical > 0;
        if (sf === 'major') return p.dashboard.networkHealth.sev.major > 0;
        if (sf === 'healthy') return p.highestSev === 'healthy';
        return true;
      });

      const tilesHtml = list
        .map((p) => {
          const s = p.dashboard.networkHealth.sev;
          const sevChip =
            s.critical > 0
              ? '<span class="t11-pt-sev is-crit">CR ' + s.critical + '</span>'
              : s.major > 0
              ? '<span class="t11-pt-sev is-maj">MJ ' + s.major + '</span>'
              : s.minor > 0
              ? '<span class="t11-pt-sev is-min">MN ' + s.minor + '</span>'
              : s.warning > 0
              ? '<span class="t11-pt-sev is-wrn">WR ' + s.warning + '</span>'
              : '<span class="t11-pt-sev is-ok">정상</span>';

          return (
            '<button type="button" class="t11-proj-tile is-' + p.highestSev +
            '" data-t11-select-proj="' + esc(p.id) + '" title="' + esc(p.code + ' · ' + p.name + ' — 클릭하여 사업 토폴로지 열기') + '">' +
            '<div class="t11-pt-top">' +
            '<span class="t11-pt-ico is-' + p.highestSev + '">' +
            ico(p.icon || 'lucide:network', 1.9) +
            '<i class="t11-pt-pulse"></i>' +
            '</span>' +
            '<div class="t11-pt-meta">' +
            '<span class="t11-pt-code">' + esc(p.code) + ' · ' + esc(p.regionLabel) + '</span>' +
            '<strong class="t11-pt-name">' + esc(p.name) + '</strong>' +
            '</div>' +
            '</div>' +
            '<div class="t11-pt-foot">' +
            '<span class="t11-pt-stat">NE ' + p.dashboard.summary.nodes + ' · ' + p.healthyPct + '%</span>' +
            sevChip +
            '</div>' +
            '</button>'
          );
        })
        .join('');

      return (
        '<div class="t4-canvas-wrap" data-t4-canvas>' +
        renderProjectTree(scope) +
        '<div class="t4-topo-viewport is-projects-view">' +
        '<div class="t11-proj-stage">' +
        '<div class="t11-proj-banner">' +
        '<span class="t11-pb-info">사업 아이콘을 클릭하면 해당 사업의 광 토폴로지와 전용 관제 데이터로 전환됩니다</span>' +
        '<span class="t11-pb-cnt">표시 중 <b>' + list.length + '</b> / ' + window.PSS_PROJECTS.list.length + '개 사업</span>' +
        '</div>' +
        '<div class="t11-proj-grid">' +
        (tilesHtml || '<div class="t11-proj-empty">조건에 맞는 사업이 없습니다.</div>') +
        '</div>' +
        '</div>' +
        '</div>' +
        renderFloatingHealth(scope) +
        '</div>'
      );
    }

    /* Project Detail View: Dedicated ROADM/DWDM Node-Graph Topology */
    const activeNodes = scope.topoNodes && scope.topoNodes.length ? scope.topoNodes : TOPO_NODES;
    const activeSpans = scope.topoSpans && scope.topoSpans.length ? scope.topoSpans : TOPO_SPANS;
    const q = uiState.searchQuery.trim().toLowerCase();
    const pf = uiState.pathFilter;
    const selNode = uiState.selectedNode;

    const spansSvg = activeSpans.map((sp) => {
      const dimByPath =
        (pf === 'W' && sp.leg !== 'W') ||
        (pf === 'P' && sp.leg !== 'P') ||
        (pf === 'alert' && !sp.alert);
      const dimByNode = selNode && sp.from !== selNode && sp.to !== selNode;
      const cls =
        't4-span-path ' +
        (sp.leg === 'W' ? 'is-working' : 'is-prot') +
        (sp.alert ? ' is-alert' : '') +
        (dimByPath || dimByNode ? ' is-dim' : '');

      return (
        '<g class="t4-span-g" data-dash="open-rd">' +
        '<path class="' + cls + '" d="' + sp.d + '" fill="none"/>' +
        '<path class="t4-span-hit" d="' + sp.d + '" fill="none"><title>' +
        esc(sp.from + ' ↔ ' + sp.to + ' (' + sp.label + ') — 클릭하여 Routing Display 열기') +
        '</title></path>' +
        '</g>'
      );
    }).join('');

    const portDotsSvg = activeSpans.map((sp) => {
      const dimByPath =
        (pf === 'W' && sp.leg !== 'W') ||
        (pf === 'P' && sp.leg !== 'P') ||
        (pf === 'alert' && !sp.alert);
      const dimByNode = selNode && sp.from !== selNode && sp.to !== selNode;
      const dotCls =
        't4-port-dot ' +
        (sp.alert ? 'is-alert' : sp.leg === 'W' ? 'is-working' : 'is-prot') +
        (dimByPath || dimByNode ? ' is-dim' : '');
      return (
        '<circle class="' + dotCls + '" cx="' + sp.p1[0] + '" cy="' + sp.p1[1] + '" r="3.6"/>' +
        '<circle class="' + dotCls + '" cx="' + sp.p2[0] + '" cy="' + sp.p2[1] + '" r="3.6"/>'
      );
    }).join('');

    const spanLabelsHtml = activeSpans.map((sp) => {
      const dimByPath =
        (pf === 'W' && sp.leg !== 'W') ||
        (pf === 'P' && sp.leg !== 'P') ||
        (pf === 'alert' && !sp.alert);
      const dimByNode = selNode && sp.from !== selNode && sp.to !== selNode;
      return (
        '<button type="button" class="t4-span-pill' +
        (sp.alert ? ' is-alert' : ' is-ok') +
        (dimByPath || dimByNode ? ' is-dim' : '') +
        '" style="left:' + sp.lx + 'px;top:' + sp.ly + 'px" data-dash="open-rd" title="Routing Display 열기">' +
        esc(sp.label) +
        '</button>'
      );
    }).join('');

    const nodesHtml = activeNodes.map((nd) => {
      const matchSearch =
        !q ||
        nd.id.toLowerCase().includes(q) ||
        nd.model.toLowerCase().includes(q) ||
        nd.modules.some((m) => m.name.toLowerCase().includes(q) || m.meta.toLowerCase().includes(q));
      const dimByPath =
        (pf === 'W' && nd.pathRole === 'P') ||
        (pf === 'P' && nd.pathRole === 'W') ||
        (pf === 'alert' && nd.pathRole === 'W');
      const isSelected = selNode === nd.id;
      const dimBySel = selNode && !isSelected;

      return (
        '<div class="t4-node is-' + nd.tone +
        (isSelected ? ' is-selected' : '') +
        (!matchSearch || dimByPath || dimBySel ? ' is-dim' : '') +
        '" style="left:' + nd.x + 'px;top:' + nd.y + 'px" data-t4-node="' + esc(nd.id) + '" role="button" tabindex="0">' +
        '<span class="t4-node-corner is-' + nd.tone +
        '" title="' + esc(nd.tone === 'terminal' ? '종단 ROADM 노드' : nd.tone === 'working' ? 'Working 경로 광증폭기' : 'Protection 경로 광증폭기') +
        '" aria-hidden="true">' +
        (nd.tone === 'terminal' ? ICONS.terminal : ICONS.amp) +
        '</span>' +
        '<div class="t4-node-head">' +
        '<div class="t4-node-titles">' +
        '<div class="t4-node-trow"><strong>' + esc(nd.id) + '</strong><span class="t4-node-badge ' + nd.badgeCls + '">' + esc(nd.badge) + '</span></div>' +
        '<small>' + esc(nd.model) + ' · ' + esc(nd.role) + ' <i>↗</i></small>' +
        '</div>' +
        '</div>' +
        '<div class="t4-node-mods">' +
        nd.modules
          .map(
            (m) =>
              '<div class="t4-mod-chip is-' + m.state + '">' +
              '<span class="t4-mod-plus" title="' + (m.state === 'crit' ? 'Critical' : m.state === 'warn' ? 'Warning' : '정상') + '">' +
              (m.state === 'crit' ? ICONS.stCrit : m.state === 'warn' ? ICONS.stWarn : ICONS.stOk) +
              '</span>' +
              '<span class="t4-mod-copy"><b>' + esc(m.name) + '</b><em>' + esc(m.meta) + ' ↗</em></span>' +
              '</div>'
          )
          .join('') +
        '</div>' +
        '</div>'
      );
    }).join('');

    const zoomPct = Math.round(uiState.zoom * 100);
    const miniSpans = activeSpans.map(
      (sp) => '<path class="rd-mm-line' + (sp.alert ? ' is-alert' : '') + '" data-leg="' + sp.leg + '" d="' + sp.d + '" fill="none"/>'
    ).join('');
    const miniNodes = activeNodes.map(
      (nd) =>
        '<rect class="rd-mm-node is-' + nd.tone + '" x="' + nd.x + '" y="' + nd.y + '" width="208" height="' +
        (nd.modules.length > 2 ? 174 : 136) + '" rx="16"/>'
    ).join('');

    return (
      '<div class="t4-canvas-wrap" data-t4-canvas>' +
      renderProjectTree(scope) +
      /* Zoomable & Pannable Spatial Node-Card Graph */
      '<div class="t4-topo-viewport">' +
      '<div class="t4-topo-scene" style="transform:translate(' + uiState.panX + 'px,' + uiState.panY + 'px) scale(' + uiState.zoom + ')">' +
      '<svg class="t4-topo-svg" viewBox="0 0 1060 410" width="1060" height="410" aria-hidden="true">' +
      spansSvg +
      '</svg>' +
      spanLabelsHtml +
      nodesHtml +
      '<svg class="t4-topo-ports" viewBox="0 0 1060 410" width="1060" height="410" aria-hidden="true">' +
      portDotsSvg +
      '</svg>' +
      '</div>' +

      /* Optical Path OSNR Legend — Anchored Bottom-Left of Topology Canvas */
      '<div class="t4-canvas-badges">' +
      '<button type="button" class="t4-osnr-pill is-w" data-t4-path="W"><i></i>Working · OSNR ' + scope.osnrW + ' dB</button>' +
      '<button type="button" class="t4-osnr-pill is-p" data-t4-path="P"><i></i>Protection · OSNR ' + scope.osnrP + ' dB</button>' +
      (selNode
        ? '<button type="button" class="t4-osnr-pill is-clear" data-t4-node-clear>선택 노드: ' + esc(selNode) + ' ✕</button>'
        : '') +
      '</div>' +

      /* Unified Interactive Overview Minimap + Attached Zoom Footer Bar (Anchored inside .t4-topo-viewport) */
      '<div class="rd-minimap t4-minimap is-visible is-docked" data-t4-minimap aria-label="토폴로지 전체 미니맵 및 확대 제어">' +
      '<div class="rd-mm-canvas t4-mm-canvas" data-t4-mm-canvas style="aspect-ratio:2.45" title="클릭·드래그하여 위치 이동">' +
      '<svg class="rd-mm-svg" viewBox="0 0 1060 410" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      miniSpans + miniNodes +
      '</svg>' +
      '<div class="rd-mm-vp t4-mm-vp"></div>' +
      '</div>' +
      '<div class="t4-mm-zoom">' +
      '<button type="button" data-t4-zoom="out" title="축소" aria-label="축소">' + ICONS.minus + '</button>' +
      '<button type="button" class="t4-zoom-val t4-mm-pct" data-t4-zoom="reset" title="클릭하여 화면 맞춤 (더블클릭)">' + zoomPct + '%</button>' +
      '<button type="button" data-t4-zoom="in" title="확대" aria-label="확대">' + ICONS.plus + '</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      renderFloatingHealth(scope) +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     4. Bottom Collapsible Frosted Glass Analytics Drawer (Image 1 Bottom Panel)
     ------------------------------------------------------------------------ */
  function renderBottomDrawer(D) {
    const alm = D.cards.alm;
    const hw = D.cards.hw;
    const totalAlm = alm.rows.reduce((s, x) => s + x[1], 0) || 1;
    const selSev = uiState.selectedSev;
    const selNode = uiState.selectedNode;

    const sevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)', code: 'Alert' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)', code: 'Warn' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)', code: 'Minor' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)', code: 'Info' }
    };

    const items = alm.rows.map(([k, v]) => ({
      key: k,
      val: v,
      pct: Math.round((v / totalAlm) * 100),
      ...(sevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-warning)', code: k })
    }));

    /* SVG Donut */
    const r = 46;
    const cx = 60;
    const cy = 60;
    const C = 2 * Math.PI * r;
    const gap = 2.6;
    let acc = 0;
    const activeSev = selSev ? items.find((i) => i.key === selSev) : null;

    const arcs = items
      .filter((i) => i.val > 0)
      .map((it) => {
        const seg = (it.val / totalAlm) * C;
        const draw = Math.max(2, seg - gap);
        const off = -acc;
        acc += seg;
        const isSel = selSev === it.key;
        const isDim = selSev && !isSel;
        return (
          '<circle class="ao-arc ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 15 : 12) + '" stroke-dasharray="' + draw.toFixed(2) + ' ' +
          (C - draw).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) +
          '" data-ao-sev="' + esc(it.key) + '"><title>' + esc(it.key) + ': ' + it.val + '건 (' + it.pct + '%)</title></circle>'
        );
      })
      .join('');

    /* Filtered Fault Rows */
    const allAlarms = D.recentAlarms || [];
    const filteredAlarms = allAlarms.filter((a) => {
      if (selSev && a.sev !== selSev) return false;
      if (selNode && a.node !== selNode) return false;
      return true;
    });

    /* Network & Service Status 4 Mini Cards */
    const statusDefs = [
      { key: 'phys', id: 'pcon', label: 'Physical Connections', go: 'pcon' },
      { key: 'conn', id: 'conn', label: 'Connections', go: 'icon' },
      { key: 'inf', id: 'inf', label: 'Infrastructure', go: 'icon' },
      { key: 'svc', id: 'svc', label: 'Services', go: 'scon', hasRd: true }
    ];

    const statusGridHtml =
      '<div class="t4-ns-mini">' +
      statusDefs
        .map((def) => {
          const c = D.cards[def.key];
          const tot = c.of != null ? c.of : c.total;
          const pct = tot ? Math.round((c.total / tot) * 100) : 0;
          const stCls = c.total === 0 ? 'is-healthy' : pct >= 80 ? 'is-fault' : 'is-warning';
          return (
            '<div class="t4-ns-tile ' + stCls + '" data-dash="go" data-v="' + def.go + '" role="button" tabindex="0">' +
            '<div class="t4-ns-top">' +
            '<span class="t4-ns-ico">' + ICONS[def.id] + '</span>' +
            '<b>' + esc(def.label) + '</b>' +
            '<span class="t4-ns-ratio">' + c.total + ' <i>/ ' + tot + '</i></span>' +
            '</div>' +
            '<div class="t4-ns-bot">' +
            '<span class="t4-ns-cause">' + esc(c.rows[0] ? c.rows[0][0] : 'No Alarms') + '</span>' +
            (def.hasRd ? '<button type="button" class="ns-quick-btn" data-dash="open-rd">Routing ↗</button>' : '') +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    /* Hardware Inventory */
    const hwTot = hw.rows.reduce((s, x) => s + x[1], 0) || hw.total || 1;
    const hwSegs = hw.rows
      .map(([name, val], i) => '<div class="hw-seg s-' + ((i % 7) + 1) + '" style="flex:' + val + ' 1 0" data-hw-idx="' + i + '" title="' + esc(name) + ': ' + val + '개"></div>')
      .join('');
    const hwLegend = hw.rows
      .map(
        ([name, val], i) =>
          '<div class="hw-item" data-hw-idx="' + i + '">' +
          '<span class="hw-item-l"><i class="hw-dot s-' + ((i % 7) + 1) + '"></i><span class="hw-name">' + esc(name) + '</span></span>' +
          '<span class="hw-item-r"><b>' + val + '</b><em>' + Math.round((val / hwTot) * 100) + '%</em></span>' +
          '</div>'
      )
      .join('');

    return (
      '<section class="t4-drawer' + (uiState.drawerOpen ? '' : ' is-collapsed') + '" aria-label="하단 실시간 분석 드로어">' +
      '<button type="button" class="t4-drawer-handle" data-t4-toggle-drawer title="' + (uiState.drawerOpen ? '분석 드로어 접기' : '분석 드로어 펼치기') + '">' +
      '<span class="t4-chev" aria-hidden="true">' + (uiState.drawerOpen ? ICONS.chevD : ICONS.chevU) + '</span>' +
      (uiState.drawerOpen ? '' : '<span class="t4-handle-lbl">Alarm Overview · 실시간 장애 · Hardware Inventory 펼치기</span>') +
      '</button>' +

      '<div class="t4-drawer-grid">' +
      /* Col 1: Alarm Overview Donut + Severity Pills */
      '<div class="t4-dcol t4-dcol-alm">' +
      '<div class="t4-dhead"><h4>Alarm Overview</h4><button type="button" class="dp-link" data-dash="go" data-v="fm">전체 ↗</button></div>' +
      '<div class="t4-alm-wrap">' +
      '<div class="t4-donut-box">' +
      '<svg class="ao-donut" viewBox="0 0 120 120" role="img" aria-label="활성 알람 도넛">' +
      '<circle class="ao-track" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke-width="12"/>' +
      '<g transform="rotate(-90 ' + cx + ' ' + cy + ')">' + arcs + '</g>' +
      '</svg>' +
      '<div class="ao-center">' +
      '<strong class="t4-dnum' + (activeSev ? ' ' + activeSev.cls : '') + '">' + (activeSev ? activeSev.val : alm.total) + '</strong>' +
      '<span class="t4-dlbl">' + esc(activeSev ? activeSev.key : 'Alarms') + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="t4-sev-list">' +
      items
        .map(
          (it) =>
            '<button type="button" class="t4-sev-row' + (selSev === it.key ? ' is-selected' : '') + (selSev && selSev !== it.key ? ' is-dim' : '') +
            '" data-ao-sev="' + esc(it.key) + '">' +
            '<i style="background:' + it.token + '"></i><span>' + esc(it.key) + '</span><b>' + it.val + '</b><em>' + it.pct + '%</em>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +
      '</div>' +

      /* Col 2: Borderless Real-Time Fault Table ↔ Network & Service Status (Image 1 Service Overview Style) */
      '<div class="t4-dcol t4-dcol-mid">' +
      '<div class="t4-dhead">' +
      '<div class="t4-dtab-group" role="tablist">' +
      '<button type="button" role="tab" class="t4-dtab" data-t4-dtab="faults" aria-selected="' + (uiState.drawerTab === 'faults' ? 'true' : 'false') + '">실시간 장애 (' + filteredAlarms.length + ')</button>' +
      '<button type="button" role="tab" class="t4-dtab" data-t4-dtab="status" aria-selected="' + (uiState.drawerTab === 'status' ? 'true' : 'false') + '">Network &amp; Service (4)</button>' +
      '</div>' +
      (selSev || selNode
        ? '<button type="button" class="nh-clear-filter" data-t4-clear-all>필터 해제 ✕</button>'
        : '<span class="t4-dhint">도넛·노드 클릭 시 자동 필터</span>') +
      '</div>' +
      (uiState.drawerTab === 'faults'
        ? '<div class="t4-fault-table">' +
          '<div class="t4-ft-head"><span>Node</span><span>Port</span><span>Description</span><span>Status</span><span>Time</span></div>' +
          '<div class="t4-ft-body">' +
          (filteredAlarms.length
            ? filteredAlarms
                .map((a) => {
                  const sm = sevMeta[a.sev] || { cls: 'is-wrn', code: a.sev };
                  return (
                    '<button type="button" class="t4-ft-row" data-dash="go" data-v="fm">' +
                    '<b>' + esc(a.node) + '</b>' +
                    '<span class="m">' + esc(a.port) + '</span>' +
                    '<span class="t4-ft-desc">' + esc(a.desc) + '</span>' +
                    '<span class="t4-pill-sev ' + sm.cls + '">' + esc(sm.code) + '</span>' +
                    '<span class="t4-ft-tm">' + esc(a.time) + '</span>' +
                    '</button>'
                  );
                })
                .join('')
            : '<div class="t4-ft-empty">선택한 조건에 해당하는 경보가 없습니다.</div>') +
          '</div></div>'
        : statusGridHtml) +
      '</div>' +

      /* Col 3: Hardware Inventory */
      '<div class="t4-dcol t4-dcol-hw hw-card">' +
      '<div class="t4-dhead"><h4>Hardware Inventory</h4><button type="button" class="dp-link" data-dash="go" data-v="hwinv">' + hw.total + '개 ↗</button></div>' +
      '<div class="hw-bar">' + hwSegs + '</div>' +
      '<div class="t4-hw-legend">' + hwLegend + '</div>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     5. Aggregation Standard & Dev Team API Verification Modal (Preserved)
     ------------------------------------------------------------------------ */
  function openSpecModal() {
    const scope = getActiveScope();
    const nh = scope.dashboard.networkHealth;
    const taxRows = nh.taxonomy
      .map(([en, ko, desc]) => '<tr><td><b>' + esc(en) + '</b></td><td>' + esc(ko) + '</td><td>' + esc(desc) + '</td></tr>')
      .join('');
    const checkItems = nh.devChecklist
      .map((item, idx) => '<li><span class="spec-num">' + (idx + 1) + '</span><span>' + esc(item) + '</span></li>')
      .join('');

    const body =
      '<div class="nh-spec-modal">' +
      '<p class="nh-spec-lead">전체 관제 대상 대비 정상·Critical·Major·Minor·Warning·미확인 비율을 산정하기 위한 상태 분류 기준 및 개발팀 확인 항목입니다.</p>' +
      '<h5>1. 관제 대상 상태 집계 기준 (Status Taxonomy)</h5>' +
      '<div class="cntw"><table class="cnt"><thead><tr><th>Status</th><th>구분</th><th>집계 기준</th></tr></thead><tbody>' +
      taxRows +
      '</tbody></table></div>' +
      '<h5>2. 개발팀 데이터 수집·집계 가능 여부 확인 항목</h5>' +
      '<ol class="nh-dev-list">' + checkItems + '</ol>' +
      '</div>';

    if (window.PSSApp && window.PSSApp.modal) {
      window.PSSApp.modal(
        'Network Health 집계 기준 및 개발팀 API 확인 항목',
        body,
        [['닫기', () => window.PSSApp.closeModal()]],
        780
      );
    }
  }

  /* ------------------------------------------------------------------------
     Main View Renderer
     ------------------------------------------------------------------------ */
  function viewDash(updatedTimeText) {
    const scope = getActiveScope();
    const D = scope.dashboard;
    const ts = updatedTimeText || D.updatedAt;
    syncHeaderAlarms(scope);

    return (
      '<div class="dash t4-dash t11-dash' +
      (uiState.healthOpen ? '' : ' is-health-closed') +
      (uiState.treeOpen ? '' : ' is-tree-closed') +
      (scope.isAll ? ' is-all-projects' : ' is-project-detail') +
      '">' +
      renderTopStrip(scope, ts) +
      '<div class="t4-spatial-shell">' +
      renderTopologyStage(scope) +
      renderBottomDrawer(D) +
      '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     Event Binding (Click, Search, Wheel Zoom, Drag-to-Pan, Hover Sync)
     ------------------------------------------------------------------------ */
  let activeRerender = null;

  function bindDashEvents(container) {
    if (!container || container.dataset.dashBound) return;
    container.dataset.dashBound = '1';

    function updateDashMinimap() {
      const vpEl = container.querySelector('.t4-topo-viewport');
      const scene = container.querySelector('.t4-topo-scene');
      const mm = container.querySelector('[data-t4-minimap]');
      const vpBox = container.querySelector('.t4-mm-vp');
      const pctEl = container.querySelector('.t4-mm-pct');
      if (!vpEl || !scene || !mm || !vpBox) return;

      const vpRect = vpEl.getBoundingClientRect();
      const scRect = scene.getBoundingClientRect();
      if (!scRect.width || !scRect.height || !vpRect.width || !vpRect.height) return;

      const padL = parseFloat(getComputedStyle(vpEl).paddingLeft) || 0;
      const visLeftPx = vpRect.left + padL;
      const visWidthPx = Math.max(120, vpRect.width - padL);
      const clipped =
        scRect.left < visLeftPx - 6 ||
        scRect.right > vpRect.right + 6 ||
        scRect.top < vpRect.top - 6 ||
        scRect.bottom > vpRect.bottom + 6;

      mm.classList.add('is-visible');
      if (pctEl) pctEl.textContent = Math.round(uiState.zoom * 100) + '%';

      const visL = Math.max(0, Math.min(0.92, (visLeftPx - scRect.left) / scRect.width));
      const visT = Math.max(0, Math.min(0.88, (vpRect.top - scRect.top) / scRect.height));
      const visW = Math.max(0.12, Math.min(1 - visL, visWidthPx / scRect.width));
      const visH = Math.max(0.16, Math.min(1 - visT, vpRect.height / scRect.height));

      vpBox.style.left = (visL * 100).toFixed(2) + '%';
      vpBox.style.top = (visT * 100).toFixed(2) + '%';
      vpBox.style.width = (visW * 100).toFixed(2) + '%';
      vpBox.style.height = (visH * 100).toFixed(2) + '%';
    }

    function rerender() {
      const activeTreeSearch = container.querySelector('[data-t11-tree-search]');
      const treeHadFocus = activeTreeSearch && document.activeElement === activeTreeSearch;
      const treeSelPos = treeHadFocus ? activeTreeSearch.selectionStart : null;
      const activeSearch = container.querySelector('[data-t4-search]');
      const hadFocus = activeSearch && document.activeElement === activeSearch;
      const selPos = hadFocus ? activeSearch.selectionStart : null;
      container.innerHTML = viewDash(window.PSS_MOCK.dashboard.updatedAt);
      if (treeHadFocus) {
        const nextTreeInp = container.querySelector('[data-t11-tree-search]');
        if (nextTreeInp) {
          nextTreeInp.focus();
          if (treeSelPos != null) nextTreeInp.setSelectionRange(treeSelPos, treeSelPos);
        }
      } else if (hadFocus) {
        const nextInp = container.querySelector('[data-t4-search]');
        if (nextInp) {
          nextInp.focus();
          if (selPos != null) nextInp.setSelectionRange(selPos, selPos);
        }
      }
      activeRerender = rerender;
      requestAnimationFrame(() => {
        if (!uiState.userAdjustedZoom) fitTopologyToViewport();
        else updateDashMinimap();
      });
    }

    function clampPan() {
      const vpEl = container.querySelector('.t4-topo-viewport');
      if (!vpEl) return;
      const vpRect = vpEl.getBoundingClientRect();
      if (!vpRect.width || !vpRect.height) return;
      const cs = getComputedStyle(vpEl);
      const padL = parseFloat(cs.paddingLeft) || 0;
      const padR = parseFloat(cs.paddingRight) || 0;
      const visW = Math.max(160, vpRect.width - padL - padR);
      const visH = Math.max(120, vpRect.height);
      const sceneW = 1060 * uiState.zoom;
      const sceneH = 410 * uiState.zoom;
      const maxX = Math.max(28, Math.abs(sceneW - visW) / 2 + (sceneW > visW ? 36 : 0));
      const maxY = Math.max(28, Math.abs(sceneH - visH) / 2 + (sceneH > visH ? 36 : 0));
      uiState.panX = Math.max(-maxX, Math.min(maxX, uiState.panX));
      uiState.panY = Math.max(-maxY, Math.min(maxY, uiState.panY));
    }

    function applyTransformLive() {
      clampPan();
      const scene = container.querySelector('.t4-topo-scene');
      if (scene) {
        scene.style.transform =
          'translate(' + Math.round(uiState.panX) + 'px,' + Math.round(uiState.panY) + 'px) scale(' + uiState.zoom.toFixed(3) + ')';
      }
      const zVal = container.querySelector('.t4-zoom-val');
      if (zVal) zVal.textContent = Math.round(uiState.zoom * 100) + '%';
      updateDashMinimap();
    }

    function computeFitZoom() {
      const vpEl = container.querySelector('.t4-topo-viewport');
      if (!vpEl) return uiState.zoom;
      const vpRect = vpEl.getBoundingClientRect();
      if (!vpRect.width || !vpRect.height) return uiState.zoom;
      const cs = getComputedStyle(vpEl);
      const padL = parseFloat(cs.paddingLeft) || 0;
      const padR = parseFloat(cs.paddingRight) || 0;
      const isNarrow = window.innerWidth < 1200;
      const availW = Math.max(200, vpRect.width - padL - padR - (isNarrow ? 16 : 24));
      const availH = Math.max(140, vpRect.height - (isNarrow ? 54 : 56));
      const fit = Math.min(availW / 1060, availH / 410);
      return Math.max(0.28, Math.min(1.08, fit));
    }

    function fitTopologyToViewport() {
      uiState.zoom = computeFitZoom();
      uiState.panX = 0;
      uiState.panY = window.innerWidth < 1200 ? -16 : -8;
      applyTransformLive();
    }

    activeRerender = rerender;
    requestAnimationFrame(() => {
      if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      else updateDashMinimap();
    });

    if (window.__t10DashResizeHandler) {
      window.removeEventListener('resize', window.__t10DashResizeHandler);
    }
    window.__t10DashResizeHandler = () => {
      if (!document.body.contains(container)) return;
      if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      else updateDashMinimap();
    };
    window.addEventListener('resize', window.__t10DashResizeHandler);

    container.addEventListener('input', (e) => {
      const treeInp = e.target.closest('[data-t11-tree-search]');
      if (treeInp) {
        uiState.treeQuery = treeInp.value;
        rerender();
        return;
      }
      const inp = e.target.closest('[data-t4-search]');
      if (!inp) return;
      uiState.searchQuery = inp.value;
      rerender();
    });

    container.addEventListener('click', (e) => {
      const projBtn = e.target.closest('[data-t11-select-proj]');
      if (projBtn) {
        const nextId = projBtn.dataset.t11SelectProj || null;
        uiState.selectedProject = nextId;
        uiState.selectedNode = null;
        uiState.selectedSev = null;
        uiState.pathFilter = 'all';
        uiState.userAdjustedZoom = false;
        rerender();
        return;
      }

      if (e.target.closest('[data-t11-tree-toggle]')) {
        uiState.treeOpen = !uiState.treeOpen;
        uiState.userAdjustedZoom = false;
        rerender();
        return;
      }

      const grpBtn = e.target.closest('[data-t11-group-toggle]');
      if (grpBtn) {
        const gid = grpBtn.dataset.t11GroupToggle;
        uiState.collapsedGroups[gid] = !uiState.collapsedGroups[gid];
        rerender();
        return;
      }

      const pfBtn = e.target.closest('[data-t11-proj-filter]');
      if (pfBtn) {
        uiState.projSevFilter = pfBtn.dataset.t11ProjFilter || 'all';
        rerender();
        return;
      }

      if (e.target.closest('[data-dash="refresh"]')) {
        const now = new Date().toLocaleTimeString('ko-KR');
        window.PSS_MOCK.dashboard.updatedAt = now;
        rerender();
        if (window.PSSApp) window.PSSApp.toast('Spatial Dashboard 갱신 완료 (' + now + ')');
        return;
      }

      if (e.target.closest('[data-dash="spec"]')) {
        openSpecModal();
        return;
      }

      if (e.target.closest('[data-dash="open-rd"]')) {
        e.stopPropagation();
        const firstSvc = window.PSS_MOCK.services.rows[0];
        if (firstSvc && window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute) {
          window.PSSRoutingDisplay.showRoute(firstSvc);
        }
        return;
      }

      if (e.target.closest('[data-t4-toggle-drawer]')) {
        uiState.drawerOpen = !uiState.drawerOpen;
        rerender();
        return;
      }

      const dtab = e.target.closest('[data-t4-dtab]');
      if (dtab) {
        uiState.drawerTab = dtab.dataset.t4Dtab;
        rerender();
        return;
      }

      const pathBtn = e.target.closest('[data-t4-path]');
      if (pathBtn) {
        const p = pathBtn.dataset.t4Path;
        uiState.pathFilter = uiState.pathFilter === p && p !== 'all' ? 'all' : p;
        rerender();
        return;
      }

      if (e.target.closest('[data-t4-node-clear]')) {
        uiState.selectedNode = null;
        rerender();
        return;
      }

      if (e.target.closest('[data-t4-clear-all]')) {
        uiState.selectedNode = null;
        uiState.selectedSev = null;
        rerender();
        return;
      }

      const nodeEl = e.target.closest('[data-t4-node]');
      if (nodeEl) {
        const id = nodeEl.dataset.t4Node;
        uiState.selectedNode = uiState.selectedNode === id ? null : id;
        if (uiState.selectedNode) {
          uiState.drawerOpen = true;
          uiState.drawerTab = 'faults';
        }
        rerender();
        return;
      }

      const zBtn = e.target.closest('[data-t4-zoom]');
      if (zBtn) {
        const act = zBtn.dataset.t4Zoom;
        if (act === 'in') {
          uiState.userAdjustedZoom = true;
          uiState.zoom = Math.min(2.2, uiState.zoom * 1.15);
          applyTransformLive();
        } else if (act === 'out') {
          uiState.userAdjustedZoom = true;
          uiState.zoom = Math.max(0.28, uiState.zoom / 1.15);
          applyTransformLive();
        } else {
          uiState.userAdjustedZoom = false;
          fitTopologyToViewport();
        }
        return;
      }

      const fBtn = e.target.closest('[data-nh-filter]');
      if (fBtn) {
        const key = fBtn.dataset.nhFilter;
        uiState.statusFilter = key === 'clear' || uiState.statusFilter === key ? null : key;
        rerender();
        return;
      }

      const sevBtn = e.target.closest('[data-ao-sev]');
      if (sevBtn) {
        const key = sevBtn.dataset.aoSev;
        uiState.selectedSev = uiState.selectedSev === key ? null : key;
        uiState.drawerTab = 'faults';
        rerender();
        return;
      }

      const go = e.target.closest('[data-dash="go"]');
      if (go && go.dataset.v && window.PSSApp && window.PSSApp.openView) {
        window.PSSApp.openView(go.dataset.v);
      }
    });

    /* Topology Canvas Wheel Zoom & Drag-to-Pan */
    container.addEventListener(
      'wheel',
      (e) => {
        const vp = e.target.closest('.t4-topo-viewport');
        if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-minimap]')) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
        uiState.userAdjustedZoom = true;
        uiState.zoom = Math.max(0.28, Math.min(2.2, uiState.zoom * factor));
        applyTransformLive();
      },
      { passive: false }
    );

    let panDrag = null;
    let mmDrag = null;

    function panToMinimapPoint(mmCanvas, clientX, clientY) {
      const mmRect = mmCanvas.getBoundingClientRect();
      if (!mmRect.width || !mmRect.height) return;
      const rx = Math.max(0, Math.min(1, (clientX - mmRect.left) / mmRect.width));
      const ry = Math.max(0, Math.min(1, (clientY - mmRect.top) / mmRect.height));
      uiState.panX = (0.5 - rx) * 1060 * uiState.zoom;
      uiState.panY = (0.5 - ry) * 410 * uiState.zoom;
      applyTransformLive();
    }

    let suppressNextTopoClick = false;

    container.addEventListener(
      'click',
      (e) => {
        if (!suppressNextTopoClick) return;
        suppressNextTopoClick = false;
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );

    container.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || pinch) return;
      const mmCanvas = e.target.closest('[data-t4-mm-canvas]');
      if (mmCanvas) {
        e.preventDefault();
        e.stopPropagation();
        mmDrag = { id: e.pointerId, el: mmCanvas };
        try { mmCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        panToMinimapPoint(mmCanvas, e.clientX, e.clientY);
        return;
      }
      const vp = e.target.closest('.t4-topo-viewport');
      if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-minimap]')) return;
      const onInteractive = !!(e.target.closest('[data-t4-node]') || e.target.closest('button'));
      panDrag = {
        x: e.clientX,
        y: e.clientY,
        px: uiState.panX,
        py: uiState.panY,
        id: e.pointerId,
        vp,
        moved: false,
        threshold: onInteractive ? 6 : 0
      };
      if (!onInteractive) {
        vp.classList.add('is-panning');
        try { vp.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    container.addEventListener('pointermove', (e) => {
      if (mmDrag && e.pointerId === mmDrag.id) {
        panToMinimapPoint(mmDrag.el, e.clientX, e.clientY);
        return;
      }
      if (!panDrag || e.pointerId !== panDrag.id) return;
      const dx = e.clientX - panDrag.x;
      const dy = e.clientY - panDrag.y;
      if (!panDrag.moved) {
        if (Math.hypot(dx, dy) < panDrag.threshold) return;
        panDrag.moved = true;
        panDrag.vp.classList.add('is-panning');
        try { panDrag.vp.setPointerCapture(e.pointerId); } catch (_) {}
      }
      uiState.userAdjustedZoom = true;
      uiState.panX = panDrag.px + dx;
      uiState.panY = panDrag.py + dy;
      applyTransformLive();
    });

    const endPan = (e) => {
      if (mmDrag && e.pointerId === mmDrag.id) {
        try { mmDrag.el.releasePointerCapture(e.pointerId); } catch (_) {}
        mmDrag = null;
        return;
      }
      if (!panDrag || e.pointerId !== panDrag.id) return;
      if (panDrag.moved && panDrag.threshold > 0) {
        suppressNextTopoClick = true;
        setTimeout(() => {
          suppressNextTopoClick = false;
        }, 60);
      }
      panDrag.vp.classList.remove('is-panning');
      try { panDrag.vp.releasePointerCapture(e.pointerId); } catch (_) {}
      panDrag = null;
    };
    container.addEventListener('pointerup', endPan);
    container.addEventListener('pointercancel', endPan);

    let pinch = null;
    const touchMetrics = (t1, t2) => ({
      dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1,
      midX: (t1.clientX + t2.clientX) / 2,
      midY: (t1.clientY + t2.clientY) / 2
    });

    container.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 2) return;
        const vp =
          (e.touches[0].target && e.touches[0].target.closest('.t4-topo-viewport')) ||
          (e.target && e.target.closest('.t4-topo-viewport'));
        if (!vp || vp.classList.contains('is-projects-view')) return;
        if (panDrag) {
          panDrag.vp.classList.remove('is-panning');
          try { panDrag.vp.releasePointerCapture(panDrag.id); } catch (_) {}
          panDrag = null;
        }
        const m = touchMetrics(e.touches[0], e.touches[1]);
        pinch = {
          dist: m.dist,
          midX: m.midX,
          midY: m.midY,
          zoom: uiState.zoom,
          panX: uiState.panX,
          panY: uiState.panY,
          vp
        };
      },
      { passive: true }
    );

    container.addEventListener(
      'touchmove',
      (e) => {
        if (!pinch || e.touches.length !== 2) return;
        e.preventDefault();
        const m = touchMetrics(e.touches[0], e.touches[1]);
        const minZ = window.innerWidth < 768 ? 0.28 : 0.45;
        const nextZoom = Math.max(minZ, Math.min(2.2, pinch.zoom * (m.dist / pinch.dist)));
        const rect = pinch.vp.getBoundingClientRect();
        const cx = pinch.midX - (rect.left + rect.width / 2);
        const cy = pinch.midY - (rect.top + rect.height / 2);
        const ratio = nextZoom / pinch.zoom;
        uiState.userAdjustedZoom = true;
        uiState.zoom = nextZoom;
        uiState.panX = pinch.panX * ratio + (m.midX - pinch.midX) + cx * (1 - ratio);
        uiState.panY = pinch.panY * ratio + (m.midY - pinch.midY) + cy * (1 - ratio);
        applyTransformLive();
      },
      { passive: false }
    );

    const endPinch = (e) => {
      if (e.touches && e.touches.length >= 2) return;
      pinch = null;
    };
    container.addEventListener('touchend', endPinch, { passive: true });
    container.addEventListener('touchcancel', endPinch, { passive: true });

    container.addEventListener('dblclick', (e) => {
      const vp = e.target.closest('.t4-topo-viewport');
      if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-node]') || e.target.closest('[data-t4-minimap]')) return;
      uiState.userAdjustedZoom = false;
      fitTopologyToViewport();
    });

    /* Hardware Inventory Bar ↔ Legend synchronized hover highlight */
    container.addEventListener('mouseover', (e) => {
      const el = e.target.closest('[data-hw-idx]');
      if (!el) return;
      const idx = el.dataset.hwIdx;
      const card = el.closest('.hw-card');
      if (!card) return;
      card.querySelectorAll('[data-hw-idx]').forEach((node) => {
        node.classList.toggle('is-hl', node.dataset.hwIdx === idx);
        node.classList.toggle('is-muted', node.dataset.hwIdx !== idx);
      });
    });

    container.addEventListener('mouseout', (e) => {
      const el = e.target.closest('[data-hw-idx]');
      if (!el) return;
      const card = el.closest('.hw-card');
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget) && e.relatedTarget.closest('[data-hw-idx]')) return;
      card.querySelectorAll('[data-hw-idx]').forEach((node) => {
        node.classList.remove('is-hl', 'is-muted');
      });
    });
  }

  function setSearch(q) {
    uiState.searchQuery = String(q == null ? '' : q);
    if (typeof activeRerender === 'function') activeRerender();
  }

  function focusNode(nodeId) {
    uiState.selectedNode = nodeId || null;
    uiState.searchQuery = '';
    if (uiState.selectedNode) {
      uiState.drawerOpen = true;
      uiState.drawerTab = 'faults';
    }
    if (typeof activeRerender === 'function') activeRerender();
  }

  window.PSSDashboard = {
    viewDash,
    skinBars,
    bindDashEvents,
    openSpecModal,
    setSearch,
    focusNode
  };
})();
