# Retrospectiva Tutory 2026

Retrospectiva do aluno, feita com **Next.js (App Router), shadcn/ui e Tailwind CSS v4**, com fundos animados, números em 3D, gráficos que se desenham e objetos 3D de vidro renderizados no Blender.

## Rodar

```bash
npm install
npm run dev
```

| URL | O que abre |
|---|---|
| `localhost:3000` | versão completa (18 telas, dados de exemplo da "Ana") |
| `localhost:3000/?versao=curta` | versão curta (aluno com pouca atividade, 6 telas) |
| `localhost:3000/?tela=8` | abre direto numa tela (útil para apresentar) |

> Todos os números em `lib/mock-data.ts` são **dados de exemplo**, inclusive os da comunidade.

## Responsivo

- **Celular (retrato):** formato stories em tela cheia, sem bordas pretas.
- **Desktop e TV (paisagem):** layout próprio em duas colunas, com o texto à esquerda e o visual à direita, além de setas laterais.
- **Tablet:** também usa o layout de retrato, ajustado à proporção da tela.

O palco é um container CSS (`.stage`). Tudo dentro dele usa a unidade **`cqmin`**: no retrato, 100cqmin é a largura; na paisagem, 100cqmin é a altura. Assim a escala é a mesma em qualquer tela. A variante `land:` (definida em `globals.css`) aplica as regras de paisagem.

## Navegação

- Toque ou clique à direita para avançar e à esquerda para voltar. Segurar pausa.
- Teclado: ← → (ou PageUp/PageDown, para passadores de slide). Espaço ou `P` pausa.
- Clicar numa barra de progresso pula para aquela tela. Há também um botão de pausa no topo.

## Efeitos

| Efeito | Onde fica |
|---|---|
| Botão "iniciar" (power) de vidro 3D renderizado no Blender | tela `Capa` + `public/3d/power_*.webp` |
| Onda de vidro fosco com anéis de luz ao iniciar | `components/retro/glass-ripple.tsx` + `.ripple*` em `globals.css` |
| Transição parallax: texto e visual em velocidades diferentes | `.screen-enter` / `.screen-leave` em `globals.css` |
| Rede neural sutil no fundo, com leve parallax na troca de tela | `components/retro/neural.tsx` |
| Vidro premium: reflexo, chanfro, sombra profunda e feixe de luz na borda | `.glass`, `.glass-bloom` |
| Números 3D de vidro com reflexo e brilho que passa | `Num3D` em `fx.tsx` |
| Cérebro neural 3D girando | `components/retro/brain.tsx` |
| Recorde: esfera que pulsa como coração + bolhas de ar flutuando | `.heartbeat`, `Bubbles` |
| Coruja de cristal (busto) e selo de aço escovado, renderizados no Blender | `public/3d/owl.webp`, `public/3d/medal.webp` |

Animações respeitam o "reduzir movimento" do sistema. Os canvas pausam quando a aba fica oculta.

### Sobre os objetos 3D

São WebP animados **com fundo transparente** (96 quadros renderizados no Blender/Cycles), então não aparece fundo preto em nenhuma transição e funcionam em todos os navegadores. As cenas estão em `E:\PAULO_WEBER\CLAUDE\OUTPUT\RETROSPECTIVA_3D` (`owl_bust.blend`, `medal.blend`, `power.blend`). Para trocar o arquétipo, edite `owl_bust.blend`, renderize os quadros com fundo transparente e gere um novo `owl.webp`.

## Estrutura

```
app/
  globals.css           tokens shadcn + paleta Tutory, vidro, botões, número 3D, animações
  layout.tsx · page.tsx
components/
  ui/                   shadcn: button (variantes gloss/glass), card, badge, progress, switch
  retro/
    story-player.tsx    palco, barras, navegação, pausa, fundo persistente
    layout.tsx          <Screen> retrato/paisagem + tipografia
    fx.tsx              Num3D, CountText, Orbits, Ring, Tilt, Rise, Glass3D, Floaters, Bubbles
    neural.tsx          rede neural de fundo (sutil)
    brain.tsx           cérebro neural 3D
    glass-ripple.tsx    onda de vidro do botão inicial
    screens.tsx         as 20 telas e buildSequence() (regras da sequência)
lib/
  types.ts · mock-data.ts · use-count-up.ts · utils.ts
public/
  logo-tutory-*.png · 3d/{owl,medal}.webp · 3d/power_{idle,lit}.webp
```

