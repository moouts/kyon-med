// Kyon Med · tour guiado. Um mecanismo, um roteiro por perfil (js/tour-roteiros.js). Mede, posiciona e anima o balão.
// Movimento só com transform e opacity (o vão do véu viaja por clip-path). Sem anel no alvo: véu .62 com vão no alvo + --elev-lg + um pulso único.
// Um temporizador por passo (st.t); pular ou fechar cancela tudo.
import { ROTEIROS } from './tour-roteiros.js';
const KEY = p => 'kyon-tour:' + p;            // 'concluido' | 'pulado'
const RUN = 'kyon-tour-andamento';
const E = 'cubic-bezier(.2,.7,.2,1)';         // --e-soft
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } };
const set = (s, k, v) => { try { s.setItem(k, v); } catch (e) {} };
const sessao = {};
export function visto(perfil) { return !!get(localStorage, KEY(perfil)) || !!get(sessionStorage, KEY(perfil)) || sessao[perfil]; }
export function pulou(perfil) { return get(localStorage, KEY(perfil)) === 'pulado'; }
export function pendente() { const r = get(sessionStorage, RUN); return r ? JSON.parse(r) : null; }
const ilu = n => 'ilustracoes/tour/' + n + '.svg';  // tema escuro troca por css/app-base.css, como no resto do produto
let ui = null, st = null;
async function montar() {
 if (ui) return ui;
 const html = await fetch(new URL('../partials/tour.html', import.meta.url)).then(r => r.text());
 const t = new DOMParser().parseFromString(html, 'text/html').querySelector('#kyon-tour');
 const frag = t.content.cloneNode(true);
 const css = frag.querySelector('[data-t="estilo"]');
 if (css && !document.getElementById('kyon-tour-css')) { css.id = 'kyon-tour-css'; document.head.appendChild(css); }
 ui = {};
 'veu balao cartao seta contador miolo b-ilu titulo frase barra pular voltar proximo c-ilu c-ilu-img c-glifo check aguarda traco c-titulo c-frase c-primario c-secundario'.split(' ').forEach(n => { ui[n.replace(/-(\w)/g, (m, c) => c.toUpperCase())] = frag.querySelector(`[data-t="${n}"]`); });
 ui.balao.setAttribute('data-kyon-tour', ''); ui.cartao.setAttribute('data-kyon-tour', '');
 ui.veu.addEventListener('click', e => e.stopPropagation());
 ui.pular.onclick = () => fechar('pulado');
 ui.voltar.onclick = () => ir(st.i - 1, -1);
 ui.proximo.onclick = () => ir(st.i + 1, 1);
 // anel de foco só para quem navega pelo teclado: o foco que o tour põe no Próximo depois de um clique não acende o anel
 document.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.indexOf('Arrow') === 0) document.documentElement.setAttribute('data-kt-teclado', ''); }, true);
 document.addEventListener('pointerdown', () => document.documentElement.removeAttribute('data-kt-teclado'), true);
 return ui;
}
// entra: fill backwards (segura o quadro inicial durante o atraso). sai: fill forwards; quem chama cancela depois.
// timeline: document.timeline sempre. O balão é escrito antes de entrar na página; sem isso a animação do ícone nascia presa
// ao relógio do documento do partial, que nunca anda, e o ícone ficava no primeiro quadro (transparente)
const T = () => ({ timeline: document.timeline });
const entra = (el, frames, ms, delay = 0) => (!reduced() && el && el.animate) ? el.animate(frames, { duration: ms, delay, easing: E, fill: 'backwards', ...T() }) : null;
const sai = (el, frames, ms, delay = 0) => (!reduced() && el && el.animate) ? el.animate(frames, { duration: ms, delay, easing: E, fill: 'forwards', ...T() }) : null;
// finished não resolve com a aba ou o iframe estrangulados (rAF parado): o relógio garante que o fluxo segue
// ícones do tour entram com um pulo: crescem girando de leve, passam um pouco do tamanho e assentam
const POP = [{ opacity: 0, transform: 'scale(.6) rotate(-10deg)' }, { opacity: 1, transform: 'scale(1.08) rotate(3deg)', offset: .6 }, { opacity: 1, transform: 'none' }];
// ícone: pulo com fill both; a animação anterior é cancelada antes da próxima para não acumular
const pula = el => { if (!el) return; if (el._pop) el._pop.cancel(); el._pop = reduced() || !el.animate ? null : el.animate(POP, { duration: 460, delay: 60, easing: E, fill: 'both', ...T() }); };
const fim = a => {
 if (!a) return Promise.resolve();
 const ms = (a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming().endTime : 400) + 60;
 return Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, ms))]);
};
const visivel = n => n && n.isConnected && n.style.display !== 'none';
function mostrar(el, on) { el.style.display = on ? '' : 'none'; if (on && !el.isConnected) document.body.appendChild(el); }
const vivo = s => st === s && !s.saindo;

