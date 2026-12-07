# Regras do projeto

## Marca
Arquivo de marca é conteúdo recebido, não material de trabalho.

- Os arquivos de `marca/` são os originais enviados pela Kyon (15 PNG). Usar como estão.
- Não vetorizar. Não redesenhar. Não reexportar. Não recomprimir. Não otimizar.
- Não gerar variação de cor por filtro. Não ajustar contorno, canto, proporção ou espaçamento interno. Não "limpar" o arquivo.
- Vale mesmo quando o resultado parecer melhor: a marca precisa ser idêntica em todo lugar.
- Precisa de tamanho, recorte ou variante que não existe entre os 15? Pedir. Não produzir.
- Sempre `width` e `height` declarados, proporção exata, nunca esticar.
- Limites do raster: símbolo (314 × 221) até ~100px de altura na tela / 18mm em 300 dpi; logos (258 de altura) até ~120px / 21mm.
- Pendente: vetor original (.ai, .eps ou .svg de quem desenhou a marca). Até chegar, seguir com os PNG.
- Favicon: `favicon.svg` (raiz) é só uma caixa quadrada com os dois símbolos originais (azul e branco) em base64, bytes intactos, 314 × 221 centrados; escolhe pelo `prefers-color-scheme` do sistema (claro azul, escuro branco). Injetado pelo `js/tema.js`, com `marca/icone-32.png` de reserva para quem não lê favicon SVG. Trocou o símbolo? Refazer o favicon.svg com os bytes novos e subir o `?v=` dele.
- Kyon Pay no menu (barra lateral, folha do menu, barra de abas): no lugar da carteira, o `kyon-simbolo-azul.png` original (cor intacta, proporção 314 × 221) com "Pay" em texto HTML embaixo, na cor do item. Composição autorizada pelo usuário; não vira arquivo de marca.
- Ao trocar arquivo de marca, mudar o `?v=` em todas as referências (atual: `?v=20261121c`).

## Cards
- Card branco (`--surface` + `--r-card`): fio de 1px por dentro e sombra projetada suave, `box-shadow: var(--sombra-card)` (`inset 0 0 0 1px #E7EBF3, 0 8px 32px rgba(22,34,74,.065)`; no claro `--elev-lg` .08 e `--elev-xl` .11; sombra projetada nas telas sempre por token (`var(--elev-lg)`/`var(--elev-xl)`), nunca rgba fixo; token em `css/app-base.css`; no escuro as sombras projetadas são mais leves: card e vidro a .09, `--elev-lg` .16, `--elev-xl` .19; no escuro o fio é `#161D31`, bem mais discreto que o `--line`). Modal e card com anel próprio (alerta, seleção) mantêm a sombra deles.
- Badges de status (texto de 13px, 24 a 28px de altura): retângulo de canto `--r-sm` (8px), não pílula. Pílula fica para botões, chips de filtro, contadores e pontos.
- Estilo dos badges (`data-badge`): fundo tingido claro, texto em semibold e ícone cheio (`icones/preenchido`) na mesma cor. As tintas mais leves valem só dentro do badge (regra `[data-badge]` em `css/app-base.css`).

