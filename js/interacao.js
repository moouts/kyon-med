// Kyon Med · microinterações. Carregado pelo js/tema.js em todas as telas.
// Retorno ao toque em tudo que é clicável, sem mexer em layout: só a propriedade `scale` (individual, não briga com o
// transform de quem já anima) via WAAPI, nada de margem, tamanho ou posição.
// - Aperta ao encostar (120ms) e volta com uma mola curta ao soltar (280ms). Quanto maior o alvo, menor o afundamento:
//   ícone .94, botão .96, cartão .98, faixa larga .99; acima de 720px de largura não mexe.
// - Desiste se o dedo andar mais de 8px (é rolagem), se o alvo for arrastável ou estiver desabilitado.
// - Teclado: Enter ou Espaço num botão dá o mesmo pulso.
// - Pula quem já tem retorno próprio: :active com transform/scale nas folhas de estilo (style-active das telas),
//   abas da barra (data-aba, data-on), campos de texto e [data-no-press].
// - Toque (celular, iPad, tablet): o aperto espera 60ms para não piscar quando o dedo começa a rolar; toque mais rápido que isso
//   ganha um pulso curto ao soltar. O :hover das telas (style-hover) vira :active, porque no toque o hover fica preso depois do
//   toque; assim o mesmo realce aparece enquanto o dedo está em cima e some ao soltar. App do Mac e do Windows têm mouse: nada muda.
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
  // toque: :hover das folhas vira :active (refaz quando surgem folhas ou regras novas)
  var semHover = window.matchMedia ? window.matchMedia('(hover: none)') : { matches: false }, vistas = typeof WeakSet === 'function' ? new WeakSet() : null, conta = -1;
  function trocar(regras) {
    for (var i = 0; i < regras.length; i++) {
      var r = regras[i];
      if (r.cssRules && !r.selectorText) { trocar(r.cssRules); continue; }
      if (!r.selectorText || vistas.has(r)) continue;
      vistas.add(r);
      if (r.selectorText.indexOf(':hover') > -1) { try { r.selectorText = r.selectorText.replace(/:hover/g, ':active'); } catch (e) {} }
    }
  }
  function hoverDoToque() {
    if (!semHover.matches || !vistas) return;
    var n = 0, i;
    for (i = 0; i < d.styleSheets.length; i++) { try { n += d.styleSheets[i].cssRules.length; } catch (e) {} }
    if (n === conta) return;
    conta = n;
    for (i = 0; i < d.styleSheets.length; i++) { try { trocar(d.styleSheets[i].cssRules); } catch (e) {} }
    folhas = -1;   // os seletores mudaram: relê quem já afunda no :active
  }
  function escalaAgora(el) { var s = getComputedStyle(el).scale; return !s || s === 'none' ? '1' : s.split(' ')[0]; }

  var cur = null, anim = null, x0 = 0, y0 = 0, espera = 0, fCur = 1;
  function soltar(e) {
    if (!cur) return;
    var el = cur, a = anim, tocou = espera && e && e.type === 'pointerup';
    clearTimeout(espera); espera = 0;
    cur = anim = null;
    // toque rápido (antes do aperto começar): pulso curto, para o dedo sentir o botão
    if (tocou) { el.animate([{ scale: '1' }, { scale: String(fCur), offset: .4 }, { scale: '1' }], { duration: 260, easing: MOLA }); return; }
    if (!a) return;
    var s = escalaAgora(el);
    a.cancel();
    el.animate([{ scale: s }, { scale: '1' }], { duration: 280, easing: MOLA });
  }
  function cancelar() { if (!cur) return; clearTimeout(espera); espera = 0; var el = cur, a = anim; cur = anim = null; if (a) { var s = escalaAgora(el); a.cancel(); el.animate([{ scale: s }, { scale: '1' }], { duration: 200, easing: ENTRA }); } }
  d.addEventListener('pointerdown', function (e) {
    hoverDoToque();
    if (calmo.matches || e.button > 0 || cur) return;
    var el = alvo(e.target), f = el && fundo(el);
    if (!f) return;
    cur = el; fCur = f; x0 = e.clientX; y0 = e.clientY;
    var aperta = function () { espera = 0; if (cur === el) anim = el.animate([{ scale: '1' }, { scale: String(f) }], { duration: 120, easing: ENTRA, fill: 'forwards' }); };
    if (e.pointerType === 'touch') espera = setTimeout(aperta, 60); else aperta();
  }, true);
  // dedo andou mais de 8px: é rolagem, desiste sem pulso
  d.addEventListener('pointermove', function (e) { if (cur && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 8) cancelar(); }, { capture: true, passive: true });
  d.addEventListener('pointerup', soltar, true);
  ['pointercancel', 'dragstart', 'contextmenu'].forEach(function (n) { d.addEventListener(n, cancelar, true); });
  window.addEventListener('blur', cancelar);
  window.addEventListener('pagehide', cancelar);
  // o hover do toque já troca na carga, antes do primeiro toque
  if (semHover.matches) { setTimeout(hoverDoToque, 800); setTimeout(hoverDoToque, 3000); }

  d.addEventListener('keydown', function (e) {
    if (calmo.matches || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    var el = alvo(e.target);
    if (!el || el !== e.target || el.tagName === 'A' && e.key === ' ') return;
    var f = fundo(el);
    if (f) el.animate([{ scale: '1' }, { scale: String(f), offset: .35 }, { scale: '1' }], { duration: 300, easing: ENTRA });
  }, true);
})();

