// Ícone antes do texto nos badges de status (mesmo padrão da Agenda de hoje no Dashboard).
// Badge marcado com data-badge; o ícone é o ::before do próprio badge, via --bi.
(function () {
  if (window.__kyonBadges) return;
  window.__kyonBadges = 1;
  var MAP = [
    [/cancel|recus|negad|falt|vencid|expirad|erro|falh|bloque|inativ|desconect|glosa|estorn|reprov|offline|sem conex|inadimpl|devolv/i, 'circle-x'],
    [/sem confirm|não confirm|aguard|pendent|atras|análise|analise|revis|vence |vence$|expira |baixo|crític|critic|atenção|parcial|incomplet/i, 'circle-alert-badge'],
    [/conclu|finaliz|confirm|pago|paga$|aprovad|ativ|conectad|enviad|em dia|válid|valid|recebid|liberad|assinad|emitid|publicad|disponív|online|ok$/i, 'circle-check-badge'],
    [/em atendimento|atendendo/i, 'estrela-medica'],
    [/sala de espera|na espera|esperando/i, 'armchair'],
    [/teleconsulta|vídeo|video/i, 'video'],
    [/agendad|marcad/i, 'calendar-check'],
    [/novo|nova|beta/i, 'sparkles']
  ];
  // negação de um estado de sucesso ("Não pago", "Inválido", "Indisponível", "Desativado"): é perigo, não sucesso
  var NEG = /(^|\s)(não|nao)\s|^(in|des)(válid|valid|disponív|disponiv|ativ|abilit|conect)/i;
  function pick(t) {
    for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(t)) return MAP[i][1] === 'circle-check-badge' && NEG.test(t) ? 'circle-x' : MAP[i][1];
    return 'dot';
  }
  function apply() {
    var els = document.querySelectorAll('[data-badge]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], t = (el.textContent || '').trim();
      var ic = el.getAttribute('data-badge-ic') || pick(t);
      // a tela pode reescrever o style do badge sem mudar o texto: refaz se o --bd sumiu ou o ícone mudou
      if (el.__bt === t && el.__bic === ic && el.style.getPropertyValue('--bd')) continue;
      el.__bt = t; el.__bic = ic;
      // ícone cheio (preenchido) quando existe, na cor do texto
      el.style.setProperty('--bi', 'url(' + (window.kyonIconeCheio ? window.kyonIconeCheio(ic) : window.kyonIcone ? window.kyonIcone(ic) : 'icones/' + ic + '.svg') + ')');
      el.style.setProperty('--bd', 'block');
      el.style.setProperty('--bpl', /^circle-/.test(ic) ? '7px' : '10px');
    }
  }
  var q = 0;
  function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; apply(); }); }
  function start() { apply(); new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