- Checkbox: o mesmo do "Manter conectado" do login (kyonmed.com/login) em todas as telas: 20 × 20, canto 6, contorno de 1,5px `#C8CEDB`; marcado, azul com o check branco de 13px centrado. Regra global em `css/app-base.css` para `input[type=checkbox]` e `[role=checkbox]` (o conteúdo do botão some, o check vem do fundo).
- Botões dos pop-ups (`role=dialog`/`alertdialog`): o cinza ao lado do principal de 52px fica com 52px; hover cinza → `--ice-2`, azul → `--blue-h`, branco → `--ice` (regras em `css/app-base.css`, valem para todos os pop-ups).
- Molde Lista: `banner.boxText` põe o texto num retângulo cinza (no computador o card fica estreito, até 420px, com o botão embaixo) e `banner.ctaBlue` deixa o botão só em texto azul com seta; com `pillsBaixo` e busca, a partir de 1100px de conteúdo pílulas e filtros ficam numa linha só e a busca vai para a direita (abaixo de 1320px recolhe na lupa e abre ao focar); o botão principal fica à direita do título mesmo com subtítulo longo; a bolinha com número centra o texto ao lado; `pills-top` sobe as pílulas para logo abaixo do subtítulo; célula com `chips` vira badges com ícone e com `num` ganha o número num círculo antes do texto.
- Enviar (CRM WhatsApp, Chat da Equipe): avião de papel cheio, `icones/enviar.svg`.
- Balões de mensagem (CRM WhatsApp, Rede Neural, Chat da Equipe): com perninha, `data-balao="esq"` (recebida, `--ice`) ou `"dir"` (enviada, `--blue` com texto `--on-accent`); na Rede Neural a resposta do Kyon Algoritmo Clínico é um balão branco `"esq"`, sem sombra projetada); raio 20px nos quatro cantos, a perninha (`::after` em `css/app-base.css`, máscara na cor do balão) cobre o canto de baixo. No CRM, "Resposta automática da IA" vai num badge cinza (brilhos) antes da hora, embaixo do balão.
- Carteira: `icones/carteira.svg` (e as cópias em `preenchido/`, `fino/`, `duotom/`), glifo cheio enviado pelo usuário; o `wallet` saiu de uso.
- Ícone do WhatsApp em máscara: `icones/whatsapp.png` (o `wa.svg` é uma imagem vazia).
- Campo sem borda própria dentro de um invólucro (busca em pílula, campo da conversa): sem anel de foco (regra em `css/app-base.css` para `input`/`textarea` com `border:0`).
- Ícones de canal em máscara: Instagram `icones/instagram.svg?v=2` (glifo cheio), Google `icones/google.svg?v=1` (o G), nunca a lupa.
- Toggles (`role=switch`): uma animação só, em `css/app-base.css`. Trilho com `data-tg="44"` (44 × 26, bolinha 20) ou `data-tg="48"` (48 × 28, bolinha 22), bolinha com `data-tg-knob`; a posição vem do `aria-checked` (o `transform`/`justify-content` do molde fica sem efeito). A bolinha anda com mola (passa um pouco e volta), o trilho troca de cor junto e, ao apertar, a bolinha estica 5px para o lado em que vai. Toggle novo leva os dois atributos.
- Dica de campo de formulário (Administração: Nome nos documentos, CRM, senha do certificado): badge de 24px ao lado do rótulo a partir de 1024px; abaixo disso, embaixo do campo.
- Colunas de tabela: cabeçalho e conteúdo com o mesmo alinhamento (`align` da coluna no Molde Lista vale para os dois; com `align:'center'` a bolinha com o texto ao lado também centra). Centradas: Atendimentos (Canal, Última mensagem, Espera, Responsável, Estado), Consultas (Paciente, Médico, Convênio, Valor), Pacientes (Idade, Convênio, Última consulta), Exclusões do WhatsApp (Motivo, Desde), Convênios do Faturamento (Registro ANS, Prazo de envio, Pacientes); à esquerda: Data e hora e Estado de Consultas, Próxima de Pacientes.
- Molde Lista, células: texto comum quebra a linha dentro da coluna (nunca passa por cima da vizinha); código, valor, hora e o texto ao lado de foto ou de número em círculo ficam numa linha, com reticências. `buscaLarga` faz a busca crescer até perto das pílulas na mesma linha (Atendimentos).

## Vidro
Uma receita só, a mesma dos cards do site: branco 72% com blur. Sem sombra projetada (o vidro; os cards brancos seguem a regra acima).

