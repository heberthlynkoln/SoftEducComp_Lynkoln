# Melhorias feitas a partir do questionário de avaliação

Na apresentação parcial, o questionário (Apêndice B do artigo) foi aplicado à turma e ao professor. Os itens com avaliação mais baixa e as sugestões viraram seis pontos de melhoria, todos voltados a **explicar os erros e ensinar compiladores de forma didática**. Esta página registra o que foi feito para cada ponto, onde está e qual teste verifica.

| # | Ponto levantado | Item do questionário | O que foi feito | Onde ver | Testes |
|---|---|---|---|---|---|
| 1 | Melhorar o acompanhamento da construção da árvore passo a passo para entender a precedência | 15 (C16) | (a) Cada passo do parser ganhou uma **explicação em linguagem simples**. O passo-chave diz por que `TERMO' → ε` diante de `+` dá a `*` precedência maior. (b) A árvore em construção agora é **desenhada**: os nós futuros aparecem tracejados com `?` e o nó recém-criado fica destacado, então se vê a multiplicação surgir **antes** da adição. (c) Botões **Próximo nó criado / Nó anterior** pulam direto aos momentos em que a árvore cresce. (d) Painel **"Por que a árvore tem esta forma?"**, com a ordem de cálculo de cada atribuição e o motivo (precedência, associatividade ou parênteses). | Seção 3 → *Passo a passo*; seção 3 → *Árvore (AST)*, embaixo do desenho | `test_dicas.py` (explicações), `didatico.test.js` "(1) Passo a passo e precedência" |
| 2 | Ver o erro léxico separado do sintático deve ajudar a saber onde corrigir | 16 (C16), 8 (C7) | (a) **Linha de fases** (léxica → sintática → semântica) no topo do resultado, mostrando em que fase a análise parou. (b) Cada erro tem **selo da fase**, a **linha do código com o marcador `^`** na coluna exata e um parágrafo explicando o que é aquele tipo de erro. (c) **"Como corrigir"**: dica em linguagem simples e, quando há correção única, a linha sugerida, com o botão *Aplicar a sugestão e analisar de novo*. Toda sugestão é **testada pelo próprio analisador** antes de ser mostrada. (d) Botão *Ver o passo a passo até o erro*. | Seção 2, abaixo do resumo | `test_dicas.py` (51 testes), `didatico.test.js` "(2)", `integracao.test.js` |
| 3 | A ferramenta deve contribuir para a compreensão sobre compiladores, em especial sobre análise sintática | 17 (C11) | Nova **seção 4, Aprender e estudar**. A aba *Como funciona um compilador* traz as 6 fases, com entrada, saída, exemplo e tipo de erro de cada uma, e indica quais estão na ferramenta. A aba *Glossário e símbolos* tem 26 termos com busca e botão "Ver exemplo", que carrega um código e abre a visualização certa, mais uma tabela de 15 símbolos da notação. | Seção 4 | `didatico.test.js` "(3)(4)" |
| 4 | A ferramenta deve ser útil para estudar antes de uma prova ou trabalho | 18 (C11) | Também na seção 4. **Exercícios:** 14 questões de múltipla escolha corrigidas na hora, com explicação, placar e botão para ver o exemplo na ferramenta. **Jogo, encontre os erros** (com tempo, no estilo do jogo dos 7 erros): 5 rodadas com 3 a 5 erros escondidos entre linhas corretas. O aluno clica onde está cada erro; cada acerto mostra a fase, a mensagem e como corrigir; no fim, os erros que faltaram são revelados e explicados. | Seção 4 | `didatico.test.js` "(3)(4)"; o gabarito do jogo é conferido em `test_jogo.py` e, com o backend real, em `integracao.test.js` |
| 5 | AST interativa com o código da caixa de texto, no formato de nós, ligações e folhas | 10 (C8) | Novo **desenho da AST em SVG** (`frontend/arvore-grafica.js`), sem biblioteca externa. Nós internos são retângulos (atribuição) e círculos (operações); folhas são pílulas; as ligações levam rótulos `esq`/`dir` e `alvo`/`valor`. Selos `1º, 2º…` mostram a ordem de cálculo. Interações: clicar destaca o trecho no código e na tabela de tokens; `−/+` recolhe e expande; zoom, arrastar e ajustar à tela; navegação pelas setas. A opção **"Atualizar a análise e a árvore automaticamente enquanto eu digito"** faz a árvore acompanhar a caixa de texto. A visualização em lista continua disponível para leitores de tela. | Seção 3 → *Árvore (AST)*; opção abaixo do botão Analisar | `didatico.test.js` "(5)" |
| 6 | Os símbolos da árvore AST devem ser explicados, com legenda | 10 (C8), 5 (C11) | **Legenda** fixa ao lado do desenho, com um ícone igual ao do desenho para cada forma: programa, atribuição, operação, agrupamento, identificador, número, texto, ligação, ordem de cálculo, `−/+` e nó futuro. Também explica nó interno × folha. O passo a passo ganhou a **legenda dos símbolos da pilha** (não-terminal, terminal, ação, `$`, `ε`, `NOVA_LINHA`, `'`, topo), e o glossário tem a tabela de símbolos da notação. | Seção 3 → *Árvore (AST)* e *Passo a passo*; seção 4 → *Glossário e símbolos* | `didatico.test.js` "(6)" |

## Princípios seguidos

- **Explicar, não só apontar.** Todo erro diz o que aconteceu, por que aquilo é erro naquela fase, onde está (linha, coluna e `^`) e como corrigir.
- **Não dar a resposta pronta sem pensar.** A sugestão de correção vem com o lembrete "tente corrigir sozinho antes de aplicar". No jogo, o aluno procura o erro sozinho antes de ver a explicação.
- **Nunca ensinar errado.** As sugestões de correção são verificadas pelo analisador, e o gabarito do jogo vem do próprio analisador e é conferido por testes (`test_jogo.py`).
- **Não depender só de cor.** As formas, os selos (`FASE 1 · LÉXICA`), os símbolos (✔ ✖ ⏸) e o texto carregam a informação.

