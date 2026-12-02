# Registro de testes

Registro dos comandos executados, dos resultados, das falhas encontradas e das correções feitas. Quando algo não foi executado, aparece como **pendente**.

## Execução de 02/12/2026 (3) — a página ainda se movia na reprodução

Relato: depois da correção anterior, a página continuava subindo e descendo na reprodução automática.

**Causas prováveis e correções.**
1. **Arquivos antigos guardados pelo navegador.** O Nginx não mandava `Cache-Control`. Sem esse cabeçalho, o navegador pode reutilizar um `analise.js` antigo, sem perguntar ao servidor, mesmo depois de `docker compose up --build`; aí a correção não chega à tela.
   - O `nginx.conf` agora manda `Cache-Control: no-cache`, que obriga o navegador a conferir a cada carregamento se o arquivo mudou.
   - O `index.html` carrega cada arquivo com `?v=<versão>`, que força o download da versão nova.
   - O rodapé mostra a versão (`versão 2026-12-02c`), para conferir qual está aberta.
2. **Qualquer mudança de altura acima da janela ainda podia deslocá-la.**
   - A cada passo, a interface mede a posição da janela antes e depois da troca e, se ela se deslocou, devolve-a ao mesmo lugar na tela (`manterJanela` em `analise.js`).
   - A medição e a correção acontecem no mesmo instante, então não interferem quando o aluno rola a página.
   - O *scroll anchoring* automático do navegador foi desligado nessa área.

| Verificação | Resultado |
|---|---|
| `npm test` | **303 aprovados**, 0 reprovados (os testes carregam os arquivos com `?v=`) |
| Chrome a 1366 × 768, 1536 × 864, 1280 × 720, 900 × 800 e 390 × 800, velocidade normal (700 ms) | posição da página, da janela e do botão *Pausar* iguais em todas as medições; *Pausar* funcionou; quando o aluno rolou a página durante a reprodução, a posição escolhida por ele foi mantida |
| Teste da âncora: a cada passo, 50 px de conteúdo inseridos acima da janela | a janela ficou no mesmo lugar da tela (topo a 59 px) em todos os passos; a página compensou sozinha |

## Execução de 02/12/2026 (2) — passo a passo em janela fixa

Problema relatado: durante a reprodução automática do passo a passo, a tela subia e descia sem parar, a ponto de não dar para clicar em *Pausar*.

**Causa.** A cada passo, a interface chamava `scrollIntoView` duas vezes: na linha do código (que fica acima) e na linha da tabela "Todos os passos" (que fica abaixo). Esse comando rola também a página, não só a caixa. Além disso, a caixa de explicação sumia nos passos sem explicação e o quadro do passo atual mudava de altura, o que empurrava o resto da página.

**Correção.**
- No passo a passo, a tabela e o código rolam só dentro das próprias caixas (`rolarDentro`).
- Controles, explicação, passo atual e árvore em construção foram reunidos numa janela de tamanho fixo (`#janela-passos`), com altura fixa para cada parte e conteúdo rolável dentro dela.
- A caixa de explicação nunca fica vazia, e o desenho da árvore em construção tem altura fixa.
- Ao apertar *Reproduzir*, se a janela estiver cortada, a página rola uma única vez para mostrá-la inteira.
- A barra de espaço dentro da janela reproduz e pausa.

| Verificação | Comando | Resultado |
|---|---|---|
| Suíte do frontend | `cd frontend && npm test` | **303 aprovados**, 0 reprovados (+5 em `layout.test.js`; um deles falharia com o código anterior, porque conta as rolagens de página durante a reprodução) |
| Estabilidade da tela | Chrome, 1400 × 900, 1100 × 800 e 390 × 800, reprodução a cada 60 ms, posição medida 40 vezes | posição da página, da janela e do botão *Pausar* iguais nas 40 medições, nos três tamanhos; a janela coube inteira na tela nos três; *Pausar* funcionou; nenhum erro no console |

## Execução de 02/12/2026 — layout didático

Mudanças: menu fixo com as seções numeradas, trilha de aprendizagem com 8 missões automáticas (`frontend/trilha.js`), objetivo em cada seção, "Comece aqui", veredito antes dos detalhes técnicos, abas da seção 3 na ordem das fases (Tokens → Árvore → Passo a passo → Gramática) com "O que observar" e "Próximo", abas da seção 4 numeradas e encadeadas, código fixo ao lado das visualizações e barra de ferramentas da árvore agrupada. O `Dockerfile` do frontend passou a copiar `trilha.js`.

