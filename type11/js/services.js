/**
 * PSS Live — Services View & Context Menu Renderer
 * Preserves the exact original DOM structure (`.cn`, `.ndsv`, `.ndtabs`,
 * `.cntb`, `table.cnt`, `.cnmenu`, `.cnsub`) and right-click -> Routing Display flow.
 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const state = {
    viewMode: 'oper', // oper | alarm | impl
    tab: 'ALL',
    selectedId: '9imp4v7',
    filterOpen: false,
    filters: {},
    sortKey: 'name',
    sortDir: 1
  };

  const TAB_SETS = {
    oper: ['ALL', 'NOT APPLICABLE', 'UP', 'DOWN', 'DEGRADED'],
    alarm: ['ALL', 'CRITICAL', 'MAJOR', 'MINOR', 'WARNING', 'CLEAR'],
    impl: ['ALL', 'Commissioned', 'Partially Commissioned', 'Planned']
  };

  function rowMatchesTab(r) {
    if (state.tab === 'ALL') return true;
    if (state.viewMode === 'oper') return r.oper === state.tab;
    if (state.viewMode === 'alarm') return r.alarm === state.tab;
    if (state.viewMode === 'impl') return r.impl === state.tab;
    return true;
  }

  function countForTab(rows, tab) {
    if (tab === 'ALL') return rows.length;
    if (state.viewMode === 'oper') return rows.filter((r) => r.oper === tab).length;
    if (state.viewMode === 'alarm') return rows.filter((r) => r.alarm === tab).length;
    if (state.viewMode === 'impl') return rows.filter((r) => r.impl === tab).length;
    return 0;
  }

  function cnMenuClose() {
    const m = document.getElementById('cnmenu');
    if (m) m.remove();
  }

  function cnMenu(x, y, items) {
    cnMenuClose();
    const m = document.createElement('div');
    m.id = 'cnmenu';
    m.className = 'cnmenu';

    const html = (L) =>
      L.map((it, i) =>
        it === '-'
          ? '<div class="sep"></div>'
          : '<div class="cnmi' +
            (it.dis ? ' dis' : '') +
            (it.danger ? ' danger' : '') +
            '" data-i="' +
            i +
            '">' +
            esc(it.label) +
            (it.sub
              ? '<span class="arr">›</span><div class="cnsub">' +
                it.sub
                  .map(
                    (s, j) =>
                      '<div class="cnmi' +
                      (s.dis ? ' dis' : '') +
                      (s.danger ? ' danger' : '') +
                      '" data-i="' +
                      i +
                      '" data-j="' +
                      j +
                      '">' +
                      esc(s.label) +
                      '</div>'
                  )
                  .join('') +
                '</div>'
              : '') +
            '</div>'
      ).join('');

    m.innerHTML = html(items);
    document.body.appendChild(m);

    const r = m.getBoundingClientRect();
    m.style.left = Math.max(4, Math.min(x, window.innerWidth - r.width - 8)) + 'px';
    m.style.top = Math.max(4, Math.min(y, window.innerHeight - r.height - 8)) + 'px';
    if (x + r.width + 230 > window.innerWidth) m.classList.add('left');

    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (!b || b.classList.contains('dis')) return;
      const it = items[+b.dataset.i];
      const s = b.dataset.j != null ? it.sub[+b.dataset.j] : it;
      if (!s || !s.fn) return;
      e.stopPropagation();
      cnMenuClose();
      s.fn();
    });
  }

  function cnItems(v) {
    const stub = (label) => () => window.PSSApp.toast(label + ' — UI 테스트 환경 데모 항목');
    return [
      {
        label: 'Display on Map',
        sub: [{ label: '경로 표시 (Map)', fn: stub('경로 표시 (Map)') }]
      },
      {
        label: 'Routing Display…',
        fn: () => window.PSSRoutingDisplay.showRoute(v)
      },
      {
        label: 'Optical Power',
        sub: [{ label: 'Power Monitoring View (' + v.via + ')', fn: stub('Power Monitoring View') }]
      },
      '-',
      { label: '개통 점검', fn: stub('개통 점검') },
      { label: 'CLI 명령어', fn: stub('CLI 명령어') },
      '-',
      {
        label: 'Manage Protection Group',
        sub: [
          { label: '보호 구성 보기 (개통 점검)', fn: stub('보호 구성 보기') },
          { label: '보호 방식·경로 바꾸기', fn: stub('보호 방식·경로 바꾸기') }
        ]
      },
      {
        label: 'Modify Connection',
        sub: [
          { label: 'Client 서비스 편집', fn: stub('Client 서비스 편집') },
          { label: '이름 바꾸기', fn: stub('이름 바꾸기') }
        ]
      },
      { label: 'Clone Connection', fn: stub('Clone Connection') },
      {
        label: 'Alarms',
        sub: [{ label: '이 연결의 경보 보기', fn: stub('이 연결의 경보 보기') }]
      },
      '-',
      { label: 'Delete Connection', danger: true, fn: stub('Delete Connection') },
      { label: 'Delete from PSS Live', danger: true, fn: stub('Delete from PSS Live') },
      {
        label: 'Deployment Control',
        sub: [
          { label: '적용 (장비 반영)', fn: stub('적용 (장비 반영)') },
          { label: '새로고침 (역순 취소 후 다시 적용)', fn: stub('새로고침') },
          { label: 'TL1으로 실행', fn: stub('TL1으로 실행') },
          { label: '삭제 명령어 확인', fn: stub('삭제 명령어 확인') }
        ]
      }
    ];
  }

  function viewServices() {
    const data = window.PSS_MOCK.services;
    const allRows = data.rows;
    const tabs = TAB_SETS[state.viewMode] || TAB_SETS.oper;
    if (!tabs.includes(state.tab)) state.tab = 'ALL';

    const filtered = allRows
      .filter(rowMatchesTab)
      .filter((r) =>
        Object.entries(state.filters).every(([k, val]) => {
          if (!val) return true;
          return String(r[k] || '')
            .toLowerCase()
            .includes(val.toLowerCase());
        })
      )
      .sort((a, b) => String(a[state.sortKey] || '').localeCompare(String(b[state.sortKey] || '')) * state.sortDir);

    const arrow = (k) => (state.sortKey === k ? (state.sortDir > 0 ? '▲' : '▼') : '⇅');

    const cols = [
      { key: 'impl', label: 'Connection State', minW: 170 },
      { key: 'rate', label: 'Rate', minW: 110 },
      { key: 'name', label: 'Name', minW: 260 },
      { key: 'prot', label: 'Protection', minW: 120 },
      { key: 'via', label: 'Infrastructure', minW: 200 },
      { key: 'fn', label: 'From Node #1', minW: 130 },
      { key: 'fp', label: 'From Port #1', minW: 150 },
      { key: 'tn', label: 'To Node #1', minW: 130 },
      { key: 'tp', label: 'To Port #1', minW: 150 }
    ];

    const filterRowHtml = state.filterOpen
      ? '<tr class="cnfr"><th></th><th></th>' +
        cols
          .map(
            (c) =>
              '<th><input type="text" data-cnf="' +
              c.key +
              '" value="' +
              esc(state.filters[c.key] || '') +
              '" placeholder="검색…"></th>'
          )
          .join('') +
        '<th></th></tr>'
      : '';

    return (
      '<div class="cn" data-cnmode="client">' +
      '<div class="ndsv"><b>Select View</b><div class="ndrad">' +
      '<label><input type="radio" name="cnv" data-cnv="oper"' +
      (state.viewMode === 'oper' ? ' checked' : '') +
      '> OPERATIONAL STATE</label>' +
      '<label><input type="radio" name="cnv" data-cnv="alarm"' +
      (state.viewMode === 'alarm' ? ' checked' : '') +
      '> ALARM STATUS</label>' +
      '<label><input type="radio" name="cnv" data-cnv="impl"' +
      (state.viewMode === 'impl' ? ' checked' : '') +
      '> IMPLEMENTATION STATUS</label>' +
      '</div></div>' +
      '<div class="ndtabs" role="tablist">' +
      tabs
        .map(
          (t) =>
            '<button type="button" role="tab" data-cntab="' +
            esc(t) +
            '" aria-selected="' +
            (state.tab === t ? 'true' : 'false') +
            '">' +
            esc(t) +
            ' <small>' +
            countForTab(allRows, t) +
            '</small></button>'
        )
        .join('') +
      '</div>' +
      '<div class="cntb">' +
      '<button type="button" class="cnbtn' +
      (state.filterOpen ? ' on' : '') +
      '" data-cnact="filter" title="필터 (열마다 검색)">⏷</button>' +
      '<button type="button" class="cnbtn" data-cnact="refresh" title="새로고침">⟳</button>' +
      '<button type="button" class="cnbtn" data-cnact="csv" title="CSV 내보내기">⇩</button>' +
      '<button type="button" class="cnbtn" data-cnact="new" title="새로 만들기">＋</button>' +
      '<span style="flex:1"></span>' +
      '<span class="note" style="margin:0">Services — 행을 선택하고 우클릭(또는 ⋮)</span>' +
      '<button type="button" class="t11-fetch-btn">' +
      '<span class="t11-fetch-ico" aria-hidden="true">' +
      (window.STNIcon ? window.STNIcon.html('lucide:file-input', { size: 13, strokeWidth: 2 }) : '') +
      '</span><span>자료 가져오기</span></button>' +
      '</div>' +
      '<div class="cntw"><table class="cnt"><thead><tr>' +
      '<th style="width:34px"><input type="checkbox" data-cnall></th>' +
      '<th style="min-width:44px"></th>' +
      cols
        .map(
          (c) =>
            '<th style="min-width:' +
            c.minW +
            'px" data-cnsort="' +
            c.key +
            '">' +
            esc(c.label) +
            ' <span class="cnsa">' +
            arrow(c.key) +
            '</span></th>'
        )
        .join('') +
      '<th style="width:36px"></th>' +
      '</tr>' +
      filterRowHtml +
      '</thead><tbody>' +
      (filtered.length
        ? filtered
            .map((r) => {
              const isSel = state.selectedId === r.id;
              return (
                '<tr data-cnrow="' +
                esc(r.id) +
                '"' +
                (isSel ? ' class="on"' : '') +
                '>' +
                '<td><input type="checkbox" data-cnck="' +
                esc(r.id) +
                '"></td>' +
                '<td style="text-align:center"><span class="cnico down" data-tip="' +
                esc(r.tip) +
                '">↓</span></td>' +
                '<td title="' +
                esc(r.impl) +
                '">' +
                esc(r.impl) +
                '</td>' +
                '<td title="' +
                esc(r.rate) +
                '">' +
                esc(r.rate) +
                '</td>' +
                '<td style="font-weight:600" title="' +
                esc(r.name) +
                '">' +
                esc(r.name) +
                '</td>' +
                '<td title="' +
                esc(r.prot) +
                '">' +
                esc(r.prot) +
                '</td>' +
                '<td title="' +
                esc(r.via) +
                '">' +
                esc(r.via) +
                '</td>' +
                '<td title="' +
                esc(r.fn) +
                '">' +
                esc(r.fn) +
                '</td>' +
                '<td class="m" title="' +
                esc(r.fpTitle) +
                '">' +
                esc(r.fp) +
                '</td>' +
                '<td title="' +
                esc(r.tn) +
                '">' +
                esc(r.tn) +
                '</td>' +
                '<td class="m" title="' +
                esc(r.tpTitle) +
                '">' +
                esc(r.tp) +
                '</td>' +
                '<td><button type="button" class="cnkb" data-cnkb="' +
                esc(r.id) +
                '" title="메뉴">⋮</button></td>' +
                '</tr>'
              );
            })
            .join('')
        : '<tr><td colspan="12" style="text-align:center;color:var(--muted);padding:24px">표시할 서비스가 없습니다.</td></tr>') +
      '</tbody></table></div>' +
      '<div class="cnft"><span>Last Update: ' +
      esc(data.lastUpdate) +
      '</span><span>Total: ' +
      filtered.length +
      '</span></div>' +
      '</div>'
    );
  }

  function findRow(id) {
    return window.PSS_MOCK.services.rows.find((r) => r.id === id);
  }

  function bindServicesEvents(container) {
    const rerender = () => {
      container.innerHTML = viewServices();
    };

    container.addEventListener('change', (e) => {
      const rad = e.target.closest('input[data-cnv]');
      if (rad) {
        state.viewMode = rad.dataset.cnv;
        state.tab = 'ALL';
        rerender();
        return;
      }
      const allCk = e.target.closest('input[data-cnall]');
      if (allCk) {
        container.querySelectorAll('input[data-cnck]').forEach((ck) => {
          ck.checked = allCk.checked;
        });
      }
    });

    container.addEventListener('input', (e) => {
      const inp = e.target.closest('input[data-cnf]');
      if (inp) {
        state.filters[inp.dataset.cnf] = inp.value;
        const pos = inp.selectionStart;
        const key = inp.dataset.cnf;
        rerender();
        const next = container.querySelector('input[data-cnf="' + key + '"]');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      }
    });

    container.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-cntab]');
      if (tabBtn) {
        state.tab = tabBtn.dataset.cntab;
        rerender();
        return;
      }

      const sortTh = e.target.closest('[data-cnsort]');
      if (sortTh) {
        const k = sortTh.dataset.cnsort;
        if (state.sortKey === k) state.sortDir *= -1;
        else {
          state.sortKey = k;
          state.sortDir = 1;
        }
        rerender();
        return;
      }

      const actBtn = e.target.closest('[data-cnact]');
      if (actBtn) {
        const a = actBtn.dataset.cnact;
        if (a === 'filter') {
          state.filterOpen = !state.filterOpen;
          rerender();
        } else if (a === 'refresh') {
          window.PSS_MOCK.services.lastUpdate = new Date().toLocaleString('ko-KR');
          rerender();
          window.PSSApp.toast('Services 목록 갱신 완료');
        } else {
          window.PSSApp.toast('UI 테스트 환경 데모 버튼 (' + a + ')');
        }
        return;
      }

      const kb = e.target.closest('[data-cnkb]');
      if (kb) {
        e.stopPropagation();
        const row = findRow(kb.dataset.cnkb);
        if (!row) return;
        state.selectedId = row.id;
        const r = kb.getBoundingClientRect();
        cnMenu(r.left, r.bottom + 2, cnItems(row));
        return;
      }

      const tr = e.target.closest('tr[data-cnrow]');
      if (tr) {
        state.selectedId = tr.dataset.cnrow;
        container.querySelectorAll('tr[data-cnrow]').forEach((el) => {
          el.classList.toggle('on', el.dataset.cnrow === state.selectedId);
        });
      }
    });

    container.addEventListener('contextmenu', (e) => {
      const tr = e.target.closest('tr[data-cnrow]');
      if (!tr) return;
      e.preventDefault();
      const row = findRow(tr.dataset.cnrow);
      if (!row) return;
      state.selectedId = row.id;
      container.querySelectorAll('tr[data-cnrow]').forEach((el) => {
        el.classList.toggle('on', el.dataset.cnrow === state.selectedId);
      });
      cnMenu(e.clientX, e.clientY, cnItems(row));
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#cnmenu')) cnMenuClose();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cnMenuClose();
  });

  window.PSSServices = {
    viewServices,
    bindServicesEvents,
    cnMenu,
    cnMenuClose
  };
})();
