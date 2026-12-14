/**
 * PSS Live — Type 7 Cosmic Dark Neon Cyber-Glass NOC Dashboard
 *
 * Default Dark Mode (data-theme="dark") preserving 100% of Type 4's real PSS Live
 * data & contracts while applying Mockup 3's glowing neon cyber-glass UX/UI:
 *  1. Cosmic Header Bar (Network Operations Dashboard · Live badge · Routing Display · API Spec)
 *  2. 5-Column Glowing Neon KPI Cards (Network Health 97.81%, Nodes 5, Connections 11, Services 1, Alarms 71)
 *  3. 2-Column Main Split:
 *     - Left: Luminous Curved Optical Network Topology (5 Real PSS Live ROADM Nodes,
 *             Neon Cyan Working Beam, PANTONE Purple Protection Curves, Amber Optical Warning Callout)
 *     - Right Top: Glowing Cyan→Purple 180° Semi-Circle Network Health Gauge
 *     - Right Bottom: By Resource Type (6종) Glowing Progress Bars
 *  4. 3-Column Bottom Neon Row:
 *     - Col 1: Alarm Overview Neon Donut (71 Alarms, click-filter)
 *     - Col 2: Hardware Inventory (Neon Equalizer Bars, 56개) ↔ Network & Service Status (4)
 *     - Col 3: 실시간 장애 (Recent Alarms compact glowing feed)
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
    { id: 'TEST-A', role: 'PSS-32 ROADM', x: 96, y: 148, hub: false, leg: 'both', badge: 'CR 6' },
    { id: 'ILA-A', role: 'PSS-16 Working', x: 344, y: 148, hub: true, leg: 'W', badge: 'MJ 1' },
    { id: 'ILA-B', role: 'PSS-16 Protect', x: 214, y: 54, hub: false, leg: 'P', badge: '광파워 주의' },
    { id: 'ILA-C', role: 'PSS-16 Protect', x: 478, y: 238, hub: false, leg: 'P', badge: '광파워 주의', warn: true },
    { id: 'TEST-B', role: 'PSS-32 ROADM', x: 592, y: 148, hub: false, leg: 'both', badge: 'CR 6' }
  ];

  const SPANS = [
    { id: 'w1', leg: 'W', from: 'TEST-A', to: 'ILA-A', d: 'M 126 148 L 310 148', lx: 218, ly: 132, tag: '30 km · 13.0/15.2 dB' },
    { id: 'w2', leg: 'W', from: 'ILA-A', to: 'TEST-B', d: 'M 378 148 L 562 148', lx: 470, ly: 132, tag: '30 km · 12.9/15.7 dB' },
    { id: 'p1', leg: 'P', from: 'TEST-A', to: 'ILA-B', d: 'M 116 122 Q 140 70 186 58', lx: 122, ly: 72, tag: '20 km · 11.9 dB' },
    { id: 'p2', leg: 'P', from: 'ILA-B', to: 'ILA-A', d: 'M 244 62 Q 302 74 328 118', lx: 318, ly: 66, tag: '9550 GHz · W/P' },
    { id: 'p3', leg: 'P', from: 'ILA-A', to: 'ILA-C', d: 'M 366 176 Q 402 224 448 234', lx: 386, ly: 238, tag: '20 km · 11.8 dB' },
    { id: 'p4', leg: 'P', from: 'ILA-C', to: 'TEST-B', d: 'M 508 232 Q 560 218 584 176', lx: 562, ly: 224, tag: '-14.23 dBm · 주의', warn: true }
  ];

  const ui = {
    pathFilter: 'all',
    selectedNode: null,
    selectedSev: null,
    midTab: 'hw' // 'hw' | 'status'
  };

  function renderTopKpis(D) {
    const nh = D.networkHealth;
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const r = 19;
    const C = 2 * Math.PI * r;
    const fill = (Number(rate) / 100) * C;

    return (
      '<div class="t7-kpi-row">' +
      '<article class="t7-glass t7-kpi is-cyan" data-dash="open-spec" role="button" tabindex="0">' +
      '<div class="t7-kpi-ring">' +
      '<svg viewBox="0 0 48 48"><circle class="t7-kr-bg" cx="24" cy="24" r="' + r + '" fill="none" stroke-width="5.5"/><circle class="t7-kr-fg" cx="24" cy="24" r="' + r + '" fill="none" stroke-width="5.5" stroke-linecap="round" transform="rotate(-90 24 24)" stroke-dasharray="' +
      fill.toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>' +
      '</div>' +
      '<div class="t7-kpi-txt"><span>Network Health</span><strong>' + rate + '%</strong><small class="is-ok">정상 ' + fmtNum(nh.healthy) + ' / ' + fmtNum(nh.totalMonitored) + '</small></div>' +
      '</article>' +

      '<article class="t7-glass t7-kpi is-purple" data-dash="go" data-v="nodes" role="button" tabindex="0">' +
      '<div class="t7-kpi-ico is-purple">' + ico('lucide:server', 1.9, 19) + '</div>' +
      '<div class="t7-kpi-txt"><span>Network Elements</span><strong>' + D.summary.nodes + '</strong><small>PSS-32 ×2 · PSS-16 ×3</small></div>' +
      '</article>' +

      '<article class="t7-glass t7-kpi is-blue" data-dash="go" data-v="pcon" role="button" tabindex="0">' +
      '<div class="t7-kpi-ico is-blue">' + ico('lucide:link-2', 1.9, 19) + '</div>' +
      '<div class="t7-kpi-txt"><span>Connections</span><strong>' + D.cards.conn.of + '</strong><small>물리 선로 ' + D.summary.spans + ' · OCh ' + D.summary.infra + '</small></div>' +
      '</article>' +

      '<article class="t7-glass t7-kpi is-indigo" data-dash="go" data-v="scon" role="button" tabindex="0">' +
      '<div class="t7-kpi-ico is-indigo">' + ico('lucide:layers', 1.9, 19) + '</div>' +
      '<div class="t7-kpi-txt"><span>Active Services</span><strong>' + D.summary.svc + '</strong><small>광파워 주의 ' + D.opticalWarning.count + '포트</small></div>' +
      '</article>' +

      '<article class="t7-glass t7-kpi is-crit" data-dash="go" data-v="fm" role="button" tabindex="0">' +
      '<div class="t7-kpi-ico is-crit">' + ico('lucide:alert-triangle', 1.9, 19) + '</div>' +
      '<div class="t7-kpi-txt"><span>Active Alarms</span><strong>' + D.cards.alm.total + '</strong><small class="is-crit">CR 19 · 장애 대상 ' + nh.fault + '개</small></div>' +
      '</article>' +
      '</div>'
    );
  }

  function renderNeonTopology() {
    const selNode = ui.selectedNode;
    const pf = ui.pathFilter;

    const spansSvg = SPANS.map((sp) => {
      const isW = sp.leg === 'W';
      const isDim =
        (pf === 'W' && !isW) ||
        (pf === 'P' && isW) ||
        (pf === 'warn' && !sp.warn) ||
        (selNode && sp.from !== selNode && sp.to !== selNode);
      const cls = ['t7-span-path', isW ? 'is-w' : 'is-p', sp.warn ? 'is-warn' : '', isDim ? 'is-dim' : ''].filter(Boolean).join(' ');
      const glowCls = ['t7-span-glow', isW ? 'is-w' : 'is-p', sp.warn ? 'is-warn' : '', isDim ? 'is-dim' : ''].filter(Boolean).join(' ');

      return (
        '<g class="t7-span-g" data-dash="open-rd" role="button" tabindex="0">' +
        '<path class="' + glowCls + '" d="' + sp.d + '" fill="none"/>' +
        '<path class="' + cls + '" d="' + sp.d + '" fill="none"/>' +
        '<g class="t7-span-pill' + (sp.warn ? ' is-warn' : '') + (isDim ? ' is-dim' : '') + '" transform="translate(' + sp.lx + ',' + sp.ly + ')">' +
        '<rect x="-54" y="-11" width="108" height="20" rx="6"/>' +
        '<text x="0" y="2.5" text-anchor="middle">' + esc(sp.tag) + '</text>' +
        '</g>' +
        '<title>' + esc(sp.from + ' ↔ ' + sp.to + ' · ' + sp.tag) + ' (클릭 시 Routing Display)</title>' +
        '</g>'
      );
    }).join('');

    const nodesSvg = NODES.map((n) => {
      const isSel = selNode === n.id || (!selNode && n.hub);
      const isDim = (pf === 'W' && n.leg === 'P') || (pf === 'P' && n.leg === 'W');
      const sz = isSel ? 54 : 44;
      const half = sz / 2;
      const starR = isSel ? 12 : 9.5;
      return (
        '<g class="t7-node-g' + (isSel ? ' is-hub' : '') + (n.warn ? ' is-warn' : '') + (isDim ? ' is-dim' : '') + '" data-t7-node="' + esc(n.id) + '" role="button" tabindex="0">' +
        '<rect class="t7-node-halo" x="' + (n.x - half - 4) + '" y="' + (n.y - half - 4) + '" width="' + (sz + 8) + '" height="' + (sz + 8) + '" rx="15"/>' +
        '<rect class="t7-node-box" x="' + (n.x - half) + '" y="' + (n.y - half) + '" width="' + sz + '" height="' + sz + '" rx="12"/>' +
        '<path class="t7-node-star" d="M ' + n.x + ' ' + (n.y - starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x + starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y + starR) +
        ' Q ' + n.x + ' ' + n.y + ' ' + (n.x - starR) + ' ' + n.y +
        ' Q ' + n.x + ' ' + n.y + ' ' + n.x + ' ' + (n.y - starR) + ' Z"/>' +
        '<text class="t7-node-name" x="' + n.x + '" y="' + (n.y + half + 15) + '" text-anchor="middle">' + esc(n.id) + '</text>' +
        '<text class="t7-node-sub" x="' + n.x + '" y="' + (n.y + half + 26) + '" text-anchor="middle">' + esc(n.role) + '</text>' +
        '<title>' + esc(n.id + ' (' + n.role + ') · ' + n.badge) + '</title>' +
        '</g>'
      );
    }).join('');

    return (
      '<section class="t7-glass t7-topo-card" aria-label="Optical Network Topology">' +
      '<div class="t7-card-head">' +
      '<div class="t7-ch-l">' +
      '<h3>Optical Network Topology</h3>' +
      '<div class="t7-leg-row">' +
      '<button type="button" class="t7-leg-btn' + (pf === 'all' ? ' is-on' : '') + '" data-t7-path="all">전체</button>' +
      '<button type="button" class="t7-leg-btn' + (pf === 'W' ? ' is-on' : '') + '" data-t7-path="W"><i class="is-w"></i>Working</button>' +
      '<button type="button" class="t7-leg-btn' + (pf === 'P' ? ' is-on' : '') + '" data-t7-path="P"><i class="is-p"></i>Protection</button>' +
      '<button type="button" class="t7-leg-btn' + (pf === 'warn' ? ' is-on' : '') + '" data-t7-path="warn"><i class="is-warn"></i>광파워 주의</button>' +
      '</div>' +
      (selNode ? '<button type="button" class="t7-chip-clear" data-t7-clear>노드: ' + esc(selNode) + ' ✕</button>' : '') +
      '</div>' +
      '<button type="button" class="t7-icon-btn" data-dash="open-rd" title="End-to-End Routing Display 열기" aria-label="Routing Display">' +
      ico('lucide:maximize-2', 1.9, 14) +
      '</button>' +
      '</div>' +
      '<div class="t7-topo-stage">' +
      '<svg class="t7-topo-svg" viewBox="0 0 688 286" preserveAspectRatio="xMidYMid meet">' +
      spansSvg +
      nodesSvg +
      '</svg>' +
      '</div>' +
      '</section>'
    );
  }

  function renderRightStack(D) {
    const nh = D.networkHealth;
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
          '<button type="button" class="t7-res-row" data-dash="go" data-v="' + esc(res.go) + '">' +
          '<span class="t7-res-lbl">' + esc(res.label) + (res.source === 'proposal' ? ' <em class="t7-api-tag">API</em>' : '') + '</span>' +
          '<span class="t7-res-bar"><i class="is-ok" style="width:' + okPct.toFixed(1) + '%"></i><i class="is-warn" style="width:' + wPct.toFixed(1) + '%"></i><i class="is-crit" style="width:' + fPct.toFixed(1) + '%"></i></span>' +
          '<b class="m">' + res.fault + ' / ' + fmtNum(res.total) + '</b>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="t7-right-stack">' +
      '<section class="t7-glass t7-health-card" aria-label="Network Health Overview">' +
      '<div class="t7-card-head">' +
      '<h3>Network Health Overview</h3>' +
      '<button type="button" class="t7-link-btn" data-dash="open-spec">집계 기준 · API</button>' +
      '</div>' +
      '<div class="t7-health-body">' +
      '<div class="t7-gauge-wrap">' +
      '<svg class="t7-gauge-svg" viewBox="0 0 136 78">' +
      '<defs><linearGradient id="t7GaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" class="t7-g1"/><stop offset="55%" class="t7-g2"/><stop offset="100%" class="t7-g3"/>' +
      '</linearGradient></defs>' +
      '<path class="t7-gauge-track" d="M 16 68 A 52 52 0 0 1 120 68" fill="none" stroke-width="10" stroke-linecap="round"/>' +
      '<path class="t7-gauge-fill" d="M 16 68 A 52 52 0 0 1 120 68" fill="none" stroke="url(#t7GaugeGrad)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' +
      fillLen.toFixed(1) + ' ' + halfC.toFixed(1) + '"/>' +
      '</svg>' +
      '<div class="t7-gauge-val"><strong>' + rate + '%</strong><span>Network Health</span></div>' +
      '</div>' +
      '<div class="t7-health-stats">' +
      '<div><i class="is-ok"></i><span>정상</span><b>' + fmtNum(nh.healthy) + '</b><em>97.8%</em></div>' +
      '<div><i class="is-warn"></i><span>주의</span><b>' + nh.warning + '</b><em>1.3%</em></div>' +
      '<div><i class="is-crit"></i><span>장애</span><b>' + nh.fault + '</b><em>0.7%</em></div>' +
      '<div><i class="is-unk"></i><span>미확인</span><b>' + nh.unknown + '</b><em>0.2%</em></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="t7-glass t7-res-card" aria-label="By Resource Type">' +
      '<div class="t7-card-head">' +
      '<h3>By Resource Type</h3>' +
      '<span class="t7-dedup-pill">알람 ' + D.cards.alm.total + '건 ≠ 장애 대상 ' + nh.fault + '개</span>' +
      '</div>' +
      '<div class="t7-res-list">' + resRows + '</div>' +
      '</section>' +
      '</div>'
    );
  }

  function renderBottomRow(D) {
    /* Col 1: Alarm Overview Neon Donut */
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
    const r = 38;
    const C = 2 * Math.PI * r;
    let acc = 0;
    const arcs = items
      .filter((i) => i.val > 0)
      .map((it) => {
        const seg = (it.val / totalAlm) * C;
        const draw = Math.max(2, seg - 2.4);
        const off = -acc;
        acc += seg;
        const isSel = ui.selectedSev === it.key;
        const isDim = ui.selectedSev && !isSel;
        return (
          '<circle class="ao-arc ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" cx="50" cy="50" r="' + r + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 12 : 10) + '" stroke-dasharray="' + draw.toFixed(1) + ' ' + (C - draw).toFixed(1) +
          '" stroke-dashoffset="' + off.toFixed(1) + '" data-t7-sev="' + esc(it.key) + '"/>'
        );
      })
      .join('');

    /* Col 2: Neon Equalizer Hardware Inventory (56개) ↔ Network & Service Status (4) */
    const hw = D.cards.hw;
    const maxHw = Math.max.apply(null, hw.rows.map((x) => x[1])) || 14;
    const hwEqBars = hw.rows
      .map(([name, val], i) => {
        const hPct = Math.max(18, Math.round((val / maxHw) * 100));
        const tone = i < 3 ? 'is-cyan' : i < 5 ? 'is-blue' : 'is-purple';
        return (
          '<div class="t7-eq-col" data-dash="go" data-v="hwinv" role="button" tabindex="0" title="' + esc(name + ': ' + val + '개') + '">' +
          '<b class="t7-eq-val">' + val + '</b>' +
          '<div class="t7-eq-track"><div class="t7-eq-fill ' + tone + '" style="height:' + hPct + '%"></div></div>' +
          '<span class="t7-eq-lbl">' + esc(name) + '</span>' +
          '</div>'
        );
      })
      .join('');

    const statusDefs = [
      { key: 'phys', ico: 'lucide:git-fork', label: 'Physical', go: 'pcon' },
      { key: 'conn', ico: 'lucide:network', label: 'Connections', go: 'icon' },
      { key: 'inf', ico: 'lucide:layers', label: 'Infrastructure', go: 'icon' },
      { key: 'svc', ico: 'lucide:box', label: 'Services', go: 'scon', hasRd: true }
    ];
    const nsGrid =
      '<div class="t7-ns-grid">' +
      statusDefs
        .map((def) => {
          const c = D.cards[def.key];
          const tot = c.of != null ? c.of : c.total;
          return (
            '<div class="t7-ns-tile" data-dash="go" data-v="' + def.go + '" role="button" tabindex="0">' +
            '<div class="t7-ns-t">' + ico(def.ico, 1.9, 13) + '<b>' + esc(def.label) + '</b><strong class="m">' + c.total + '/' + tot + '</strong></div>' +
            '<div class="t7-ns-b"><span>' + esc(c.rows[0] ? c.rows[0][0] : '정상') + '</span>' +
            (def.hasRd ? '<button type="button" class="t7-mini-rd" data-dash="open-rd">Routing ↗</button>' : '') +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    /* Col 3: Compact Neon Recent Alarms Feed */
    const all = D.recentAlarms || [];
    const filtered = all.filter((a) => {
      if (ui.selectedNode && a.node !== ui.selectedNode) return false;
      if (ui.selectedSev && a.sev !== ui.selectedSev) return false;
      return true;
    });
    const almList = filtered
      .slice(0, 5)
      .map((a) => {
        const sm = sevMeta[a.sev] || { cls: 'is-wrn' };
        return (
          '<button type="button" class="t7-alm-item" data-dash="go" data-v="fm">' +
          '<span class="t7-ai-ico ' + sm.cls + '">' + ico('lucide:alert-triangle', 2, 13) + '</span>' +
          '<b class="m">' + esc(a.node) + '</b>' +
          '<span class="t7-ai-port m">' + esc(a.port) + '</span>' +
          '<span class="t7-ai-desc">' + esc(a.desc) + '</span>' +
          '<span class="t7-ai-tm m">' + esc(a.time) + '</span>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="t7-bot-row">' +
      /* Col 1: Alarm Overview Donut (Left) */
      '<section class="t7-glass t7-bot-alm" aria-label="Alarm Overview">' +
      '<div class="t7-card-head"><h3>Alarm Overview</h3><button type="button" class="t7-link-btn" data-dash="go" data-v="fm">전체 ↗</button></div>' +
      '<div class="t7-alm-wrap">' +
      '<div class="t7-donut-box">' +
      '<svg viewBox="0 0 100 100"><circle class="ao-track" cx="50" cy="50" r="' + r + '" fill="none" stroke-width="10"/><g transform="rotate(-90 50 50)">' + arcs + '</g></svg>' +
      '<div class="t7-donut-mid"><strong>' + alm.total + '</strong><span>Alarms</span></div>' +
      '</div>' +
      '<div class="t7-sev-list">' +
      items
        .map(
          (it) =>
            '<button type="button" class="t7-sev-btn' + (ui.selectedSev === it.key ? ' is-sel' : '') + '" data-t7-sev="' + esc(it.key) + '">' +
            '<i style="background:' + it.token + '"></i><span>' + esc(it.key) + '</span><b>' + it.val + '</b><em>' + it.pct + '%</em>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +
      '</section>' +

      /* Col 2: 실시간 장애 — Immediately adjacent to Alarm Overview for direct visual filtering */
      '<section class="t7-glass t7-bot-feed" aria-label="실시간 장애">' +
      '<div class="t7-card-head">' +
      '<div class="t7-ch-l"><h3>실시간 장애</h3>' +
      (ui.selectedSev ? '<span class="t7-flt-tag">' + esc(ui.selectedSev) + ' (' + filtered.length + ')</span>' : '') +
      (ui.selectedNode || ui.selectedSev ? '<button type="button" class="t7-chip-clear" data-t7-clear>해제 ✕</button>' : '') +
      '</div>' +
      '<button type="button" class="t7-link-btn" data-dash="go" data-v="fm">View All ' + ico('lucide:arrow-right', 2, 12) + '</button>' +
      '</div>' +
      '<div class="t7-alm-feed">' + (almList || '<div class="t7-empty">선택한 조건의 경보가 없습니다.</div>') + '</div>' +
      '</section>' +

      /* Col 3: Hardware Inventory / Network & Service Status (Right) */
      '<section class="t7-glass t7-bot-mid" aria-label="Hardware Inventory & Service Status">' +
      '<div class="t7-card-head">' +
      '<div class="t7-mtabs" role="tablist">' +
      '<button type="button" role="tab" class="t7-mtab" data-t7-mtab="hw" aria-selected="' + (ui.midTab === 'hw' ? 'true' : 'false') + '">Hardware Inventory (' + hw.total + '개)</button>' +
      '<button type="button" role="tab" class="t7-mtab" data-t7-mtab="status" aria-selected="' + (ui.midTab === 'status' ? 'true' : 'false') + '">Network &amp; Service (4)</button>' +
      '</div>' +
      '<button type="button" class="t7-link-btn" data-dash="go" data-v="' + (ui.midTab === 'hw' ? 'hwinv' : 'scon') + '">상세 ↗</button>' +
      '</div>' +
      (ui.midTab === 'hw' ? '<div class="t7-eq-wrap">' + hwEqBars + '</div>' : nsGrid) +
      '</section>' +
      '</div>'
    );
  }

  function renderDashboardHtml() {
    const D = window.PSS_MOCK.dashboard;
    return (
      '<div class="t7-dash">' +
      '<div class="t7-hdr">' +
      '<div class="t7-hdr-l">' +
      '<h2>Network Operations Dashboard</h2>' +
      '<span>PSS Live · ' + esc(D.src) + ' · 제외: 유지보수 ' + D.networkHealth.excluded.maintenance + ' · 미사용 ' + D.networkHealth.excluded.unused + '</span>' +
      '</div>' +
      '<div class="t7-hdr-r">' +
      '<span class="t7-live-pill"><i></i>Live <em>' + esc(D.updatedAt) + '</em></span>' +
      '<button type="button" class="t7-neon-btn" data-dash="open-rd">Routing Display ↗</button>' +
      '<button type="button" class="t7-icon-btn" data-dash="refresh" title="새로고침" aria-label="새로고침">' + ico('lucide:refresh-cw', 2, 14) + '</button>' +
      '</div>' +
      '</div>' +
      renderTopKpis(D) +
      '<div class="t7-mid-grid">' +
      renderNeonTopology() +
      renderRightStack(D) +
      '</div>' +
      renderBottomRow(D) +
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
    if (!host || host.dataset.t7Bound) return;
    host.dataset.t7Bound = '1';

    host.addEventListener('click', (e) => {
      if (e.target.closest('[data-t7-clear]')) {
        ui.selectedNode = null;
        ui.selectedSev = null;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const pBtn = e.target.closest('[data-t7-path]');
      if (pBtn) {
        ui.pathFilter = pBtn.getAttribute('data-t7-path');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const mtab = e.target.closest('[data-t7-mtab]');
      if (mtab) {
        ui.midTab = mtab.getAttribute('data-t7-mtab');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const sevBtn = e.target.closest('[data-t7-sev]');
      if (sevBtn) {
        const s = sevBtn.getAttribute('data-t7-sev');
        ui.selectedSev = ui.selectedSev === s ? null : s;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const nodeEl = e.target.closest('[data-t7-node]');
      if (nodeEl) {
        const id = nodeEl.getAttribute('data-t7-node');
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
