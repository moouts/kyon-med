// Tema claro ou escuro: segue o modo do dispositivo (prefers-color-scheme) até a pessoa escolher no menu da conta (Topbar).
// A escolha fica no localStorage (kyon-tema: 'claro' ou 'escuro'); sem escolha, troca junto com o sistema.
// kyonTema() devolve { modo: 'claro'|'escuro', escolhido: bool }; kyonTema('claro'|'escuro') fixa; kyonTema(null) volta a seguir o sistema.
// Cada troca dispara 'kyon-tema' na janela. Roda no <head>, antes de pintar.
(function () {
  var KEY = 'kyon-tema', raiz = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var escolha = function () { try { var v = localStorage.getItem(KEY); return v === 'claro' || v === 'escuro' ? v : null; } catch (e) { return null; } };
  var modo = function () { return escolha() || (mq && mq.matches ? 'escuro' : 'claro'); };
  var aplicar = function () {
    var m = modo();
    raiz.setAttribute('data-theme', m === 'escuro' ? 'dark' : 'light');
    raiz.style.colorScheme = m === 'escuro' ? 'dark' : 'light';
    try { window.dispatchEvent(new CustomEvent('kyon-tema', { detail: { modo: m, escolhido: !!escolha() } })); } catch (e) {}
  };
  aplicar();
  window.kyonTema = function (v) {
    if (v === undefined) return { modo: modo(), escolhido: !!escolha() };
    try { if (v === 'claro' || v === 'escuro') localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {}
    // troca sem transições piscando: desliga as transições de cor por um quadro
    var st = document.createElement('style'); st.textContent = '*,*::before,*::after{transition:none!important}';
    (document.head || raiz).appendChild(st);
    aplicar();
    requestAnimationFrame(function () { requestAnimationFrame(function () { st.remove(); }); });
    return { modo: modo(), escolhido: !!escolha() };
  };
  if (mq) { var seg = function () { if (!escolha()) aplicar(); }; if (mq.addEventListener) mq.addEventListener('change', seg); else if (mq.addListener) mq.addListener(seg); }
  // outra aba trocou o tema: acompanha
  window.addEventListener('storage', function (e) { if (e.key === KEY) aplicar(); });
})();

// Favicon: símbolo da Kyon (o mesmo da barra lateral) azul com o sistema em modo claro e branco com o sistema em modo escuro.
// favicon.svg traz os dois PNG originais de marca/ e escolhe pelo prefers-color-scheme; ao trocar o modo, a aba recarrega o ícone.
// Navegador sem favicon SVG (Safari) fica com o ícone do app (marca/icone-32.png).
(function () {
  var d = document, h = d.head || d.documentElement;
  if (!h) return;
  Array.prototype.forEach.call(d.querySelectorAll('link[rel~="icon"]'), function (l) { l.remove(); });
  var png = d.createElement('link'); png.rel = 'icon'; png.sizes = '32x32'; png.href = 'marca/icone-32.png?v=20261121c';
  var svg = d.createElement('link'); svg.rel = 'icon'; svg.type = 'image/svg+xml'; svg.sizes = 'any';
  var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  var por = function () { svg.href = 'favicon.svg?v=1' + (mq && mq.matches ? '&m=escuro' : ''); };
  por(); h.appendChild(png); h.appendChild(svg);
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', por); else if (mq.addListener) mq.addListener(por); }
})();

// Navegação do app: barra de abas (menu shell) no celular, no tablet/iPad (até 1023px ou tela de toque) e no app instalado
// do Mac e do Windows (PWA, display-mode standalone); no navegador do computador, de 1024px para cima, o trilho lateral.
// ?shell=abas ou ?shell=trilho força um dos dois nesta aba (para conferir o app sem instalar), só a partir de 1024px.
window.kyonAbas = function (w) {
  if (w == null) w = window.innerWidth;
  var f = null;
  try { var q = new URLSearchParams(location.search).get('shell'); if (q === 'abas' || q === 'trilho') sessionStorage.setItem('kyon-shell', q); f = sessionStorage.getItem('kyon-shell'); } catch (e) {}
  // no celular e no tablet (abaixo de 1024px) a barra de abas vale sempre: o trilho forçado não chega lá
  if (w < 1024) return true;
  if (f) return f === 'abas';
  var mm = function (m) { return !!(window.matchMedia && window.matchMedia(m).matches); };
  var ipad = navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '');
  return w < 1024 || ipad || mm('(pointer: coarse)') || mm('(display-mode: standalone)') || mm('(display-mode: window-controls-overlay)');
};
// App do Mac e do Windows (de 1024px para cima, com mouse): barra de abas no lugar do trilho, mas o layout das telas é o do computador.
// kyonTablet(w): barra de abas com layout de tablet (celular, tablet/iPad, tela de toque e janela do app abaixo de 1024px).
window.kyonApp = function (w) {
  if (w == null) w = window.innerWidth;
  if (w < 1024 || !window.kyonAbas(w)) return false;
  var mm = function (m) { return !!(window.matchMedia && window.matchMedia(m).matches); };
  var ipad = navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '');
  return !ipad && !mm('(pointer: coarse)');
};
window.kyonTablet = function (w) { return window.kyonAbas(w) && !window.kyonApp(w); };
// Ícones: contorno é o padrão em toda a interface (icones/).
// O preenchido (icones/preenchido/) é sinal de estado: ponteiro sobre o item, item ativo ou selecionado.
// Só existe troca onde há hover ou seleção de verdade (barra lateral, abas, pílulas de filtro, ações de linha,
// barra de abas do telefone). Ali o ícone é desenhado em duas camadas do mesmo tamanho e só a opacidade anima.
// KYON_SOLIDOS lista os nomes que têm versão preenchida; os demais ficam de contorno também no estado.
window.KYON_SOLIDOS = ["armchair","battery-full","bell","bot","briefcase","briefcase-business","building-2","calendar-check","calendar-days","calendar-plus","calendar-sync","estrela-medica","chart-column","circle-alert","circle-alert-badge","circle-check","circle-check-badge","circle-help","circle-x","clipboard-check","clipboard-list","compass","copy","currency","ellipsis","file-badge","file-check-2","file-down","file-key-2","file-spreadsheet","file-text","file-up","flask-conical","hard-drive","headset","heart-handshake","heart-pulse","hospital","house","image","info","key-round","layers","layout-dashboard","lock","megaphone","message-square-text","messages-square","mic","mic-off","notebook-pen","package","package-plus","palette","panel-left-close","panel-left-open","panel-right","panel-right-close","party-popper","pause","pencil","phone","phone-off","pin","pin-off","grip-vertical","pill","play","plug","pointer","printer","receipt-text","brilhos","rede-neural","scale","scissors","screen-share","scroll","scroll-text","send","send-horizontal","settings","shield-alert","shield-check","signal","sparkles","square-pen","stethoscope","table","trash-2","triangle","user","user-plus","user-round","users","users-round","video","video-off","carteira"];
window.kyonIcone = function (n) { return 'icones/' + n + '.svg'; };
window.kyonIconeCheio = function (n) {
  var b = String(n).replace(/^fino\//, '');
  return window.KYON_SOLIDOS.indexOf(b) >= 0 ? 'icones/preenchido/' + b + '.svg?v=2' : 'icones/' + n + '.svg';
};

// Tour guiado fora do Dashboard Clínica (que chama o tour.js por conta própria): "Refazer o tour" (?tour=perfil) nas telas de início
// de gestor, paciente e admin, e a continuação de um tour que trocou de tela (sessionStorage kyon-tour-andamento).
// Espera 1,6s, como o Dashboard, para o esqueleto sair e a entrada assentar; o tour.js retoma sozinho o que estiver em andamento.
(function () {
  var q = null, run = null;
  try { q = new URLSearchParams(location.search).get('tour'); run = sessionStorage.getItem('kyon-tour-andamento'); } catch (e) {}
  if (!q && !run) return;
  if (/Dashboard Cl[ií]nica/.test(decodeURIComponent(location.pathname).normalize('NFC'))) return;
  var me = document.currentScript, src = new URL('tour.js', me && me.src ? me.src : location.href.replace(/[^/]*$/, '') + 'js/').href;
  setTimeout(function () { import(src).then(function (t) { if (q && !t.pendente()) t.start(q, { forcar: true }); }).catch(function () {}); }, 1600);
})();

// Microinterações (retorno ao toque em botões e links, sem mexer em layout): js/interacao.js
(function () {
  if (window.kyonInteracao !== undefined) return;
  var me = document.currentScript, s = document.createElement('script');
  s.src = new URL('interacao.js', me && me.src ? me.src : location.href.replace(/[^/]*$/, '') + 'js/').href;
  s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();