- Claro: `rgba(255,255,255,.72)` + `backdrop-filter: blur(24px) saturate(1.6)`. Escuro: `rgba(18,24,41,.72)`.
- Sem suporte a `backdrop-filter`: sólido a 96%.
- Onde vale: cards do site e a barra lateral do computador (`Sidebar.dc.html`).
- Barra lateral no computador: flutua por cima da tela dentro da coluna de 72px. A coluna precisa ser `position:sticky;top:0` (largura 72px) para o Sidebar achar o host e desenhar a faixa branca do topo; com `position:relative` o topo fica cortado à esquerda. Fechada, coluna de 60px a 8px das bordas, com 6px de respiro por dentro até os itens; aberta, 288px; raio 16 fechada e 24 aberta (retângulo arredondado, não pílula), por cima do conteúdo (não empurra), com véu `rgba(17,19,21,.06)`. Vidro fosco da barra e da barra de abas: tokens `--vidro-*` (branco 40%, `blur(20px) saturate(1.8)`, fio claro por dentro e sombra suave, sem contorno cinza). O topo branco de 64px continua por baixo da barra até a borda da página e sobe junto quando a página rola (faixa `data-sb-faixa` no Sidebar). Ícones e logo a 14px da borda da tela (8 de margem + 6 de respiro).
- No vidro da barra, hover e item atual são tintas translúcidas (`--sb-hover`, `--sb-atual`, via `[data-sb-vidro]` em `css/app-base.css`), nunca o `--ice`/`--new-bg` chapado.
- Com trilho, a busca do topo fica a 9,5px da borda da barra fechada (68px), a mesma folga de cima e de baixo (`widePadL` no Topbar, `.kyon-sk__top--trilho` no esqueleto).
- Barra lateral com vidro próprio, mais transparente que o dos cards: fechada `--vidro-bg-barra` (branco 26%, escuro 30%); aberta `--vidro-bg-barra-aberta` (branco 18%, escuro 22%). Fechada, desfoque mais forte (`--vidro-blur-fechado`, 36px); aberta, `--vidro-blur` (20px).
- Lista da barra lateral: degradê de 34px (começa transparente já na borda, para a lista chegar mais perto do Chat Interno e do Sair) embaixo quando há mais itens abaixo (por cima do rodapé) e em cima quando ela já rolou (por baixo dos fixados). Entre os fixados (Chat Interno) e a lista, a mesma folga de 2px entre os itens.
- Pin da barra lateral: o do fixado é cheio e cinza a 80% (66% no escuro, `--pin-fixo-op`; `--muted`, `--ink` no hover), nunca azul; os de contorno ficam a 60% e acendem no hover.
- No escuro, o fio do vidro da barra lateral do computador fica mais discreto que o da barra de abas (`rgba(255,255,255,.04)`).
- Conta no topo: a especialidade em texto e o CRM num badge cinza (`--ice`, `--muted`, 20px, 12px semibold) com o caduceu (`icones/preenchido/caduceu.svg`); o Topbar separa o `userMeta` em " · CRM". No hover da conta o badge escurece para `--ice-2` (`--crm-bg`), para não sumir no fundo `--ice`.
- Badge "Novo" do menu (Faturamento): texto centrado (`line-height:1`) e opacidade .8, nos dois temas.
- Badge cinza dentro de linha com hover (Agenda de hoje, "Finalizada"): no hover fica um pouco mais escuro que a linha (`color-mix(in oklab, var(--ice), var(--ice-2) 45%)`), nunca some no `--hover-linha`.
- Folha do Menu no escuro (celular, tablet/iPad, apps): ícones de contorno mais finos, de `icones/fino/` (traço 1,6 no lugar de 2; estrela-médica 1,3), via `FINO`/`LINE` no `Sidebar.dc.html`. Item novo no menu precisa da cópia fina também.
- What's New fica no menu da conta, abaixo de Ajuda e documentação, não na barra lateral.
- Área sensível do mouse: a coluna inteira, da borda da tela à borda direita do painel (inclui os 8px fora do vidro); abre 60ms depois de o ponteiro chegar, também quando ele já está parado ali ao carregar.
- Abre em 280ms `cubic-bezier(.32,.72,0,1)` e recolhe em 200ms; os rótulos entram com fade e deslize de 6px.
- Folha do Menu (celular/tablet): vidro da barra de abas (`--vidro-bg` + `--vidro-blur`, fio branco por dentro) por cima da tela. Vale para todas as telas (`#menu-movel` ou `[data-menu-dialog]`: fundo transparente e até o rodapé, regra em `css/app-base.css`). Entrada: o painel de vidro desce e acende no celular, desliza da esquerda a partir de 768px, e os grupos entram em cascata (animação no próprio `[data-sb-vidro]`, nunca opacidade num ancestral, que cortaria o desfoque). O vidro do topo com o menu aberto fica numa camada `::before` (`data-topo-vidro`), não no header: `backdrop-filter` no header prenderia nele a barra de abas fixa. Com o menu aberto o símbolo do topo vira o logo completo (mesma escala 24/221: símbolo 34,1 × 24, logo 164,74 × 28,02, mesmo ponto), revelado da esquerda para a direita por uma janela que desliza (só transform e opacidade, nada de clip-path, para não travar enquanto o menu monta); no topo largo a busca some enquanto o menu está aberto. No celular a folha é um vidro só do alto da tela ao rodapé (o painel sobe 64px por baixo do topo, que fica por cima, transparente, sem a camada `::before` e sem fio). No tablet/iPad e nos apps do Mac, do Windows e do iOS, o painel de 380px também sobe por baixo do topo até o alto da tela; ali a camada `::before` do topo começa em 380px (sobre o painel vale só o vidro dele). Na folha, item atual e hover também em tinta translúcida (`--sb-atual`, `--sb-hover`). Folga curta entre os fixados e a lista (2px) e entre a lista e o Sair (12px + 4px). Com ela aberta a barra de abas desce e sai, a folha vai até o rodapé, e o topo fica preso no alto no mesmo vidro, sem o fio de baixo, com um X que fecha (o Menu da barra sumiu junto). Sem "Editar menu".