## Regras já implementadas (`buildSequence`)

- Versão curta quando `diasEstudados < 7`.
- "Top X% da turma" só aparece se X ≤ 30.
- A tela de redações só aparece se houver redações; o ranking aparece só para o top 10%.
- O cartão compartilhável (em inglês) não mostra nota, acerto nem concurso.
- Um vídeo do mentor por turma (`mentor.videoUrl`).

## Próximos passos (TODO no código)

- Trocar `mock-data` pela API da Tutory Hub (`getRetroData(alunoId)`).
- Exportar o cartão final como PNG no botão **Salvar** (por exemplo, com `html-to-image`).
- Salvar a meta de 2027 via API.
- Cadastrar `mentor.videoUrl` por turma.

## Rodada 6 (referências Pinterest)
- **Números**: face em cromado líquido (`.text-chrome`) com azuis Tutory escorrendo e extrusão mais funda.
- **Esfera de pontos** (`components/retro/dot-sphere.tsx`): partículas em onda, pulsando como coração — telas *Seu dia recorde* e *Questões*. Bolas flutuantes removidas.
- **Coruja**: nova estátua 3D branca (Blender `owl_statue.blend`) → `public/3d/owl.webp`, maior no Perfil e no Cartão.
- **Cartão final**: azul-marinho profundo com onda de luz que se move como água (`.water`).

## Rodada 7 (refino "anti-cara de IA")
Base: princípios das skills Make Interfaces Feel Better, Emil Kowalski, Impeccable, Hallmark, Taste e Frontend Design.
- **Tipografia**: Manrope (fonte oficial, `app/fonts/Manrope.woff2` via `next/font/local`), títulos ExtraBold, destaque em Light itálico azul, `antialiased`, `text-wrap: balance/pretty`.
- **Superfícies**: bordas trocadas por contorno de luz em sombra no cartão; ícone em azulejo removido (fio de luz no lugar).
- **Interação**: `active:scale-[0.96]`, nada de `transition: all`, hover ≤150 ms.
- **Esfera de pontos**: menor, sem pulsar, ondas lentas e opacidade baixa (Recorde e Questões).
- **Transição parallax construída**: visual (camada funda) → texto montado linha a linha → caixas → reflexo de vidro na frente; saída curta e suave, sempre ease-out.

## Rodada 8 · três modelos visuais
Botão **Modelo 01 · 02 · 03** no cabeçalho (ou tecla **M**, ou `?modelo=2`). Mesma copy e sequência; muda a estética.

| Modelo | Estética | Transição |
|---|---|---|
| 01 · Vidro | vidro premium, rede neural, números cromados 3D | parallax construído |
| 02 · Deck | apresentação editorial de dados: grade de 12 colunas, painéis finos, picos de luz (`ridge.tsx`), vidro iridescente (Blender) | páginas empurradas na horizontal + fio de luz que varre |
| 03 · Pôster | cartaz de evento: Anton condensada gigante, cromo líquido iridescente (Blender), curvas de nível, fluido azul, ingresso para entrar | câmera avançando em zigue-zague (`.zz-camera`), páginas flutuando |

- Granulado de filme em todos os modelos (`FilmGrain`, baixo → moderado).
- Tema por `data-model` no palco (`lib/model.tsx`, CSS no fim de `globals.css`); fundos em `components/retro/backdrops.tsx`.
- 3D novos: `public/3d/glass_blob.webp`, `chrome_a.webp`, `chrome_b.webp` (cena `RETROSPECTIVA_3D/modelos/modelos_2_3.blend`).
- Fontes: Manrope (marca) e Anton (OFL, `app/fonts/Anton-OFL.txt`).

