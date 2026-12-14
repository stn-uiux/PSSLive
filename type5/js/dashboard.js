/**
 * PSS Live — Type 5 Enterprise Deep-Navy Sidebar & Folder Tabs Dashboard
 *
 * Preserves 100% of Type 4's real PSS Live content & data contracts while applying
 * Mockup 1's UX/UI visual language:
 *  1. Sub-header (Dashboard · Operate | Network Status · Live status · Routing Display · 집계 기준·API)
 *  2. 4-Column KPI Row (Network Health 97.81%, Active Alarms 71건 / 고유 장애 9개, Nodes & Spans, 광파워 주의 14포트)
 *  3. 2-Column Main Split:
 *     - Left: Real 5-Node PSS Live ROADM Optical Topology (TEST-A, ILA-A, ILA-B, ILA-C, TEST-B)
 *     - Right Top: Network Health Overview (180° Semi-Circle Gauge + 4-State + By Resource Type 6종)
 *     - Right Bottom: Network & Service Status (4) ↔ Hardware Inventory (56개) Tabbed Card
 *  4. Full-Width Alarm Overview (Interactive Donut) + 실시간 장애 목록 (Recent Alarms)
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

  function ico(name, sw, size) {
    return window.STNIcon
      ? window.STNIcon.html(name, { strokeWidth: sw != null ? sw : 1.95, size: size || 16 })
      : '';
  }

  const NODES = [
    { id: 'TEST-A', role: 'PSS-32 · 400GbE', x: 76, y: 146, hub: false, leg: 'both', badge: 'CR 6', sev: 'crit' },
    { id: 'ILA-A', role: 'PSS-16 · Working', x: 330, y: 146, hub: true, leg: 'W', badge: 'MJ 1', sev: 'maj' },
    { id: 'ILA-B', role: 'PSS-16 · Protect', x: 204, y: 44, hub: false, leg: 'P', badge: '광파워 주의', sev: 'maj' },
    { id: 'ILA-C', role: 'PSS-16 · Protect', x: 456, y: 236, hub: false, leg: 'P', badge: '광파워 주의', sev: 'maj' },
    { id: 'TEST-B', role: 'PSS-32 · 400GbE', x: 584, y: 146, hub: false, leg: 'both', badge: 'CR 6', sev: 'crit' }
  ];

  const SPANS = [
    { id: 'w1', leg: 'W', from: 'TEST-A', to: 'ILA-A', dist: '30 km · 13.0/15.2 dB', lx: 203, ly: 168 },
    { id: 'w2', leg: 'W', from: 'ILA-A', to: 'TEST-B', dist: '30 km · 12.9/15.7 dB', lx: 457, ly: 126 },
    { id: 'p1', leg: 'P', from: 'TEST-A', to: 'ILA-B', dist: '20 km · 11.9/13.2 dB', lx: 112, ly: 76, warn: true },
    { id: 'p2', leg: 'P', from: 'ILA-B', to: 'ILA-A', dist: 'Internal / OTS', lx: 294, ly: 76 },
    { id: 'p3', leg: 'P', from: 'ILA-A', to: 'ILA-C', dist: '20 km · 11.8/12.2 dB', lx: 358, ly: 214, warn: true },
    { id: 'p4', leg: 'P', from: 'ILA-C', to: 'TEST-B', dist: '20 km · 12.1/11.5 dB', lx: 562, ly: 214, warn: true }
  ];

  const ui = {
    pathFilter: 'all',
    selectedNode: null,
    selectedSev: null,
    rightTab: 'status' // 'status' | 'hw'
  };

  function getNode(id) {
    return NODES.find((n) => n.id === id);
  }

  function renderTopology() {
    const activePath = ui.pathFilter;
    const selNode = ui.selectedNode;

    const linesSvg = SPANS.map((sp) => {
      const a = getNode(sp.from);
      const b = getNode(sp.to);
      if (!a || !b) return '';
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const isWorking = sp.leg === 'W';
      const isHighlight =
        (activePath === 'all' && isWorking) ||
        (activePath === 'W' && isWorking) ||
        (activePath === 'P' && !isWorking) ||
        (activePath === 'warn' && sp.warn);
      const isDim =
        (activePath === 'W' && !isWorking) ||
        (activePath === 'P' && isWorking) ||
        (activePath === 'warn' && !sp.warn) ||
        (selNode && sp.from !== selNode && sp.to !== selNode);

      const cls = [
        't5-topo-line',
        isWorking ? 'is-w' : 'is-p',
        isHighlight ? 'is-beam' : '',
        sp.warn ? 'is-warn' : '',
        isDim ? 'is-dim' : ''
      ]
        .filter(Boolean)
        .join(' ');
      const lx = sp.lx != null ? sp.lx : mx;
      const ly = sp.ly != null ? sp.ly : my + (a.y === b.y ? 19 : -8);
      const pillW = Math.max(76, sp.dist.length * 5.8 + 14);

      return (
        '<g class="t5-span-g" data-dash="open-rd" role="button" tabindex="0">' +
        (isHighlight
          ? '<line class="t5-topo-glow ' + (isWorking ? 'is-w' : 'is-p') + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>'
          : '') +
        '<line class="' + cls + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>' +
        '<g class="t5-span-tag' + (sp.warn ? ' is-warn' : '') + (isDim ? ' is-dim' : '') + '" transform="translate(' + lx.toFixed(1) + ',' + ly.toFixed(1) + ')">' +
        '<rect x="' + (-pillW / 2).toFixed(1) + '" y="-9.5" width="' + pillW.toFixed(1) + '" height="18" rx="6"/>' +
        '<text class="t5-span-lbl" x="0" y="3" text-anchor="middle">' +
        esc(sp.dist) +
        '</text></g>' +
        '<title>' + esc(sp.from + ' ↔ ' + sp.to + ' · ' + sp.dist) + ' (클릭 시 Routing Display)</title>' +
        '</g>'
      );
    }).join('');

    const nodesSvg = NODES.map((n) => {
      const isSel = selNode === n.id || (!selNode && n.hub);
      const isDim = (activePath === 'W' && n.leg === 'P') || (activePath === 'P' && n.leg === 'W');
      const box = isSel ? 46 : 38;
      const half = box / 2;
      const starR = isSel ? 11 : 9;
      const lblY = n.y + half + 15;
      return (
        '<g class="t5-node-g' + (isSel ? ' is-hub' : '') + (isDim ? ' is-dim' : '') + '" data-t5-node="' + esc(n.id) + '" role="button" tabindex="0">' +
        '<rect class="t5-node-box" x="' + (n.x - half) + '" y="' + (n.y - half) + '" width="' + box + '" height="' + box + '" rx="11"/>' +
        '<path class="t5-node-star" d="M ' + n.x + ' ' + (n.y - starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x + starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y + starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x - starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y - starR) + ' Z"/>' +
        '<text class="t5-node-name" x="' + n.x + '" y="' + lblY + '" text-anchor="middle">' + esc(n.id) + '</text>' +
        '<text class="t5-node-sub" x="' + n.x + '" y="' + (lblY + 12) + '" text-anchor="middle">' + esc(n.role) + '</text>' +
        '<title>' + esc(n.id + ' (' + n.role + ') · ' + n.badge + ' — 클릭 시 하단 경보 필터') + '</title>' +
        '</g>'
      );
    }).join('');

    return (
      '<section class="t5-card t5-topo-card" aria-label="광 네트워크 토폴로지">' +
      '<div class="t5-card-head">' +
      '<div class="t5-ch-l">' +
      '<h3>Optical Network Topology</h3>' +
      '<span class="t5-topo-leg"><i class="is-w"></i>Working</span>' +
      '<span class="t5-topo-leg"><i class="is-p"></i>Protection</span>' +
      (selNode ? '<button type="button" class="t5-chip-clear" data-t5-clear>노드: ' + esc(selNode) + ' ✕</button>' : '') +
      '</div>' +
      '<div class="t5-ch-r">' +
      '<select class="t5-select" data-t5-path aria-label="광 경로 필터">' +
      '<option value="all"' + (activePath === 'all' ? ' selected' : '') + '>전체 경로 (5 NE)</option>' +
      '<option value="W"' + (activePath === 'W' ? ' selected' : '') + '>Working Path</option>' +
      '<option value="P"' + (activePath === 'P' ? ' selected' : '') + '>Protection Path</option>' +
      '<option value="warn"' + (activePath === 'warn' ? ' selected' : '') + '>광파워 주의 구간</option>' +
      '</select>' +
      '<button type="button" class="t5-icon-btn" data-dash="open-rd" title="End-to-End Routing Display 열기" aria-label="Routing Display">' +
      ico('lucide:maximize-2', 1.9, 15) +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div class="t5-topo-stage">' +
      '<svg class="t5-topo-svg" viewBox="0 0 660 292" preserveAspectRatio="xMidYMid meet">' +
      linesSvg +
      nodesSvg +
      '</svg>' +
      '</div>' +
      '</section>'
    );
  }

  function renderHealthCard(nh, almTotal) {
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const r = 52;
    const halfC = Math.PI * r;
    const fillLen = (Number(rate) / 100) * halfC;

    const resRows = nh.resources
      .map((res) => {
        const aff = res.fault + res.warning + res.unknown;
        const okPct = Math.max(0, ((res.total - aff) / Math.max(1, res.total)) * 100);
        const wPct = (res.warning / Math.max(1, res.total)) * 100;
        const fPct = (res.fault / Math.max(1, res.total)) * 100;
        return (
          '<button type="button" class="t5-res-row" data-dash="go" data-v="' + esc(res.go) + '">' +
          '<span class="t5-res-lbl">' + esc(res.label) + (res.source === 'proposal' ? ' <em class="t5-api-tag">API</em>' : '') + '</span>' +
          '<span class="t5-res-bar"><i class="is-ok" style="width:' + okPct.toFixed(1) + '%"></i><i class="is-warn" style="width:' + wPct.toFixed(1) + '%"></i><i class="is-crit" style="width:' + fPct.toFixed(1) + '%"></i></span>' +
          '<b class="m">' + res.fault + ' / ' + fmtNum(res.total) + '</b>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<section class="t5-card t5-health-card" aria-label="Network Health Overview">' +
      '<div class="t5-card-head">' +
      '<div class="t5-ch-l"><h3>Network Health Overview</h3><span class="t5-dedup-tag">알람 ' + almTotal + '건 ≠ 장애 대상 ' + nh.fault + '개</span></div>' +
      '<button type="button" class="t5-link-btn" data-dash="open-spec">집계 기준 · API</button>' +
      '</div>' +
      '<div class="t5-health-split">' +
      '<div class="t5-gauge-col">' +
      '<div class="t5-gauge-wrap">' +
      '<svg class="t5-gauge-svg" viewBox="0 0 136 78" aria-label="Network Health ' + rate + '%">' +
      '<defs><linearGradient id="t5GaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" class="t5-g-stop-1"/><stop offset="100%" class="t5-g-stop-2"/>' +
      '</linearGradient></defs>' +
      '<path class="t5-gauge-track" d="M 16 68 A 52 52 0 0 1 120 68" fill="none" stroke-width="10" stroke-linecap="round"/>' +
      '<path class="t5-gauge-fill" d="M 16 68 A 52 52 0 0 1 120 68" fill="none" stroke="url(#t5GaugeGrad)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' +
      fillLen.toFixed(1) + ' ' + halfC.toFixed(1) + '"/>' +
      '</svg>' +
      '<div class="t5-gauge-val"><strong>' + rate + '%</strong><span>정상 대상 비율</span></div>' +
      '</div>' +
      '<div class="t5-nh-mini-pills">' +
      '<span><i class="t5-dot is-ok"></i>정상 <b>' + fmtNum(nh.healthy) + '</b></span>' +
      '<span><i class="t5-dot is-warn"></i>주의 <b>' + nh.warning + '</b></span>' +
      '<span><i class="t5-dot is-crit"></i>장애 <b>' + nh.fault + '</b></span>' +
      '<span><i class="t5-dot is-unk"></i>미확인 <b>' + nh.unknown + '</b></span>' +
      '</div>' +
      '</div>' +
      '<div class="t5-res-list">' + resRows + '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function renderStatusAndHw(D) {
    const hw = D.cards.hw;
    const hwTot = hw.rows.reduce((s, x) => s + x[1], 0) || hw.total || 1;
    const statusDefs = [
      { key: 'phys', ico: 'lucide:git-fork', label: 'Physical Connections', go: 'pcon' },
      { key: 'conn', ico: 'lucide:network', label: 'Connections', go: 'icon' },
      { key: 'inf', ico: 'lucide:layers', label: 'Infrastructure', go: 'icon' },
      { key: 'svc', ico: 'lucide:box', label: 'Services', go: 'scon', hasRd: true }
    ];

    const statusHtml =
      '<div class="t5-ns-grid">' +
      statusDefs
        .map((def) => {
          const c = D.cards[def.key];
          const tot = c.of != null ? c.of : c.total;
          const cls = c.total === 0 ? 'is-ok' : c.total / Math.max(1, tot) >= 0.7 ? 'is-crit' : 'is-warn';
          return (
            '<div class="t5-ns-tile ' + cls + '" data-dash="go" data-v="' + def.go + '" role="button" tabindex="0">' +
            '<div class="t5-ns-t">' + ico(def.ico, 1.9, 14) + '<b>' + esc(def.label) + '</b><span class="m">' + c.total + ' / ' + tot + '</span></div>' +
            '<div class="t5-ns-b"><span>' + esc(c.rows[0] ? c.rows[0][0] : '정상') + '</span>' +
            (def.hasRd ? '<button type="button" class="t5-mini-rd" data-dash="open-rd">Routing ↗</button>' : '') +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    const hwSegs = hw.rows
      .map(([name, val], i) => '<div class="hw-seg s-' + ((i % 7) + 1) + '" style="flex:' + val + ' 1 0" title="' + esc(name) + ': ' + val + '개"></div>')
      .join('');
    const hwItems = hw.rows
      .map(
        ([name, val], i) =>
          '<div class="t5-hw-item"><i class="hw-dot s-' + ((i % 7) + 1) + '"></i><span>' + esc(name) + '</span><b>' + val + '</b><em>' + Math.round((val / hwTot) * 100) + '%</em></div>'
      )
      .join('');
    const hwHtml =
      '<div class="t5-hw-wrap"><div class="hw-bar">' + hwSegs + '</div><div class="t5-hw-grid">' + hwItems + '</div></div>';

    return (
      '<section class="t5-card t5-sub-card" aria-label="Network Status & Hardware Inventory">' +
      '<div class="t5-card-head">' +
      '<div class="t5-tab-pills" role="tablist">' +
      '<button type="button" role="tab" class="t5-tpill" data-t5-rtab="status" aria-selected="' + (ui.rightTab === 'status' ? 'true' : 'false') + '">Network &amp; Service (4)</button>' +
      '<button type="button" role="tab" class="t5-tpill" data-t5-rtab="hw" aria-selected="' + (ui.rightTab === 'hw' ? 'true' : 'false') + '">Hardware Inventory (' + hw.total + '개)</button>' +
      '</div>' +
      '<button type="button" class="t5-link-btn" data-dash="go" data-v="' + (ui.rightTab === 'hw' ? 'hwinv' : 'scon') + '">상세 ↗</button>' +
      '</div>' +
      (ui.rightTab === 'status' ? statusHtml : hwHtml) +
      '</section>'
    );
  }

  function renderBottomAlarms(D) {
    const alm = D.cards.alm;
    const totalAlm = alm.rows.reduce((s, x) => s + x[1], 0) || 1;
    const sevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)', code: 'Critical' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)', code: 'Major' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)', code: 'Minor' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)', code: 'Warning' }
    };
    const items = alm.rows.map(([k, v]) => ({
      key: k,
      val: v,
      pct: Math.round((v / totalAlm) * 100),
      ...(sevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-warning)', code: k })
    }));

    const r = 38;
    const C = 2 * Math.PI * r;
    let acc = 0;
    const arcs = items
      .filter((i) => i.val > 0)
      .map((it) => {
        const seg = (it.val / totalAlm) * C;
        const draw = Math.max(2, seg - 2.2);
        const off = -acc;
        acc += seg;
        const isSel = ui.selectedSev === it.key;
        const isDim = ui.selectedSev && !isSel;
        return (
          '<circle class="ao-arc ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" cx="50" cy="50" r="' + r + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 12 : 10) + '" stroke-dasharray="' + draw.toFixed(1) + ' ' + (C - draw).toFixed(1) +
          '" stroke-dashoffset="' + off.toFixed(1) + '" data-t5-sev="' + esc(it.key) + '"/>'
        );
      })
      .join('');

    const all = D.recentAlarms || [];
    const filtered = all.filter((a) => {
      if (ui.selectedNode && a.node !== ui.selectedNode) return false;
      if (ui.selectedSev && a.sev !== ui.selectedSev) return false;
      return true;
    });

    const rowsHtml = filtered
      .slice(0, 6)
      .map((a) => {
        const sm = sevMeta[a.sev] || { cls: 'is-wrn', code: a.sev };
        return (
          '<tr data-dash="go" data-v="fm" role="button" tabindex="0">' +
          '<td><span class="t5-sev-cell ' + sm.cls + '"><i></i>' + esc(a.sev) + '</span></td>' +
          '<td class="m"><b>' + esc(a.node) + '</b></td>' +
          '<td class="m">' + esc(a.port) + '</td>' +
          '<td class="m">' + esc(a.cond) + '</td>' +
          '<td class="t5-desc-cell">' + esc(a.desc) + '</td>' +
          '<td class="m">' + esc(a.time) + '</td>' +
          '<td><span class="t5-status-pill ' + sm.cls + '">Active</span></td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<section class="t5-card t5-alarms-card" aria-label="Alarm Overview & 실시간 장애">' +
      '<div class="t5-card-head">' +
      '<div class="t5-ch-l">' +
      '<h3>Alarm Overview &amp; 실시간 장애</h3>' +
      '<span class="t5-alm-pill">활성 경보 ' + alm.total + '건 · 고유 장애 대상 ' + D.networkHealth.fault + '개</span>' +
      (ui.selectedNode || ui.selectedSev
        ? '<button type="button" class="t5-chip-clear" data-t5-clear>필터 해제 ✕</button>'
        : '') +
      '</div>' +
      '<button type="button" class="t5-link-btn" data-dash="go" data-v="fm">Fault Management 전체 ' + ico('lucide:arrow-right', 2, 13) + '</button>' +
      '</div>' +
      '<div class="t5-alm-split">' +
      '<div class="t5-alm-donut-col">' +
      '<div class="t5-donut-box">' +
      '<svg viewBox="0 0 100 100"><circle class="ao-track" cx="50" cy="50" r="' + r + '" fill="none" stroke-width="10"/><g transform="rotate(-90 50 50)">' + arcs + '</g></svg>' +
      '<div class="t5-donut-mid"><strong>' + alm.total + '</strong><span>Alarms</span></div>' +
      '</div>' +
      '<div class="t5-sev-btns">' +
      items
        .map(
          (it) =>
            '<button type="button" class="t5-sev-btn' + (ui.selectedSev === it.key ? ' is-sel' : '') + '" data-t5-sev="' + esc(it.key) + '">' +
            '<i style="background:' + it.token + '"></i><span>' + esc(it.key) + '</span><b>' + it.val + '</b><em>' + it.pct + '%</em>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +
      '<div class="t5-tbl-wrap">' +
      '<table class="t5-tbl">' +
      '<thead><tr><th>등급</th><th>노드</th><th>포트</th><th>Condition</th><th>Description</th><th>발생 시각</th><th>상태</th></tr></thead>' +
      '<tbody>' + (rowsHtml || '<tr><td colspan="7" class="t5-empty">선택한 조건에 해당하는 경보가 없습니다.</td></tr>') + '</tbody>' +
      '</table>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function renderDashboardHtml() {
    const D = window.PSS_MOCK.dashboard;
    const nh = D.networkHealth;
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const ringC = 2 * Math.PI * 19;
    const ringFill = (Number(rate) / 100) * ringC;

    return (
      '<div class="t5-dash">' +
      '<div class="t5-subhdr">' +
      '<div class="t5-subhdr-l">' +
      '<h2>Dashboard</h2>' +
      '<span class="t5-subhdr-desc">Operate | Network Status · ' + esc(D.src) + '</span>' +
      '</div>' +
      '<div class="t5-subhdr-r">' +
      '<span class="t5-op-pill"><i></i>Live 실장비</span>' +
      '<div class="t5-meta-inline">' +
      '<span>노드 <b>' + D.summary.nodes + '</b></span>' +
      '<span>선로 <b>' + D.summary.spans + '</b></span>' +
      '<span>관제 대상 <b>' + fmtNum(nh.totalMonitored) + '</b></span>' +
      '</div>' +
      '<span class="t5-time-pill">' + ico('lucide:clock', 1.85, 13) + '<span>' + esc(D.updatedAt) + '</span></span>' +
      '<button type="button" class="t5-act-btn" data-dash="open-rd">Routing Display ↗</button>' +
      '<button type="button" class="t5-icon-btn" data-dash="refresh" title="새로고침" aria-label="새로고침">' + ico('lucide:refresh-cw', 2, 14) + '</button>' +
      '</div>' +
      '</div>' +

      '<div class="t5-kpi-row">' +
      '<article class="t5-card t5-kpi" data-dash="open-spec" role="button" tabindex="0">' +
      '<div class="t5-kpi-ring">' +
      '<svg viewBox="0 0 46 46"><circle class="t5-kr-bg" cx="23" cy="23" r="19" fill="none" stroke-width="5"/><circle class="t5-kr-fg" cx="23" cy="23" r="19" fill="none" stroke-width="5" stroke-linecap="round" transform="rotate(-90 23 23)" stroke-dasharray="' +
      ringFill.toFixed(1) + ' ' + ringC.toFixed(1) + '"/></svg>' +
      '</div>' +
      '<div class="t5-kpi-txt"><strong>' + rate + '%</strong><span>정상 대상 비율</span><small>' + fmtNum(nh.healthy) + ' / ' + fmtNum(nh.totalMonitored) + ' · 제외 ' + (nh.excluded.maintenance + nh.excluded.unused) + '</small></div>' +
      '</article>' +

      '<article class="t5-card t5-kpi" data-dash="go" data-v="fm" role="button" tabindex="0">' +
      '<div class="t5-kpi-ico is-crit">' + ico('lucide:alert-triangle', 2, 18) + '</div>' +
      '<div class="t5-kpi-txt"><strong>' + D.cards.alm.total + '건</strong><span>활성 알람 (장애 대상 ' + nh.fault + '개)</span><small>CR 19 · MJ 7 · MN 3 · WR 42</small></div>' +
      '</article>' +

      '<article class="t5-card t5-kpi" data-dash="go" data-v="nodes" role="button" tabindex="0">' +
      '<div class="t5-kpi-ico is-blue">' + ico('lucide:server', 2, 18) + '</div>' +
      '<div class="t5-kpi-txt"><strong>' + D.summary.nodes + ' NE · ' + D.summary.spans + ' Span</strong><span>장비 및 물리 선로</span><small>PSS-32 ×2 · PSS-16 ×3 · HW ' + D.cards.hw.total + '개</small></div>' +
      '</article>' +

      '<article class="t5-card t5-kpi" data-dash="go" data-v="trend" role="button" tabindex="0">' +
      '<div class="t5-kpi-ico is-cyan">' + ico('lucide:activity', 2, 18) + '</div>' +
      '<div class="t5-kpi-txt"><strong>' + D.opticalWarning.count + '포트</strong><span>광 파워 주의 포트</span><small>ILA-B · ILA-C · TEST-A 감시</small></div>' +
      '</article>' +
      '</div>' +

      '<div class="t5-main-grid">' +
      renderTopology() +
      '<div class="t5-right-stack">' +
      renderHealthCard(nh, D.cards.alm.total) +
      renderStatusAndHw(D) +
      '</div>' +
      '</div>' +

      renderBottomAlarms(D) +
      '</div>'
    );
  }

  function openSpecModal() {
    const nh = window.PSS_MOCK.dashboard.networkHealth;
    const taxRows = nh.taxonomy
      .map(([en, ko, desc]) => '<tr><td><b>' + esc(en) + '</b></td><td>' + esc(ko) + '</td><td>' + esc(desc) + '</td></tr>')
      .join('');
    const checkItems = nh.devChecklist
      .map((item, idx) => '<li><span class="spec-num">' + (idx + 1) + '</span><span>' + esc(item) + '</span></li>')
      .join('');
    const body =
      '<div class="nh-spec-modal">' +
      '<p class="nh-spec-lead">전체 관제 대상 대비 정상·주의·장애·미확인 비율 산정 기준 및 개발팀 API 확인 항목입니다.</p>' +
      '<h5>1. 관제 대상 상태 집계 기준 (Status Taxonomy)</h5>' +
      '<div class="cntw"><table class="cnt"><thead><tr><th>Status</th><th>구분</th><th>집계 기준</th></tr></thead><tbody>' + taxRows + '</tbody></table></div>' +
      '<h5>2. 개발팀 데이터 수집·집계 확인 항목</h5>' +
      '<ol class="nh-dev-list">' + checkItems + '</ol>' +
      '</div>';
    if (window.PSSApp && window.PSSApp.modal) {
      window.PSSApp.modal('Network Health 집계 기준 및 개발팀 API 확인서', body, [{ label: '닫기', primary: true }]);
    }
  }

  function bindDashEvents(host) {
    if (!host || host.dataset.t5Bound) return;
    host.dataset.t5Bound = '1';

    host.addEventListener('change', (e) => {
      const pathSel = e.target.closest('[data-t5-path]');
      if (pathSel) {
        ui.pathFilter = pathSel.value;
        host.innerHTML = renderDashboardHtml();
      }
    });

    host.addEventListener('click', (e) => {
      if (e.target.closest('[data-t5-clear]')) {
        ui.selectedNode = null;
        ui.selectedSev = null;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const rtab = e.target.closest('[data-t5-rtab]');
      if (rtab) {
        ui.rightTab = rtab.getAttribute('data-t5-rtab');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const sevEl = e.target.closest('[data-t5-sev]');
      if (sevEl) {
        const s = sevEl.getAttribute('data-t5-sev');
        ui.selectedSev = ui.selectedSev === s ? null : s;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const nodeEl = e.target.closest('[data-t5-node]');
      if (nodeEl) {
        const id = nodeEl.getAttribute('data-t5-node');
        ui.selectedNode = ui.selectedNode === id ? null : id;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const act = e.target.closest('[data-dash]');
      if (!act) return;
      const cmd = act.getAttribute('data-dash');
      if (cmd === 'open-spec') openSpecModal();
      else if (cmd === 'open-rd') window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute(window.PSS_MOCK.services.rows[0]);
      else if (cmd === 'refresh') {
        window.PSS_MOCK.dashboard.updatedAt = new Date().toLocaleTimeString('ko-KR');
        host.innerHTML = renderDashboardHtml();
        window.PSSApp && window.PSSApp.toast('실장비 관제 현황을 갱신했습니다.');
      } else if (cmd === 'go') {
        const v = act.getAttribute('data-v');
        if (v && window.PSSApp) window.PSSApp.openView(v);
      }
    });
  }

  window.PSSDashboard = {
    viewDash: renderDashboardHtml,
    bindDashEvents: bindDashEvents,
    skinBars: function () {},
    openSpecModal: openSpecModal
  };
})();
