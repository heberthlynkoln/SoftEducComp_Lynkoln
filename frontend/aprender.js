// Seção 4: material didático para aprender e estudar compiladores.
//   * Como funciona um compilador: as fases, com exemplo e o tipo de erro de cada uma;
//   * Glossário e símbolos: termos e notação usados na ferramenta, com atalho para vê-los;
//   * Exercícios: perguntas de múltipla escolha corrigidas na hora, com explicação;
//   * Jogo "Encontre os erros": fica em jogo.js (e as rodadas em jogo-rodadas.js);
//   * Resumo para revisão: o essencial numa página, que pode ser impressa.
(function () {
  const $ = (id) => document.getElementById(id);
  const avisar = (acao, extra) => window.dispatchEvent(new CustomEvent('didatico', { detail: { acao, ...extra } }));

  function el(tag, props, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'dataset') Object.assign(e.dataset, v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos) if (f !== null && f !== undefined) e.append(f);
    return e;
  }

  // Carrega um código no editor, analisa e abre a aba indicada da seção 3.
  function verNaFerramenta(codigo, aba) {
    const area = $('codigo');
    area.value = codigo;
    area.dispatchEvent(new Event('input', { bubbles: true }));
    $('btn-analisar').click();
    if (aba && window.Analise) window.Analise.ativarAba(aba);
    const alvo = $('titulo-resultados');
    if (alvo && alvo.scrollIntoView) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const botaoVer = (codigo, aba, texto) => el('button', {
    type: 'button', class: 'secundario btn-ver', text: texto || 'Ver na ferramenta',
    onclick: () => verNaFerramenta(codigo, aba),
  });

  // ------------------------------------------------------------------ fases do compilador
  const FASES = [
    {
      nome: 'Análise léxica (scanner)', nesta: 'implementada',
      faz: 'Lê o texto caractere por caractere e o agrupa em tokens (as "palavras" da linguagem), descartando espaços e comentários.',
      entrada: 'texto do programa', saida: 'lista de tokens (categoria, lexema, linha, coluna)',
      exemplo: 'total = preco * 2  →  IDENTIFICADOR(total) OPERADOR_ATRIBUICAO(=) IDENTIFICADOR(preco) OPERADOR_ARITMETICO(*) LITERAL_INTEIRO(2)',
      erro: 'Erro léxico: um trecho que não forma nenhum token, como @ ou 2x.',
      codigo: 'total = preco * 2\n', aba: 'aba-tokens',
    },
    {
      nome: 'Análise sintática (parser)', nesta: 'implementada',
      faz: 'Verifica se a sequência de tokens segue a gramática e constrói a árvore sintática (AST), que mostra a estrutura do programa.',
      entrada: 'lista de tokens', saida: 'árvore sintática abstrata (AST)',
      exemplo: 'Em 2 + 3 * 4, a gramática faz a multiplicação ficar abaixo da adição na árvore: ela é calculada antes.',
      erro: 'Erro sintático: tokens válidos na ordem errada, como x = 1 + * 2 ou um parêntese sem fechar.',
      codigo: 'resultado = 2 + 3 * 4\n', aba: 'aba-arvore',
    },
    {
      nome: 'Análise semântica', nesta: 'Etapa 5 (ainda não implementada)',
      faz: 'Verifica o significado: se as variáveis receberam valor antes de serem usadas e se os tipos combinam. Usa a AST e uma tabela de símbolos.',
      entrada: 'AST', saida: 'AST verificada e tabela de símbolos',
      exemplo: 'y = x + 1 está correto na sintaxe, mas é um erro semântico se x nunca recebeu valor.',
      erro: 'Erro semântico: variável sem valor, número somado com texto.',
    },
    {
      nome: 'Geração de código intermediário', nesta: 'fora do escopo',
      faz: 'Traduz a AST para uma representação mais simples e próxima da máquina, como o código de três endereços.',
      entrada: 'AST verificada', saida: 'código intermediário',
      exemplo: 'x = 2 + 3 * 4  →  t1 = 3 * 4;  t2 = 2 + t1;  x = t2  (repare: a ordem é a da árvore!)',
    },
    {
      nome: 'Otimização', nesta: 'fora do escopo',
      faz: 'Melhora o código intermediário sem mudar o resultado: remove cálculos repetidos, calcula constantes antes.',
      entrada: 'código intermediário', saida: 'código intermediário otimizado',
      exemplo: 't1 = 3 * 4 pode virar t1 = 12 já na compilação (dobra de constantes).',
    },
    {
      nome: 'Geração de código', nesta: 'fora do escopo',
      faz: 'Produz o código final para a máquina ou para uma máquina virtual (o Python gera bytecode).',
      entrada: 'código intermediário otimizado', saida: 'código executável',
    },
  ];

  function renderizarFases() {
    const painel = $('painel-fases');
    const ol = el('ol', { class: 'fases-compilador' });
    FASES.forEach((f, i) => {
      const li = el('li', { class: `fase-compilador ${f.nesta === 'implementada' ? 'implementada' : ''}` },
        el('h3', null, `${i + 1}. ${f.nome} `, el('span', { class: 'selo-nesta', text: f.nesta === 'implementada' ? 'nesta ferramenta' : f.nesta })),
        el('p', { text: f.faz }),
        el('p', { class: 'ajuda' }, el('strong', { text: 'Entrada: ' }), f.entrada, ' → ', el('strong', { text: 'Saída: ' }), f.saida));
      if (f.exemplo) li.append(el('p', null, el('strong', { text: 'Exemplo: ' }), el('code', { text: f.exemplo })));
      if (f.erro) li.append(el('p', null, el('strong', { text: 'Erros desta fase: ' }), f.erro));
      if (f.codigo) li.append(botaoVer(f.codigo, f.aba, f.aba === 'aba-tokens' ? 'Ver os tokens na ferramenta' : 'Ver a árvore na ferramenta'));
      ol.append(li);
    });
    painel.replaceChildren(
      el('p', null, 'Um compilador traduz um programa em várias ', el('strong', { text: 'fases' }),
        ': a saída de uma é a entrada da próxima. Esta ferramenta mostra as duas primeiras, que formam o "front-end" do compilador e são as que detectam os erros de escrita do programa.'),
      ol,
      el('p', { class: 'ajuda', text: 'Dica de estudo: cada fase pega um tipo diferente de erro. Ao ver um erro, pergunte "em que fase ele foi detectado?" — isso diz onde está o problema (nas palavras, na frase ou no significado).' }));
  }

  // ------------------------------------------------------------------ glossário e símbolos
  const GLOSSARIO = [
    ['Compilador', 'Programa que traduz um código-fonte para outra forma (código de máquina, bytecode), passando por fases.', null],
    ['Token', 'Categoria de uma "palavra" do programa: IDENTIFICADOR, LITERAL_INTEIRO, OPERADOR_ARITMETICO…', ['x = 5', 'aba-tokens']],
    ['Lexema', 'O trecho exato do código que formou um token. Em total = 5, "total" é o lexema de um token IDENTIFICADOR.', ['total = 5', 'aba-tokens']],
    ['Scanner (analisador léxico)', 'Parte do compilador que transforma o texto em tokens.', null],
    ['Parser (analisador sintático)', 'Parte do compilador que verifica se os tokens seguem a gramática e constrói a árvore.', null],
    ['Gramática', 'Conjunto de regras (produções) que define quais sequências de tokens formam programas válidos.', [null, 'aba-gramatica']],
    ['Produção (regra)', 'Uma regra da gramática, como EXPR → TERMO EXPR\'. Lê-se: "uma EXPR é um TERMO seguido de EXPR\'".', [null, 'aba-gramatica']],
    ['Terminal', 'Símbolo que aparece no código, ou seja, um token: identificador, +, (, NOVA_LINHA…', null],
    ['Não-terminal', 'Símbolo da gramática que representa uma construção a ser reconhecida: EXPR, TERMO, FATOR… (escrito em maiúsculas).', null],
    ['Símbolo inicial', 'O não-terminal por onde a análise começa: aqui, PROGRAMA.', null],
    ['Derivação', 'A sequência de aplicações de regras que transforma o símbolo inicial no programa. O passo a passo mostra a derivação feita pelo parser.', ['x = 1 + 2', 'aba-passos']],
    ['Árvore de derivação', 'Árvore com TODOS os símbolos usados na derivação, inclusive EXPR\', TERMO\' e ε.', null],
    ['AST (árvore sintática abstrata)', 'Versão simplificada da árvore de derivação: guarda só o que importa para o significado (operações, valores, atribuições).', ['x = 1 + 2 * 3', 'aba-arvore']],
    ['Nó interno e folha', 'Nó interno tem filhos (atribuição, operação); folha não tem (identificador, número, texto).', ['x = a + 1', 'aba-arvore']],
    ['Precedência', 'Qual operador é calculado primeiro quando não há parênteses: * e / antes de + e -. Na árvore, quem tem precedência maior fica mais embaixo.', ['r = 2 + 3 * 4', 'aba-arvore']],
    ['Associatividade', 'Em operadores de mesmo nível, a ordem do cálculo. Aqui, todos associam à esquerda: 20 - 5 - 3 = (20 - 5) - 3.', ['r = 20 - 5 - 3', 'aba-arvore']],
    ['ε (épsilon, vazio)', 'Produção que não consome nenhum token. EXPR\' → ε permite que a expressão termine quando não há mais + ou -.', null],
    ['FIRST(A)', 'Os terminais que podem COMEÇAR uma construção A. FIRST(FATOR) = { identificador, numero, string, ( }.', [null, 'aba-gramatica']],
    ['FOLLOW(A)', 'Os terminais que podem vir LOGO DEPOIS de A. Usado para decidir quando aplicar uma regra ε.', [null, 'aba-gramatica']],
    ['LL(1)', 'Tipo de parser que lê da esquerda para a direita (L), constrói a derivação mais à esquerda (L) e olha 1 token à frente (1) para decidir a regra.', null],
    ['Tabela M (tabela preditiva)', 'Tabela que diz, para cada não-terminal no topo da pilha e cada próximo token, qual regra aplicar. Célula vazia = erro sintático.', ['x = 1 + * 2', 'aba-gramatica']],
    ['Pilha do parser', 'Guarda o que ainda falta reconhecer. Começa com $ PROGRAMA; o parser compara o topo com o próximo token.', ['x = 1', 'aba-passos']],
    ['Ação semântica', 'Instrução colocada entre os símbolos de uma regra para construir a AST enquanto o parser trabalha. Aparece como {bin}, {id}…', ['x = 1 + 2', 'aba-passos']],
    ['Erro léxico', 'Trecho que não forma nenhum token (caractere inválido, número malformado, string sem fechar).', ['x = 1 @ 2', null]],
    ['Erro sintático', 'Tokens válidos numa ordem que a gramática não aceita.', ['x = 1 + * 2', null]],
    ['Recuperação de erros', 'Técnica para o parser continuar depois de um erro e encontrar outros. Esta ferramenta não usa: para no primeiro erro sintático.', null],
  ];

  const SIMBOLOS = [
    ['→', 'Separa o lado esquerdo e o direito de uma regra. EXPR → TERMO EXPR\' lê-se "EXPR produz TERMO seguido de EXPR\'".'],
    ['|', '"Ou": separa alternativas da mesma regra. FATOR → identificador | numero.'],
    ['ε', 'Vazio: a regra não consome nenhum token.'],
    ['$', 'Marca de fim: fica no fundo da pilha e no fim da entrada. $ com $ = programa aceito.'],
    ["EXPR'  TERMO'", 'O apóstrofo ("linha") indica a continuação de EXPR/TERMO: os próximos + - ou * /.'],
    ['MAIÚSCULAS', 'Não-terminais: construções a reconhecer (PROGRAMA, EXPR, FATOR).'],
    ['minúsculas e símbolos', 'Terminais: tokens que aparecem no código (identificador, numero, +, ( ).'],
    ['NOVA_LINHA', 'O fim de uma linha, que termina cada atribuição.'],
    ['{bin}  {id}  {atrib}', 'Ações semânticas no passo a passo: montam os nós da AST.'],
    ['M[A, a]', 'Célula da tabela M: linha do não-terminal A, coluna do terminal a.'],
    ['✗ na tabela M', 'Célula vazia onde a análise falhou.'],
    ['^^^ embaixo do código', 'Marca a posição exata do erro na linha.'],
    ['⏎ e ∎ no código analisado', 'O erro está no fim da linha (⏎) ou no fim do código (∎).'],
    ['1º, 2º… na árvore', 'Ordem em que as operações de cada atribuição são calculadas.'],
    ['esq / dir, alvo / valor', 'Rótulos das ligações da árvore: operando da esquerda/direita; variável e valor da atribuição.'],
  ];

  function renderizarGlossario() {
    const painel = $('painel-glossario');
    const busca = el('input', { type: 'search', id: 'busca-glossario', placeholder: 'Buscar termo (ex.: FIRST, lexema, precedência)', 'aria-label': 'Buscar no glossário' });
    const lista = el('dl', { class: 'glossario', id: 'lista-glossario' });
    GLOSSARIO.forEach(([termo, def, ver]) => {
      const dd = el('dd', null, def);
      if (ver) {
        const [codigo, aba] = ver;
        if (codigo) dd.append(' ', botaoVer(codigo + '\n', aba, 'Ver exemplo'));
        else dd.append(' ', el('button', { type: 'button', class: 'secundario btn-ver', text: 'Ver na ferramenta',
          onclick: () => verNaFerramenta('x = 1 + 2 * 3\n', aba) }));
      }
      lista.append(el('div', { class: 'termo', dataset: { busca: (termo + ' ' + def).toLowerCase() } }, el('dt', { text: termo }), dd));
    });
    busca.addEventListener('input', () => {
      const q = busca.value.trim().toLowerCase();
      let n = 0;
      lista.querySelectorAll('.termo').forEach((t) => { const ok = !q || t.dataset.busca.includes(q); t.hidden = !ok; if (ok) n++; });
      $('contagem-glossario').textContent = q ? `${n} termo(s) encontrado(s).` : '';
    });
    const tabela = el('table', { class: 'tabela tabela-simbolos' },
      el('thead', null, el('tr', null, el('th', { scope: 'col', text: 'Símbolo' }), el('th', { scope: 'col', text: 'Significado' }))),
      el('tbody', null, ...SIMBOLOS.map(([s, d]) => el('tr', null, el('td', null, el('code', { text: s })), el('td', { text: d })))));
    painel.replaceChildren(
      el('h3', { text: 'Glossário' }), busca, el('p', { id: 'contagem-glossario', class: 'ajuda', 'aria-live': 'polite' }), lista,
      el('h3', { text: 'Símbolos usados na gramática e na ferramenta' }), el('div', { class: 'tabela-rolavel' }, tabela),
      el('p', { class: 'ajuda', text: 'Os símbolos do desenho da árvore (formas, cores e ligações) estão explicados na legenda da aba "Árvore (AST)".' }));
  }

  // ------------------------------------------------------------------ exercícios
  const EXERCICIOS = [
    { tema: 'Precedência', pergunta: 'Em x = 2 + 3 * 4, qual operação é calculada primeiro?',
      opcoes: ['2 + 3', '3 * 4', 'Depende da ordem em que foram escritas', 'As duas ao mesmo tempo'], certa: 1,
      explicacao: '* tem precedência maior que +. Na árvore, a multiplicação fica abaixo da adição: x = 2 + (3 * 4) = 14.', codigo: 'x = 2 + 3 * 4', aba: 'aba-arvore' },
    { tema: 'Associatividade', pergunta: 'Como a árvore de r = 20 - 5 - 3 agrupa as operações?',
      opcoes: ['(20 - 5) - 3, resultado 12', '20 - (5 - 3), resultado 18', 'As duas formas são iguais', 'Nenhuma: é um erro sintático'], certa: 0,
      explicacao: 'Operadores de mesmo nível associam à esquerda: primeiro 20 - 5, depois o resultado - 3.', codigo: 'r = 20 - 5 - 3', aba: 'aba-arvore' },
    { tema: 'AST', pergunta: 'Na AST de r = (10 + 5) * 2, qual nó é o "valor" da atribuição (o topo da expressão)?',
      opcoes: ['Adição', 'Multiplicação', 'Agrupamento', 'Número 10'], certa: 1,
      explicacao: 'A última operação calculada fica no topo. Os parênteses fazem a adição ser calculada antes, então ela fica embaixo, dentro do Agrupamento.', codigo: 'r = (10 + 5) * 2', aba: 'aba-arvore' },
    { tema: 'AST', pergunta: 'Quantos nós de operação tem a AST de y = a * b + c * d?',
      opcoes: ['2', '3', '4', '7'], certa: 1,
      explicacao: 'Duas multiplicações (a * b e c * d) e uma adição que as junta: 3 operações. As letras são folhas.', codigo: 'y = a * b + c * d', aba: 'aba-arvore' },
    { tema: 'Tipos de erro', pergunta: 'Que tipo de erro há em x = 1 @ 2?',
      opcoes: ['Léxico', 'Sintático', 'Semântico', 'Nenhum'], certa: 0,
      explicacao: 'O @ não forma nenhum token da linguagem: o scanner falha antes de o parser começar.', codigo: 'x = 1 @ 2', aba: null },
    { tema: 'Tipos de erro', pergunta: 'Que tipo de erro há em x = 1 + * 2?',
      opcoes: ['Léxico', 'Sintático', 'Semântico', 'Nenhum'], certa: 1,
      explicacao: 'Todos os tokens são válidos, mas dois operadores seguidos não seguem a gramática: falta um operando depois do +.', codigo: 'x = 1 + * 2', aba: null },
    { tema: 'Tipos de erro', pergunta: 'Em if = 5, em que fase o erro é detectado?',
      opcoes: ['Léxica, porque if não é um token', 'Sintática, porque if é palavra reservada e não pode ser nome de variável', 'Semântica', 'Não há erro'], certa: 1,
      explicacao: 'O scanner reconhece if como PALAVRA_RESERVADA (um token válido). Quem recusa é o parser: a atribuição precisa começar com um identificador.', codigo: 'if = 5', aba: 'aba-tokens' },
    { tema: 'Tipos de erro', pergunta: 'Por que esta ferramenta não executa o parser quando há erro léxico?',
      opcoes: ['Para economizar tempo', 'Porque o parser não aceita tokens', 'Porque tokens inválidos fariam o parser apontar erros que não existem no código', 'Porque o Python faz assim'], certa: 2,
      explicacao: 'Se o @ de x = 1 @ 2 fosse ignorado, o parser veria x = 1 2 e acusaria um erro sintático falso.', codigo: null },
    { tema: 'Conceitos', pergunta: 'O que é um lexema?',
      opcoes: ['A categoria de um token', 'O trecho exato do código que formou o token', 'Uma regra da gramática', 'Um nó da árvore'], certa: 1,
      explicacao: 'Em preco = 10, "preco" é o lexema; IDENTIFICADOR é o token (a categoria).', codigo: 'preco = 10', aba: 'aba-tokens' },
    { tema: 'Gramática', pergunta: 'Para que serve a produção EXPR\' → ε?',
      opcoes: ['Para aceitar programas vazios', 'Para a expressão terminar quando não há mais + ou -', 'Para tratar os parênteses', 'Para indicar erro'], certa: 1,
      explicacao: 'Depois de um termo, se o próximo token não é + nem -, EXPR\' "some" (vira ε) e a expressão termina.', codigo: 'x = 1', aba: 'aba-passos' },
    { tema: 'Gramática', pergunta: 'Qual é o FIRST(FATOR)?',
      opcoes: ['{ +, -, *, / }', '{ identificador, numero, string, ( }', '{ NOVA_LINHA, ) }', '{ = }'], certa: 1,
      explicacao: 'Um fator começa sempre com um operando ou com um parêntese que abre: FATOR → identificador | numero | string | ( EXPR ).', codigo: null, aba: 'aba-gramatica' },
    { tema: 'Tabela M', pergunta: 'O que significa uma célula vazia na tabela M?',
      opcoes: ['Que a regra é ε', 'Que o parser deve pular o token', 'Que há um erro sintático se o parser chegar a ela', 'Que a gramática não é LL(1)'], certa: 2,
      explicacao: 'Se o não-terminal do topo e o próximo token levam a uma célula vazia, nenhuma regra serve: é um erro sintático.', codigo: 'x = 1 + * 2', aba: 'aba-gramatica' },
    { tema: 'Erros', pergunta: 'Em x = (2 + 3, o que o parser espera encontrar no fim?',
      opcoes: ['Apenas ")"', 'Um operador (+ - * /) ou ")"', 'Um identificador', 'O fim da linha'], certa: 1,
      explicacao: 'Depois de 3 a expressão pode continuar com um operador ou o parêntese pode ser fechado. A ferramenta calcula isso pela tabela M.', codigo: 'x = (2 + 3', aba: null },
    { tema: 'AST', pergunta: 'Qual é a diferença entre a AST e a árvore de derivação?',
      opcoes: ['Nenhuma', 'A AST omite detalhes da gramática, como EXPR\', TERMO\', ε e o sinal =', 'A AST tem mais nós', 'A árvore de derivação só tem folhas'], certa: 1,
      explicacao: 'A AST guarda só o que importa para o significado. A derivação completa aparece no passo a passo.', codigo: 'x = 1 + 2', aba: 'aba-passos' },
  ];

  const respostas = new Map();

  function atualizarPlacar() {
    const certas = [...respostas.values()].filter(Boolean).length;
    $('placar-exercicios').textContent = `Acertos: ${certas} de ${respostas.size} respondidas (${EXERCICIOS.length} no total).`;
  }

  function renderizarExercicios() {
    const painel = $('painel-exercicios');
    respostas.clear();
    const lista = el('ol', { class: 'exercicios' });
    EXERCICIOS.forEach((ex, i) => {
      const nome = `ex-${i}`;
      const retorno = el('div', { class: 'retorno', 'aria-live': 'polite' });
      const opcoes = el('div', { class: 'opcoes', role: 'radiogroup', 'aria-labelledby': `${nome}-p` });
      ex.opcoes.forEach((op, j) => {
        const id = `${nome}-${j}`;
        const input = el('input', { type: 'radio', name: nome, id, value: String(j) });
        input.addEventListener('change', () => {
          const acertou = j === ex.certa;
          respostas.set(i, acertou);
          retorno.replaceChildren(
            el('p', { class: acertou ? 'certo' : 'errado', text: acertou ? '✔ Correto!' : `✖ Ainda não. A resposta é: ${ex.opcoes[ex.certa]}.` }),
            el('p', { text: ex.explicacao }));
          if (ex.codigo || ex.aba) retorno.append(botaoVer((ex.codigo || 'x = 1 + 2 * 3') + '\n', ex.aba, 'Ver na ferramenta'));
          li.dataset.resultado = acertou ? 'certo' : 'errado';
          atualizarPlacar();
          avisar('exercicio', { certas: [...respostas.values()].filter(Boolean).length });
        });
        opcoes.append(el('label', { for: id, class: 'opcao' }, input, ' ', op));
      });
      const li = el('li', { class: 'exercicio', dataset: { tema: ex.tema } },
        el('span', { class: 'tema', text: ex.tema }),
        el('p', { id: `${nome}-p`, class: 'pergunta', text: ex.pergunta }),
        opcoes, retorno);
      lista.append(li);
    });
    painel.replaceChildren(
      el('p', { text: 'Responda e veja a correção na hora. Cada resposta traz a explicação e um botão para conferir o exemplo na ferramenta.' }),
      el('p', { id: 'placar-exercicios', class: 'placar', 'aria-live': 'polite' }),
      lista,
      el('button', { type: 'button', class: 'secundario', id: 'btn-refazer', text: 'Recomeçar os exercícios', onclick: renderizarExercicios }),
      proximoPasso('painel-exercicios'));
    atualizarPlacar();
  }

  // Botão "Próximo" no fim de cada aba: conduz o estudante pelo roteiro de estudo.
  const PROXIMO = {
    'painel-fases': ['aba-glossario', '2', 'Glossário — consulte os termos e os símbolos'],
    'painel-glossario': ['aba-exercicios', '3', 'Exercícios — teste o que você aprendeu'],
    'painel-exercicios': ['aba-jogo', '4', 'Jogo — encontre os erros contra o relógio'],
  };
  function proximoPasso(painel) {
    const [aba, num, texto] = PROXIMO[painel];
    return el('div', { class: 'proximo-passo' },
      el('button', { type: 'button', class: 'primario', dataset: { proximoAprender: aba }, onclick: () => { ativar(aba, true); const s = $('secao-aprender'); if (s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
        'Próximo: ', el('span', { class: 'num-aba', 'aria-hidden': 'true', text: num }), `${texto} →`));
  }

  // ------------------------------------------------------------------ resumo para revisão
  function renderizarResumo() {
    const painel = $('painel-resumo');
    const secao = (titulo, ...conteudo) => el('section', { class: 'resumo-secao' }, el('h3', { text: titulo }), ...conteudo);
    const lista = (itens) => el('ul', null, ...itens.map((t) => el('li', null, t)));
    painel.replaceChildren(
      el('div', { class: 'barra-ferramentas' },
        el('button', { type: 'button', class: 'secundario', id: 'btn-imprimir-resumo', text: 'Imprimir ou salvar em PDF', onclick: imprimirResumo })),
      el('article', { class: 'resumo', id: 'resumo-revisao' },
        el('h2', { class: 'titulo-resumo', text: 'Resumo para revisão: análise léxica e sintática' }),
        secao('1. Fases e erros',
          lista([
            'Léxica (scanner): texto → tokens. Erro léxico = caractere ou trecho que não forma token (@, 2x, "abc sem fechar).',
            'Sintática (parser): tokens → árvore. Erro sintático = tokens válidos na ordem errada (x = 1 + * 2).',
            'Semântica: verifica o significado (variável sem valor, tipos). Erro semântico = sintaxe certa, sentido errado.',
            'Pergunta-chave diante de um erro: em que fase ele foi detectado? Isso diz onde corrigir.',
          ])),
        secao('2. Token × lexema',
          el('p', null, 'Lexema é o texto (', el('code', { text: 'preco' }), '); token é a categoria (', el('code', { text: 'IDENTIFICADOR' }), '). Espaços e comentários não viram tokens.')),
        secao('3. A gramática do subconjunto (LL(1))',
          el('pre', { class: 'gramatica-resumo', text:
            'PROGRAMA    → LISTA_ATRIB\nLISTA_ATRIB → ATRIB LISTA_ATRIB | ε\nATRIB       → identificador = EXPR NOVA_LINHA\n' +
            "EXPR        → TERMO EXPR'\nEXPR'       → + TERMO EXPR' | - TERMO EXPR' | ε\nTERMO       → FATOR TERMO'\n" +
            "TERMO'      → * FATOR TERMO' | / FATOR TERMO' | ε\nFATOR       → identificador | numero | string | ( EXPR )" })),
        secao('4. Precedência e associatividade',
          lista([
            'Níveis: ( ) > * / > + -. Quem tem precedência maior fica MAIS EMBAIXO na árvore e é calculado antes.',
            'A gramática garante isso por camadas: EXPR (+ -) usa TERMO (* /), que usa FATOR (operandos e parênteses).',
            'Associatividade à esquerda: 20 - 5 - 3 = (20 - 5) - 3 = 12.',
            'Parênteses criam um novo FATOR com uma EXPR inteira dentro: (2 + 3) * 4 = 20.',
          ])),
        secao('5. FIRST, FOLLOW e tabela M',
          lista([
            'FIRST(A): terminais que podem começar A. FOLLOW(A): terminais que podem vir logo depois de A.',
            'M[A, a] recebe a regra A → α para cada a em FIRST(α); se α pode ser ε, também para cada a em FOLLOW(A).',
            'Uma gramática é LL(1) se nenhuma célula de M recebe duas regras.',
            'Célula vazia alcançada durante a análise = erro sintático. Os tokens esperados são os que têm regra naquela linha.',
          ])),
        secao('6. Algoritmo do parser LL(1)',
          el('ol', null,
            el('li', { text: 'Pilha começa com $ PROGRAMA.' }),
            el('li', { text: 'Topo é terminal: se é igual ao próximo token, desempilha e avança; senão, erro.' }),
            el('li', { text: 'Topo é não-terminal: consulta M[topo, token] e troca o topo pelo lado direito da regra; célula vazia = erro.' }),
            el('li', { text: 'Topo $ e entrada $: programa aceito.' }))),
        secao('7. Tokens, derivação e AST',
          lista([
            'Tokens: a sequência de palavras reconhecidas.',
            "Árvore de derivação: todas as regras aplicadas, com EXPR', TERMO' e ε.",
            'AST: só o essencial. Nós internos = atribuições e operações; folhas = identificadores, números e textos.',
          ])),
        secao('8. Checklist antes da prova',
          lista([
            'Sei dizer o token e o lexema de cada parte de uma linha de código?',
            'Sei desenhar a AST de 2 + 3 * 4 e de (2 + 3) * 4 e explicar a diferença?',
            'Sei calcular FIRST e FOLLOW da gramática acima?',
            'Sei preencher uma célula da tabela M e dizer o que significa uma célula vazia?',
            'Sei simular a pilha do parser para x = 1 + 2?',
            'Sei classificar um erro como léxico, sintático ou semântico?',
          ]))));
  }

  function imprimirResumo() {
    document.body.classList.add('imprimir-resumo');
    const fim = () => { document.body.classList.remove('imprimir-resumo'); window.removeEventListener('afterprint', fim); };
    window.addEventListener('afterprint', fim);
    if (typeof window.print === 'function') {
      try { window.print(); } catch (e) { /* ambiente sem impressão */ }
    }
    setTimeout(fim, 1000);
  }

  // ------------------------------------------------------------------ abas da seção
  const ABAS = ['aba-fases', 'aba-glossario', 'aba-exercicios', 'aba-jogo', 'aba-resumo'];
  function ativar(id, focar) {
    ABAS.forEach((a) => {
      const b = $(a);
      const ativo = a === id;
      b.setAttribute('aria-selected', String(ativo));
      b.setAttribute('tabindex', ativo ? '0' : '-1');
      $(b.getAttribute('aria-controls')).hidden = !ativo;
      if (ativo && focar) b.focus();
    });
    avisar('aprender-aba', { aba: id });
  }
  ABAS.forEach((id, i) => {
    $(id).addEventListener('click', () => ativar(id));
    $(id).addEventListener('keydown', (ev) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (d) { ev.preventDefault(); ativar(ABAS[(i + d + ABAS.length) % ABAS.length], true); }
    });
  });

  renderizarFases();
  renderizarGlossario();
  renderizarExercicios();
  $('painel-fases').append(proximoPasso('painel-fases'));
  $('painel-glossario').append(proximoPasso('painel-glossario'));
  renderizarResumo();

  window.Aprender = { FASES, GLOSSARIO, SIMBOLOS, EXERCICIOS, ativar, verNaFerramenta };
})();