## Rodada 9 · variação de formas
- Cada modelo tem telas próprias: `screens-deck.tsx` (modelo 2) e `screens-poster.tsx` (modelo 3); o `buildSequence` escolhe a variação pelo modelo ativo e cai na base (`screens.tsx`) quando não há.
- Modelo 2 virou deck violeta iridescente (Montserrat, gradiente azul → violeta → rosa) com uma visualização diferente por tela: unidades, mapa de calor com legenda, colunas com eixo, tabela, barra empilhada, linha anotada, medidor, slope chart, barras de meta, janela de player, relatório anual.
- Modelo 3: linhas de informação com fios, adesivos, ingressos, carimbo girando, lineup, números vazados → cromados, passe "all access" com canhoto e código de barras.
- Corujas por modelo: estátua branca (1), vidro iridescente `owl_glass.webp` (2), cromo `owl_chrome.webp` (3).
- Modelo 1 com menos caixas: pílula de vidro, barra dividida, chips flutuando no cérebro.

## Rodada 10
- Fontes novas (OFL): Unbounded (títulos e números do modelo 2), Permanent Marker + Rubik Wet Paint (capa de rua do modelo 3). Licenças em `app/fonts/LICENCAS.txt`.
- Tópicos "01 · Dedicação" etc. removidos de todas as telas (`Overline` ignora marcadores de capítulo).
- Números com contagem tipo cronômetro também em textos ("6h12", "22h–00h", "+31 p.p."): `useTickText` / `Tick`.
- Texto em degradê não corta mais glifos, acentos nem descendentes (folga interna compensada).
- Modelo 2: capa com cérebro 3D girando 360° (`brain_spin.webp`) sobre plataforma holográfica e botão power no canto; "A Esmeralda Constante" com esmeralda de vidro girando (`emerald_spin.webp`); cartão com trajetória, gráfico com pulsos e esmeralda; selo girando 360° (`medal_spin.webp`).
- Modelo 3: capa grafite com convite torto e luzes coloridas; convite também na tela de horas; ondas lineares em tela cheia com movimento; transição zigue-zague mais fluida; anel de cromo novo (`chrome_ring.webp`); "O Soldado Constante" com plaqueta militar 3D (`dogtag_swing.webp`) no perfil e no passe; vídeo com borda iluminada; selo como esfera de cristal gravada a laser (`crystal_swing.webp`).
- Cenas Blender: `RETROSPECTIVA_3D/modelos/modelos_2_3.blend` (cérebro, esmeralda, anel, plaqueta, esfera) e `medal.blend` (selo 360°).

## Rodada 11
- Modelo 2: cérebro de vidro (`brain_glass_spin.webp`); gráfico do cartão sem pulsos, só ondulação leve das linhas (`RidgePeaks wave`).
- Modelo 3: destaques dos títulos em fonte de rua (Permanent Marker, inclinada, em degradê), números de destaque no formato de ingresso; cérebro neural original de volta na tela 10, mais vivo; anel do recorde menor e balançando de lado; plaqueta vertical com corrente completa (`dogtag_v.webp`); selo em esfera de aço escovado gravada a laser girando 360° (`steel_sphere_spin.webp`).

## Rodada 13 · desempenho
Medido com CPU 4x mais lenta (celular intermediário). Antes → depois (fps): M1 tela 2 14 → 56; M2 tela 5 10 → 38; M2 capa 13 → 58; M3 capa 15 → 56; M3 recorde 17 → 54.
- Gráfico de picos sem `shadowBlur` (brilho com traço duplo), 30 fps, menos pontos.
- Todos os canvas: limite de fps, pausa fora da tela/aba oculta (`IntersectionObserver`), `devicePixelRatio` limitado.
- Manchas do pôster sem desfoque animado nem mesclagem; ondas com 18 linhas e um só movimento.
- Brilho dos números em `text-shadow` numa camada (não mais filtro recalculado); cromado escorre uma vez e para; reflexo só no desktop.
- Granulado parado no tamanho da tela; brilhos dos ingressos e do cérebro como luz fixa atrás (sem `filter`).
- Contorno animado dos cartões de vidro parado no celular.
- 3D recomprimidos (~5,4 MB → ~4 MB), decodificação assíncrona e pré-carregamento em segundo plano do modelo ativo; JS do protótipo minificado (1 MB → 430 KB).

