/**
 * PSS Live — Type 3 UX-Refactored Dashboard Renderer
 *
 * Operator-first Network Health & Alarm Intelligence Dashboard:
 *  1. Network Health Overview (Total Monitored Objects, Healthy Object Rate,
 *     Healthy/Warning/Fault/Unknown deduplicated status tiles, Health by Resource Type)
 *  2. Alarm Overview (Interactive SVG Donut Chart + Severity Breakdown + Alarm-vs-Object context)
 *  3. Network & Service Status (4-Card Bento Grid with root-cause chips & 1-click drilldown)
 *  4. Hardware Inventory (Segmented proportional bar + aligned 3-column legend grid)
 *  5. Built-in "집계 기준 (API 확인)" modal for Service Planning ↔ Dev Team data contract review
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

  /* Crisp inline SVG icons (stroke="currentColor" — auto-themed in Light & Dark) */
  const ICONS = {
    ne: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><circle cx="7" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="17" r="1" fill="currentColor" stroke="none"/><line x1="11" y1="7" x2="17" y2="7"/><line x1="11" y1="17" x2="17" y2="17"/></svg>',
    ports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v7a5 5 0 0 0 10 0V4"/><line x1="7" y1="8" x2="10" y2="8"/><line x1="14" y1="8" x2="17" y2="8"/><path d="M12 16v4"/><path d="M9 20h6"/></svg>',
    pcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2V12m0 0L6.7 17.3M12 12l5.3 5.3"/></svg>',
    conn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 6h7.6M6 8.2v7.6M18 8.2v7.6M8.2 18h7.6"/></svg>',
    inf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="10.5" width="18" height="5" rx="1.5"/><path d="M6 19.5h12"/></svg>',
    svc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3 4.8-5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18.4A2 2 0 0 0 3.5 21.4h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13.5"/><circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="10" x2="12" y2="16"/><circle cx="12" cy="7.2" r="0.8" fill="currentColor" stroke="none"/></svg>'
  };

  /* Interactive UI state scoped to Dashboard */
  const uiState = {
    statusFilter: null, // null | 'healthy' | 'warning' | 'fault' | 'unknown'
    selectedSev: null   // null | 'Critical' | 'Major' | 'Minor' | 'Warning'
  };

  /* Kept for backward compatibility if external code inspects skinRows/skinBars */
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
    if (!R.tot) {
      return '<div class="skb"><div class="skbar"><div class="e"></div></div><div class="skl"><span>None</span></div></div>';
    }
    return (
      '<div class="skb"><div class="skbar">' +
      R.rows
        .map(
          (r) =>
            '<div style="flex:' + r.v + ' 1 0;background:' + r.col + '" title="' + esc(r.k) + ': ' + r.v + (D.unit || '') + ' (' + r.pct + '%)"></div>'
        )
        .join('') +
      '</div></div>'
    );
  }

  /* ------------------------------------------------------------------------
     1. Network Health Overview Panel (Left 7fr)
     ------------------------------------------------------------------------ */
  function renderNetworkHealth(D) {
    const nh = D.networkHealth;
    const tot = nh.totalMonitored || 1;
    const healthyPct = ((nh.healthy / tot) * 100).toFixed(2);
    const alarmTot = D.cards.alm.total;

    const tiles = [
      { key: 'healthy', label: '정상', en: 'Healthy', val: nh.healthy, cls: 'is-healthy' },
      { key: 'warning', label: '주의', en: 'Warning', val: nh.warning, cls: 'is-warning' },
      { key: 'fault', label: '장애', en: 'Fault', val: nh.fault, cls: 'is-fault' },
      { key: 'unknown', label: '상태 미확인', en: 'Unknown', val: nh.unknown, cls: 'is-unknown' }
    ];

    const ribbonSegs = tiles
      .filter((t) => t.val > 0)
      .map((t) => {
        const pct = ((t.val / tot) * 100).toFixed(2);
        return (
          '<div class="nh-seg ' + t.cls + '" style="flex:' + t.val + ' 1 0" title="' +
          t.label + ' (' + t.en + '): ' + fmtNum(t.val) + '개 (' + pct + '%)"></div>'
        );
      })
      .join('');

    const filter = uiState.statusFilter;
    const resRows = nh.resources
      .map((r) => {
        const affected = r.fault + r.warning + r.unknown;
        const healthyCnt = Math.max(0, r.total - affected);
        const isFault = r.fault > 0;
        const isWarnOnly = !isFault && r.warning > 0;
        const statusCls = isFault ? 'is-fault' : isWarnOnly ? 'is-warning' : 'is-healthy';

        let dimmed = false;
        if (filter === 'healthy') dimmed = affected > 0;
        else if (filter === 'fault') dimmed = r.fault === 0;
        else if (filter === 'warning') dimmed = r.warning === 0;
        else if (filter === 'unknown') dimmed = r.unknown === 0;

        /* Ratio display: shows problem count / total, matching reference wireframe */
        const ratioCount = r.fault > 0 ? r.fault : r.warning > 0 ? r.warning : 0;
        const ratioLabel = fmtNum(ratioCount) + ' / ' + fmtNum(r.total);
        const detailChips = [];
        if (r.fault > 0) detailChips.push('<span class="nh-mini-tag is-fault">장애 ' + r.fault + '</span>');
        if (r.warning > 0) detailChips.push('<span class="nh-mini-tag is-warning">주의 ' + r.warning + '</span>');
        if (r.unknown > 0) detailChips.push('<span class="nh-mini-tag is-unknown">미확인 ' + r.unknown + '</span>');
        if (!detailChips.length) detailChips.push('<span class="nh-mini-tag is-healthy">정상 100%</span>');

        const pctHealthy = r.total ? (healthyCnt / r.total) * 100 : 100;
        const pctWarn = r.total ? (r.warning / r.total) * 100 : 0;
        const pctFault = r.total ? (r.fault / r.total) * 100 : 0;
        const pctUnk = r.total ? (r.unknown / r.total) * 100 : 0;

        return (
          '<button type="button" class="nh-res-row ' + statusCls + (dimmed ? ' is-dim' : '') +
          '" data-dash="go" data-v="' + esc(r.go) + '" title="' + esc(r.note || (r.label + ' 상세 화면 열기')) + '">' +
          '<div class="nh-res-top">' +
          '<span class="nh-res-ico">' + (ICONS[r.id] || ICONS.ne) + '</span>' +
          '<span class="nh-res-name">' + esc(r.label) +
          (r.source === 'proposal' ? '<em class="nh-api-badge">API 확인</em>' : '') +
          '</span>' +
          '<span class="nh-res-tags">' + detailChips.join('') + '</span>' +
          '<span class="nh-res-ratio ' + statusCls + '">' + ratioLabel + '</span>' +
          '</div>' +
          '<div class="nh-res-bar" aria-hidden="true">' +
          (pctHealthy > 0 ? '<i class="is-healthy" style="width:' + pctHealthy.toFixed(2) + '%"></i>' : '') +
          (pctWarn > 0 ? '<i class="is-warning" style="width:' + Math.max(pctWarn, 1.2).toFixed(2) + '%"></i>' : '') +
          (pctFault > 0 ? '<i class="is-fault" style="width:' + Math.max(pctFault, 1.5).toFixed(2) + '%"></i>' : '') +
          (pctUnk > 0 ? '<i class="is-unknown" style="width:' + Math.max(pctUnk, 1).toFixed(2) + '%"></i>' : '') +
          '</div>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<section class="dash-panel nh-card" aria-label="Network Health Overview">' +
      '<div class="dp-head">' +
      '<div class="dp-title-wrap">' +
      '<h3>Network Health Overview</h3>' +
      '<span class="dp-sub-chip">대상 중복제거 기준</span>' +
      '</div>' +
      '<div class="nh-live"><i class="nh-live-dot"></i>실시간 관제</div>' +
      '</div>' +

      /* Hero KPI Pair */
      '<div class="nh-hero">' +
      '<div class="nh-kpi">' +
      '<span class="nh-kpi-label">전체 관제 대상</span>' +
      '<strong class="nh-kpi-val">' + fmtNum(nh.totalMonitored) + '</strong>' +
      '<span class="nh-kpi-sub">Total Monitored Objects · <em>제외: 유지보수 ' + nh.excluded.maintenance + ' · 미사용 ' + nh.excluded.unused + '</em></span>' +
      '</div>' +
      '<div class="nh-kpi nh-kpi-rate">' +
      '<span class="nh-kpi-label">정상 대상 비율</span>' +
      '<strong class="nh-kpi-val is-healthy">' + healthyPct + '%</strong>' +
      '<span class="nh-kpi-sub">Healthy Object Rate · <em>장애 대상 ' + nh.fault + '개 vs 활성 알람 ' + alarmTot + '건</em></span>' +
      '</div>' +
      '</div>' +

      /* 4 Interactive Status Tiles */
      '<div class="nh-tiles" role="group" aria-label="상태별 관제 대상 필터">' +
      tiles
        .map((t) => {
          const pct = ((t.val / tot) * 100).toFixed(1);
          const active = filter === t.key;
          return (
            '<button type="button" class="nh-tile ' + t.cls + (active ? ' is-active' : '') +
            '" data-nh-filter="' + t.key + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
            '<span class="nh-tile-head"><i class="nh-dot ' + t.cls + '"></i>' + t.label + '</span>' +
            '<div class="nh-tile-foot">' +
            '<strong class="nh-tile-num">' + fmtNum(t.val) + '</strong>' +
            '<span class="nh-tile-pct">' + pct + '%</span>' +
            '</div>' +
            '</button>'
          );
        })
        .join('') +
      '</div>' +

      /* Proportional Health Ribbon */
      '<div class="nh-ribbon" title="전체 관제 대상 ' + fmtNum(tot) + '개 상태 분포">' + ribbonSegs + '</div>' +

      /* Health by Resource Type */
      '<div class="nh-res">' +
      '<div class="nh-res-head">' +
      '<h4>Health by Resource Type</h4>' +
      (filter
        ? '<button type="button" class="nh-clear-filter" data-nh-filter="clear">필터 해제 ✕</button>'
        : '<span class="nh-res-hint">항목 클릭 시 상세 이동</span>') +
      '</div>' +
      '<div class="nh-res-list">' + resRows + '</div>' +
      '</div>' +

      /* Operator Planning Insight: Deduplicated Object Health vs Alarm Volume */
      '<div class="ao-callout nh-callout">' +
      '<div class="ao-callout-ico">' + ICONS.info + '</div>' +
      '<div class="ao-callout-text">' +
      '<b>알람 건수(' + alarmTot + '건) ≠ 장애 대상 수(' + nh.fault + '개)</b>' +
      '<span>단일 포트·회선에서 복수 알람이 동시 발생할 수 있어, 건전성 지표는 고유 대상 ID 기준 중복을 제거해 산정합니다.</span>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     2. Alarm Overview Panel with Interactive SVG Donut (Right 5fr)
     ------------------------------------------------------------------------ */
  function renderAlarmOverview(D) {
    const alm = D.cards.alm;
    const nh = D.networkHealth;
    const total = alm.rows.reduce((s, x) => s + x[1], 0) || 1;

    const sevMeta = {
      Critical: { cls: 'is-crit', token: 'var(--stn-critical)', desc: '즉시 조치 필요' },
      Major: { cls: 'is-maj', token: 'var(--stn-major)', desc: '서비스 품질 영향' },
      Minor: { cls: 'is-min', token: 'var(--stn-minor)', desc: '경미 이상 징후' },
      Warning: { cls: 'is-wrn', token: 'var(--stn-warning)', desc: '임계치/상태 알림' }
    };

    const items = alm.rows.map(([k, v]) => ({
      key: k,
      val: v,
      pct: Math.round((v / total) * 100),
      exactPct: (v / total) * 100,
      ...(sevMeta[k] || { cls: 'is-wrn', token: 'var(--stn-primary)', desc: '' })
    }));

    /* SVG Donut geometry */
    const r = 62;
    const cx = 86;
    const cy = 86;
    const C = 2 * Math.PI * r;
    const gap = 3.2; // crisp visual separation between arcs
    let accLen = 0;

    const sel = uiState.selectedSev;
    const activeItem = sel ? items.find((i) => i.key === sel) : null;

    const arcs = items
      .filter((it) => it.val > 0)
      .map((it) => {
        const segLen = (it.val / total) * C;
        const drawLen = Math.max(2, segLen - gap);
        const offset = -accLen;
        accLen += segLen;
        const isSel = sel === it.key;
        const isDim = sel && !isSel;
        return (
          '<circle class="ao-arc ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.token +
          '" stroke-width="' + (isSel ? 22 : 18) + '" stroke-dasharray="' + drawLen.toFixed(2) + ' ' +
          (C - drawLen).toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) +
          '" data-ao-sev="' + esc(it.key) + '"><title>' + esc(it.key) + ': ' + it.val + '건 (' + it.pct + '%)</title></circle>'
        );
      })
      .join('');

    const centerNum = activeItem ? activeItem.val : alm.total;
    const centerLabel = activeItem ? activeItem.key + ' (' + activeItem.pct + '%)' : 'Active Alarms';

    const listHtml = items
      .map((it) => {
        const isSel = sel === it.key;
        const isDim = sel && !isSel;
        return (
          '<button type="button" class="ao-row ' + it.cls + (isSel ? ' is-selected' : '') + (isDim ? ' is-dim' : '') +
          '" data-ao-sev="' + esc(it.key) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
          '<div class="ao-row-main">' +
          '<i class="ao-dot" style="background:' + it.token + '"></i>' +
          '<span class="ao-sev-name">' + esc(it.key) + '</span>' +
          '<span class="ao-sev-cnt"><b>' + fmtNum(it.val) + '건</b><em>' + it.pct + '%</em></span>' +
          '</div>' +
          '<div class="ao-row-track"><i style="width:' + Math.max(it.exactPct, 2).toFixed(1) + '%;background:' + it.token + '"></i></div>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<section class="dash-panel ao-card" aria-label="Alarm Overview">' +
      '<div class="dp-head">' +
      '<div class="dp-title-wrap">' +
      '<h3>Alarm Overview</h3>' +
      '<span class="dp-sub-chip">현재 활성 알람</span>' +
      '</div>' +
      '<button type="button" class="dp-link" data-dash="go" data-v="fm">Fault Management ↗</button>' +
      '</div>' +

      '<div class="ao-body">' +
      '<div class="ao-donut-wrap">' +
      '<svg class="ao-donut" viewBox="0 0 172 172" role="img" aria-label="활성 알람 심각도 분포 도넛 차트">' +
      '<circle class="ao-track" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke-width="18"/>' +
      '<g transform="rotate(-90 ' + cx + ' ' + cy + ')">' + arcs + '</g>' +
      '</svg>' +
      '<div class="ao-center">' +
      '<strong class="ao-center-num' + (activeItem ? ' ' + activeItem.cls : '') + '">' + fmtNum(centerNum) + '</strong>' +
      '<span class="ao-center-lbl">' + esc(centerLabel) + '</span>' +
      '</div>' +
      '</div>' +

      '<div class="ao-list" role="group" aria-label="심각도별 활성 알람 분포">' +
      listHtml +
      '</div>' +
      '</div>' +

      /* Integrated Real-Time Fault / Alarm List (Synced with Donut Selection) */
      (function () {
        const allAlarms = D.recentAlarms || [];
        const visible = sel ? allAlarms.filter((a) => a.sev === sel) : allAlarms;
        const sevCode = { Critical: 'CR', Major: 'MJ', Minor: 'MN', Warning: 'WR' };
        const sevCls = { Critical: 'is-crit', Major: 'is-maj', Minor: 'is-min', Warning: 'is-wrn' };
        return (
          '<div class="ao-feed">' +
          '<div class="ao-feed-head">' +
          '<span class="ao-feed-title">실시간 장애 목록' +
          (sel ? ' <em>(' + esc(sel) + ' ' + visible.length + '건 표시)</em>' : ' <em>(우선순위 상위 ' + visible.length + '건)</em>') +
          '</span>' +
          (sel
            ? '<button type="button" class="nh-clear-filter" data-ao-sev="' + esc(sel) + '">전체 보기 ✕</button>'
            : '<span class="ao-feed-hint">등급 클릭 시 필터</span>') +
          '</div>' +
          '<div class="ao-feed-list" role="list">' +
          visible
            .map(
              (a) =>
                '<button type="button" class="ao-feed-row" data-dash="go" data-v="fm" title="' +
                esc(a.node + ' ' + a.port + ' — ' + a.cond + ': ' + a.desc) +
                '">' +
                '<span class="ao-feed-sev ' + (sevCls[a.sev] || 'is-wrn') + '">' + (sevCode[a.sev] || a.sev) + '</span>' +
                '<span class="ao-feed-node"><b>' + esc(a.node) + '</b><i>' + esc(a.port) + '</i></span>' +
                '<span class="ao-feed-desc">' + esc(a.desc) + '</span>' +
                '<span class="ao-feed-time">' + esc(a.time) + '</span>' +
                '</button>'
            )
            .join('') +
          '</div>' +
          '</div>'
        );
      })() +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     3. Network & Service Status Bento Grid (4 Cards)
     ------------------------------------------------------------------------ */
  function renderNetworkStatusGrid(D) {
    const defs = [
      { key: 'phys', id: 'pcon', label: 'Physical Connections', go: 'pcon', extraAction: null },
      { key: 'conn', id: 'conn', label: 'Connections', go: 'icon', extraAction: null },
      { key: 'inf', id: 'inf', label: 'Infrastructure', go: 'icon', extraAction: null },
      { key: 'svc', id: 'svc', label: 'Services', go: 'scon', extraAction: { label: 'Routing Display ↗', action: 'routing' } }
    ];

    const cardsHtml = defs
      .map((def) => {
        const c = D.cards[def.key];
        const total = c.of != null ? c.of : c.total;
        const alarmed = c.total;
        const healthy = Math.max(0, total - alarmed);
        const alarmPct = total ? Math.round((alarmed / total) * 100) : 0;
        const healthyPct = total ? Math.max(0, 100 - alarmPct) : 100;
        const isClean = alarmed === 0;
        const isCritical = alarmPct >= 80;
        const stateCls = isClean ? 'is-healthy' : isCritical ? 'is-fault' : 'is-warning';

        const causesHtml = isClean
          ? '<span class="ns-ok-txt">No Alarms · 전체 정상 운용</span>'
          : c.rows
              .slice(0, 3)
              .map(
                ([reason, cnt]) =>
                  '<span class="ns-cause-chip" title="' + esc(reason) + ': ' + cnt + '건">' +
                  '<em class="ns-cause-name">' + esc(reason) + '</em><b>' + cnt + '</b></span>'
              )
              .join('');

        return (
          '<article class="ns-card ' + stateCls + '" data-dash="go" data-v="' + esc(def.go) + '" tabindex="0" role="button" aria-label="' + esc(def.label) + ' 상세 보기">' +
          '<div class="ns-card-top">' +
          '<span class="ns-ico">' + ICONS[def.id] + '</span>' +
          '<span class="ns-title">' + esc(def.label) + '</span>' +
          '<span class="ns-status-ico ' + stateCls + '" title="' + (isClean ? '정상' : '경보 있음 ' + alarmed + ' / ' + total) + '">' +
          (isClean ? ICONS.ok : ICONS.warn) +
          '</span>' +
          '</div>' +

          '<div class="ns-metric-row">' +
          '<div class="ns-ratio"><b>' + fmtNum(alarmed) + '</b><i>/ ' + fmtNum(total) + '</i></div>' +
          '<span class="ns-state-pill ' + stateCls + '">' +
          (isClean ? 'No Alarms' : '경보 ' + alarmPct + '%') +
          '</span>' +
          '</div>' +

          '<div class="ns-causes">' +
          causesHtml +
          (def.extraAction
            ? '<button type="button" class="ns-quick-btn" data-dash="open-rd">' + esc(def.extraAction.label) + '</button>'
            : '') +
          '</div>' +

          '<div class="ns-card-foot">' +
          '<div class="ns-bar" title="정상 ' + healthy + ' / 경보 ' + alarmed + '">' +
          (healthyPct > 0 ? '<i class="is-healthy" style="width:' + healthyPct + '%"></i>' : '') +
          (alarmPct > 0 ? '<i class="' + stateCls + '" style="width:' + alarmPct + '%"></i>' : '') +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    return (
      '<section class="dash-panel ns-section" aria-label="Network and Service Status">' +
      '<div class="dp-head">' +
      '<div class="dp-title-wrap">' +
      '<h3>Network &amp; Service Status</h3>' +
      '<span class="dp-sub-chip">영역별 경보 현황</span>' +
      '</div>' +
      '<span class="note" style="margin:0">카드 클릭 시 상세 이동</span>' +
      '</div>' +
      '<div class="ns-grid">' + cardsHtml + '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     4. Hardware Inventory Card (Full-width segmented bar + 3-col legend grid)
     ------------------------------------------------------------------------ */
  function renderHardwareInventory(D) {
    const hw = D.cards.hw;
    const total = hw.rows.reduce((s, x) => s + x[1], 0) || hw.total || 1;

    const segsHtml = hw.rows
      .map(([name, val], i) => {
        const pct = Math.round((val / total) * 100);
        const seriesIdx = (i % 7) + 1;
        return (
          '<div class="hw-seg s-' + seriesIdx + '" style="flex:' + val + ' 1 0" data-hw-idx="' + i +
          '" title="' + esc(name) + ': ' + val + '개 (' + pct + '%)"></div>'
        );
      })
      .join('');

    const legendHtml = hw.rows
      .map(([name, val], i) => {
        const pct = Math.round((val / total) * 100);
        const seriesIdx = (i % 7) + 1;
        return (
          '<div class="hw-item" data-hw-idx="' + i + '">' +
          '<span class="hw-item-l"><i class="hw-dot s-' + seriesIdx + '"></i><span class="hw-name">' + esc(name) + '</span></span>' +
          '<span class="hw-item-r"><b>' + fmtNum(val) + '</b><em>' + pct + '%</em></span>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="dash-panel hw-card" aria-label="Hardware Inventory">' +
      '<div class="hw-head">' +
      '<div>' +
      '<div class="dp-title-wrap">' +
      '<h3>Hardware Inventory</h3>' +
      '<span class="dp-sub-chip">Installed Hardware</span>' +
      '</div>' +
      '<p class="hw-sub">노드별 장착 셸프·카드·모듈 분포 (전체 관제 대상 모수와 별도 집계)</p>' +
      '</div>' +
      '<button type="button" class="hw-total-btn" data-dash="go" data-v="hwinv" title="Hardware Inventory 상세 테이블 열기">' +
      '<strong>' + fmtNum(hw.total) + '</strong><span>개 ↗</span>' +
      '</button>' +
      '</div>' +
      '<div class="hw-bar">' + segsHtml + '</div>' +
      '<div class="hw-legend">' + legendHtml + '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     5. Aggregation Standard & Dev Team API Verification Modal
     ------------------------------------------------------------------------ */
  function openSpecModal() {
    const nh = window.PSS_MOCK.dashboard.networkHealth;
    const taxRows = nh.taxonomy
      .map(
        ([en, ko, desc]) =>
          '<tr><td><b>' + esc(en) + '</b></td><td>' + esc(ko) + '</td><td>' + esc(desc) + '</td></tr>'
      )
      .join('');
    const checkItems = nh.devChecklist
      .map((item, idx) => '<li><span class="spec-num">' + (idx + 1) + '</span><span>' + esc(item) + '</span></li>')
      .join('');

    const body =
      '<div class="nh-spec-modal">' +
      '<p class="nh-spec-lead">전체 관제 대상 대비 정상·주의·장애·미확인 비율을 산정하기 위한 상태 분류 기준 및 개발팀 확인 항목입니다.</p>' +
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
    const D = window.PSS_MOCK.dashboard;
    const S = D.summary;
    const ts = updatedTimeText || D.updatedAt;
    const opt = D.opticalWarning;

    const alertStrip =
      opt && opt.count > 0
        ? '<div class="dash-alert-strip">' +
          '<span class="dash-alert-badge">' + ICONS.warn + ' 광 파워 주의 ' + opt.count + '포트</span>' +
          '<span class="dash-alert-ports">' + esc(opt.ports.join(', ')) + ' 외 ' + Math.max(0, opt.count - opt.ports.length) + '포트</span>' +
          '<button type="button" class="dash-alert-btn" data-dash="go" data-v="trend">Optical Power Trend ↗</button>' +
          '</div>'
        : '';

    return (
      '<div class="dash dash-v3">' +
      '<div class="dashh">' +
      '<b>Dashboard</b>' +
      '<span class="note" style="margin:0">경보 기준: ' +
      esc(D.src) +
      ' · 노드 ' + S.nodes +
      ' · 선로 ' + S.spans +
      ' · Infrastructure ' + S.infra +
      ' · Service ' + S.svc +
      '</span>' +
      '<span style="flex:1"></span>' +
      '<button class="btn small dash-spec-btn" type="button" data-dash="spec">집계 기준 · API 확인</button>' +
      '<span class="note" style="margin:0">' + esc(ts) + ' 갱신</span>' +
      '<button class="btn small" type="button" data-dash="refresh">Refresh</button>' +
      '</div>' +

      alertStrip +

      '<div class="dash-bento">' +
      '<div class="dash-col-left">' +
      '<div class="dash-left-top">' +
      renderAlarmOverview(D) +
      renderNetworkStatusGrid(D) +
      '</div>' +
      renderHardwareInventory(D) +
      '</div>' +
      '<div class="dash-col-right">' +
      renderNetworkHealth(D) +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     Event Binding (delegated cleanly to container — safe across re-renders)
     ------------------------------------------------------------------------ */
  function bindDashEvents(container) {
    if (!container || container.dataset.dashBound) return;
    container.dataset.dashBound = '1';

    function rerender() {
      container.innerHTML = viewDash(window.PSS_MOCK.dashboard.updatedAt);
    }

    container.addEventListener('click', (e) => {
      /* 1. Refresh */
      if (e.target.closest('[data-dash="refresh"]')) {
        const now = new Date().toLocaleTimeString('ko-KR');
        window.PSS_MOCK.dashboard.updatedAt = now;
        container.innerHTML = viewDash(now);
        if (window.PSSApp) window.PSSApp.toast('Dashboard 갱신 완료 (' + now + ')');
        return;
      }

      /* 2. Open Aggregation Spec / Dev API Checklist Modal */
      if (e.target.closest('[data-dash="spec"]')) {
        openSpecModal();
        return;
      }

      /* 3. Quick-open Routing Display directly from Services Bento Card */
      if (e.target.closest('[data-dash="open-rd"]')) {
        e.stopPropagation();
        const firstSvc = window.PSS_MOCK.services.rows[0];
        if (firstSvc && window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute) {
          window.PSSRoutingDisplay.showRoute(firstSvc);
        }
        return;
      }

      /* 4. Network Health Status Tile Filter */
      const fBtn = e.target.closest('[data-nh-filter]');
      if (fBtn) {
        const key = fBtn.dataset.nhFilter;
        if (key === 'clear' || uiState.statusFilter === key) {
          uiState.statusFilter = null;
        } else {
          uiState.statusFilter = key;
        }
        rerender();
        return;
      }

      /* 5. Alarm Overview Donut / Severity Row Selection */
      const sevBtn = e.target.closest('[data-ao-sev]');
      if (sevBtn) {
        const key = sevBtn.dataset.aoSev;
        uiState.selectedSev = uiState.selectedSev === key ? null : key;
        rerender();
        return;
      }

      /* 6. Drilldown Navigation to any supported Card Deck view */
      const go = e.target.closest('[data-dash="go"]');
      if (go) {
        const target = go.dataset.v;
        if (target && window.PSSApp && window.PSSApp.openView) {
          window.PSSApp.openView(target);
        }
      }
    });

    /* Keyboard Enter/Space on interactive bento cards */
    container.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.ns-card[data-dash="go"]');
      if (card) {
        e.preventDefault();
        if (window.PSSApp) window.PSSApp.openView(card.dataset.v);
      }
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

  window.PSSDashboard = {
    viewDash,
    skinBars,
    bindDashEvents,
    openSpecModal
  };
})();