## Tema claro e escuro
- `js/tema.js` põe `data-theme` na raiz antes de pintar: segue o modo do dispositivo (`prefers-color-scheme`, e troca junto com ele) até a pessoa escolher; a escolha fica no `localStorage` (`kyon-tema`: `claro`/`escuro`). `kyonTema()` lê, `kyonTema('claro'|'escuro')` fixa, `kyonTema(null)` volta ao sistema; cada troca dispara `kyon-tema` na janela.
- Seletor Modo claro / Modo escuro (sol e lua, pílula deslizante): no menu da conta do topo, abaixo de Refazer o tour, e na folha do Menu: no celular dentro da lista, rolando com ela, logo abaixo de Integrações; no tablet e nos apps fixo acima do Sair. Os dois começam no modo do dispositivo.
- Azul no escuro: o mesmo azul elétrico da Kyon do claro (`--blue`/`--kyon` `#0064FF`), nunca um azul clareado; hover e links em `--blue-h` `#2E7DFF`.
- Cores só por token (`css/app-base.css`, bloco `[data-theme="dark"]`). Nada de hex fixo em fundo ou texto. Tintas de pessoa (bolinha de iniciais, badge do médico): `--tinta-{azul,verde,roxo,laranja,rosa,ceu}-{bg,fg}`, com versão escura.
- Ilustrações do tour: conjunto próprio em `ilustracoes/tour/` (flat, animadas como a do certificado, só claras porque o tour é sempre claro); o passo da Rede Neural usa `rede-neural` (brilhos). As das telas vazias continuam em `ilustracoes/`.
- IA sem robô: agente, IA e "IA respondendo" usam os brilhos da Rede Neural (`brilhos`: `icones/brilhos.svg`, cheio em `icones/preenchido/brilhos.svg`, fino em `icones/fino/brilhos.svg`; ilustração `agentes.svg`), nunca o `bot` nem o `sparkles`.
- Tour guiado sempre claro, mesmo com o produto no escuro: o balão e o cartão (`data-kyon-tour`) entram no bloco de tokens do claro (`:root,[data-kyon-tour]` em `css/app-base.css`) e mantêm as ilustrações claras.
- Hover nunca com cor fixa (nada de `#D7DDEB` ou `rgba(0,0,0,…)`): fundo por token (`--ice-2`, `--blue-h`, `--sb-hover`); vermelho escurece com `color-mix(in oklab, var(--danger), #000 14%)` nos dois temas.
- `style-hover` com valor que muda por item (`{{ x.hover }}`) sai vazio quando o valor tem vírgula (`color-mix`): passar o valor numa variável no `style` (`--hov:{{ x.hover }}`) e usar `style-hover="background:var(--hov)"`.
- Hover de linha de lista e de linha clicável dentro de card: `--hover-linha` (claro: `--ice` mais leve; escuro: um pouco mais claro que o card, nunca o `--ice` escuro). Pílulas: inativa `color-mix(in oklab, var(--surface), var(--blue) 7%)`, ativa `color-mix(in oklab, var(--new-bg), var(--blue) 12%)`.
- Textos secundários do Dashboard por token: `--sub` (subtítulo; no escuro `--muted`), `--muted-2` (Todos os profissionais), `--agora` e `--agora-fio` (linha "acontecendo agora"). Link com seta (Ver planos): hover em `--link-h` e a seta anda 3px.
- Botão claro de ação (Abrir agenda, seletor de clínica do topo): no hover o texto e o ícone clareiam (`color-mix` com `--muted`).
- Marca no escuro: só arquivos originais de fundo escuro (`data-tema="claro"`/`"escuro"` em dois `<img>`, sem `display` no style). Kyon Pay no título: `kyon-pay-curta.png` no claro, `kyon-pay-fundo-escuro.png` no escuro.

