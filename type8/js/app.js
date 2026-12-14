/**
 * PSS Live — Type 3 Spatial Card Deck & Win+Tab Overview Controller
 * Extends Type 2 with:
 *  - Swipeable / flippable workspace cards with peeking neighbor edges
 *  - Bottom Dock "전체보기" (Card Overview) with Grid (Win+Tab) & Radial (Center Burst) modes
 *  - Live scaled card thumbnails, keyboard shortcuts (Alt+Arrow, Esc), and multi-view deck
 */
(function () {
  function $(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const VIEW_META = {
    dash: { title: 'Dashboard', bc: 'Operate | Network Status', menu: 'operate', badge: '97.8% Healthy' },
    scon: { title: 'Services', bc: 'Operate | Connections', menu: 'operate', badge: '1 Service' },
    fm: { title: 'Fault Management', bc: 'Operate | Network Status', menu: 'operate', badge: '19 CR' },
    nodes: { title: 'Nodes', bc: 'Operate | Network Equipment', menu: 'operate', badge: '5 NEs' },
    pcon: { title: 'Physical Connections', bc: 'Operate | Connections', menu: 'operate', badge: '6 Spans' },
    icon: { title: 'Infrastructure Connections', bc: 'Operate | Connections', menu: 'operate', badge: '4 OCh' },
    hwinv: { title: 'Hardware Inventory', bc: 'Operate | Network Equipment', menu: 'operate', badge: '56 Cards' },
    net: { title: 'Network Map', bc: 'Operate | Network Status', menu: 'operate', badge: '5 Nodes' },
    trend: { title: 'Optical Power Trend', bc: 'Operate | Tools', menu: 'operate', badge: 'Live PM' }
  };

  const DEFAULT_DECK = ['dash', 'scon', 'fm', 'nodes'];
  const PIN_STORAGE_KEY = 'stn_t4_pinned_views';
  const DEFAULT_PINNED = ['dash', 'scon', 'fm', 'nodes', 'pcon'];
  const MAX_PINNED = 7;

  const VIEW_ICON_MAP = {
    // OPERATE — Network Status
    dash: 'lucide:home',
    net: 'lucide:map',
    subn: 'lucide:cloud',
    fm: 'lucide:alert-triangle',
    // OPERATE — Connections
    pcon: 'lucide:git-fork',
    icon: 'lucide:layers',
    scon: 'lucide:box',
    esm: 'lucide:shuffle',
    // OPERATE — Network Equipment
    nodes: 'lucide:server',
    eq: 'lucide:hard-drive',
    hwinv: 'lucide:cpu',
    // OPERATE — Tools
    cpb: 'lucide:gauge',
    trend: 'lucide:trending-up',
    audit: 'lucide:clipboard-check',
    cap: 'lucide:bar-chart-3',
    report: 'lucide:file-text',
    // DEPLOY
    npc: 'lucide:cable',
    ninf: 'lucide:route',
    nsvc: 'lucide:package-plus',
    nl2: 'lucide:blocks',
    // ADMINISTER — Configuration
    ntp: 'lucide:clock',
    trap: 'lucide:bell-ring',
    netz: 'lucide:globe',
    // ADMINISTER — System and Security
    sysadm: 'lucide:shield-check',
    nbi: 'lucide:webhook',
    users: 'lucide:users',
    sess: 'lucide:user-check',
    logs: 'lucide:scroll-text',
    nebk: 'lucide:archive-restore',
    lic: 'lucide:key-round',
    db: 'lucide:database',
    // ADMINISTER — Commands & Help
    cli: 'lucide:terminal',
    bPush: 'lucide:terminal-square',
    help: 'lucide:book-open'
  };

  const SECTION_ICON_MAP = {
    'Network Status': 'lucide:activity',
    Connections: 'lucide:git-fork',
    'Network Equipment': 'lucide:server',
    Tools: 'lucide:wrench',
    Configuration: 'lucide:sliders-horizontal',
    'System and Security': 'lucide:shield',
    Commands: 'lucide:terminal',
    Help: 'lucide:help-circle'
  };

  function loadPinnedViews() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(PIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((k) => typeof k === 'string').slice(0, MAX_PINNED);
      }
    } catch (_) {}
    return DEFAULT_PINNED.slice();
  }

  function savePinnedViews(list) {
    try {
      if (window.localStorage) window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getViewIconName(key) {
    return VIEW_ICON_MAP[key] || 'lucide:panel-top';
  }

  function getViewLabel(key) {
    if (VIEW_META[key] && VIEW_META[key].title) return VIEW_META[key].title;
    const mi = document.querySelector('#mega .mi[data-goto="' + key + '"]');
    if (mi) {
      for (let i = 0; i < mi.childNodes.length; i++) {
        const n = mi.childNodes[i];
        if (n.nodeType === 3 && n.textContent.trim()) return n.textContent.trim();
      }
    }
    return key;
  }

  const RECOMMENDED_SCREENS = [
    { key: 'dash', cat: 'core', catLabel: '관제 핵심', desc: 'Network Health · 활성 알람 도넛 · 서비스 현황' },
    { key: 'scon', cat: 'conn', catLabel: '연결·서비스', desc: '400GbE 클라이언트 서비스 & Routing Display' },
    { key: 'fm', cat: 'core', catLabel: '관제 핵심', desc: '실시간 경보 목록 · Critical / Major / Minor' },
    { key: 'nodes', cat: 'equip', catLabel: '장비·도구', desc: '실장비 SNMP 감시 · PSS-32 / PSS-16 노드' },
    { key: 'pcon', cat: 'conn', catLabel: '연결·서비스', desc: 'OTS 선로 구간 · 계산/측정 광손실 현황' },
    { key: 'icon', cat: 'conn', catLabel: '연결·서비스', desc: 'OCh Trail · Working / Protection 경로' },
    { key: 'hwinv', cat: 'equip', catLabel: '장비·도구', desc: '장비별 장착 셸프·카드·모듈 인벤토리' },
    { key: 'trend', cat: 'equip', catLabel: '장비·도구', desc: '광 파워 주의 포트 · Rx/Tx 편차 모니터링' }
  ];

  const EXTRA_SHORTCUTS = [
    { key: 'net', label: 'Map' },
    { key: 'subnet', label: 'Subnetworks' },
    { key: 'eqm', label: 'Equipment Manager' },
    { key: 'esm', label: 'Ethernet Service Manager' },
    { key: 'cpb', label: 'Commission and Power Balance' },
    { key: 'audit', label: 'Design Audit' },
    { key: 'wcap', label: 'Wavelength & Capacity' }
  ];

  const state = {
    openTabs: DEFAULT_DECK.slice(),
    pinnedViews: loadPinnedViews(),
    currentView: 'dash',
    overviewOpen: false,
    overviewMode: 'grid', // 'grid' | 'radial'
    emptyFilter: 'all',   // 'all' | 'core' | 'conn' | 'equip'
    split: null,          // null | { left: string, right: string | null }
    splitRatio: 0.5
  };

  /* ------------------------------------------------------------------------
     Extra Live View Renderers (so Card Deck & Win+Tab Overview show real UI)
     ------------------------------------------------------------------------ */
  function renderExtraView(key) {
    if (key === 'fm') {
      const rows = [
        ['CRITICAL', 'TEST-A', '1/16/C6', 'REPLUNITMISSMOD', 'Pluggable Module missing', '11:58:12'],
        ['CRITICAL', 'TEST-B', '1/16/C6', 'REPLUNITMISSMOD', 'Pluggable Module missing', '11:58:10'],
        ['CRITICAL', 'TEST-A', '1/34/C6', 'REPLUNITMISSMOD', 'Pluggable Module missing', '11:57:44'],
        ['MAJOR', 'ILA-A', '1/3/LINE', 'OPRH-TIDE', 'Indicates a OPRH tidemark Threshold Crossing', '11:55:21'],
        ['MAJOR', 'ILA-B', '1/2/LINE', 'PWRADJREQ', 'Power Adjustment Required', '11:52:09'],
        ['MINOR', 'ILA-C', '1/3/LINE', 'OPRL-LOW', 'Optical Input Power Degrade Warning', '11:49:33'],
        ['WARNING', 'TEST-B', '1/2/LINEIN', 'SYNC-INFO', 'SNMP Trap Polling Active (15s)', '11:45:02']
      ];
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Fault Management</b><span class="note" style="margin:0">실시간 경보 · Critical 19 · Major 7 · Minor 3 · Warning 42 (총 71개)</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>Severity</th><th>Node</th><th>Port</th><th>Condition</th><th>Description</th><th>Time</th>' +
        '</tr></thead><tbody>' +
        rows
          .map(
            ([sev, nd, pt, cond, desc, tm]) =>
              '<tr><td><span class="pill ' +
              (sev === 'CRITICAL' ? 'crit' : sev === 'MAJOR' ? 'warn' : 'ok') +
              '">' +
              sev +
              '</span></td><td><b>' +
              nd +
              '</b></td><td class="m">' +
              pt +
              '</td><td class="m">' +
              cond +
              '</td><td>' +
              desc +
              '</td><td class="m">' +
              tm +
              '</td></tr>'
          )
          .join('') +
        '</tbody></table></div></div>'
      );
    }

    if (key === 'nodes') {
      const nodes = [
        ['TEST-A', '192.168.2.101', 'PSS-32', 'Connected', '18 Cards', 'CR 6 · MJ 2'],
        ['TEST-B', '192.168.2.102', 'PSS-32', 'Connected', '18 Cards', 'CR 6 · MJ 2'],
        ['ILA-A', '192.168.2.103', 'PSS-16', 'Connected', '7 Cards', 'CR 3 · MJ 1'],
        ['ILA-B', '192.168.2.104', 'PSS-16', 'Connected', '7 Cards', 'CR 2 · MJ 1'],
        ['ILA-C', '192.168.2.105', 'PSS-16', 'Connected', '6 Cards', 'CR 2 · MJ 1']
      ];
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Nodes</b><span class="note" style="margin:0">실장비 SNMP 감시 연결 중 · 총 5개 노드 (PSS-32 ×2, PSS-16 ×3)</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>TID</th><th>Management IP</th><th>Shelf Type</th><th>Status</th><th>Inventory</th><th>Alarms</th>' +
        '</tr></thead><tbody>' +
        nodes
          .map(
            ([tid, ip, sh, st, inv, al]) =>
              '<tr><td><b>' +
              tid +
              '</b></td><td class="m">' +
              ip +
              '</td><td>' +
              sh +
              '</td><td><span class="pill ok">' +
              st +
              '</span></td><td>' +
              inv +
              '</td><td class="m">' +
              al +
              '</td></tr>'
          )
          .join('') +
        '</tbody></table></div></div>'
      );
    }

    if (key === 'pcon') {
      const spans = [
        ['TEST-A ↔ ILA-A', '30 km', '14.2 dB', '13.0 / 15.2 dB', 'Working'],
        ['ILA-A ↔ TEST-B', '30 km', '14.2 dB', '12.9 / 15.7 dB', 'Working'],
        ['TEST-A ↔ ILA-B', '20 km', '11.2 dB', '11.9 / 13.2 dB', 'Protection'],
        ['ILA-B ↔ ILA-C', '20 km', '11.2 dB', '11.8 / 12.2 dB', 'Protection'],
        ['ILA-C ↔ TEST-B', '20 km', '11.2 dB', '12.1 / 11.5 dB', 'Protection']
      ];
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Physical Connections</b><span class="note" style="margin:0">OTS 선로 구간 현황 · 총 6개 선로 (경보 있음 3)</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>Span</th><th>Length</th><th>Calculated Loss</th><th>Measured (AZ / ZA)</th><th>Path Role</th>' +
        '</tr></thead><tbody>' +
        spans
          .map(
            ([sp, km, cl, ml, role]) =>
              '<tr><td><b>' +
              sp +
              '</b></td><td class="m">' +
              km +
              '</td><td class="m">' +
              cl +
              '</td><td class="m">' +
              ml +
              '</td><td><span class="pill ' +
              (role === 'Working' ? 'ok' : 'warn') +
              '">' +
              role +
              '</span></td></tr>'
          )
          .join('') +
        '</tbody></table></div></div>'
      );
    }

    if (key === 'icon') {
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Infrastructure Connections</b><span class="note" style="margin:0">OCh Trail 현황 · 총 4개 Infrastructure (경보 있음 4)</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>Name</th><th>Wavelength</th><th>Path</th><th>OSNR</th><th>State</th>' +
        '</tr></thead><tbody>' +
        '<tr><td><b>TEST-A-TEST-B-OCH-01 (W)</b></td><td class="m">9550.000 GHz</td><td>TEST-A → ILA-A → TEST-B</td><td class="m">29.5 dB</td><td><span class="pill ok">Up</span></td></tr>' +
        '<tr><td><b>TEST-A-TEST-B-OCH-01 (P)</b></td><td class="m">9550.000 GHz</td><td>TEST-A → ILA-B → ILA-C → TEST-B</td><td class="m">29.7 dB</td><td><span class="pill warn">Standby</span></td></tr>' +
        '</tbody></table></div></div>'
      );
    }

    if (key === 'hwinv') {
      const hw = [
        ['32EC2', '10', '18%', 'Controller'],
        ['PF', '10', '18%', 'Power Filter'],
        ['AHPHG', '6', '11%', 'Optical Amplifier'],
        ['IR9', '6', '11%', '9-Degree ROADM'],
        ['FAN', '5', '9%', 'Cooling Unit'],
        ['USRPNL', '5', '9%', 'User Interface Panel'],
        ['Other (OPSB5, S6AD600E, PSC1-6)', '14', '25%', 'Transponder / OPS']
      ];
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Hardware Inventory</b><span class="note" style="margin:0">전체 56개 슬롯/모듈 장착 현황</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>Unit Type</th><th>Count</th><th>Share</th><th>Category</th>' +
        '</tr></thead><tbody>' +
        hw
          .map(
            ([u, c, s, cat]) =>
              '<tr><td><b>' + u + '</b></td><td class="m">' + c + '</td><td class="m">' + s + '</td><td>' + cat + '</td></tr>'
          )
          .join('') +
        '</tbody></table></div></div>'
      );
    }

    if (key === 'trend') {
      const ports = [
        ['ILA-B', '1/2/LINE', '-14.23 dBm', '-11.50 dBm', '-2.73 dB', 'WARNING'],
        ['ILA-B', '1/3/LINE', '-15.10 dBm', '-12.00 dBm', '-3.10 dB', 'WARNING'],
        ['ILA-C', '1/2/LINE', '-12.36 dBm', '-10.20 dBm', '-2.16 dB', 'WARNING'],
        ['TEST-A', '1/2/LINEOUT', '-2.95 dBm', '-1.20 dBm', '-1.75 dB', 'WARNING'],
        ['TEST-A', '1/16/C6', 'N/A (LOS)', '-4.50 dBm', 'Module Missing', 'CRITICAL']
      ];
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Optical Power Trend</b><span class="note" style="margin:0">광 파워 주의 14포트 · 장애 5포트 · 전체 관제 포트 1,240개</span></div>' +
        '<div class="cntw"><table class="cnt"><thead><tr>' +
        '<th>Node</th><th>Port</th><th>Measured Rx/Tx</th><th>Expected</th><th>Deviation</th><th>Status</th>' +
        '</tr></thead><tbody>' +
        ports
          .map(
            ([nd, pt, meas, exp, dev, st]) =>
              '<tr><td><b>' + nd + '</b></td><td class="m">' + pt + '</td><td class="m">' + meas + '</td><td class="m">' + exp +
              '</td><td class="m">' + dev + '</td><td><span class="pill ' +
              (st === 'CRITICAL' ? 'crit' : 'warn') + '">' + st + '</span></td></tr>'
          )
          .join('') +
        '</tbody></table></div></div>'
      );
    }

    const meta = VIEW_META[key] || { title: key, bc: 'Operate' };
    return (
      '<div class="dash">' +
      '<div class="dashh"><b>' +
      esc(meta.title) +
      '</b><span class="note" style="margin:0">' +
      esc(meta.bc) +
      ' · Type 3 카드 워크스페이스</span></div>' +
      '<div class="dcard" style="grid-template-columns:1fr"><div class="dct">' +
      esc(meta.title) +
      '</div><div class="dcs">열려 있는 카드 덱에서 좌우로 넘기거나 하단 "전체보기" 버튼으로 모든 카드를 한눈에 배치해 전환할 수 있습니다.</div></div>' +
      '</div>'
    );
  }

  function renderViewContent(key) {
    if (key === 'dash') return window.PSSDashboard.viewDash();
    if (key === 'scon') return window.PSSServices.viewServices();
    return renderExtraView(key);
  }

  /* ------------------------------------------------------------------------
     Toast & Modal
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function toast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function modal(title, body, btns, w) {
    const bx = document.querySelector('#modal .box');
    if (bx) bx.style.maxWidth = (w || 880) + 'px';
    $('mTitle').textContent = title;
    $('mBody').innerHTML = body;
    $('mBtns').innerHTML = '';
    btns.forEach(([label, fn], i) => {
      const b = document.createElement('button');
      b.className = 'btn' + (i === btns.length - 1 ? ' primary' : '');
      b.type = 'button';
      b.textContent = label;
      b.onclick = fn;
      $('mBtns').appendChild(b);
    });
    const cb = [...$('mBtns').children].find((b) => /^(닫기|취소)$/.test(b.textContent.trim()));
    const mx = $('mX');
    if (mx) {
      mx.hidden = !cb;
      mx.onclick = cb ? () => cb.click() : null;
    }
    $('modal').classList.add('show');
  }

  function closeModal() {
    $('modal').classList.remove('show');
    $('mBody').onchange = null;
    $('mBody').onclick = null;
  }

  /* ------------------------------------------------------------------------
     Unified Left Rail & Mobile Dock Mega-Menu
     ------------------------------------------------------------------------ */
  function closeMega() {
    const mega = $('mega');
    if (mega) {
      mega.hidden = true;
      delete mega.dataset.mpActive;
    }
    document.querySelectorAll('#mbar button[data-mb], #t4Rail button[data-rail-mb]').forEach((b) =>
      b.setAttribute('aria-expanded', 'false')
    );
  }

  function positionMegaToAnchor(mega) {
    if (!mega) return;
    mega.style.removeProperty('--mega-top');
    mega.style.removeProperty('--mega-left');
    mega.style.removeProperty('--mega-notch-y');
  }

  function openMega(key, anchorBtn) {
    if (state.overviewOpen) setOverview(false);
    const mega = $('mega');
    if (!mega) return;
    const isSameOpen = !mega.hidden && anchorBtn.getAttribute('aria-expanded') === 'true';
    closeMega();
    if (isSameOpen) return;

    document.querySelectorAll('#mbar button[data-mb="' + key + '"], #t4Rail button[data-rail-mb="' + key + '"]').forEach((b) =>
      b.setAttribute('aria-expanded', 'true')
    );
    mega.dataset.mpActive = key;
    mega.querySelectorAll('.mpane').forEach((p) => {
      p.hidden = p.dataset.mp !== key;
    });
    mega.hidden = false;
    positionMegaToAnchor(mega, anchorBtn);
  }

  /* ------------------------------------------------------------------------
     Type 4 Unified Left Vertical Navigation Rail (Menu + User Favorites + Overview)
     ------------------------------------------------------------------------ */
  function renderRailFavorites() {
    // Type 8 uses split bottom floating dock (MAIN MENU + QUICK ACCESS)
    return;
  }

  function enhanceMegaPins() {
    const mega = $('mega');
    if (!mega || mega.dataset.pinsReady) return;
    mega.dataset.pinsReady = '1';

    const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw || 1.95 }) : '');
    const icoStar = ico('lucide:star', 2);

    // 1) Semantic section heading icons (replaces generic 4-square ::before mask)
    mega.querySelectorAll('.mpane h5').forEach((h5) => {
      if (h5.querySelector('.mega-h-ico')) return;
      const title = h5.textContent.trim();
      const iconName = SECTION_ICON_MAP[title] || 'lucide:layout-grid';
      const badge = document.createElement('span');
      badge.className = 'mega-h-ico';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = ico(iconName, 2);
      h5.insertBefore(badge, h5.firstChild);
    });

    // 2) Semantic icon + favorite ★ pin on every menu item card
    mega.querySelectorAll('.mi').forEach((btn) => {
      const k = btn.dataset.goto || btn.dataset.act || btn.id || '';
      if (!btn.querySelector('.mi-ico')) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'mi-ico';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.innerHTML = ico(getViewIconName(k), 1.9);
        btn.insertBefore(iconSpan, btn.firstChild);
      }

      if (btn.dataset.goto && !btn.querySelector('.mi-pin')) {
        const pin = document.createElement('span');
        pin.className = 'mi-pin';
        pin.setAttribute('role', 'button');
        pin.setAttribute('tabindex', '0');
        pin.setAttribute('data-pin-view', btn.dataset.goto);
        pin.setAttribute('aria-pressed', 'false');
        pin.setAttribute('aria-label', getViewLabel(btn.dataset.goto) + ' 좌측 즐겨찾기 고정');
        pin.innerHTML = icoStar;
        btn.appendChild(pin);
      }
    });

    if (!mega.querySelector('.mega-pin-bar')) {
      const bar = document.createElement('div');
      bar.className = 'mega-pin-bar';
      bar.innerHTML =
        '<span class="mpb-hint">' + icoStar + '<span>좌측 즐겨찾기 고정 <b id="megaPinCnt"></b></span></span>' +
        '<button type="button" class="mpb-reset" data-pin-reset>초기화</button>';
      mega.appendChild(bar);
    }
    syncMegaPins();
  }

  function syncMegaPins() {
    const mega = $('mega');
    if (!mega) return;
    const pinnedSet = new Set(state.pinnedViews);
    mega.querySelectorAll('.mi-pin[data-pin-view]').forEach((el) => {
      const on = pinnedSet.has(el.dataset.pinView);
      el.classList.toggle('is-pinned', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const cnt = $('megaPinCnt');
    if (cnt) cnt.textContent = '(' + state.pinnedViews.length + ' / ' + MAX_PINNED + ')';
  }

  function togglePinnedView(key) {
    if (!key) return;
    const idx = state.pinnedViews.indexOf(key);
    const label = getViewLabel(key);
    if (idx >= 0) {
      state.pinnedViews.splice(idx, 1);
      savePinnedViews(state.pinnedViews);
      renderRailFavorites();
      syncLeftRail();
      syncMegaPins();
      toast(label + ' — 좌측 즐겨찾기에서 해제됨');
      return;
    }
    if (state.pinnedViews.length >= MAX_PINNED) {
      toast('좌측 즐겨찾기는 최대 ' + MAX_PINNED + '개까지 고정할 수 있습니다.');
      return;
    }
    state.pinnedViews.push(key);
    savePinnedViews(state.pinnedViews);
    renderRailFavorites();
    syncLeftRail();
    syncMegaPins();
    toast(label + ' — 좌측 즐겨찾기에 고정됨');
  }

  function resetPinnedViews() {
    state.pinnedViews = DEFAULT_PINNED.slice();
    savePinnedViews(state.pinnedViews);
    renderRailFavorites();
    syncLeftRail();
    syncMegaPins();
    toast('좌측 즐겨찾기를 기본 5개 메뉴로 복원했습니다.');
  }

  function ensureHeaderThemeToggle() {
    const topLive = $('topLive');
    const usrChip = $('usrChip');
    if (!topLive) return;

    // Upgrade header user chip from OS emoji to offline Lucide icons
    if (usrChip && !usrChip.dataset.lucideReady && window.STNIcon) {
      usrChip.dataset.lucideReady = '1';
      usrChip.innerHTML =
        window.STNIcon.html('lucide:user', { size: 15, strokeWidth: 2, className: 'hdr-usr-ico' }) +
        '<b>admin</b>' +
        window.STNIcon.html('lucide:chevron-down', { size: 13, strokeWidth: 2.1, className: 'hdr-caret-ico' });
    }

    if ($('bThemeToggle')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'bThemeToggle';
    btn.className = 'hdr-theme-btn';

    function syncIcon() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const iconName = isDark ? 'lucide:sun' : 'lucide:moon';
      const tip = isDark ? '라이트 모드로 전환' : '다크 모드로 전환';
      btn.innerHTML = window.STNIcon ? window.STNIcon.html(iconName, { strokeWidth: 2 }) : isDark ? '☀' : '☾';
      btn.setAttribute('title', tip);
      btn.setAttribute('aria-label', tip);
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }

    btn.addEventListener('click', () => {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      syncIcon();
      toast(next === 'dark' ? '다크 모드로 전환했습니다.' : '라이트 모드로 전환했습니다.');
    });

    syncIcon();
    if (usrChip && usrChip.parentNode === topLive) {
      topLive.insertBefore(btn, usrChip);
    } else {
      topLive.prepend(btn);
    }
  }

  function ensureLeftRail() {
    // Inject panoramic center title into top header
    const nav = document.querySelector('header.top .nav');
    const navr = document.querySelector('header.top .navr');
    if (nav && navr && !$('t8CenterTitle')) {
      const mid = document.createElement('div');
      mid.id = 't8CenterTitle';
      mid.className = 't8-hdr-center';
      mid.innerHTML =
        '<strong>ROADM Network Operations</strong>' +
        '<span>Real-time Monitoring · Fault Management · Service Assurance</span>';
      nav.insertBefore(mid, navr);
    }

    let rail = $('t4Rail');
    if (rail) return rail;
    const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw || 1.9, size: 17 }) : '');

    rail = document.createElement('nav');
    rail.id = 't4Rail';
    rail.className = 't8-dock-wrap';
    rail.setAttribute('aria-label', '하단 메인 메뉴 및 빠른 접근 독');
    rail.innerHTML =
      '<div class="t8-dock-col">' +
      '<span class="t8-dock-cap">MAIN MENU</span>' +
      '<div class="t8-dock-pill">' +
      '<button type="button" class="t8-dbtn" data-rail-key="dash">' + ico('lucide:home', 1.95) + '<span>Home</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-mb="deploy" aria-expanded="false" aria-controls="mega">' + ico('lucide:box', 1.9) + '<span>DEP</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-mb="operate" aria-expanded="false" aria-controls="mega">' + ico('lucide:sliders-horizontal', 1.9) + '<span>OPS</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-mb="admin" aria-expanded="false" aria-controls="mega">' + ico('lucide:settings', 1.9) + '<span>ADM</span></button>' +
      '</div>' +
      '</div>' +
      '<div class="t8-dock-col">' +
      '<span class="t8-dock-cap">' + ico('lucide:star', 1.9) + ' QUICK ACCESS</span>' +
      '<div class="t8-dock-pill">' +
      '<button type="button" class="t8-dbtn" data-rail-key="fm">' + ico('lucide:alert-triangle', 1.9) + '<span>Alarms</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-key="scon">' + ico('lucide:layers', 1.9) + '<span>Services</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-key="nodes">' + ico('lucide:server', 1.9) + '<span>Nodes</span></button>' +
      '<button type="button" class="t8-dbtn" data-rail-key="pcon">' + ico('lucide:network', 1.9) + '<span>Network</span></button>' +
      '<button type="button" class="t8-dbtn is-more" data-rail-key="__overview__">' + ico('lucide:layout-grid', 1.9) + '<span>More</span><b class="t8-dcnt" id="railCnt">' + state.openTabs.length + '</b></button>' +
      '</div>' +
      '</div>';

    rail.addEventListener('click', (e) => {
      const mbBtn = e.target.closest('[data-rail-mb]');
      if (mbBtn) {
        e.stopPropagation();
        openMega(mbBtn.dataset.railMb, mbBtn);
        return;
      }
      const btn = e.target.closest('[data-rail-key]');
      if (!btn) return;
      const k = btn.dataset.railKey;
      if (k === '__overview__') setOverview(!state.overviewOpen);
      else openView(k);
    });

    document.body.appendChild(rail);
    return rail;
  }

  function getViewParentMenu(key) {
    if (!key) return null;
    const mi = document.querySelector('#mega .mpane[data-mp] .mi[data-goto="' + key + '"]');
    if (mi) {
      const pane = mi.closest('.mpane[data-mp]');
      if (pane && pane.dataset.mp) return pane.dataset.mp;
    }
    return (VIEW_META[key] && VIEW_META[key].menu) || 'operate';
  }

  function syncLeftRail() {
    const rail = ensureLeftRail();
    const isEmpty = !state.openTabs.length || !state.currentView;
    const parentMenu = isEmpty ? null : getViewParentMenu(state.currentView);
    const isHome = !isEmpty && state.currentView === 'dash';

    rail.querySelectorAll('[data-rail-mb]').forEach((b) => {
      const isParentActive = !isEmpty && !isHome && !state.overviewOpen && b.dataset.railMb === parentMenu;
      b.classList.toggle('cur', isParentActive);
    });
    rail.querySelectorAll('[data-rail-key]').forEach((b) => {
      const k = b.dataset.railKey;
      const active = k === '__overview__' ? state.overviewOpen : state.currentView === k && !state.overviewOpen;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-current', active ? 'page' : 'false');
    });
    const rCnt = $('railCnt');
    if (rCnt) rCnt.textContent = String(state.openTabs.length);
  }

  function updateDockCounter() {
    const cnt = $('dockCnt');
    if (cnt) cnt.textContent = String(state.openTabs.length);
    const ovBtn = $('bOverview');
    if (ovBtn) ovBtn.setAttribute('aria-pressed', state.overviewOpen ? 'true' : 'false');
    syncLeftRail();
  }

  function renderTabs() {
    const vtabs = $('vtabs');
    if (!vtabs) return;
    const total = state.openTabs.length;

    if (total === 0) {
      vtabs.innerHTML =
        '<div class="deck-bar is-empty">' +
        '<span class="deck-empty-notice">열린 화면이 없습니다 — 좌측 메뉴 또는 아래 추천 미리보기에서 여세요</span>' +
        '<button type="button" class="btn small deck-restore-btn" data-restore-deck>기본 4개 카드 열기</button>' +
        '</div>';
      return;
    }

    const idx = state.openTabs.indexOf(state.currentView);

    const pills = state.openTabs
      .map((k) => {
        const tabTitle = getViewLabel(k);
        const tabIco = window.STNIcon ? window.STNIcon.html(getViewIconName(k), { strokeWidth: 2.1 }) : '';
        const inSplitL = state.split && state.split.left === k;
        const inSplitR = state.split && state.split.right === k;
        const sel = state.currentView === k || inSplitL || inSplitR;
        const splitCls = inSplitL ? ' is-split-l' : inSplitR ? ' is-split-r' : '';
        const splitBadge = inSplitL
          ? '<span class="vsplit" title="좌측 분할 뷰">좌</span>'
          : inSplitR
            ? '<span class="vsplit" title="우측 분할 뷰">우</span>'
            : '';
        return (
          '<button role="tab" class="vt' +
          splitCls +
          '" type="button" data-v="' +
          k +
          '" aria-selected="' +
          (sel ? 'true' : 'false') +
          '" title="' +
          esc(tabTitle) +
          ' (우클릭: 탭 메뉴)">' +
          '<span class="vl"><span class="vidx" aria-hidden="true">' +
          tabIco +
          '</span>' +
          esc(tabTitle) +
          splitBadge +
          '</span>' +
          '<span class="x" data-close="' +
          k +
          '" title="카드 닫기" aria-label="' +
          esc(tabTitle) +
          ' 카드 닫기">×</span>' +
          '</button>'
        );
      })
      .join('');

    vtabs.innerHTML =
      '<div class="deck-bar">' +
      '<div class="deck-pills" role="tablist">' +
      pills +
      '</div>' +
      '<div class="deck-nav">' +
      (state.split
        ? '<button type="button" class="btn small deck-split-exit" data-exit-split title="분할 뷰 종료">분할 해제 ×</button>'
        : '') +
      '<span class="deck-pos">' +
      (idx + 1) +
      ' / ' +
      total +
      '</span>' +
      '<button type="button" class="deck-step" data-deck-step="-1" title="이전 카드 (Alt+←)" aria-label="이전 카드"' +
      (total <= 1 ? ' disabled' : '') +
      '>' +
      (window.STNIcon ? window.STNIcon.html('lucide:chevron-left', { size: 15, strokeWidth: 2.1 }) : '‹') +
      '</button>' +
      '<button type="button" class="deck-step" data-deck-step="1" title="다음 카드 (Alt+→)" aria-label="다음 카드"' +
      (total <= 1 ? ' disabled' : '') +
      '>' +
      (window.STNIcon ? window.STNIcon.html('lucide:chevron-right', { size: 15, strokeWidth: 2.1 }) : '›') +
      '</button>' +
      '</div></div>';
  }

  function stepCard(delta) {
    if (state.openTabs.length <= 1) return;
    const idx = state.openTabs.indexOf(state.currentView);
    const nextIdx = (idx + delta + state.openTabs.length) % state.openTabs.length;
    state.currentView = state.openTabs[nextIdx];
    renderView();
  }

  function bindDeckSwipe(stageEl) {
    let swipe = null;
    stageEl.addEventListener('pointerdown', (e) => {
      // Allow horizontal swipe from card header or empty stage margin (never hijack table/text selection)
      const handle = e.target.closest('.deck-card-head') || (e.target === stageEl ? stageEl : null);
      if (!handle || e.target.closest('button')) return;
      swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    stageEl.addEventListener('pointerup', (e) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x;
      const dy = e.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        stepCard(dx < 0 ? 1 : -1);
      }
    });
    stageEl.addEventListener('pointercancel', () => {
      swipe = null;
    });
  }

  /* ------------------------------------------------------------------------
     Empty Workspace — Guidance + Live Miniature Preview Gallery
     ------------------------------------------------------------------------ */
  function renderEmptyWorkspace(fresh) {
    const cats = [
      { id: 'all', label: '전체 (' + RECOMMENDED_SCREENS.length + ')' },
      { id: 'core', label: '관제 핵심' },
      { id: 'conn', label: '연결·서비스' },
      { id: 'equip', label: '장비·도구' }
    ];

    const filtered =
      state.emptyFilter === 'all'
        ? RECOMMENDED_SCREENS
        : RECOMMENDED_SCREENS.filter((s) => s.cat === state.emptyFilter);

    const stage = document.createElement('div');
    stage.className = 'deck-stage is-empty-stage';

    const panel = document.createElement('section');
    panel.className = 'empty-workspace';
    panel.setAttribute('aria-label', '열린 화면 없음 안내 및 추천 화면 미리보기');
    panel.innerHTML =
      '<div class="empty-hero">' +
      '<div class="empty-hero-copy">' +
      '<div class="empty-title-row">' +
      '<span class="empty-ico" aria-hidden="true">' +
      (window.STNIcon ? window.STNIcon.html('lucide:monitor', { strokeWidth: 1.9 }) : '') +
      '</span>' +
      '<div>' +
      '<h2>열린 화면이 없습니다</h2>' +
      '<p>좌측 메뉴(<strong>DEPLOY · OPERATE · ADMINISTER</strong>)에서 화면을 열면 여기에 카드로 열립니다. 카드는 <b>×</b> 로 닫을 수 있으며, 아래 <b>실시간 화면 미리보기</b>를 클릭해 바로 시작할 수 있습니다.</p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="empty-hero-tools">' +
      '<div class="empty-cats" role="tablist" aria-label="추천 화면 분류">' +
      cats
        .map(
          (c) =>
            '<button type="button" role="tab" class="empty-cat" data-ecat="' +
            c.id +
            '" aria-selected="' +
            (state.emptyFilter === c.id ? 'true' : 'false') +
            '">' +
            esc(c.label) +
            '</button>'
        )
        .join('') +
      '</div>' +
      '<button type="button" class="btn primary small empty-open-all" data-restore-deck>기본 4개 카드 모두 열기</button>' +
      '</div>' +
      '</div>' +

      '<div class="empty-rec-grid">' +
      filtered
        .map((item) => {
          const meta = VIEW_META[item.key] || { title: item.key, bc: 'Operate', badge: '' };
          return (
            '<article class="rec-card" role="button" tabindex="0" data-open-rec="' +
            esc(item.key) +
            '" aria-label="' +
            esc(meta.title) +
            ' 화면 열기">' +
            '<div class="rec-card-head">' +
            '<span class="rec-cat">' +
            esc(item.catLabel) +
            '</span>' +
            '<strong class="rec-title">' +
            esc(meta.title) +
            '</strong>' +
            (meta.badge ? '<span class="rec-badge">' + esc(meta.badge) + '</span>' : '') +
            '</div>' +
            '<div class="rec-thumb">' +
            '<div class="rec-thumb-scale">' +
            renderViewContent(item.key) +
            '</div>' +
            '<div class="rec-thumb-hover"><span>화면 열기 ↗</span></div>' +
            '</div>' +
            '<div class="rec-card-foot">' +
            '<span class="rec-desc">' +
            esc(item.desc) +
            '</span>' +
            '</div>' +
            '</article>'
          );
        })
        .join('') +
      '</div>' +

      '<div class="empty-more">' +
      '<span class="empty-more-lbl">기타 메뉴 바로 열기</span>' +
      '<div class="empty-more-chips">' +
      EXTRA_SHORTCUTS.map(
        (s) =>
          '<button type="button" class="empty-chip" data-open-rec="' +
          esc(s.key) +
          '" data-rec-title="' +
          esc(s.label) +
          '">' +
          esc(s.label) +
          '</button>'
      ).join('') +
      '</div>' +
      '</div>';

    panel.addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-ecat]');
      if (catBtn) {
        state.emptyFilter = catBtn.dataset.ecat;
        renderView();
        return;
      }
      if (e.target.closest('[data-restore-deck]')) {
        restoreDefaultDeck();
        return;
      }
      const openEl = e.target.closest('[data-open-rec]');
      if (openEl) {
        const key = openEl.dataset.openRec;
        const customTitle = openEl.dataset.recTitle;
        if (customTitle && !VIEW_META[key]) {
          VIEW_META[key] = { title: customTitle, bc: 'Operate', menu: 'operate', badge: 'Live' };
        }
        openView(key);
      }
    });

    panel.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.rec-card[data-open-rec]');
      if (card) {
        e.preventDefault();
        openView(card.dataset.openRec);
      }
    });

    stage.appendChild(panel);
    fresh.appendChild(stage);
  }

  function restoreDefaultDeck() {
    state.openTabs = DEFAULT_DECK.slice();
    state.currentView = 'dash';
    renderView();
    toast('기본 4개 작업 카드(Dashboard · Services · Fault Management · Nodes)를 열었습니다.');
  }

  /* ------------------------------------------------------------------------
     Tab Right-Click Context Menu & Split View Controller
     ------------------------------------------------------------------------ */
  let tabCtxEl = null;

  function closeTabMenu() {
    if (tabCtxEl) {
      tabCtxEl.remove();
      tabCtxEl = null;
    }
  }

  function addTabToSplit(key) {
    if (!state.openTabs.includes(key)) state.openTabs.push(key);
    if (state.split) {
      if (state.split.left === key || state.split.right === key) {
        state.split = null;
        state.currentView = key;
        renderView();
        toast('분할 뷰를 해제했습니다.');
        return;
      }
      state.split.right = key;
      renderView();
      toast((VIEW_META[key]?.title || key) + ' 화면을 오른쪽 분할 뷰에 표시합니다.');
      return;
    }

    if (state.currentView && state.currentView !== key) {
      state.split = { left: state.currentView, right: key };
      state.splitRatio = 0.5;
      renderView();
      toast('분할 뷰: ' + (VIEW_META[state.split.left]?.title || state.split.left) + ' | ' + (VIEW_META[key]?.title || key));
    } else {
      state.currentView = key;
      state.split = { left: key, right: null };
      state.splitRatio = 0.5;
      renderView();
      toast('오른쪽 분할 뷰에 추가할 화면을 선택하세요.');
    }
  }

  function exitSplit(focusKey) {
    const keep = focusKey || (state.split && state.split.left) || state.currentView || state.openTabs[0] || null;
    state.split = null;
    state.currentView = keep;
    renderView();
  }

  function swapSplitPanes() {
    if (!state.split || !state.split.right) return;
    const tmp = state.split.left;
    state.split.left = state.split.right;
    state.split.right = tmp;
    state.currentView = state.split.left;
    renderView();
  }

  function closeOtherTabs(keepKey) {
    if (state.openTabs.length <= 1) return;
    state.openTabs = [keepKey];
    state.currentView = keepKey;
    state.split = null;
    renderView();
    toast((VIEW_META[keepKey]?.title || keepKey) + ' 외 다른 탭을 모두 닫았습니다.');
  }

  function closeRightTabs(pivotKey) {
    const idx = state.openTabs.indexOf(pivotKey);
    if (idx < 0 || idx >= state.openTabs.length - 1) return;
    const removed = state.openTabs.slice(idx + 1);
    state.openTabs = state.openTabs.slice(0, idx + 1);
    if (removed.includes(state.currentView)) {
      state.currentView = pivotKey;
    }
    if (state.split) {
      if (removed.includes(state.split.left) || removed.includes(state.split.right)) {
        state.split = null;
      }
    }
    renderView();
    toast('우측 탭 ' + removed.length + '개를 닫았습니다.');
  }

  function openTabContextMenu(key, clientX, clientY) {
    closeTabMenu();
    closeMega();

    const idx = state.openTabs.indexOf(key);
    const hasOthers = state.openTabs.length > 1;
    const hasRight = idx >= 0 && idx < state.openTabs.length - 1;
    const isInSplit = !!(state.split && (state.split.left === key || state.split.right === key));

    const splitIcon = window.STNIcon ? window.STNIcon.html('lucide:columns-2', { strokeWidth: 1.9 }) : '';

    const menu = document.createElement('div');
    menu.id = 'tabCtxMenu';
    menu.className = 'tab-ctx-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', '탭 컨텍스트 메뉴');
    menu.innerHTML =
      '<button type="button" class="tctx-item" role="menuitem" data-tact="split">' +
      '<span class="tctx-ico">' + splitIcon + '</span>' +
      '<span class="tctx-lbl">' + (isInSplit ? '분할 뷰에서 제거' : '새 분할 뷰에 탭 추가') + '</span>' +
      '</button>' +
      '<div class="tctx-sep" role="separator"></div>' +
      '<button type="button" class="tctx-item" role="menuitem" data-tact="close">' +
      '<span class="tctx-ico"></span>' +
      '<span class="tctx-lbl">닫기</span>' +
      '<span class="tctx-kbd">Ctrl+W</span>' +
      '</button>' +
      '<button type="button" class="tctx-item" role="menuitem" data-tact="close-others"' +
      (hasOthers ? '' : ' disabled') +
      '>' +
      '<span class="tctx-ico"></span>' +
      '<span class="tctx-lbl">다른 탭 닫기</span>' +
      '</button>' +
      '<button type="button" class="tctx-item" role="menuitem" data-tact="close-right"' +
      (hasRight ? '' : ' disabled') +
      '>' +
      '<span class="tctx-ico"></span>' +
      '<span class="tctx-lbl">우측 탭 닫기</span>' +
      '</button>';

    menu.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tact]');
      if (!btn || btn.disabled) return;
      const act = btn.dataset.tact;
      closeTabMenu();
      if (act === 'split') addTabToSplit(key);
      else if (act === 'close') closeTab(key);
      else if (act === 'close-others') closeOtherTabs(key);
      else if (act === 'close-right') closeRightTabs(key);
    });

    document.body.appendChild(menu);
    tabCtxEl = menu;

    const r = menu.getBoundingClientRect();
    const x = Math.min(clientX, window.innerWidth - r.width - 10);
    const y = Math.min(clientY, window.innerHeight - r.height - 10);
    menu.style.left = Math.max(8, x) + 'px';
    menu.style.top = Math.max(8, y) + 'px';
  }

  function buildSplitPaneCard(key, side) {
    const meta = VIEW_META[key] || { title: key, bc: 'Operate' };
    const card = document.createElement('article');
    card.className = 'deck-card is-active is-split-pane';
    card.dataset.cardKey = key;
    card.dataset.splitSide = side;

    const head = document.createElement('div');
    head.className = 'deck-card-head';
    head.innerHTML =
      '<div class="deck-card-meta">' +
      '<span class="split-side-tag">' + (side === 'left' ? '좌' : '우') + '</span>' +
      '<strong class="deck-card-title">' + esc(meta.title) + '</strong>' +
      '<span class="deck-card-bc">' + esc(meta.bc) + '</span>' +
      '</div>' +
      '<div class="deck-card-actions">' +
      (side === 'right'
        ? '<button type="button" class="deck-card-ov" data-split-pick title="오른쪽 화면 변경">☰</button>'
        : '') +
      (state.split && state.split.right
        ? '<button type="button" class="deck-card-ov" data-split-swap title="좌·우 화면 바꾸기">⇄</button>'
        : '') +
      '<button type="button" class="deck-card-close" data-split-close="' + side + '" title="이 분할 패널 닫기" aria-label="분할 패널 닫기">×</button>' +
      '</div>';

    const pickBtn = head.querySelector('[data-split-pick]');
    if (pickBtn) {
      pickBtn.addEventListener('click', () => {
        if (state.split) {
          state.split.right = null;
          renderView();
        }
      });
    }
    const swapBtn = head.querySelector('[data-split-swap]');
    if (swapBtn) swapBtn.addEventListener('click', swapSplitPanes);

    head.querySelector('[data-split-close]').addEventListener('click', () => {
      if (side === 'right') {
        exitSplit(state.split.left);
      } else {
        exitSplit(state.split.right || state.split.left);
      }
    });

    const body = document.createElement('div');
    body.className = 'deck-card-body';
    body.innerHTML = renderViewContent(key);

    if (key === 'dash') {
      window.PSSDashboard.bindDashEvents(body);
    } else if (key === 'scon') {
      window.PSSServices.bindServicesEvents(body);
    }

    card.appendChild(head);
    card.appendChild(body);
    return card;
  }

  function buildSplitPickerCard() {
    const leftKey = state.split ? state.split.left : null;
    const openCandidates = state.openTabs.filter((k) => k !== leftKey);
    const otherCandidates = RECOMMENDED_SCREENS.filter(
      (s) => s.key !== leftKey && !openCandidates.includes(s.key)
    );

    const card = document.createElement('article');
    card.className = 'deck-card is-active is-split-pane is-split-picker';
    card.dataset.splitSide = 'right';

    const head = document.createElement('div');
    head.className = 'deck-card-head';
    head.innerHTML =
      '<div class="deck-card-meta">' +
      '<span class="split-side-tag">우</span>' +
      '<strong class="deck-card-title">새 분할 뷰 — 화면 선택</strong>' +
      '</div>' +
      '<div class="deck-card-actions">' +
      '<button type="button" class="deck-card-close" title="분할 뷰 닫기" aria-label="분할 뷰 닫기">×</button>' +
      '</div>';
    head.querySelector('.deck-card-close').addEventListener('click', () => exitSplit(leftKey));

    const body = document.createElement('div');
    body.className = 'deck-card-body split-picker-body';

    function renderOption(k, subText) {
      const m = VIEW_META[k] || { title: k, bc: 'Operate', badge: '' };
      return (
        '<button type="button" class="sp-item" data-pick-key="' + esc(k) + '">' +
        '<span class="sp-ico" aria-hidden="true">' +
        (window.STNIcon ? window.STNIcon.html('lucide:panel-top', { strokeWidth: 1.9 }) : '') +
        '</span>' +
        '<span class="sp-meta">' +
        '<strong>' + esc(m.title) + '</strong>' +
        '<small>' + esc(subText || m.bc) + '</small>' +
        '</span>' +
        (m.badge ? '<span class="sp-badge">' + esc(m.badge) + '</span>' : '') +
        '</button>'
      );
    }

    body.innerHTML =
      '<div class="sp-box">' +
      '<div class="sp-box-head">' +
      '<h3>오른쪽 분할 뷰에 열 화면 선택</h3>' +
      '<p>열려 있는 탭이나 추천 화면을 클릭하면 좌측 화면과 나란히 표시됩니다.</p>' +
      '</div>' +
      (openCandidates.length
        ? '<div class="sp-group-lbl">열려 있는 탭</div><div class="sp-list">' +
          openCandidates
            .map((k) => {
              const rec = RECOMMENDED_SCREENS.find((r) => r.key === k);
              return renderOption(k, rec ? rec.desc : VIEW_META[k]?.bc);
            })
            .join('') +
          '</div>'
        : '') +
      (otherCandidates.length
        ? '<div class="sp-group-lbl">추천 화면 새로 열기</div><div class="sp-list">' +
          otherCandidates.map((s) => renderOption(s.key, s.desc)).join('') +
          '</div>'
        : '') +
      '</div>';

    body.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-key]');
      if (!btn) return;
      const k = btn.dataset.pickKey;
      if (!state.openTabs.includes(k)) state.openTabs.push(k);
      if (state.split) state.split.right = k;
      renderView();
    });

    card.appendChild(head);
    card.appendChild(body);
    return card;
  }

  function renderSplitStage(fresh) {
    const stage = document.createElement('div');
    stage.className = 'deck-stage is-split';

    const leftPane = buildSplitPaneCard(state.split.left, 'left');
    leftPane.style.flex = '0 0 calc(' + (state.splitRatio * 100).toFixed(2) + '% - 6px)';

    const resizer = document.createElement('div');
    resizer.className = 'split-resizer';
    resizer.title = '드래그하여 분할 비율 조절 (더블클릭: 50:50)';
    resizer.setAttribute('role', 'separator');
    resizer.setAttribute('aria-orientation', 'vertical');

    const rightPane = state.split.right
      ? buildSplitPaneCard(state.split.right, 'right')
      : buildSplitPickerCard();
    rightPane.style.flex = '1 1 0';

    let dragging = null;
    resizer.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = { id: e.pointerId };
      resizer.classList.add('is-dragging');
      resizer.setPointerCapture(e.pointerId);
    });
    resizer.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== dragging.id) return;
      const r = stage.getBoundingClientRect();
      if (!r.width) return;
      const ratio = Math.max(0.28, Math.min(0.72, (e.clientX - r.left) / r.width));
      state.splitRatio = ratio;
      leftPane.style.flex = '0 0 calc(' + (ratio * 100).toFixed(2) + '% - 6px)';
    });
    const endDrag = (e) => {
      if (!dragging || e.pointerId !== dragging.id) return;
      resizer.classList.remove('is-dragging');
      try {
        resizer.releasePointerCapture(e.pointerId);
      } catch (_) {}
      dragging = null;
    };
    resizer.addEventListener('pointerup', endDrag);
    resizer.addEventListener('pointercancel', endDrag);
    resizer.addEventListener('dblclick', () => {
      state.splitRatio = 0.5;
      leftPane.style.flex = '0 0 calc(50% - 6px)';
    });

    stage.appendChild(leftPane);
    stage.appendChild(resizer);
    stage.appendChild(rightPane);
    fresh.appendChild(stage);
  }

  function renderView() {
    const isEmpty = state.openTabs.length === 0 || !state.currentView;
    const meta = isEmpty
      ? { title: '시작', bc: '열린 화면 없음', menu: null }
      : VIEW_META[state.currentView] || { title: state.currentView, bc: 'Operate', menu: 'operate' };
    if ($('bc')) $('bc').textContent = meta.bc;
    if ($('pt')) $('pt').textContent = meta.title;

    document.querySelectorAll('#mbar button[data-mb]').forEach((b) => {
      b.classList.toggle('cur', !isEmpty && b.dataset.mb === meta.menu);
    });

    document.querySelectorAll('#mega .mi[data-goto]').forEach((item) => {
      if (!isEmpty && item.dataset.goto === state.currentView) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    renderTabs();
    updateDockCounter();

    const viewEl = $('view');
    if (!viewEl) return;

    // Ensure shared SVG curved panoramic clipPath exists once in document
    if (!$('t8ClipDefs')) {
      const svgNS = 'http://www.w3.org/2000/svg';
      const defSvg = document.createElementNS(svgNS, 'svg');
      defSvg.id = 't8ClipDefs';
      defSvg.setAttribute('width', '0');
      defSvg.setAttribute('height', '0');
      defSvg.style.position = 'absolute';
      defSvg.style.pointerEvents = 'none';
      defSvg.innerHTML =
        '<defs>' +
        '<clipPath id="t8CurvedClip" clipPathUnits="objectBoundingBox">' +
        '<path d="M 0.024,0.002 Q 0.5,0.074 0.976,0.002 Q 0.998,0.002 0.999,0.042 L 0.999,0.958 Q 0.998,0.998 0.976,0.998 Q 0.5,0.926 0.024,0.998 Q 0.002,0.998 0.001,0.958 L 0.001,0.042 Q 0.002,0.002 0.024,0.002 Z"/>' +
        '</clipPath>' +
        '</defs>';
      document.body.appendChild(defSvg);
    }

    function syncOuterPager() {
      let pager = $('t8OuterPager');
      if (!pager) {
        pager = document.createElement('div');
        pager.id = 't8OuterPager';
        pager.className = 't8-outer-pager';
        pager.setAttribute('aria-label', '열린 화면 슬라이드 네비게이션');
        pager.addEventListener('click', (e) => {
          const closeBtn = e.target.closest('[data-t8-oclose]');
          if (closeBtn) {
            closeTab(closeBtn.dataset.t8Oclose);
            return;
          }
          const stepBtn = e.target.closest('[data-t8-ostep]');
          if (stepBtn) {
            stepCard(Number(stepBtn.dataset.t8Ostep));
            return;
          }
          const dotBtn = e.target.closest('[data-t8-odot]');
          if (dotBtn) {
            openView(dotBtn.dataset.t8Odot);
          }
        });
        document.body.appendChild(pager);
      }
      if (!state.openTabs.length || state.split) {
        pager.hidden = true;
        return;
      }
      pager.hidden = false;
      const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw || 2.2, size: 14 }) : '');
      const curLabel = getViewLabel(state.currentView);
      const dots = state.openTabs
        .map((k) => {
          const on = k === state.currentView;
          const lbl = getViewLabel(k);
          return (
            '<button type="button" class="t8-op-dot' + (on ? ' is-on' : '') +
            '" data-t8-odot="' + esc(k) + '" title="' + esc(lbl) + '" aria-label="' + esc(lbl) + ' 화면으로 이동" aria-current="' + (on ? 'true' : 'false') + '"></button>'
          );
        })
        .join('');
      pager.innerHTML =
        '<button type="button" class="t8-op-arr" data-t8-ostep="-1" title="이전 열린 창 (Alt+←)" aria-label="이전 화면"' + (state.openTabs.length <= 1 ? ' disabled' : '') + '>' + ico('lucide:chevron-left') + '</button>' +
        '<div class="t8-op-dots" role="tablist">' + dots + '</div>' +
        '<button type="button" class="t8-op-arr" data-t8-ostep="1" title="다음 열린 창 (Alt+→)" aria-label="다음 화면"' + (state.openTabs.length <= 1 ? ' disabled' : '') + '>' + ico('lucide:chevron-right') + '</button>';
    }

    if (isEmpty) {
      state.split = null;
      const fresh = viewEl.cloneNode(false);
      viewEl.replaceWith(fresh);
      renderEmptyWorkspace(fresh);
      syncOuterPager();
      return;
    }

    if (state.split && state.split.left && state.openTabs.includes(state.split.left)) {
      if (state.split.right && !state.openTabs.includes(state.split.right)) {
        state.split.right = null;
      }
      const fresh = viewEl.cloneNode(false);
      viewEl.replaceWith(fresh);
      renderSplitStage(fresh);
      syncOuterPager();
      if (state.overviewOpen) renderOverview();
      return;
    } else if (state.split) {
      state.split = null;
    }

    // Persistent Horizontal Sliding Carousel across all open tabs in exact open order
    const tabSig = state.openTabs.join(',');
    const activeIdx = Math.max(0, state.openTabs.indexOf(state.currentView));
    const existingTrack = viewEl.querySelector('.t8-slide-track');

    if (existingTrack && existingTrack.dataset.tabSig === tabSig) {
      existingTrack.dataset.activeIdx = String(activeIdx);
      existingTrack.style.transform = 'translate3d(-' + activeIdx * 100 + '%, 0, 0)';
      existingTrack.querySelectorAll('.t8-slide').forEach((sl, i) => {
        sl.classList.toggle('is-active', i === activeIdx);
      });
      syncOuterPager();
      if (state.overviewOpen) renderOverview();
      return;
    }

    const prevIdx = existingTrack ? Number(existingTrack.dataset.activeIdx || 0) : activeIdx;
    const fresh = viewEl.cloneNode(false);
    viewEl.replaceWith(fresh);

    const stage = document.createElement('div');
    stage.className = 'deck-stage t8-slide-viewport';

    const track = document.createElement('div');
    track.className = 't8-slide-track';
    track.dataset.tabSig = tabSig;
    track.dataset.activeIdx = String(activeIdx);

    state.openTabs.forEach((k, idx) => {
      const kMeta = VIEW_META[k] || { title: getViewLabel(k), bc: 'Operate' };
      const slide = document.createElement('div');
      slide.className = 't8-slide' + (idx === activeIdx ? ' is-active' : '');
      slide.dataset.cardKey = k;

      const card = document.createElement('article');
      card.className = 'deck-card t8-curved-frame' + (idx === activeIdx ? ' is-active' : '');
      card.dataset.cardKey = k;

      // Luminous SVG curved panoramic bezel border overlay
      const bezel = document.createElement('div');
      bezel.className = 't8-bezel-overlay';
      bezel.setAttribute('aria-hidden', 'true');
      bezel.innerHTML =
        '<svg viewBox="0 0 1000 500" preserveAspectRatio="none">' +
        '<path class="t8-bezel-path" d="M 24,1.5 Q 500,37 976,1.5 Q 998,1.5 999,21 L 999,479 Q 998,498.5 976,498.5 Q 500,463 24,498.5 Q 2,498.5 1,479 L 1,21 Q 2,1.5 24,1.5 Z" fill="none"/>' +
        '</svg>';

      const body = document.createElement('div');
      body.className = 'deck-card-body t8-curved-inner';
      if (k !== 'dash') {
        body.innerHTML =
          '<div class="t8-subview-shell">' +
          '<div class="t8-sv-head"><div><h2>' + esc(kMeta.title) + '</h2><span>' + esc(kMeta.bc) + '</span></div>' +
          '<button type="button" class="t8-sv-close" data-t8-close="' + esc(k) + '" title="이 창 닫기">닫기 ×</button></div>' +
          '<div class="t8-sv-content">' + renderViewContent(k) + '</div>' +
          '</div>';
        const cBtn = body.querySelector('[data-t8-close]');
        if (cBtn) cBtn.addEventListener('click', () => closeTab(k));
      } else {
        body.innerHTML = renderViewContent(k);
      }

      if (k === 'dash') {
        window.PSSDashboard.bindDashEvents(body);
      } else if (k === 'scon') {
        window.PSSServices.bindServicesEvents(body);
      }

      card.appendChild(body);
      card.appendChild(bezel);
      slide.appendChild(card);
      track.appendChild(slide);
    });

    // If a new tab was added, smoothly slide from previous position to new active index
    const startIdx = Math.min(prevIdx, Math.max(0, state.openTabs.length - 1));
    if (startIdx !== activeIdx) {
      track.style.transition = 'none';
      track.style.transform = 'translate3d(-' + startIdx * 100 + '%, 0, 0)';
      stage.appendChild(track);
      fresh.appendChild(stage);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.transition = '';
          track.style.transform = 'translate3d(-' + activeIdx * 100 + '%, 0, 0)';
        });
      });
    } else {
      track.style.transform = 'translate3d(-' + activeIdx * 100 + '%, 0, 0)';
      stage.appendChild(track);
      fresh.appendChild(stage);
    }

    bindDeckSwipe(stage);
    syncOuterPager();
    if (state.overviewOpen) renderOverview();
  }

  /* ------------------------------------------------------------------------
     Card Overview Overlay (Win+Tab Grid ↔ Radial Center-Outward Burst)
     ------------------------------------------------------------------------ */
  function ensureOverviewEl() {
    let ov = $('cardOverview');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'cardOverview';
    ov.className = 'ov-backdrop';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', '열린 카드 전체보기');
    ov.hidden = true;
    ov.innerHTML =
      '<div class="ov-bar">' +
      '<div class="ov-title"><strong>열린 카드 전체보기</strong><span class="ov-sub" id="ovCount"></span></div>' +
      '<div class="ov-modes" role="tablist" aria-label="배치 방식">' +
      '<button type="button" role="tab" class="ov-mode" data-ovmode="grid" aria-selected="true">⊞ 바둑판 (Win+Tab)</button>' +
      '<button type="button" role="tab" class="ov-mode" data-ovmode="radial" aria-selected="false">✦ 중심 확산</button>' +
      '</div>' +
      '<button type="button" class="btn ov-close" id="ovClose">닫기 (ESC)</button>' +
      '</div>' +
      '<div class="ov-canvas" id="ovCanvas"></div>';

    ov.addEventListener('click', (e) => {
      if (e.target === ov || e.target.id === 'ovCanvas') {
        setOverview(false);
        return;
      }
      const modeBtn = e.target.closest('[data-ovmode]');
      if (modeBtn) {
        state.overviewMode = modeBtn.dataset.ovmode;
        renderOverview();
        return;
      }
      if (e.target.closest('#ovClose')) {
        setOverview(false);
        return;
      }
      const closeBtn = e.target.closest('[data-ovclose]');
      if (closeBtn) {
        e.stopPropagation();
        closeTab(closeBtn.dataset.ovclose);
        return;
      }
      const tile = e.target.closest('[data-ovkey]');
      if (tile) {
        const k = tile.dataset.ovkey;
        state.currentView = k;
        setOverview(false);
        renderView();
      }
    });

    document.body.appendChild(ov);
    return ov;
  }

  function computeRadialOffsets(keys, activeKey, W, H) {
    const isTablet = window.innerWidth <= 1199;
    const cardW = isTablet ? 236 : 284;
    const cardH = isTablet ? 162 : 188;
    const rx = Math.max(150, Math.min(W / 2 - cardW / 2 - 28, isTablet ? 290 : 410));
    const ry = Math.max(110, Math.min(H / 2 - cardH / 2 - 22, isTablet ? 155 : 194));

    const others = keys.filter((k) => k !== activeKey);
    const n = others.length;
    const map = {};

    if (n === 0) {
      map[activeKey] = { x: 0, y: 0, rot: 0, center: true };
      return map;
    }

    if (n === 1) {
      map[activeKey] = { x: -rx * 0.48, y: 0, rot: -2, center: true };
      map[others[0]] = { x: rx * 0.48, y: 0, rot: 2, center: false };
      return map;
    }

    map[activeKey] = { x: 0, y: 0, rot: 0, center: true };

    if (n === 2) {
      map[others[0]] = { x: -rx * 0.9, y: 14, rot: -4, center: false };
      map[others[1]] = { x: rx * 0.9, y: 14, rot: 4, center: false };
    } else if (n === 3) {
      map[others[0]] = { x: -rx * 0.92, y: -ry * 0.44, rot: -4, center: false };
      map[others[1]] = { x: rx * 0.92, y: -ry * 0.44, rot: 4, center: false };
      map[others[2]] = { x: 0, y: ry * 0.96, rot: 0, center: false };
    } else if (n === 4) {
      map[others[0]] = { x: -rx * 0.94, y: -ry * 0.78, rot: -4, center: false };
      map[others[1]] = { x: rx * 0.94, y: -ry * 0.78, rot: 4, center: false };
      map[others[2]] = { x: -rx * 0.94, y: ry * 0.78, rot: 3, center: false };
      map[others[3]] = { x: rx * 0.94, y: ry * 0.78, rot: -3, center: false };
    } else {
      others.forEach((k, i) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const x = Math.cos(ang) * rx;
        const y = Math.sin(ang) * ry;
        const rot = Math.round((x / rx) * 5);
        map[k] = { x, y, rot, center: false };
      });
    }
    return map;
  }

  function renderOverview() {
    const ov = ensureOverviewEl();
    const canvas = $('ovCanvas');
    const countEl = $('ovCount');
    if (!canvas) return;

    ov.dataset.layout = state.overviewMode;
    ov.querySelectorAll('[data-ovmode]').forEach((b) => {
      b.setAttribute('aria-selected', b.dataset.ovmode === state.overviewMode ? 'true' : 'false');
    });
    if (countEl) {
      countEl.textContent = state.openTabs.length + '개 카드 열림 · 클릭하면 해당 카드로 전환';
    }

    const rect = canvas.getBoundingClientRect();
    const W = rect.width || window.innerWidth - 48;
    const H = rect.height || Math.max(460, window.innerHeight - 190);
    const isMobile = window.innerWidth <= 767;
    const radialPos =
      state.overviewMode === 'radial' && !isMobile
        ? computeRadialOffsets(state.openTabs, state.currentView, W, H)
        : null;

    canvas.innerHTML = state.openTabs
      .map((k, idx) => {
        const meta = VIEW_META[k] || { title: k, bc: 'Operate' };
        const isActive = k === state.currentView;
        const pos = radialPos && radialPos[k];
        const styleAttr = pos
          ? ' style="--ov-x:' +
          Math.round(pos.x) +
          'px;--ov-y:' +
          Math.round(pos.y) +
          'px;--ov-rot:' +
          pos.rot +
          'deg;--ov-delay:' +
          idx * 35 +
          'ms"'
          : ' style="--ov-delay:' + idx * 35 + 'ms"';

        return (
          '<div class="ov-card' +
          (isActive ? ' is-current' : '') +
          '" role="button" tabindex="0" data-ovkey="' +
          esc(k) +
          '"' +
          styleAttr +
          '>' +
          '<div class="ov-card-head">' +
          '<span class="ov-card-idx">' +
          (idx + 1) +
          '</span>' +
          '<span class="ov-card-name">' +
          esc(meta.title) +
          '</span>' +
          '<span class="ov-card-badge">' +
          esc(meta.badge || '') +
          '</span>' +
          '<button type="button" class="ov-card-x" data-ovclose="' +
          esc(k) +
          '" title="카드 닫기" aria-label="' +
          esc(meta.title) +
          ' 닫기">×</button>' +
          '</div>' +
          '<div class="ov-card-thumb"><div class="ov-thumb-scale">' +
          renderViewContent(k) +
          '</div></div>' +
          '</div>'
        );
      })
      .join('');
  }

  function setOverview(open) {
    if (open && state.openTabs.length === 0) {
      toast('열린 카드가 없습니다. 아래 추천 미리보기나 하단 메뉴에서 화면을 열어보세요.');
      return;
    }
    state.overviewOpen = !!open;
    if (state.overviewOpen) closeMega();
    const ov = ensureOverviewEl();
    ov.hidden = !state.overviewOpen;
    document.body.classList.toggle('overview-open', state.overviewOpen);
    updateDockCounter();
    if (state.overviewOpen) {
      // Wait 1 frame so canvas dimensions are live for radial coordinates
      requestAnimationFrame(() => renderOverview());
    }
  }

  /* ------------------------------------------------------------------------
     Tab / Card Lifecycle
     ------------------------------------------------------------------------ */
  function openView(key) {
    if (!VIEW_META[key]) {
      VIEW_META[key] = { title: key.toUpperCase(), bc: 'PSS Live', menu: 'operate', badge: 'Live' };
    }
    if (!state.openTabs.includes(key)) state.openTabs.push(key);
    // Keep Split View intact when clicking one of the active split tabs; exit split when jumping to another tab
    if (state.split && state.split.left !== key && state.split.right !== key) {
      state.split = null;
    }
    state.currentView = key;
    closeMega();
    closeTabMenu();
    if (state.overviewOpen) setOverview(false);
    renderView();
  }

  function closeTab(key) {
      const idx = state.openTabs.indexOf(key);
      state.openTabs = state.openTabs.filter((k) => k !== key);
      if (state.split) {
        if (state.split.left === key) {
          const remaining = state.split.right;
          state.split = null;
          if (remaining && state.openTabs.includes(remaining)) state.currentView = remaining;
        } else if (state.split.right === key) {
          state.split = null;
        }
      }
      if (state.openTabs.length === 0) {
        state.currentView = null;
        state.split = null;
        if (state.overviewOpen) setOverview(false);
        renderView();
        return;
      }
      if (state.currentView === key) {
        state.currentView = state.openTabs[Math.max(0, idx - 1)];
      }
      renderView();
    }

    function syncHeaderHeight() {
      const hdr = document.querySelector('header.top');
      if (hdr) {
        document.documentElement.style.setProperty('--hdrH', Math.round(hdr.getBoundingClientRect().height) + 'px');
      }
      if (state.overviewOpen && state.overviewMode === 'radial') {
        renderOverview();
      }
    }

    function initTooltips() {
      const tip = $('tipbox');
      if (!tip) return;
      let activeEl = null;

      function positionTip(e) {
        const pad = 12;
        const r = tip.getBoundingClientRect();
        let x = e.clientX + pad;
        let y = e.clientY + pad;
        if (x + r.width > window.innerWidth - 8) x = Math.max(8, e.clientX - r.width - pad);
        if (y + r.height > window.innerHeight - 8) y = Math.max(8, e.clientY - r.height - pad);
        tip.style.left = x + 'px';
        tip.style.top = y + 'px';
      }

      document.addEventListener('mouseover', (e) => {
        const el = e.target.closest('[data-tip]');
        if (!el) return;
        activeEl = el;
        tip.textContent = el.getAttribute('data-tip');
        tip.style.display = 'block';
        positionTip(e);
      });

      document.addEventListener('mousemove', (e) => {
        if (activeEl && tip.style.display === 'block') positionTip(e);
      });

      document.addEventListener('mouseout', (e) => {
        if (!activeEl) return;
        if (!e.relatedTarget || !activeEl.contains(e.relatedTarget)) {
          activeEl = null;
          tip.style.display = 'none';
        }
      });
    }

    function init() {
      syncHeaderHeight();
      ensureHeaderThemeToggle();
      enhanceMegaPins();
      ensureLeftRail();
      window.addEventListener('resize', syncHeaderHeight);
      initTooltips();

      const mbar = $('mbar');
      if (mbar) {
        mbar.addEventListener('click', (e) => {
          const ovBtn = e.target.closest('#bOverview');
          if (ovBtn) {
            e.stopPropagation();
            setOverview(!state.overviewOpen);
            return;
          }
          const btn = e.target.closest('button[data-mb]');
          if (!btn) return;
          e.stopPropagation();
          openMega(btn.dataset.mb, btn);
        });
      }

      const mega = $('mega');
      if (mega) {
        mega.addEventListener('click', (e) => {
          const pinBtn = e.target.closest('.mi-pin[data-pin-view]');
          if (pinBtn) {
            e.preventDefault();
            e.stopPropagation();
            togglePinnedView(pinBtn.dataset.pinView);
            return;
          }
          if (e.target.closest('[data-pin-reset]')) {
            e.preventDefault();
            e.stopPropagation();
            resetPinnedViews();
            return;
          }
          const mi = e.target.closest('.mi[data-goto]');
          if (mi) {
            openView(mi.dataset.goto);
            return;
          }
          const anyBtn = e.target.closest('.mi');
          if (anyBtn) {
            closeMega();
            toast('Type 4 공간형 관제 데모 환경입니다.');
          }
        });
        mega.addEventListener('keydown', (e) => {
          const pinBtn = e.target.closest('.mi-pin[data-pin-view]');
          if (pinBtn && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
            togglePinnedView(pinBtn.dataset.pinView);
          }
        });
      }

      const usrChip = $('usrChip');
      if (usrChip) {
        usrChip.addEventListener('click', () => toast('계정: admin (Type 3 카드 덱 모드)'));
      }
      const bLive = $('bLive');
      if (bLive) {
        bLive.addEventListener('click', () => openView('fm'));
      }

      const vtabs = $('vtabs');
      if (vtabs) {
        vtabs.addEventListener('click', (e) => {
          if (e.target.closest('[data-exit-split]')) {
            exitSplit();
            return;
          }
          if (e.target.closest('[data-restore-deck]')) {
            restoreDefaultDeck();
            return;
          }
          const stepBtn = e.target.closest('[data-deck-step]');
          if (stepBtn) {
            stepCard(Number(stepBtn.dataset.deckStep));
            return;
          }
          const closeBtn = e.target.closest('[data-close]');
          if (closeBtn) {
            e.stopPropagation();
            closeTab(closeBtn.dataset.close);
            return;
          }
          const tabBtn = e.target.closest('[data-v]');
          if (tabBtn) {
            openView(tabBtn.dataset.v);
          }
        });

        vtabs.addEventListener('contextmenu', (e) => {
          const tabBtn = e.target.closest('[role="tab"][data-v]');
          if (!tabBtn) return;
          e.preventDefault();
          openTabContextMenu(tabBtn.dataset.v, e.clientX, e.clientY);
        });
      }

      document.addEventListener('click', (e) => {
        if (!e.target.closest('#mega') && !e.target.closest('#mbar') && !e.target.closest('#t4Rail')) closeMega();
        if (!e.target.closest('#tabCtxMenu')) closeTabMenu();
      });

      document.addEventListener('contextmenu', (e) => {
        if (!e.target.closest('#vtabs') && !e.target.closest('#tabCtxMenu')) closeTabMenu();
      });

      const modalEl = $('modal');
      if (modalEl) {
        modalEl.addEventListener('click', (e) => {
          if (e.target === modalEl) closeModal();
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeMega();
          closeTabMenu();
          if (state.overviewOpen) {
            setOverview(false);
            return;
          }
          if (modalEl && modalEl.classList.contains('show')) closeModal();
        } else if (e.altKey && e.key === 'ArrowRight') {
          e.preventDefault();
          stepCard(1);
        } else if (e.altKey && e.key === 'ArrowLeft') {
          e.preventDefault();
          stepCard(-1);
        }
      });

      const params = new URLSearchParams(window.location.search);
      const initMode = params.get('view') || document.body.dataset.initialView || 'dashboard';

      if (initMode === 'routing') {
        state.openTabs = ['dash', 'scon', 'fm', 'nodes'];
        state.currentView = 'scon';
        renderView();
        window.PSSRoutingDisplay.showRoute(window.PSS_MOCK.services.rows[0]);
      } else if (initMode === 'services' || initMode === 'scon') {
        state.openTabs = ['dash', 'scon', 'fm', 'nodes'];
        state.currentView = 'scon';
        renderView();
      } else if (initMode === 'overview') {
        state.openTabs = ['dash', 'scon', 'fm', 'nodes'];
        state.currentView = 'dash';
        renderView();
        setOverview(true);
      } else {
        state.openTabs = ['dash', 'scon', 'fm', 'nodes'];
        state.currentView = 'dash';
        renderView();
      }
    }

    window.PSSApp = {
      openView,
      closeTab,
      stepCard,
      setOverview,
      modal,
      closeModal,
      toast
    };

    document.addEventListener('DOMContentLoaded', init);
  }) ();