## Rodada 14 · revisão do time de TI (PR #1)
Os 11 pontos do comentário da revisão, aplicados aos três modelos:
1. **Grade no desktop:** a primeira tentativa (coluna 9:16 no centro) deixava o desktop com cara de celular e foi desfeita. O desktop voltou a ocupar a tela inteira, com layout próprio em paisagem (texto à esquerda, visual à direita), cabeçalho completo e setas nas bordas. Tudo foi conferido para não vazar nem cortar (ver "Responsividade" abaixo).
2. **Escala tipográfica:** números grandes caíram de até 34cqmin para quatro degraus (12 · 16 · 20 · 26cqmin); legendas subiram.
3. **3D no desktop:** os renders têm 400px e agora nunca são exibidos maiores que isso (classe `.hero-3d`, `max-width/height: 400px`). Antes chegavam a 713px em 1920×1080. Se ficarem suaves em telas HiDPI, reexportar em 800px e subir o limite.
4. **Legendas no celular:** nada abaixo de 3,1cqmin (≈12px em 390px de largura); legendas com opacidade de 65% em vez de 35–55%. Telas mais baixas (proporção ≥ 1:2, desktop e celulares tipo 375×667) ganham respiro e título um pouco menores para nada se sobrepor.
5. **M1 "312h":** removido o `-webkit-text-stroke` da face do número (os cantos cruzados sumiram).
6. **M1 aulas:** os cartões de vidro não se sobrepõem mais; ficam espaçados e com opacidade cheia.
7. **M1 perfil:** os traços agora têm ícone pelo assunto (lua para "à noite", calendário para "não falha", troféu para "% da turma"), sem 01/02/03.
8. **M2 "Você dedicou":** os blocos formam duas fileiras iguais que ocupam a largura toda (13 + 13), sem quebrar em 25 + 1.
9. **M3 maior sequência:** os dias comuns ficaram mais apagados, a sequência ganhou laranja quente e o início e fim aparecem anotados embaixo (19/jul → 3/set).
10. **M2 fontes:** títulos e marcadores em Manrope ExtraBold (a fonte da marca); Unbounded só nos números. Montserrat saiu do projeto.
11. **M3 fontes:** Anton trocada por Big Shoulders Display (condensada contemporânea); Rubik Wet Paint saiu (o "2026" da capa usa a condensada com o preenchimento cromado); Permanent Marker ficou como única fonte expressiva, só nos destaques. Total do modelo: 3 famílias (Big Shoulders, Permanent Marker, Manrope).

### Responsividade (correção depois da revisão)
- **Mudança:** o player voltou a ocupar a janela inteira em qualquer tela. O layout de cada tela muda pela orientação do container (`land:`), e telas largas em pé (tablet) usam a variante nova `wide:` (proporção ≥ 3:5).
- **Desktop:** legendas com no mínimo 1,8cqmin (~16px em 900px de altura); números grandes em quatro degraus (13 · 16 · 20 · 26cqmin).
- **Correções:**
  - grade de dias do modelo 1 encolhe para caber na coluna;
  - player de vídeo vira 16:9 no tablet;
  - textos com `truncate` que cortavam agora quebram linha;
  - o carimbo e o gráfico de inclinação saíram de baixo das setas.
- **Verificação automática:** script que, para cada tela dos três modelos, aponta elementos fora da área útil, texto cortado por reticências e sobreposição entre texto e visual.
  - Tamanhos testados: 1920×1080, 1440×900, 1366×768, 1280×720, 844×390 (celular deitado), 820×1180 (tablet), 390×844 e 360×640.
  - Resultado: nada vaza. Só aparecem as ondas e a corrente do cartão final, que são decorativas e cortadas de propósito.