## Planos
- Cabeçalho padrão com Mensal/Anual (−17%) à direita; plano atual (teste grátis do Growth, dias restantes em badge e barra); três planos (Growth com anel azul e Recomendado, economia anual em badge verde); implementação; comparação por grupo (marca, traço ou limite); adicionais; perguntas frequentes (uma aberta por vez). No celular os planos viram carrossel com o Growth primeiro.

## Navegação
- Uma regra só, `window.kyonAbas(w)` em `js/tema.js`: barra de abas (menu shell, no `Topbar.dc.html`) no celular, no tablet/iPad (até 1023px ou tela de toque) e no app instalado do Mac e do Windows (PWA, `display-mode: standalone`). No navegador do computador, de 1024px para cima, o trilho lateral de 72px (`Sidebar.dc.html`), sem barra de abas.
- As telas fazem `showSidebar: !kyonAbas(w)`; o Topbar só desenha a barra (e publica `--abas`) quando `kyonAbas` diz sim. `js/esqueleto.js` repete a regra (pode rodar antes do tema.js) e desenha trilho ou barra.
- `?shell=abas` ou `?shell=trilho` força um dos dois na aba do navegador (fica no `sessionStorage`), para conferir o app sem instalar.
- Sem hambúrguer. O Menu da barra abre a `Sidebar` completa: folha inteira no celular, painel de 380px à esquerda a partir de 768px, indo até o rodapé (a barra de abas sai enquanto o menu está aberto).
- Fio de baixo do topo (e da faixa branca atrás da barra lateral): `--fio-casca`, a 65% no claro (`rgba(224,227,234,.65)`) e 30% no escuro (`rgba(39,47,74,.3)`).
- Topo largo (busca, clínica, conta) a partir de 768px; abaixo disso, topo compacto. Nos dois, o topo rola junto com a tela (não fica preso; regra em `css/app-base.css`), menos com o menu do celular aberto. Com barra de abas (app, tablet) o topo largo abre com o símbolo da Kyon antes da busca.
- Paciente desenha a própria barra (Mais abre o menu), com a mesma regra.
- Barra de abas: 72px (quadrado da aba atual de 56px centrado, 8px de folga), sem fio cinza nem borda de cima, só com o fio branco do vidro em cima (`--vidro-fio-topo`; nada nas laterais nem embaixo, na borda da tela; vale também para a barra do esqueleto). Troca de aba: quadrado arredondado (`--r-md`, 56px de altura) cobrindo a aba inteira, na tinta do item atual da barra lateral (`--sb-atual`), atrás do ícone aceso (cheio), desliza com mola; o toque acende a aba na hora, o ícone dá um pulo e a tela troca em 220ms. O índice tocado vai para `sessionStorage` (`kyon-aba`) para o esqueleto e a tela nova acenderem a mesma aba.
- A partir de 768px (tablet/iPad, app do Mac e do Windows) a barra ganha mais destinos entre as abas fixas e o Menu, conforme a largura (`ABAS_MAIS` no Topbar: 768, 1024 e 1280px); a faixa central cresce 110px por aba a mais.
- Elemento fixo no rodapé ou raiz de altura fixa desconta `var(--abas, 0px)`. Com a barra, `#dc-root` cresce com o conteúdo (regra em `css/app-base.css`), senão o respiro do body fica antes do fim da tela e o rodapé some atrás da barra.
- Tour guiado: os passos apontam para as abas; com trilho, o campo `trilho` do passo (js/tour-roteiros.js) troca o alvo para o item da barra lateral. Alvo é `data-tour` na tela; passo sem alvo na tela é pulado.