| Verificação | Comando | Resultado |
|---|---|---|
| Suíte do backend | `cd backend && python -m pytest` | **501 aprovados**, 0 reprovados (backend sem mudanças) |
| Suíte do frontend | `cd frontend && npm test` | **298 aprovados**, 0 reprovados (+21 em `layout.test.js`) |
| Inspeção visual | Chrome, 1400 px e 390 px, tema claro e escuro | estado inicial, programa válido, programa com erro, as 4 abas da seção 3 e a seção 4; código fixo ao rolar; largura da página = 390 px em todas as abas no celular; nenhum erro no console |
| Docker Compose | `docker compose up --build` | **Pendente para esta versão** |

Teste antigo alterado: `analise.test.js` "abas acessíveis…" esperava que a seta → saísse da Árvore para Tokens. Com as abas na ordem das fases, Tokens vem **antes** da Árvore; o teste agora confere a ordem completa e as setas nos dois sentidos.

Ajustes feitos depois da inspeção visual: o "Comece aqui" não aparecia ao abrir a página (só depois de Limpar); no celular, a trilha ocupava quase duas telas e passou a mostrar completa só a missão atual; o quadro de resultado tinha uma borda dentro da outra; o aviso de missão cumprida passou a sumir com um clique.

## Execução de 01/12/2026 (3) — jogo com 100 rodadas

| Verificação | Comando | Resultado |
|---|---|---|
| Geração das rodadas | `python scripts/gerar-rodadas.py` | 100 rodadas (30 fáceis, 40 médias, 30 difíceis), 400 erros; duas execuções geraram o mesmo arquivo |
| Suíte do backend | `cd backend && python -m pytest` | **501 aprovados**, 0 reprovados (`test_jogo.py` confere as 100 rodadas, uma a uma) |
| Suíte do frontend | `cd frontend && npm test` | **277 aprovados**, 0 reprovados (o teste com backend real joga uma amostra de 8 rodadas dos três níveis) |
| Inspeção visual | Chrome | lista agrupada por nível, rodada aleatória, progresso; rodada 89 (difícil) jogada com acerto e explicação; nenhum erro no console |

## Execução de 01/12/2026 (2) — jogo "Encontre os erros" no lugar dos desafios

| Verificação | Comando | Resultado |
|---|---|---|
| Suíte do backend | `cd backend && python -m pytest` | **309 aprovados**, 0 reprovados (+10 em `test_jogo.py`, +1 em `test_fixtures_frontend.py`) |
| Suíte do frontend | `cd frontend && npm test` | **276 aprovados**, 0 reprovados (testes dos desafios substituídos por 12 testes do jogo; o teste com backend real confere as 5 rodadas) |
| Inspeção visual | Chrome | rodada 1: acerto circulado, clique errado com penalidade, fim com erros revelados e explicados; nenhum erro no console |

Ajustes feitos depois da inspeção visual:
- Os erros de vários caracteres passaram a ter uma marca contínua.
- A mensagem do analisador citava "linha 1", porque cada linha é analisada sozinha; agora mostra a linha real do jogo, e um teste cobre isso.

## Execução de 01/12/2026 — melhorias pós-questionário

Mudanças: dicas de correção validadas (`backend/dicas.py`), explicação didática em cada passo do parser, desenho da AST em SVG (`frontend/arvore-grafica.js`), legenda, ordem de cálculo, linha de fases e "como corrigir" nos erros, seção Aprender e estudar (`frontend/aprender.js`) e análise automática. Ver [etapa4/melhorias-questionario.md](etapa4/melhorias-questionario.md).

**Ambiente:** Linux, Python 3.13, Node.js 22, Vitest 2.1.9, jsdom 25; inspeção visual no Google Chrome (headless).

| Verificação | Comando | Resultado |
|---|---|---|
| Suíte do backend | `cd backend && python -m pytest` | **298 aprovados**, 0 reprovados (eram 247; +51 em `test_dicas.py`) |
| Suíte do frontend | `cd frontend && npm test` | **265 aprovados**, 0 reprovados (eram 229; +34 em `didatico.test.js` e +2 em `integracao.test.js`, com o backend real) |
| Fixtures da interface | `python scripts/gerar-fixtures.py` | regravadas (as respostas ganharam `dica`, `linha_sugerida` e `explicacao` nos passos); conferidas por `test_fixtures_frontend.py` |
| Inspeção visual | Chrome, 1400 px e 390 px | desenho da AST, legenda, ordem de cálculo, erros com marcador `^` e correção, passo a passo com árvore desenhada, seção 4 e impressão do resumo; largura da página = largura da tela nas 9 abas, nos dois tamanhos; nenhum erro no console |
| Docker Compose | `docker compose up --build` | **Pendente para esta versão.** O `Dockerfile` do frontend passou a copiar `arvore-grafica.js` e `aprender.js`; o backend não tem dependências novas |

