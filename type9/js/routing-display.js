/**
 * PSS Live — Type 4 Routing Display (End-To-End Optical Path)
 * Soft-Mist Architectural Node-Card Topology Renderer:
 *  - Floating frosted Node cards (Radis-Master style) with colored status badges
 *  - Elevated inner Card chips (US-east-lb style) with Slot & live dBm readout
 *  - Bidirectional Working (Royal Indigo) / Protection (Violet) / Fiber (Mint Dashed) paths
 *  - Floating wavelength pills & structured AZ / ZA Span Loss telemetry cards
 *  - 60fps cursor-anchored mouse wheel zoom, drag-to-pan, double-click fit, and live SVG legend
 */
(function () {
  const RD = { v: null, z: 1, msg: '', W: 0, H: 0 };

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

  function portName(p) {
    const parts = String(p || '').split('/');
    return parts[parts.length - 1] || p;
  }

  function updateZoomLabel() {
    const el = $('rdZoomPct');
    if (el) el.textContent = Math.round((RD.z || 1) * 100) + '%';
  }

  function rdSvg(M) {
    const CW = 104,
      CH = 72,
      GAP = 36,
      PADX = 22,
      ROWH = 196,
      TOP = 64,
      SPW = 224,
      OPSW = 114;

    const legs = M.legs.filter((g) => g.L);
    if (!legs.length) return '<p class="note">경로를 찾을 수 없습니다.</p>';

    const A = legs[0].L.nodes[0].n;
    const Z = legs[0].L.nodes[legs[0].L.nodes.length - 1].n;
    const rowY = (i) => TOP + i * ROWH + 66;
    const els = [],
      boxes = [],
      links = [],
      paths = [],
      pills = [],
      miniNodes = [],
      miniLinks = [];
    const pos = {};
    const cardW = (nd) => nd.cards.length * (CW + GAP) - GAP;
    const hasOps = (end) => legs.some((g) => g['ops' + end]);

    // 1) Row X Layout
    const rows = legs.map((g, ri) => {
      let x = 76 + (hasOps('a') ? OPSW : 0);
      return g.L.nodes.map((nd, i) => {
        const w = cardW(nd) + PADX * 2;
        const r = { nd, x, w, ri };
        x += w + (i < g.L.nodes.length - 1 ? SPW : 0);
        return r;
      });
    });

    // Align A & Z terminal node boxes across Working / Protection rows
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

    // 2) Architectural Node Containers (Reference Image Radis-Master Style)
    const nb = {};
    rows.forEach((r, ri) =>
      r.forEach((o) => {
        const id = o.nd.n.id;
        const y0 = rowY(ri) - CH / 2 - 44;
        const y1 = rowY(ri) + CH / 2 + 28;
        const b = (nb[id] = nb[id] || { N: o.nd.n, x0: o.x, x1: o.x + o.w, y0, y1, ri });
        b.x0 = Math.min(b.x0, o.x);
        b.x1 = Math.max(b.x1, o.x + o.w);
        b.y0 = Math.min(b.y0, y0);
        b.y1 = Math.max(b.y1, y1);
      })
    );

    // Semantic vector icons powered 100% by local offline Lucide STNIcon component
    function rdNodeGlyph(cx, cy, isEnd, symCls) {
      if (!window.STNIcon) return '';
      const iconName = isEnd ? 'lucide:server' : 'lucide:play';
      return window.STNIcon.svg(iconName, {
        cx,
        cy,
        size: 13,
        strokeWidth: 2.1,
        className: 'rd-node-sym ' + symCls
      });
    }

    function rdCardGlyph(cx, cy, type, isPassive) {
      if (!window.STNIcon) return '';
      const tp = String(type || '').toUpperCase();
      let iconName = 'lucide:cpu';
      if (tp.indexOf('AHPHG') !== -1 || tp.indexOf('AMP') !== -1) iconName = 'lucide:play';
      else if (tp.indexOf('OPS') !== -1) iconName = 'lucide:git-branch';
      else if (isPassive || tp.indexOf('P421') !== -1 || tp.indexOf('PSC') !== -1) iconName = 'lucide:filter';
      else if (tp.indexOf('IR') === 0) iconName = 'lucide:shuffle';
      return window.STNIcon.svg(iconName, {
        cx,
        cy,
        size: 10,
        strokeWidth: 2.25,
        className: 'rd-card-sym'
      });
    }

    Object.values(nb).forEach((b) => {
      if (b.N === A && hasOps('a')) b.x0 -= OPSW;
      if (b.N === Z && hasOps('z')) b.x1 += OPSW;
      const isEnd = b.N === A || b.N === Z;
      const isWorkingAmp = !isEnd && b.ri === 0;
      const toneCls = isEnd ? 'is-terminal' : isWorkingAmp ? 'is-working' : 'is-prot';
      const roleLbl = isEnd ? 'PSS-32 · Terminal' : isWorkingAmp ? 'PSS-16 · Working Amp' : 'PSS-16 · Protection Amp';
      const nw = b.x1 - b.x0;
      const nh = b.y1 - b.y0;

      boxes.push(
        '<g class="rd-arch-node ' + toneCls + '">' +
        '<rect class="rd-node-bg" x="' + b.x0 + '" y="' + b.y0 + '" width="' + nw + '" height="' + nh +
        '" rx="18" ry="18" filter="url(#rdNodeShadow)"/>' +
        '<rect class="rd-node-ico ' + toneCls + '" x="' + (b.x0 + 14) + '" y="' + (b.y0 + 11) + '" width="22" height="22" rx="6" ry="6"/>' +
        rdNodeGlyph(b.x0 + 25, b.y0 + 22, isEnd, toneCls) +
        '<text class="rd-node-tid" x="' + (b.x0 + 44) + '" y="' + (b.y0 + 26) + '">' + esc(b.N.tid) + '</text>' +
        '<text class="rd-node-role" x="' + (b.x1 - 16) + '" y="' + (b.y0 + 25) + '" text-anchor="end">' + esc(roleLbl) + '</text>' +
        '</g>'
      );
      miniNodes.push(
        '<rect class="rd-mm-node ' + toneCls + '" x="' + b.x0 + '" y="' + b.y0 + '" width="' + nw + '" height="' + nh + '" rx="16"/>'
      );
    });

    // 3) Floating Inner Equipment Card Chips (Reference Image US-east-lb Style)
    const shortP = (p) => {
      const n = portName(p);
      return n.length > 8 ? n.slice(0, 8) : n;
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
    const SD = 8;

    rows.forEach((r, ri) =>
      r.forEach((o) => {
        const N = o.nd.n,
          y = rowY(ri);
        let x = o.x + PADX;
        o.nd.cards.forEach((c) => {
          const t = (N.cards[c.k] || {}).type || '';
          const pwPort = c.ports.find((p) => p.pw != null);
          const subText = pwPort ? pwPort.pw.toFixed(2) + ' dBm' : c.pass ? 'Passive' : 'Client';
          const badgeTone = c.pass ? 'is-muted' : t === 'AHPHG' ? 'is-emerald' : 'is-indigo';

          els.push(
            '<g class="rd-arch-card' + (c.pass ? ' is-passive' : '') + '" data-rdn="' + N.id + '" data-rdk="' + c.k + '">' +
            '<title>' +
            esc(
              N.tid + ' ' + c.k + ' ' + t + ' — ' +
              c.ports.map((p) => p.p + (p.pw != null ? ' ' + p.pw.toFixed(2) + ' dBm' : '')).join(', ')
            ) +
            '</title>' +
            '<rect class="rd-card-bg" x="' + x + '" y="' + (y - CH / 2) + '" width="' + CW + '" height="' + CH +
            '" rx="12" ry="12" filter="url(#rdCardShadow)"/>' +
            '<rect class="rd-card-ico ' + badgeTone + '" x="' + (x + 10) + '" y="' + (y - CH / 2 + 7) + '" width="15" height="15" rx="4.5" ry="4.5"/>' +
            rdCardGlyph(x + 17.5, y - CH / 2 + 14.5, t, c.pass) +
            '<text class="rd-card-type" x="' + (x + 29) + '" y="' + (y - CH / 2 + 18.5) + '">' + esc(t) + '</text>' +
            '<text class="rd-card-slot" x="' + (x + 10) + '" y="' + (y + CH / 2 - 8) + '">Slot ' + esc(c.k.replace('/', '-')) + '</text>' +
            '<text class="rd-card-pw" x="' + (x + CW - 9) + '" y="' + (y + CH / 2 - 8) + '" text-anchor="end">' + esc(subText) + '</text>' +
            '</g>'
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

            const portTip = pp.p + (pp.pw != null ? ' — Meas: ' + pp.pw.toFixed(2) + ' dBm' : ' — Client/Passive');
            const dot = (yy) =>
              '<circle class="rd-port-dot" cx="' + px + '" cy="' + yy + '" r="4"><title>' + esc(portTip) + '</title></circle>';
            if (spanSet.has(key)) {
              els.push(
                dot(py - SD) +
                dot(py + SD) +
                '<text class="rd-port-lbl" x="' + (side ? px + 7 : px - 7) + '" y="' + (py + SD + 14) +
                '" text-anchor="' + (side ? 'start' : 'end') + '">' + esc(shortP(pp.p)) + '</text>'
              );
            } else {
              els.push(
                dot(py) +
                '<text class="rd-port-lbl" x="' + (side ? px - 6 : px + 6) + '" y="' + (py + CH / 2 + 12) +
                '" text-anchor="' + (side ? 'end' : 'start') + '">' + esc(shortP(pp.p)) + '</text>'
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

    // 4) Internal Node Links (Card → Next Card & Internal Fiber)
    rows.forEach((r, ri) => {
      const legTag = legs[ri].tag;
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
              '<path class="rd-link-leg" data-leg="' + legTag + '" d="M' + (a[0] + 4) + ' ' + a[1] + ' L' + (b[0] - 5) + ' ' + b[1] +
              '" stroke-width="2" fill="none" marker-end="url(#rdA' + (legTag === 'W' ? 'W' : 'P') + ')"/>'
            );
          } else {
            links.push(
              '<path class="rd-link-fiber" d="M' + (a[0] + 4) + ' ' + a[1] + ' L' + (b[0] - 5) + ' ' + b[1] +
              '" stroke-width="1.3" stroke-dasharray="4 3" fill="none" marker-end="url(#rdA)"/>'
            );
          }
        });

        // Through-card internal optical fiber (green dashed)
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
                '<path class="rd-link-fiber" d="M' + (a[0] + 4) + ' ' + (a[1] + da) + ' L' + (b[0] - 4) + ' ' + (b[1] + db) +
                '" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>'
              );
            })
          );
        });
      });

      // 5) Inter-Node Spans (Bidirectional Paths + Floating Wavelength & Loss Pills)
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
        const markerId = legTag === 'W' ? 'rdAW' : 'rdAP';
        const spanTitle =
          'AZ Span Length: ' + s.km + ' km\n' +
          'AZ Calculated Span Loss: ' + fmt(sp.calcAZ) + ' dB\n' +
          'AZ Measured Span Loss: ' + fmt(mA) + ' dB (LINE 전체 파워)\n' +
          'AZ Commissioned Span Loss: ' + fmt(sp.comm) + ' dB\n' +
          '────────────────────────\n' +
          'ZA Span Length: ' + s.km + ' km\n' +
          'ZA Calculated Span Loss: ' + fmt(sp.calcZA) + ' dB\n' +
          'ZA Measured Span Loss: ' + fmt(mZ) + ' dB (LINE 전체 파워)\n' +
          'ZA Commissioned Span Loss: ' + fmt(sp.comm) + ' dB';

        links.push(
          '<path class="rd-link-leg" data-leg="' + legTag + '" d="M' + (a[0] + 5) + ' ' + (a[1] - SD) + ' L' + (b[0] - 6) + ' ' + (b[1] - SD) +
          '" stroke-width="2" fill="none" marker-end="url(#' + markerId + ')"/>' +
          '<path class="rd-link-leg" data-leg="' + legTag + '" d="M' + (b[0] - 5) + ' ' + (b[1] + SD) + ' L' + (a[0] + 6) + ' ' + (a[1] + SD) +
          '" stroke-width="2" fill="none" marker-end="url(#' + markerId + ')"/>'
        );
        miniLinks.push(
          '<line class="rd-mm-line" data-leg="' + legTag + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'
        );

        // Clean Boxless Text Labels along Span (Reference Image 13 kbps / 120 kbps Style)
        pills.push(
          '<g class="rd-span-meta"><title>' + esc(spanTitle) + '</title>' +
          '<text class="rd-freq-txt" x="' + mx + '" y="' + (a[1] + 3) + '" text-anchor="middle">' + esc(fq) + ' GHz</text>' +
          '<text class="rd-loss-top" x="' + mx + '" y="' + (a[1] - 34) + '" text-anchor="middle">AZ · ' + s.km + ' km · Calc ' + fmt(sp.calcAZ) + ' dB</text>' +
          '<text class="rd-loss-sub" x="' + mx + '" y="' + (a[1] - 22) + '" text-anchor="middle">Meas ' + fmt(mA) + ' dB · Comm ' + fmt(sp.comm) + ' dB</text>' +
          '<text class="rd-loss-top" x="' + mx + '" y="' + (a[1] + 29) + '" text-anchor="middle">ZA · ' + s.km + ' km · Calc ' + fmt(sp.calcZA) + ' dB</text>' +
          '<text class="rd-loss-sub" x="' + mx + '" y="' + (a[1] + 41) + '" text-anchor="middle">Meas ' + fmt(mZ) + ' dB · Comm ' + fmt(sp.comm) + ' dB</text>' +
          '</g>'
        );
      }
    });

    // 6) OPS (Client Protection) Floating Card + Smooth Curves + Vector Client Node
    ['a', 'z'].forEach((end) => {
      const og = legs.map((g, ri) => ({ o: g['ops' + end], ri })).filter((x) => x.o);
      if (!og.length) return;
      const N = end === 'a' ? A : Z;
      const b = nb[N.id];
      const ops = og[0].o;
      const ow = 72,
        oh = 64;
      const x = end === 'a' ? b.x0 + 18 : b.x1 - 18 - ow;
      const y = (rowY(0) + rowY(legs.length - 1)) / 2;
      const opsType = (N.cards[ops.k] || {}).type || 'OPS';

      els.push(
        '<g class="rd-arch-card" data-rdn="' + N.id + '" data-rdk="' + ops.k + '">' +
        '<title>' + esc(N.tid + ' ' + ops.k + ' ' + opsType + ' (Optical Protection Switch)') + '</title>' +
        '<rect class="rd-card-bg" x="' + x + '" y="' + (y - oh / 2) + '" width="' + ow + '" height="' + oh +
        '" rx="12" ry="12" filter="url(#rdCardShadow)"/>' +
        '<rect class="rd-card-ico is-indigo" x="' + (x + 8) + '" y="' + (y - oh / 2 + 10) + '" width="15" height="15" rx="4.5" ry="4.5"/>' +
        rdCardGlyph(x + 15.5, y - oh / 2 + 17.5, opsType, false) +
        '<text class="rd-card-type" x="' + (x + 28) + '" y="' + (y - oh / 2 + 21) + '">' + esc(opsType) + '</text>' +
        '<text class="rd-card-slot" x="' + (x + 8) + '" y="' + (y - oh / 2 + 39) + '">Slot ' + esc(ops.k.replace('/', '-')) + '</text>' +
        '<text class="rd-card-pw" x="' + (x + 8) + '" y="' + (y - oh / 2 + 53) + '">400GbE</text>' +
        '</g>'
      );

      og.forEach(({ ri }) => {
        const leg = legs[ri];
        const nd = end === 'a' ? leg.L.nodes[0] : leg.L.nodes[leg.L.nodes.length - 1];
        const cc = end === 'a' ? nd.cards[0] : nd.cards[nd.cards.length - 1];
        const cp = cc.ports.find((p) => p.client) || cc.ports[0];
        const t = pos[N.id + '|' + cp.p + '|' + ri];
        if (!t) return;
        const sx = end === 'a' ? x + ow : x;
        const sy = y + (ri ? 14 : -14);
        const mx = (sx + t[0]) / 2;
        paths.push(
          '<path class="rd-link-leg" data-leg="' + leg.tag + '" d="M' + sx + ' ' + sy + ' C' + mx + ' ' + sy + ' ' + mx + ' ' + t[1] + ' ' +
          (end === 'a' ? t[0] - 4 : t[0] + 4) + ' ' + t[1] + '" stroke-width="2" fill="none"/>' +
          '<circle class="rd-port-dot" cx="' + sx + '" cy="' + sy + '" r="4"/>'
        );
      });

      // Clean Floating Client Endpoint Pill outside Terminal Node
      const cx = end === 'a' ? b.x0 - 38 : b.x1 + 38;
      const lineX1 = end === 'a' ? cx + 18 : b.x1 - 18;
      const lineX2 = end === 'a' ? x : cx - 18;
      els.push(
        '<line class="rd-client-wire" x1="' + lineX1 + '" y1="' + y + '" x2="' + lineX2 + '" y2="' + y + '" stroke-width="1.6"/>' +
        '<g class="rd-client-node" filter="url(#rdCardShadow)">' +
        '<circle class="rd-client-bg" cx="' + cx + '" cy="' + y + '" r="18"/>' +
        (window.STNIcon
          ? window.STNIcon.svg('lucide:monitor', { cx, cy: y, size: 17, strokeWidth: 2, className: 'rd-client-ico' })
          : '') +
        '</g>' +
        '<text class="rd-client-lbl" x="' + cx + '" y="' + (y + 30) + '" text-anchor="middle">Client</text>'
      );
    });

    const W = Math.max(...Object.values(nb).map((b) => b.x1)) + 80;
    const H = rowY(legs.length - 1) + CH / 2 + 86;

    return {
      W,
      H,
      segN: M.status.segBad || 0,
      miniSvg:
        '<svg class="rd-mm-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        miniLinks.join('') +
        miniNodes.join('') +
        '</svg>',
      svg:
        '<defs>' +
        '<filter id="rdNodeShadow" x="-10%" y="-10%" width="120%" height="128%">' +
        '<feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#141834" flood-opacity="0.08"/>' +
        '</filter>' +
        '<filter id="rdCardShadow" x="-12%" y="-12%" width="124%" height="132%">' +
        '<feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#141834" flood-opacity="0.07"/>' +
        '</filter>' +
        '<marker id="rdA" viewBox="0 0 7 7" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5 L6.5 3.5 L0 6.5 z"/></marker>' +
        '<marker id="rdAW" viewBox="0 0 7 7" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5 L6.5 3.5 L0 6.5 z"/></marker>' +
        '<marker id="rdAP" viewBox="0 0 7 7" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5 L6.5 3.5 L0 6.5 z"/></marker>' +
        '</defs>' +
        boxes.join('') +
        els.join('') +
        links.join('') +
        paths.join('') +
        pills.join('')
    };
  }

  /* Keep arrow markers sleek and zoom-invariant alongside 1px non-scaling strokes */
  function syncMarkerScale() {
    const cv = $('rdCv');
    if (!cv) return;
    const z = Math.max(0.85, RD.z || 1);
    const sz = (6.2 / z).toFixed(2);
    cv.querySelectorAll('marker#rdA, marker#rdAW, marker#rdAP').forEach((mk) => {
      mk.setAttribute('markerWidth', sz);
      mk.setAttribute('markerHeight', sz);
    });
  }

  /* Synchronize Interactive Overview Minimap Viewport & Auto-Visibility */
  function updateMinimap() {
    const cv = $('rdCv'),
      sv = cv && cv.querySelector('svg.rd-arch-svg'),
      mm = $('rdMinimap'),
      vp = $('rdMmVp'),
      pct = $('rdMmPct');
    if (!cv || !sv || !mm || !vp) return;

    const overflow = cv.scrollWidth > cv.clientWidth + 6 || cv.scrollHeight > cv.clientHeight + 6;
    mm.classList.toggle('is-visible', overflow);
    if (pct) pct.textContent = Math.round((RD.z || 1) * 100) + '%';
    if (!overflow) return;

    const cvRect = cv.getBoundingClientRect();
    const svRect = sv.getBoundingClientRect();
    if (!svRect.width || !svRect.height) return;

    const visL = Math.max(0, Math.min(1, (cvRect.left - svRect.left) / svRect.width));
    const visT = Math.max(0, Math.min(1, (cvRect.top - svRect.top) / svRect.height));
    const visW = Math.max(0.06, Math.min(1 - visL, cvRect.width / svRect.width));
    const visH = Math.max(0.1, Math.min(1 - visT, cvRect.height / svRect.height));

    vp.style.left = (visL * 100).toFixed(2) + '%';
    vp.style.top = (visT * 100).toFixed(2) + '%';
    vp.style.width = (visW * 100).toFixed(2) + '%';
    vp.style.height = (visH * 100).toFixed(2) + '%';
  }

  function bindMinimapEvents() {
    const canvas = $('rdMmCanvas');
    if (!canvas || canvas.dataset.mmBound) return;
    canvas.dataset.mmBound = '1';

    function jumpToClientPoint(clientX, clientY) {
      const cv = $('rdCv'),
        sv = cv && cv.querySelector('svg.rd-arch-svg');
      if (!cv || !sv) return;
      const mmRect = canvas.getBoundingClientRect();
      if (!mmRect.width || !mmRect.height) return;
      const rx = Math.max(0, Math.min(1, (clientX - mmRect.left) / mmRect.width));
      const ry = Math.max(0, Math.min(1, (clientY - mmRect.top) / mmRect.height));

      const cvRect = cv.getBoundingClientRect();
      const svRect = sv.getBoundingClientRect();
      const offL = svRect.left - cvRect.left + cv.scrollLeft;
      const offT = svRect.top - cvRect.top + cv.scrollTop;
      cv.scrollLeft = Math.max(0, offL + rx * svRect.width - cv.clientWidth / 2);
      cv.scrollTop = Math.max(0, offT + ry * svRect.height - cv.clientHeight / 2);
      updateMinimap();
    }

    let mmDrag = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      mmDrag = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      jumpToClientPoint(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (mmDrag !== e.pointerId) return;
      jumpToClientPoint(e.clientX, e.clientY);
    });
    const endMm = (e) => {
      if (mmDrag !== e.pointerId) return;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
      mmDrag = null;
    };
    canvas.addEventListener('pointerup', endMm);
    canvas.addEventListener('pointercancel', endMm);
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

    RD.W = G.W;
    RD.H = G.H;
    $('rdCv').innerHTML =
      '<svg class="rd-arch-svg" xmlns="http://www.w3.org/2000/svg" width="' +
      G.W * RD.z +
      '" height="' +
      G.H * RD.z +
      '" viewBox="0 0 ' +
      G.W +
      ' ' +
      G.H +
      '">' +
      G.svg +
      '</svg>';

    updateZoomLabel();
    syncMarkerScale();

    const mm = $('rdMinimap');
    if (mm && G.miniSvg) {
      const ratio = Math.max(0.24, Math.min(0.55, G.H / (G.W || 1)));
      mm.innerHTML =
        '<div class="rd-mm-head"><span>전체 미니맵</span><b id="rdMmPct">' + Math.round((RD.z || 1) * 100) + '%</b></div>' +
        '<div class="rd-mm-canvas" id="rdMmCanvas" style="aspect-ratio:' + (1 / ratio).toFixed(2) + '" title="클릭·드래그하여 위치 이동">' +
        G.miniSvg +
        '<div class="rd-mm-vp" id="rdMmVp"></div>' +
        '</div>';
      bindMinimapEvents();
      requestAnimationFrame(updateMinimap);
    }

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
    updateZoomLabel();
    syncMarkerScale();

    const nextSvRect = sv.getBoundingClientRect();
    const offL = nextSvRect.left - rect.left + cv.scrollLeft;
    const offT = nextSvRect.top - rect.top + cv.scrollTop;
    cv.scrollLeft = Math.max(0, offL + svgX * RD.z - viewX);
    cv.scrollTop = Math.max(0, offT + svgY * RD.z - viewY);
    updateMinimap();
  }

  function bindCanvasZoomPan() {
    const cv = $('rdCv');
    if (!cv || cv.dataset.stnZoomBound) return;
    cv.dataset.stnZoomBound = '1';

    cv.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        applyCanvasZoom(RD.z * factor, e.clientX, e.clientY);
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
      } catch (_) {}
      drag = null;
    };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    cv.addEventListener('scroll', updateMinimap, { passive: true });
    cv.addEventListener('dblclick', () => fitToCanvas());
  }

  function fitToCanvas() {
    const cv = $('rdCv'),
      sv = cv && cv.querySelector('svg');
    if (sv && cv.clientWidth > 0) {
      const vb = (sv.getAttribute('viewBox') || '').split(' ').map(Number);
      const w = vb[2];
      const nextZ = Math.max(0.3, Math.min(1.6, (cv.clientWidth - 16) / w));
      RD.z = nextZ;
      sv.setAttribute('width', String(vb[2] * RD.z));
      sv.setAttribute('height', String(vb[3] * RD.z));
      updateZoomLabel();
      syncMarkerScale();
      cv.scrollLeft = 0;
      cv.scrollTop = 0;
      updateMinimap();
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
      '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<div id="rdTb"></div>' +
      '<div class="row" style="gap:6px">' +
      '<button class="btn" type="button" data-rd="ref" title="Refresh">' +
      (window.STNIcon ? window.STNIcon.html('lucide:refresh-cw', { size: 14, strokeWidth: 2 }) : '↻') +
      '</button>' +
      '<div class="rd-zoom-group">' +
      '<button class="btn" type="button" data-rd="out" title="축소">' +
      (window.STNIcon ? window.STNIcon.html('lucide:minus', { size: 14, strokeWidth: 2.1 }) : '－') +
      '</button>' +
      '<span id="rdZoomPct" class="rd-zoom-pct">100%</span>' +
      '<button class="btn" type="button" data-rd="in" title="확대">' +
      (window.STNIcon ? window.STNIcon.html('lucide:plus', { size: 14, strokeWidth: 2.1 }) : '＋') +
      '</button>' +
      '</div>' +
      '<button class="btn" type="button" data-rd="fit" title="화면 맞춤">맞춤</button>' +
      '<button class="btn" type="button" data-rd="pmv">Power Monitoring</button>' +
      '</div></div>' +
      '<div class="rd-cv-stage">' +
      '<div id="rdCv" data-zoom-canvas></div>' +
      '<div id="rdMinimap" class="rd-minimap" aria-label="전체 경로 미니맵"></div>' +
      '</div>' +
      '<div id="rdSt"></div>' +
      '<div class="rd-legend" aria-label="경로 선로 범례">' +
      '<div class="rd-leg-row">' +
      '<span class="rd-leg-item">' +
      '<svg class="rd-leg-svg" viewBox="0 0 38 14" width="38" height="14" aria-hidden="true">' +
      '<line x1="2" y1="7" x2="31" y2="7" stroke="var(--stn-routing-working-stroke)" stroke-width="1" stroke-linecap="round"/>' +
      '<polygon points="30,4.5 36,7 30,9.5" fill="var(--stn-routing-working-stroke)"/>' +
      '</svg>' +
      '<b>Working</b>' +
      '</span>' +
      '<span class="rd-leg-item">' +
      '<svg class="rd-leg-svg" viewBox="0 0 38 14" width="38" height="14" aria-hidden="true">' +
      '<line x1="2" y1="7" x2="31" y2="7" stroke="var(--stn-routing-protection-stroke)" stroke-width="1" stroke-linecap="round"/>' +
      '<polygon points="30,4.5 36,7 30,9.5" fill="var(--stn-routing-protection-stroke)"/>' +
      '</svg>' +
      '<b>Protection</b>' +
      '</span>' +
      '<span class="rd-leg-item">' +
      '<svg class="rd-leg-svg" viewBox="0 0 38 14" width="38" height="14" aria-hidden="true">' +
      '<line x1="2" y1="7" x2="36" y2="7" stroke="var(--stn-routing-fiber-stroke)" stroke-width="1" stroke-dasharray="4 3"/>' +
      '</svg>' +
      '<b>노드 내부 Fiber</b><em>Physical Topology</em>' +
      '</span>' +
      '<span class="rd-leg-item is-fault" title="실장비: 장비 trace의 포트별 측정값이 예상값 ± 허용치를 벗어난 첫 구간, 15초~1분마다 갱신">' +
      '<svg class="rd-leg-svg" viewBox="0 0 42 14" width="42" height="14" aria-hidden="true">' +
      '<line x1="2" y1="7" x2="40" y2="7" stroke="var(--stn-critical)" stroke-width="1" stroke-dasharray="4 3"/>' +
      '<path d="M18 4 L24 10 M24 4 L18 10" stroke="var(--stn-critical)" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>' +
      '<b>선로 절단 / 구간 이상</b><em>예상값 ± 허용치 초과 (15초~1분 갱신)</em>' +
      '</span>' +
      '<span class="rd-leg-item">' +
      '<svg class="rd-leg-svg" viewBox="0 0 16 14" width="16" height="14" aria-hidden="true">' +
      '<circle cx="8" cy="7" r="4" fill="var(--stn-routing-port-bg)" stroke="var(--stn-routing-port-border)" stroke-width="1.5"/>' +
      '</svg>' +
      '<b>포트 점</b><em>호버 시 Meas/Exp</em>' +
      '</span>' +
      '</div>' +
      '<div class="rd-leg-sub">' +
      '<span class="rd-leg-abbr"><b>Calc</b> 계산 손실 · <b>Meas</b> 실측 손실(LINE 전체 파워) · <b>Comm</b> 개통 손실 <em>(구간 텍스트 호버 시 상세 표시)</em></span>' +
      '<span class="rd-leg-tips">휠 확대/축소 · 드래그 이동 · 더블클릭 맞춤</span>' +
      '</div>' +
      '</div>';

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
    setTimeout(() => fitToCanvas(), 30);
  }

  window.PSSRoutingDisplay = {
    showRoute,
    rdRender,
    rdSvg
  };
})();
