// Kyon Med motion system.
// Princípio: o conteúdo nasce visível. Este arquivo só ACRESCENTA animação; nunca pode subtrair.
// - Nenhum CSS esconde nada sem html.motion-ok, e essa classe só entra depois que o observador foi registrado.
// - O JS só adiciona/remove classe (is-on, mo-run) e variáveis CSS (--rv, --rv-dur, --rv-ease). Nunca escreve opacity.
// - Botão de pânico: 1200ms depois do início, se algo à vista não estiver no estado final, sai motion-ok e tudo aparece.
// - Guarda contínua: qualquer elemento à vista sem is-on por mais de 700ms aparece sem animação.
// Atributos: data-rv (entrada de bloco; "2" = índice × 60ms, ".06" = segundos), data-tx (máscara de palavra),
// data-tfa (fade de apoio), data-bar, data-grow, data-draw, data-count, data-loop, data-wave,
// data-pop (item que surge por ação), data-flip="chave" (item que muda de lugar), data-pulse-once.
const SEL = '[data-rv],[data-tx],[data-tfa],[data-bar],[data-grow],[data-draw],[data-count]';
const E_IN = 'cubic-bezier(.2,.75,.15,1)', E_SOFT = 'cubic-bezier(.2,.7,.2,1)', E_MASK = 'cubic-bezier(.16,.84,.24,1)';
const MAX_LIVE = 12, PANIC_MS = 1200, MAX_DELAY = 400;
const sec = (v, def) => (v === '' || v == null ? def : +v) * 1000;
const rvDelay = v => (v === '' || v == null ? 0 : /^\d+$/.test(v) ? +v * 60 : +v * 1000);

const CSS = `
[data-rv],[data-tx],[data-tfa]{opacity:1;translate:none}
@media screen and (prefers-reduced-motion:no-preference){
html.motion-ok [data-rv]:not(.is-on){opacity:0!important;translate:0 24px!important}
html.motion-ok [data-tfa]:not(.is-on){opacity:0!important;translate:0 14px!important}
html.motion-ok [data-tx]:not(.is-on){translate:0 108%!important}
html.motion-ok [data-bar]:not(.is-on){scale:0 1!important}
html.motion-ok [data-grow]:not(.is-on){scale:1 0!important}
html.motion-ok [data-draw]:not([data-draw="off"]):not(.is-on){stroke-dashoffset:1!important}
html.motion-ok .mo-off{transition:none!important}
html.motion-ok .mo-run{transition-property:opacity,translate,scale,stroke-dashoffset!important;transition-duration:var(--rv-dur,700ms)!important;transition-delay:var(--rv,0ms)!important;transition-timing-function:var(--rv-ease,${E_IN})!important}
}`;
const injectCSS = () => {
  if (document.getElementById('kyon-motion-css')) return;
  const s = document.createElement('style');
  s.id = 'kyon-motion-css';
  s.textContent = CSS;
  document.head.appendChild(s);
};

let active = 0;
const html = () => document.documentElement;
const motionOk = () => html().classList.contains('motion-ok');
let tlSample = null;
const timelineAlive = () => {
  if (document.hidden) return false;
  const t = document.timeline && document.timeline.currentTime;
  if (t == null || (t === 0 && performance.now() > 500)) return false;
  const prev = tlSample; tlSample = { t, at: Date.now() };
  return !(prev && Date.now() - prev.at > 150 && t === prev.t);
};
const ready = () => { try { window.kyonPronto && window.kyonPronto(); } catch (e) {} };