// Abas que rolam de lado (role=tablist): degradê nas bordas enquanto há abas escondidas daquele lado, para mostrar que
// dá para deslizar. Máscara no próprio trilho (não depende da cor do fundo); some quando tudo cabe ou na ponta.
(function () {
  if (window.kyonBordasAbas) return;
  window.kyonBordasAbas = true;
  var d = document;
  function bordas(el) {
    var max = el.scrollWidth - el.clientWidth, m = '';
    if (max > 2) {
      var l = el.scrollLeft > 2, r = el.scrollLeft < max - 2;
      m = 'linear-gradient(to right,' + (l ? 'transparent 0,#000 40px' : '#000 0') + ',' + (r ? '#000 calc(100% - 48px),transparent 100%' : '#000 100%') + ')';
    }
    if (el.__kb === m) return;
    el.__kb = m;
    el.style.webkitMaskImage = m; el.style.maskImage = m;
  }
  // celular: o trilho ignora a margem lateral da página (vai de uma borda da tela à outra, com o mesmo respiro por dentro),
  // para as abas e o degradê chegarem ao limite da tela. Só quando ele está na coluna da página (8 a 32px das duas bordas);
  // dentro de card ou já sangrando, fica como está. data-sem-sangria tira um trilho da regra.
  var SG = ['marginLeft', 'marginRight', 'paddingLeft', 'paddingRight', 'scrollPaddingLeft', 'scrollPaddingRight'];
  function sangra(el) {
    var w = window.innerWidth;
    if (el.__sg && el.__sgW === w) return;
    if (el.__sg) { for (var k = 0; k < SG.length; k++) el.style[SG[k]] = el.__sg[k]; el.__sg = null; }
    if (w >= 768 || el.hasAttribute('data-sem-sangria')) return;
    var r = el.getBoundingClientRect();
    if (!r.width) return;
    var L = Math.round(r.left), R = Math.round(w - r.right);
    if (L < 8 || L > 32 || R < 8 || R > 32) return;
    var cs = getComputedStyle(el);
    el.__sg = SG.map(function (k) { return el.style[k]; }); el.__sgW = w;
    el.style.marginLeft = (parseFloat(cs.marginLeft) - L) + 'px'; el.style.marginRight = (parseFloat(cs.marginRight) - R) + 'px';
    el.style.paddingLeft = (parseFloat(cs.paddingLeft) + L) + 'px'; el.style.paddingRight = (parseFloat(cs.paddingRight) + R) + 'px';
    el.style.scrollPaddingLeft = L + 'px'; el.style.scrollPaddingRight = R + 'px';
  }
  function todas() { var ls = d.querySelectorAll('[role="tablist"]'); for (var i = 0; i < ls.length; i++) { sangra(ls[i]); bordas(ls[i]); } }
  var pend = 0;
  function depois() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; todas(); }); }
  d.addEventListener('scroll', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('role') === 'tablist') bordas(t); }, true);
  window.addEventListener('resize', depois);
  function ligar() { todas(); if (window.MutationObserver) new MutationObserver(depois).observe(d.body, { childList: true, subtree: true }); }
  if (d.body) ligar(); else d.addEventListener('DOMContentLoaded', ligar);
  setTimeout(todas, 600); setTimeout(todas, 2000);
})();