Teste antigo alterado: `analise.test.js` "o ponto do erro aparece marcado…" clicava no **primeiro** botão do bloco de erro, supondo que fosse "Mostrar no código". Com o novo bloco "Como corrigir", o primeiro botão passou a ser o de aplicar a sugestão. O teste agora procura o botão pelo texto; o comportamento verificado é o mesmo.

Defeitos encontrados pelos testes novos e corrigidos: "Recolher tudo" não descia na árvore do desenho; a primeira seta do teclado selecionava uma folha em vez da raiz; a explicação de cada passo deixava a suíte 20 vezes mais lenta em programas longos (as linhas do código eram recalculadas a cada nó) e passou a ser calculada uma vez.

## Execução de 24/11/2026 — Etapa 4 (análise sintática e AST)

**Ambiente:** Linux, Python 3.13.18 (o contêiner usa 3.12; a lista de palavras reservadas é a mesma nas duas versões), FastAPI 0.142.2, pytest 8.3.4, Node.js 22.23.5, Vitest 2.1.9, jsdom 25. Navegador para a inspeção visual: Google Chrome (headless, via Playwright).

### Linha de base (antes de qualquer alteração)

| Comando | Resultado |
|---|---|
| `cd backend && python -m pytest` | 83 aprovados, **1 reprovado**: `test_erros.py::test_surrogate_isolado_e_422_e_nao_500` |
| `cd frontend && npm test` | 193 aprovados |

A falha da linha de base era **do próprio teste**: o cliente de teste não consegue serializar o caractere `\ud800` ao montar o JSON e lança `UnicodeEncodeError` antes de a requisição sair. Correção: o teste passou a enviar o corpo já serializado em bytes (`{"codigo": "x = \\ud800"}`), que é o que um navegador enviaria. O comportamento verificado (resposta 422 `CODIGO_INVALIDO`, e não 500) não mudou.

### Resultado final

| Verificação | Comando | Resultado |
|---|---|---|
| Sintaxe Python | `python -m py_compile backend/*.py backend/tests/*.py` | OK |
| Sintaxe JavaScript | `node --check frontend/*.js frontend/tests/*.js` | OK |
| **Suíte do backend** | `cd backend && python -m pytest` | **247 aprovados, 0 reprovados, 0 ignorados** |
| **Suíte do frontend** | `cd frontend && npm install && npm test` | **229 aprovados, 0 reprovados, 0 ignorados** (os 28 testes de integração rodaram com o backend real) |
| Script de integração | `scripts/verificar-integracao.sh` | 17 de 17 OK, mas **contra um servidor substituto** (uvicorn + proxy Python que reproduz o `location /api/` do Nginx), e não contra os contêineres |
| Docker Compose | docker compose up --build | OK em 25/11/2026 (Windows, Docker Desktop): interface em localhost:8080, árvore e erros exibidos |
| Instalação limpa | seção "Como executar" do README | **Pendente** |
| Teste em celular (C12) | roteiro de Materiais e Métodos | **Pendente** em aparelho real. Feita apenas a simulação em largura de 390 px no Chrome (ver abaixo) |

### Testes por arquivo

