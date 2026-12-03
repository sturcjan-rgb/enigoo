/* Widget "Volná místa" pro srsni.com
 * Vložení:
 *   <div class="srsni-volna-mista"></div>                      -> všechny nadcházející zápasy
 *   <div class="srsni-volna-mista" data-event-id="123"></div>  -> jeden zápas
 *   <script src="https://sturcjan-rgb.github.io/enigoo/volna-mista.js" defer></script>
 */
(function () {
  var me = document.currentScript;
  var API = (me && me.getAttribute('data-api')) || (me ? me.src.replace(/[^/]*$/, 'volna-mista.json') : 'volna-mista.json');
  var REFRESH = 300000;
  var css = '.srsni-vm{font:inherit}.srsni-vm-row{display:flex;justify-content:space-between;gap:1em;padding:.5em 0;border-bottom:1px solid rgba(0,0,0,.1)}' +
    '.srsni-vm-n{font-weight:700;white-space:nowrap}.srsni-vm-low .srsni-vm-n{color:#c00}.srsni-vm-out .srsni-vm-n{color:#888}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function label(e) {
    if (e.available == null) return '\u2013';
    if (e.available <= 0) return 'Vyprod\u00e1no';
    return e.available.toLocaleString('cs-CZ') + ' voln\u00fdch m\u00edst';
  }
  function render(el, events) {
    var id = el.getAttribute('data-event-id');
    if (id) events = events.filter(function (e) { return String(e.id) === id; });
    if (!events.length) { el.innerHTML = ''; return; }
    if (id) { el.innerHTML = '<span class="srsni-vm-n">' + label(events[0]) + '</span>'; return; }
    el.innerHTML = '<div class="srsni-vm">' + events.map(function (e) {
      var cls = e.available <= 0 ? ' srsni-vm-out' : (e.total && e.available / e.total < 0.1 ? ' srsni-vm-low' : '');
      return '<div class="srsni-vm-row' + cls + '"><span>' + esc(e.name) + ' <small>' + when(e.startTime) + '</small></span>' +
        '<span class="srsni-vm-n">' + label(e) + '</span></div>';
    }).join('') + '</div>';
  }
  function load() {
    var els = document.querySelectorAll('.srsni-volna-mista'); if (!els.length) return;
    fetch(API + (API.indexOf("?") < 0 ? "?" : "&") + "t=" + Math.floor(Date.now() / 60000)).then(function (r) { return r.json(); }).then(function (d) {
      for (var i = 0; i < els.length; i++) render(els[i], d.events || []);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
  setInterval(load, REFRESH);
})();
