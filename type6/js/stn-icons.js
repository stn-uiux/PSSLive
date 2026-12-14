/**
 * STN Design System — Offline Icon Component & Local Iconify Registry
 *
 * 100% Zero-Network / Air-Gapped Ready:
 *  - Bundles standard Iconify `lucide:*` (ISC License, 24×24 viewBox) SVG geometry locally
 *  - Extends with `stn-optical:*` (ITU-T Optical / ROADM domain symbols on matching 24×24 grid)
 *  - Exposes:
 *      1) window.STNIcon.html(name, opts)  — Inline SVG string for HTML templates
 *      2) window.STNIcon.svg(name, opts)   — Centered <g> vector for SVG diagrams (Routing Display)
 *      3) <stn-icon name="lucide:server" size="16"></stn-icon> — Declarative Custom Element
 *      4) window.STNIcon.register(name, body) — Runtime offline extension hook
 */
(function () {
  /* Local Iconify Registry (All paths normalized to 24×24 viewBox, stroke-width ~2, round caps) */
  const REGISTRY = {
    /* ---- Iconify: lucide (ISC) — Navigation & Workspace ---- */
    'lucide:home':
      '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>' +
      '<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'lucide:layout-grid':
      '<rect width="7" height="7" x="3" y="3" rx="1.5"/>' +
      '<rect width="7" height="7" x="14" y="3" rx="1.5"/>' +
      '<rect width="7" height="7" x="14" y="14" rx="1.5"/>' +
      '<rect width="7" height="7" x="3" y="14" rx="1.5"/>',
    'lucide:columns-2':
      '<rect width="18" height="18" x="3" y="3" rx="2.2"/>' +
      '<path d="M12 3v18"/>',
    'lucide:monitor':
      '<rect width="20" height="14" x="2" y="3" rx="2"/>' +
      '<line x1="8" x2="16" y1="21" y2="21"/>' +
      '<line x1="12" x2="12" y1="17" y2="21"/>',
    'lucide:panel-top':
      '<rect width="18" height="18" x="3" y="3" rx="2"/>' +
      '<path d="M3 9h18"/>' +
      '<path d="M7 14h6"/>',
    'lucide:sliders-horizontal':
      '<line x1="21" x2="14" y1="4" y2="4"/>' +
      '<line x1="10" x2="3" y1="4" y2="4"/>' +
      '<line x1="21" x2="12" y1="12" y2="12"/>' +
      '<line x1="8" x2="3" y1="12" y2="12"/>' +
      '<line x1="21" x2="16" y1="20" y2="20"/>' +
      '<line x1="12" x2="3" y1="20" y2="20"/>' +
      '<line x1="14" x2="14" y1="2" y2="6"/>' +
      '<line x1="8" x2="8" y1="10" y2="14"/>' +
      '<line x1="16" x2="16" y1="18" y2="22"/>',
    'lucide:settings':
      '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>' +
      '<circle cx="12" cy="12" r="3"/>',

    /* ---- Iconify: lucide (ISC) — Network, Telecom & Equipment ---- */
    'lucide:server':
      '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/>' +
      '<rect width="20" height="8" x="2" y="14" rx="2" ry="2"/>' +
      '<circle cx="6" cy="6" r="1" fill="currentColor" stroke="none"/>' +
      '<circle cx="6" cy="18" r="1" fill="currentColor" stroke="none"/>' +
      '<line x1="10" x2="18" y1="6" y2="6"/>' +
      '<line x1="10" x2="18" y1="18" y2="18"/>',
    'lucide:box':
      '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>' +
      '<path d="m3.3 7 8.7 5 8.7-5"/>' +
      '<path d="M12 22V12"/>',
    'lucide:cable':
      '<path d="M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1"/>' +
      '<path d="M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9"/>' +
      '<path d="M21 21v-2h-4"/>' +
      '<path d="M3 5h4V3"/>' +
      '<path d="M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3"/>',
    'lucide:git-fork':
      '<circle cx="12" cy="18" r="3"/>' +
      '<circle cx="6" cy="6" r="3"/>' +
      '<circle cx="18" cy="6" r="3"/>' +
      '<path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/>' +
      '<path d="M12 12v3"/>',
    'lucide:network':
      '<rect x="16" y="16" width="6" height="6" rx="1"/>' +
      '<rect x="2" y="16" width="6" height="6" rx="1"/>' +
      '<rect x="9" y="2" width="6" height="6" rx="1"/>' +
      '<path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/>' +
      '<path d="M12 12V8"/>',
    'lucide:layers':
      '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/>' +
      '<path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/>' +
      '<path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'lucide:cpu':
      '<rect width="12" height="12" x="6" y="6" rx="2"/>' +
      '<rect width="4" height="4" x="10" y="10" rx="0.6"/>' +
      '<path d="M15 2v4M9 2v4M15 18v4M9 18v4M2 15h4M2 9h4M18 15h4M18 9h4"/>',
    'lucide:shuffle':
      '<path d="m18 14 4 4-4 4"/>' +
      '<path d="m18 2 4 4-4 4"/>' +
      '<path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/>' +
      '<path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/>' +
      '<path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',

    /* ---- Iconify: lucide (ISC) — Status, Alerts & Controls ---- */
    'lucide:alert-triangle':
      '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>' +
      '<path d="M12 9v4"/>' +
      '<circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
    'lucide:check-circle-2':
      '<circle cx="12" cy="12" r="10"/>' +
      '<path d="m9 12 2 2 4-4"/>',
    'lucide:info':
      '<circle cx="12" cy="12" r="10"/>' +
      '<path d="M12 16v-4"/>' +
      '<circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
    'lucide:check':
      '<path d="M20 6 9 17l-5-5"/>',
    'lucide:alert-mark':
      '<line x1="12" x2="12" y1="5" y2="14"/>' +
      '<circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none"/>',
    'lucide:x':
      '<path d="M18 6 6 18"/>' +
      '<path d="m6 6 12 12"/>',
    'lucide:search':
      '<circle cx="11" cy="11" r="8"/>' +
      '<path d="m21 21-4.3-4.3"/>',
    'lucide:sun':
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2v2M12 20v2m-7.07-15.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    'lucide:moon':
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    'lucide:refresh-cw':
      '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>' +
      '<path d="M21 3v5h-5"/>' +
      '<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>' +
      '<path d="M8 16H3v5"/>',
    'lucide:star':
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'lucide:map':
      '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>' +
      '<line x1="9" x2="9" y1="3" y2="18"/>' +
      '<line x1="15" x2="15" y1="6" y2="21"/>',
    'lucide:activity':
      '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    'lucide:plus-circle':
      '<circle cx="12" cy="12" r="10"/>' +
      '<path d="M8 12h8"/>' +
      '<path d="M12 8v8"/>',
    'lucide:file-text':
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>' +
      '<path d="M14 2v4a2 2 0 0 0 2 2h4"/>' +
      '<path d="M10 9H8"/>' +
      '<path d="M16 13H8"/>' +
      '<path d="M16 17H8"/>',
    'lucide:shield':
      '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'lucide:wrench':
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'lucide:book-open':
      '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>' +
      '<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'lucide:route':
      '<circle cx="6" cy="19" r="3"/>' +
      '<path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/>' +
      '<circle cx="18" cy="5" r="3"/>',
    'lucide:package-plus':
      '<path d="M16 16h6"/>' +
      '<path d="M19 13v6"/>' +
      '<path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"/>' +
      '<path d="m7.5 4.27 9 5.15"/>' +
      '<polyline points="3.29 7 12 12 20.71 7"/>' +
      '<line x1="12" x2="12" y1="22" y2="12"/>',
    'lucide:blocks':
      '<rect width="7" height="7" x="14" y="3" rx="1"/>' +
      '<path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>',
    'lucide:cloud':
      '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    'lucide:hard-drive':
      '<line x1="22" x2="2" y1="12" y2="12"/>' +
      '<path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>' +
      '<line x1="6" x2="6.01" y1="16" y2="16"/>' +
      '<line x1="10" x2="10.01" y1="16" y2="16"/>',
    'lucide:gauge':
      '<path d="m12 14 4-4"/>' +
      '<path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    'lucide:trending-up':
      '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>' +
      '<polyline points="16 7 22 7 22 13"/>',
    'lucide:clipboard-check':
      '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>' +
      '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>' +
      '<path d="m9 14 2 2 4-4"/>',
    'lucide:bar-chart-3':
      '<path d="M3 3v18h18"/>' +
      '<path d="M18 17V9"/>' +
      '<path d="M13 17V5"/>' +
      '<path d="M8 17v-3"/>',
    'lucide:clock':
      '<circle cx="12" cy="12" r="10"/>' +
      '<polyline points="12 6 12 12 16 14"/>',
    'lucide:bell-ring':
      '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>' +
      '<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' +
      '<path d="M4 2C2.8 3.7 2 5.7 2 8"/>' +
      '<path d="M22 8c0-2.3-.8-4.3-2-6"/>',
    'lucide:globe':
      '<circle cx="12" cy="12" r="10"/>' +
      '<path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>' +
      '<path d="M2 12h20"/>',
    'lucide:shield-check':
      '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>' +
      '<path d="m9 12 2 2 4-4"/>',
    'lucide:webhook':
      '<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/>' +
      '<path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/>' +
      '<path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>',
    'lucide:users':
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>' +
      '<circle cx="9" cy="7" r="4"/>' +
      '<path d="M22 21v-2a4 4 0 0 0-3-3.87"/>' +
      '<path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'lucide:user-check':
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>' +
      '<circle cx="9" cy="7" r="4"/>' +
      '<polyline points="16 11 18 13 22 9"/>',
    'lucide:scroll-text':
      '<path d="M15 12h-5"/>' +
      '<path d="M15 8h-5"/>' +
      '<path d="M19 17V5a2 2 0 0 0-2-2H4"/>' +
      '<path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
    'lucide:archive-restore':
      '<rect width="20" height="5" x="2" y="3" rx="1"/>' +
      '<path d="M4 8v11a2 2 0 0 0 2 2h2"/>' +
      '<path d="M20 8v11a2 2 0 0 1-2 2h-2"/>' +
      '<path d="m9 15 3-3 3 3"/>' +
      '<path d="M12 12v9"/>',
    'lucide:key-round':
      '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/>' +
      '<circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
    'lucide:database':
      '<ellipse cx="12" cy="5" rx="9" ry="3"/>' +
      '<path d="M3 5V19A9 3 0 0 0 21 19V5"/>' +
      '<path d="M3 12A9 3 0 0 0 21 12"/>',
    'lucide:terminal':
      '<polyline points="4 17 10 11 4 5"/>' +
      '<line x1="12" x2="20" y1="19" y2="19"/>',
    'lucide:terminal-square':
      '<path d="m7 11 2-2-2-2"/>' +
      '<path d="M11 13h4"/>' +
      '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>',
    'lucide:help-circle':
      '<circle cx="12" cy="12" r="10"/>' +
      '<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>' +
      '<circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/>',

    /* ---- STN Optical Domain Custom Symbols (ITU-T Standard on 24×24 Grid) ---- */
    'stn-optical:edfa':
      '<line x1="2" y1="12" x2="6.5" y2="12"/>' +
      '<path d="M6.5 5.2 19 12 6.5 18.8Z"/>' +
      '<line x1="19" y1="12" x2="22" y2="12"/>',
    'stn-optical:ops-switch':
      '<path d="M3 12h6l9-5.5"/>' +
      '<path d="M9 12l9 5.5"/>' +
      '<circle cx="19" cy="6.5" r="2" fill="currentColor" stroke="none"/>' +
      '<circle cx="19" cy="17.5" r="2" fill="currentColor" stroke="none"/>',
    'stn-optical:mux':
      '<path d="M4 5.5 20 8.5v7L4 18.5Z"/>' +
      '<line x1="8" y1="12" x2="15" y2="12"/>'
  };

  function resolveBody(name) {
    return REGISTRY[name] || REGISTRY['lucide:info'];
  }

  /**
   * Render an offline inline <svg> string for HTML UI components.
   */
  function html(name, opts) {
    const o = opts || {};
    const sw = o.strokeWidth != null ? o.strokeWidth : 2;
    const cls = o.className ? ' class="stn-ico ' + o.className + '"' : ' class="stn-ico"';
    const sz = o.size ? ' width="' + o.size + '" height="' + o.size + '"' : '';
    const aria = o.label ? ' role="img" aria-label="' + String(o.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return (
      '<svg' + cls + sz + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw +
      '" stroke-linecap="round" stroke-linejoin="round"' + aria + ' data-icon="' + name + '">' +
      resolveBody(name) +
      '</svg>'
    );
  }

  /**
   * Render a centered vector <g> inside an existing SVG canvas (e.g. Routing Display).
   */
  function svg(name, opts) {
    const o = opts || {};
    const size = o.size != null ? o.size : 14;
    const cx = o.cx != null ? o.cx : 0;
    const cy = o.cy != null ? o.cy : 0;
    const sw = o.strokeWidth != null ? o.strokeWidth : 2.2;
    const scale = size / 24;
    const tx = (cx - size / 2).toFixed(2);
    const ty = (cy - size / 2).toFixed(2);
    const sc = scale.toFixed(4);
    const cls = o.className ? 'stn-svg-ico ' + o.className : 'stn-svg-ico';
    return (
      '<g class="' + cls + '" data-icon="' + name + '" transform="translate(' + tx + ' ' + ty + ') scale(' + sc +
      ')" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' +
      resolveBody(name) +
      '</g>'
    );
  }

  /**
   * Register additional offline Iconify icon bodies (24×24 viewBox).
   */
  function register(name, body) {
    if (name && body) REGISTRY[name] = body;
  }

  function list() {
    return Object.keys(REGISTRY);
  }

  /* Declarative Web Component: <stn-icon name="lucide:server" size="16"></stn-icon> */
  if (typeof window !== 'undefined' && window.customElements && !window.customElements.get('stn-icon')) {
    class StnIconElement extends HTMLElement {
      static get observedAttributes() {
        return ['name', 'size', 'stroke-width', 'label'];
      }
      connectedCallback() {
        this.render();
      }
      attributeChangedCallback() {
        this.render();
      }
      render() {
        const name = this.getAttribute('name') || 'lucide:info';
        const size = this.getAttribute('size');
        const sw = this.getAttribute('stroke-width');
        const label = this.getAttribute('label');
        this.innerHTML = html(name, {
          size: size ? Number(size) : undefined,
          strokeWidth: sw ? Number(sw) : undefined,
          label: label || undefined
        });
      }
    }
    window.customElements.define('stn-icon', StnIconElement);
  }

  window.STNIcon = { html, svg, register, list, REGISTRY };
})();
