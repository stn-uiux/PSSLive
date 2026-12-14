/**
 * PSS Live — Type 8: 3D Isometric Holographic Panoramic Command Console
 *
 * Default Dark Mode (data-theme="dark") preserving 100% of Type 4's real PSS Live
 * data & contracts while applying Mockup 4's Curved Panoramic 3D Isometric Console UX/UI:
 *  - Panoramic Curved Frosted Console Frame (.t8-console)
 *  - Left Column: Network Health Donut (97.81%) + Alarm Overview Glowing Severity Bars + By Resource Type (6종)
 *  - Center Column: 3 Sparkline KPIs + 3D Isometric Stacked ROADM Hardware Stage (5 Real PSS Live Nodes,
 *                   Glowing Cyan Working & PANTONE Purple Protection Fiber Arcs, Floating Module Callouts)
 *                   + Live Card Pager Dots (‹ ● ○ ○ ○ ›)
 *  - Right Column: Network & Service Status Ring + 실시간 장애 Feed + Hardware Inventory (56개)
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
      ? window.STNIcon.html(name, { strokeWidth: sw != null ? sw : 1.9, size: size || 15 })
      : '';
  }

  /* 3D Isometric Node Positions (viewBox 760×410) */
  const ISO_NODES = [
    {
      id: 'TEST-A',
      model: 'PSS-32 · 400GbE',
      badge: 'CR 6',
      bCls: 'is-crit',
      tone: 'terminal',
      leg: 'both',
      cx: 138,
      cy: 206,
      cardX: 16,
      cardY: 82,
      mods: [
        { name: 'OPSB5 · 1/10', st: 'ok' },
        { name: 'S6AD600E · 1/16', st: 'crit' },
        { name: 'IR9 · 1/2 · 1/6', st: 'warn' }
      ]
    },
    {
      id: 'ILA-A',
      model: 'PSS-16 · Working',
      badge: 'MJ 1',
      bCls: 'is-maj',
      tone: 'working',
      leg: 'W',
      cx: 380,
      cy: 162,
      cardX: 398,
      cardY: 22,
      mods: [
        { name: 'AHPHG · 1/3 (-17.15 dBm)', st: 'warn' },
        { name: 'AHPHG · 1/2 (-0.98 dBm)', st: 'ok' }
      ]
    },
    {
      id: 'ILA-B',
      model: 'PSS-16 · Protect',
      badge: '광파워 주의',
      bCls: 'is-maj',
      tone: 'prot',
      leg: 'P',
      cx: 266,
      cy: 314,
      cardX: 170,
      cardY: 214,
      mods: [
        { name: 'AHPHG · 1/3 (-14.23 dBm)', st: 'warn' },
        { name: 'AHPHG · 1/2 (PWRADJ +2.7)', st: 'warn' }
      ]
    },
    {
      id: 'ILA-C',
      model: 'PSS-16 · Protect',
      badge: '광파워 주의',
      bCls: 'is-maj',
      tone: 'prot',
      leg: 'P',
      cx: 494,
      cy: 314,
      cardX: 432,
      cardY: 214,
      mods: [
        { name: 'AHPHG · 1/3 (-12.36 dBm)', st: 'warn' },
        { name: 'AHPHG · 1/2 (Margin -2.1)', st: 'ok' }
      ]
    },
    {
      id: 'TEST-B',
      model: 'PSS-32 · 400GbE',
      badge: 'CR 6',
      bCls: 'is-crit',
      tone: 'terminal',
      leg: 'both',
      cx: 622,
      cy: 206,
      cardX: 590,
      cardY: 82,
      mods: [
        { name: 'OPSB5 · 1/10', st: 'ok' },
        { name: 'S6AD600E · 1/16', st: 'crit' },
        { name: 'IR9 · 1/2 · 1/6', st: 'ok' }
      ]
    }
  ];

  const ISO_SPANS = [
    { id: 'w1', leg: 'W', from: 'TEST-A', to: 'ILA-A', d: 'M 176 206 C 238 206, 266 162, 342 162', lx: 248, ly: 144, label: '30 km · 13.0/15.2 dB' },
    { id: 'w2', leg: 'W', from: 'ILA-A', to: 'TEST-B', d: 'M 418 162 C 494 162, 522 206, 584 206', lx: 512, ly: 144, label: '30 km · 12.9/15.7 dB' },
    { id: 'p1', leg: 'P', from: 'TEST-A', to: 'ILA-B', d: 'M 156 226 C 182 268, 206 314, 232 314', lx: 130, ly: 326, label: '20 km · 11.9/13.2 dB', warn: true },
    { id: 'p2', leg: 'P', from: 'ILA-B', to: 'ILA-C', d: 'M 304 318 L 456 318', lx: 380, ly: 356, label: '20 km · 11.8/12.2 dB', warn: true },
    { id: 'p3', leg: 'P', from: 'ILA-C', to: 'TEST-B', d: 'M 528 314 C 556 314, 580 268, 604 226', lx: 632, ly: 326, label: '20 km · 12.1/11.5 dB', warn: true }
  ];

  const ui = {
    pathFilter: 'all',
    selectedNode: null,
    selectedSev: null,
    centerMode: 'topo' // 'topo' | 'faults'
  };

  /* Pure-SVG 3D Isometric Stacked ROADM Hardware Cube */
  function buildIsoCube(nd, isSel, isDim) {
    const x = nd.cx;
    const y = nd.cy;
    const cls = 't8-iso-node is-' + nd.tone + (isSel ? ' is-sel' : '') + (isDim ? ' is-dim' : '');
    return (
      '<g class="' + cls + '" data-t8-node="' + esc(nd.id) + '" role="button" tabindex="0">' +
      /* Floor glow ellipse */
      '<ellipse class="t8-cube-shadow" cx="' + x + '" cy="' + (y + 30) + '" rx="48" ry="18"/>' +
      /* Bottom plinth */
      '<polygon class="t8-c-left-b" points="' + (x - 38) + ',' + (y + 8) + ' ' + x + ',' + (y + 26) + ' ' + x + ',' + (y + 35) + ' ' + (x - 38) + ',' + (y + 17) + '"/>' +
      '<polygon class="t8-c-right-b" points="' + x + ',' + (y + 26) + ' ' + (x + 38) + ',' + (y + 8) + ' ' + (x + 38) + ',' + (y + 17) + ' ' + x + ',' + (y + 35) + '"/>' +
      /* Main chassis body */
      '<polygon class="t8-c-left" points="' + (x - 32) + ',' + (y - 6) + ' ' + x + ',' + (y + 10) + ' ' + x + ',' + (y + 25) + ' ' + (x - 32) + ',' + (y + 9) + '"/>' +
      '<polygon class="t8-c-right" points="' + x + ',' + (y + 10) + ' ' + (x + 32) + ',' + (y - 6) + ' ' + (x + 32) + ',' + (y + 9) + ' ' + x + ',' + (y + 25) + '"/>' +
      /* Top glowing face */
      '<polygon class="t8-c-top" points="' + x + ',' + (y - 22) + ' ' + (x + 32) + ',' + (y - 6) + ' ' + x + ',' + (y + 10) + ' ' + (x - 32) + ',' + (y - 6) + '"/>' +
      /* Inner recessed optical diamond emblem on top face */
      '<polygon class="t8-c-gem" points="' + x + ',' + (y - 13) + ' ' + (x + 12) + ',' + (y - 6) + ' ' + x + ',' + (y + 1) + ' ' + (x - 12) + ',' + (y - 6) + '"/>' +
      /* Rack blade accent lines */
      '<line class="t8-c-seam" x1="' + (x - 28) + '" y1="' + (y + 3) + '" x2="' + (x - 4) + '" y2="' + (y + 15) + '"/>' +
      '<line class="t8-c-seam" x1="' + (x + 4) + '" y1="' + (y + 15) + '" x2="' + (x + 28) + '" y2="' + (y + 3) + '"/>' +
      '<title>' + esc(nd.id + ' (' + nd.model + ') · ' + nd.badge + ' — 클릭 시 장애 필터') + '</title>' +
      '</g>'
    );
  }

  function renderLeftCol(D) {
    const nh = D.networkHealth;
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const r = 34;
    const C = 2 * Math.PI * r;
    const fill = (Number(rate) / 100) * C;

    const statusDefs = [
      { key: 'phys', label: 'Physical', go: 'pcon' },
      { key: 'conn', label: 'Connections', go: 'icon' },
      { key: 'inf', label: 'Infrastructure', go: 'icon' },
      { key: 'svc', label: 'Services', go: 'scon', hasRd: true }
    ];

    const resRows = nh.resources
      .map((res) => {
        const aff = res.fault + res.warning + res.unknown;
        const okPct = Math.max(0, ((res.total - aff) / Math.max(1, res.total)) * 100);
        const wPct = (res.warning / Math.max(1, res.total)) * 100;
        const fPct = (res.fault / Math.max(1, res.total)) * 100;
        return (
          '<button type="button" class="t8-res-row" data-dash="go" data-v="' + esc(res.go) + '">' +
          '<div class="t8-rr-top"><span>' + esc(res.label) + (res.source === 'proposal' ? ' <em class="t8-api">API</em>' : '') + '</span><b class="m">' + res.fault + ' / ' + fmtNum(res.total) + '</b></div>' +
          '<div class="t8-rr-bar"><i class="is-ok" style="width:' + okPct.toFixed(1) + '%"></i><i class="is-warn" style="width:' + wPct.toFixed(1) + '%"></i><i class="is-crit" style="width:' + fPct.toFixed(1) + '%"></i></div>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<aside class="t8-col t8-col-l">' +
      /* Block 1: Network Health Donut */
      '<div class="t8-sec">' +
      '<div class="t8-sec-h"><h4>Network Health</h4><span class="t8-sub-note">제외 ' + (nh.excluded.maintenance + nh.excluded.unused) + '</span></div>' +
      '<div class="t8-nh-box">' +
      '<div class="t8-ring-wrap">' +
      '<svg viewBox="0 0 84 84"><circle class="t8-r-bg" cx="42" cy="42" r="' + r + '" fill="none" stroke-width="8"/><circle class="t8-r-fg" cx="42" cy="42" r="' + r + '" fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 42 42)" stroke-dasharray="' +
      fill.toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>' +
      '<div class="t8-ring-mid"><strong>' + rate + '%</strong><span>정상</span></div>' +
      '</div>' +
      '<div class="t8-nh-list">' +
      '<div><i class="is-ok"></i><span>정상</span><b>' + fmtNum(nh.healthy) + '</b></div>' +
      '<div><i class="is-warn"></i><span>주의</span><b>' + nh.warning + '</b></div>' +
      '<div><i class="is-crit"></i><span>장애</span><b>' + nh.fault + '</b></div>' +
      '<div><i class="is-unk"></i><span>미확인</span><b>' + nh.unknown + '</b></div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      /* Block 2: By Resource Type (Directly under Network Health) */
      '<div class="t8-sec is-grow">' +
      '<div class="t8-sec-h"><h4>By Resource Type</h4><button type="button" class="t8-link" data-dash="open-spec">API 기준</button></div>' +
      '<div class="t8-res-list">' + resRows + '</div>' +
      '</div>' +

      /* Block 3: Service & Link Status */
      '<div class="t8-sec">' +
      '<div class="t8-sec-h"><h4>Service &amp; Link Status</h4><span class="t8-warn-pill">광파워 주의 ' + D.opticalWarning.count + '</span></div>' +
      '<div class="t8-ns-list">' +
      statusDefs
        .map((def) => {
          const c = D.cards[def.key];
          const tot = c.of != null ? c.of : c.total;
          return (
            '<div class="t8-ns-row" data-dash="go" data-v="' + def.go + '" role="button" tabindex="0">' +
            '<span class="t8-ns-l"><b>' + esc(def.label) + '</b><small>' + esc(c.rows[0] ? c.rows[0][0] : '정상') + '</small></span>' +
            (def.hasRd ? '<button type="button" class="t8-mini-rd" data-dash="open-rd">Routing ↗</button>' : '') +
            '<strong class="m">' + c.total + '/' + tot + '</strong>' +
            '</div>'
          );
        })
        .join('') +
      '</div>' +
      '</div>' +
      '</aside>'
    );
  }

  function renderCenterCol(D) {
    const nh = D.networkHealth;
    const rate = ((nh.healthy / nh.totalMonitored) * 100).toFixed(2);
    const pf = ui.pathFilter;
    const sel = ui.selectedNode;

    const spansSvg = ISO_SPANS.map((sp) => {
      const isW = sp.leg === 'W';
      const isDim =
        (pf === 'W' && !isW) ||
        (pf === 'P' && isW) ||
        (pf === 'warn' && !sp.warn) ||
        (sel && sp.from !== sel && sp.to !== sel);
      const cls = ['t8-arc', isW ? 'is-w' : 'is-p', sp.warn ? 'is-warn' : '', isDim ? 'is-dim' : ''].filter(Boolean).join(' ');
      const gCls = ['t8-arc-glow', isW ? 'is-w' : 'is-p', isDim ? 'is-dim' : ''].filter(Boolean).join(' ');
      const pillW = sp.label.length * 5.8 + 18;
      return (
        '<g class="t8-span-g" data-dash="open-rd" role="button" tabindex="0">' +
        '<path class="' + gCls + '" d="' + sp.d + '" fill="none"/>' +
        '<path class="' + cls + '" d="' + sp.d + '" fill="none"/>' +
        '<g class="t8-span-tag' + (sp.warn ? ' is-warn' : '') + (isDim ? ' is-dim' : '') + '" transform="translate(' + sp.lx + ',' + sp.ly + ')">' +
        '<rect x="' + (-pillW / 2).toFixed(1) + '" y="-10" width="' + pillW.toFixed(1) + '" height="19" rx="9.5"/>' +
        '<text x="0" y="3" text-anchor="middle">' + esc(sp.label) + '</text>' +
        '</g>' +
        '<title>' + esc(sp.from + ' ↔ ' + sp.to + ' · ' + sp.label) + ' (클릭 시 Routing Display)</title>' +
        '</g>'
      );
    }).join('');

    const cubesSvg = ISO_NODES.map((nd) => {
      const isSel = sel === nd.id;
      const isDim = (pf === 'W' && nd.leg === 'P') || (pf === 'P' && nd.leg === 'W') || (sel && !isSel);
      return buildIsoCube(nd, isSel, isDim);
    }).join('');

    const calloutsHtml = ISO_NODES.map((nd) => {
      const isSel = sel === nd.id;
      const isDim = (pf === 'W' && nd.leg === 'P') || (pf === 'P' && nd.leg === 'W') || (sel && !isSel);
      return (
        '<div class="t8-callout is-' + nd.tone + (isSel ? ' is-sel' : '') + (isDim ? ' is-dim' : '') +
        '" style="left:' + ((nd.cardX / 760) * 100).toFixed(2) + '%;top:' + ((nd.cardY / 410) * 100).toFixed(2) + '%" data-t8-node="' + esc(nd.id) + '" role="button" tabindex="0">' +
        '<div class="t8-co-h"><strong>' + esc(nd.id) + '</strong><span class="t8-co-b ' + nd.bCls + '">' + esc(nd.badge) + '</span></div>' +
        '<div class="t8-co-sub">' + esc(nd.model) + '</div>' +
        '<div class="t8-co-mods">' +
        nd.mods
          .map((m) => '<span><i class="is-' + m.st + '"></i>' + esc(m.name) + '</span>')
          .join('') +
        '</div>' +
        '</div>'
      );
    }).join('');

    const allAlarms = (D.recentAlarms || []).filter((a) => {
      if (sel && a.node !== sel) return false;
      if (ui.selectedSev && a.sev !== ui.selectedSev) return false;
      return true;
    });

    const faultTableHtml =
      '<div class="t8-full-faults">' +
      '<table class="t8-ftbl"><thead><tr><th>등급</th><th>노드</th><th>포트</th><th>Condition</th><th>Description</th><th>시각</th></tr></thead><tbody>' +
      allAlarms
        .map(
          (a) =>
            '<tr data-dash="go" data-v="fm"><td><span class="t8-sev-dot is-' + a.sev.toLowerCase() + '"></span>' + esc(a.sev) +
            '</td><td class="m"><b>' + esc(a.node) + '</b></td><td class="m">' + esc(a.port) + '</td><td class="m">' + esc(a.cond) +
            '</td><td>' + esc(a.desc) + '</td><td class="m">' + esc(a.time) + '</td></tr>'
        )
        .join('') +
      '</tbody></table></div>';

    return (
      '<section class="t8-center">' +
      /* Top 3 Inline Sparkline KPIs */
      '<div class="t8-kpis">' +
      '<div class="t8-kpi" data-dash="open-spec" role="button" tabindex="0">' +
      '<span class="t8-kpi-ico is-blue">' + ico('lucide:layers', 1.9, 18) + '</span>' +
      '<div class="t8-kpi-v"><div><strong>' + fmtNum(nh.totalMonitored) + '</strong><em class="is-blue">NE ' + D.summary.nodes + '</em></div><span>Monitored Objects</span></div>' +
      '<div class="t8-kspark" aria-hidden="true"><i style="height:40%"></i><i style="height:64%"></i><i style="height:82%"></i><i style="height:96%"></i></div>' +
      '</div>' +

      '<div class="t8-kpi" data-dash="open-spec" role="button" tabindex="0">' +
      '<span class="t8-kpi-ico is-ok">' + ico('lucide:activity', 1.9, 18) + '</span>' +
      '<div class="t8-kpi-v"><div><strong class="is-ok">' + rate + '%</strong><em class="is-ok">정상</em></div><span>Healthy Rate</span></div>' +
      '<div class="t8-kspark is-ok" aria-hidden="true"><i style="height:48%"></i><i style="height:72%"></i><i style="height:88%"></i><i style="height:98%"></i></div>' +
      '</div>' +

      '<div class="t8-kpi" data-dash="go" data-v="fm" role="button" tabindex="0">' +
      '<span class="t8-kpi-ico is-crit">' + ico('lucide:alert-triangle', 1.9, 18) + '</span>' +
      '<div class="t8-kpi-v"><div><strong>' + D.cards.alm.total + '</strong><em class="is-crit">CR ' + D.cards.alm.rows[0][1] + '</em></div><span>Active Alarms</span></div>' +
      '<div class="t8-kspark is-crit" aria-hidden="true"><i style="height:55%"></i><i style="height:90%"></i><i style="height:68%"></i><i style="height:45%"></i></div>' +
      '</div>' +
      '</div>' +

      /* Stage Control Bar */
      '<div class="t8-stage-bar">' +
      '<div class="t8-seg" role="tablist">' +
      '<button type="button" role="tab" data-t8-mode="topo" aria-selected="' + (ui.centerMode === 'topo' ? 'true' : 'false') + '">3D Optical Topology</button>' +
      '<button type="button" role="tab" data-t8-mode="faults" aria-selected="' + (ui.centerMode === 'faults' ? 'true' : 'false') + '">실시간 장애 (' + allAlarms.length + ')</button>' +
      '</div>' +
      '<div class="t8-leg">' +
      '<button type="button" class="t8-lbtn' + (pf === 'all' ? ' is-on' : '') + '" data-t8-path="all">전체</button>' +
      '<button type="button" class="t8-lbtn' + (pf === 'W' ? ' is-on' : '') + '" data-t8-path="W"><i class="is-w"></i>Working</button>' +
      '<button type="button" class="t8-lbtn' + (pf === 'P' ? ' is-on' : '') + '" data-t8-path="P"><i class="is-p"></i>Protection</button>' +
      '<button type="button" class="t8-lbtn' + (pf === 'warn' ? ' is-on' : '') + '" data-t8-path="warn"><i class="is-warn"></i>주의</button>' +
      (sel || ui.selectedSev ? '<button type="button" class="t8-clear" data-t8-clear>해제 ✕</button>' : '') +
      '<button type="button" class="t8-ibtn" data-dash="open-rd" title="Routing Display 열기" aria-label="Routing Display">' + ico('lucide:maximize-2', 1.9, 13) + '</button>' +
      '</div>' +
      '</div>' +

      /* 3D Isometric Holographic Stage OR Full Fault Table */
      (ui.centerMode === 'topo'
        ? '<div class="t8-iso-stage">' +
          '<svg class="t8-iso-svg" viewBox="0 0 760 410" preserveAspectRatio="xMidYMid meet">' +
          '<defs>' +
          '<radialGradient id="t8StageGlow" cx="50%" cy="56%" r="48%"><stop offset="0%" class="t8-sg-1"/><stop offset="100%" class="t8-sg-2"/></radialGradient>' +
          '</defs>' +
          /* Holographic circular pedestal rings */
          '<ellipse class="t8-ped-glow" cx="380" cy="346" rx="286" ry="52" fill="url(#t8StageGlow)"/>' +
          '<ellipse class="t8-ped-ring" cx="380" cy="346" rx="260" ry="42" fill="none"/>' +
          '<ellipse class="t8-ped-ring is-inner" cx="380" cy="346" rx="190" ry="28" fill="none"/>' +
          spansSvg +
          cubesSvg +
          '</svg>' +
          '<div class="t8-callouts">' + calloutsHtml + '</div>' +
          '</div>'
        : faultTableHtml) +
      '</section>'
    );
  }

  function renderRightCol(D) {
    const nh = D.networkHealth;
    const alm = D.cards.alm;
    const maxAlm = Math.max.apply(null, alm.rows.map((x) => x[1])) || 42;
    const sevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)' }
    };

    const almBars = alm.rows
      .map(([k, v]) => {
        const sm = sevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-warning)' };
        const pct = Math.max(10, Math.round((v / maxAlm) * 100));
        return (
          '<button type="button" class="t8-abar-row' + (ui.selectedSev === k ? ' is-sel' : '') + '" data-t8-sev="' + esc(k) + '">' +
          '<span class="t8-ab-lbl"><i style="background:' + sm.token + '"></i>' + esc(k) + '</span>' +
          '<span class="t8-ab-track"><em style="width:' + pct + '%;background:' + sm.token + '"></em></span>' +
          '<b class="m">' + v + '</b>' +
          '</button>'
        );
      })
      .join('');

    const allAlarms = (D.recentAlarms || []).filter((a) => {
      if (ui.selectedNode && a.node !== ui.selectedNode) return false;
      if (ui.selectedSev && a.sev !== ui.selectedSev) return false;
      return true;
    });

    const hw = D.cards.hw;
    const hwSegs = hw.rows
      .map(([name, val], i) => '<div class="hw-seg s-' + ((i % 7) + 1) + '" style="flex:' + val + ' 1 0" title="' + esc(name) + ': ' + val + '개"></div>')
      .join('');
    const hwLeg = hw.rows
      .map(([name, val], i) => '<div class="t8-hw-it"><i class="hw-dot s-' + ((i % 7) + 1) + '"></i><span>' + esc(name) + '</span><b>' + val + '</b></div>')
      .join('');

    return (
      '<aside class="t8-col t8-col-r">' +
      /* Block 1: Alarm Overview (Directly above 실시간 장애 for intuitive filtering) */
      '<div class="t8-sec">' +
      '<div class="t8-sec-h"><h4>Alarm Overview</h4><span class="t8-sub-note">' + alm.total + '건 ≠ 장애 ' + nh.fault + '개</span></div>' +
      '<div class="t8-abars">' + almBars + '</div>' +
      '</div>' +

      /* Block 2: Compact Live Fault Feed */
      '<div class="t8-sec is-grow">' +
      '<div class="t8-sec-h"><h4>실시간 장애 (' + allAlarms.length + ')</h4><button type="button" class="t8-link" data-dash="go" data-v="fm">전체 ↗</button></div>' +
      '<div class="t8-feed">' +
      (allAlarms.length
        ? allAlarms
            .slice(0, 5)
            .map(
              (a) =>
                '<button type="button" class="t8-fitem" data-dash="go" data-v="fm">' +
                '<span class="t8-sev-dot is-' + a.sev.toLowerCase() + '"></span>' +
                '<span class="t8-fi-body"><b class="m">' + esc(a.node + ' · ' + a.port) + '</b><em>' + esc(a.desc) + '</em></span>' +
                '<span class="t8-fi-tm m">' + esc(a.time) + '</span>' +
                '</button>'
            )
            .join('')
        : '<div class="t8-empty">선택한 조건의 경보가 없습니다.</div>') +
      '</div>' +
      '</div>' +

      /* Block 3: Hardware Inventory */
      '<div class="t8-sec">' +
      '<div class="t8-sec-h"><h4>Hardware Inventory</h4><button type="button" class="t8-link" data-dash="go" data-v="hwinv">' + hw.total + '개 ↗</button></div>' +
      '<div class="hw-bar">' + hwSegs + '</div>' +
      '<div class="t8-hw-grid">' + hwLeg + '</div>' +
      '</div>' +
      '</aside>'
    );
  }

  function renderDashboardHtml() {
    const D = window.PSS_MOCK.dashboard;
    return (
      '<div class="t8-console">' +
      '<div class="t8-con-head">' +
      '<div class="t8-ch-l">' +
      '<span class="t8-ch-ico">' + ico('lucide:network', 1.9, 17) + '</span>' +
      '<h2>Network Operations Overview</h2>' +
      '<span class="t8-ch-sub">Real-time network health, topology, and service status</span>' +
      '</div>' +
      '<div class="t8-ch-r">' +
      '<span class="t8-live-tag"><i></i>Live <em>' + esc(D.updatedAt) + '</em></span>' +
      '<button type="button" class="t8-btn-ghost" data-dash="open-rd">Routing Display ↗</button>' +
      '<button type="button" class="t8-btn-cyan" data-dash="open-spec">집계 기준 · API</button>' +
      '<button type="button" class="t8-ibtn" data-dash="refresh" title="새로고침" aria-label="새로고침">' + ico('lucide:refresh-cw', 2, 13) + '</button>' +
      '<button type="button" class="t8-ibtn is-close" data-dash="close-self" title="이 창 닫기" aria-label="Dashboard 창 닫기">' + ico('lucide:x', 2.2, 14) + '</button>' +
      '</div>' +
      '</div>' +

      '<div class="t8-con-body">' +
      renderLeftCol(D) +
      renderCenterCol(D) +
      renderRightCol(D) +
      '</div>' +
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
    if (!host || host.dataset.t8Bound) return;
    host.dataset.t8Bound = '1';

    host.addEventListener('click', (e) => {
      if (e.target.closest('[data-t8-clear]')) {
        ui.selectedNode = null;
        ui.selectedSev = null;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const step = e.target.closest('[data-t8-step]');
      if (step && window.PSSApp && window.PSSApp.stepCard) {
        window.PSSApp.stepCard(Number(step.getAttribute('data-t8-step')));
        return;
      }
      const modeBtn = e.target.closest('[data-t8-mode]');
      if (modeBtn) {
        ui.centerMode = modeBtn.getAttribute('data-t8-mode');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const pBtn = e.target.closest('[data-t8-path]');
      if (pBtn) {
        ui.pathFilter = pBtn.getAttribute('data-t8-path');
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const sevBtn = e.target.closest('[data-t8-sev]');
      if (sevBtn) {
        const s = sevBtn.getAttribute('data-t8-sev');
        ui.selectedSev = ui.selectedSev === s ? null : s;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const nodeEl = e.target.closest('[data-t8-node]');
      if (nodeEl) {
        const id = nodeEl.getAttribute('data-t8-node');
        ui.selectedNode = ui.selectedNode === id ? null : id;
        host.innerHTML = renderDashboardHtml();
        return;
      }
      const act = e.target.closest('[data-dash]');
      if (!act) return;
      const cmd = act.getAttribute('data-dash');
      if (cmd === 'open-spec') openSpecModal();
      else if (cmd === 'close-self') window.PSSApp && window.PSSApp.closeTab('dash');
      else if (cmd === 'open-rd') window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute(window.PSS_MOCK.services.rows[0]);
      else if (cmd === 'refresh') {
        window.PSS_MOCK.dashboard.updatedAt = new Date().toLocaleTimeString('ko-KR');
        host.innerHTML = renderDashboardHtml();
        window.PSSApp && window.PSSApp.toast('3D 홀로그래픽 관제 콘솔을 갱신했습니다.');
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