// abaixo de 768 o shell é outro (sem barra lateral nem topo largo): usa o roteiro <perfil>Movel quando existir
// no navegador do computador a navegação é o trilho lateral (js/tema.js): cada passo pode trazer a versão dele em `trilho`
const usaAbas = () => window.kyonAbas ? window.kyonAbas() : innerWidth < 1024;
const roteiro = perfil => {
 const r = (innerWidth < 768 && ROTEIROS[perfil + 'Movel']) || ROTEIROS[perfil];
 if (!r || usaAbas()) return r;
 return { ...r, folha: false, passos: r.passos.map(p => p.trilho ? { ...p, ...p.trilho } : p) };   // com trilho o balão aponta para o item; folha é coisa da barra de abas
};
export async function start(perfil, { forcar = false, passo = -1 } = {}) {
 const r = roteiro(perfil);
 if (!r || (!forcar && passo < 0 && visto(perfil))) return;
 sessao[perfil] = true; set(sessionStorage, KEY(perfil), 'sessao');
 await montar();
 st = { perfil, r, i: passo, antes: document.activeElement, alvo: null, salvo: [], t: 0, pos: null, lado: null };
 if (reduced()) { ui.barra.style.transition = 'none'; ui.balao.style.transition = 'none'; }
 mostrar(ui.balao, false); mostrar(ui.cartao, false);
 mostrar(ui.veu, true); entra(ui.veu, [{ opacity: 0 }, { opacity: 1 }], 240);
 document.addEventListener('keydown', teclas, true);
 addEventListener('resize', reposicionar);
 addEventListener('scroll', furoNaRolagem, { passive: true });
 if (passo < 0) abertura(); else ir(passo, 1);
}

// cartão de boas-vindas e de conclusão: escala .96 → 1 em 260ms, ilustração 40ms depois subindo 8px, textos a cada 40ms
function cartao({ tipo, nome, glifo, check, aguardando, largura, titulo, frase, primario, onPrimario, secundario, onSecundario }) {
 const s = st;
 if (visivel(ui.balao)) { const t = st.pos ? st.pos.t : ''; const a = sai(ui.balao, [{ opacity: 1, transform: t + ' scale(1)' }, { opacity: 0, transform: t + ' scale(.96)' }], 140); fim(a).then(() => { if (st === s) { mostrar(ui.balao, false); a && a.cancel(); } }); }
 soltar(true);
 ui.cartao.style.width = (largura || 420) + 'px';
 ui.cartao.dataset.tipo = tipo;
 ui.cIluImg.src = ilu(nome); ui.cIluImg.style.display = glifo ? 'none' : 'block'; ui.cGlifo.style.display = glifo ? 'block' : 'none';
 ui.check.style.display = check ? '' : 'none'; ui.aguarda.style.display = aguardando ? '' : 'none';
 ui.cTitulo.textContent = titulo; ui.cFrase.textContent = frase;
 ui.cPrimario.textContent = primario; ui.cPrimario.onclick = onPrimario;
 ui.cSecundario.textContent = secundario; ui.cSecundario.onclick = onSecundario;
 mostrar(ui.cartao, true);
 entra(ui.cartao, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.96)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], 260);
 pula(ui.cIlu);
 // na conclusão o traço do check desenha primeiro (300ms) e o texto entra depois
 const d0 = check ? 340 : 80;
 if (check) entra(ui.traco, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 300, 40);
 [ui.cTitulo, ui.cFrase, ui.cPrimario, ui.cSecundario].forEach((n, k) => entra(n, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 220, d0 + k * 40));
 ui.cartao.focus();
}
// tratamento + primeiro nome ("Dra. Helena"); sem tratamento, só o primeiro nome
function primeiroNome() { const n = document.querySelector('[data-tour-nome]'); if (!n) return ''; const m = n.getAttribute('data-tour-nome').match(/^((?:Dra?\.\s)?)(\S+)/); return m ? m[1] + m[2] : ''; }
// saudação pelo tratamento que já vem no nome: Dra. → Bem-vinda, Dr. → Bem-vindo; sem tratamento, neutra (não adivinha pelo nome)
function saudacao() { const n = document.querySelector('[data-tour-nome]'), t = n ? n.getAttribute('data-tour-nome') : ''; return /^Dra\.\s/.test(t) ? 'Bem-vinda' : /^Dr\.\s/.test(t) ? 'Bem-vindo' : 'Boas-vindas'; }
function abertura() {
 const a = st.r.abertura || {}, nome = primeiroNome();
 cartao({ tipo: 'abertura', nome: a.ilu || 'boas-vindas', largura: 380, titulo: a.titulo || `${saudacao()} à Kyon Med${nome ? ',\n' + nome : ''}.`, frase: a.frase, primario: 'Começar', onPrimario: () => ir(0, 1), secundario: 'Agora não', onSecundario: () => fechar('pulado') });
}
function conclusao() {
 const c = st.r.conclusao;
 // leva a conectar o WhatsApp: glifo do WhatsApp e selo amarelo de espera no lugar do check verde
 const wa = /WhatsApp/.test(c.href || '');
 cartao({ tipo: 'conclusao', nome: c.ilu || 'concluido', glifo: wa, check: !wa, aguardando: wa, titulo: 'Pronto.', frase: c.frase, primario: c.acao, onPrimario: () => { fechar('concluido'); location.href = c.href; }, secundario: 'Fechar', onSecundario: () => fechar('concluido') });
}

