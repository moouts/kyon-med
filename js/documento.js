// Kyon Med · documento.js
// Tela: sumário lateral com seção atual, progresso de leitura, tema, folha de sumário abaixo de 1024px.
// Impressão: monta páginas A4 a partir do texto da tela (.doc-fonte), com capa, sumário paginado,
// cabeçalho corrente, numeração, seção nova em página nova e blocos que não se partem.
(function () {
  if (window.KyonDoc && window.KyonDoc.v === 2) return;
  const TEMA = 'kyon-doc-tema';
  const COLA = '.t1,.t2,.t3,.rotulo,.fala-quem';
  const ATOMO = 'p,.atencao,.recomendacao,.citacao,.fala,.resposta,.par,.t2,.t3,.rotulo,.fala-quem,.ficha-bloco';

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function limpaIds(n) { if (n.id) { n.dataset.ref = n.id; n.removeAttribute('id'); } n.querySelectorAll && n.querySelectorAll('[id]').forEach(x => { x.dataset.ref = x.id; x.removeAttribute('id'); }); return n; }

  function paginar(app) {
    const fonte = app.querySelector('.doc-fonte');
    const dest = app.querySelector('.doc-impressao');
    const nome = app.dataset.nome || document.title;
    const temaAntes = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'light');
    dest.innerHTML = '';
    const vis = dest.style.cssText;
    dest.style.cssText = 'display:block;position:absolute;left:-20000px;top:0;visibility:hidden';
    let folhas = [], corpo = null, trilha = '', tipoAtual = 'corpo';

    function folha(tipo) {
      const f = el('section', 'folha doc folha--' + tipo);
      f.appendChild(el('span', 'folha-n', 'Página ' + (folhas.length + 1)));
      if (tipo === 'corpo') {
        f.appendChild(el('div', 'folha-cab', '<img src="marca/kyon-simbolo-azul.png?v=20261121c" alt="Kyon" width="20" height="14"><span>' + nome + '</span>'));
        f.appendChild(el('div', 'folha-rod', String(folhas.length + 1)));
      }
      const c = el('div', 'folha-corpo');
      f.appendChild(c); dest.appendChild(f); folhas.push(f);
      return c;
    }
    const cabe = () => corpo.scrollHeight <= corpo.clientHeight + 1;
    function novaPagina() {
      // leva junto os títulos e rótulos que ficaram órfãos no fim da página
      const levar = [];
      while (corpo.lastElementChild && corpo.lastElementChild.matches(COLA) && [...corpo.children].some(c => !c.matches(COLA))) {
        levar.unshift(corpo.lastElementChild); corpo.lastElementChild.remove();
      }
      const nivel = corpo.dataset.nivel;
      corpo = folha(tipoAtual);
      if (nivel) { corpo.dataset.nivel = nivel; corpo.classList.add('compacta-' + nivel); }
      levar.forEach(n => corpo.appendChild(n));
    }
    function vazia() { return [...corpo.children].every(c => c.matches(COLA)); }

    function porPartes(node, itensSel, montar) {
      // tabelas por linha, listas por item; nunca no meio de uma linha ou item
      const itens = [...node.querySelectorAll(itensSel)];
      const inteira = node.hasAttribute('data-inteira');
      let i = 0;
      while (i < itens.length) {
        const casca = montar(i);
        const sozinha = vazia();
        corpo.appendChild(casca.raiz);
        let n = 0;
        while (i + n < itens.length) {
          casca.alvo.appendChild(itens[i + n]);
          if (!cabe()) { itens[i + n].remove(); break; }
          n++;
        }
        if (i + n === itens.length) return;
        const minimo = Math.min(2, itens.length - i);
        if (!sozinha && (n < minimo || inteira)) { casca.raiz.remove(); novaPagina(); continue; }
        if (n === 0) { casca.alvo.appendChild(itens[i]); n = 1; console.warn('[documento] item maior que a página', itens[i]); }
        i += n;
        novaPagina();
      }
    }

    function dividir(node) {
      // parte um parágrafo ou bloco entre páginas numa fronteira de palavra; mínimo de 2 linhas de cada lado
      const pontos = [];
      const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let tn; while ((tn = w.nextNode())) { for (let k = 0; k < tn.data.length; k++) if (tn.data[k] === ' ') pontos.push([tn, k + 1]); }
      if (pontos.length < 6) return null;
      corpo.appendChild(node);
      const cs = getComputedStyle(node);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.65;
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const total = Math.round((node.offsetHeight - pad) / lh);
      node.remove();
      const parte = (m, ini) => { const r = document.createRange(); if (ini) { r.setStart(node, 0); r.setEnd(pontos[m][0], pontos[m][1]); } else { r.setStart(pontos[m][0], pontos[m][1]); r.setEnd(node, node.childNodes.length); } const c = node.cloneNode(false); c.appendChild(r.cloneContents()); return c; };
      let lo = 0, hi = pontos.length - 1, best = -1, bestA = null;
      while (lo <= hi) {
        const m = (lo + hi) >> 1; const a = parte(m, true); a.classList.add('corte-fim');
        corpo.appendChild(a); const ok = cabe(); const linhas = Math.round((a.offsetHeight - pad) / lh); a.remove();
        if (ok) { best = m; bestA = linhas; lo = m + 1; } else hi = m - 1;
      }
      if (best < 0 || bestA < 2 || total - bestA < 2) return null;
      const a = parte(best, true), b = parte(best, false);
      a.classList.add('corte-fim'); b.classList.add('corte-inicio'); delete b.dataset.ref;
      return [a, b];
    }

    function colocar(node) {
      if (node.dataset && 'trilha' in node.dataset) trilha = node.dataset.trilha;
      if (node.dataset) node.dataset.trilhaAtual = trilha;
      if (node.matches('.pagina-nova') && !vazia()) novaPagina();
      corpo.appendChild(node);
      if (cabe()) return;
      node.remove();
      if (node.matches('.grupo')) {
        // grupo que deve ficar na mesma página: tenta inteiro numa página nova; se não couber nem assim, solta as partes
        corpo.appendChild(node); const alto = node.offsetHeight; node.remove();
        if (alto <= corpo.clientHeight) { if (!vazia()) novaPagina(); corpo.appendChild(node); if (cabe()) return; node.remove(); }
        [...node.children].forEach(ch => colocar(ch));
        return;
      }
      if (node.matches('.tabela')) {
        const tab = node.querySelector('table');
        porPartes(node, 'tbody > tr', () => {
          const raiz = node.cloneNode(false); const t = tab.cloneNode(false);
          const th = tab.querySelector('thead'); if (th) t.appendChild(th.cloneNode(true));
          const tb = el('tbody'); t.appendChild(tb); raiz.appendChild(t);
          return { raiz, alvo: tb };
        });
        return;
      }
      if (node.matches('ul.lista, ol.lista, ol.sumario-lista')) {
        porPartes(node, ':scope > li', (i) => {
          const raiz = node.cloneNode(false); return { raiz, alvo: raiz };
        });
        return;
      }
      if (node.matches('p:not(.rotulo), .atencao, .recomendacao') && !vazia()) {
        const partes = dividir(node);
        if (partes) { corpo.appendChild(partes[0]); corpo = folha(tipoAtual); colocar(partes[1]); return; }
      }
      if (vazia()) { corpo.appendChild(node); console.warn('[documento] bloco maior que a página', node); return; }
      novaPagina();
      corpo.appendChild(node);
      if (!cabe()) console.warn('[documento] bloco maior que a página', node);
    }

    // capa
    const capa = fonte.querySelector('.capa-tela');
    corpo = folha('capa');
    const cf = limpaIds(capa.cloneNode(true)); cf.className = 'capa-folha'; corpo.appendChild(cf);
    // sumário
    const entradas = [...app.querySelectorAll('.doc-nav-lista a')];
    corpo = folha('sumario');
    corpo.appendChild(el('h2', 'sumario-titulo', 'Sumário'));
    const lista = el('ol', 'sumario-lista');
    entradas.forEach(a => {
      const li = el('li', a.classList.contains('sub') ? 'sub' : '');
      li.innerHTML = '<a href="' + a.getAttribute('href') + '"><span class="n">' + (a.querySelector('.n') ? a.querySelector('.n').textContent : '') + '</span><span class="t">' + a.querySelector('.t').textContent + '</span><span class="pont"></span><span class="pg"></span></a>';
      lista.appendChild(li);
    });
    tipoAtual = 'sumario';
    colocar(lista);
    // corpo
    tipoAtual = 'corpo';
    fonte.querySelectorAll(':scope .secao').forEach(sec => {
      const umaPagina = sec.hasAttribute('data-uma-pagina');
      for (let nivel = 0; nivel <= 5; nivel++) {
        const ini = folhas.length;
        corpo = folha('corpo');
        if (nivel) { corpo.dataset.nivel = nivel; corpo.classList.add('compacta-' + nivel); }
        [...sec.children].forEach((ch, k) => { const n = limpaIds(ch.cloneNode(true)); if (k === 0) n.dataset.ref = sec.id; colocar(n); });
        if (!umaPagina || folhas.length - ini === 1) break;
        if (nivel === 5) { console.warn('[documento] seção não coube em uma página', sec.id); break; }
        folhas.splice(ini).forEach(f => f.remove());
      }
    });
    // fichas comparáveis (ICP): mesma altura de linha em todas, se ainda couberem na página
    const fichas = [...dest.querySelectorAll('.tabela.ficha')];
    if (fichas.length > 1) {
      const linhas = fichas.map(t => [...t.querySelectorAll('tbody tr')]);
      const n = Math.max(...linhas.map(l => l.length));
      for (let i = 0; i < n; i++) {
        const h = Math.max(...linhas.map(l => l[i] ? l[i].offsetHeight : 0));
        linhas.forEach(l => { if (l[i]) l[i].style.height = h + 'px'; });
      }
      const estoura = fichas.some(t => { const c = t.closest('.folha-corpo'); return c.scrollHeight > c.clientHeight + 1; });
      if (estoura) linhas.forEach(l => l.forEach(tr => tr.style.height = ''));
    }
    // números no sumário e trilha na margem
    const paginaDe = {};
    folhas.forEach((f, i) => f.querySelectorAll('[data-ref]').forEach(n => { if (!(n.dataset.ref in paginaDe)) paginaDe[n.dataset.ref] = i + 1; }));
    dest.querySelectorAll('.sumario-lista a').forEach(a => { const id = a.getAttribute('href').slice(1); a.querySelector('.pg').textContent = paginaDe[id] || ''; });
    // trilha: um fio na margem externa acompanhando o trecho de cada trilha na página
    folhas.forEach(f => {
      if (!f.classList.contains('folha--corpo')) return;
      const filhos = [...f.querySelector('.folha-corpo').children];
      let seg = null; const segs = [];
      filhos.forEach(n => {
        const t = n.dataset.trilhaAtual || '';
        const top = n.offsetTop, bot = n.offsetTop + n.offsetHeight;
        if (seg && seg.t === t) seg.bot = bot; else { seg = { t, top, bot }; segs.push(seg); }
      });
      segs.filter(s => s.t).forEach(s => {
        const m = el('div', 'folha-trilha', '<span>' + (s.t === 'clinica' ? 'clínica' : 'médico') + '</span>');
        m.dataset.trilha = s.t; m.style.top = s.top + 'px'; m.style.height = (s.bot - s.top) + 'px';
        f.appendChild(m);
      });
    });
    const pc = folhas[0] && folhas[0].querySelector('.folha-corpo');
    const medida = pc && pc.clientHeight > 0 && getComputedStyle(pc).overflowY === 'hidden';
    dest.style.cssText = vis;
    if (temaAntes) document.documentElement.setAttribute('data-theme', temaAntes);
    app.dataset.paginas = folhas.length;
    app.dataset.paginado = medida ? '1' : '';
    return folhas.length;
  }

  function iniciar(app) {
    app = app || document.querySelector('.doc-app');
    if (!app || app.dataset.iniciado) return;
    app.dataset.iniciado = '1';
    const raiz = document.documentElement;
    const barra = app.querySelector('.doc-progresso > span');
    const links = [...app.querySelectorAll('.doc-nav-lista a')];
    const alvos = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const btTema = app.querySelector('[data-acao="tema"]');
    const btA4 = app.querySelector('[data-acao="a4"]');

    function aplicaTema(t) {
      raiz.setAttribute('data-theme', t);
      if (btTema) { btTema.setAttribute('aria-pressed', t === 'dark'); btTema.querySelector('.doc-botao-estado').textContent = t === 'dark' ? 'Ligado' : 'Desligado'; }
    }
    let tema = localStorage.getItem(TEMA) || 'light';
    aplicaTema(tema);
    btTema && btTema.addEventListener('click', () => { if (app.classList.contains('modo-a4')) return; tema = tema === 'dark' ? 'light' : 'dark'; localStorage.setItem(TEMA, tema); aplicaTema(tema); });

    function rolou() {
      if (app.classList.contains('modo-a4')) return;
      const h = document.documentElement.scrollHeight - innerHeight;
      if (barra) barra.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
      let atual = 0;
      alvos.forEach((t, i) => { if (t.getBoundingClientRect().top < 140) atual = i; });
      links.forEach((a, i) => a.setAttribute('aria-current', i === atual ? 'true' : 'false'));
    }
    addEventListener('scroll', rolou, { passive: true });
    addEventListener('resize', rolou);
    rolou();

    links.forEach(a => a.addEventListener('click', (e) => {
      app.classList.remove('sumario-aberto');
      if (app.classList.contains('modo-a4')) {
        e.preventDefault();
        const id = a.getAttribute('href').slice(1);
        const n = app.querySelector('.doc-impressao [data-ref="' + id + '"]');
        if (n) { const f = n.closest('.folha'); window.scrollTo({ top: f.getBoundingClientRect().top + scrollY - 24 }); }
      }
    }));
    app.querySelectorAll('[data-acao="sumario"]').forEach(b => b.addEventListener('click', () => app.classList.toggle('sumario-aberto')));
    const veu = app.querySelector('.doc-veu'); veu && veu.addEventListener('click', () => app.classList.remove('sumario-aberto'));
    addEventListener('keydown', e => { if (e.key === 'Escape') app.classList.remove('sumario-aberto'); });

    const garantir = () => { if (!app.dataset.paginado) paginar(app); };
    btA4 && btA4.addEventListener('click', () => {
      const on = !app.classList.contains('modo-a4');
      if (on) garantir();
      app.classList.toggle('modo-a4', on);
      btA4.setAttribute('aria-pressed', on);
      btA4.querySelector('.doc-botao-estado').textContent = on ? 'Ligada' : 'Desligada';
      aplicaTema(on ? 'light' : tema);
      if (btTema) btTema.disabled = on;
      window.scrollTo({ top: 0 });
      if (!on) rolou();
    });
    const imp = app.querySelector('[data-acao="imprimir"]');
    imp && imp.addEventListener('click', () => window.print());
    addEventListener('beforeprint', () => { garantir(); raiz.setAttribute('data-theme', 'light'); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) garantir(); });
    addEventListener('afterprint', () => aplicaTema(app.classList.contains('modo-a4') ? 'light' : tema));

    const cssPronto = () => getComputedStyle(app.querySelector('.doc-impressao')).display === 'none' || app.classList.contains('modo-a4');
    const pronto = () => { if (!cssPronto()) return setTimeout(pronto, 100); garantir(); if (app.classList.contains('modo-a4')) aplicaTema('light'); if (location.hash === '#a4' && btA4 && !app.classList.contains('modo-a4')) btA4.click(); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
      const imgs = [...app.querySelectorAll('.doc-fonte img')].filter(i => !i.complete);
      Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))).then(pronto);
    });
  }

  window.KyonDoc = { iniciar, paginar, v: 2 };
})();
