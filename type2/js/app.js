/**
 * PSS Live — Shell Controller (Header Mega-Menu, Tabs, Modal, Tooltip, Toast)
 * Coordinates Dashboard, Services, and Routing Display inside the original shell DOM.
 */
(function () {
  function $(id) {
    return document.getElementById(id);
  }

  const VIEW_META = {
    dash: { title: 'Dashboard', bc: 'Operate | Network Status', menu: 'operate' },
    scon: { title: 'Services', bc: 'Operate | Connections', menu: 'operate' }
  };

  const state = {
    openTabs: ['dash'],
    currentView: 'dash'
  };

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

  function closeMega() {
    const mega = $('mega');
    if (mega) mega.hidden = true;
    document.querySelectorAll('#mbar button').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  function openMega(key, anchorBtn) {
    const mega = $('mega');
    if (!mega) return;
    const isSameOpen = !mega.hidden && anchorBtn.getAttribute('aria-expanded') === 'true';
    closeMega();
    if (isSameOpen) return;

    anchorBtn.setAttribute('aria-expanded', 'true');
    mega.querySelectorAll('.mpane').forEach((p) => {
      p.hidden = p.dataset.mp !== key;
    });

    const r = anchorBtn.getBoundingClientRect();
    const hdr = document.querySelector('header.top');
    const hdrH = hdr ? hdr.getBoundingClientRect().height : 80;
    mega.style.top = Math.max(0, hdrH - 1) + 'px';
    mega.style.left = Math.min(r.left, Math.max(12, window.innerWidth - 832)) + 'px';
    mega.hidden = false;
  }

  function renderTabs() {
    const vtabs = $('vtabs');
    if (!vtabs) return;
    vtabs.innerHTML = state.openTabs
      .map((k) => {
        const meta = VIEW_META[k] || { title: k };
        const sel = state.currentView === k;
        return (
          '<button role="tab" class="vt" type="button" draggable="true" data-v="' +
          k +
          '" aria-selected="' +
          (sel ? 'true' : 'false') +
          '" title="' +
          meta.title +
          '">' +
          '<span class="vl">' +
          meta.title +
          '</span>' +
          '<span class="x" data-close="' +
          k +
          '" title="탭 닫기" aria-label="' +
          meta.title +
          ' 탭 닫기">×</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderView() {
    const meta = VIEW_META[state.currentView] || VIEW_META.dash;
    if ($('bc')) $('bc').textContent = meta.bc;
    if ($('pt')) $('pt').textContent = meta.title;

    document.querySelectorAll('#mbar button').forEach((b) => {
      b.classList.toggle('cur', b.dataset.mb === meta.menu);
    });

    document.querySelectorAll('#mega .mi[data-goto]').forEach((item) => {
      if (item.dataset.goto === state.currentView) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    renderTabs();

    const oldView = $('view');
    if (!oldView) return;
    // Clone node to reset view-specific listeners cleanly on view switch
    const fresh = oldView.cloneNode(false);
    oldView.replaceWith(fresh);

    if (state.currentView === 'dash') {
      fresh.innerHTML = window.PSSDashboard.viewDash();
      window.PSSDashboard.bindDashEvents(fresh);
    } else if (state.currentView === 'scon') {
      fresh.innerHTML = window.PSSServices.viewServices();
      window.PSSServices.bindServicesEvents(fresh);
    }
  }

  function openView(key) {
    if (!VIEW_META[key]) {
      toast('테스트 환경에서는 Dashboard / Services / Routing Display 구간을 지원합니다.');
      return;
    }
    if (!state.openTabs.includes(key)) state.openTabs.push(key);
    state.currentView = key;
    closeMega();
    renderView();
  }

  function closeTab(key) {
    if (state.openTabs.length <= 1) {
      toast('마지막 탭은 닫을 수 없습니다.');
      return;
    }
    state.openTabs = state.openTabs.filter((k) => k !== key);
    if (state.currentView === key) {
      state.currentView = state.openTabs[state.openTabs.length - 1];
    }
    renderView();
  }

  function syncHeaderHeight() {
    const hdr = document.querySelector('header.top');
    if (hdr) {
      document.documentElement.style.setProperty('--hdrH', Math.round(hdr.getBoundingClientRect().height) + 'px');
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
    window.addEventListener('resize', syncHeaderHeight);
    initTooltips();

    // Header menu bar buttons
    const mbar = $('mbar');
    if (mbar) {
      mbar.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-mb]');
        if (!btn) return;
        e.stopPropagation();
        openMega(btn.dataset.mb, btn);
      });
    }

    // Mega menu items
    const mega = $('mega');
    if (mega) {
      mega.addEventListener('click', (e) => {
        const mi = e.target.closest('.mi[data-goto]');
        if (mi) {
          openView(mi.dataset.goto);
          return;
        }
        const anyBtn = e.target.closest('.mi');
        if (anyBtn) {
          closeMega();
          toast('테스트 환경에서는 Dashboard / Services / Routing Display 구간을 지원합니다.');
        }
      });
    }

    // Top-right user chip & Alarms badge
    const usrChip = $('usrChip');
    if (usrChip) {
      usrChip.addEventListener('click', () => toast('계정: admin (로컬 UI 리팩토링 테스트 모드)'));
    }
    const bLive = $('bLive');
    if (bLive) {
      bLive.addEventListener('click', () =>
        toast('실시간 경보 요약 — Critical 19 · Major 7 · Minor 3 · Warning 42')
      );
    }

    // Tabs switching & closing
    const vtabs = $('vtabs');
    if (vtabs) {
      vtabs.addEventListener('click', (e) => {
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
    }

    // Close mega menu on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#mega') && !e.target.closest('#mbar')) closeMega();
    });

    // Modal backdrop & Escape key
    const modalEl = $('modal');
    if (modalEl) {
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMega();
        if (modalEl && modalEl.classList.contains('show')) closeModal();
      }
    });

    // Determine initial screen from URL param `?view=` or `<body data-initial-view="...">`
    const params = new URLSearchParams(window.location.search);
    const initMode = params.get('view') || document.body.dataset.initialView || 'dashboard';

    if (initMode === 'routing') {
      state.openTabs = ['dash', 'scon'];
      state.currentView = 'scon';
      renderView();
      window.PSSRoutingDisplay.showRoute(window.PSS_MOCK.services.rows[0]);
    } else if (initMode === 'services' || initMode === 'scon') {
      state.openTabs = ['dash', 'scon'];
      state.currentView = 'scon';
      renderView();
    } else {
      state.openTabs = ['dash'];
      state.currentView = 'dash';
      renderView();
    }
  }

  window.PSSApp = {
    openView,
    closeTab,
    modal,
    closeModal,
    toast
  };

  document.addEventListener('DOMContentLoaded', init);
})();