const aqui = tela => { if (!tela) return true; const p = decodeURIComponent(location.pathname).normalize('NFC'); tela = tela.normalize('NFC'); return p.endsWith('/' + tela) || p.endsWith(tela); };
// a tela pode ainda estar montando (logo depois de carregar ou de trocar de tela): só então espera o alvo até 2s.
// Com a tela assentada, alvo ausente ou oculto na largura atual é pulado na hora, sem véu vazio.
const montando = () => performance.now() < 4000;
function esperar(sel, ms = montando() ? 2000 : 0) {
 return new Promise(res => { const t0 = performance.now(); const tick = () => { const el = document.querySelector(sel); if (el && el.getClientRects().length) return res(el); if (performance.now() - t0 > ms) return res(null); setTimeout(tick, 100); }; tick(); });
}
async function ir(i, dir) {
 const s = st; if (!s || s.saindo) return;
 clearTimeout(s.t);
 const passos = s.r.passos;
 if (i < 0) return;
 if (i >= passos.length) return conclusao();
 const p = passos[i];
 if (!aqui(p.tela || s.r.inicio)) {   // passo sem tela mora na tela de início (vale também para Voltar de uma tela de passo)
  const destino = p.tela || s.r.inicio;
  set(sessionStorage, RUN, JSON.stringify({ perfil: s.perfil, i }));
  return void (location.href = destino);
 }
 const el = await esperar(`[data-tour="${p.alvo}"]`);
 if (!vivo(s)) return;
 if (!el) return ir(i + dir, dir);
 s.i = i;
 destacar(el);
 if (fora(el)) {
  // com rolagem: o balão recolhe, o vão segue o alvo enquanto a tela rola e o balão reaparece no destino
  moverVao(560);
  const a = visivel(ui.balao) ? sai(ui.balao, [{ opacity: 1, transform: (s.pos ? s.pos.t : '') + ' scale(1)' }, { opacity: 0, transform: (s.pos ? s.pos.t : '') + ' scale(.98)' }], 140) : null;
  await Promise.all([fim(a), rolarAte(el)]);
  if (a && st === s) { mostrar(ui.balao, false); a.cancel(); }
  if (!vivo(s) || s.i !== i) return;
 }
 pintar(p, i, dir);
}
// alvo preso na tela (barra de abas, topo fixo ou grudado) não muda de lugar com a rolagem: rolar só escondia o balão e esperava à toa.
// Idem quando a página já está no limite e não há para onde rolar.
const preso = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
const destinoY = el => { const r = el.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight; return Math.max(0, Math.min(max, r.top + scrollY - innerHeight / 2 + r.height / 2)); };
const fora = el => { const r = el.getBoundingClientRect(); if (r.top >= 80 && r.bottom <= innerHeight - 80) return false; return !preso(el) && Math.abs(destinoY(el) - scrollY) > 4; };
function rolarAte(el) {
 const y = destinoY(el);
 if (!fora(el)) return Promise.resolve();
 if (reduced()) { scrollTo({ top: Math.max(0, y), behavior: 'auto' }); return Promise.resolve(); }
 return new Promise(res => {
  // relógio próprio: o st.t é do passo e o Próximo o cancela; sem ele a rolagem sem scrollend (Safari antigo) prendia o passo
  let ok = false, tm = 0; const pronto = () => { if (ok) return; ok = true; removeEventListener('scrollend', pronto); clearTimeout(tm); res(); };
  addEventListener('scrollend', pronto, { once: true });
  tm = setTimeout(pronto, 'onscrollend' in window ? 700 : 450);
  scrollTo({ top: y, behavior: 'smooth' });
 });
}