## Interação
- Retorno ao toque vem de `js/interacao.js` (carregado pelo `tema.js`): só a propriedade `scale` via WAAPI, sem mexer em layout. Afunda menos quanto maior o alvo; acima de 720px de largura não mexe.
- Quem já afunda no `:active` (style-active das telas), abas da barra (`data-aba`, `data-on`), arrastáveis, desabilitados e campos ficam de fora. Para excluir outro elemento: `data-no-press`.
- Toque (celular, iPad, tablet): o aperto espera 60ms (rolagem não pisca); toque rápido ganha um pulso ao soltar. O `style-hover` das telas vira `:active` (`interacao.js`), porque no toque o hover fica preso; app do Mac e do Windows (mouse) não muda. Sem realce cinza do sistema, sem espera do toque duplo (`touch-action:manipulation`) e, no toque, sem menu de toque longo nem seleção de texto em botões e abas.
- `prefers-reduced-motion` desliga tudo.
- Abas que rolam de lado (`role=tablist`, todas as telas): degradê nas bordas enquanto há abas escondidas daquele lado (máscara no trilho, em `js/interacao.js`); some na ponta e quando tudo cabe.

## Cabeçalho das telas
- Medida da Agenda em todas as telas: a partir de 768px, respiro de 24px entre o topo e o bloco do título (`mainPad` com `24px` em cima) e 32px entre o bloco e o que vem abaixo.
- Os 32px vêm do gap da coluna. Quando o gap é menor, `data-cab` no bloco do cabeçalho completa a diferença (regra em `css/app-base.css`): gap 24 → `data-cab="8"`, 20 → `"12"`, 48 → `"-16"`. Com gap 32, não precisa.
- No celular fica como está.

## Esqueleto de carregamento
- `js/esqueleto.js` mede a tela pronta ao sair (caixas, ícones, imagens, linhas de texto; em três camadas: fluxo, sticky e fixo) e guarda a planta no `localStorage` (`kyon-sk:<tela>|<casca>|<largura>`: uma por largura, para o computador não apagar a do celular). Na próxima carga, com a mesma largura, altura e casca, desenha essa planta no lugar exato: a troca para a tela não tem degrau.
- Primeira visita: forma genérica com as medidas do Dashboard (cabeçalho a 24px, coluna de até 1600px com 32px de margem, topo e trilho iguais aos reais). Mudou a casca ou o topo? Ajustar a genérica em `css/app-base.css` (.kyon-sk) e subir `VERSAO` no esqueleto para descartar plantas velhas.
- Logo depois do esqueleto, a entrada do `motion.js` só acende (opacidade), sem subir (`html.kyon-sk-entrada`).
- Com trilho (computador), a planta não mede a barra lateral: o esqueleto desenha sempre o trilho genérico (`trilho` em `js/esqueleto.js`, posições da Sidebar real), por cima da planta, igual em todas as telas. Mudou a barra? Ajustar `Y`, os fios e subir `VERSAO`.
- Linha selecionada de lista (fundo `--ice`, larga e com conteúdo) sai como as outras linhas, com o conteúdo desenhado, não como um bloco cheio.
- Fios do esqueleto só em `--line`, nunca `--hair`. Carregando: brilho diagonal que atravessa a tela e respiro dos blocos (1 a .7); `prefers-reduced-motion` desliga os dois.