export function prefersReduced() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function tween(duration, cb, done) {
  const t0 = performance.now();
  let raf;
  const step = now => {
    const p = Math.min(1, (now - t0) / duration);
    cb(1 - Math.pow(1 - p, 4));
    if (p < 1) raf = requestAnimationFrame(step); else done && done();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export function typeText(text, cb, cps = 55, done) {
  let i = 0;
  const id = setInterval(() => {
    if (document.hidden) return;
    i = Math.min(text.length, i + 2);
    cb(text.slice(0, i));
    if (i >= text.length) { clearInterval(id); done && done(); }
  }, 2000 / cps);
  return () => clearInterval(id);
}

// Reações avulsas (sem fill: se a animação falhar, o elemento fica no estado normal, visível)
let live = 0;
function run(el, frames, o) {
  if (!el || !el.animate || prefersReduced() || live >= MAX_LIVE) return null;
  live++;
  const a = el.animate(frames, o);
  const end = () => { live = Math.max(0, live - 1); };
  a.onfinish = end; a.oncancel = end;
  setTimeout(() => { if (a.playState !== 'finished') try { a.finish(); } catch (e) {} }, (o.delay || 0) + o.duration + 400);
  return a;
}
export const popIn = el => run(el, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 240, easing: E_SOFT });
export const pulseOnce = el => run(el, [{ boxShadow: '0 0 0 0 rgba(0,100,255,0)' }, { boxShadow: '0 0 0 8px rgba(0,100,255,.18)', offset: .3 }, { boxShadow: '0 0 0 0 rgba(0,100,255,0)' }], { duration: 2000, easing: E_SOFT });
export const shake = el => run(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(3px)', offset: .25 }, { transform: 'translateX(-3px)', offset: .75 }, { transform: 'translateX(0)' }], { duration: 180, easing: 'linear' });
export const flash = el => run(el, [{ backgroundColor: 'var(--new-bg)' }, { backgroundColor: 'transparent' }], { duration: 200, easing: 'linear' });
export const blinkWarn = el => run(el, [{ boxShadow: 'inset 0 0 0 2px var(--warn)' }, { boxShadow: 'inset 0 0 0 2px rgba(194,122,0,0)' }], { duration: 900, easing: E_SOFT });

// Número que conta uma vez por sessão
const countKey = k => 'kyon-count:' + location.pathname + ':' + k;
const counted = k => { try { return sessionStorage.getItem(countKey(k)) === '1'; } catch (e) { return false; } };
const markCounted = k => { try { sessionStorage.setItem(countKey(k), '1'); } catch (e) {} };

// contêiner de rolagem vertical mais próximo (raiz certa do observador)
const scrollerOf = el => {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && p.scrollHeight > p.clientHeight + 1) return p;
  }
  return null;
};

const timing = (el, clamp) => {
  const d = el.dataset;
  let delay, dur = 700, ease = E_IN, cap = clamp ? MAX_DELAY : 1200;
  if ('tx' in d) { delay = (+d.tx || 0) * 45; dur = 800; ease = E_MASK; }
  else if ('tfa' in d) { delay = sec(d.tfa, .35); ease = E_SOFT; }
  else if ('draw' in d) { delay = sec(d.draw, 0); dur = +d.drawDur || 1200; ease = E_SOFT; cap = 1200; }
  else if ('grow' in d) { delay = sec(d.grow, 0); dur = 900; ease = E_SOFT; cap = 1200; }
  else if ('bar' in d) { delay = sec(d.bar, 0); dur = 900; ease = E_SOFT; cap = 1200; }
  else delay = rvDelay(d.rv);
  return { delay: Math.max(0, Math.min(cap, delay || 0)), dur, ease };
};

