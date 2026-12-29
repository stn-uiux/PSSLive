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
    dash: { title: 'Dashboard', bc: 'Operate | Network Status', menu: 'operate', badge: '' },
    scon: { title: 'Services', bc: 'Operate | Connections', menu: 'operate', badge: '1 Service' },
    fm: { title: 'Fault Management', bc: 'Operate | Network Status', menu: 'operate', badge: '24 CR' },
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
    } catch (_) { }
    return DEFAULT_PINNED.slice();
  }

  function savePinnedViews(list) {
    try {
      if (window.localStorage) window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(list));
    } catch (_) { }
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
    splitRatio: 0.5,
    returnTo: {}          // { [viewKey]: prevViewKey } to return to opener tab on close
  };

  function getAlarmKoDesc(alarm) {
    return window.PSS_PROJECTS && window.PSS_PROJECTS.getAlarmKoDesc
      ? window.PSS_PROJECTS.getAlarmKoDesc(alarm)
      : '–';
  }

  function renderListImportBtn() {
    const icoHtml = window.STNIcon
      ? window.STNIcon.html('lucide:file-input', { size: 13, strokeWidth: 2 })
      : '';
    return (
      '<div class="t11-list-actions">' +
      '<button type="button" class="t11-fetch-btn">' +
      '<span class="t11-fetch-ico" aria-hidden="true">' +
      icoHtml +
      '</span><span>자료 가져오기</span></button>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     Extra Live View Renderers (so Card Deck & Win+Tab Overview show real UI)
     ------------------------------------------------------------------------ */
  function renderExtraView(key) {
    if (key === 'fm') {
      const globalScope = window.PSS_PROJECTS && window.PSS_PROJECTS.getGlobalAggregate ? window.PSS_PROJECTS.getGlobalAggregate() : null;
      const list = (globalScope && globalScope.dashboard && globalScope.dashboard.recentAlarms) || [];
      const counts = window.PSS_PROJECTS && window.PSS_PROJECTS.countAlarmsBySeverity
        ? window.PSS_PROJECTS.countAlarmsBySeverity(list)
        : { Critical: 0, Major: 0, Minor: 0, Warning: 0, total: list.length };
      return (
        '<div class="cn">' +
        '<div class="dashh"><b>Fault Management</b><span class="note" style="margin:0">실시간 장애 · Critical ' +
        counts.Critical + ' · Major ' + counts.Major + ' · Minor ' + counts.Minor + ' · Warning ' + counts.Warning +
        ' (총 ' + counts.total + '건)</span>' + renderListImportBtn() + '</div>' +
        '<div class="cntw"><table class="cnt t11-fm-table"><thead><tr>' +
        '<th>Severity</th><th>사업</th><th>Node</th><th>Port</th><th>Condition</th><th>Description</th><th>설명</th><th>Time</th>' +
        '</tr></thead><tbody>' +
        list
          .map((a) => {
            const sevUp = String(a.sev || '').toUpperCase();
            const pillCls =
              a.sev === 'Critical' ? 't11-sev-crit' : a.sev === 'Major' ? 't11-sev-maj' : a.sev === 'Minor' ? 't11-sev-min' : 't11-sev-wrn';
            const koDesc = getAlarmKoDesc(a);
            return (
              '<tr><td><span class="pill ' + pillCls + '">' + esc(sevUp) + '</span></td>' +
              '<td>' + esc(a.project || '-') + '</td>' +
              '<td><b>' + esc(a.node) + '</b></td>' +
              '<td class="m">' + esc(a.port) + '</td>' +
              '<td class="m">' + esc(a.cond || '—') + '</td>' +
              '<td>' + esc(a.desc) + '</td>' +
              '<td class="t11-ko-desc-cell' + (koDesc === '–' ? ' is-empty' : '') + '">' + esc(koDesc) + '</td>' +
              '<td class="m">' + esc(a.time) + '</td></tr>'
            );
          })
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
        '<div class="dashh"><b>Nodes</b><span class="note" style="margin:0">실장비 SNMP 감시 연결 중 · 총 5개 노드 (PSS-32 ×2, PSS-16 ×3)</span>' + renderListImportBtn() + '</div>' +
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
        '<div class="dashh"><b>Physical Connections</b><span class="note" style="margin:0">OTS 선로 구간 현황 · 총 6개 선로 (경보 있음 3)</span>' + renderListImportBtn() + '</div>' +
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
        '<div class="dashh"><b>Infrastructure Connections</b><span class="note" style="margin:0">OCh Trail 현황 · 총 4개 Infrastructure (경보 있음 4)</span>' + renderListImportBtn() + '</div>' +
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
        '<div class="dashh"><b>Hardware Inventory</b><span class="note" style="margin:0">전체 56개 슬롯/모듈 장착 현황</span>' + renderListImportBtn() + '</div>' +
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
        '<div class="dashh"><b>Optical Power Trend</b><span class="note" style="margin:0">광 파워 주의 14포트 · 장애 5포트 · 전체 관제 포트 1,240개</span>' + renderListImportBtn() + '</div>' +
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
  function hideMegaPills() {
    const mega = $('mega');
    if (!mega) return;
    mega.querySelectorAll('.t11-mega-hl').forEach((hl) => {
      hl.style.opacity = '0';
    });
  }

  function moveMegaPill(mi) {
    if (!mi) return;
    const pane = mi.closest('.mpane');
    const hl = pane && pane.querySelector('.t11-mega-hl');
    if (!pane || !hl) return;
    const pr = pane.getBoundingClientRect();
    const ir = mi.getBoundingClientRect();
    const left = Math.round(ir.left - pr.left - pane.clientLeft + pane.scrollLeft);
    const top = Math.round(ir.top - pr.top - pane.clientTop + pane.scrollTop);
    hl.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
    hl.style.width = Math.round(ir.width) + 'px';
    hl.style.height = Math.round(ir.height) + 'px';
    hl.style.opacity = '1';
  }

  function closeMega() {
    const mega = $('mega');
    if (mega) {
      hideMegaPills();
      mega.hidden = true;
      delete mega.dataset.mpActive;
    }
    document.querySelectorAll('#mbar button[data-mb], #t4Rail button[data-rail-mb]').forEach((b) =>
      b.setAttribute('aria-expanded', 'false')
    );
  }

  function positionMegaToAnchor(mega, anchorBtn) {
    if (!mega || !anchorBtn) return;
    if (window.innerWidth < 1200 || !anchorBtn.closest('#t4Rail')) {
      mega.style.removeProperty('--mega-top');
      mega.style.removeProperty('--mega-left');
      mega.style.removeProperty('--mega-notch-y');
      return;
    }
    const btnRect = anchorBtn.getBoundingClientRect();
    const anchorY = btnRect.top + btnRect.height / 2;
    const leftPx = Math.round(btnRect.right + 16);
    const megaH = mega.offsetHeight || 360;
    const idealTop = anchorY - 42;
    const minTop = 56;
    const maxTop = Math.max(minTop, window.innerHeight - megaH - 16);
    const topPx = Math.round(Math.max(minTop, Math.min(maxTop, idealTop)));
    const notchY = Math.round(Math.max(24, Math.min(megaH - 24, anchorY - topPx)));

    mega.style.setProperty('--mega-left', leftPx + 'px');
    mega.style.setProperty('--mega-top', topPx + 'px');
    mega.style.setProperty('--mega-notch-y', notchY + 'px');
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
    const box = $('t4RailViews');
    if (!box) return;
    const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw }) : '');
    if (!state.pinnedViews.length) {
      box.innerHTML =
        '<button type="button" class="t4-rail-btn is-add-pin" data-rail-add-pin data-rail-tip="즐겨찾기 추가 — 메뉴에서 ★ 클릭" aria-label="즐겨찾기 추가">' +
        ico('lucide:plus-circle', 1.9) +
        '</button>';
      return;
    }
    box.innerHTML = state.pinnedViews
      .map((k) => {
        const lbl = getViewLabel(k);
        return (
          '<button type="button" class="t4-rail-btn" data-rail-key="' + esc(k) +
          '" data-rail-tip="' + esc(lbl) +
          '" aria-label="' + esc(lbl) + '">' +
          ico(getViewIconName(k), 1.95) +
          '</button>'
        );
      })
      .join('');
  }

  function enhanceMegaPins() {
    const mega = $('mega');
    if (!mega || mega.dataset.pinsReady) return;
    mega.dataset.pinsReady = '1';

    const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw || 1.95 }) : '');
    const icoStar = ico('lucide:star', 2);

    // 0) Sliding hover/focus glass pill per .mpane
    mega.querySelectorAll('.mpane').forEach((pane) => {
      if (pane.querySelector('.t11-mega-hl')) return;
      const hl = document.createElement('div');
      hl.className = 't11-mega-hl';
      hl.setAttribute('aria-hidden', 'true');
      pane.insertBefore(hl, pane.firstChild);
    });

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
      const svg = window.STNIcon ? window.STNIcon.html(iconName, { strokeWidth: 2 }) : isDark ? '☀' : '☾';
      btn.innerHTML = svg;
      btn.setAttribute('title', tip);
      btn.setAttribute('aria-label', tip);
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      const railTheme = $('railThemeBtn');
      if (railTheme) {
        railTheme.innerHTML = svg;
        railTheme.setAttribute('data-rail-tip', tip);
        railTheme.setAttribute('aria-label', tip);
        railTheme.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
      const mbarTheme = $('mbarThemeBtn');
      if (mbarTheme) {
        mbarTheme.innerHTML = svg;
        mbarTheme.setAttribute('title', tip);
        mbarTheme.setAttribute('aria-label', tip);
        mbarTheme.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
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
    let rail = $('t4Rail');
    if (rail) return rail;
    const ico = (name, sw) => (window.STNIcon ? window.STNIcon.html(name, { strokeWidth: sw }) : '');
    const menus = [
      { key: 'deploy', short: 'DEP', label: 'DEPLOY · 연결/서비스 생성', svg: ico('lucide:box', 1.9) },
      { key: 'operate', short: 'OPS', label: 'OPERATE · 관제/운용 메뉴', svg: ico('lucide:sliders-horizontal', 1.9) },
      { key: 'admin', short: 'ADM', label: 'ADMINISTER · 시스템 관리', svg: ico('lucide:settings', 1.9) }
    ];

    rail = document.createElement('nav');
    rail.id = 't4Rail';
    rail.className = 't4-rail';
    rail.setAttribute('aria-label', '주 메뉴 및 즐겨찾기');
    rail.innerHTML =
      '<div class="t11-rail-hl" aria-hidden="true"></div>' +
      '<div class="t4-rail-group is-menus" role="group" aria-label="주 메뉴">' +
      menus
        .map(
          (m) =>
            '<button type="button" class="t4-rail-btn is-menu" data-rail-mb="' + m.key + '" data-rail-tip="' + esc(m.label) +
            '" aria-label="' + esc(m.label) + '" aria-expanded="false" aria-controls="mega">' +
            m.svg +
            '<span class="t4-rail-lbl">' + esc(m.short) + '</span>' +
            '</button>'
        )
        .join('') +
      '</div>' +
      '<span class="t4-rail-sep" aria-hidden="true"></span>' +
      '<div class="t4-rail-group is-views" id="t4RailViews" role="group" aria-label="즐겨찾기 빠른 화면"></div>' +
      '<span class="t4-rail-sep" aria-hidden="true"></span>' +
      '<div class="t4-rail-group is-bottom" role="group" aria-label="테마 및 계정">' +
      '<button type="button" class="t4-rail-btn is-theme" id="railThemeBtn" data-rail-theme data-rail-tip="다크 모드로 전환" aria-label="테마 전환">' +
      ico(document.documentElement.getAttribute('data-theme') === 'dark' ? 'lucide:sun' : 'lucide:moon', 1.95) +
      '</button>' +
      '<button type="button" class="t4-rail-btn is-user" data-rail-user data-rail-tip="admin · 계정 정보 / 로그아웃" aria-label="계정 정보">' +
      ico('lucide:user', 1.95) +
      '<span class="t4-rail-lbl">admin</span>' +
      '</button>' +
      '</div>';

    rail.addEventListener('click', (e) => {
      if (e.target.closest('[data-rail-theme]')) {
        e.stopPropagation();
        const tBtn = $('bThemeToggle');
        if (tBtn) tBtn.click();
        return;
      }
      if (e.target.closest('[data-rail-user]')) {
        e.stopPropagation();
        const uBtn = $('usrChip');
        if (uBtn) uBtn.click();
        return;
      }
      const mbBtn = e.target.closest('[data-rail-mb]');
      if (mbBtn) {
        e.stopPropagation();
        openMega(mbBtn.dataset.railMb, mbBtn);
        return;
      }
      if (e.target.closest('[data-rail-add-pin]')) {
        e.stopPropagation();
        const opsBtn = rail.querySelector('[data-rail-mb="operate"]');
        if (opsBtn) openMega('operate', opsBtn);
        return;
      }
      const btn = e.target.closest('[data-rail-key]');
      if (!btn) return;
      const k = btn.dataset.railKey;
      if (k === '__overview__') {
        setOverview(!state.overviewOpen);
      } else {
        openView(k);
      }
    });

    rail.addEventListener('mouseover', (e) => {
      const btn = e.target.closest('.t4-rail-btn');
      const hl = rail.querySelector('.t11-rail-hl');
      if (!btn || !hl) return;
      const rr = rail.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      const x = Math.round(br.left - rr.left - rail.clientLeft);
      const y = Math.round(br.top - rr.top - rail.clientTop);
      hl.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      hl.style.width = Math.round(br.width) + 'px';
      hl.style.height = Math.round(br.height) + 'px';
      hl.style.borderRadius = btn.classList.contains('is-menu') ? 'var(--stn-radius-12)' : 'var(--stn-radius-circle)';
      const hide = btn.classList.contains('is-active') || btn.getAttribute('aria-expanded') === 'true';
      hl.style.opacity = hide ? '0' : '1';
    });

    rail.addEventListener('mouseleave', () => {
      const hl = rail.querySelector('.t11-rail-hl');
      if (hl) hl.style.opacity = '0';
    });

    document.body.appendChild(rail);
    renderRailFavorites();
    return rail;
  }

  function getViewMenu(key) {
    if (!key) return null;
    const mega = $('mega');
    if (mega) {
      const safe = key.replace(/"/g, '\\"');
      const item =
        mega.querySelector('.mi[data-goto="' + safe + '"]') ||
        mega.querySelector('.mi[data-v="' + safe + '"]') ||
        mega.querySelector('.mi[id="' + safe + '"]');
      const pane = item && item.closest('.mpane[data-mp]');
      if (pane && pane.dataset.mp) return pane.dataset.mp;
    }
    return (VIEW_META[key] && VIEW_META[key].menu) || 'operate';
  }

  function syncLeftRail() {
    const rail = ensureLeftRail();
    const isEmpty = !state.openTabs.length || !state.currentView;
    const activeMenu = isEmpty ? null : getViewMenu(state.currentView);

    rail.querySelectorAll('[data-rail-mb]').forEach((b) => {
      b.classList.toggle('cur', !isEmpty && b.dataset.railMb === activeMenu);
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
      vtabs.innerHTML = '';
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
          ' 카드 닫기">' +
          (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 12, strokeWidth: 2.3 }) : '×') +
          '</span>' +
          '</button>'
        );
      })
      .join('');

    const prevPills = vtabs.querySelector('.deck-pills');
    const prevScroll = prevPills ? prevPills.scrollLeft : 0;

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
      '<button type="button" class="deck-step t10-deck-ov' + (state.overviewOpen ? ' is-active' : '') +
      '" data-deck-overview title="열린 카드 전체보기 (Win+Tab)" aria-label="열린 카드 전체보기" aria-pressed="' +
      (state.overviewOpen ? 'true' : 'false') + '">' +
      (window.STNIcon ? window.STNIcon.html('lucide:layout-grid', { size: 14, strokeWidth: 2 }) : '⊞') +
      '<span class="t10-ov-cnt">' + total + '</span>' +
      '</button>' +
      '</div></div>';

    const pillsEl = vtabs.querySelector('.deck-pills');
    if (pillsEl) {
      pillsEl.scrollLeft = prevScroll;
      const activeTab = pillsEl.querySelector('[role="tab"].vt[aria-selected="true"]');
      if (activeTab && pillsEl.scrollWidth > pillsEl.clientWidth + 2) {
        const pr = pillsEl.getBoundingClientRect();
        const tr = activeTab.getBoundingClientRect();
        const tabLeft = tr.left - pr.left + pillsEl.scrollLeft;
        const target = Math.max(
          0,
          Math.min(
            pillsEl.scrollWidth - pillsEl.clientWidth,
            tabLeft - (pillsEl.clientWidth - tr.width) / 2
          )
        );
        requestAnimationFrame(() => {
          pillsEl.scrollTo({ left: target, behavior: 'smooth' });
        });
      }
    }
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
          VIEW_META[key] = { title: customTitle, bc: 'PSS Live', menu: getViewMenu(key), badge: 'Live' };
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
        if (state.currentView && state.currentView !== key) {
          state.returnTo[key] = state.currentView;
        }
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
      if (state.currentView && state.currentView !== key) {
        state.returnTo[key] = state.currentView;
      }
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
      '<button type="button" class="deck-card-close" data-split-close="' + side + '" title="이 분할 패널 닫기" aria-label="분할 패널 닫기">' +
      (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 15, strokeWidth: 2.1 }) : '×') +
      '</button>' +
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
      '<button type="button" class="deck-card-close" title="분할 뷰 닫기" aria-label="분할 뷰 닫기">' +
      (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 15, strokeWidth: 2.1 }) : '×') +
      '</button>' +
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
      } catch (_) { }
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
    const activeMenu = isEmpty ? null : getViewMenu(state.currentView);
    const meta = isEmpty
      ? { title: '시작', bc: '열린 화면 없음', menu: null }
      : VIEW_META[state.currentView] || { title: state.currentView, bc: 'Operate', menu: activeMenu };
    if ($('bc')) $('bc').textContent = meta.bc;
    if ($('pt')) $('pt').textContent = meta.title;

    document.querySelectorAll('#mbar button[data-mb]').forEach((b) => {
      b.classList.toggle('cur', !isEmpty && b.dataset.mb === activeMenu);
    });

    document.querySelectorAll('#mega .mi[data-goto]').forEach((item) => {
      if (!isEmpty && item.dataset.goto === state.currentView) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    renderTabs();
    updateDockCounter();

    const oldView = $('view');
    if (!oldView) return;
    const fresh = oldView.cloneNode(false);
    oldView.replaceWith(fresh);

    if (isEmpty) {
      state.split = null;
      renderEmptyWorkspace(fresh);
      return;
    }

    if (state.split && state.split.left && state.openTabs.includes(state.split.left)) {
      if (state.split.right && !state.openTabs.includes(state.split.right)) {
        state.split.right = null;
      }
      renderSplitStage(fresh);
      if (state.overviewOpen) renderOverview();
      return;
    } else if (state.split) {
      state.split = null;
    }

    const stage = document.createElement('div');
    stage.className = 'deck-stage';

    // Active front workspace card (Full-width Spatial OS without side peeking rails)
    const card = document.createElement('article');
    card.className = 'deck-card is-active';
    card.dataset.cardKey = state.currentView;

    const head = document.createElement('div');
    head.className = 'deck-card-head';
    head.innerHTML =
      '<div class="deck-card-meta">' +
      '<span class="deck-card-dot"></span>' +
      '<strong class="deck-card-title">' +
      esc(meta.title) +
      '</strong>' +
      '<span class="deck-card-bc">' +
      esc(meta.bc) +
      '</span>' +
      '</div>' +
      '<div class="deck-card-actions">' +
      '<span class="deck-swipe-hint">← 헤더 드래그 또는 화살표로 카드 넘기기 →</span>' +
      '<button type="button" class="deck-card-ov" title="카드 전체보기">⊞</button>' +
      '<button type="button" class="deck-card-close" title="이 카드 닫기" aria-label="카드 닫기">' +
      (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 15, strokeWidth: 2.1 }) : '×') +
      '</button>' +
      '</div>';

    head.querySelector('.deck-card-ov').addEventListener('click', () => setOverview(true));
    head.querySelector('.deck-card-close').addEventListener('click', () => closeTab(state.currentView));

    const body = document.createElement('div');
    body.className = 'deck-card-body';
    body.innerHTML = renderViewContent(state.currentView);

    if (state.currentView === 'dash') {
      window.PSSDashboard.bindDashEvents(body);
    } else if (state.currentView === 'scon') {
      window.PSSServices.bindServicesEvents(body);
    }

    card.appendChild(head);
    card.appendChild(body);
    stage.appendChild(card);

    bindDeckSwipe(stage);
    fresh.appendChild(stage);

    if (state.overviewOpen) renderOverview();
  }

  /* ------------------------------------------------------------------------
     Card Overview Overlay (Fixed Win+Tab Grid with True-Ratio Scaled Previews)
     ------------------------------------------------------------------------ */
  function sanitizePreviewHtml(html, prefix) {
    if (!html) return '';
    const ids = new Set();
    let out = String(html).replace(/\bid="([^"]+)"/g, (_, id) => {
      ids.add(id);
      return 'id="' + prefix + '-' + id + '"';
    });
    ids.forEach((id) => {
      const safe = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out
        .replace(new RegExp('url\\(#' + safe + '\\)', 'g'), 'url(#' + prefix + '-' + id + ')')
        .replace(new RegExp('(aria-controls|aria-labelledby|for)="' + safe + '"', 'g'), '$1="' + prefix + '-' + id + '"');
    });
    return out.replace(/\btabindex="0"/g, 'tabindex="-1"');
  }

  function getOverviewStageMetrics() {
    const viewEl = $('view');
    const rect = viewEl && viewEl.getBoundingClientRect ? viewEl.getBoundingClientRect() : null;
    const winW = window.innerWidth || 1440;
    const winH = window.innerHeight || 860;
    const stageW = Math.max(1320, Math.round((rect && rect.width > 600 ? rect.width : winW - 96)));
    const stageH = Math.max(720, Math.round((rect && rect.height > 400 ? rect.height : winH - 96)));
    return { stageW, stageH };
  }

  function getOverviewBadge(key, meta) {
    if (key === 'dash') {
      if (window.PSSDashboard && window.PSSDashboard.getActiveAlarmTotal) {
        return '장애 ' + window.PSSDashboard.getActiveAlarmTotal() + '건';
      }
      const g = window.PSS_PROJECTS && window.PSS_PROJECTS.getGlobalAggregate ? window.PSS_PROJECTS.getGlobalAggregate() : null;
      const tot = g && g.dashboard && g.dashboard.recentAlarms ? g.dashboard.recentAlarms.length : 0;
      return '장애 ' + tot + '건';
    }
    return (meta && meta.badge) || '';
  }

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
      '<button type="button" class="btn ov-close" id="ovClose">닫기 (ESC)</button>' +
      '</div>' +
      '<div class="ov-canvas" id="ovCanvas"></div>';

    ov.addEventListener('click', (e) => {
      if (e.target === ov || e.target.id === 'ovCanvas') {
        setOverview(false);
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

  function syncOverviewThumbScales() {
    const ov = $('cardOverview');
    if (!ov || ov.hidden) return;
    const { stageW } = getOverviewStageMetrics();
    ov.querySelectorAll('.ov-card-thumb').forEach((thumb) => {
      const inner = thumb.querySelector('.ov-thumb-scale');
      if (!inner) return;
      // Use untransformed clientWidth/clientHeight so stnOvPop/hover scale animations never shrink the computed ratio
      const tw = thumb.clientWidth;
      const th = thumb.clientHeight;
      if (!tw || !th) return;
      const w = stageW;
      const scale = tw / w;
      const h = Math.max(560, Math.round(th / scale));
      inner.style.width = w + 'px';
      inner.style.height = h + 'px';
      inner.style.transform = 'scale(' + scale.toFixed(4) + ')';
    });
  }

  function renderOverview() {
    const ov = ensureOverviewEl();
    const canvas = $('ovCanvas');
    const countEl = $('ovCount');
    if (!canvas) return;

    // Always fixed to Win+Tab grid mode regardless of any prior setting
    state.overviewMode = 'grid';
    ov.dataset.layout = 'grid';
    if (countEl) {
      countEl.textContent = state.openTabs.length + '개 카드 열림 · 클릭하면 해당 카드로 전환';
    }

    const { stageW, stageH } = getOverviewStageMetrics();

    canvas.innerHTML = state.openTabs
      .map((k, idx) => {
        const meta = VIEW_META[k] || { title: k, bc: 'Operate' };
        const isActive = k === state.currentView;
        const badgeText = getOverviewBadge(k, meta);
        const rawHtml =
          k === 'dash' && window.PSSDashboard && window.PSSDashboard.viewDash
            ? window.PSSDashboard.viewDash(window.PSS_MOCK && window.PSS_MOCK.dashboard && window.PSS_MOCK.dashboard.updatedAt, {
              preview: true,
              stageW,
              stageH
            })
            : renderViewContent(k);
        const safeHtml = sanitizePreviewHtml(rawHtml, 'ov-' + k + '-' + idx);

        return (
          '<div class="ov-card' +
          (isActive ? ' is-current' : '') +
          '" role="button" tabindex="0" data-ovkey="' +
          esc(k) +
          '" style="--ov-delay:' +
          idx * 35 +
          'ms">' +
          '<div class="ov-card-head">' +
          '<span class="ov-card-idx">' +
          (idx + 1) +
          '</span>' +
          '<span class="ov-card-name">' +
          esc(meta.title) +
          '</span>' +
          (badgeText ? '<span class="ov-card-badge">' + esc(badgeText) + '</span>' : '') +
          '<button type="button" class="ov-card-x" data-ovclose="' +
          esc(k) +
          '" title="카드 닫기" aria-label="' +
          esc(meta.title) +
          ' 닫기">' +
          (window.STNIcon ? window.STNIcon.html('lucide:x', { size: 14, strokeWidth: 2.1 }) : '×') +
          '</button>' +
          '</div>' +
          '<div class="ov-card-thumb" aria-hidden="true" inert><div class="ov-thumb-scale' +
          (k === 'dash' ? ' is-dash-preview' : '') +
          '" data-ov-dash="' +
          (k === 'dash' ? '1' : '0') +
          '" style="width:' +
          stageW +
          'px;height:' +
          stageH +
          'px">' +
          safeHtml +
          '</div></div>' +
          '</div>'
        );
      })
      .join('');

    requestAnimationFrame(() => syncOverviewThumbScales());
  }

  if (!window.__t11OvResizeBound) {
    window.__t11OvResizeBound = true;
    window.addEventListener('resize', () => {
      if (state.overviewOpen) syncOverviewThumbScales();
    });
    // One-shot spring icon pop on hover for Left Rail, Mobile Dock, and Project Tiles (submenu icons stay fixed)
    document.addEventListener('pointerover', (e) => {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const host =
        e.target && e.target.closest
          ? e.target.closest('#t4Rail .t4-rail-btn, #mbar .dock-ico-btn, .t11-proj-tile')
          : null;
      if (!host) return;
      if (e.relatedTarget && host.contains(e.relatedTarget)) return;
      const ico = host.querySelector('.t11-pt-ico, svg');
      if (!ico) return;
      ico.classList.remove('t11-pop');
      void ico.offsetWidth;
      ico.classList.add('t11-pop');
      ico.addEventListener('animationend', () => ico.classList.remove('t11-pop'), { once: true });
    });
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
    document.querySelectorAll('[data-deck-overview]').forEach((b) => {
      b.classList.toggle('is-active', state.overviewOpen);
      b.setAttribute('aria-pressed', state.overviewOpen ? 'true' : 'false');
    });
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
      VIEW_META[key] = { title: key.toUpperCase(), bc: 'PSS Live', menu: getViewMenu(key), badge: 'Live' };
    }
    if (!state.openTabs.includes(key)) state.openTabs.push(key);
    // Keep Split View intact when clicking one of the active split tabs; exit split when jumping to another tab
    if (state.split && state.split.left !== key && state.split.right !== key) {
      state.split = null;
    }
    if (state.currentView && state.currentView !== key) {
      state.returnTo[key] = state.currentView;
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
    const returnTarget = state.returnTo[key];
    delete state.returnTo[key];
    if (state.currentView === key) {
      state.currentView =
        returnTarget && state.openTabs.includes(returnTarget)
          ? returnTarget
          : state.openTabs[Math.max(0, idx - 1)];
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
        if (e.target.closest('#mbarThemeBtn')) {
          e.stopPropagation();
          const tBtn = $('bThemeToggle');
          if (tBtn) tBtn.click();
          return;
        }
        if (e.target.closest('#mbarUserBtn')) {
          e.stopPropagation();
          const uBtn = $('usrChip');
          if (uBtn) uBtn.click();
          return;
        }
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
      mega.addEventListener('mouseover', (e) => {
        const mi = e.target.closest('.mi');
        if (mi) moveMegaPill(mi);
      });
      mega.addEventListener('focusin', (e) => {
        const mi = e.target.closest('.mi');
        if (mi) moveMegaPill(mi);
      });
      mega.addEventListener('mouseleave', hideMegaPills);
      mega.addEventListener('focusout', (e) => {
        if (!e.relatedTarget || !mega.contains(e.relatedTarget)) hideMegaPills();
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
    (function initGlobalSearch() {
      const wrap = $('t10SearchWrap');
      const inp = $('t10TopSearch');
      const pop = $('t10SearchPop');
      if (!wrap || !inp || !pop) return;

      const NODE_CATALOG = [
        { id: 'TEST-A', ip: '192.168.2.101', model: 'PSS-32 · Terminal 400GbE', cards: 'OPSB5 S6AD600E IR9', alm: 'CR 6 · MJ 2' },
        { id: 'TEST-B', ip: '192.168.2.102', model: 'PSS-32 · Terminal 400GbE', cards: 'OPSB5 S6AD600E IR9', alm: 'CR 6 · MJ 2' },
        { id: 'ILA-A', ip: '192.168.2.103', model: 'PSS-16 · Working Amp', cards: 'AHPHG 1/3 1/2', alm: 'MJ 1' },
        { id: 'ILA-B', ip: '192.168.2.104', model: 'PSS-16 · Protection Amp', cards: 'AHPHG 1/3 1/2', alm: '광파워 주의' },
        { id: 'ILA-C', ip: '192.168.2.105', model: 'PSS-16 · Protection Amp', cards: 'AHPHG 1/3 1/2', alm: '광파워 주의' }
      ];

      function collectIndex() {
        const items = [];
        const mock = window.PSS_MOCK || {};
        const ico = (name) => (window.STNIcon ? window.STNIcon.html(name, { size: 14, strokeWidth: 1.95 }) : '');

        // 1. Nodes & Hardware
        NODE_CATALOG.forEach((nd) => {
          items.push({
            cat: '노드 · 장비',
            title: nd.id,
            sub: nd.ip + ' · ' + nd.model,
            tag: nd.alm,
            tagCls: nd.alm.startsWith('CR') ? 'is-crit' : 'is-maj',
            icon: ico('lucide:server'),
            hay: (nd.id + ' ' + nd.ip + ' ' + nd.model + ' ' + nd.cards).toLowerCase(),
            quick: nd.id === 'TEST-A' || nd.id === 'ILA-A',
            run: () => {
              openView('dash');
              if (window.PSSDashboard && window.PSSDashboard.focusNode) {
                window.PSSDashboard.focusNode(nd.id);
              }
              toast('토폴로지에서 ' + nd.id + ' 노드를 포커스했습니다.');
            }
          });
        });

        // 2. Services & Routing Display
        items.push({
          cat: '서비스 · 광경로',
          title: 'Routing Display (End-to-End)',
          sub: 'Working / Protection 광경로 · Span Loss · 주파수',
          tag: '광경로 ↗',
          tagCls: 'is-cyan',
          icon: ico('lucide:route'),
          hay: 'routing display 광경로 working protection span loss 9550 ghz osnr'.toLowerCase(),
          quick: true,
          run: () => {
            const firstSvc = mock.services && mock.services.rows && mock.services.rows[0];
            if (firstSvc && window.PSSRoutingDisplay && window.PSSRoutingDisplay.showRoute) {
              window.PSSRoutingDisplay.showRoute(firstSvc);
            } else {
              openView('scon');
            }
          }
        });
        const svcRows = (mock.services && mock.services.rows) || [];
        svcRows.forEach((s) => {
          const title = s.name || s.id || '400GbE Client Service';
          const sub = (s.a || 'TEST-A') + ' ↔ ' + (s.z || 'TEST-B') + ' · ' + (s.rate || '400GbE');
          items.push({
            cat: '서비스 · 광경로',
            title,
            sub,
            tag: 'Service',
            tagCls: 'is-cyan',
            icon: ico('lucide:box'),
            hay: (title + ' ' + sub + ' service client').toLowerCase(),
            quick: false,
            run: () => openView('scon')
          });
        });

        // 3. Live Alarms
        const alarms = (mock.dashboard && mock.dashboard.recentAlarms) || [];
        alarms.forEach((a) => {
          const sevCls =
            a.sev === 'Critical' ? 'is-crit' : a.sev === 'Major' ? 'is-maj' : a.sev === 'Minor' ? 'is-min' : 'is-wrn';
          items.push({
            cat: '실시간 알람',
            title: a.node + ' · ' + a.port,
            sub: a.desc + ' (' + a.cond + ')',
            tag: a.sev,
            tagCls: sevCls,
            icon: ico('lucide:alert-triangle'),
            hay: (a.sev + ' ' + a.node + ' ' + a.port + ' ' + a.cond + ' ' + a.desc).toLowerCase(),
            quick: false,
            run: () => {
              openView('fm');
              toast(a.node + ' ' + a.port + ' (' + a.sev + ') 알람으로 이동했습니다.');
            }
          });
        });

        // 4. All Menus from #mega
        document.querySelectorAll('#mega .mi[data-goto]').forEach((btn) => {
          const k = btn.dataset.goto;
          if (!k) return;
          const title = getViewLabel(k);
          const sm = btn.querySelector('small');
          const sub = sm ? sm.textContent.trim() : '';
          items.push({
            cat: '메뉴 빠른 이동',
            title,
            sub,
            tag: '메뉴',
            tagCls: 'is-menu',
            icon: ico(getViewIconName(k)),
            hay: (title + ' ' + sub + ' ' + k).toLowerCase(),
            quick: k === 'fm' || k === 'trend' || k === 'report',
            run: () => openView(k)
          });
        });

        return items;
      }

      let flatMatches = [];
      let activeIdx = 0;

      function closePop() {
        pop.hidden = true;
        inp.setAttribute('aria-expanded', 'false');
      }

      function renderPop() {
        const q = inp.value.trim().toLowerCase();
        const all = collectIndex();
        const matched = q ? all.filter((it) => it.hay.includes(q)) : all.filter((it) => it.quick);

        const grouped = new Map();
        const maxPerCat = q ? 4 : 6;
        matched.forEach((it) => {
          const key = q ? it.cat : '빠른 이동 · 추천 검색';
          if (!grouped.has(key)) grouped.set(key, []);
          if (grouped.get(key).length < maxPerCat) grouped.get(key).push(it);
        });

        flatMatches = [];
        let html = '';
        if (!grouped.size) {
          html = '<div class="t10-sp-empty">"' + esc(inp.value.trim()) + '"에 해당하는 노드·서비스·알람·메뉴가 없습니다.</div>';
        } else {
          grouped.forEach((list, catLabel) => {
            html += '<div class="t10-sp-group"><div class="t10-sp-cat">' + esc(catLabel) + '</div>';
            list.forEach((it) => {
              const idx = flatMatches.length;
              flatMatches.push(it);
              html +=
                '<button type="button" class="t10-sp-item' + (idx === activeIdx ? ' is-hi' : '') +
                '" role="option" data-sp-idx="' + idx + '">' +
                '<span class="t10-sp-ico ' + it.tagCls + '">' + it.icon + '</span>' +
                '<span class="t10-sp-copy"><b>' + esc(it.title) + '</b>' +
                (it.sub ? '<em>' + esc(it.sub) + '</em>' : '') +
                '</span>' +
                '<span class="t10-sp-tag ' + it.tagCls + '">' + esc(it.tag) + '</span>' +
                '</button>';
            });
            html += '</div>';
          });
        }
        html += '<div class="t10-sp-foot"><span>↑↓ 이동</span><span>Enter 열기</span><span>Esc 닫기</span></div>';
        pop.innerHTML = html;
        if (activeIdx >= flatMatches.length) activeIdx = 0;
        pop.hidden = false;
        inp.setAttribute('aria-expanded', 'true');
      }

      function syncHi() {
        pop.querySelectorAll('.t10-sp-item').forEach((el) => {
          const isHi = Number(el.dataset.spIdx) === activeIdx;
          el.classList.toggle('is-hi', isHi);
          if (isHi) el.scrollIntoView({ block: 'nearest' });
        });
      }

      function runAt(idx) {
        const it = flatMatches[idx];
        if (!it) return;
        closePop();
        inp.value = '';
        inp.blur();
        it.run();
      }

      inp.addEventListener('focus', () => {
        activeIdx = 0;
        renderPop();
      });
      inp.addEventListener('input', () => {
        activeIdx = 0;
        renderPop();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closePop();
          inp.blur();
          return;
        }
        if (pop.hidden) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (flatMatches.length) {
            activeIdx = (activeIdx + 1) % flatMatches.length;
            syncHi();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (flatMatches.length) {
            activeIdx = (activeIdx - 1 + flatMatches.length) % flatMatches.length;
            syncHi();
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runAt(activeIdx);
        }
      });

      pop.addEventListener('mousedown', (e) => {
        const item = e.target.closest('[data-sp-idx]');
        if (!item) return;
        e.preventDefault();
        runAt(Number(item.dataset.spIdx));
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('#t10SearchWrap')) closePop();
      });

      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          inp.focus();
          inp.select();
          activeIdx = 0;
          renderPop();
        }
      });
    })();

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
        if (e.target.closest('[data-deck-overview]')) {
          setOverview(!state.overviewOpen);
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

      vtabs.addEventListener('wheel', (e) => {
        const pillsEl = e.target.closest('.deck-pills');
        if (!pillsEl || pillsEl.scrollWidth <= pillsEl.clientWidth + 2) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          pillsEl.scrollLeft += e.deltaY;
        }
      }, { passive: false });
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
})();
