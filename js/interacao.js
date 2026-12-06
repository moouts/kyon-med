// Kyon Med · microinterações. Carregado pelo js/tema.js em todas as telas.
// Retorno ao toque em tudo que é clicável, sem mexer em layout: só a propriedade `scale` (individual, não briga com o
// transform de quem já anima) via WAAPI, nada de margem, tamanho ou posição.
// - Aperta ao encostar (120ms) e volta com uma mola curta ao soltar (280ms). Quanto maior o alvo, menor o afundamento:
//   ícone .94, botão .96, cartão .98, faixa larga .99; acima de 720px de largura não mexe.
// - Desiste se o dedo andar mais de 8px (é rolagem), se o alvo for arrastável ou estiver desabilitado.
// - Teclado: Enter ou Espaço num botão dá o mesmo pulso.
// - Pula quem já tem retorno próprio: :active com transform/scale nas folhas de estilo (style-active das telas),
//   abas da barra (data-aba, data-on), campos de texto e [data-no-press].
// - prefers-reduced-motion: nada.
(function () {
  if (window.kyonInteracao) return;
  window.kyonInteracao = true;
  var d = document;
  if (!('scale' in d.documentElement.style) || !Element.prototype.animate) return;
  var calmo = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var ALVO = 'button, a[href], [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], summary';
  var FORA = '[data-aba], [data-on], [draggable="true"], [data-no-press], [aria-disabled="true"], :disabled, input, textarea, select, [contenteditable="true"]';
  var ENTRA = 'cubic-bezier(.2,.7,.2,1)', MOLA = 'cubic-bezier(.3,1.4,.5,1)';

  // seletores que já afundam no :active (o runtime das telas cria folhas depois: refaz quando o número de folhas muda)
  var proprios = [], folhas = -1;
  function ler(regras) {
    for (var i = 0; i < regras.length; i++) {
      var r = regras[i];
      if (r.cssRules && !r.selectorText) { ler(r.cssRules); continue; }
      if (r.selectorText && r.selectorText.indexOf(':active') > -1 && /transform|scale/.test(r.style.cssText)) {
        r.selectorText.split(',').forEach(function (s) { if (s.indexOf(':active') > -1) proprios.push(s.replace(/:active/g, '').trim() || '*'); });
      }
    }
  }
  function jaAfunda(el) {
    if (d.styleSheets.length !== folhas) {
      folhas = d.styleSheets.length; proprios = [];
      for (var i = 0; i < d.styleSheets.length; i++) { try { ler(d.styleSheets[i].cssRules); } catch (e) {} }
    }
    for (var k = 0; k < proprios.length; k++) { try { if (el.matches(proprios[k])) return true; } catch (e) {} }
    return false;
  }
  function alvo(t) {
    var el = t && t.closest ? t.closest(ALVO) : null;
    if (!el || el.closest(FORA)) return null;
    if (getComputedStyle(el).display === 'inline') return null;   // link no meio do texto: transform não vale para inline
    if (jaAfunda(el)) return null;
    return el;
  }
  function fundo(el) {
    var r = el.getBoundingClientRect(), m = Math.max(r.width, r.height);
    if (r.width > 720 || !r.width) return 0;
    return m <= 56 ? .94 : m <= 160 ? .96 : m <= 360 ? .98 : .99;
  }
  function escalaAgora(el) { var s = getComputedStyle(el).scale; return !s || s === 'none' ? '1' : s.split(' ')[0]; }

  var cur = null, anim = null, x0 = 0, y0 = 0;
  function soltar() {
    if (!cur) return;
    var el = cur, a = anim, s = escalaAgora(el);
    cur = anim = null;
    if (a) a.cancel();
    el.animate([{ scale: s }, { scale: '1' }], { duration: 280, easing: MOLA });
  }
  d.addEventListener('pointerdown', function (e) {
    if (calmo.matches || e.button > 0 || cur) return;
    var el = alvo(e.target), f = el && fundo(el);
    if (!f) return;
    cur = el; x0 = e.clientX; y0 = e.clientY;
    anim = el.animate([{ scale: '1' }, { scale: String(f) }], { duration: 120, easing: ENTRA, fill: 'forwards' });
  }, true);
  d.addEventListener('pointermove', function (e) { if (cur && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 8) soltar(); }, { capture: true, passive: true });
  ['pointerup', 'pointercancel', 'dragstart', 'contextmenu'].forEach(function (n) { d.addEventListener(n, soltar, true); });
  window.addEventListener('blur', soltar);
  window.addEventListener('pagehide', soltar);

  d.addEventListener('keydown', function (e) {
    if (calmo.matches || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    var el = alvo(e.target);
    if (!el || el !== e.target || el.tagName === 'A' && e.key === ' ') return;
    var f = fundo(el);
    if (f) el.animate([{ scale: '1' }, { scale: String(f), offset: .35 }, { scale: '1' }], { duration: 300, easing: ENTRA });
  }, true);
})();