// destaque: o véu abre um vão do tamanho do alvo (raio do próprio elemento; sem raio, o --r-card).
// Na troca de passo o vão viaja do alvo antigo ao novo na mesma curva e duração do balão; no primeiro passo abre do centro.
// Quando o vão chega, o alvo ganha --elev-lg e um pulso único. Nada é desenhado em volta dele.
// O vão resolve alvos presos no contexto de empilhamento da barra ou do topo: nenhum ancestral sobe junto.
const curva = (() => {   // cubic-bezier(.2,.7,.2,1), a mesma do E
 const c = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
 return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let k = 0; k < 18; k++) { t = (lo + hi) / 2; if (c(.2, .2, t) < x) lo = t; else hi = t; } return c(.7, 1, t); };
})();
// o raio do alvo é lido uma vez por alvo; a cada quadro só a caixa (getBoundingClientRect)
let raioDe = null, raio = 16;
function geo(el) {
 const r = el.getBoundingClientRect();
 if (raioDe !== el) { raioDe = el; const base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--r-card')) || 16; raio = parseFloat(getComputedStyle(el).borderTopLeftRadius) || base; }
 return { x: r.left, y: r.top, w: r.width, h: r.height, k: Math.min(raio, r.width / 2, r.height / 2) };
}
// rolagem: no máximo um redesenho do vão por quadro
let furoPedido = 0;
const furoNaRolagem = () => { if (!furoPedido) furoPedido = requestAnimationFrame(() => { furoPedido = 0; furo(); }); };
function furo() {
 if (!ui) return;
 const el = st && st.alvo;
 if (!el || !el.isConnected) { if (st) { st.vao = null; st.vaoAgora = null; } ui.veu.style.clipPath = ''; return; }
 let g = geo(el);
 const v = st.vao;
 if (v) {
  const p = (performance.now() - v.t0) / v.ms;
  if (p >= 1) st.vao = null;
  else { const e = curva(p), l = (a, b) => a + (b - a) * e; g = { x: l(v.de.x, g.x), y: l(v.de.y, g.y), w: l(v.de.w, g.w), h: l(v.de.h, g.h), k: l(v.de.k, g.k) }; }
 }
 st.vaoAgora = g;
 const W = innerWidth, H = innerHeight, q = n => Math.round(n * 10) / 10;
 const x = q(g.x), y = q(g.y), w = q(g.w), h = q(g.h), k = q(Math.min(g.k, g.w / 2, g.h / 2));
 const a = (dx, dy) => `A${k} ${k} 0 0 1 ${q(dx)} ${q(dy)}`;
 const vao = `M${q(x + k)} ${y}H${q(x + w - k)}${a(x + w, y + k)}V${q(y + h - k)}${a(x + w - k, y + h)}H${q(x + k)}${a(x, y + h - k)}V${q(y + k)}${a(x + k, y)}Z`;
 ui.veu.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z ${vao}")`;
}
// leva o vão de onde está até o alvo atual em ms; com a aba estrangulada (rAF parado) o relógio fecha no destino
function moverVao(ms) {
 const s = st;
 if (s.vao && s.vaoP) return s.vaoP;
 let de = s.vaoAgora;
 if (!de && s.alvo) { const g = geo(s.alvo); de = { x: g.x + g.w / 2, y: g.y + g.h / 2, w: 0, h: 0, k: 0 }; }
 if (!de || reduced() || !ms) { s.vao = null; furo(); return Promise.resolve(); }
 const v = s.vao = { de, t0: performance.now(), ms };
 return s.vaoP = new Promise(res => {
  const tick = () => { if (st !== s || s.vao !== v) return res(); furo(); if (s.vao === v) requestAnimationFrame(tick); else res(); };
  requestAnimationFrame(tick);
  setTimeout(() => { if (st === s && s.vao === v) { s.vao = null; furo(); } res(); }, ms + 60);
 });
}
const guardar = (lista, n, props) => lista.push([n, props.map(k => [k, n.style[k]])]);
const restaurar = lista => lista.forEach(([n, ps]) => ps.forEach(([k, v]) => { n.style[k] = v; }));
// troca o alvo: o anterior desce para baixo do véu na hora (a sombra apaga em 160ms); o novo só sobe em realcar()
function destacar(el) {
 const ant = st.alvo;
 if (ant === el) return;
 if (ant) {
  const sh = getComputedStyle(ant).boxShadow;
  ant.removeAttribute('aria-describedby');
  restaurar(st.salvo);
  if (sh && sh !== 'none') entra(ant, [{ boxShadow: sh }, { boxShadow: getComputedStyle(ant).boxShadow }], 160);
 }
 st.salvo = []; st.alvo = el;
 el.setAttribute('aria-describedby', 'kt-frase');
}
function realcar(el) {
 if (!st || st.alvo !== el || st.salvo.length) return;
 guardar(st.salvo, el, ['position', 'zIndex', 'boxShadow']);
 const sh0 = getComputedStyle(el).boxShadow;
 if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
 el.style.zIndex = '1001'; el.style.boxShadow = 'var(--elev-lg)';
 if (reduced() || !el.animate) return;
 el.animate([{ boxShadow: sh0 === 'none' ? '0 0 0 0 transparent' : sh0 }, { boxShadow: getComputedStyle(el).boxShadow }], { duration: 240, easing: E });
 el.animate([{ scale: '1' }, { scale: '1.015' }, { scale: '1' }], { duration: 420, easing: E });
}
function soltar(suave) {
 if (!st || !st.alvo) return;
 const el = st.alvo, salvo = st.salvo;
 st.salvo = []; st.alvo = null; st.vao = null;
 furo();
 el.removeAttribute('aria-describedby');
 if (!suave) return restaurar(salvo);
 restaurar(salvo.filter(([n]) => n !== el));
 const a = sai(el, [{ opacity: 1 }, { opacity: .5 }], 160);
 fim(a).then(() => { a && a.cancel(); restaurar(salvo.filter(([n]) => n === el)); });
}

// balão: escreve o passo, mede e decide o movimento.
function escrever(p, i) {
 const n = st.r.passos.length;
 ui.bIlu.style.display = p.ilu ? '' : 'none'; if (p.ilu) { ui.bIlu.src = ilu(p.ilu); pula(ui.bIlu); }
 ui.contador.textContent = `${i + 1} de ${n}`;
 ui.titulo.textContent = p.titulo; ui.frase.textContent = p.frase;
 ui.voltar.style.display = i ? '' : 'none';
 ui.proximo.textContent = i === n - 1 ? 'Concluir' : 'Próximo';
 ui.barra.style.transform = `scaleX(${(i + 1) / n})`;   // cresce em 300ms pela transição do partial
}
function fantasma(node) {
 const g = node.cloneNode(true);
 g.removeAttribute('data-t'); g.removeAttribute('id'); g.setAttribute('aria-hidden', 'true');
 g.querySelectorAll('[id],[data-t]').forEach(x => { x.removeAttribute('id'); x.removeAttribute('data-t'); });
 Object.assign(g.style, { position: 'absolute', left: node.offsetLeft + 'px', top: node.offsetTop + 'px', right: 'auto', width: node.offsetWidth + 'px', margin: '0', pointerEvents: 'none' });
 node.parentNode.insertBefore(g, node.nextSibling);
 return g;
}
function soltarWillChange(ms) { const s = st; clearTimeout(s.t); s.t = setTimeout(() => { ui.balao.style.willChange = ''; }, ms + 20); }
// duração do deslize pela distância: perto 280ms, meia tela ou mais até 520ms. O vão do véu usa a mesma.
const duracao = d => Math.round(Math.min(520, Math.max(280, 240 + d * .3)));
async function pintar(p, i, dir = 1) {
 const s = st, el = s.alvo, novo = !visivel(ui.balao), antes = s.pos, d = dir < 0 ? -1 : 1;
 if (visivel(ui.cartao)) {
  const a = sai(ui.cartao, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.96)' }], 140);
  await fim(a); if (!vivo(s)) return; mostrar(ui.cartao, false); a && a.cancel();
 }
 let pos, ms;
 if (novo || reduced()) {
  escrever(p, i); mostrar(ui.balao, true);
  pos = medir(p); ms = reduced() ? 0 : 320;
  ui.balao.style.transition = 'none'; ui.balao.style.transform = pos.t; seta(pos, false);
  if (novo && ms) {
   // entra junto com o vão: sobe 6px no sentido do passo e cresce de .97, com 60ms de atraso para o vão sair na frente
   ui.balao.style.willChange = 'transform, opacity';
   entra(ui.balao, [{ opacity: 0, transform: pos.t + ` translateY(${6 * d}px) scale(.97)` }, { opacity: 1, transform: pos.t + ' translateY(0) scale(1)' }], 260, 60);
   soltarWillChange(320);
  }
 } else {
  // desliza até o destino; o conteúdo troca com direção (o antigo sai 10px para trás, o novo chega 10px da frente)
  const g = fantasma(ui.miolo), gc = fantasma(ui.contador);
  escrever(p, i);
  pos = medir(p);
  ms = duracao(Math.hypot(pos.x - antes.x, pos.y - antes.y));
  ui.balao.style.willChange = 'transform';
  ui.balao.style.transition = `transform ${ms}ms ${E}`; ui.balao.style.transform = pos.t;
  seta(pos, true, ms);
  fim(sai(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-10 * d}px)` }], 140)).then(() => g.remove());
  entra(ui.miolo, [{ opacity: 0, transform: `translateX(${10 * d}px)` }, { opacity: 1, transform: 'none' }], 240, Math.min(120, Math.round(ms * .3)));
  // contador: avançando, o antigo sobe e o novo vem de baixo; voltando, o contrário
  fim(sai(gc, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-8 * d}px)` }], 180)).then(() => gc.remove());
  entra(ui.contador, [{ opacity: 0, transform: `translateY(${8 * d}px)` }, { opacity: 1, transform: 'none' }], 180);
  soltarWillChange(ms);
 }
 s.pos = pos; s.lado = pos.lado;
 ui.proximo.focus({ preventScroll: true });
 moverVao(ms).then(() => { if (vivo(s) && s.alvo === el) realcar(el); });
}
function medir(p) {
 const b = ui.balao, el = st.alvo;
 const r = el.getBoundingClientRect(), G = 16, D = 18, W = innerWidth, H = innerHeight;
 const folha = st.r.folha || W < 768;
 if (folha) {
  b.style.width = 'calc(100vw - 32px)'; b.style.maxWidth = 'none';
  const bh = b.offsetHeight, yb = H - bh - G, y = r.bottom > yb ? Math.max(G, r.top - bh - 12) : yb;
  return { x: G, y, lado: 'folha', t: `translate(${G}px, calc(${Math.round(y)}px - env(safe-area-inset-bottom)))` };
 }
 b.style.width = '328px';  // 8px a mais à esquerda: o hover do Pular não encosta na borda b.style.maxWidth = 'calc(100vw - 32px)';
 const bw = b.offsetWidth, bh = b.offsetHeight;
 const cabe = { baixo: r.bottom + D + bh <= H - G, cima: r.top - D - bh >= G, direita: r.right + D + bw <= W - G, esquerda: r.left - D - bw >= G };
 const oposto = { baixo: 'cima', cima: 'baixo', direita: 'esquerda', esquerda: 'direita' };
 let lado = p.lado || 'baixo';
 if (!cabe[lado]) lado = cabe[oposto[lado]] ? oposto[lado] : ['baixo', 'cima', 'direita', 'esquerda'].find(k => cabe[k]) || 'baixo';
 const lim = (v, a, z) => Math.max(a, Math.min(z, v));
 let x, y, sx, sy;
 if (lado === 'baixo' || lado === 'cima') { x = lim(r.left + r.width / 2 - bw / 2, G, W - bw - G); y = lado === 'baixo' ? r.bottom + D : r.top - D - bh; sx = lim(r.left + r.width / 2 - x - 8, 20, bw - 36); sy = lado === 'baixo' ? -6 : bh - 10; if (!cabe[lado]) { y = lim(y, G, H - bh - G); sx = null; } }
 else { y = lim(r.top + r.height / 2 - bh / 2, G, H - bh - G); x = lado === 'direita' ? r.right + D : r.left - D - bw; sy = lim(r.top + r.height / 2 - y - 8, 20, bh - 36); sx = lado === 'direita' ? -6 : bw - 10; }
 x = Math.round(x); y = Math.round(y);
 return { x, y, lado, sx, sy, t: `translate(${x}px, ${y}px)` };
}
// seta por transform: acompanha o balão sem piscar, na mesma duração; se o lado muda, some em 80ms e volta no lado novo em 120ms
function seta(pos, animado, ms = 320) {
 const s = ui.seta.style;
 if (pos.lado === 'folha' || pos.sx == null) { s.display = 'none'; return; }   // sem lado que caiba, o balão cobre o alvo e não aponta
 s.display = '';
 const t = `translate(${pos.sx}px, ${pos.sy}px) rotate(45deg)`;
 if (!animado || reduced()) { s.transition = 'none'; s.transform = t; return; }
 if (st.lado && st.lado !== pos.lado) {
  const a = sai(ui.seta, [{ opacity: 1 }, { opacity: 0 }], 80);
  fim(a).then(() => { s.transition = 'none'; s.transform = t; a && a.cancel(); entra(ui.seta, [{ opacity: 0 }, { opacity: 1 }], 120); });
 } else { s.transition = `transform ${ms}ms ${E}`; s.transform = t; }
}
let rt;
function reposicionar() { furo(); clearTimeout(rt); rt = setTimeout(() => { furo(); if (!st || !st.alvo || !visivel(ui.balao)) return; const pos = medir(st.r.passos[st.i]); ui.balao.style.transition = 'none'; ui.balao.style.transform = pos.t; seta(pos, false); st.pos = pos; st.lado = pos.lado; }, 150); }
function teclas(e) {
 if (!st) return;
 const aberto = [ui.balao, ui.cartao].find(visivel);
 if (e.key === 'Escape') { e.preventDefault(); return fechar('pulado'); }
 if (aberto === ui.balao && (e.key === 'ArrowRight' || (e.key === 'Enter' && e.target.tagName !== 'BUTTON'))) { e.preventDefault(); return ir(st.i + 1, 1); }
 if (aberto === ui.balao && e.key === 'ArrowLeft') { e.preventDefault(); return ir(st.i - 1, -1); }
 if (e.key === 'Tab' && aberto) {
  const f = [...aberto.querySelectorAll('button')].filter(b => b.style.display !== 'none');
  if (!f.length) return;
  const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
  e.preventDefault(); f[n].focus();
 }
}
// saída: balão ou cartão em 180ms para scale(.96); véu em 240ms com 60ms de atraso; o alvo volta junto com o véu
export function fechar(como) {
 const s = st;
 if (!s || s.saindo) return;
 s.saindo = true;
 set(localStorage, KEY(s.perfil), como);
 try { sessionStorage.removeItem(RUN); } catch (e) {}
 clearTimeout(s.t);
 document.removeEventListener('keydown', teclas, true);
 removeEventListener('resize', reposicionar);
 removeEventListener('scroll', furoNaRolagem);
 const caixa = [ui.balao, ui.cartao].find(visivel);
 const base = caixa === ui.cartao ? 'translate(-50%,-50%)' : (s.pos ? s.pos.t : '');
 if (caixa) sai(caixa, [{ opacity: 1, transform: base + ' scale(1)' }, { opacity: 0, transform: base + ' scale(.96)' }], 180);
 const v = sai(ui.veu, [{ opacity: 1 }, { opacity: 0 }], 240, 60);
 fim(v).then(() => {
  soltar(false);
  [ui.veu, ui.balao, ui.cartao].forEach(n => { n.getAnimations && n.getAnimations({ subtree: true }).forEach(a => a.cancel()); n.remove(); });
  ui.balao.style.willChange = '';
  if (st === s) st = null;
  s.antes && s.antes.focus && s.antes.focus();
 });
}
const r = pendente();
if (r && roteiro(r.perfil)) start(r.perfil, { passo: r.i });
