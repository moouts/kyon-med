// Kyon Med usa sempre o tema claro. O tema escuro existe só no Kyon Agents (data-theme="dark" na raiz dele).
document.documentElement.setAttribute('data-theme', 'light');
window.kyonTema = function () {};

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
// ?shell=abas ou ?shell=trilho força um dos dois nesta aba (para conferir o app sem instalar).
window.kyonAbas = function (w) {
  if (w == null) w = window.innerWidth;
  var f = null;
  try { var q = new URLSearchParams(location.search).get('shell'); if (q === 'abas' || q === 'trilho') sessionStorage.setItem('kyon-shell', q); f = sessionStorage.getItem('kyon-shell'); } catch (e) {}
  if (f) return f === 'abas';
  var mm = function (m) { return !!(window.matchMedia && window.matchMedia(m).matches); };
  var ipad = navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '');
  return w < 1024 || ipad || mm('(pointer: coarse)') || mm('(display-mode: standalone)') || mm('(display-mode: window-controls-overlay)');
};
// Ícones: contorno é o padrão em toda a interface (icones/).
// O preenchido (icones/preenchido/) é sinal de estado: ponteiro sobre o item, item ativo ou selecionado.
// Só existe troca onde há hover ou seleção de verdade (barra lateral, abas, pílulas de filtro, ações de linha,
// barra de abas do telefone). Ali o ícone é desenhado em duas camadas do mesmo tamanho e só a opacidade anima.
// KYON_SOLIDOS lista os nomes que têm versão preenchida; os demais ficam de contorno também no estado.
window.KYON_SOLIDOS = ["armchair","battery-full","bell","bot","briefcase","briefcase-business","building-2","calendar-check","calendar-days","calendar-plus","calendar-sync","chart-column","circle-alert","circle-alert-badge","circle-check","circle-check-badge","circle-help","circle-x","clipboard-check","clipboard-list","compass","copy","currency","ellipsis","file-badge","file-check-2","file-down","file-key-2","file-spreadsheet","file-text","file-up","flask-conical","hard-drive","headset","heart-handshake","heart-pulse","hospital","house","image","info","key-round","layers","layout-dashboard","lock","megaphone","message-square-text","messages-square","mic","mic-off","notebook-pen","package","package-plus","palette","panel-left-close","panel-left-open","panel-right","panel-right-close","party-popper","pause","pencil","phone","phone-off","pin","pin-off","grip-vertical","pill","play","plug","pointer","printer","receipt-text","rede-neural","scale","scissors","screen-share","scroll","scroll-text","send","send-horizontal","settings","shield-alert","shield-check","signal","sparkles","square-pen","stethoscope","table","trash-2","triangle","user","user-plus","user-round","users","users-round","video","video-off","wallet"];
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