## Logo da barra lateral
- Símbolo do trilho e logo completo na mesma escala (20/221: símbolo 28,42 × 20, logo 137,28 × 23,35) e no mesmo ponto (23,92 × 20): o símbolo fica sempre aceso e o nome entra por cima ao abrir a barra. Nada se mexe. Trocar tamanho de um exige trocar o outro.

## Pessoas
- CRM no computador: filtros também em carrossel sem fim numa linha, cortado pela borda direita do card; conversa selecionada e hover um pouco mais claros que o `--ice`; depois da hora, check cinza (enviada), dois cinza (entregue) ou dois azuis (lida, e sempre que o paciente respondeu); cabeçalho da conversa com a foto do WhatsApp em bolinha; "Assumir conversa" com seta.
- CRM: filtros com o contador num círculo antes do nome; no celular numa linha só, em carrossel sem fim de 38px cortado pelas bordas.
- Dashboard, Fila do WhatsApp: filas numa linha só; no celular carrossel sem fim (três cópias) cortado pelas bordas do card, chips de 36px com o contador numa bolinha de 22px. As conversas da fila levam a bolinha de iniciais com o selo do WhatsApp, igual ao CRM.
- Pacientes, filtros no celular: numa linha só, em carrossel sem fim (três cópias) cortado pelas bordas da tela; cada um na largura do texto, com o ícone (21px) antes.
- Sala de Espera: Todos, Presencial, Teleconsulta e os médicos numa linha só no topo (no celular carrossel sem fim); sem a fileira de médicos no Aguardando. Cards com a bolinha de iniciais do paciente antes do nome e o médico num badge com a bolinha dele (sem o "·"). Espera média num badge com ícone na mesma linha da contagem (no celular "Média de N min"): até 1 min verde, até 5 min azul, acima de 5 min amarelo. Nos cards, a bolinha do médico vem antes e sobrepõe de leve a do paciente; o médico num badge (sem bolinha) ao lado do tipo de consulta, com o nome curto (o completo fica no title da bolinha); cards com pelo menos 340px. A partir de 768px, Recepção / Meu consultório fica na faixa do título, encostado na margem direita e centrado no bloco do título e da contagem.
- Bolinha que pisca (gravação, ao vivo): `data-pisca` (regra em `css/app-base.css`). Estado da IA de cada conversa em badge com ícone (IA respondendo, IA pausada, Com a equipe).
- Paciente e médico aparecem com a foto em bolinha. Sem fotos no protótipo: iniciais (nome e sobrenome) numa tinta fixa por nome (`iniciais`/`corAvatar` no CRM WhatsApp e em Pacientes). No CRM, o WhatsApp vai num selo no canto inferior direito da bolinha.