## Como avaliar de novo

Os itens 8, 10, 15, 16, 17 e 18 do questionário medem diretamente esses pontos. Para o artigo, vale reaplicar o questionário depois desta versão e comparar as médias desses itens com a primeira aplicação, registrando as duas datas. É uma comparação de percepção, não de aprendizagem.

## Ajuste posterior (01/12/2026): jogo no lugar dos desafios

O modo "Desafios" (classificar um código como sem erro, erro léxico ou erro sintático) foi **substituído** por um jogo com tempo, no estilo do jogo dos 7 erros (`frontend/jogo.js`, rodadas em `frontend/jogo-rodadas.js`). Em vez de só classificar, o aluno precisa **localizar** cada erro no código, que é a habilidade pedida no ponto 2 (saber onde corrigir).

**Como as posições dos erros são obtidas.** O parser para no primeiro erro sintático, então cada rodada tem no máximo um erro por linha, e cada linha é enviada separadamente ao analisador quando a rodada começa. Assim, as posições e as explicações vêm do próprio analisador, e não de um gabarito digitado à mão.

**Regras.**
- Um clique a até 2 colunas do erro conta como acerto.
- Se o problema é algo que falta no fim da linha, o aluno clica no ⏎.
- Clique errado: −5 s. Dica: −10 s.
- Cada acerto vale 100 pontos, e o tempo que sobrar vale 2 pontos por segundo.

### 100 rodadas

O jogo passou a ter **100 rodadas** em três níveis:

| Nível | Rodadas | Linhas | Erros | Tempo |
|---|---|---|---|---|
| Fácil | 30 | 6 | 3 | 100 s |
| Médio | 40 | 7 ou 8 | 4 | 120 s |
| Difícil | 30 | 8 ou 9 | 5 | 150 s |

As rodadas são **geradas** por `scripts/gerar-rodadas.py`, a partir de 20 temas do dia a dia (loja, escola, viagem, banco…) e de 28 tipos de erro. Cada nível tem os seus tipos:

| Nível | Erros léxicos | Erros sintáticos |
|---|---|---|
| Fácil | `@`, `$`, `?`, string sem fechar | operando faltando, `=` faltando, operadores seguidos, `)` sobrando |
| Médio | os do fácil, mais `2x`, `×` e `÷` | os do fácil, mais `(` sem fechar, palavra reservada como nome, vírgula decimal e falta de operador |
| Difícil | os anteriores, mais `1.2.3` e `5e3` | `//`, `**`, `+=`, `-` unário, `= =`, `()`, chamada de função, `;` e lados trocados |

A geração usa uma semente fixa: rodar o gerador de novo produz exatamente o mesmo arquivo. Cada linha é conferida pelo analisador durante a geração: as linhas corretas não podem ter erro, e as erradas precisam ter exatamente um erro, da fase pretendida e com dica. As 5 rodadas feitas à mão continuam entre elas, no nível correspondente. O teste `test_jogo.py` confere as 100 rodadas a cada execução.

## Ajuste posterior (02/12/2026): layout didático

Pedido: deixar a página inteira didática e fácil de usar, para que o aluno aprenda sozinho. Os problemas vistos na versão anterior eram: a página não dizia por onde começar nem em que ordem seguir; o resultado começava por detalhes técnicos (bytes, "o backend recebeu…") antes de dizer se o programa estava certo; as abas não seguiam a ordem das fases; e, ao clicar na árvore, o código saía da tela.

| Problema | O que foi feito | Teste |
|---|---|---|
| Não havia um caminho de estudo | **Trilha de aprendizagem** com 8 missões em ordem pedagógica, que se marcam sozinhas pelo que o aluno faz, com barra de progresso, aviso da próxima missão e botão *Fazer agora* | `layout.test.js` "Trilha de aprendizagem" |
| Difícil se localizar numa página longa | **Menu fixo** com as seções numeradas e o progresso; cada seção começa com um **objetivo** | `layout.test.js` "Estrutura" |
| Quem chega não sabe o que fazer | **Comece aqui** com três atalhos (exemplo válido, exemplo com erro, escrever) | `layout.test.js` "Comece aqui e veredito" |
| O resultado começava por detalhes técnicos | **Veredito** em destaque (válido / erro léxico / erro sintático) com o próximo passo; detalhes técnicos recolhidos | idem |
| As abas não seguiam a ordem das fases | Abas numeradas **1 Tokens → 2 Árvore → 3 Passo a passo → 4 Gramática**, cada uma com **O que observar** (fase e perguntas-guia) e botão **Próximo**; as abas da seção 4 também viraram um roteiro numerado | `layout.test.js` "Seção 3", `analise.test.js` (abas) |
| O código saía da tela ao explorar a árvore | Em telas largas, o código analisado fica **fixo** ao lado das visualizações | inspeção visual (ver `REGISTRO-TESTES.md`) |

A ordem da trilha segue a do próprio compilador (texto → tokens → árvore → derivação) e só depois passa aos erros, à prática e à revisão: primeiro o aluno vê o caso que funciona, depois o que falha, e então se testa.

**Correção depois do uso (02/12/2026).** Na reprodução automática do passo a passo, a página subia e descia a cada passo e não deixava pausar. Agora o passo a passo fica numa **janela de tamanho fixo**, com controles, explicação, passo atual e árvore em construção. Durante a reprodução só o conteúdo da janela muda, e a página fica parada. Detalhes em `REGISTRO-TESTES.md`.
