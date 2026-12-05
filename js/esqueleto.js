// Esqueleto de carregamento. A forma vive em css/app-base.css (.kyon-sk); aqui só o HTML e o tempo.
// Geometria igual ao shell real: trilho de 72px (≥768), topbar de 64px, conteúdo a partir dos 72px.
// Mín. 250ms, máx. 3000ms; sai com a casca montada e o layout parado (sai também por CSS se os timers morrerem). Saída: opacity .2s, sem deslocamento.
(function () {
  if (window.kyonEsqueleto !== undefined) return;
  var d = document, t0 = performance.now(), gone = false, el = null, lk = null;
  var mobile = window.innerWidth < 768;
  var b = function (cls, style) { return '<i class="kyon-sk__b ' + cls + '"' + (style ? ' style="' + style + '"' : '') + '></i>'; };
  var rail = '';
  if (!mobile) {
    // mesmas posições dos ícones do Sidebar recolhido: fixado, 5 do primeiro grupo, 2 do rodapé
    var tops = [76, 145, 191, 237, 283, 329];
    rail = '<div class="kyon-sk__rail">';
    for (var k = 0; k < tops.length; k++) rail += b('kyon-sk__ico', 'top:' + tops[k] + 'px');
    rail += b('kyon-sk__ico', 'bottom:70px') + b('kyon-sk__ico', 'bottom:24px') + '</div>';
  }
  // cabeçalho das telas (título + subtítulo + ação) e um painel neutro: serve a Dashboard, Agenda e listas sem prometer cards
  var html = rail + '<div class="kyon-sk__main"><i class="kyon-sk__top"></i><div class="kyon-sk__body">' +
    '<div class="kyon-sk__head"><div class="kyon-sk__txt">' + b('kyon-sk__title') + b('kyon-sk__sub') + '</div>' + b('kyon-sk__btn') + '</div>' +
    '<i class="kyon-sk__panel"></i></div></div>';
  window.kyonEsqueleto = true;
  var out = function () {
    if (gone) return; gone = true; window.kyonEsqueleto = false;
    if (!el) { if (lk) lk.remove(); return; }
    el.classList.add('is-saindo');
    setTimeout(function () { el.remove(); if (lk) lk.remove(); }, 260);
  };
  // Pronto ≠ estável: Sidebar/Topbar (dc-import) e a troca de fonte ainda mexem no layout depois do attach.
  // Sai só com fontes carregadas e geometria parada por 8 quadros (offset* ignora o transform das entradas).
  var sig = function () {
    var h = d.querySelector('h1'), n = d.querySelector('[data-kyon-shell="sidebar"]'), s = d.scrollingElement || d.documentElement;
    return [s.scrollHeight, s.clientWidth, h ? h.offsetTop + ',' + h.offsetLeft + ',' + h.offsetWidth : '-', n ? n.offsetWidth + ',' + n.offsetHeight : '-'].join('|');
  };
  // Casca declarada na tag: <script src="js/esqueleto.js" data-casca="sidebar topbar">. Sem atributo, não espera casca.
  var me = d.currentScript || d.querySelector('script[src*="esqueleto.js"]');
  var cas = ' ' + ((me && me.getAttribute('data-casca')) || '') + ' ';
  var querSide = !mobile && cas.indexOf(' sidebar ') > -1, querTop = cas.indexOf(' topbar ') > -1;
  var casca = function () {
    var sb = d.querySelector('[data-kyon-shell="sidebar"]'), tb = d.querySelector('[data-kyon-shell="topbar"]');
    return (!querSide || (sb && sb.offsetWidth >= 72)) && (!querTop || (tb && tb.offsetHeight === 64));
  };
  var waiting = false;
  window.kyonPronto = function () {
    if (waiting || gone) return; waiting = true;
    var fontsOk = !d.fonts || d.fonts.status === 'loaded', last = '', still = 0;
    if (!fontsOk) d.fonts.ready.then(function () { fontsOk = true; });
    var tick = function () {
      if (gone) return;
      var s = sig(); still = s === last ? still + 1 : 0; last = s;
      if (fontsOk && casca() && still >= 8 && performance.now() - t0 >= 250) return out();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  setTimeout(out, 3000);
  var mount = function () {
    if (gone || el) return;
    el = d.createElement('div');
    el.className = 'kyon-sk'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html;
    (d.body || d.documentElement).appendChild(el);
  };
  // O helmet ainda não montou o <link> da tela: carrega o app-base.css antes e só monta com a forma pronta.
  var ready = function () { d.body ? mount() : d.addEventListener('DOMContentLoaded', mount); };
  var has = [].some.call(d.styleSheets, function (s) { try { return /css\/app-base\.css/.test(s.href || '') && s.cssRules.length > 0; } catch (e) { return false; } });
  if (has) return ready();
  lk = d.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'css/app-base.css'; lk.setAttribute('data-kyon-sk', '');
  lk.onload = ready; lk.onerror = function () { lk.remove(); lk = null; };
  (d.head || d.documentElement).appendChild(lk);
})();
