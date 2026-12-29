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

  const DRAWER_DEFAULT_H = 200;
  const DRAWER_MIN_H = 52;
  const DRAWER_OVERLAY_THRESHOLD = 240;
  let introPlayed = false;
  let activeTopoMorphRaf = 0;

  function computeTopoLayout(nodes, spans, expandedId, recentAlarms, expandAll) {
    const pos = {};
    nodes.forEach((n) => {
      pos[n.id] = { x: n.x, y: n.y, dx: 0, dy: 0 };
    });

    const cards = [];

    if (expandAll && nodes.length) {
      const isFour = nodes.length <= 4;
      const w = isFour ? 224 : 204;
      const h = isFour ? 196 : 188;
      nodes.forEach((n) => {
        const isHub = !!n.hub || n.tone === 'working';
        const startBox = isHub ? 64 : 54;
        let x = Math.round(n.x - w / 2);
        let y = Math.round(n.y - h / 2);
        if (isFour) {
          if (n.x < 300) { x = 0; y = 112; }
          else if (n.x > 760) { x = 836; y = 112; }
          else if (n.y < 140) { x = 418; y = -36; }
          else { x = 418; y = 236; }
        } else {
          if (n.x < 220) { x = -12; y = 104; }
          else if (n.x < 430) { x = 208; y = -28; }
          else if (n.x < 630) { x = 428; y = 104; }
          else if (n.x < 830) { x = 648; y = 228; }
          else { x = 868; y = 104; }
        }
        const cx = Math.round(x + w / 2);
        const cy = Math.round(y + h / 2);
        pos[n.id] = { x: cx, y: cy, dx: cx - n.x, dy: cy - n.y };
        cards.push({
          id: n.id,
          x,
          y,
          w,
          h,
          cx,
          cy,
          startX: Math.round(n.x - startBox / 2),
          startY: Math.round(n.y - startBox / 2),
          startBox,
          compact: true
        });
      });
    } else {
      const exp = expandedId ? nodes.find((n) => n.id === expandedId) : null;
      if (exp) {
        const isHub = !!exp.hub || exp.tone === 'working';
        const startBox = isHub ? 64 : 54;
        const nodeAlarms = (recentAlarms || []).filter((a) => a.node === exp.id);
        const w = 276;
        const modCount = (exp.modules || []).length;
        const almRows = Math.min(nodeAlarms.length, 4);
        const h = Math.round(Math.min(264, Math.max(194, 118 + modCount * 27 + (almRows ? almRows * 22 : 20))));

        // Stretch smoothly inward from the clicked node toward open canvas center
        const rawCx = exp.x + (530 - exp.x) * 0.14;
        const rawCy = exp.y + (205 - exp.y) * 0.28;
        const cx = Math.round(Math.max(w / 2 + 22, Math.min(1060 - w / 2 - 22, rawCx)));
        const cy = Math.round(Math.max(h / 2 + 16, Math.min(410 - h / 2 - 16, rawCy)));

        pos[exp.id] = { x: cx, y: cy, dx: cx - exp.x, dy: cy - exp.y };
        cards.push({
          id: exp.id,
          x: Math.round(cx - w / 2),
          y: Math.round(cy - h / 2),
          w,
          h,
          cx,
          cy,
          startX: Math.round(exp.x - startBox / 2),
          startY: Math.round(exp.y - startBox / 2),
          startBox,
          compact: false
        });

        // Elastic repulsion for neighbor nodes so the topology adapts around the stretched box
        const clearX = w / 2 + 94;
        const clearY = h / 2 + 68;
        nodes.forEach((n) => {
          if (n.id === exp.id) return;
          const vx = n.x - cx;
          const vy = n.y - cy;
          if (Math.abs(vx) < clearX && Math.abs(vy) < clearY) {
            const signX = vx === 0 ? (n.x >= 530 ? 1 : -1) : Math.sign(vx);
            const pushX = (clearX - Math.abs(vx)) * 0.94;
            let pushY = 0;
            if (Math.abs(vy) < 92) {
              const signY = vy === 0 ? (n.y >= 205 ? 1 : -1) : Math.sign(vy);
              pushY = signY * (92 - Math.abs(vy)) * 0.34;
            }
            const nx = Math.round(Math.max(66, Math.min(994, n.x + signX * pushX)));
            const ny = Math.round(Math.max(54, Math.min(352, n.y + pushY)));
            pos[n.id] = { x: nx, y: ny, dx: nx - n.x, dy: ny - n.y };
          }
        });
      }
    }

    const card = cards.length === 1 ? cards[0] : null;
    const spanPos = {};
    spans.forEach((sp) => {
      const p1 = pos[sp.from] || { x: sp.p1[0], y: sp.p1[1], dx: 0, dy: 0 };
      const p2 = pos[sp.to] || { x: sp.p2[0], y: sp.p2[1], dx: 0, dy: 0 };
      let lx = Math.round(sp.lx + (p1.dx + p2.dx) * 0.5);
      let ly = Math.round(sp.ly + (p1.dy + p2.dy) * 0.5);
      if (card) {
        const padX = card.w / 2 + 52;
        const padY = card.h / 2 + 18;
        if (Math.abs(lx - card.cx) < padX && Math.abs(ly - card.cy) < padY) {
          const above = ly <= card.cy;
          ly = above
            ? Math.max(20, card.y - 18)
            : Math.min(390, card.y + card.h + 18);
        }
      }
      spanPos[sp.id] = { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, lx, ly };
    });

    return { pos, card, cards, spanPos };
  }

  const uiState = {
    statusFilter: null,   // null | 'healthy' | 'warning' | 'fault' | 'unknown'
    selectedSev: null,    // null | 'Critical' | 'Major' | 'Minor' | 'Warning'
    pathFilter: 'all',    // 'all' | 'W' | 'P'
    alertOnly: false,     // 광파워 주의만 보기 토글 (AND with pathFilter)
    selectedNode: null,   // null | 'TEST-A' | 'ILA-A' | ...
    expandAllNodes: false, // expand all topology nodes simultaneously
    collapsedNodes: {},   // { 'TEST-A': true, ... }
    searchQuery: '',
    healthOpen: true,
    drawerOpen: true,
    drawerHeight: DRAWER_DEFAULT_H,
    drawerTab: 'faults',  // 'faults' | 'status'
    zoom: window.innerWidth < 1200 ? Math.max(0.28, Math.min(0.95, (window.innerWidth - 16) / 1060)) : window.innerWidth < 1520 ? 0.7 : window.innerWidth < 1780 ? 0.78 : 0.86,
    panX: 0,
    panY: 0,
    userAdjustedZoom: false,
    // Type 11 Multi-Project Tree & Scope State (Tree always visible)
    selectedProject: null, // null = All 23 Projects overview, or 'prj-01'..'prj-23'
    treeQuery: '',
    collapsedGroups: {},
    projSevFilter: 'all',  // 'all' | 'critical' | 'major' | 'minor' | 'warning' | 'healthy'
    projSort: 'sev',       // 'sev' | 'count' | 'name'
    openDropdown: null,    // null | 'proj-status' | 'proj-sort' | 'path-select'
    faultSevs: [],         // multi-select OR severity filter for bottom fault list only
    faultLosOnly: false,   // Condition: LOS toggle (AND with severity + search)
    faultQuery: ''         // live filter inside bottom fault table
  };

  /* Condition: LOS matcher — Condition code priority; fallback to LOS word or Loss of Signal in description when code missing */
  function isLosAlarm(a) {
    if (!a) return false;
    const code = a.cond != null ? String(a.cond).trim() : '';
    if (code) return /^LOS$/i.test(code) || /\bLOS\b/i.test(code);
    const desc = a.desc != null ? String(a.desc) : '';
    return /\bLOS\b/i.test(desc) || /Loss\s+of\s+Signal/i.test(desc);
  }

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

  /* Dynamically compute severity counts & total directly from recentAlarms (1 row = 1 alarm) */
  function computeAlarmSummary(alarms) {
    if (window.PSS_PROJECTS && window.PSS_PROJECTS.countAlarmsBySeverity) {
      return window.PSS_PROJECTS.countAlarmsBySeverity(alarms);
    }
    const c = { Critical: 0, Major: 0, Minor: 0, Warning: 0 };
    (alarms || []).forEach((a) => {
      if (a && c[a.sev] != null) c[a.sev] += 1;
    });
    return {
      Critical: c.Critical,
      Major: c.Major,
      Minor: c.Minor,
      Warning: c.Warning,
      total: c.Critical + c.Major + c.Minor + c.Warning
    };
  }

  function syncHeaderAlarms(updatedTs) {
    const bLive = document.getElementById('bLive');
    const timeEl = document.getElementById('t11TopTime');
    if (timeEl) {
      const ts = updatedTs || (window.PSS_MOCK && window.PSS_MOCK.dashboard && window.PSS_MOCK.dashboard.updatedAt) || '';
      if (ts) timeEl.textContent = String(ts);
    }
    if (!bLive) return;
    const globalScope =
      window.PSS_PROJECTS && window.PSS_PROJECTS.getGlobalAggregate
        ? window.PSS_PROJECTS.getGlobalAggregate()
        : null;
    const globalAlarms =
      (globalScope && globalScope.dashboard && globalScope.dashboard.recentAlarms) ||
      (window.PSS_MOCK && window.PSS_MOCK.dashboard && window.PSS_MOCK.dashboard.recentAlarms) ||
      [];
    const counts = computeAlarmSummary(globalAlarms);
    const totalProjects = window.PSS_PROJECTS && window.PSS_PROJECTS.list ? window.PSS_PROJECTS.list.length : 23;

    const oldTag = bLive.querySelector('.t11-global-tag');
    if (oldTag && oldTag.remove) oldTag.remove();

    const setCnt = (cls, label, val) => {
      const el = bLive.querySelector('.ac.' + cls);
      if (!el) return;
      el.textContent = String(val);
      el.title = label + ' ' + fmtNum(val) + '건 (전체 ' + totalProjects + '개 사업)';
    };
    setCnt('cr', 'Critical', counts.Critical);
    setCnt('mj', 'Major', counts.Major);
    setCnt('mn', 'Minor', counts.Minor);
    setCnt('wr', 'Warning', counts.Warning);

    bLive.dataset.sig = [counts.Critical, counts.Major, counts.Minor, counts.Warning].join(',');
    bLive.title =
      '전체 ' + totalProjects + '개 사업 글로벌 활성 장애 (총 ' + fmtNum(counts.total) + '건 · 사업 선택과 무관하게 전체 기준 유지)\n' +
      'Critical ' + counts.Critical + ' · Major ' + counts.Major + ' · Minor ' + counts.Minor + ' · Warning ' + counts.Warning + '\n' +
      '누르면 Fault Management 열기';
  }

  function refreshDashboard() {
    const now = new Date().toLocaleTimeString('ko-KR');
    if (window.PSS_MOCK && window.PSS_MOCK.dashboard) {
      window.PSS_MOCK.dashboard.updatedAt = now;
    }
    syncHeaderAlarms(now);
    if (typeof activeRerender === 'function') activeRerender();
    if (window.PSSApp && window.PSSApp.toast) {
      window.PSSApp.toast('대시보드 갱신 완료 (' + now + ')');
    }
    return now;
  }

  function bindHeaderRefresh() {
    const btn = document.getElementById('t11TopRefresh');
    if (!btn || (btn.dataset && btn.dataset.t11RefreshBound)) return;
    if (btn.dataset) btn.dataset.t11RefreshBound = '1';
    if (typeof btn.addEventListener === 'function') {
      btn.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        refreshDashboard();
      });
    }
  }

  function renderCustomSelect(id, curVal, options, ariaLabel) {
    const isOpen = uiState.openDropdown === id;
    const active = options.find((o) => o.value === curVal) || options[0];
    return (
      '<div class="t11-dd' + (isOpen ? ' is-open' : '') + '" data-t11-dd="' + esc(id) + '">' +
      '<button type="button" class="t11-dd-trigger" data-t11-dd-toggle="' + esc(id) + '" aria-haspopup="listbox" aria-expanded="' + isOpen + '" aria-label="' + esc(ariaLabel) + '">' +
      (active.dotCls ? '<i class="t11-dd-dot ' + active.dotCls + '" aria-hidden="true"></i>' : '') +
      '<span class="t11-dd-val">' + esc(active.label) + '</span>' +
      '<span class="t11-dd-chev" aria-hidden="true">' + ICONS.chevD + '</span>' +
      '</button>' +
      (isOpen
        ? '<div class="t11-dd-menu" role="listbox" aria-label="' + esc(ariaLabel) + '">' +
          options
            .map((o) => {
              const sel = o.value === curVal;
              return (
                '<button type="button" role="option" class="t11-dd-opt' + (sel ? ' is-selected' : '') +
                '" data-t11-dd-opt="' + esc(id) + '" data-val="' + esc(o.value) + '" aria-selected="' + sel + '">' +
                (o.dotCls ? '<i class="t11-dd-dot ' + o.dotCls + '" aria-hidden="true"></i>' : '') +
                '<span>' + esc(o.label) + '</span>' +
                (sel ? '<span class="t11-dd-chk" aria-hidden="true">' + ICONS.stOk + '</span>' : '') +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        : '') +
      '</div>'
    );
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

    return (
      '<div class="t4-topstrip t10-card-topstrip t11-clean-topstrip">' +
      '<div class="t4-ts-left">' +
      '<div class="t4-inline-kpis">' +
      '<div class="t4-ikpi" title="전체 관제 대상 (NE · 포트 · 선로 · 서비스)">' +
      '<div class="t4-ikpi-main"><strong>' + fmtNum(nh.totalMonitored) + '</strong><span class="t4-ikpi-tag is-indigo">NE ' + fmtNum(D.summary.nodes) + '</span></div>' +
      '<span class="t4-ikpi-lbl">Monitored Objects</span>' +
      '</div>' +
      '</div>' +
      '</div>' +

      /* Right Primary Action Pills */
      '<div class="t4-ts-right">' +
      '<span class="t4-ts-time"><i class="nh-live-dot"></i>' + esc(ts) + '</span>' +
      '<button type="button" class="t4-pill-btn" data-dash="open-rd" title="End-to-End Routing Display 열기">Routing Display ↗</button>' +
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
    const almStats = computeAlarmSummary(D.recentAlarms);
    const selSev = uiState.selectedSev;
    const totalAlm = almStats.total || 1;
    const aoSevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)' }
    };
    const aoItems = ['Critical', 'Major', 'Minor', 'Warning'].map((k) => {
      const v = almStats[k] || 0;
      return {
        key: k,
        val: v,
        pct: almStats.total ? Math.round((v / totalAlm) * 100) : 0,
        ...(aoSevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-warning)' })
      };
    });
    const aoR = 40;
    const aoCx = 50;
    const aoCy = 50;
    const aoC = 2 * Math.PI * aoR;
    const aoGap = 2.4;
    let aoAcc = 0;
    const activeAoSev = selSev ? aoItems.find((i) => i.key === selSev) : null;
    const aoArcs = aoItems
      .filter((i) => i.val > 0)
      .map((it) => {
        const seg = (it.val / totalAlm) * aoC;
        const draw = Math.max(2, seg - aoGap);
        const off = -aoAcc;
        aoAcc += seg;
        const isSel = selSev === it.key;
        const isDim = selSev && !isSel;
        return (
          '<circle class="ao-arc ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" cx="' + aoCx + '" cy="' + aoCy + '" r="' + aoR + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 12 : 10) + '" stroke-dasharray="' + draw.toFixed(2) + ' ' +
          (aoC - draw).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) +
          '" data-ao-sev="' + esc(it.key) + '"><title>' + esc(it.key) + ': ' + it.val + '건 (' + it.pct + '%)</title></circle>'
        );
      })
      .join('');

    const origCardDefs = [
      { key: 'phys', ico: ICONS.pcon },
      { key: 'conn', ico: ICONS.conn },
      { key: 'inf', ico: ICONS.inf },
      { key: 'svc', ico: ICONS.svc }
    ];

    const rows = origCardDefs
      .map((def, rowIdx) => {
        const c = D.cards[def.key];
        if (!c) return '';
        const list = c.rows || [];
        const sum = list.reduce((s, x) => s + x[1], 0);
        const ratioHtml =
          c.of != null
            ? '<b class="t11-or-val' + (c.total > 0 ? ' is-alert' : ' is-ok') + '">' + fmtNum(c.total) + '</b><span class="t10-rr-tot">/ ' + fmtNum(c.of) + '</span>'
            : '<b class="t11-or-val">' + fmtNum(c.total) + (c.unit ? ' ' + esc(c.unit) : '') + '</b>';

        const barHtml = sum > 0
          ? list
              .map(([lbl, val], i) => {
                const pct = Math.round((val / sum) * 100);
                return '<i class="t11-or-seg s-' + ((i % 7) + 1) + '" style="flex:' + val + ' 1 0" title="' + esc(lbl + ': ' + val + ' (' + pct + '%)') + '"></i>';
              })
              .join('')
          : '<i class="is-healthy" style="width:100%"></i>';

        const legHtml = sum > 0
          ? list
              .slice(0, 3)
              .map(([lbl, val], i) => {
                const pct = Math.round((val / sum) * 100);
                return (
                  '<span class="t11-or-leg">' +
                  '<i class="t11-or-dot s-' + ((i % 7) + 1) + '"></i>' +
                  '<em>' + esc(lbl) + '</em>' +
                  '<b>' + fmtNum(val) + '</b>' +
                  '<small>' + pct + '%</small>' +
                  '</span>'
                );
              })
              .join('') +
            (list.length > 3 ? '<span class="t11-or-more">+' + (list.length - 3) + '</span>' : '')
          : '<span class="t11-or-leg is-ok">경보 없음 (정상)</span>';

        const tipText =
          c.title +
          (c.of != null ? ' (' + fmtNum(c.total) + ' / ' + fmtNum(c.of) + ')' : ' (' + fmtNum(c.total) + (c.unit || '') + ')') +
          (list.length ? ' — ' + list.map(([l, v]) => l + ' ' + v).join(', ') : ' — 정상');

        return (
          '<button type="button" class="nh-res-row t11-orig-row" style="--t11-i:' + rowIdx + '" data-dash="go" data-v="' + esc(c.go) + '" title="' + esc(tipText) + '">' +
          '<div class="nh-res-top">' +
          '<span class="nh-res-ico">' + def.ico + '</span>' +
          '<span class="nh-res-name">' + esc(c.title) + '</span>' +
          '<span class="nh-res-ratio t10-res-ratio">' + ratioHtml + '</span>' +
          '</div>' +
          '<div class="nh-res-bar t11-or-bar" aria-hidden="true">' + barHtml + '</div>' +
          '<div class="t11-or-legs">' + legHtml + '</div>' +
          '</button>'
        );
      })
      .join('');

    const heroStatus = scope.isAll
      ? '실시간 통합 관제'
      : scope.project.code + ' · ' + scope.project.regionLabel + ' · ' + scope.project.carrier;

    return (
      '<aside class="t4-float-health t9-exec-hero t10-exec-hero" aria-label="Operations Overview — Executive Hero">' +
      '<div class="t10-hero-top">' +
      '<h2>' + esc(heroTitle) + '</h2>' +
      '<div class="t10-hero-meta-row">' +
      '<span class="t10-hero-status"><i class="t10-live-dot"></i><span>' + esc(heroStatus) + '</span></span>' +
      '<span class="t10-hero-meta">노드 ' + fmtNum(D.summary.nodes) + ' <em>|</em> 선로 ' + fmtNum(D.summary.spans) + ' <em>|</em> 서비스 ' + fmtNum(D.summary.svc) + '</span>' +
      '</div>' +
      '<div class="t11-hero-monitored" title="현재 범위 관제 대상 총수 (노드·포트·선로·서비스)">' +
      '<span>Monitored Objects</span>' +
      '<strong>' + fmtNum(nh.totalMonitored) + '</strong>' +
      '</div>' +
      '</div>' +

      '<div class="t10-hero-mid t11-hero-ao">' +
      '<div class="t11-hao-head"><h4>Alarm Overview</h4><button type="button" class="t11-hao-link" data-dash="go" data-v="fm">전체 ↗</button></div>' +
      '<div class="t11-hao-body">' +
      '<div class="t11-hao-donut">' +
      '<svg class="ao-donut" viewBox="0 0 100 100" role="img" aria-label="활성 장애 도넛">' +
      '<circle class="t11-hao-track" cx="' + aoCx + '" cy="' + aoCy + '" r="' + aoR + '" fill="none" stroke-width="10"/>' +
      '<g transform="rotate(-90 ' + aoCx + ' ' + aoCy + ')">' + aoArcs + '</g>' +
      '</svg>' +
      '<div class="t11-hao-center">' +
      '<strong class="' + (activeAoSev ? activeAoSev.cls : '') + '">' + fmtNum(activeAoSev ? activeAoSev.val : almStats.total) + '</strong>' +
      '<span>' + esc(activeAoSev ? activeAoSev.key : 'Alarms') + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="t11-hao-list">' +
      aoItems
        .map(
          (it, aoIdx) =>
            '<button type="button" class="t11-hao-row' + (selSev === it.key ? ' is-selected' : '') + (selSev && selSev !== it.key ? ' is-dim' : '') +
            '" style="--t11-i:' + aoIdx + '" data-ao-sev="' + esc(it.key) + '">' +
            '<i style="background:' + it.token + '"></i><span>' + esc(it.key) + '</span><b>' + fmtNum(it.val) + '</b><em>' + it.pct + '%</em>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="t4-fh-res t9-hero-res t10-hero-res">' +
      '<div class="nh-res-head t10-res-head">' +
      '<h4>By Resource Type</h4>' +
      '</div>' +
      '<div class="t4-fh-res-list t10-res-list">' + rows + '</div>' +
      '</div>' +
      '</aside>'
    );
  }

  /* ------------------------------------------------------------------------
     2-B. Left Multi-Project Navigation Tree (23 Projects in 4 Regional Groups)
     ------------------------------------------------------------------------ */
  function renderProjectTreeGroupsHtml() {
    const P = window.PSS_PROJECTS;
    if (!P) return '';
    const q = uiState.treeQuery.trim().toLowerCase();

    const sevBadge = (p) => {
      const s = computeAlarmSummary(p.dashboard.recentAlarms);
      if (s.Critical > 0) return '<span class="t11-tr-cnt is-crit">CR</span>';
      if (s.Major > 0) return '<span class="t11-tr-cnt is-maj">MJ</span>';
      if (s.Minor > 0) return '<span class="t11-tr-cnt is-min">MN</span>';
      if (s.Warning > 0) return '<span class="t11-tr-cnt is-wrn">WR</span>';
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
          '<span class="t11-tr-chev">' + ICONS.chevD + '</span>' +
          '<span class="t11-tr-gname">' + esc(g.label) + '</span>' +
          '<span class="t11-tr-gcnt">' + items.length + '</span>' +
          '</button>' +
          '<div class="t11-tr-body"' + (collapsed ? ' inert' : '') + '><div class="t11-tr-list">' +
          items
            .map((p) => {
              const active = uiState.selectedProject === p.id;
              return (
                '<button type="button" class="t11-tr-item' + (active ? ' is-active' : '') +
                '" data-t11-select-proj="' + esc(p.id) + '" title="' + esc(p.code + ' · ' + p.name + ' (' + p.carrier + ')') + '">' +
                '<span class="t11-tr-name">' + esc(p.name) + '</span>' +
                sevBadge(p) +
                '</button>'
              );
            })
            .join('') +
          '</div></div>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="t11-tr-hl" aria-hidden="true"></div>' +
      (groupsHtml || '<div class="t11-tr-empty">일치하는 사업이 없습니다</div>')
    );
  }

  function renderProjectTree(scope) {
    const P = window.PSS_PROJECTS;
    if (!P) return '';
    const totalCount = P.list.length;

    return (
      '<aside class="t11-tree-pane" aria-label="사업별 이동 트리">' +
      '<div class="t11-tree-head">' +
      '<div class="t11-tree-title">' +
      '<span class="t11-tree-ico">' + ico('lucide:layout-grid', 2) + '</span>' +
      '<strong>사업 목록</strong>' +
      '<span class="t11-tree-tot">' + totalCount + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="t11-tree-search">' +
      '<span class="t11-ts-ico" aria-hidden="true">' + ICONS.search + '</span>' +
      '<input type="search" data-t11-tree-search value="' + esc(uiState.treeQuery) + '" placeholder="사업명·코드 검색..." aria-label="사업 검색">' +
      '</div>' +
      '<button type="button" class="t11-tr-root' + (scope.isAll ? ' is-active' : '') + '" data-t11-select-proj="">' +
      '<span class="t11-tr-rico">' + ico('lucide:globe', 2) + '</span>' +
      '<span class="t11-tr-rname">전체 사업</span>' +
      '<span class="t11-tr-rcnt">' + totalCount + '개</span>' +
      '</button>' +
      '<div class="t11-tree-scroll">' +
      renderProjectTreeGroupsHtml() +
      '</div>' +
      '</aside>'
    );
  }

  function renderProjectGridData() {
    if (!window.PSS_PROJECTS) return { countHtml: '', gridHtml: '' };
    const q = uiState.treeQuery.trim().toLowerCase();
    const sf = uiState.projSevFilter || 'all';
    const sortBy = uiState.projSort || 'sev';
    const sevRank = { critical: 0, major: 1, minor: 2, warning: 3, healthy: 4 };

    const enriched = window.PSS_PROJECTS.list.map((p) => {
      const stats = computeAlarmSummary(p.dashboard.recentAlarms);
      const topSev =
        stats.Critical > 0
          ? 'critical'
          : stats.Major > 0
          ? 'major'
          : stats.Minor > 0
          ? 'minor'
          : stats.Warning > 0
          ? 'warning'
          : 'healthy';
      return { p, stats, topSev };
    });

    const list = enriched
      .filter(({ p, topSev }) => {
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.regionLabel.toLowerCase().includes(q) ||
          p.carrier.toLowerCase().includes(q);
        if (!matchQ) return false;
        if (sf !== 'all') return topSev === sf;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'count') {
          if (b.stats.total !== a.stats.total) return b.stats.total - a.stats.total;
          if (sevRank[a.topSev] !== sevRank[b.topSev]) return sevRank[a.topSev] - sevRank[b.topSev];
          return a.p.code.localeCompare(b.p.code);
        }
        if (sortBy === 'name') {
          return a.p.name.localeCompare(b.p.name, 'ko');
        }
        // Default 'sev': CR -> MJ -> MN -> WR -> 정상, tie-break by total alarms desc
        if (sevRank[a.topSev] !== sevRank[b.topSev]) return sevRank[a.topSev] - sevRank[b.topSev];
        if (b.stats.total !== a.stats.total) return b.stats.total - a.stats.total;
        return a.p.code.localeCompare(b.p.code);
      });

    const tilesHtml = list
      .map(({ p, stats: s, topSev }, tileIdx) => {
        const sevChip =
          s.Critical > 0
            ? '<span class="t11-pt-sev is-crit">CR</span>'
            : s.Major > 0
            ? '<span class="t11-pt-sev is-maj">MJ</span>'
            : s.Minor > 0
            ? '<span class="t11-pt-sev is-min">MN</span>'
            : s.Warning > 0
            ? '<span class="t11-pt-sev is-wrn">WR</span>'
            : '<span class="t11-pt-sev is-ok">정상</span>';

        return (
          '<button type="button" class="t11-proj-tile is-' + topSev +
          '" style="--t11-i:' + Math.min(tileIdx, 14) + '" data-t11-select-proj="' + esc(p.id) + '" title="' + esc(p.code + ' · ' + p.name + ' · 장애 ' + s.total + '건 (CR ' + s.Critical + ' · MJ ' + s.Major + ' · MN ' + s.Minor + ' · WR ' + s.Warning + ') — 클릭하여 사업 토폴로지 열기') + '">' +
          '<div class="t11-pt-top">' +
          '<span class="t11-pt-ico is-' + topSev + '">' +
          ico(p.icon || 'lucide:network', 1.9) +
          '<i class="t11-pt-pulse"></i>' +
          '</span>' +
          '<div class="t11-pt-meta">' +
          '<span class="t11-pt-code">' + esc(p.code) + ' · ' + esc(p.regionLabel) + '</span>' +
          '<strong class="t11-pt-name">' + esc(p.name) + '</strong>' +
          '</div>' +
          '</div>' +
          '<div class="t11-pt-foot">' +
          '<span class="t11-pt-stat">NE ' + p.dashboard.summary.nodes + ' · 장애 ' + fmtNum(s.total) + '건</span>' +
          sevChip +
          '</div>' +
          '</button>'
        );
      })
      .join('');

    return {
      countHtml: '표시 <b>' + list.length + '</b> / ' + window.PSS_PROJECTS.list.length + '개 사업',
      gridHtml: tilesHtml || '<div class="t11-proj-empty">선택한 조건에 맞는 사업이 없습니다.</div>'
    };
  }

  /* ------------------------------------------------------------------------
     3. Centerpiece Spatial Canvas: 23-Project Icon Grid OR Project Topology
     ------------------------------------------------------------------------ */
  function renderTopologyStage(scope, previewOpts) {
    const D = scope.dashboard;

    /* Initial View: All 23 Projects Displayed as Standalone Icons (Zero Connecting Lines) */
    if (scope.isAll && window.PSS_PROJECTS) {
      const sf = uiState.projSevFilter || 'all';
      const sortBy = uiState.projSort || 'sev';
      const gridData = renderProjectGridData();

      const statusOpts = [
        { value: 'all', label: '전체 상태' },
        { value: 'critical', label: 'Critical', dotCls: 'is-crit' },
        { value: 'major', label: 'Major', dotCls: 'is-maj' },
        { value: 'minor', label: 'Minor', dotCls: 'is-min' },
        { value: 'warning', label: 'Warning', dotCls: 'is-wrn' },
        { value: 'healthy', label: '정상', dotCls: 'is-ok' }
      ];
      const sortOpts = [
        { value: 'sev', label: '장애 등급순' },
        { value: 'count', label: '장애 건수순' },
        { value: 'name', label: '사업명순' }
      ];

      return (
        '<div class="t4-canvas-wrap" data-t4-canvas>' +
        renderProjectTree(scope) +
        '<div class="t4-topo-viewport is-projects-view">' +
        '<div class="t11-proj-stage">' +
        '<div class="t11-proj-banner">' +
        '<div class="t11-pb-left">' +
        '<h3 class="t11-pb-title">사업별 관제 현황</h3>' +
        '<span class="t11-pb-cnt">' + gridData.countHtml + '</span>' +
        '</div>' +
        '<div class="t11-pb-controls">' +
        renderCustomSelect('proj-status', sf, statusOpts, '사업 상태 필터') +
        renderCustomSelect('proj-sort', sortBy, sortOpts, '사업 정렬 기준') +
        '</div>' +
        '</div>' +
        '<div class="t11-proj-grid">' +
        gridData.gridHtml +
        '</div>' +
        '</div>' +
        '</div>' +
        renderFloatingHealth(scope) +
        '</div>'
      );
    }

    /* Project Detail View: Type 6 Minimal Star-Node & Diagonal-Span Optical Topology */
    const activeNodes = scope.topoNodes && scope.topoNodes.length ? scope.topoNodes : TOPO_NODES;
    const activeSpans = scope.topoSpans && scope.topoSpans.length ? scope.topoSpans : TOPO_SPANS;
    const q = uiState.searchQuery.trim().toLowerCase();
    const pf = uiState.pathFilter || 'all';
    const alertOnly = !!uiState.alertOnly;
    const selNode = uiState.selectedNode;

    let matchedSpanCount = 0;
    const matchedNodeIds = new Set();
    const spanEval = activeSpans.map((sp) => {
      const isWorking = sp.leg === 'W';
      const isInternal = sp.kind === 'internal';
      const isAlert = !!sp.alert;
      const matchPath = pf === 'all' || (pf === 'W' && isWorking) || (pf === 'P' && !isWorking);
      const matchAlert = !alertOnly || isAlert;
      const isMatch = matchPath && matchAlert;
      if (isMatch) {
        matchedSpanCount += 1;
        matchedNodeIds.add(sp.from);
        matchedNodeIds.add(sp.to);
      }
      return { sp, isWorking, isInternal, isAlert, isMatch };
    });

    const isPreview = !!(previewOpts && previewOpts.preview);
    const isExpandAll = !isPreview && !!uiState.expandAllNodes;
    const topoLayout = computeTopoLayout(activeNodes, activeSpans, isPreview ? null : selNode, D.recentAlarms, isExpandAll);

    const spansSvg = spanEval.map(({ sp, isWorking, isInternal, isAlert, isMatch }) => {
      const dimByNode = selNode && sp.from !== selNode && sp.to !== selNode;
      const isDim = !isMatch || dimByNode;
      const isBeam =
        !isDim &&
        ((pf === 'all' && !alertOnly && isWorking) ||
          (pf === 'W' && isWorking) ||
          (pf === 'P' && !isWorking && !isInternal));

      const lineCls = [
        't11-t6-line',
        isWorking ? 'is-w' : isInternal ? 'is-internal' : isAlert ? 'is-alert' : 'is-prot',
        isBeam ? 'is-beam' : '',
        isDim ? 'is-dim' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const tagCls = [
        't11-t6-tag',
        isAlert ? 'is-alert' : isInternal ? 'is-internal' : isWorking ? 'is-w' : 'is-prot',
        isDim ? 'is-dim' : ''
      ]
        .filter(Boolean)
        .join(' ');

      const spCoord = topoLayout.spanPos[sp.id] || { x1: sp.p1[0], y1: sp.p1[1], x2: sp.p2[0], y2: sp.p2[1], lx: sp.lx, ly: sp.ly };
      const x1 = spCoord.x1;
      const y1 = spCoord.y1;
      const x2 = spCoord.x2;
      const y2 = spCoord.y2;
      const pillW = Math.max(96, sp.label.length * 6.8 + 20);

      return (
        '<g class="t11-t6-span-g" data-span-id="' + esc(sp.id) + '" role="button" tabindex="0">' +
        (isBeam
          ? '<line class="t11-t6-glow ' + (isWorking ? 'is-w' : 'is-prot') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'
          : '') +
        '<line class="' + lineCls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>' +
        '<line class="t11-t6-hit" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>' +
        '<g class="' + tagCls + '" transform="translate(' + spCoord.lx + ',' + spCoord.ly + ')">' +
        '<rect x="' + (-pillW / 2).toFixed(1) + '" y="-12" width="' + pillW.toFixed(1) + '" height="24" rx="12"/>' +
        '<text class="t11-t6-lbl" x="0" y="3.8" text-anchor="middle">' + esc(sp.label) + '</text>' +
        '</g>' +
        '<title>' + esc(sp.from + ' ↔ ' + sp.to + ' · ' + sp.label) + '</title>' +
        '</g>'
      );
    }).join('');

    const nodesSvg = activeNodes.map((nd) => {
      const matchSearch =
        !q ||
        nd.id.toLowerCase().includes(q) ||
        nd.model.toLowerCase().includes(q) ||
        (nd.modules || []).some((m) => m.name.toLowerCase().includes(q) || m.meta.toLowerCase().includes(q));
      const dimByFilter = alertOnly
        ? !matchedNodeIds.has(nd.id)
        : (pf === 'W' && nd.pathRole === 'P') || (pf === 'P' && nd.pathRole === 'W');
      const isHub = !!nd.hub || nd.tone === 'working';
      const isSelected = selNode === nd.id;
      const dimBySel = selNode && !isSelected;
      const isDim = !matchSearch || dimByFilter || dimBySel;

      const box = isHub ? 64 : 54;
      const half = box / 2;
      const rx = isHub ? 16 : 14;
      const reg = window.STN_LUCIDE_REGISTRY || {};
      const iconKey = isHub ? 'lucide:play' : nd.tone === 'prot' ? 'lucide:shield' : 'lucide:server';
      const iconInner = reg[iconKey] || '';
      const icoSize = isHub ? 26 : 24;
      const icoScale = (icoSize / 24).toFixed(3);
      const icoOffX = nd.x - icoSize / 2 + (isHub ? 1.5 : 0);
      const icoOffY = nd.y - icoSize / 2;

      const dotCx = nd.x + half - 2;
      const dotCy = nd.y - half + 2;
      const statusDot =
        nd.badgeCls === 'is-crit'
          ? '<circle class="t11-t6-dot-pulse is-crit" cx="' + dotCx + '" cy="' + dotCy + '" r="5"/>' +
            '<circle class="t11-t6-dot is-crit" cx="' + dotCx + '" cy="' + dotCy + '" r="5"/>'
          : nd.badgeCls === 'is-warn' || nd.badgeCls === 'is-maj'
          ? '<circle class="t11-t6-dot is-warn" cx="' + dotCx + '" cy="' + dotCy + '" r="5"/>'
          : '';

      const lblY = nd.y + half + 19;
      const np = topoLayout.pos[nd.id] || { dx: 0, dy: 0 };
      const isHiddenByCard = !isPreview && (isExpandAll || selNode === nd.id);
      return (
        '<g class="t11-t6-node-g' +
        (isHub ? ' is-hub' : '') +
        (nd.tone === 'prot' ? ' is-prot-node' : '') +
        (isSelected ? ' is-selected' : '') +
        (isHiddenByCard ? ' is-expanded-host' : '') +
        (isDim ? ' is-dim' : '') +
        '" data-t4-node="' + esc(nd.id) + '" transform="translate(' + np.dx + ',' + np.dy + ')" role="button" tabindex="0" aria-label="' + esc(nd.id + ' ' + nd.model + ' ' + nd.role + ' (' + nd.badge + ')') + '">' +
        '<rect class="t11-t6-box" x="' + (nd.x - half) + '" y="' + (nd.y - half) + '" width="' + box + '" height="' + box + '" rx="' + rx + '"/>' +
        '<g class="t11-t6-ico" transform="translate(' + icoOffX.toFixed(1) + ',' + icoOffY.toFixed(1) + ') scale(' + icoScale + ')">' +
        iconInner +
        '</g>' +
        statusDot +
        '<text class="t11-t6-name" x="' + nd.x + '" y="' + lblY + '" text-anchor="middle">' + esc(nd.id) + '</text>' +
        '<text class="t11-t6-sub" x="' + nd.x + '" y="' + (lblY + 15) + '" text-anchor="middle">' + esc(nd.model + ' · ' + nd.role) + '</text>' +
        '</g>'
      );
    }).join('');

    let renderZoom = uiState.zoom;
    let renderPanX = uiState.panX;
    let renderPanY = uiState.panY;
    if (isPreview) {
      const sw = previewOpts.stageW || 1440;
      const sh = previewOpts.stageH || 800;
      const availW = Math.max(200, sw - 568 - 24);
      const availH = Math.max(140, sh - 214 - 56);
      renderZoom = Math.max(0.28, Math.min(1.08, Math.min(availW / 1060, availH / 410)));
      renderPanX = 0;
      renderPanY = -8;
    }
    const zoomPct = Math.round(renderZoom * 100);
    const miniSpans = activeSpans.map(
      (sp) =>
        '<line class="rd-mm-line' +
        (sp.alert ? ' is-alert' : sp.kind === 'internal' ? ' is-internal' : '') +
        '" data-leg="' + sp.leg + '" x1="' + sp.p1[0] + '" y1="' + sp.p1[1] + '" x2="' + sp.p2[0] + '" y2="' + sp.p2[1] + '"/>'
    ).join('');
    const miniNodes = activeNodes.map(
      (nd) =>
        '<rect class="rd-mm-node is-' + nd.tone + (nd.hub ? ' is-hub' : '') +
        '" x="' + (nd.x - 28) + '" y="' + (nd.y - 28) + '" width="56" height="56" rx="14"/>'
    ).join('');

    const expandedCards = !isPreview ? (topoLayout.cards || []) : [];
    const sevClsMap = { Critical: 'is-crit', Major: 'is-maj', Minor: 'is-min', Warning: 'is-wrn' };
    const expandedCardHtml = expandedCards
      .map((card) => {
        const expandedNd = activeNodes.find((n) => n.id === card.id);
        if (!expandedNd) return '';
        const nodeAlarms = (D.recentAlarms || []).filter((a) => a.node === expandedNd.id);
        const isHub = !!expandedNd.hub || expandedNd.tone === 'working';
        const icoName = isHub ? 'lucide:play' : expandedNd.tone === 'prot' ? 'lucide:shield' : 'lucide:server';
        const maxAlms = card.compact ? 2 : 4;
        const modsList = card.compact ? (expandedNd.modules || []).slice(0, 2) : (expandedNd.modules || []);
        const modsHtml = modsList
          .map(
            (m) =>
              '<div class="t11-np-mod is-' + m.state + '">' +
              '<span class="t11-np-ico">' + (m.state === 'crit' ? ICONS.stCrit : m.state === 'warn' ? ICONS.stWarn : ICONS.stOk) + '</span>' +
              '<b>' + esc(m.name) + '</b><em>' + esc(m.meta) + '</em>' +
              '</div>'
          )
          .join('');
        const almHtml = nodeAlarms.length
          ? '<div class="t11-np-alms">' +
            nodeAlarms
              .slice(0, maxAlms)
              .map(
                (a) =>
                  '<div class="t11-np-alm">' +
                  '<span class="t4-pill-sev ' + (sevClsMap[a.sev] || 'is-wrn') + '">' + esc(a.sev) + '</span>' +
                  '<b>' + esc(a.port) + '</b>' +
                  '<span>' + esc(a.cond || a.desc) + '</span>' +
                  '</div>'
              )
              .join('') +
            (nodeAlarms.length > maxAlms ? '<div class="t11-np-more">외 ' + (nodeAlarms.length - maxAlms) + '건</div>' : '') +
            '</div>'
          : '<div class="t11-np-ok">활성 장애 없음 (정상)</div>';

        return (
          '<div class="t11-node-card' +
          (card.compact ? ' is-compact-card' : '') +
          ' is-' + esc(expandedNd.tone || 'terminal') +
          '" data-t11-expanded-node="' + esc(expandedNd.id) +
          '" style="left:' + card.x + 'px;top:' + card.y + 'px;width:' + card.w + 'px;min-height:' + card.h + 'px" role="region" aria-label="' + esc(expandedNd.id) + ' 상세 정보">' +
          '<div class="t11-nc-inner">' +
          '<div class="t11-nc-head">' +
          '<span class="t11-nc-ico is-' + esc(expandedNd.tone || 'terminal') + '" aria-hidden="true">' + ico(icoName, 2) + '</span>' +
          '<div class="t11-nc-title"><strong>' + esc(expandedNd.id) + '</strong><small>' + esc(expandedNd.model + ' · ' + expandedNd.role) + '</small></div>' +
          '<span class="t4-node-badge ' + esc(expandedNd.badgeCls) + '">' + esc(expandedNd.badge) + '</span>' +
          (card.compact
            ? ''
            : '<button type="button" class="t11-nc-close" data-t4-node-clear title="노드 접기" aria-label="' + esc(expandedNd.id) + ' 상세 접기">' +
              (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 13, strokeWidth: 2.1 }) : '×') +
              '</button>') +
          '</div>' +
          '<div class="t11-nc-body">' +
          '<div class="t11-np-sec">포트 · 모듈 상태</div>' +
          '<div class="t11-np-mods">' + modsHtml + '</div>' +
          '<div class="t11-np-sec">활성 장애 (' + nodeAlarms.length + '건)</div>' +
          almHtml +
          (card.compact ? '' : '<div class="t11-np-foot">하단 실시간 장애 필터 적용됨 · 배경 클릭 시 접기</div>') +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="t4-canvas-wrap" data-t4-canvas>' +
      renderProjectTree(scope) +
      /* Zoomable & Pannable Type 6 Minimal Star-Node Optical Topology */
      '<div class="t4-topo-viewport">' +
      '<div class="t4-topo-scene t11-t6-scene" style="transform:translate(' + renderPanX + 'px,' + renderPanY + 'px) scale(' + renderZoom.toFixed(3) + ')">' +
      '<svg class="t4-topo-svg t11-t6-svg" viewBox="0 0 1060 410" width="1060" height="410">' +
      spansSvg +
      nodesSvg +
      '</svg>' +
      expandedCardHtml +
      '</div>' +

      /* Top-Right Topology Path Dropdown + Optical Power Warning Toggle (AND) + Routing Display */
      '<div class="t11-topo-controls" aria-label="광 경로 및 광파워 필터">' +
      renderCustomSelect(
        'path-select',
        pf,
        [
          { value: 'all', label: '전체 경로' },
          { value: 'W', label: 'Working', dotCls: 'is-w' },
          { value: 'P', label: 'Protection', dotCls: 'is-p' }
        ],
        '광 경로 선택'
      ) +
      '<button type="button" class="t11-alert-toggle' + (alertOnly ? ' is-active' : '') + '" data-t11-alert-toggle aria-pressed="' + alertOnly + '" title="선택된 경로와 AND 조건으로 광파워 주의 선로만 강조">' +
      '<i></i><span>광파워 주의만 보기</span>' +
      '</button>' +
      '<button type="button" class="t11-expand-all-btn' + (isExpandAll ? ' is-active' : '') + '" data-t11-expand-all aria-pressed="' + isExpandAll + '" title="' + (isExpandAll ? '모든 노드 상세 카드 접기' : '모든 노드 상세 카드 한눈에 펼치기') + '">' +
      ico(isExpandAll ? 'lucide:minimize-2' : 'lucide:maximize-2', 2) +
      '<span>' + (isExpandAll ? '전체 접기' : '전체 확장') + '</span>' +
      '</button>' +
      '<button type="button" class="t4-pill-btn t11-rd-btn" data-dash="open-rd" title="End-to-End Routing Display 열기">Routing Display ↗</button>' +
      '</div>' +

      (matchedSpanCount === 0
        ? '<div class="t11-topo-empty-notice" role="status">선택한 조건에 해당하는 선로가 없습니다.</div>'
        : '') +

      '<div class="t11-node-popover" data-t11-node-pop hidden role="tooltip"></div>' +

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
     4. Bottom Full-Width Collapsible Real-Time Fault Drawer (Multi-Select OR + LOS Toggle + Search AND)
     ------------------------------------------------------------------------ */
  function renderBottomDrawer(scope, isPreview) {
    const D = scope.dashboard;
    const activeSevs = uiState.faultSevs || [];
    const losOnly = !!uiState.faultLosOnly;
    const selNode = uiState.selectedNode;
    const drawerH = isPreview ? DRAWER_DEFAULT_H : uiState.drawerHeight;
    const isOverlay = !isPreview && window.innerWidth >= 1200 && drawerH > DRAWER_OVERLAY_THRESHOLD;
    const isCompact = !isPreview && drawerH <= 76;

    const sevMeta = {
      Critical: { cls: 'is-crit', code: 'Critical' },
      Major: { cls: 'is-maj', code: 'Major' },
      Minor: { cls: 'is-min', code: 'Minor' },
      Warning: { cls: 'is-wrn', code: 'Warning' }
    };

    /* Filtered Fault Rows — 1 row = 1 alarm, no deduplication */
    const allAlarms = D.recentAlarms || [];
    const fq = uiState.faultQuery.trim().toLowerCase();
    const scopedByNode = allAlarms.filter((a) => !selNode || a.node === selNode);
    const sevCounts = computeAlarmSummary(scopedByNode);
    let losCount = 0;
    scopedByNode.forEach((a) => {
      if (isLosAlarm(a)) losCount += 1;
    });

    const getAlarmKo = (a) =>
      window.PSS_PROJECTS && window.PSS_PROJECTS.getAlarmKoDesc ? window.PSS_PROJECTS.getAlarmKoDesc(a) : '–';

    const filteredAlarms = scopedByNode.filter((a) => {
      if (activeSevs.length > 0 && !activeSevs.includes(a.sev)) return false;
      if (losOnly && !isLosAlarm(a)) return false;
      if (fq) {
        const ko = getAlarmKo(a);
        const hay = [a.sev, a.project, a.node, a.port, a.cond, a.desc, ko !== '–' ? ko : '', a.time].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(fq)) return false;
      }
      return true;
    });

    const hasActiveFilter = activeSevs.length > 0 || losOnly || !!fq || !!selNode;
    const countLabel = hasActiveFilter
      ? fmtNum(filteredAlarms.length) + ' / ' + fmtNum(allAlarms.length) + '건'
      : fmtNum(allAlarms.length) + '건';

    const sevFiltersHtml =
      '<div class="t11-fault-sevs" role="group" aria-label="장애 등급 복수 선택 (OR)">' +
      '<button type="button" class="t11-fs-btn' + (activeSevs.length === 0 ? ' is-active' : '') + '" data-t11-fault-sev="" aria-pressed="' + (activeSevs.length === 0) + '">전체 <em>' + scopedByNode.length + '</em></button>' +
      ['Critical', 'Major', 'Minor', 'Warning']
        .map((k) => {
          const sm = sevMeta[k];
          const isSel = activeSevs.includes(k);
          return (
            '<button type="button" class="t11-fs-btn ' + sm.cls + (isSel ? ' is-active' : '') +
            '" data-t11-fault-sev="' + k + '" aria-pressed="' + isSel + '" title="복수 선택 가능 (OR)"><i></i>' + k + ' <em>' + sevCounts[k] + '</em></button>'
          );
        })
        .join('') +
      '<span class="t11-fs-sep" aria-hidden="true"></span>' +
      '<button type="button" class="t11-fs-btn t11-los-btn' + (losOnly ? ' is-active' : '') +
      '" data-t11-fault-los aria-pressed="' + losOnly + '" title="Condition 코드 LOS 우선 매칭 · 누락 시 Description의 LOS 단어 또는 Loss of Signal 매칭 (등급·검색과 AND)">Condition: LOS <em>' + losCount + '</em></button>' +
      (hasActiveFilter
        ? '<button type="button" class="t11-reset-btn" data-t11-fault-reset title="등급·LOS·검색·노드 필터 전체 초기화">초기화</button>'
        : '') +
      '</div>';

    return (
      '<section class="t4-drawer t11-drawer-full' +
      (isOverlay ? ' is-overlay' : '') +
      (isCompact ? ' is-compact' : '') +
      '" style="--t11-drawer-h:' + drawerH + 'px" aria-label="하단 실시간 장애 목록">' +
      '<button type="button" class="t4-drawer-handle t11-drawer-grip" data-t11-drawer-resize title="위아래로 드래그하여 높이 조절 (더블클릭: 기본/최소 전환)" aria-label="실시간 장애 높이 조절 핸들" aria-valuenow="' + drawerH + '" aria-valuemin="' + DRAWER_MIN_H + '" aria-valuemax="640">' +
      '<span class="t11-grip-bar" aria-hidden="true"></span>' +
      '</button>' +

      '<div class="t4-drawer-grid t11-dgrid-full">' +
      '<div class="t4-dcol t4-dcol-mid t11-dcol-full">' +
      '<div class="t4-dhead t11-dhead">' +
      '<div class="t11-dhead-left">' +
      '<h4>실시간 장애 <span class="t11-f-cnt">' + countLabel + '</span></h4>' +
      sevFiltersHtml +
      '</div>' +
      '<div class="t11-dhead-right">' +
      (selNode
        ? '<button type="button" class="nh-clear-filter" data-t4-node-clear>노드: ' + esc(selNode) + ' ✕</button>'
        : '') +
      '<div class="t11-fault-search">' +
      '<span class="t11-fsrc-ico" aria-hidden="true">' + ICONS.search + '</span>' +
      '<input type="search" data-t11-fault-search value="' + esc(uiState.faultQuery) + '" placeholder="노드·포트·Condition·사업·내용 검색..." aria-label="장애 리스트 검색">' +
      (uiState.faultQuery
        ? '<button type="button" class="t11-fsrc-clr" data-t11-fault-clear title="검색어 지우기" aria-label="검색어 지우기">' +
          (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 12, strokeWidth: 2.2 }) : '×') +
          '</button>'
        : '') +
      '</div>' +
      '<button type="button" class="dp-link" data-dash="go" data-v="fm">전체 ↗</button>' +
      '</div>' +
      '</div>' +
      '<div class="t4-fault-table t11-fault-table">' +
      '<div class="t4-ft-head t11-ft-head"><span>Severity</span><span>사업</span><span>Node</span><span>Port</span><span>Condition</span><span>Description</span><span>설명</span><span>Time</span></div>' +
      '<div class="t4-ft-body">' +
      (filteredAlarms.length
        ? filteredAlarms
            .map((a) => {
              const sm = sevMeta[a.sev] || { cls: 'is-wrn', code: a.sev };
              const losHit = isLosAlarm(a);
              const condText = a.cond && String(a.cond).trim() ? a.cond : '—';
              const condTip = !a.cond && losHit ? 'Condition 코드 누락 — Description LOS/Loss of Signal 텍스트 매칭' : condText;
              const koDesc = getAlarmKo(a);
              return (
                '<button type="button" class="t4-ft-row t11-ft-row" data-dash="go" data-v="fm">' +
                '<span class="t4-pill-sev ' + sm.cls + '">' + esc(sm.code) + '</span>' +
                '<span class="t11-ft-proj">' + esc(a.project || '-') + '</span>' +
                '<b>' + esc(a.node) + '</b>' +
                '<span class="m">' + esc(a.port) + '</span>' +
                '<span class="t11-ft-cond' + (losHit ? ' is-los' : '') + '" title="' + esc(condTip) + '">' + esc(condText) + '</span>' +
                '<span class="t4-ft-desc" title="' + esc(a.desc) + '">' + esc(a.desc) + '</span>' +
                '<span class="t11-ft-kodesc' + (koDesc === '–' ? ' is-empty' : '') + '" title="' + esc(koDesc) + '">' + esc(koDesc) + '</span>' +
                '<span class="t4-ft-tm">' + esc(a.time) + '</span>' +
                '</button>'
              );
            })
            .join('')
        : '<div class="t4-ft-empty">선택한 조건에 해당하는 경보가 없습니다.</div>') +
      '</div></div>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     Main View Renderer
     ------------------------------------------------------------------------ */
  function viewDash(updatedTimeText, opts) {
    const scope = getActiveScope();
    const D = scope.dashboard;
    const ts = updatedTimeText || D.updatedAt;
    const isPreview = !!(opts && opts.preview);
    if (!isPreview) {
      syncHeaderAlarms(ts);
      bindHeaderRefresh();
    }

    const isDrawerOverlay = !isPreview && window.innerWidth >= 1200 && uiState.drawerHeight > DRAWER_OVERLAY_THRESHOLD;
    const playIntro =
      !isPreview &&
      !introPlayed &&
      !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (playIntro) introPlayed = true;

    return (
      '<div class="dash t4-dash t11-dash' +
      (playIntro ? ' t11-intro' : '') +
      (isPreview ? ' t11-is-preview' : '') +
      (uiState.healthOpen ? '' : ' is-health-closed') +
      (scope.isAll ? ' is-all-projects' : ' is-project-detail') +
      '">' +
      '<div class="t4-spatial-shell' + (isDrawerOverlay ? ' is-drawer-overlay' : '') + '">' +
      renderTopologyStage(scope, isPreview ? opts : null) +
      renderBottomDrawer(scope, isPreview) +
      '</div>' +
      '</div>'
    );
  }

  function getActiveAlarmTotal() {
    const scope = getActiveScope();
    const list = (scope && scope.dashboard && scope.dashboard.recentAlarms) || [];
    return list.length;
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
      const activeFaultSearch = container.querySelector('[data-t11-fault-search]');
      const faultHadFocus = activeFaultSearch && document.activeElement === activeFaultSearch;
      const faultSelPos = faultHadFocus ? activeFaultSearch.selectionStart : null;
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
      } else if (faultHadFocus) {
        const nextFaultInp = container.querySelector('[data-t11-fault-search]');
        if (nextFaultInp) {
          nextFaultInp.focus();
          if (faultSelPos != null) nextFaultInp.setSelectionRange(faultSelPos, faultSelPos);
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
      const introEl = container.querySelector('.t11-dash.t11-intro');
      if (introEl) {
        setTimeout(() => introEl.classList.remove('t11-intro'), 1200);
      }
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

    /* Partial DOM update for project tree search — never replaces input DOM or shifts focus (Korean IME safe) */
    function patchTreeSearchResults() {
      const scrollEl = container.querySelector('.t11-tree-scroll');
      if (scrollEl) {
        scrollEl.innerHTML = renderProjectTreeGroupsHtml();
      }
      const gridEl = container.querySelector('.t11-proj-grid');
      const cntEl = container.querySelector('.t11-pb-cnt');
      if (gridEl || cntEl) {
        const gridData = renderProjectGridData();
        if (cntEl) cntEl.innerHTML = gridData.countHtml;
        if (gridEl) gridEl.innerHTML = gridData.gridHtml;
      }
    }

    let isTreeComposing = false;
    let isFaultComposing = false;
    let isSearchComposing = false;

    container.addEventListener('compositionstart', (e) => {
      if (e.target.closest('[data-t11-tree-search]')) {
        isTreeComposing = true;
      } else if (e.target.closest('[data-t11-fault-search]')) {
        isFaultComposing = true;
      } else if (e.target.closest('[data-t4-search]')) {
        isSearchComposing = true;
      }
    });

    container.addEventListener('compositionend', (e) => {
      const treeInp = e.target.closest('[data-t11-tree-search]');
      if (treeInp) {
        isTreeComposing = false;
        uiState.treeQuery = treeInp.value;
        patchTreeSearchResults();
        return;
      }
      const faultInp = e.target.closest('[data-t11-fault-search]');
      if (faultInp) {
        isFaultComposing = false;
        uiState.faultQuery = faultInp.value;
        rerender();
        return;
      }
      const inp = e.target.closest('[data-t4-search]');
      if (inp) {
        isSearchComposing = false;
        uiState.searchQuery = inp.value;
        rerender();
      }
    });

    container.addEventListener('search', (e) => {
      const treeInp = e.target.closest('[data-t11-tree-search]');
      if (treeInp) {
        uiState.treeQuery = treeInp.value;
        patchTreeSearchResults();
      }
    });

    container.addEventListener('input', (e) => {
      const treeInp = e.target.closest('[data-t11-tree-search]');
      if (treeInp) {
        if (e.isComposing || isTreeComposing) return;
        uiState.treeQuery = treeInp.value;
        patchTreeSearchResults();
        return;
      }
      const faultInp = e.target.closest('[data-t11-fault-search]');
      if (faultInp) {
        if (e.isComposing || isFaultComposing) return;
        uiState.faultQuery = faultInp.value;
        rerender();
        return;
      }
      const inp = e.target.closest('[data-t4-search]');
      if (!inp) return;
      if (e.isComposing || isSearchComposing) return;
      uiState.searchQuery = inp.value;
      rerender();
    });

    container.addEventListener('change', (e) => {
      const statusSel = e.target.closest('[data-t11-proj-status]');
      if (statusSel) {
        uiState.projSevFilter = statusSel.value || 'all';
        rerender();
        return;
      }
      const sortSel = e.target.closest('[data-t11-proj-sort]');
      if (sortSel) {
        uiState.projSort = sortSel.value || 'sev';
        rerender();
        return;
      }
      const pathSel = e.target.closest('[data-t11-path-select]');
      if (pathSel) {
        uiState.pathFilter = pathSel.value || 'all';
        rerender();
        return;
      }
    });

    if (window.__t11DdDocClose) {
      document.removeEventListener('click', window.__t11DdDocClose);
    }
    if (window.__t11DdOutsideClose) {
      document.removeEventListener('click', window.__t11DdOutsideClose, true);
    }
    window.__t11DdDocClose = (e) => {
      if (!uiState.openDropdown) return;
      if (e.target && e.target.closest && e.target.closest('[data-t11-dd]')) return;
      uiState.openDropdown = null;
      if (typeof activeRerender === 'function') activeRerender();
    };
    window.__t11DdOutsideClose = (e) => {
      if (!uiState.openDropdown) return;
      if (e.target && e.target.closest && e.target.closest('[data-t11-dd]')) return;
      if (container && container.contains(e.target)) return;
      uiState.openDropdown = null;
      if (typeof activeRerender === 'function') activeRerender();
    };
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('click', window.__t11DdDocClose);
      document.addEventListener('click', window.__t11DdOutsideClose, true);
    }

    if (window.__t11DdKeyClose) {
      document.removeEventListener('keydown', window.__t11DdKeyClose);
    }
    window.__t11DdKeyClose = (e) => {
      if (e.key === 'Escape' && uiState.openDropdown) {
        uiState.openDropdown = null;
        if (typeof activeRerender === 'function') activeRerender();
      }
    };
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('keydown', window.__t11DdKeyClose);
    }

    container.addEventListener('click', (e) => {
      const ddToggle = e.target.closest('[data-t11-dd-toggle]');
      if (ddToggle) {
        e.stopPropagation();
        const id = ddToggle.dataset.t11DdToggle;
        uiState.openDropdown = uiState.openDropdown === id ? null : id;
        rerender();
        return;
      }

      const ddOpt = e.target.closest('[data-t11-dd-opt]');
      if (ddOpt) {
        e.stopPropagation();
        const id = ddOpt.dataset.t11DdOpt;
        const val = ddOpt.dataset.val;
        if (id === 'proj-status') uiState.projSevFilter = val || 'all';
        else if (id === 'proj-sort') uiState.projSort = val || 'sev';
        else if (id === 'path-select') uiState.pathFilter = val || 'all';
        uiState.openDropdown = null;
        rerender();
        return;
      }

      if (e.target.closest('[data-t11-alert-toggle]')) {
        uiState.openDropdown = null;
        uiState.alertOnly = !uiState.alertOnly;
        rerender();
        return;
      }

      const fSevBtn = e.target.closest('[data-t11-fault-sev]');
      if (fSevBtn) {
        const val = fSevBtn.dataset.t11FaultSev || '';
        if (!val) {
          uiState.faultSevs = [];
        } else {
          const cur = uiState.faultSevs || [];
          uiState.faultSevs = cur.includes(val) ? cur.filter((x) => x !== val) : cur.concat(val);
        }
        uiState.drawerTab = 'faults';
        rerender();
        return;
      }

      if (e.target.closest('[data-t11-fault-los]')) {
        uiState.faultLosOnly = !uiState.faultLosOnly;
        uiState.drawerTab = 'faults';
        rerender();
        return;
      }

      if (e.target.closest('[data-t11-fault-reset]')) {
        uiState.faultSevs = [];
        uiState.faultLosOnly = false;
        uiState.faultQuery = '';
        uiState.selectedNode = null;
        uiState.expandAllNodes = false;
        uiState.selectedSev = null;
        rerender();
        return;
      }

      if (e.target.closest('[data-t11-fault-clear]')) {
        uiState.faultQuery = '';
        rerender();
        return;
      }

      const projBtn = e.target.closest('[data-t11-select-proj]');
      if (projBtn) {
        const nextId = projBtn.dataset.t11SelectProj || null;
        uiState.selectedProject = nextId;
        uiState.selectedNode = null;
        uiState.expandAllNodes = false;
        uiState.selectedSev = null;
        uiState.faultSevs = [];
        uiState.faultLosOnly = false;
        uiState.faultQuery = '';
        uiState.pathFilter = 'all';
        uiState.alertOnly = false;
        uiState.userAdjustedZoom = false;
        rerender();
        return;
      }

      const grpBtn = e.target.closest('[data-t11-group-toggle]');
      if (grpBtn) {
        const gid = grpBtn.dataset.t11GroupToggle;
        const nextCollapsed = !uiState.collapsedGroups[gid];
        uiState.collapsedGroups[gid] = nextCollapsed;
        const grpEl = grpBtn.closest('.t11-tr-group');
        if (grpEl) {
          grpEl.classList.toggle('is-collapsed', nextCollapsed);
          grpBtn.setAttribute('aria-expanded', String(!nextCollapsed));
          const bodyEl = grpEl.querySelector('.t11-tr-body');
          if (bodyEl) bodyEl.inert = nextCollapsed;
          const hl = container.querySelector('.t11-tr-hl');
          if (hl) hl.style.opacity = '0';
        } else {
          rerender();
        }
        return;
      }

      if (e.target.closest('[data-dash="refresh"]')) {
        refreshDashboard();
        return;
      }

      const spanG = e.target.closest('.t11-t6-span-g');
      if (spanG) {
        e.stopPropagation();
        const lineEl = spanG.querySelector('.t11-t6-line');
        const glowEl = spanG.querySelector('.t11-t6-glow');
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (lineEl && !reduced) {
          if (typeof lineEl.animate === 'function') {
            lineEl.getAnimations().forEach((a) => a.cancel());
            lineEl.animate(
              [
                { opacity: 1, strokeWidth: 3.2 },
                { opacity: 0.08, strokeWidth: 2.0 },
                { opacity: 1, strokeWidth: 4.8 }
              ],
              { duration: 520, iterations: 3, easing: 'ease-in-out' }
            );
            if (glowEl && typeof glowEl.animate === 'function') {
              glowEl.getAnimations().forEach((a) => a.cancel());
              glowEl.animate(
                [
                  { opacity: 0.22 },
                  { opacity: 0.02 },
                  { opacity: 0.65 }
                ],
                { duration: 520, iterations: 3, easing: 'ease-in-out' }
              );
            }
          } else {
            lineEl.classList.remove('is-blink');
            void lineEl.getBoundingClientRect();
            lineEl.classList.add('is-blink');
            lineEl.addEventListener('animationend', () => lineEl.classList.remove('is-blink'), { once: true });
          }
        }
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
        uiState.drawerHeight = uiState.drawerHeight <= 76 ? DRAWER_DEFAULT_H : DRAWER_MIN_H;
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

      if (e.target.closest('[data-t11-expand-all]')) {
        selectNodeWithMorph(null, !uiState.expandAllNodes);
        return;
      }

      if (e.target.closest('[data-t4-node-clear]')) {
        selectNodeWithMorph(null, false);
        return;
      }

      if (e.target.closest('[data-t4-clear-all]')) {
        uiState.selectedSev = null;
        uiState.faultSevs = [];
        uiState.faultLosOnly = false;
        selectNodeWithMorph(null, false);
        return;
      }

      const nodeEl = e.target.closest('[data-t4-node]');
      if (nodeEl) {
        const id = nodeEl.dataset.t4Node;
        const nextId = uiState.selectedNode === id ? null : id;
        selectNodeWithMorph(nextId, false);
        return;
      }

      if (
        (uiState.selectedNode || uiState.expandAllNodes) &&
        e.target.closest('.t4-topo-viewport') &&
        !e.target.closest('.t11-node-card') &&
        !e.target.closest('.t11-topo-controls') &&
        !e.target.closest('[data-t4-minimap]') &&
        !e.target.closest('.t4-canvas-badges') &&
        !e.target.closest('[data-dash]')
      ) {
        selectNodeWithMorph(null, false);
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
        uiState.faultSevs = uiState.selectedSev ? [uiState.selectedSev] : [];
        uiState.drawerTab = 'faults';
        rerender();
        return;
      }

      const go = e.target.closest('[data-dash="go"]');
      if (go && go.dataset.v && window.PSSApp && window.PSSApp.openView) {
        window.PSSApp.openView(go.dataset.v);
      }
    });

    function selectNodeWithMorph(nextId, nextExpandAll) {
      const scope = getActiveScope();
      const activeNodes = scope.topoNodes && scope.topoNodes.length ? scope.topoNodes : TOPO_NODES;
      const activeSpans = scope.topoSpans && scope.topoSpans.length ? scope.topoSpans : TOPO_SPANS;
      const prevId = uiState.selectedNode;
      const prevExpandAll = !!uiState.expandAllNodes;
      const targetExpandAll = typeof nextExpandAll === 'boolean' ? nextExpandAll : false;
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fromLayout = computeTopoLayout(activeNodes, activeSpans, prevId, scope.dashboard && scope.dashboard.recentAlarms, prevExpandAll);

      uiState.selectedNode = targetExpandAll ? null : nextId;
      uiState.expandAllNodes = targetExpandAll;
      if (nextId) {
        uiState.drawerOpen = true;
        if (uiState.drawerHeight < 140) uiState.drawerHeight = DRAWER_DEFAULT_H;
        uiState.drawerTab = 'faults';
      }

      if (activeTopoMorphRaf) {
        cancelAnimationFrame(activeTopoMorphRaf);
        activeTopoMorphRaf = 0;
      }

      rerender();

      if (reduced || (prevId === uiState.selectedNode && prevExpandAll === targetExpandAll)) return;
      const scene = container.querySelector('.t4-topo-scene');
      if (!scene) return;

      const toLayout = computeTopoLayout(activeNodes, activeSpans, uiState.selectedNode, scope.dashboard && scope.dashboard.recentAlarms, targetExpandAll);
      const nodeEls = {};
      scene.querySelectorAll('[data-t4-node]').forEach((el) => {
        nodeEls[el.dataset.t4Node] = el;
      });
      const spanEls = {};
      scene.querySelectorAll('[data-span-id]').forEach((el) => {
        spanEls[el.dataset.spanId] = {
          lines: el.querySelectorAll('line'),
          tag: el.querySelector('.t11-t6-tag')
        };
      });

      const fromCardMap = {};
      (fromLayout.cards || []).forEach((c) => { fromCardMap[c.id] = c; });
      const toCardMap = {};
      (toLayout.cards || []).forEach((c) => { toCardMap[c.id] = c; });

      const morphCards = [];
      scene.querySelectorAll('.t11-node-card[data-t11-expanded-node]').forEach((el) => {
        const cid = el.dataset.t11ExpandedNode;
        const target = toCardMap[cid];
        if (!target) return;
        const prev = fromCardMap[cid];
        morphCards.push({
          el,
          inner: el.querySelector('.t11-nc-inner'),
          body: el.querySelector('.t11-nc-body'),
          fromX: prev ? prev.x : target.startX,
          fromY: prev ? prev.y : target.startY,
          fromW: prev ? prev.w : target.startBox,
          fromH: prev ? prev.h : target.startBox,
          toX: target.x,
          toY: target.y,
          toW: target.w,
          toH: Math.max(target.h, el.offsetHeight),
          wasExpanded: !!prev
        });
      });

      // Shrinking ghost boxes for any cards that were open and are now closing
      const ghosts = [];
      (fromLayout.cards || []).forEach((prevCard) => {
        if (toCardMap[prevCard.id]) return;
        const prevNd = activeNodes.find((n) => n.id === prevCard.id);
        const ghostEl = document.createElement('div');
        ghostEl.className = 't11-node-card is-morphing' + (prevCard.compact ? ' is-compact-card' : '') + ' is-' + ((prevNd && prevNd.tone) || 'terminal');
        ghostEl.style.left = prevCard.x + 'px';
        ghostEl.style.top = prevCard.y + 'px';
        ghostEl.style.width = prevCard.w + 'px';
        ghostEl.style.height = prevCard.h + 'px';
        scene.appendChild(ghostEl);
        if (nodeEls[prevCard.id]) nodeEls[prevCard.id].style.opacity = '0';
        ghosts.push({ el: ghostEl, prevCard });
      });

      const duration = 380;
      const startTime = performance.now();
      const lerp = (a, b, t) => a + (b - a) * t;
      const easeOutBack = (t) => {
        const c1 = 1.08;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      };
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      function applyFrame(rawT) {
        const t = easeOutCubic(rawT);
        const tb = Math.min(1.025, easeOutBack(rawT));

        activeNodes.forEach((n) => {
          const el = nodeEls[n.id];
          if (!el) return;
          const fp = fromLayout.pos[n.id] || { dx: 0, dy: 0 };
          const tp = toLayout.pos[n.id] || { dx: 0, dy: 0 };
          const dx = lerp(fp.dx, tp.dx, t);
          const dy = lerp(fp.dy, tp.dy, t);
          el.setAttribute('transform', 'translate(' + dx.toFixed(1) + ',' + dy.toFixed(1) + ')');
        });

        activeSpans.forEach((sp) => {
          const entry = spanEls[sp.id];
          if (!entry) return;
          const fs = fromLayout.spanPos[sp.id];
          const ts = toLayout.spanPos[sp.id];
          if (!fs || !ts) return;
          const x1 = lerp(fs.x1, ts.x1, t).toFixed(1);
          const y1 = lerp(fs.y1, ts.y1, t).toFixed(1);
          const x2 = lerp(fs.x2, ts.x2, t).toFixed(1);
          const y2 = lerp(fs.y2, ts.y2, t).toFixed(1);
          entry.lines.forEach((ln) => {
            ln.setAttribute('x1', x1);
            ln.setAttribute('y1', y1);
            ln.setAttribute('x2', x2);
            ln.setAttribute('y2', y2);
          });
          if (entry.tag) {
            const lx = lerp(fs.lx, ts.lx, t).toFixed(1);
            const ly = lerp(fs.ly, ts.ly, t).toFixed(1);
            entry.tag.setAttribute('transform', 'translate(' + lx + ',' + ly + ')');
          }
        });

        morphCards.forEach((mc) => {
          const cx = lerp(mc.fromX, mc.toX, tb);
          const cy = lerp(mc.fromY, mc.toY, tb);
          const cw = lerp(mc.fromW, mc.toW, tb);
          const ch = lerp(mc.fromH, mc.toH, tb);
          mc.el.style.left = cx.toFixed(1) + 'px';
          mc.el.style.top = cy.toFixed(1) + 'px';
          mc.el.style.width = cw.toFixed(1) + 'px';
          mc.el.style.height = ch.toFixed(1) + 'px';
          mc.el.style.overflow = rawT < 1 ? 'hidden' : '';
          if (!mc.wasExpanded) {
            if (mc.inner) mc.inner.style.opacity = String(Math.max(0, Math.min(1, (rawT - 0.12) / 0.45)));
            if (mc.body) {
              const bt = Math.max(0, Math.min(1, (rawT - 0.28) / 0.55));
              mc.body.style.opacity = String(bt);
              mc.body.style.transform = 'translateY(' + ((1 - bt) * 8).toFixed(1) + 'px)';
            }
          }
        });

        ghosts.forEach(({ el, prevCard }) => {
          const gx = lerp(prevCard.x, prevCard.startX, t);
          const gy = lerp(prevCard.y, prevCard.startY, t);
          const gw = lerp(prevCard.w, prevCard.startBox, t);
          const gh = lerp(prevCard.h, prevCard.startBox, t);
          el.style.left = gx.toFixed(1) + 'px';
          el.style.top = gy.toFixed(1) + 'px';
          el.style.width = gw.toFixed(1) + 'px';
          el.style.height = gh.toFixed(1) + 'px';
          el.style.opacity = String(Math.max(0, 1 - rawT * 0.85));
        });
      }

      applyFrame(0);
      function tick(now) {
        const rawT = Math.min(1, (now - startTime) / duration);
        applyFrame(rawT);
        if (rawT < 1) {
          activeTopoMorphRaf = requestAnimationFrame(tick);
        } else {
          activeTopoMorphRaf = 0;
          morphCards.forEach((mc) => {
            mc.el.style.height = '';
            mc.el.style.overflow = '';
            if (mc.body) mc.body.style.transform = '';
          });
          ghosts.forEach(({ el, prevCard }) => {
            if (el.parentNode) el.parentNode.removeChild(el);
            if (nodeEls[prevCard.id]) nodeEls[prevCard.id].style.opacity = '';
          });
        }
      }
      activeTopoMorphRaf = requestAnimationFrame(tick);
    }

    /* Draggable Bottom Drawer Resize Handle (<=240px: reflow upper widgets, >240px: overlay upper widgets) */
    function applyDrawerHeightLive(nextH) {
      const shell = container.querySelector('.t4-spatial-shell');
      const drawer = container.querySelector('.t4-drawer.t11-drawer-full');
      const handle = container.querySelector('[data-t11-drawer-resize]');
      if (!shell || !drawer) return;
      const shellH = shell.getBoundingClientRect().height || window.innerHeight - 80;
      const maxH = Math.max(320, Math.round(shellH - 44));
      const clamped = Math.round(Math.max(DRAWER_MIN_H, Math.min(maxH, nextH)));
      uiState.drawerHeight = clamped;
      const isOverlay = window.innerWidth >= 1200 && clamped > DRAWER_OVERLAY_THRESHOLD;
      drawer.style.setProperty('--t11-drawer-h', clamped + 'px');
      drawer.classList.toggle('is-overlay', isOverlay);
      drawer.classList.toggle('is-compact', clamped <= 76);
      shell.classList.toggle('is-drawer-overlay', isOverlay);
      if (handle) handle.setAttribute('aria-valuenow', String(clamped));
    }

    let drawerDrag = null;
    container.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('[data-t11-drawer-resize]');
      if (!handle) return;
      e.preventDefault();
      e.stopPropagation();
      const drawer = handle.closest('.t4-drawer.t11-drawer-full');
      if (!drawer) return;
      drawerDrag = {
        pointerId: e.pointerId,
        handle,
        drawer,
        startY: e.clientY,
        startH: uiState.drawerHeight
      };
      drawer.classList.add('is-resizing');
      document.body.classList.add('t11-drawer-resizing');
      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    container.addEventListener('pointermove', (e) => {
      if (!drawerDrag || e.pointerId !== drawerDrag.pointerId) return;
      e.preventDefault();
      const delta = drawerDrag.startY - e.clientY;
      applyDrawerHeightLive(drawerDrag.startH + delta);
    });

    function endDrawerDrag(e) {
      if (!drawerDrag || (e && e.pointerId !== drawerDrag.pointerId)) return;
      const { handle, drawer, pointerId } = drawerDrag;
      drawerDrag = null;
      drawer.classList.remove('is-resizing');
      document.body.classList.remove('t11-drawer-resizing');
      if (handle && handle.releasePointerCapture) {
        try { handle.releasePointerCapture(pointerId); } catch (_) {}
      }
      if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      else updateDashMinimap();
    }

    container.addEventListener('pointerup', endDrawerDrag);
    container.addEventListener('pointercancel', endDrawerDrag);

    container.addEventListener('dblclick', (e) => {
      const handle = e.target.closest('[data-t11-drawer-resize]');
      if (!handle) return;
      e.preventDefault();
      const nextH = Math.abs(uiState.drawerHeight - DRAWER_DEFAULT_H) < 8 ? DRAWER_MIN_H : DRAWER_DEFAULT_H;
      applyDrawerHeightLive(nextH);
      if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      else updateDashMinimap();
    });

    container.addEventListener('keydown', (e) => {
      const handle = e.target.closest('[data-t11-drawer-resize]');
      if (!handle) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyDrawerHeightLive(uiState.drawerHeight + 24);
        if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyDrawerHeightLive(uiState.drawerHeight - 24);
        if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      } else if (e.key === 'Home') {
        e.preventDefault();
        applyDrawerHeightLive(DRAWER_DEFAULT_H);
        if (!uiState.userAdjustedZoom) fitTopologyToViewport();
      }
    });

    /* Topology Canvas Wheel Zoom & Drag-to-Pan */
    container.addEventListener(
      'wheel',
      (e) => {
        const vp = e.target.closest('.t4-topo-viewport');
        if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-minimap]') || e.target.closest('.t11-topo-controls')) return;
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
      if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-minimap]') || e.target.closest('.t11-topo-controls') || e.target.closest('.t11-node-card')) return;
      const onInteractive = !!(e.target.closest('[data-t4-node]') || e.target.closest('.t11-t6-span-g') || e.target.closest('button'));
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
        hideNodePopover();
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
      if (!vp || vp.classList.contains('is-projects-view') || e.target.closest('[data-t4-node]') || e.target.closest('[data-t4-minimap]') || e.target.closest('.t11-topo-controls')) return;
      uiState.userAdjustedZoom = false;
      fitTopologyToViewport();
    });

    /* Topology Node Hover / Focus Detail Popover (Ports & Active Alarms) */
    function showNodePopover(nodeEl) {
      const vp = container.querySelector('.t4-topo-viewport');
      const pop = container.querySelector('[data-t11-node-pop]');
      if (!vp || !pop || !nodeEl) return;
      const id = nodeEl.dataset.t4Node;
      if (uiState.selectedNode === id) {
        pop.hidden = true;
        return;
      }
      const scope = getActiveScope();
      const nd = (scope.topoNodes || []).find((n) => n.id === id);
      if (!nd) return;
      const nodeAlarms = ((scope.dashboard && scope.dashboard.recentAlarms) || []).filter((a) => a.node === id);
      const sevClsMap = { Critical: 'is-crit', Major: 'is-maj', Minor: 'is-min', Warning: 'is-wrn' };
      const modsHtml = (nd.modules || [])
        .map(
          (m) =>
            '<div class="t11-np-mod is-' + m.state + '">' +
            '<span class="t11-np-ico">' + (m.state === 'crit' ? ICONS.stCrit : m.state === 'warn' ? ICONS.stWarn : ICONS.stOk) + '</span>' +
            '<b>' + esc(m.name) + '</b><em>' + esc(m.meta) + '</em>' +
            '</div>'
        )
        .join('');
      const almHtml = nodeAlarms.length
        ? '<div class="t11-np-alms">' +
          nodeAlarms
            .slice(0, 3)
            .map(
              (a) =>
                '<div class="t11-np-alm">' +
                '<span class="t4-pill-sev ' + (sevClsMap[a.sev] || 'is-wrn') + '">' + esc(a.sev) + '</span>' +
                '<b>' + esc(a.port) + '</b>' +
                '<span>' + esc(a.cond || a.desc) + '</span>' +
                '</div>'
            )
            .join('') +
          (nodeAlarms.length > 3 ? '<div class="t11-np-more">외 ' + (nodeAlarms.length - 3) + '건</div>' : '') +
          '</div>'
        : '<div class="t11-np-ok">활성 장애 없음 (정상)</div>';

      pop.innerHTML =
        '<div class="t11-np-head">' +
        '<div><strong>' + esc(nd.id) + '</strong><small>' + esc(nd.model + ' · ' + nd.role) + '</small></div>' +
        '<span class="t4-node-badge ' + esc(nd.badgeCls) + '">' + esc(nd.badge) + '</span>' +
        '</div>' +
        '<div class="t11-np-sec">포트 · 모듈 상태</div>' +
        '<div class="t11-np-mods">' + modsHtml + '</div>' +
        '<div class="t11-np-sec">활성 장애 (' + nodeAlarms.length + '건)</div>' +
        almHtml +
        '<div class="t11-np-foot">클릭하여 하단 실시간 장애 필터</div>';

      pop.hidden = false;
      const vpRect = vp.getBoundingClientRect();
      const ndRect = nodeEl.getBoundingClientRect();
      const popW = pop.offsetWidth || 252;
      const popH = pop.offsetHeight || 180;
      const padL = parseFloat(getComputedStyle(vp).paddingLeft) || 0;
      let left = ndRect.right - vpRect.left + 12;
      if (left + popW > vpRect.width - 12) {
        left = ndRect.left - vpRect.left - popW - 12;
      }
      left = Math.max(padL + 10, Math.min(vpRect.width - popW - 12, left));
      let top = ndRect.top - vpRect.top + (ndRect.height - popH) / 2;
      top = Math.max(10, Math.min(vpRect.height - popH - 10, top));
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }

    function hideNodePopover() {
      const pop = container.querySelector('[data-t11-node-pop]');
      if (pop) pop.hidden = true;
    }

    /* Hardware Inventory Bar ↔ Legend synchronized hover highlight + Topology Node Hover Popover + Tree Sliding Hover Pill */
    container.addEventListener('mouseover', (e) => {
      const trItem = e.target.closest('.t11-tr-item');
      if (trItem) {
        const scroll = trItem.closest('.t11-tree-scroll');
        const hl = scroll && scroll.querySelector('.t11-tr-hl');
        if (hl && scroll) {
          const sr = scroll.getBoundingClientRect();
          const ir = trItem.getBoundingClientRect();
          const left = ir.left - sr.left + scroll.scrollLeft;
          const top = ir.top - sr.top + scroll.scrollTop;
          hl.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)';
          hl.style.width = Math.round(ir.width) + 'px';
          hl.style.height = Math.round(ir.height) + 'px';
          hl.style.opacity = trItem.classList.contains('is-active') ? '0' : '1';
        }
      }
      const nodeEl = e.target.closest('[data-t4-node]');
      if (nodeEl && !panDrag) {
        showNodePopover(nodeEl);
      }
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
      const trScroll = e.target.closest('.t11-tree-scroll');
      if (trScroll) {
        const nextInItem = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.t11-tr-item');
        if (!nextInItem || !trScroll.contains(nextInItem)) {
          const hl = trScroll.querySelector('.t11-tr-hl');
          if (hl) hl.style.opacity = '0';
        }
      }
      const nodeEl = e.target.closest('[data-t4-node]');
      if (nodeEl) {
        const nextNode = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-t4-node]');
        if (nextNode !== nodeEl) hideNodePopover();
      }
      const el = e.target.closest('[data-hw-idx]');
      if (!el) return;
      const card = el.closest('.hw-card');
      if (!card) return;
      if (e.relatedTarget && card.contains(e.relatedTarget) && e.relatedTarget.closest('[data-hw-idx]')) return;
      card.querySelectorAll('[data-hw-idx]').forEach((node) => {
        node.classList.remove('is-hl', 'is-muted');
      });
    });

    container.addEventListener('focusin', (e) => {
      const nodeEl = e.target.closest('[data-t4-node]');
      if (nodeEl) showNodePopover(nodeEl);
    });

    container.addEventListener('focusout', (e) => {
      if (e.target.closest('[data-t4-node]')) hideNodePopover();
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
    refresh: refreshDashboard,
    getActiveAlarmTotal,
    setSearch,
    focusNode
  };
})();