| Arquivo | Testes | O que verifica |
|---|---|---|
| `backend/tests/test_scanner.py` | 52 | categorias, posições, casamento mais longo, erros léxicos, comentários, linhas em branco, CRLF, Unicode (CT-06 a CT-10, CT-22, CT-25) |
| `backend/tests/test_gramatica.py` | 7 | gramática LL(1) sem conflitos; FIRST, FOLLOW e tabela M comparados com o cálculo manual; o verificador detecta conflito |
| `backend/tests/test_parser.py` | 72 | AST comparada com referências escritas à mão (CT-01 a CT-07, CT-25, CT-26); precedência e associatividade; posições dos nós; erros sintáticos com linha, coluna, encontrado e esperados (CT-11 a CT-19); explicações específicas para 19 combinações inválidas; passo a passo; limites |
| `backend/tests/test_analise_sintatica.py` | 24 | endpoint: tokens + AST + erros; D1 (CT-14); CT-22, CT-27, CT-28; consistência entre posições da AST e dos tokens; tokens consumidos pelo parser = tokens exibidos; entrada grande; profundidade máxima serializável; `/api/gramatica` |
| `backend/tests/test_fixtures_frontend.py` | 6 | as respostas gravadas usadas nos testes da interface são as que o backend produz hoje |
| `backend/tests/test_analisar.py`, `test_erros.py`, `test_processamento.py`, `test_regressao.py`, `test_contrato.py` | 86 | regressão das etapas anteriores + documentação dos novos códigos e campos |
| `frontend/tests/analise.test.js` | 31 | árvore (precedência, ARIA, teclado, expandir/recolher, filtro, exportação JSON), destaque do nó no código e na tabela de tokens, erros por fase, marcação do ponto do erro, "Selecionar no editor", passo a passo (navegação, árvore em construção, reprodução), tabela M com a célula do erro, entradas grandes, HTML exibido como texto |
| `frontend/tests/integracao.test.js` | 28 | backend real: os 10 exemplos mostram o resultado do seu grupo (CT-27), erro léxico real, consistência tokens ↔ código ↔ árvore, contrato HTTP |
| `frontend/tests/interface.test.js`, `exemplos.test.js`, `comunicacao.test.js` | 170 | regressão das etapas anteriores |

### Testes das etapas anteriores que foram alterados

Nenhum teste foi alterado só para passar. As três alterações e seus motivos:

| Teste | Alteração | Motivo |
|---|---|---|
| `test_analisar.py::test_formato_da_resposta_segue_o_contrato` | exigia exatamente os 4 campos antigos; agora exige os 4 antigos **e** os 3 novos | o contrato cresceu por acréscimo (`sucesso`, `lexico`, `sintatico`); os campos antigos foram mantidos e continuam verificados |
| `integracao.test.js` "200: JSON com o formato do contrato" | `toEqual` com os 4 campos → campos antigos com o mesmo valor + verificação do resultado da análise de `x = 5 +` | mesmo motivo |
| `test_erros.py::test_surrogate_isolado_e_422_e_nao_500` | corpo enviado em bytes | defeito do teste, descrito na linha de base |

Os testes da interface usam um backend simulado; as respostas simuladas ganharam os campos novos (`tests/helpers.js`), porque o `api.js` passou a validar o contrato completo.

### Falhas encontradas durante o desenvolvimento e correções

| Falha | Causa | Correção |
|---|---|---|
| HTTP 500 ao analisar `x = ` seguido de 200 parênteses aninhados ou de uma soma com ~290 termos | o serializador JSON do FastAPI/pydantic recusa estruturas com mais de ~126 níveis (`Circular reference detected (depth exceeded)`) | árvores com mais de 100 níveis não são enviadas: a resposta diz que o programa é válido e traz um aviso. Teste de regressão no limite exato (`test_profundidade_maxima_permitida_e_serializada`) |
| Posição de `PROGRAMA` terminava na linha vazia depois da última quebra | o fim era calculado pelo fim do texto | o programa vai do início da primeira atribuição ao fim da última |
| Na largura de 390 px, a página ficava com 483 a 705 px de largura | a coluna da grade usava `1fr`, que cresce com a largura mínima das tabelas | `minmax(0, 1fr)`; as tabelas rolam dentro da própria caixa. Medido de novo: largura da página = 390 px nas quatro abas |
| Erros nos valores esperados de 4 testes novos (contagem de colunas, de folhas e de números feita à mão) | conta errada no teste, e não no código | conferido caractere a caractere e corrigido o valor esperado, com o cálculo anotado no próprio teste |

### Inspeção visual (Chrome, 1400 × 900 e 390 × 844)

Exemplo válido (árvore e destaque), exemplo com erro (bloco de erro, marca do fim da linha), passo a passo até o erro (pilha, árvore parcial), tabela M com a célula ✗, seleção de nó (trecho e linhas da tabela de tokens destacados) e largura de celular. Nenhum erro no console do navegador.

### Pendências para considerar a etapa validada

1. `docker compose up --build` e `scripts/verificar-integracao.sh` com os contêineres no ar.
2. Instalação limpa seguindo só o README.
3. Roteiro de celular (C12) em aparelho Android e iPhone.
4. Reexecutar `python -m pytest` e `npm test` na máquina de desenvolvimento (Windows / Codespaces) e anotar os resultados aqui.
