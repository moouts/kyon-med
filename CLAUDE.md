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
- Ao trocar arquivo de marca, mudar o `?v=` em todas as referências (atual: `?v=20261121c`).

## Vidro
Uma receita só, a mesma dos cards do site: branco 72% com blur. Sem sombra projetada.

- Claro: `rgba(255,255,255,.72)` + `backdrop-filter: blur(24px) saturate(1.6)`. Escuro: `rgba(18,24,41,.72)`.
- Sem suporte a `backdrop-filter`: sólido a 96%.
- Onde vale: cards do site. A barra lateral (`Sidebar.dc.html`) fica sólida em `--surface` em todos os estados.
- Exceção: as páginas de demonstração da barra (sem a coluna de 72px) ainda abrem por cima, com vidro e véu `rgba(17,19,21,.06)`. Ali o desfoque entra só quando a animação de largura termina; nunca animar largura e desfoque juntos.

## Navegação
- Nas telas do app a navegação é a barra de abas (menu shell, no `Topbar.dc.html`) em todas as larguras: celular, tablet/iPad, Mac e Windows. O trilho de 72px saiu das telas (`showSidebar: false`); sem hambúrguer.
- O Menu da barra abre a `Sidebar` completa: folha inteira no celular, painel de 380px à esquerda a partir de 768px, sempre terminando acima da barra (`bottom: var(--abas)`).
- Topo largo (busca, clínica, conta) a partir de 768px; abaixo disso, topo compacto.
- Paciente desenha a própria barra (Mais abre o menu).
- Troca de aba: pílula `--active` atrás do ícone aceso (cheio), desliza com mola; o toque acende a aba na hora, o ícone dá um pulo e a tela troca em 220ms. O índice tocado vai para `sessionStorage` (`kyon-aba`) para o esqueleto e a tela nova acenderem a mesma aba.
- Elemento fixo no rodapé ou raiz de altura fixa desconta `var(--abas, 0px)`.
- O código de empurrar a tela (barra expandida desliza a coluna 200px) continua na Sidebar para quando houver trilho.