export function attach(root, opts = {}) {
  const noop = { replay() {}, destroy() {}, pop: popIn, pulse: pulseOnce };
  const reduced = !!opts.reduced || prefersReduced();
  if (!root) { ready(); return noop; }

  const seen = new WeakSet(), done = new WeakSet(), pending = new Set();
  const loops = new Set(), flips = new Map(), ios = new Map();
  const timers = new Set();
  let booted = false, dead = false;
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

  const inView = el => {
    const r = el.getBoundingClientRect();
    if (!(r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth)) return false;
    if (r.width === 0 && r.height === 0) return false;
    const sc = el._sc;
    if (sc && sc.isConnected) { const s = sc.getBoundingClientRect(); return r.bottom > s.top && r.top < s.bottom; }
    return true;
  };

  // estado final; com animação só se o motor estiver de pé e o elemento estiver hoje escondido pelo CSS
  const on = (el, anim, clamp) => {
    done.add(el); pending.delete(el);
    if (el._io) { try { el._io.unobserve(el); } catch (e) {} el._io = null; }
    if (anim && !reduced && motionOk() && !el.classList.contains('is-on') && timelineAlive()) {
      const { delay, dur, ease } = timing(el, clamp);
      el.style.setProperty('--rv', delay + 'ms');
      el.style.setProperty('--rv-dur', dur + 'ms');
      el.style.setProperty('--rv-ease', ease);
      void getComputedStyle(el).opacity; // fixa o estado inicial antes da troca
      el.classList.add('mo-run', 'is-on');
      clearTimeout(el._moT);
      el._moEnd = Date.now() + delay + dur + 300;
      el._moT = setTimeout(() => finish(el), delay + dur + 300);
    } else el.classList.add('is-on');
  };
  // fim forçado: corta qualquer transição (inclusive congelada) e deixa o estado final
  const finish = el => {
    clearTimeout(el._moT); el._moEnd = 0;
    el.classList.add('is-on', 'mo-off'); el.classList.remove('mo-run');
    el.style.removeProperty('--rv'); el.style.removeProperty('--rv-dur'); el.style.removeProperty('--rv-ease');
    void getComputedStyle(el).opacity; // aplica o corte agora
    el.classList.remove('mo-off'); // devolve as transições próprias do elemento (hover etc.)
  };
  const settleAll = () => root.querySelectorAll(SEL).forEach(el => {
    if ('count' in el.dataset) return;
    if (!el.classList.contains('is-on')) { if (inView(el)) finish(el); return; }
    if (el._moEnd && Date.now() > el._moEnd) finish(el);
  });

  const playCount = el => {
    done.add(el); pending.delete(el);
    const k = el.dataset.count || 'k';
    if (counted(k)) { opts.onCount && opts.onCount('print'); return; }
    markCounted(k);
    opts.onCount && opts.onCount(el.dataset.count);
  };

  const onIO = entries => entries.forEach(en => {
    const el = en.target;
    if (!en.isIntersecting || done.has(el)) return;
    if ('count' in el.dataset) { en.target._io && en.target._io.unobserve(el); playCount(el); }
    else on(el, true, false);
  });
  const ioFor = sc => {
    const key = sc || document;
    let o = ios.get(key);
    if (!o) { o = new IntersectionObserver(onIO, { root: sc || null, rootMargin: '0px 0px -10% 0px', threshold: 0 }); ios.set(key, o); }
    return o;
  };
  const watch = el => { el._sc = scrollerOf(el); el._io = ioFor(el._sc); el._io.observe(el); pending.add(el); el._pendAt = performance.now(); };

  const reveal = () => {
    root.querySelectorAll(SEL).forEach(el => { if (!('count' in el.dataset)) el.classList.add('is-on'); done.add(el); });
    pending.clear();
    opts.onCount && opts.onCount('print');
  };
  const panic = () => {
    html().classList.remove('motion-ok');
    root.querySelectorAll(SEL).forEach(el => { if (!('count' in el.dataset)) { el.classList.add('is-on', 'mo-off'); el.classList.remove('mo-run'); void getComputedStyle(el).opacity; el.classList.remove('mo-off'); } });
  };

  // sem observador ou com movimento reduzido: nada é escondido, nada é animado
  if (reduced || typeof IntersectionObserver !== 'function') {
    const fin = () => root.querySelectorAll(SEL).forEach(el => { if (!('count' in el.dataset)) el.classList.add('is-on'); });
    fin();
    if (root.querySelector('[data-count]')) opts.onCount && opts.onCount('print');
    ready();
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(fin) : null;
    mo && mo.observe(root, { childList: true, subtree: true });
    return { ...noop, destroy() { mo && mo.disconnect(); } };
  }

  // botão de pânico, armado antes de qualquer outra coisa
  const panicT = setTimeout(() => {
    if (dead) return;
    const stuck = [...root.querySelectorAll(SEL)].some(el => {
      if ('count' in el.dataset || !inView(el)) return false;
      if (!el.classList.contains('is-on')) return true;
      if ('rv' in el.dataset || 'tfa' in el.dataset) return +getComputedStyle(el).opacity < .98;
      return false;
    });
    if (stuck) panic();
  }, PANIC_MS);

  try {
    injectCSS();
    // só anima a entrada se o esqueleto ainda cobre a tela; senão o conteúdo já foi visto e não pode sumir
    const animEntry = window.kyonEsqueleto === true;
    const first = [];
    const classify = el => {
      if (seen.has(el)) { if (done.has(el) && !('count' in el.dataset) && !el.classList.contains('is-on')) el.classList.add('is-on'); return; }
      seen.add(el);
      const vis = inView(el);
      if ('count' in el.dataset) {
        if (vis) playCount(el);
        else { if (!counted(el.dataset.count || 'k')) opts.onHide && opts.onHide(el.dataset.count); watch(el); }
        return;
      }
      if (!booted) { if (vis) first.push(el); else watch(el); return; }
      // chegou depois da montagem: o CSS já o esconde; à vista anima agora, fora espera a rolagem
      if (vis) on(el, true, true); else watch(el);
    };
    const scan = () => root.querySelectorAll(SEL).forEach(classify);

    scan();
    // observador registrado: agora, e só agora, o motor se declara vivo
    if (active++ === 0 || !motionOk()) html().classList.add('motion-ok');
    first.forEach(el => on(el, animEntry, true));
    booted = true;

    // loops (varredura, onda, piscar...) — opacidade/transform só via WAAPI, sem fill
    const loopIO = new IntersectionObserver(es => es.forEach(en => { const a = en.target._loop; if (a) en.isIntersecting && !document.hidden ? a.play() : a.pause(); }));
    const startLoop = el => {
      if (el._loop) return;
      const kind = el.dataset.loop || ('wave' in el.dataset ? 'wave' : '');
      const dur = +el.dataset.dur || 1000;
      if (kind === 'sweep') el._loop = el.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(260%)' }], { duration: 1400, iterations: Infinity, easing: 'cubic-bezier(.4,0,.2,1)' });
      else if (kind === 'wave') el._loop = el.animate([{ transform: 'scaleY(.25)' }, { transform: 'scaleY(1)' }, { transform: 'scaleY(.25)' }], { duration: dur, iterations: Infinity, easing: 'ease-in-out', delay: +el.dataset.delay || 0 });
      else if (kind === 'blink') el._loop = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, iterations: Infinity, easing: 'steps(2, jump-none)' });
      else if (kind === 'pulse') el._loop = el.animate([{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }], { duration: dur, iterations: Infinity, easing: 'ease-in-out' });
      else if (kind === 'spin') el._loop = el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 700, iterations: Infinity, easing: 'linear' });
      else if (kind === 'dots') el._loop = el.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: 1200, iterations: Infinity, easing: 'ease-in-out', delay: +el.dataset.delay || 0 });
      if (el._loop) { loops.add(el); loopIO.observe(el); }
    };
    const loopScan = () => {
      root.querySelectorAll('[data-loop],[data-wave]').forEach(startLoop);
      root.querySelectorAll('[data-warn-once]').forEach(el => { if (el._warned) return; el._warned = true; later(() => blinkWarn(el), 700); });
    };
    loopScan();

    const arrive = node => {
      if (node.nodeType !== 1 || !booted) return;
      [node, ...node.querySelectorAll('[data-pop],[data-pulse-once]')].forEach(el => {
        if (el._arrived) return;
        if ('pop' in el.dataset) { el._arrived = true; popIn(el); }
        if ('pulseOnce' in el.dataset) { el._arrived = true; pulseOnce(el); }
      });
    };
    let lastY = window.scrollY;
    const measureFlips = () => {
      root.querySelectorAll('[data-flip]').forEach(el => {
        const k = el.dataset.flip, r = el.getBoundingClientRect(), prev = flips.get(k);
        if (prev && booted) {
          const dx = prev.left - r.left, dy = prev.top - r.top;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) run(el, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: 300, easing: E_SOFT });
        }
        flips.set(k, { left: r.left, top: r.top });
      });
    };
    measureFlips();

    // rolagem em qualquer contêiner: verificação direta, independente do observador
    let scrollT = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastY; lastY = window.scrollY;
      if (dy) flips.forEach(v => { v.top -= dy; });
      if (scrollT) return;
      scrollT = setTimeout(() => { scrollT = 0; pending.forEach(el => { if (!el.isConnected) pending.delete(el); else if (inView(el)) ('count' in el.dataset) ? playCount(el) : on(el, true, false); }); }, 120);
    };
    // guarda contínua: à vista e sem estado final por mais de 700ms → aparece
    const guard = setInterval(() => {
      const now = performance.now();
      root.querySelectorAll(SEL).forEach(el => {
        if ('count' in el.dataset) return;
        if (el.classList.contains('is-on')) { if (el._moEnd && Date.now() > el._moEnd) finish(el); return; }
        if (document.hidden) { if (inView(el)) finish(el); return; }
        if (!inView(el)) { el._inAt = 0; return; }
        if (!el._inAt) el._inAt = now; else if (now - el._inAt > 700) finish(el);
      });
    }, 500);

    const onVis = () => { settleAll(); loopVis(); };
    const loopVis = () => loops.forEach(el => { if (!el._loop) return; document.hidden ? el._loop.pause() : inView(el) && el._loop.play(); });
    const onPrint = () => { reveal(); settleAll(); root.querySelectorAll(SEL).forEach(el => { if (!('count' in el.dataset)) finish(el); }); };
    window.addEventListener('beforeprint', onPrint);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });

    const mo = new MutationObserver(muts => {
      try {
        muts.forEach(m => m.addedNodes && m.addedNodes.forEach(arrive));
        scan(); loopScan(); measureFlips();
        loops.forEach(el => { if (!el.isConnected) { el._loop && el._loop.cancel(); loopIO.unobserve(el); loops.delete(el); } });
      } catch (e) { panic(); }
    });
    mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-loop', 'data-flip', 'class'] });

    ready();

    return {
      replay() {
        if (!motionOk()) return;
        root.querySelectorAll(SEL).forEach(el => {
          if ('count' in el.dataset) { opts.onCount && opts.onCount(el.dataset.count); return; }
          if (!inView(el)) return;
          clearTimeout(el._moT);
          el.classList.remove('is-on', 'mo-run', 'mo-off');
          on(el, true, true);
        });
      },
      pop: popIn, pulse: pulseOnce,
      destroy() {
        dead = true;
        clearTimeout(panicT); clearInterval(guard); clearTimeout(scrollT);
        timers.forEach(clearTimeout); timers.clear();
        mo.disconnect(); loopIO.disconnect(); ios.forEach(o => o.disconnect());
        window.removeEventListener('beforeprint', onPrint);
        window.removeEventListener('scroll', onScroll, { capture: true });
        document.removeEventListener('visibilitychange', onVis);
        loops.forEach(el => el._loop && el._loop.cancel());
        root.querySelectorAll(SEL).forEach(el => el.classList.add('is-on'));
        if (--active <= 0) { active = 0; html().classList.remove('motion-ok'); }
      }
    };
  } catch (e) {
    panic(); ready();
    return noop;
  }
}
