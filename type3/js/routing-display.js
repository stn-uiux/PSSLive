/**
 * PSS Live — Routing Display (End-To-End Optical Path) Modal & SVG Renderer
 * Preserves the exact original `showRoute`, `rdRender`, and `rdSvg` geometry,
 * inline SVG markup, toolbar icons, and zoom/fit/refresh interactions.
 */
(function () {
  const RD = { v: null, z: 1, msg: '' };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function $(id) {
    return document.getElementById(id);
  }

  function fmt(n) {
    return n == null ? '-' : Number(n).toFixed(1);
  }

  function shelfOf(k) {
    return String(k || '').split('/')[0];
  }

  function portName(p) {
    const parts = String(p || '').split('/');
    return parts[parts.length - 1] || p;
  }

  function rdSvg(M) {
    const CW = 76,
      CH = 58,
      GAP = 40,
      PADX = 18,
      ROWH = 150,
      TOP = 70,
      SPW = 200,
      OPSW = 70;
    const legs = M.legs.filter((g) => g.L);
    if (!legs.length) return '<p class="note">경로를 찾을 수 없습니다.</p>';

    const A = legs[0].L.nodes[0].n;
    const Z = legs[0].L.nodes[legs[0].L.nodes.length - 1].n;
    const rowY = (i) => TOP + i * ROWH + 40;
    const els = [],
      boxes = [],
      links = [],
      paths = [];
    const pos = {};
    const cardW = (nd) => nd.cards.length * (CW + GAP) - GAP;
    const hasOps = (end) => legs.some((g) => g['ops' + end]);

    // 1) 각 줄의 노드 x 위치
    const rows = legs.map((g, ri) => {
      let x = 40 + (hasOps('a') ? OPSW : 0);
      return g.L.nodes.map((nd, i) => {
        const w = cardW(nd) + PADX * 2;
        const r = { nd, x, w, ri };
        x += w + (i < g.L.nodes.length - 1 ? SPW : 0);
        return r;
      });
    });

    // A·Z는 모든 줄에서 같은 박스 — A 폭은 최대, Z는 가장 오른쪽에 맞춤
    const aw = Math.max(...rows.map((r) => r[0].w));
    rows.forEach((r) => {
      const d = aw - r[0].w;
      r[0].w = aw;
      for (let i = 1; i < r.length; i++) r[i].x += d;
    });
    const zx = Math.max(...rows.map((r) => r[r.length - 1].x));
    const zw = Math.max(...rows.map((r) => r[r.length - 1].w));
    rows.forEach((r) => {
      const last = r[r.length - 1];
      const d = zx - last.x;
      if (r.length > 1 && d) {
        const n = r.length - 1;
        for (let i = 1; i <= n; i++) r[i].x += d * (i / n);
      }
      last.x = zx;
      last.w = zw;
    });

    // 2) 노드 박스
    const nb = {};
    rows.forEach((r, ri) =>
      r.forEach((o) => {
        const id = o.nd.n.id;
        const y0 = rowY(ri) - CH / 2 - 34;
        const y1 = rowY(ri) + CH / 2 + 26;
        const b = (nb[id] = nb[id] || { N: o.nd.n, x0: o.x, x1: o.x + o.w, y0, y1 });
        b.x0 = Math.min(b.x0, o.x);
        b.x1 = Math.max(b.x1, o.x + o.w);
        b.y0 = Math.min(b.y0, y0);
        b.y1 = Math.max(b.y1, y1);
      })
    );
    Object.values(nb).forEach((b) => {
      if (b.N === A && hasOps('a')) b.x0 -= OPSW;
      if (b.N === Z && hasOps('z')) b.x1 += OPSW;
      const end = b.N === A || b.N === Z;
      boxes.push(
        '<rect x="' +
        b.x0 +
        '" y="' +
        b.y0 +
        '" width="' +
        (b.x1 - b.x0) +
        '" height="' +
        (b.y1 - b.y0) +
        '" fill="' +
        (end ? '#b9cdf1' : '#c4d5f3') +
        '" stroke="#6b8f3a" stroke-width="1.2"/>' +
        '<text x="' +
        (b.x0 + b.x1) / 2 +
        '" y="' +
        (b.y0 - 5) +
        '" text-anchor="middle" font-size="12" font-weight="700" fill="#222">' +
        esc(b.N.tid) +
        '</text>'
      );
    });

    // 3) 카드·포트
    const shortP = (p) => {
      const n = portName(p);
      return n.length > 9 ? n.slice(0, 9) : n;
    };
    const spanSet = new Set();
    rows.forEach((r, ri) =>
      r.forEach((o, i) => {
        const cs = o.nd.cards;
        if (!cs.length) return;
        if (i < r.length - 1) {
          const c = cs[cs.length - 1];
          spanSet.add(o.nd.n.id + '|' + c.ports[c.ports.length - 1].p + '|' + ri);
        }
        if (i > 0) spanSet.add(o.nd.n.id + '|' + cs[0].ports[0].p + '|' + ri);
      })
    );
    const SD = 9;

    rows.forEach((r, ri) =>
      r.forEach((o) => {
        const N = o.nd.n,
          y = rowY(ri);
        let x = o.x + PADX;
        o.nd.cards.forEach((c) => {
          const t = (N.cards[c.k] || {}).type || '';
          els.push(
            '<g data-rdn="' +
            N.id +
            '" data-rdk="' +
            c.k +
            '"><title>' +
            esc(
              N.tid +
              ' ' +
              c.k +
              ' ' +
              t +
              ' — ' +
              c.ports.map((p) => p.p + (p.pw != null ? ' ' + p.pw.toFixed(2) + ' dBm' : '')).join(', ')
            ) +
            '</title><rect x="' +
            x +
            '" y="' +
            (y - CH / 2) +
            '" width="' +
            CW +
            '" height="' +
            CH +
            '" fill="' +
            (c.pass ? '#b9bcc2' : '#a9adb4') +
            '" stroke="#777" stroke-width="1"/>' +
            '<text x="' +
            (x + 2) +
            '" y="' +
            (y - CH / 2 - 14) +
            '" font-size="9.5" fill="#111">' +
            esc(t) +
            '</text><text x="' +
            (x + 2) +
            '" y="' +
            (y - CH / 2 - 4) +
            '" font-size="9.5" fill="#111">Slot ' +
            esc(c.k.replace('/', '-')) +
            '</text></g>'
          );

          const n = c.ports.length;
          c.ports.forEach((pp, i) => {
            const side = n === 1 ? (pp.io === 'OUT' ? 1 : 0) : i < n / 2 ? 0 : 1;
            const sameSide = c.ports.filter((q, j) => (n === 1 ? (q.io === 'OUT' ? 1 : 0) : j < n / 2 ? 0 : 1) === side);
            const idx = sameSide.indexOf(pp),
              m = sameSide.length;
            const px = side ? x + CW : x,
              py = y + (m > 1 ? (idx - (m - 1) / 2) * 20 : 0);
            const key = N.id + '|' + pp.p + '|' + ri;
            pos[key] = [px, py];

            const dot = (yy) =>
              '<circle cx="' + px + '" cy="' + yy + '" r="4" fill="#bfe5a5" stroke="#3b7a2a"></circle>';
            if (spanSet.has(key)) {
              els.push(
                dot(py - SD) +
                dot(py + SD) +
                '<text x="' +
                (side ? px + 6 : px - 6) +
                '" y="' +
                (py + SD + 14) +
                '" font-size="8" text-anchor="' +
                (side ? 'start' : 'end') +
                '" fill="#111">' +
                esc(shortP(pp.p)) +
                '</text>'
              );
            } else {
              els.push(
                dot(py) +
                '<text x="' +
                (side ? px - 5 : px + 5) +
                '" y="' +
                (py + 16) +
                '" font-size="8" text-anchor="' +
                (side ? 'end' : 'start') +
                '" fill="#111">' +
                esc(shortP(pp.p)) +
                '</text>'
              );
            }
          });

          if (c.ports.length > 1) {
            c._in = c.ports[0].p;
            c._out = c.ports[c.ports.length - 1].p;
          }
          c.x = x;
          c.y = y;
          x += CW + GAP;
        });
      })
    );

    // 4) 노드 내부 연결 (카드 → 다음 카드)
    rows.forEach((r, ri) => {
      const col = legs[ri].tag === 'W' ? '#1c3fd8' : '#d43fd4';
      r.forEach((o) => {
        const N = o.nd.n;
        o.nd.cards.forEach((c, i) => {
          const nx = o.nd.cards[i + 1];
          if (!nx) return;
          const a = pos[N.id + '|' + c.ports[c.ports.length - 1].p + '|' + ri];
          const b = pos[N.id + '|' + nx.ports[0].p + '|' + ri];
          if (!a || !b) return;
          if (M.csvc && legs.length > 1) {
            links.push(
              '<path d="M' +
              (a[0] + 4) +
              ' ' +
              a[1] +
              ' L' +
              (b[0] - 4) +
              ' ' +
              b[1] +
              '" stroke="' +
              col +
              '" stroke-width="2" fill="none" marker-end="url(#rdA' +
              (legs[ri].tag === 'W' ? 'W' : 'P') +
              ')"/>'
            );
          } else {
            links.push(
              '<path d="M' +
              (a[0] + 4) +
              ' ' +
              a[1] +
              ' L' +
              (b[0] - 4) +
              ' ' +
              b[1] +
              '" stroke="#2f7d32" stroke-width="1.3" stroke-dasharray="4 3" fill="none" marker-end="url(#rdA)"/>'
            );
          }
        });

        // 카드 안 통과 (초록 점선)
        o.nd.cards.forEach((c) => {
          if (!c._in || c._in === c._out) return;
          const ka = N.id + '|' + c._in + '|' + ri;
          const kb = N.id + '|' + c._out + '|' + ri;
          const a = pos[ka],
            b = pos[kb];
          if (!a || !b) return;
          const ya = spanSet.has(ka) ? [-SD, SD] : [0];
          const yb = spanSet.has(kb) ? [-SD, SD] : [0];
          ya.forEach((da, i) =>
            yb.forEach((db, j) => {
              if (ya.length > 1 && yb.length > 1 && i !== j) return;
              links.push(
                '<path d="M' +
                (a[0] + 4) +
                ' ' +
                (a[1] + da) +
                ' L' +
                (b[0] - 4) +
                ' ' +
                (b[1] + db) +
                '" stroke="#2f7d32" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>'
              );
            })
          );
        });
      });

      // 5) 선로 (Span)
      for (let i = 0; i < r.length - 1; i++) {
        const o1 = r[i],
          o2 = r[i + 1],
          sp = legs[ri].L.spans[i];
        if (!sp) continue;
        const c1 = o1.nd.cards[o1.nd.cards.length - 1],
          c2 = o2.nd.cards[0];
        const a = pos[o1.nd.n.id + '|' + c1.ports[c1.ports.length - 1].p + '|' + ri];
        const b = pos[o2.nd.n.id + '|' + c2.ports[0].p + '|' + ri];
        if (!a || !b) continue;
        const fq = legs[ri].svc.freq || '';
        const mx = (a[0] + b[0]) / 2;
        const s = sp.span;
        const fwd = s.a.n === o1.nd.n.id;
        const mA = fwd ? s.oscMeas.ab : s.oscMeas.ba;
        const mZ = fwd ? s.oscMeas.ba : s.oscMeas.ab;
        const kmT = s.km + ' km';
        const meT = (v) => (v == null ? '-' : fmt(v) + ' dB (LINE 전체 파워)');
        const T = (yy, txt) =>
          '<text x="' + mx + '" y="' + yy + '" font-size="8.5" text-anchor="middle" fill="#333">' + esc(txt) + '</text>';

        links.push(
          '<path data-leg="' +
          legs[ri].tag +
          '" d="M' +
          (a[0] + 4) +
          ' ' +
          (a[1] - SD) +
          ' L' +
          (b[0] - 5) +
          ' ' +
          (b[1] - SD) +
          '" stroke="' +
          col +
          '" stroke-width="1.8" marker-end="url(#rdB)"/>' +
          '<path data-leg="' +
          legs[ri].tag +
          '" d="M' +
          (b[0] - 4) +
          ' ' +
          (b[1] + SD) +
          ' L' +
          (a[0] + 5) +
          ' ' +
          (a[1] + SD) +
          '" stroke="' +
          col +
          '" stroke-width="1.8" marker-end="url(#rdB)"/>' +
          '<rect x="' +
          (mx - 22) +
          '" y="' +
          (a[1] - SD - 6) +
          '" width="44" height="11" fill="#fafafa"/>' +
          '<text x="' +
          mx +
          '" y="' +
          (a[1] - SD + 3) +
          '" font-size="9" text-anchor="middle" fill="#111">' +
          esc(fq) +
          '…</text>' +
          '<rect x="' +
          (mx - 22) +
          '" y="' +
          (b[1] + SD - 6) +
          '" width="44" height="11" fill="#fafafa"/>' +
          '<text x="' +
          mx +
          '" y="' +
          (b[1] + SD + 3) +
          '" font-size="9" text-anchor="middle" fill="#111">' +
          esc(fq) +
          '…</text>' +
          T(a[1] - 54, 'AZ Span Length: ' + kmT) +
          T(a[1] - 44, 'AZ Calculated Span Loss: ' + fmt(sp.calcAZ) + ' dB') +
          T(a[1] - 34, 'AZ Measured Span Loss: ' + meT(mA)) +
          T(a[1] - 24, 'AZ Commissioned Span Loss: ' + fmt(sp.comm) + ' dB') +
          T(a[1] + 36, 'ZA Span Length: ' + kmT) +
          T(a[1] + 46, 'ZA Calculated Span Loss: ' + fmt(sp.calcZA) + ' dB') +
          T(a[1] + 56, 'ZA Measured Span Loss: ' + meT(mZ))
        );
      }
    });

    // 6) OPS (Client 보호)
    ['a', 'z'].forEach((end) => {
      const og = legs.map((g, ri) => ({ o: g['ops' + end], ri })).filter((x) => x.o);
      if (!og.length) return;
      const N = end === 'a' ? A : Z;
      const b = nb[N.id];
      const ops = og[0].o;
      const x = end === 'a' ? b.x0 + 14 : b.x1 - 14 - 40;
      const y = (rowY(0) + rowY(legs.length - 1)) / 2;

      els.push(
        '<g data-rdn="' +
        N.id +
        '" data-rdk="' +
        ops.k +
        '"><title>' +
        esc(N.tid + ' ' + ops.k + ' ' + ((N.cards[ops.k] || {}).type || 'OPS')) +
        '</title><rect x="' +
        x +
        '" y="' +
        (y - 28) +
        '" width="40" height="56" fill="#a9adb4" stroke="#777"/>' +
        '<text x="' +
        x +
        '" y="' +
        (y - 42) +
        '" font-size="9.5">' +
        esc((N.cards[ops.k] || {}).type || 'OPS') +
        '</text><text x="' +
        x +
        '" y="' +
        (y - 32) +
        '" font-size="9.5">Slot ' +
        esc(ops.k.replace('/', '-')) +
        '</text></g>'
      );

      og.forEach(({ ri }) => {
        const leg = legs[ri];
        const nd = end === 'a' ? leg.L.nodes[0] : leg.L.nodes[leg.L.nodes.length - 1];
        const cc = end === 'a' ? nd.cards[0] : nd.cards[nd.cards.length - 1];
        const cp = cc.ports.find((p) => p.client) || cc.ports[0];
        const t = pos[N.id + '|' + cp.p + '|' + ri];
        if (!t) return;
        const sx = end === 'a' ? x + 40 : x;
        const sy = y + (ri ? 12 : -12);
        paths.push(
          '<path data-leg="' +
          leg.tag +
          '" d="M' +
          sx +
          ' ' +
          sy +
          ' C' +
          (sx + t[0]) / 2 +
          ' ' +
          sy +
          ' ' +
          (sx + t[0]) / 2 +
          ' ' +
          t[1] +
          ' ' +
          (end === 'a' ? t[0] - 4 : t[0] + 4) +
          ' ' +
          t[1] +
          '" stroke="' +
          (leg.tag === 'W' ? '#1c3fd8' : '#d43fd4') +
          '" stroke-width="2" fill="none"/><circle cx="' +
          sx +
          '" cy="' +
          sy +
          '" r="4" fill="#bfe5a5" stroke="#3b7a2a"/>'
        );
      });

      const ex = end === 'a' ? x - 18 : x + 58;
      els.push(
        '<text x="' +
        ex +
        '" y="' +
        (y + 4) +
        '" font-size="15" text-anchor="middle">🖧</text>' +
        '<text x="' +
        ex +
        '" y="' +
        (y + 18) +
        '" font-size="8" text-anchor="middle">Client</text>'
      );
    });

    const W = Math.max(...Object.values(nb).map((b) => b.x1)) + 60;
    const H = rowY(legs.length - 1) + CH / 2 + 80;

    return {
      W,
      H,
      segN: M.status.segBad || 0,
      svg:
        '<defs>' +
        '<marker id="rdA" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 z" fill="#2f7d32"/></marker>' +
        '<marker id="rdB" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#111"/></marker>' +
        '<marker id="rdAW" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 z" fill="#1c3fd8"/></marker>' +
        '<marker id="rdAP" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 z" fill="#d43fd4"/></marker>' +
        '</defs>' +
        boxes.join('') +
        els.join('') +
        links.join('') +
        paths.join('')
    };
  }

  function rdRender() {
    const v = RD.v;
    if (!v || !$('rdCv')) return;
    const M = window.PSS_MOCK.routingModels[v.id];
    if (!M) {
      $('rdCv').innerHTML = '<p class="note">Infrastructure가 없습니다.</p>';
      return;
    }

    const G = rdSvg(M);
    if (typeof G === 'string') {
      $('rdCv').innerHTML = G;
      return;
    }

    $('rdCv').innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      G.W * RD.z +
      '" height="' +
      G.H * RD.z +
      '" viewBox="0 0 ' +
      G.W +
      ' ' +
      G.H +
      '" style="display:block;font-family:Arial,sans-serif;background:#fafafa">' +
      G.svg +
      '</svg>';

    const st = (g) => {
      const C = g.L && g.L.C;
      return g.L
        ? (g.tag === 'W' ? 'Working' : 'Protection') +
        ' ' +
        g.L.nodes.map((n) => n.n.tid).join('→') +
        (C && C.osnr != null ? ' · OSNR ' + C.osnr.toFixed(1) + ' dB' : '')
        : '';
    };

    $('rdSt').textContent = (RD.msg ? RD.msg + ' | ' : '') + M.legs.map(st).filter(Boolean).join('   |   ');

    const S = M.status;
    $('rdTb').innerHTML =
      '<span class="pill ' +
      (S.serviceUp ? 'ok' : 'crit') +
      '">' +
      (S.serviceUp ? 'Service Up' : 'Service 장애') +
      '</span> ' +
      '<span class="pill ' +
      (S.segBad ? 'crit' : 'ok') +
      '" title="장비 trace(show xc … trace) 포트별 Exp·Meas로 판정">구간 이상 ' +
      S.segBad +
      '</span> ' +
      (S.hasProtection ? '<span class="pill warn">보호: Working + Protection</span> ' : '') +
      '<span class="pill ' +
      (S.losLof ? 'crit' : 'ok') +
      '">LOS/LOF ' +
      S.losLof +
      '</span> ' +
      '<span class="pill ' +
      (S.powerAdj ? 'warn' : 'ok') +
      '">Power Adj ' +
      S.powerAdj +
      '</span>';
  }

  function applyCanvasZoom(nextZ, clientX, clientY) {
    const cv = $('rdCv'),
      sv = cv && cv.querySelector('svg');
    if (!cv || !sv) return;
    const vb = (sv.getAttribute('viewBox') || '').split(' ').map(Number);
    const vbW = vb[2],
      vbH = vb[3];
    if (!vbW || !vbH) return;

    const prevZ = RD.z || 1;
    const clamped = Math.max(0.3, Math.min(3.5, nextZ));
    if (Math.abs(clamped - prevZ) < 0.001) return;

    const rect = cv.getBoundingClientRect();
    const svRect = sv.getBoundingClientRect();
    const viewX = clientX != null ? clientX - rect.left : cv.clientWidth / 2;
    const viewY = clientY != null ? clientY - rect.top : cv.clientHeight / 2;
    const svgX = (clientX != null ? clientX - svRect.left : svRect.width / 2) / prevZ;
    const svgY = (clientY != null ? clientY - svRect.top : svRect.height / 2) / prevZ;

    RD.z = clamped;
    sv.setAttribute('width', String(vbW * RD.z));
    sv.setAttribute('height', String(vbH * RD.z));

    const nextSvRect = sv.getBoundingClientRect();
    const offL = nextSvRect.left - rect.left + cv.scrollLeft;
    const offT = nextSvRect.top - rect.top + cv.scrollTop;
    cv.scrollLeft = Math.max(0, offL + svgX * RD.z - viewX);
    cv.scrollTop = Math.max(0, offT + svgY * RD.z - viewY);
  }

  function bindCanvasZoomPan() {
    const cv = $('rdCv');
    if (!cv || cv.dataset.stnZoomBound) return;
    cv.dataset.stnZoomBound = '1';

    cv.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        applyCanvasZoom(RD.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
      },
      { passive: false }
    );

    let drag = null;
    cv.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, sl: cv.scrollLeft, st: cv.scrollTop, id: e.pointerId };
      cv.classList.add('is-panning');
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      cv.scrollLeft = drag.sl - (e.clientX - drag.x);
      cv.scrollTop = drag.st - (e.clientY - drag.y);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      cv.classList.remove('is-panning');
      try {
        cv.releasePointerCapture(e.pointerId);
      } catch (_) { }
      drag = null;
    };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    cv.addEventListener('dblclick', () => fitToCanvas());
  }

  function fitToCanvas() {
    const cv = $('rdCv'),
      sv = cv && cv.querySelector('svg');
    if (sv && cv.clientWidth > 0) {
      const w = +sv.getAttribute('viewBox').split(' ')[2];
      const nextZ = Math.max(0.3, Math.min(2, (cv.clientWidth - 10) / w));
      RD.z = nextZ;
      const vb = (sv.getAttribute('viewBox') || '').split(' ').map(Number);
      sv.setAttribute('width', String(vb[2] * RD.z));
      sv.setAttribute('height', String(vb[3] * RD.z));
      cv.scrollLeft = 0;
      cv.scrollTop = 0;
    }
  }

  function showRoute(v) {
    const svc = v || window.PSS_MOCK.services.rows[0];
    RD.v = svc;
    RD.z = 1;
    RD.msg = '';

    const rateLabel = svc.routeRate || svc.rate || '';
    const title = 'Routing Display — ' + svc.name + (rateLabel ? ' | ' + rateLabel : '');

    const body =
      '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px">' +
      '<div id="rdTb"></div>' +
      '<div class="row" style="gap:4px">' +
      '<button class="btn" type="button" data-rd="ref" title="Refresh">↻</button>' +
      '<button class="btn" type="button" data-rd="in" title="확대">＋</button>' +
      '<button class="btn" type="button" data-rd="out" title="축소">－</button>' +
      '<button class="btn" type="button" data-rd="fit" title="화면 맞춤">맞춤</button>' +
      '<button class="btn" type="button" data-rd="pmv">Power Monitoring</button>' +
      '</div></div>' +
      '<div id="rdCv" data-zoom-canvas style="overflow:auto;max-height:62vh;border:1px solid #cfd6df;background:#fafafa"></div>' +
      '<div id="rdSt" style="background:#2563eb;color:#fff;font-size:12.5px;padding:5px 10px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>' +
    '<p class="note" style="margin:6px 0 0">파랑 = Working, 자홍 = Protection, 초록 점선 = 노드 내부 Fiber(Physical Topology), 빨간 점선·✕ = 선로 절단 또는 구간 이상(실장비: 장비 trace의 포트별 측정값이 예상값 ± 허용치를 벗어난 첫 구간, 15초~1분마다 갱신). 포트 점에 마우스를 올리면 Meas/Exp · 휠로 확대/축소, 드래그로 이동, 더블클릭으로 맞춤.</p>';

    window.PSSApp.modal(title, body, [['닫기', window.PSSApp.closeModal]], 1500);
    bindCanvasZoomPan();

    $('mBody').onclick = (e) => {
      const b = e.target.closest('[data-rd]');
      if (!b) return;
      const a = b.dataset.rd;
      if (a === 'in') {
        applyCanvasZoom(RD.z * 1.25);
      } else if (a === 'out') {
        applyCanvasZoom(RD.z / 1.25);
      } else if (a === 'fit') {
        fitToCanvas();
      } else if (a === 'ref') {
        RD.msg = 'Refresh ' + new Date().toLocaleTimeString('ko-KR');
        rdRender();
        window.PSSApp.toast('Routing Display 갱신 완료');
      } else if (a === 'pmv') {
        window.PSSApp.toast('Power Monitoring View는 본 테스트 구간(Dashboard / Routing Display) 외 데모 버튼입니다.');
      }
    };

    rdRender();
    setTimeout(() => {
      const cv = $('rdCv'),
        sv = cv && cv.querySelector('svg');
      if (sv && cv.clientWidth > 0) {
        const w = +sv.getAttribute('viewBox').split(' ')[2];
        if (w > cv.clientWidth) {
          fitToCanvas();
        }
      }
    }, 30);
  }

  window.PSSRoutingDisplay = {
    showRoute,
    rdRender,
    rdSvg
  };
})();
