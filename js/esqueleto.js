// Esqueleto de carregamento. A forma vive em css/app-base.css (.kyon-sk); aqui só o HTML e o tempo.
// Geometria igual ao shell atual: topo de 64px (compacto abaixo de 768: logo, busca e sino; largo: busca, sino, clínica e conta),
// barra de abas no rodapé, sem trilho. A aba acesa é a que a pessoa acabou de tocar (sessionStorage, gravado pelo Topbar)
// ou, sem isso, a da própria tela; assim a troca de aba continua do toque até a tela pronta.
// Mín. 250ms, máx. 3000ms; sai com a casca montada e o layout parado (sai também por CSS se os timers morrerem). Saída: opacity .2s, sem deslocamento.
(function () {
  if (window.kyonEsqueleto !== undefined) return;
  var d = document, t0 = performance.now(), gone = false, el = null, lk = null;
  var W = window.innerWidth, mobile = W < 768;
  var me = d.currentScript || d.querySelector('script[src*="esqueleto.js"]');
  // Casca declarada na tag: <script src="js/esqueleto.js" data-casca="sidebar topbar">. "sidebar" ficou da época do trilho e é ignorado.
  var cas = ' ' + ((me && me.getAttribute('data-casca')) || '') + ' ';
  var querTop = cas.indexOf(' topbar ') > -1;
  var b = function (cls, style) { return '<i class="kyon-sk__b ' + cls + '"' + (style ? ' style="' + style + '"' : '') + '></i>'; };

  // aba acesa: mesma ordem do Topbar (ABAS); o Topbar grava o índice ao tocar numa aba
  var tela = decodeURIComponent(location.pathname.split('/').pop() || '').normalize('NFC').replace(/\.dc\.html$/, '');
  var ABA = { 'Dashboard Clínica': 0, 'Gestor Dashboard': 0, 'Painel Administrativo': 0, 'Paciente': 0, 'Agenda': 1, 'Policlínicas': 1, 'Policlínica': 1, 'Oncologia': 1,
    'CRM WhatsApp': 2, 'WhatsApp': 2, 'Atendimentos': 2, 'Planos e Slots': 2, 'Oncologia Triagem': 2, 'Pacientes': 3, 'Ficha do Paciente': 3, 'Prontuário': 3, 'Agente da Plataforma': 3 };
  var atual = tela in ABA ? ABA[tela] : 4;
  try {
    var g = JSON.parse(sessionStorage.getItem('kyon-aba') || 'null');
    if (g && Date.now() - g.t < 5000 && g.tela === tela) atual = g.i;
  } catch (e) {}

  var topo, corpo, abas = '';
  if (mobile) {
    topo = '<div class="kyon-sk__top"><img src="marca/kyon-simbolo-azul.png?v=20261121c" alt="" width="34" height="24">' +
      '<span class="kyon-sk__dir">' + b('kyon-sk__bola', 'width:22px;height:22px') + '<span style="width:22px"></span>' + b('kyon-sk__bola', 'width:22px;height:22px') + '<span style="width:10px"></span></span></div>';
  } else {
    topo = '<div class="kyon-sk__top">' + b('kyon-sk__busca') + '<span class="kyon-sk__dir">' + b('kyon-sk__bola') + '<i class="kyon-sk__fio"></i>' +
      b('kyon-sk__pilula', W >= 1000 ? '' : 'width:72px') + '<span class="kyon-sk__conta">' + b('kyon-sk__avatar') +
      (W >= 1180 ? '<span class="kyon-sk__nome">' + b('kyon-sk__l', 'width:84px') + b('kyon-sk__l', 'width:150px;height:8px') + '</span>' : '') + '</span></span></div>';
  }
  // linhas de lista com larguras variadas, para não parecer carimbo
  var linhas = function (k, larg) {
    var h = '';
    for (var i = 0; i < k; i++) {
      var a = larg[i % larg.length];
      h += '<div class="kyon-sk__linha">' + b('kyon-sk__avatar') + '<span class="kyon-sk__txt2">' + b('kyon-sk__l', 'width:' + a[0] + '%;height:12px') + b('kyon-sk__l', 'width:' + a[1] + '%') + '</span>' + b('kyon-sk__selo') + '</div>';
    }
    return h;
  };
  var painel = function (lado, k) {
    return '<div class="kyon-sk__painel' + (lado ? ' kyon-sk__painel--lado' : '') + '"><div class="kyon-sk__ptop"><span class="kyon-sk__ptit">' +
      b('kyon-sk__l', 'width:' + (lado ? 130 : 170) + 'px;height:16px;border-radius:8px') + b('kyon-sk__l', 'width:' + (lado ? 100 : 120) + 'px') + '</span>' +
      (lado ? '' : '<span class="kyon-sk__chips">' + b('kyon-sk__chip') + b('kyon-sk__chip', 'width:96px') + b('kyon-sk__chip', 'width:72px') + '</span>') + '</div>' +
      linhas(k, lado ? [[58, 40], [46, 70], [64, 34], [52, 58]] : [[42, 26], [36, 48], [50, 30], [30, 40], [44, 22], [38, 52]]) + '</div>';
  };
  corpo = '<div class="kyon-sk__body"><div class="kyon-sk__head"><div class="kyon-sk__txt">' + b('kyon-sk__title') + b('kyon-sk__sub') + '</div>' +
    '<div class="kyon-sk__acoes">' + b('kyon-sk__btn kyon-sk__btn--claro') + b('kyon-sk__btn') + '</div></div>' +
    '<div class="kyon-sk__grade">' + painel(false, 7) + painel(true, 5) + '</div></div>';
  if (querTop) {
    abas = '<div class="kyon-sk__abas">';
    for (var t = 0; t < 5; t++) abas += '<span class="kyon-sk__aba' + (t === atual ? ' is-atual' : '') + '">' + b('kyon-sk__ico') + b('kyon-sk__l') + '</span>';
    abas += '</div>';
  }
  var html = topo + corpo + abas;

  window.kyonEsqueleto = true;
  var out = function () {
    if (gone) return; gone = true; window.kyonEsqueleto = false;
    if (!el) { if (lk) lk.remove(); return; }
    el.classList.add('is-saindo');
    setTimeout(function () { el.remove(); if (lk) lk.remove(); }, 260);
  };
  // Pronto ≠ estável: Topbar (dc-import) e a troca de fonte ainda mexem no layout depois do attach.
  // Sai só com fontes carregadas e geometria parada por 8 quadros (offset* ignora o transform das entradas).
  var sig = function () {
    var h = d.querySelector('h1'), s = d.scrollingElement || d.documentElement;
    return [s.scrollHeight, s.clientWidth, h ? h.offsetTop + ',' + h.offsetLeft + ',' + h.offsetWidth : '-'].join('|');
  };
  var casca = function () {
    var tb = d.querySelector('[data-kyon-shell="topbar"]');
    return !querTop || (tb && tb.offsetHeight === 64);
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
