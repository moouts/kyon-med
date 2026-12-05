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
- Onde vale: cards do site e a barra lateral **expandida** (`Sidebar.dc.html`). Trilho de 72px, folha e tela cheia ficam sólidos em `--surface`.
- Na barra, a separação vem do fio de 1px em `--line` na borda direita e do véu `rgba(17,19,21,.06)` sobre o conteúdo. Os dois são obrigatórios.
- O desfoque entra só quando a animação de largura termina. Nunca animar largura e desfoque juntos.
