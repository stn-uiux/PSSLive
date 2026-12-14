/**
 * PSS Live — Type 6 Executive Deep-Navy Hero & Top Pill Nav Dashboard
 *
 * Preserves 100% of Type 4's real PSS Live content & data contracts while applying
 * Mockup 2's UX/UI visual language:
 *  1. Top 3-Column Bento Grid (0.96fr | 2.04fr | 1.02fr):
 *     - Col 1: Deep Navy Executive Hero Health Card (Network Health 97.81%, Total/Healthy/Warning/Fault,
 *              Excluded Maintenance/Unused, Alarm Summary, 집계 기준·API & Routing Display)
 *     - Col 2: Unified Real 5-Node PSS Live ROADM Topology + Bottom Switchable Strip
 *              (By Resource Type 6종 ↔ Hardware Inventory 56개)
 *     - Col 3: Vertical Alarm Overview Donut (71 Alarms) + Network & Service Status (4) + 광파워 주의 14포트
 *  2. Bottom Full-Width 실시간 장애 현황 (Recent Active Alarms Table)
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
    { id: 'TEST-A', role: 'PSS-32 · 400GbE', x: 74, y: 126, hub: false, leg: 'both', alm: 6 },
    { id: 'ILA-A', role: 'PSS-16 · Working', x: 324, y: 126, hub: true, leg: 'W', alm: 1 },
    { id: 'ILA-B', role: 'PSS-16 · Protect', x: 200, y: 38, hub: false, leg: 'P', alm: 2 },
    { id: 'ILA-C', role: 'PSS-16 · Protect', x: 448, y: 204, hub: false, leg: 'P', alm: 2 },
    { id: 'TEST-B', role: 'PSS-32 · 400GbE', x: 574, y: 126, hub: false, leg: 'both', alm: 6 }
  ];

  const SPANS = [
    { id: 'w1', leg: 'W', from: 'TEST-A', to: 'ILA-A', dist: '30 km · 13.0/15.2 dB', lx: 199, ly: 147 },
    { id: 'w2', leg: 'W', from: 'ILA-A', to: 'TEST-B', dist: '30 km · 12.9/15.7 dB', lx: 449, ly: 106 },
    { id: 'p1', leg: 'P', from: 'TEST-A', to: 'ILA-B', dist: '20 km · 11.9/13.2 dB', lx: 112, ly: 66, warn: true },
    { id: 'p2', leg: 'P', from: 'ILA-B', to: 'ILA-A', dist: 'Internal / OTS', lx: 292, ly: 66 },
    { id: 'p3', leg: 'P', from: 'ILA-A', to: 'ILA-C', dist: '20 km · 11.8/12.2 dB', lx: 354, ly: 188, warn: true },
    { id: 'p4', leg: 'P', from: 'ILA-C', to: 'TEST-B', dist: '20 km · 12.1/11.5 dB', lx: 552, ly: 188, warn: true }
  ];

  const ui = {
    pathFilter: 'all',
    selectedNode: null,
    selectedSev: null,
    centerTab: 'res' // 'res' | 'hw'
  };

  function getNode(id) {
    return NODES.find((n) => n.id === id);
  }

  function renderHeroCard(D) {
    const nh = D.networkHealth;
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const r = 34;
    const C = 2 * Math.PI * r;
    const fill = (Number(rate) / 100) * C;
    const alm = D.cards.alm;
    const cr = alm.rows.find((x) => x[0] === 'Critical')?.[1] || 0;
    const mj = alm.rows.find((x) => x[0] === 'Major')?.[1] || 0;

    return (
      '<section class="t6-hero" aria-label="Network Health Overview Hero">' +
      '<div class="t6-hero-arc" aria-hidden="true">' +
      '<svg viewBox="0 0 260 200" fill="none"><path class="t6-arc-1" d="M 260 10 C 180 42, 130 104, 110 200" stroke-width="2.2"/><path class="t6-arc-2" d="M 260 44 C 195 72, 152 126, 138 200" stroke-width="1.2"/></svg>' +
      '</div>' +
      '<div class="t6-hero-top">' +
      '<span class="t6-hero-kicker">NETWORK HEALTH OVERVIEW</span>' +
      '<h2>PSS Live 광 네트워크<br>정상 관제 중</h2>' +
      '<div class="t6-hero-status"><i class="t6-live-dot"></i><span>' + esc(D.src) + '</span></div>' +
      '<div class="t6-hero-meta">노드 ' + D.summary.nodes + ' <em>|</em> 선로 ' + D.summary.spans + ' <em>|</em> 서비스 ' + D.summary.svc + '</div>' +
      '</div>' +

      '<div class="t6-hero-mid">' +
      '<div class="t6-hero-ring">' +
      '<svg viewBox="0 0 84 84"><circle class="t6-hr-bg" cx="42" cy="42" r="' + r + '" fill="none" stroke-width="8"/><circle class="t6-hr-fg" cx="42" cy="42" r="' + r + '" fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 42 42)" stroke-dasharray="' +
      fill.toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>' +
      '</div>' +
      '<div class="t6-hero-pct"><strong>' + rate + '%</strong><span>정상 대상 비율<br>제외: 유지보수 ' + nh.excluded.maintenance + ' · 미사용 ' + nh.excluded.unused + '</span></div>' +
      '<div class="t6-hero-nums">' +
      '<div><span>전체</span><b>' + fmtNum(nh.totalMonitored) + '</b></div>' +
      '<div><span>정상</span><b>' + fmtNum(nh.healthy) + '</b></div>' +
      '<div><span>주의</span><b>' + nh.warning + '</b></div>' +
      '<div><span>장애</span><b>' + nh.fault + '</b></div>' +
      '</div>' +
      '</div>' +

      '<div class="t6-hero-bot">' +
      '<button type="button" class="t6-hero-alm-head" data-dash="go" data-v="fm">' +
      '<span>활성 경보 (' + alm.total + '건 ≠ 장애 ' + nh.fault + '개)</span>' + ico('lucide:arrow-right', 2, 14) +
      '</button>' +
      '<div class="t6-hero-alm-row">' +
      '<button type="button" class="t6-ha-chip is-crit' + (ui.selectedSev === 'Critical' ? ' is-sel' : '') + '" data-t6-sev="Critical"><i></i><strong>' + cr + '</strong><span>Critical</span></button>' +
      '<button type="button" class="t6-ha-chip is-maj' + (ui.selectedSev === 'Major' ? ' is-sel' : '') + '" data-t6-sev="Major"><i></i><strong>' + mj + '</strong><span>Major</span></button>' +
      '</div>' +
      '<div class="t6-hero-actions">' +
      '<button type="button" class="t6-hero-btn" data-dash="open-spec">집계 기준 · API</button>' +
      '<button type="button" class="t6-hero-btn is-cyan" data-dash="open-rd">Routing Display ↗</button>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function renderCenterCard(D) {
    const activePath = ui.pathFilter;
    const selNode = ui.selectedNode;
    const nh = D.networkHealth;
    const hw = D.cards.hw;
    const hwTot = hw.rows.reduce((s, x) => s + x[1], 0) || hw.total || 1;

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

      const cls = ['t6-topo-line', isWorking ? 'is-w' : 'is-p', isHighlight ? 'is-beam' : '', sp.warn ? 'is-warn' : '', isDim ? 'is-dim' : '']
        .filter(Boolean)
        .join(' ');
      const lx = sp.lx != null ? sp.lx : mx;
      const ly = sp.ly != null ? sp.ly : my + (a.y === b.y ? 17 : -7);
      const pillW = Math.max(76, sp.dist.length * 5.7 + 14);
      return (
        '<g class="t6-span-g" data-dash="open-rd" role="button" tabindex="0">' +
        (isHighlight
          ? '<line class="t6-topo-glow ' + (isWorking ? 'is-w' : 'is-p') + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>'
          : '') +
        '<line class="' + cls + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>' +
        '<g class="t6-span-tag' + (sp.warn ? ' is-warn' : '') + (isDim ? ' is-dim' : '') + '" transform="translate(' + lx.toFixed(1) + ',' + ly.toFixed(1) + ')">' +
        '<rect x="' + (-pillW / 2).toFixed(1) + '" y="-9" width="' + pillW.toFixed(1) + '" height="17" rx="5.5"/>' +
        '<text class="t6-span-lbl" x="0" y="2.8" text-anchor="middle">' + esc(sp.dist) + '</text></g>' +
        '<title>' + esc(sp.from + ' ↔ ' + sp.to + ' · ' + sp.dist) + '</title>' +
        '</g>'
      );
    }).join('');

    const nodesSvg = NODES.map((n) => {
      const isSel = selNode === n.id || (!selNode && n.hub);
      const isDim = (activePath === 'W' && n.leg === 'P') || (activePath === 'P' && n.leg === 'W');
      const box = isSel ? 44 : 36;
      const half = box / 2;
      const starR = isSel ? 10.5 : 8.5;
      const lblY = n.y + half + 14;
      return (
        '<g class="t6-node-g' + (isSel ? ' is-hub' : '') + (isDim ? ' is-dim' : '') + '" data-t6-node="' + esc(n.id) + '" role="button" tabindex="0">' +
        '<rect class="t6-node-box" x="' + (n.x - half) + '" y="' + (n.y - half) + '" width="' + box + '" height="' + box + '" rx="10"/>' +
        '<path class="t6-node-star" d="M ' + n.x + ' ' + (n.y - starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x + starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y + starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x - starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y - starR) + ' Z"/>' +
        '<text class="t6-node-name" x="' + n.x + '" y="' + lblY + '" text-anchor="middle">' + esc(n.id) + '</text>' +
        '<text class="t6-node-sub" x="' + n.x + '" y="' + (lblY + 11) + '" text-anchor="middle">' + esc(n.role) + '</text>' +
        '</g>'
      );
    }).join('');

    const resGrid =
      '<div class="t6-res-grid">' +
      nh.resources
        .map((res) => {
          const aff = res.fault + res.warning + res.unknown;
          const okPct = Math.max(0, ((res.total - aff) / Math.max(1, res.total)) * 100);
          const wPct = (res.warning / Math.max(1, res.total)) * 100;
          const fPct = (res.fault / Math.max(1, res.total)) * 100;
          return (
            '<button type="button" class="t6-res-item" data-dash="go" data-v="' + esc(res.go) + '">' +
            '<div class="t6-ri-top"><span>' + esc(res.label) + (res.source === 'proposal' ? ' <em class="t6-api-tag">API</em>' : '') + '</span><b class="m">' + res.fault + ' / ' + fmtNum(res.total) + '</b></div>' +
            '<div class="t6-ri-bar"><i class="is-ok" style="width:' + okPct.toFixed(1) + '%"></i><i class="is-warn" style="width:' + wPct.toFixed(1) + '%"></i><i class="is-crit" style="width:' + fPct.toFixed(1) + '%"></i></div>' +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    const hwSegs = hw.rows
      .map(([name, val], i) => '<div class="hw-seg s-' + ((i % 7) + 1) + '" style="flex:' + val + ' 1 0" title="' + esc(name) + ': ' + val + '개"></div>')
      .join('');
    const hwList = hw.rows
      .map(([name, val], i) => '<span class="t6-hw-chip"><i class="hw-dot s-' + ((i % 7) + 1) + '"></i>' + esc(name) + ' <b>' + val + '</b><em>(' + Math.round((val / hwTot) * 100) + '%)</em></span>')
      .join('');
    const hwBlock = '<div class="t6-hw-strip"><div class="hw-bar">' + hwSegs + '</div><div class="t6-hw-chips">' + hwList + '</div></div>';

    return (
      '<section class="t6-card t6-center-card" aria-label="Optical Topology & Resource Health">' +
      '<div class="t6-card-head">' +
      '<div class="t6-ch-l">' +
      '<h3>Optical Topology (5 NE)</h3>' +
      (selNode ? '<button type="button" class="t6-chip-clear" data-t6-clear>노드: ' + esc(selNode) + ' ✕</button>' : '') +
      '</div>' +
      '<div class="t6-ch-r">' +
      '<select class="t6-select" data-t6-path aria-label="광 경로 필터">' +
      '<option value="all"' + (activePath === 'all' ? ' selected' : '') + '>전체 경로</option>' +
      '<option value="W"' + (activePath === 'W' ? ' selected' : '') + '>Working Path</option>' +
      '<option value="P"' + (activePath === 'P' ? ' selected' : '') + '>Protection Path</option>' +
      '<option value="warn"' + (activePath === 'warn' ? ' selected' : '') + '>광파워 주의 구간</option>' +
      '</select>' +
      '<button type="button" class="t6-icon-btn" data-dash="open-rd" title="Routing Display 열기" aria-label="Routing Display">' +
      ico('lucide:maximize-2', 1.9, 15) +
      '</button>' +
      '</div>' +
      '</div>' +

      '<div class="t6-topo-stage">' +
      '<svg class="t6-topo-svg" viewBox="0 0 648 258" preserveAspectRatio="xMidYMid meet">' +
      linesSvg +
      nodesSvg +
      '</svg>' +
      '</div>' +

      '<div class="t6-spectrum">' +
      '<div class="t6-sp-head">' +
      '<div class="t6-ctabs" role="tablist">' +
      '<button type="button" role="tab" class="t6-ctab" data-t6-ctab="res" aria-selected="' + (ui.centerTab === 'res' ? 'true' : 'false') + '">By Resource Type (6종)</button>' +
      '<button type="button" role="tab" class="t6-ctab" data-t6-ctab="hw" aria-selected="' + (ui.centerTab === 'hw' ? 'true' : 'false') + '">Hardware Inventory (' + hw.total + '개)</button>' +
      '</div>' +
      '<span class="t6-sp-cap">광파워 주의 ' + D.opticalWarning.count + '포트 · ' + esc(D.updatedAt) + '</span>' +
      '</div>' +
      (ui.centerTab === 'res' ? resGrid : hwBlock) +
      '</div>' +
      '</section>'
    );
  }

  function renderRightColumn(D) {
    const alm = D.cards.alm;
    const totalAlm = alm.rows.reduce((s, x) => s + x[1], 0) || 1;
    const sevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)' }
    };
    const items = alm.rows.map(([k, v]) => ({
      key: k,
      val: v,
      pct: Math.round((v / totalAlm) * 100),
      ...(sevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-warning)' })
    }));

    const r = 36;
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
          '" cx="48" cy="48" r="' + r + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 11 : 9.5) + '" stroke-dasharray="' + draw.toFixed(1) + ' ' + (C - draw).toFixed(1) +
          '" stroke-dashoffset="' + off.toFixed(1) + '" data-t6-sev="' + esc(it.key) + '"/>'
        );
      })
      .join('');

    const statusDefs = [
      { key: 'phys', ico: 'lucide:git-fork', label: 'Physical Connections', go: 'pcon' },
      { key: 'conn', ico: 'lucide:network', label: 'Connections', go: 'icon' },
      { key: 'inf', ico: 'lucide:layers', label: 'Infrastructure', go: 'icon' },
      { key: 'svc', ico: 'lucide:box', label: 'Services', go: 'scon', hasRd: true }
    ];

    return (
      '<section class="t6-card t6-perf-card" aria-label="Alarm Overview & Network Status">' +
      '<div class="t6-card-head">' +
      '<h3>Alarm Overview</h3>' +
      '<button type="button" class="t6-icon-btn" data-dash="go" data-v="fm" title="Fault Management 열기" aria-label="Fault Management">' +
      ico('lucide:external-link', 1.9, 14) +
      '</button>' +
      '</div>' +

      '<div class="t6-alm-box">' +
      '<div class="t6-donut-wrap">' +
      '<svg viewBox="0 0 96 96"><circle class="ao-track" cx="48" cy="48" r="' + r + '" fill="none" stroke-width="9.5"/><g transform="rotate(-90 48 48)">' + arcs + '</g></svg>' +
      '<div class="t6-donut-mid"><strong>' + alm.total + '</strong><span>Alarms</span></div>' +
      '</div>' +
      '<div class="t6-sev-list">' +
      items
        .map(
          (it) =>
            '<button type="button" class="t6-sev-btn' + (ui.selectedSev === it.key ? ' is-sel' : '') + '" data-t6-sev="' + esc(it.key) + '">' +
            '<i style="background:' + it.token + '"></i><span>' + esc(it.key) + '</span><b>' + it.val + '</b><em>' + it.pct + '%</em>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +

      '<div class="t6-ns-section">' +
      '<div class="t6-ns-head"><h4>Network &amp; Service Status</h4><span class="t6-range-pill is-warn">' + ico('lucide:activity', 2, 11) + '광파워 주의 ' + D.opticalWarning.count + '</span></div>' +
      '<div class="t6-ns-list">' +
      statusDefs
        .map((def) => {
          const c = D.cards[def.key];
          const tot = c.of != null ? c.of : c.total;
          return (
            '<div class="t6-ns-row" data-dash="go" data-v="' + def.go + '" role="button" tabindex="0">' +
            '<span class="t6-ns-ico">' + ico(def.ico, 1.9, 14) + '</span>' +
            '<div class="t6-ns-info"><b>' + esc(def.label) + '</b><small>' + esc(c.rows[0] ? c.rows[0][0] : '정상') + '</small></div>' +
            (def.hasRd ? '<button type="button" class="t6-mini-rd" data-dash="open-rd">Routing ↗</button>' : '') +
            '<strong class="m">' + c.total + ' / ' + tot + '</strong>' +
            '</div>'
          );
        })
        .join('') +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function renderAlarmsTable(D) {
    const all = D.recentAlarms || [];
    const filtered = all.filter((a) => {
      if (ui.selectedNode && a.node !== ui.selectedNode) return false;
      if (ui.selectedSev && a.sev !== ui.selectedSev) return false;
      return true;
    });
    const alm = D.cards.alm;
    const sevCls = (s) =>
      s === 'Critical' ? 'is-crit' : s === 'Major' ? 'is-maj' : s === 'Minor' ? 'is-min' : 'is-wrn';

    const rowsHtml = filtered
      .slice(0, 6)
      .map((a) => {
        const cls = sevCls(a.sev);
        return (
          '<tr data-dash="go" data-v="fm" role="button" tabindex="0">' +
          '<td><span class="t6-sev-cell ' + cls + '"><i></i>' + esc(a.sev) + '</span></td>' +
          '<td class="m"><b>' + esc(a.node) + '</b></td>' +
          '<td class="m">' + esc(a.port) + '</td>' +
          '<td class="m">' + esc(a.cond) + '</td>' +
          '<td class="t6-desc-cell">' + esc(a.desc) + '</td>' +
          '<td class="m">' + esc(a.time) + '</td>' +
          '<td><span class="t6-status-pill ' + cls + '">Active</span></td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<section class="t6-card t6-alarms-card" aria-label="실시간 장애 목록">' +
      '<div class="t6-card-head">' +
      '<div class="t6-ch-l">' +
      '<h3>실시간 장애 현황 (Fault Management)</h3>' +
      '<span class="t6-alm-pill">총 ' + alm.total + '건 · 고유 장애 대상 ' + D.networkHealth.fault + '개</span>' +
      (ui.selectedNode || ui.selectedSev
        ? '<button type="button" class="t6-chip-clear" data-t6-clear>필터 해제 ✕</button>'
        : '') +
      '</div>' +
      '<button type="button" class="t6-link-btn" data-dash="go" data-v="fm">전체 경보 보기 ' + ico('lucide:arrow-right', 2, 13) + '</button>' +
      '</div>' +
      '<div class="t6-tbl-wrap">' +
      '<table class="t6-tbl">' +
      '<thead><tr><th>등급</th><th>노드</th><th>포트</th><th>Condition</th><th>Description</th><th>발생 시각</th><th>상태</th></tr></thead>' +
      '<tbody>' + (rowsHtml || '<tr><td colspan="7" class="t6-empty">선택한 조건에 해당하는 경보가 없습니다.</td></tr>') + '</tbody>' +
      '</table>' +
      '</div>' +
      '</section>'
    );
  }

  function renderDashboardHtml() {
    const D = window.PSS_MOCK.dashboard;
    return (
      '<div class="t6-dash">' +
      '<div class="t6-top-grid">' +
      renderHeroCard(D) +
      renderCenterCard(D) +
      renderRightColumn(D) +
      '</div>' +
      renderAlarmsTable(D) +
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
    if (!host || host.dataset.t6Bound) return;
    host.dataset.t6Bound = '1';

    host.addEventListener('change', (e) => {
      const pathSel = e.target.closest('[data-t6-path]');
      if (pathSel) {
        ui.pathFilter = pathSel.value;
        host.innerHTML = renderDashboardHtml();
      }
    });

    host.addEventListener('click', (e) => {
      if (e.target.closest('[data-t6-clear]')) {
        ui.selectedNode = null;
        ui.selectedSev = null;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const ctab = e.target.closest('[data-t6-ctab]');
      if (ctab) {
        ui.centerTab = ctab.getAttribute('data-t6-ctab');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const sevBtn = e.target.closest('[data-t6-sev]');
      if (sevBtn) {
        const s = sevBtn.getAttribute('data-t6-sev');
        ui.selectedSev = ui.selectedSev === s ? null : s;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const nodeEl = e.target.closest('[data-t6-node]');
      if (nodeEl) {
        const id = nodeEl.getAttribute('data-t6-node');
        ui.selectedNode = ui.selectedNode === id ? null : id;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const act = e.target.closest('[data-dash]');
      if (!act) return;
      const cmd = act.getAttribute('data-dash');
      if (cmd === 'open-spec') openSpecModal();
      else if (cmd === 'open-rd') window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute(window.PSS_MOCK.services.rows[0]);
      else if (cmd === 'go') {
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
