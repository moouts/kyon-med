// Esqueleto de carregamento. A forma vive em css/app-base.css (.kyon-sk); aqui só o HTML e o tempo.
// Duas formas:
// - Planta da tela (a partir da segunda visita): ao sair, o esqueleto mede a tela pronta (caixas com fundo ou borda, ícones,
//   imagens, linhas de texto) e guarda no localStorage (kyon-sk:<tela>|<casca>|<largura>). Na próxima carga desenha exatamente essa planta, no
//   mesmo lugar e tamanho, e a troca para a tela pronta não tem degrau. Só vale com a mesma largura, altura e casca (trilho/abas).
// - Genérica (primeira visita ou janela de outro tamanho): topo de 64px, trilho de 72px no navegador do computador ou barra de
//   abas no celular, tablet/iPad e app instalado; cabeçalho a 24px do topo e coluna de até 1600px com 32px de margem, como as telas.
// A aba acesa é a que a pessoa acabou de tocar (sessionStorage, gravado pelo Topbar) ou, sem isso, a da própria tela.
// Mín. 250ms, máx. 3000ms (10s se a casca ou um componente importado ainda estiver baixando); sai com a casca montada e o layout parado (sai também por CSS se os timers morrerem). Saída: opacity .2s, sem deslocamento.
(function () {
  if (window.kyonEsqueleto !== undefined) return;
  var d = document, t0 = performance.now(), gone = false, el = null, lk = null;
  var W = window.innerWidth, H = window.innerHeight, mobile = W < 768;
  // mesma regra de js/tema.js (kyonAbas), que pode ainda não ter carregado: barra de abas no celular, tablet/iPad e app instalado; trilho no navegador do computador
  var abas = (function () {
    if (window.kyonAbas) return window.kyonAbas(W);
    if (W < 1024) return true;
    try { var q = new URLSearchParams(location.search).get('shell'); if (q === 'abas' || q === 'trilho') return q === 'abas'; var f = sessionStorage.getItem('kyon-shell'); if (f) return f === 'abas'; } catch (e) {}
    var mm = function (m) { return !!(window.matchMedia && window.matchMedia(m).matches); };
    return W < 1024 || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '')) || mm('(pointer: coarse)') || mm('(display-mode: standalone)') || mm('(display-mode: window-controls-overlay)');
  })();
  // app do Mac e do Windows (barra de abas a partir de 1024px, com mouse): layout do computador (js/tema.js, kyonApp)
  var app = window.kyonApp ? window.kyonApp(W) : (abas && W >= 1024 && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '')) && !(window.matchMedia && matchMedia('(pointer: coarse)').matches));
  var me = d.currentScript || d.querySelector('script[src*="esqueleto.js"]');
  // Casca declarada na tag: <script src="js/esqueleto.js" data-casca="sidebar topbar">. "sidebar" ficou da época do trilho e é ignorado.
  var cas = ' ' + ((me && me.getAttribute('data-casca')) || '') + ' ';
  var querTop = cas.indexOf(' topbar ') > -1;
  // "sem-trilho": tela que troca a barra lateral do computador por um painel próprio (Rede Neural); o esqueleto não desenha o trilho
  var semTrilho = cas.indexOf(' sem-trilho ') > -1;
  // "sem-faixa": tela sem topo e sem a faixa branca atrás da barra lateral (Sala de Telemedicina, vídeo até o alto): o trilho do esqueleto
  // não pinta a faixa de 64px e a genérica não desenha topo nem corpo de Dashboard
  var semFaixa = cas.indexOf(' sem-faixa ') > -1;
  var b = function (cls, style) { return '<i class="kyon-sk__b ' + cls + '"' + (style ? ' style="' + style + '"' : '') + '></i>'; };
  var LOGO = 'marca/kyon-simbolo-azul.png?v=20261121c';

  // aba acesa: mesma ordem do Topbar (ABAS); o Topbar grava o índice ao tocar numa aba
  var tela = decodeURIComponent(location.pathname.split('/').pop() || '').normalize('NFC').replace(/\.dc\.html$/, '');
  var ABA = { 'Dashboard Clínica': 0, 'Gestor Dashboard': 0, 'Painel Administrativo': 0, 'Paciente': 0, 'Agenda': 1, 'Policlínicas': 1, 'Policlínica': 1, 'Oncologia': 1,
    'CRM WhatsApp': 2, 'WhatsApp': 2, 'Atendimentos': 2, 'Planos e Slots': 2, 'Oncologia Triagem': 2, 'Pacientes': 3, 'Ficha do Paciente': 3, 'Prontuário': 3, 'Agente da Plataforma': 3 };
  var atual = tela in ABA ? ABA[tela] : 4, tocou = false;
  try {
    var g = JSON.parse(sessionStorage.getItem('kyon-aba') || 'null');
    if (g && Date.now() - g.t < 5000 && g.tela === tela) { tocou = g.i !== atual; atual = g.i; }
  } catch (e) {}

  // uma planta por tela, casca e largura: abrir a mesma tela no computador não apaga a do celular (sem isso, a outra largura caía
  // na genérica, com a cara do Dashboard, e parecia o esqueleto de outra tela)
  var CHAVE = 'kyon-sk:' + tela + '|' + (abas ? 'abas' : 'trilho') + '|' + W, VERSAO = 23;
  var planta = null;
  try { localStorage.removeItem('kyon-sk:' + tela); } catch (e) {}   // chave antiga, de uma planta só por tela
  try {
    var p = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (p && p.v === VERSAO && p.W === W && (p.H === H || abas) && p.abas === abas && p.top === querTop) planta = p;
  } catch (e) {}
  // tocou numa aba diferente da que a tela acende: a planta traria a aba antiga acesa; a genérica acende a tocada
  if (tocou && abas) planta = null;

  // ---------- planta medida ----------
  var px = function (n) { return n + 'px'; };
  // dy: deslocamento vertical da camada (a presa ao rodapé guarda a distância até a base e volta com a altura de agora)
  var desenharPlanta = function (p, dy) {
    var h = ''; dy = dy || 0; if (!p) return h;
    // caixas: 0 superfície, 1 tinta (botão, chip, item aceso), 2 só borda, 3 fio. Todo fio do esqueleto sai em --line, o tom mais claro: nada de traço escuro
    p.c.forEach(function (c) {
      var pos = 'left:' + px(c[0]) + ';top:' + px(c[1] + dy) + ';width:' + px(c[2]) + ';height:' + px(c[3]) + ';border-radius:' + px(c[4]);
      var bd = c[6] ? ['top', 'right', 'bottom', 'left'].map(function (s, i) { return c[6] & (1 << i) ? 'border-' + s + ':1px solid var(--line);' : ''; }).join('') : '';
      // card branco com fio e sombra (--sombra-card) nasce igual
      // "position" no começo do style: a regra do fio do card ([style*="var(--sombra-card"] em css/app-base.css) põe position:relative em quem não começa assim, e os cards empilhavam um embaixo do outro
      if (c[5] === 0) h += '<i class="kyon-sk__c" style="position:absolute;' + pos + ';background:var(--surface);' + bd + (c[9] ? 'box-shadow:var(--sombra-card);' : '') + '"></i>';
      else if (c[5] === 1) h += '<i class="kyon-sk__b kyon-sk__c" style="' + pos + ';--sk-c:var(--' + (c[7] ? 'ice' : 'ice-2') + ');' + bd + '"></i>';
      else if (c[5] === 2) h += '<i class="kyon-sk__c" style="' + pos + ';' + (bd || 'border:1px solid var(--line);') + '"></i>';
      else h += '<i class="kyon-sk__c" style="' + pos + ';background:var(--line)"></i>';
    });
    // imagens: as da marca são o próprio arquivo, no mesmo tamanho; as outras (foto, avatar) viram bloco
    p.m.forEach(function (m) {
      if (m[5]) h += '<img class="kyon-sk__c" src="' + m[5] + '" alt="" width="' + m[6] + '" height="' + m[7] + '" style="left:' + px(m[0]) + ';top:' + px(m[1] + dy) + ';width:' + px(m[2]) + ';height:' + px(m[3]) + ';max-width:none">';
      else h += '<i class="kyon-sk__b kyon-sk__c" style="left:' + px(m[0]) + ';top:' + px(m[1] + dy) + ';width:' + px(m[2]) + ';height:' + px(m[3]) + ';border-radius:' + px(m[4]) + ';--sk-c:var(--' + (m[8] ? 'ice' : 'ice-2') + ')"></i>';
    });
    // ícones e linhas de texto: barra arredondada no lugar exato
    p.i.concat(p.t).forEach(function (t) {
      h += '<i class="kyon-sk__b kyon-sk__c" style="left:' + px(t[0]) + ';top:' + px(t[1] + dy) + ';width:' + px(t[2]) + ';height:' + px(t[3]) + ';border-radius:' + px(t[4]) + ';--sk-c:var(--' + (t[5] ? 'ice' : 'ice-2') + ')"></i>';
    });
    return h;
  };

  // ---------- genérica ----------
  var topo, corpo, barra = '', trilho = '';
  if (mobile) {
    topo = '<div class="kyon-sk__top"><img src="' + LOGO + '" alt="" width="34" height="24">' +
      '<span class="kyon-sk__dir" style="gap:4px"><span class="kyon-sk__icone">' + b('') + '</span><span class="kyon-sk__icone">' + b('') + '</span></span></div>';
  } else {
    // app (barra de abas) com topo largo: o símbolo abre o topo, antes da busca, como no Topbar
    topo = '<div class="kyon-sk__top' + (abas || semTrilho ? '' : ' kyon-sk__top--trilho') + '">' + (abas && querTop ? '<img src="' + LOGO + '" alt="" width="34" height="24" style="margin-right:4px">' : '') + b('kyon-sk__busca') + '<span class="kyon-sk__dir">' + b('kyon-sk__sino') + '<i class="kyon-sk__fio"></i>' +
      (W >= 1000 ? b('kyon-sk__pilula') : b('kyon-sk__pilula', 'width:171px')) + '<span class="kyon-sk__conta">' + b('kyon-sk__avatar') +
      // tablet/iPad e apps: o topo mostra o nome curto da clínica e o nome de quem está logado (sem o CRM), como no Topbar
      (W >= 1180 ? '<span class="kyon-sk__nome">' + b('kyon-sk__l', 'width:81px;height:10px') + b('kyon-sk__l', 'width:186px;height:9px') + '</span>' : '<span class="kyon-sk__nome">' + b('kyon-sk__l', 'width:81px;height:10px') + b('kyon-sk__l', 'width:70px;height:9px') + '</span>') + b('kyon-sk__seta') + '</span></span></div>';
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
  // Rede Neural (primeira visita): a forma dela, não a do Dashboard. Sem topo no celular e no computador; painel de conversas no vidro
  // (com trilho ou a partir de 1180px), cabeçalho da conversa, uma resposta e, embaixo, a caixa (50px, canto 20) e as sugestões (40px)
  if (tela === 'Medical AI') {
    // símbolo azul no claro e branco no escuro, os dois arquivos originais
    var simb = '<img data-tema="claro" src="' + LOGO + '" alt="" width="314" height="221"><img data-tema="escuro" src="marca/kyon-simbolo-branco.png?v=20261121c" alt="" width="314" height="221">';
    var iaFixo = !mobile, l2 = function (a, c) { return '<span class="kyon-sk__iaitem">' + b('kyon-sk__l', 'width:' + a + '%;height:11px') + b('kyon-sk__l', 'width:' + c + '%;height:9px') + '</span>'; };
    var iaNav = !iaFixo ? '' : '<div class="kyon-sk__ianav"><span class="kyon-sk__iamarca">' + simb + '' + b('kyon-sk__l', 'width:104px;height:13px') + '</span>' +
      '<span class="kyon-sk__iabtns">' + b('kyon-sk__ianova') + b('kyon-sk__iaq') + '</span><span class="kyon-sk__ialista">' +
      b('kyon-sk__iagrupo') + l2(86, 44) + l2(78, 30) + b('kyon-sk__iagrupo', 'width:72px') + l2(82, 34) + l2(74, 22) + l2(80, 30) + b('kyon-sk__iagrupo', 'width:52px') + l2(84, 20) + l2(70, 36) +
      '</span><span class="kyon-sk__iape">' + (abas ? '' : '<span class="kyon-sk__iarow">' + b('kyon-sk__ico') + b('kyon-sk__l', 'width:150px;height:11px') + '</span>') + '<span class="kyon-sk__iarow">' + b('kyon-sk__ico') + b('kyon-sk__l', 'width:40px;height:11px') + '</span></span></div>';
    var sug = '';
    [133, 170, 106, 124, 113].forEach(function (x) { sug += b('kyon-sk__iasug', 'width:' + x + 'px'); });
    corpo = '<div class="kyon-sk__ia">' + iaNav + '<div class="kyon-sk__iacol">' + (abas && !mobile && !app ? topo : '') +
      '<div class="kyon-sk__iain"><span class="kyon-sk__iacab">' + simb + '' + b('kyon-sk__l', 'width:' + (mobile ? 150 : 180) + 'px;height:14px') + b('kyon-sk__iabeta') + '</span>' +
      b('kyon-sk__l', 'width:' + (mobile ? 200 : 240) + 'px;height:12px;margin-top:22px') +
      '<span class="kyon-sk__iarow" style="margin-top:44px">' + b('kyon-sk__ico', 'width:18px;height:13px;border-radius:4px') + b('kyon-sk__l', 'width:130px;height:9px') + '</span>' +
      b('kyon-sk__l', 'width:92%;height:12px;margin-top:18px') + b('kyon-sk__l', 'width:38%;height:12px;margin-top:16px') +
      '<span class="kyon-sk__iacard">' + b('kyon-sk__l', 'width:120px;height:12px') + '<span class="kyon-sk__iacx">' + b('kyon-sk__l', 'width:46%;height:11px') + b('kyon-sk__l', 'width:62%;height:9px') + '<i class="kyon-sk__iafio"></i>' + b('kyon-sk__l', 'width:40%;height:11px') + b('kyon-sk__l', 'width:58%;height:9px') + '</span>' + b('kyon-sk__l', 'width:70%;height:9px') + '</span>' +
      '<span class="kyon-sk__iaesp"></span><span class="kyon-sk__iacaixa"></span><span class="kyon-sk__iasugs">' + sug + '</span></div></div></div>';
    topo = '';
  }
  if (querTop && !abas && !semTrilho) {
    // trilho igual ao da Sidebar, o mesmo em todas as telas (a planta não mede a barra): símbolo 28,42 × 20 em (23,92; 20);
    // itens de 48 × 44 em x 14 com ícone de 20 no meio; fixados em 64 e 110 (2px entre eles e a lista); fio no topo de cada grupo; Sair a 56px da base
    var Y = [64, 110, 179, 225, 271, 317, 363, 409, 478, 524, 570, 639, 685, 731, 800, 869, 915, 961, 1007];
    var ITEM = { 'Dashboard Clínica': 1, 'Consultas': 2, 'Pacientes': 3, 'Ficha do Paciente': 3, 'Prontuário': 3, 'Agenda': 4, 'Sala de Espera': 5, 'Telemedicina': 6, 'Telemedicina Sala': 6,
      'Análise de IA': 7, 'WhatsApp': 8, 'CRM WhatsApp': 9, 'Atendimentos': 10, 'Kyon Pay': 11, 'Faturamento': 12, 'Relatórios': 13, 'Formulários': 14, 'Chat da Equipe': 0 };
    var on = tela in ITEM ? ITEM[tela] : -1, limite = H - 68;
    trilho = '<div class="kyon-sk__trilho' + (semFaixa ? ' kyon-sk__trilho--sem-faixa' : '') + '"><img src="' + LOGO + '" alt="" width="31" height="22">';
    Y.forEach(function (y, k) { if (y + 44 <= limite) trilho += '<span class="kyon-sk__item' + (k === on ? ' is-atual' : '') + '" style="top:' + y + 'px">' + b('kyon-sk__ico') + '</span>'; });
    [166, 465, 626, 787].forEach(function (y) { if (y < limite) trilho += '<i class="kyon-sk__sep" style="top:' + y + 'px"></i>'; });
    trilho += '<span class="kyon-sk__item" style="top:' + (H - 56) + 'px">' + b('kyon-sk__ico') + '</span>';
    trilho += '</div>';
  } else if (querTop && abas) {
    barra = '<div class="kyon-sk__abas">';
    // largura de cada aba e do rótulo como na barra real (Início, Agenda, Conversas, Pacientes, Menu)
    var LA = [[48, 33], [56, 48], [74, 66], [69, 61], [48, 35]];
    for (var t = 0; t < 5; t++) barra += '<span class="kyon-sk__aba' + (t === atual ? ' is-atual' : '') + '" style="width:' + LA[t][0] + 'px">' + b('kyon-sk__ico') + b('kyon-sk__l', 'width:' + LA[t][1] + 'px') + '</span>';
    barra += '</div>';
  }
  if (semFaixa) { topo = ''; corpo = ''; }
  // com trilho, a barra lateral é sempre a genérica, por cima da planta: igual em todas as telas
  var html = planta ? desenharPlanta(planta) + desenharPlanta(planta.s) + desenharPlanta(planta.f) + desenharPlanta(planta.b, H) + trilho : trilho + topo + corpo + barra;

  // ---------- medir a tela pronta ----------
  var cor = function (v) { var s = d.createElement('i'); s.style.color = v; s.style.display = 'none'; d.body.appendChild(s); var c = getComputedStyle(s).color; s.remove(); return c; };
  var transparente = function (c) { return !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c); };
  var MOTION = '[data-rv],[data-tfa],[data-tx]';
  var medir = function () {
    try {
      if (!d.body || window.innerWidth !== W || window.innerHeight !== H) return;
      var se = d.scrollingElement || d.documentElement;
      if (se.scrollTop > 0) return;
      // barra lateral aberta (empurra ou cobre a tela): mede outra hora
      var tb = d.querySelector('[data-kyon-shell="topbar"]');
      if (querTop && !tb) return;
      if (!abas && !semTrilho && tb && Math.round(tb.getBoundingClientRect().left) !== 72) return;
      var hit = d.elementFromPoint(100, Math.round(H / 2));
      if (hit && hit.closest('[data-kyon-shell="sidebar"]')) return;
      var SF = cor('var(--surface)'), ICE = cor('var(--ice)'), HAIR = cor('var(--hair)');
      // três camadas, na ordem em que a tela empilha: o fluxo, o que gruda (sticky: topo, coluna de horas) e o que é fixo (barra de abas), que cobre o que passa por baixo
      var nova = function () { return { c: [], m: [], i: [], t: [] }; };
      var B = nova(), S = nova(), F = nova(), FB = nova(), n = 0;
      var clipa = function (a, c) { var x = Math.max(a[0], c[0]), y = Math.max(a[1], c[1]), r = Math.min(a[0] + a[2], c[0] + c[2]), bt = Math.min(a[1] + a[3], c[1] + c[3]); return r - x > 0.5 && bt - y > 0.5 ? [x, y, r - x, bt - y] : null; };
      var raio = function (cs, w, h) { return Math.round(Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2)); };
      var R = Math.round;
      var andar = function (e, clip, dx, dy, emSf, emTinta, A) {
        if (++n > 4000) return;
        if (e.classList && e.classList.contains('kyon-sk')) return;
        // trilho do computador: fica de fora da planta, o esqueleto desenha o genérico (o mesmo em todas as telas)
        if (!abas && e.getAttribute('data-kyon-shell') === 'sidebar') return;
        if (e.hasAttribute('data-kyon-tour') || e.getAttribute('role') === 'tooltip' || e.id === 'kyon-tour') return;
        var cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        if (cs.opacity === '0' && !e.matches(MOTION)) return;
        // entrada do motion.js (translate) ainda andando: mede onde vai assentar
        var tr = cs.translate;
        if (tr && tr !== 'none') {
          var q = tr.split(' ');
          var tx = q[0] || '0', ty = q[1] || '0';
          dx += /%$/.test(tx) ? parseFloat(tx) * e.offsetWidth / 100 : parseFloat(tx) || 0;
          dy += /%$/.test(ty) ? parseFloat(ty) * e.offsetHeight / 100 : parseFloat(ty) || 0;
        }
        if (cs.position === 'fixed') clip = [0, 0, W, H];
        if (cs.position === 'sticky' && A === B) A = S;
        else if (cs.position === 'fixed') A = F;
        // fixo no rodapé (barra de abas): guarda em relação à base, para valer com outra altura de janela (barra do navegador do celular)
        if (cs.position === 'fixed') { var rb = e.getBoundingClientRect(); if (rb.bottom >= H - 1 && rb.top >= H / 2) { A = FB; dy += H; clip = [0, -H, W, H]; } }
        var r = e.getBoundingClientRect(), box = [r.left - dx, r.top - dy, r.width, r.height];
        var vis = clipa(box, clip), tag = e.tagName;
        if (vis && r.width >= 1 && r.height >= 1) {
          var bg = cs.backgroundColor, temBg = !transparente(bg);
          var bw = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat);
          var bc = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
          var mask = 0, hair = 0;
          for (var k = 0; k < 4; k++) if (bw[k] >= 1 && cs['border' + ['Top', 'Right', 'Bottom', 'Left'][k] + 'Style'] !== 'none' && !transparente(bc[k])) { mask |= 1 << k; if (bc[k] === HAIR) hair = 1; }
          if (tag === 'IMG' || tag === 'IMAGE-SLOT' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'PICTURE') {
            if (!emTinta && A.m.length < 80) {
              var src = tag === 'IMG' && /marca\//.test(e.getAttribute('src') || '') ? e.getAttribute('src') : '';
              A.m.push([+box[0].toFixed(2), +box[1].toFixed(2), +box[2].toFixed(3), +box[3].toFixed(3), raio(cs, r.width, r.height), src, e.getAttribute('width') || '', e.getAttribute('height') || '', emSf ? 1 : 0]);
            }
            return;
          }
          if (tag === 'svg' || tag === 'SVG') {
            if (!emTinta && r.width <= 48 && r.height <= 48 && A.i.length < 200) A.i.push([R(vis[0]), R(vis[1]), R(vis[2]), R(vis[3]), Math.min(6, R(vis[2] / 2)), emSf ? 1 : 0]);
            return;
          }
          var fino = r.width <= 2 || r.height <= 2;
          if (temBg && emTinta) { /* dentro de botão ou chip pintado: o bloco já representa tudo */ }
          else if (temBg && A.c.length < 400) {
            if (fino) A.c.push([R(vis[0]), R(vis[1]), Math.max(1, R(vis[2])), Math.max(1, R(vis[3])), 0, 3, 0, 0, bg === HAIR ? 1 : 0]);
            // vidro (backdrop-filter: cabeçalho da CRM, barra de abas): vale como superfície, com o que tem dentro desenhado, não como um bloco de tinta
            else if (bg === SF || (cs.backdropFilter && cs.backdropFilter !== 'none' && r.width > 120)) { A.c.push([R(vis[0]), R(vis[1]), R(vis[2]), R(vis[3]), raio(cs, r.width, r.height), 0, mask, 0, hair, /inset/.test(cs.boxShadow) && r.width > 120 ? 1 : 0]); emSf = true; emTinta = false; }
            // linha selecionada de lista (fundo --ice, larga, com conteúdo): desenha o que tem dentro, como as outras linhas, não um bloco cheio
            else if (bg === ICE && r.width > 200 && r.height > 56 && e.children.length) { }
            else if (bg !== ICE || emSf) {
              // ícone desenhado por máscara (quadrado pintado de até 28px): canto de ícone, não quadrado seco
              var rr = raio(cs, r.width, r.height); if (r.width <= 28 && r.height <= 28) rr = Math.max(rr, Math.min(6, R(r.width / 2)));
              A.c.push([R(vis[0]), R(vis[1]), R(vis[2]), R(vis[3]), rr, 1, mask, emSf ? 1 : 0, hair]); emTinta = true;
            }
          } else if (mask && !fino && r.width >= 20 && r.height >= 20 && A.c.length < 400 && !emTinta) {
            A.c.push([R(vis[0]), R(vis[1]), R(vis[2]), R(vis[3]), raio(cs, r.width, r.height), 2, mask, 0, hair]);
          } else if (mask && A.c.length < 400 && !emTinta) {
            // fio feito de borda (topo, trilho, divisórias): uma linha de 1px no lado certo
            for (var s = 0; s < 4; s++) if (mask & (1 << s)) {
              var L = s === 3 ? box[0] : s === 1 ? box[0] + box[2] - 1 : box[0], Tt = s === 0 ? box[1] : s === 2 ? box[1] + box[3] - 1 : box[1];
              var lw = s % 2 ? 1 : box[2], lh = s % 2 ? box[3] : 1, f = clipa([L, Tt, lw, lh], clip);
              if (f) A.c.push([R(f[0]), R(f[1]), Math.max(1, R(f[2])), Math.max(1, R(f[3])), 0, 3, 0, 0, bc[s] === HAIR ? 1 : 0]);
            }
          }
        } else if (cs.overflow !== 'visible' && !vis) return;
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { clip = clipa(box, clip); if (!clip) return; }
        // texto direto deste elemento: uma barra por linha, da altura do miolo da letra
        var fs = parseFloat(cs.fontSize) || 16, alt = Math.max(6, R(fs * .72));
        for (var c = e.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 1) { andar(c, clip, dx, dy, emSf, emTinta, A); continue; }
          if (c.nodeType !== 3 || emTinta || !c.nodeValue.trim() || A.t.length >= 400 || cs.color === 'rgba(0, 0, 0, 0)') continue;
          var rg = d.createRange(); rg.selectNodeContents(c);
          var rs = rg.getClientRects();
          for (var j = 0; j < rs.length; j++) {
            var lr = rs[j]; if (lr.width < 3) continue;
            var y = lr.top - dy + (lr.height - alt) / 2, f2 = clipa([lr.left - dx, y, lr.width, alt], clip);
            if (!f2) continue;
            var ult = A.t[A.t.length - 1];
            // mesma linha, emendado (negrito no meio da frase): estica a barra anterior
            if (ult && Math.abs(ult[1] - R(f2[1])) <= 2 && ult[3] === R(f2[3]) && f2[0] - (ult[0] + ult[2]) < fs * .6 && f2[0] >= ult[0]) { ult[2] = R(f2[0] + f2[2] - ult[0]); continue; }
            A.t.push([R(f2[0]), R(f2[1]), R(f2[2]), R(f2[3]), R(alt / 2), emSf ? 1 : 0]);
          }
        }
      };
      andar(d.body, [0, 0, W, H], 0, 0, false, false, B);
      if (!B.c.length && !B.t.length) return;
      var json = JSON.stringify({ v: VERSAO, W: W, H: H, abas: abas, top: querTop, c: B.c, m: B.m, i: B.i, t: B.t, s: S, f: F, b: FB });
      try { localStorage.setItem(CHAVE, json); }
      catch (x) {
        // armazenamento cheio: descarta as outras plantas e guarda esta
        for (var k = localStorage.length - 1; k >= 0; k--) { var nk = localStorage.key(k); if (nk && nk.indexOf('kyon-sk:') === 0 && nk !== CHAVE) localStorage.removeItem(nk); }
        localStorage.setItem(CHAVE, json);
      }
    } catch (e) {}
  };

  window.kyonEsqueleto = true;
  // a tela nasce onde o esqueleto desenhou: a entrada do motion.js só acende (opacidade), sem subir; regra em css/app-base.css
  d.documentElement.classList.add('kyon-sk-entrada');
  var out = function (pronto) {
    if (gone) return; gone = true; window.kyonEsqueleto = false;
    setTimeout(function () { d.documentElement.classList.remove('kyon-sk-entrada'); }, 1800);
    // planta para a próxima carga: com a tela já de pé, antes do tour (1,6s) e sem pressa
    // saída pelo tempo-limite: só mede com a página carregada
    if (pronto === true || d.readyState === 'complete') setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 0); })(medir, { timeout: 1000 }); }, 350);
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
    // topo montado: 64px, ou zerado de propósito nas telas sem topo no celular (CRM, Medical AI)
    return !querTop || (tb && (tb.offsetHeight === 64 || !!tb.closest('[data-sem-topo="true"]')));
  };
  // componente importado ainda baixando (topo, barra lateral, blocos): o runtime desenha um marcador cinza no lugar; o esqueleto cobre até ele sumir
  var faltando = function () {
    var ps = d.querySelectorAll('.sc-placeholder');
    for (var i = 0; i < ps.length; i++) { var r = ps[i].getBoundingClientRect(); if (r.width && r.height && r.top < H && r.bottom > 0) return true; }
    return false;
  };
  var waiting = false;
  window.kyonPronto = function () {
    if (waiting || gone) return; waiting = true;
    var fontsOk = !d.fonts || d.fonts.status === 'loaded', last = '', still = 0;
    if (!fontsOk) d.fonts.ready.then(function () { fontsOk = true; });
    var tick = function () {
      if (gone) return;
      var s = sig(); still = s === last ? still + 1 : 0; last = s;
      if (fontsOk && casca() && !faltando() && still >= 8 && performance.now() - t0 >= 250) return out(true);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  // 3s de costume; com a casca ou um componente ainda chegando (rede lenta), espera até 10s
  var prazo = function () { if (gone) return; if ((!casca() || faltando()) && performance.now() - t0 < 10000) return setTimeout(prazo, 200); out(); };
  setTimeout(prazo, 3000);
  var mount = function () {
    if (gone || el) return;
    el = d.createElement('div');
    el.className = 'kyon-sk' + (planta ? ' kyon-sk--planta' : trilho ? ' kyon-sk--trilho' : ''); el.setAttribute('aria-hidden', 'true'); el.innerHTML = html;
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
