/**
 * STN Design System — Offline Lucide Icon Component (<stn-icon> & window.STNIcon)
 *
 * 100% Air-Gapped / 폐쇄망 Ready:
 *  - Reads local SVG paths from window.STN_LUCIDE_REGISTRY (components/stn-icons/lucide-registry.js)
 *  - Exposes:
 *      1) <stn-icon name="lucide:user" size="16"></stn-icon>  (Declarative Web Component)
 *      2) window.STNIcon.html('lucide:user', { size: 16 })    (HTML inline SVG string)
 *      3) window.STNIcon.svg('lucide:play', { cx, cy, size }) (Positioned <g> for SVG canvases)
 *      4) window.STNIcon.register(name, svgInnerBody)         (Runtime offline extension)
 */
(function () {
  const REGISTRY = window.STN_LUCIDE_REGISTRY || (window.STN_LUCIDE_REGISTRY = {});

  function resolveBody(name) {
    return REGISTRY[name] || REGISTRY['lucide:info'] || '';
  }

  function html(name, opts) {
    const o = opts || {};
    const sw = o.strokeWidth != null ? o.strokeWidth : 2;
    const cls = o.className ? ' class="stn-ico ' + o.className + '"' : ' class="stn-ico"';
    const sz = o.size ? ' width="' + o.size + '" height="' + o.size + '"' : '';
    const aria = o.label
      ? ' role="img" aria-label="' + String(o.label).replace(/"/g, '&quot;') + '"'
      : ' aria-hidden="true"';
    return (
      '<svg' + cls + sz + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw +
      '" stroke-linecap="round" stroke-linejoin="round"' + aria + ' data-icon="' + name + '">' +
      resolveBody(name) +
      '</svg>'
    );
  }

  function svg(name, opts) {
    const o = opts || {};
    const size = o.size != null ? o.size : 14;
    const cx = o.cx != null ? o.cx : 0;
    const cy = o.cy != null ? o.cy : 0;
    const sw = o.strokeWidth != null ? o.strokeWidth : 2.1;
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

  function register(name, body) {
    if (name && body) REGISTRY[name] = body;
  }

  function list() {
    return Object.keys(REGISTRY);
  }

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