## Agenda no celular
- Médicos num carrossel sem fim (três cópias da lista, a rolagem volta para a do meio), cortado pelas bordas da tela. Primeiro "Todos" (ícone `users`), depois cada médico com a bolinha de iniciais. Chips de 46px, com a bolinha de 34px.
- Todos: os quatro médicos na grade do dia, com rolagem lateral; na Semana, a lista junta todos com o nome do médico em cada consulta.
- Dia/Semana/Mês ficam ao lado do Hoje; a data desce para a linha de baixo. A linha do subtítulo (contagem à esquerda, badge à direita) e a pílula Dia/Semana/Mês terminam na mesma borda do botão Novo agendamento.
- CRM no celular: sem o topo (`data-sem-topo`); o símbolo da Kyon (34,1 × 24, como no topo) antes do título; título, busca e filtros por cima da lista no vidro da barra de abas (`data-crm-cab`), com a lista rolando por baixo. No vidro, busca e filtros em tinta translúcida (`--sb-hover`, `--sb-atual`), não o `--ice` chapado.
- Rede Neural (Medical AI) sem o topo também no computador com trilho. Com o histórico fixo, a coluna do trilho fica branca (`railBg`), para a barra lateral ficar sobre o branco do histórico; a resposta da IA leva o símbolo da Kyon (azul no claro, branco no escuro) antes de "Kyon Algoritmo Clínico".
- Rede Neural (Medical AI) no celular: sem o topo (`data-sem-topo` no invólucro do Topbar, regra em `css/app-base.css`); a barra de abas fica, e o topo volta com o menu aberto. O cabeçalho da conversa (Kyon Algoritmo Clínico, BETA, paciente) rola junto com as mensagens, no celular e no computador. Abaixo da caixa (56px de altura): sugestões de 40px (Prescrição, Resumo do prontuário, Exames, Atestado, Interações) que põem o comando na caixa; sem aviso da IA embaixo. No computador (1180px+), o painel de conversas recolhe pelo botão ao lado do Nova conversa (fica guardado em `kyon-ia-hist`) e volta pelo botão do topo da conversa.
- Card do número (Molde Conexão): foto de perfil do WhatsApp (iniciais com o selo) antes do número, numa linha só; abaixo, o nome e o setor num badge com ícone (`tag`/`tagIc`), também numa linha.
- WhatsApp: o botão da aba (Conectar número, Adicionar número) sai do molde (`primary` vazio) e fica no cabeçalho: no computador à direita, centrado no bloco do título; no celular abaixo do subtítulo, à esquerda; abas dividem a largura, com "Exclusões" no lugar de "Lista de exclusão".
- CRM no tablet/iPad e nos apps (768 a 1179px, com barra de abas): o jeito do celular, sem cartão (lista de ponta a ponta) e com título, busca e filtros no vidro por cima da lista, mas com o topo e em medidas de tablet (folga de 24px, título 24px, busca 48px, filtros de 38px numa linha só, rolando de lado).
- Kyon Pay no celular: o título é "Financeiro" e o logo Kyon Pay fica no topo compacto (`marca="pay"` no Topbar): logo depois de a tela abrir o símbolo vira o logo `kyon-pay-fundo-claro/escuro.png` (156,814 × 28,018, escala 24/221) com a mesma revelação do menu; com o menu aberto volta o logo Kyon Med. A partir de 768px, o título é o próprio `kyon-pay-curta.png` (36px de altura, no `h1` com alt "Kyon Pay").
- Ações do cabeçalho no celular numa linha só, como na home (Kyon Pay, Faturamento).
- Cabeçalho no celular (Agenda, Pacientes e Relatórios): o botão principal fica na linha do título, à direita; o subtítulo vai embaixo, numa linha só.
- Telemedicina no celular: título em 32px, subtítulo embaixo e o Nova sala virtual abaixo dele, alinhado à esquerda.
- Badge com ícone fixo pode levar `--bi`/`--bd`/`--bpl` direto no style, sem depender do `badges.js`.
- Select com a seta do sistema leva `data-seta` (regra em `css/app-base.css`): seta própria de 18px a 12px da borda, igual no celular e no computador.
- Tela sem `motion.js` não usa `data-rv`/`data-tfa`/`data-tx`: um molde que liga o motor (`html.motion-ok`) esconde esses elementos da tela e eles nunca acendem.
- Exclusões do WhatsApp: o número em Inter Medium, centrado na foto de perfil em bolinha (ícone de pessoa na tinta fixa, selo do WhatsApp), aviso amarelo com ícone e X, e Adicionar número à esquerda (Molde Lista: `foto`/`fotoWa` na célula do título, `icon`/`close` no banner).
