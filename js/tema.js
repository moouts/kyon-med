// Kyon Med usa sempre o tema claro. O tema escuro existe só no Kyon Agents (data-theme="dark" na raiz dele).
document.documentElement.setAttribute('data-theme', 'light');
window.kyonTema = function () {};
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
