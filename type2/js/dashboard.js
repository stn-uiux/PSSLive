/**
 * PSS Live — Dashboard View Renderer
 * Preserves the exact original markup, class names, and bar rendering logic
 * (`viewDash`, `skinRows`, `skinNum`, `skinBars`) from the live PSS Live app.
 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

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

  function skinNum(D) {
    return '<div class="skn"><b>' + D.total + '</b>' + (D.of != null ? '<i>/ ' + D.of + '</i>' : '') + '</div>';
  }

  function skinBars(D) {
    const R = skinRows(D);
    if (!R.tot) {
      return (
        skinNum(D) +
        '<div class="skb"><div class="skbar"><div class="e"></div></div><div class="skl"><span>None</span></div></div>'
      );
    }
    return (
      skinNum(D) +
      '<div class="skb"><div class="skbar">' +
      R.rows
        .map(
          (r) =>
            '<div style="flex:' +
            r.v +
            ' 1 0;background:' +
            r.col +
            '" title="' +
            esc(r.k) +
            ': ' +
            r.v +
            (D.unit || '') +
            ' (' +
            r.pct +
            '%)"></div>'
        )
        .join('') +
      '</div><div class="skl">' +
      R.rows
        .map(
          (r) =>
            '<span><i style="background:' +
            r.col +
            '"></i>' +
            esc(r.k) +
            ' <b>' +
            r.v +
            '</b> <em>' +
            r.pct +
            '%</em></span>'
        )
        .join('') +
      '</div></div>'
    );
  }

  function viewDash(updatedTimeText) {
    const D = window.PSS_MOCK.dashboard;
    const S = D.summary;
    const K = ['alm', 'phys', 'conn', 'inf', 'svc', 'hw'];
    const ts = updatedTimeText || D.updatedAt;

    return (
      '<div class="dash">' +
      '<div class="dashh">' +
      '<b>Dashboard</b>' +
      '<span class="note" style="margin:0">경보 기준: ' +
      esc(D.src) +
      ' · 노드 ' +
      S.nodes +
      ' · 선로 ' +
      S.spans +
      ' · Infrastructure ' +
      S.infra +
      ' · Service ' +
      S.svc +
      '</span>' +
      '<span style="flex:1"></span>' +
      '<span class="note" style="margin:0">' +
      esc(ts) +
      ' 갱신</span>' +
      '<button class="btn small" type="button" data-dash="refresh">Refresh</button>' +
      '</div>' +
      '<div class="dashg">' +
      K.map((k) => {
        const d = D.cards[k];
        const sub =
          k === 'hw'
            ? '전체 ' + d.total + '개'
            : k === 'alm'
              ? '경보 ' + d.total + '개'
              : '경보 있음 ' + d.total + (d.of != null ? ' / ' + d.of : '');
        return (
          '<div class="dcard">' +
          '<div class="dct" data-dash="go" data-v="' +
          d.go +
          '" title="' +
          esc(d.title) +
          ' — 누르면 해당 화면">' +
          esc(d.title) +
          '</div>' +
          '<div class="dcs">' +
          sub +
          '</div>' +
          skinBars(d) +
          '</div>'
        );
      }).join('') +
      '</div></div>'
    );
  }

  function bindDashEvents(container) {
    container.addEventListener('click', (e) => {
      const refBtn = e.target.closest('[data-dash="refresh"]');
      if (refBtn) {
        const now = new Date().toLocaleTimeString('ko-KR');
        window.PSS_MOCK.dashboard.updatedAt = now;
        container.innerHTML = viewDash(now);
        window.PSSApp.toast('Dashboard 갱신 완료 (' + now + ')');
        return;
      }

      const go = e.target.closest('[data-dash="go"]');
      if (go) {
        const target = go.dataset.v;
        if (target === 'scon') {
          window.PSSApp.openView('scon');
        } else {
          window.PSSApp.toast('테스트 환경에서는 Dashboard / Services / Routing Display 구간을 지원합니다.');
        }
      }
    });
  }

  window.PSSDashboard = {
    viewDash,
    skinBars,
    bindDashEvents
  };
})();
