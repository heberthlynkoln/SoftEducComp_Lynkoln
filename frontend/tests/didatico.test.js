// Melhorias didáticas pedidas no questionário:
//   (1) passo a passo com foco em precedência; (2) erro léxico separado do sintático, com onde e
//   como corrigir; (3)(4) seção para aprender e estudar; (5) AST interativa em nós, ligações e folhas;
//   (6) legenda dos símbolos. Respostas do backend reais, gravadas em tests/fixtures.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregar, clicarAnalisar, esperar } from './helpers.js';

const pasta = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const fixture = (nome) => JSON.parse(readFileSync(path.join(pasta, `${nome}.json`), 'utf-8'));
const saudavel = { ok: true, status: 200, json: async () => ({ status: 'ok' }) };

function backend(extra = {}) {
  const porCodigo = new Map();
  ['valido', 'erro-sintatico', 'erro-fim', 'erro-lexico', 'comentario'].forEach((n) => { const f = fixture(n); porCodigo.set(f.codigo, f); });
  Object.entries(fixture('jogo')).forEach(([codigo, resp]) => porCodigo.set(codigo, resp));
  const enviados = [];
  const impl = (url, op = {}) => {
    if (url === '/api/health') return Promise.resolve(saudavel);
    if (impl.fora && url === '/api/analisar') return Promise.reject(new TypeError('sem rede'));
    if (url === '/api/gramatica') return Promise.resolve({ ok: true, status: 200, json: async () => fixture('gramatica') });
    const { codigo } = JSON.parse(op.body);
    enviados.push(codigo);
    const corpo = extra[codigo] || porCodigo.get(codigo) || { ...fixture('comentario'), codigo };
    return Promise.resolve({ ok: true, status: 200, json: async () => corpo });
  };
  impl.enviados = enviados;
  return impl;
}

async function abrir(nome, opcoes = {}) {
  const fetchImpl = backend(opcoes.extra);
  const t = await carregar({ fetchImpl, config: opcoes.config });
  t.fetchImpl = fetchImpl;
  t.$ = (id) => t.d.getElementById(id);
  if (nome) {
    t.digitar(fixture(nome).codigo);
    await clicarAnalisar(t);
    await esperar();
  }
  t.svg = () => t.$('arvore-desenho').querySelector('svg');
  t.nos = () => [...t.$('arvore-desenho').querySelectorAll('.no-g')];
  t.noDoTipo = (tipo, n = 0) => t.$('arvore-desenho').querySelectorAll(`.no-g[data-tipo="${tipo}"]`)[n];
  t.destacados = () => [...t.$('codigo-analisado').querySelectorAll('.tok.destaque')].map((s) => s.textContent);
  return t;
}

// ===================================================================== (5) AST em nós e ligações
describe('(5) Árvore interativa: nós, ligações e folhas', () => {
  it('desenha um nó por elemento da AST, com folhas e nós internos de formas diferentes', async () => {
    const t = await abrir('valido');
    expect(t.svg()).not.toBeNull();
    const nos = t.nos();
    expect(nos.length).toBe(20);
    const folhas = nos.filter((g) => g.classList.contains('folha'));
    const internos = nos.filter((g) => g.classList.contains('interno'));
    expect(folhas.length).toBe(10);                  // total, 2, 3, 4, media, 2, 3, 4, 2, 1
    expect(internos.length).toBe(10);
    expect(t.noDoTipo('ADICAO').querySelector('circle.forma-no')).not.toBeNull();       // operação = círculo
    expect(t.noDoTipo('NUMERO').querySelector('rect.forma-no').getAttribute('rx')).toBe('17'); // folha = pílula
  });

  it('cada ligação liga pai e filho, com rótulos esq/dir e alvo/valor', async () => {
    const t = await abrir('valido');
    const ligacoes = t.$('arvore-desenho').querySelectorAll('line.ligacao');
    expect(ligacoes.length).toBe(19);                // n nós - 1 raiz
    const rotulos = [...t.$('arvore-desenho').querySelectorAll('.rotulo-aresta')].map((x) => x.textContent);
    expect(rotulos.filter((r) => r === 'alvo').length).toBe(2);
    expect(rotulos.filter((r) => r === 'esq').length).toBe(6);
    expect(rotulos).toContain('dir');
  });

  it('ordem de cálculo 1º, 2º… nas operações: a multiplicação antes da adição', async () => {
    const t = await abrir('valido');
    const ordem = (g) => g.querySelector('.ordem text').textContent;
    expect(ordem(t.noDoTipo('MULTIPLICACAO'))).toBe('1º');       // total = 2 + 3 * 4
    expect(ordem(t.noDoTipo('ADICAO'))).toBe('2º');
    t.$('mostrar-ordem').click();
    expect(t.$('arvore-desenho').querySelector('.ordem')).toBeNull();
  });

  it('clicar num nó do desenho destaca o trecho no código, na lista e mostra os detalhes', async () => {
    const t = await abrir('valido');
    t.noDoTipo('MULTIPLICACAO').dispatchEvent(new t.w.MouseEvent('click', { bubbles: true }));
    expect(t.destacados()).toEqual(['3', '*', '4']);
    expect(t.noDoTipo('MULTIPLICACAO').classList.contains('selecionado')).toBe(true);
    expect(t.d.querySelector('#arvore li[data-tipo="MULTIPLICACAO"]').getAttribute('aria-selected')).toBe('true');
    expect(t.$('detalhes-selecao').textContent).toMatch(/precedência maior que \+/);
  });

  it('selecionar na lista também marca o nó no desenho', async () => {
    const t = await abrir('valido');
    t.d.querySelector('#arvore li[data-tipo="AGRUPAMENTO"] .rotulo-no').click();
    expect(t.noDoTipo('AGRUPAMENTO').classList.contains('selecionado')).toBe(true);
  });

  it('o botão −/+ recolhe e expande os filhos de um nó', async () => {
    const t = await abrir('valido');
    const id = t.noDoTipo('ADICAO').getAttribute('data-id');
    const botao = () => t.$('arvore-desenho').querySelector(`[data-alternar="${id}"]`);
    botao().dispatchEvent(new t.w.MouseEvent('click', { bubbles: true }));
    expect(t.nos().length).toBe(16);                 // somem 2, *, 3, 4
    expect(t.noDoTipo('ADICAO').querySelector('.ocultos').textContent).toBe('+4 nós');
    botao().dispatchEvent(new t.w.MouseEvent('click', { bubbles: true }));
    expect(t.nos().length).toBe(20);
  });

  it('recolher tudo e expandir tudo valem para o desenho', async () => {
    const t = await abrir('valido');
    t.$('btn-recolher').click();
    expect(t.nos().length).toBeLessThan(20);
    t.$('btn-expandir').click();
    expect(t.nos().length).toBe(20);
  });

  it('teclado: as setas percorrem a árvore a partir do desenho', async () => {
    const t = await abrir('valido');
    const tecla = (key) => t.svg().dispatchEvent(new t.w.KeyboardEvent('keydown', { key, bubbles: true }));
    tecla('ArrowDown');                              // seleciona a raiz
    expect(t.w.Analise.estado().selecionado).toBe(fixture('valido').sintatico.ast.id);
    tecla('ArrowDown');                              // primeira atribuição
    tecla('ArrowDown');                              // alvo "total"
    tecla('ArrowRight');                             // valor: a adição
    expect(t.$('detalhes-selecao').textContent).toMatch(/Nó selecionado: Adição/);
  });

  it('zoom e ajustar mudam a área visível', async () => {
    const t = await abrir('valido');
    const vb = () => t.svg().getAttribute('viewBox');
    const inicial = vb();
    t.$('btn-zoom-mais').click();
    expect(vb()).not.toBe(inicial);
    t.$('btn-ajustar').click();
    expect(vb()).toBe(inicial);
  });

  it('a visualização em lista continua disponível (acessível a leitores de tela)', async () => {
    const t = await abrir('valido');
    expect(t.$('arvore').hidden).toBe(true);
    t.$('visao-lista').click();
    expect(t.$('arvore').hidden).toBe(false);
    expect(t.$('arvore-desenho').hidden).toBe(true);
    expect(t.$('btn-zoom-mais').hidden).toBe(true);
  });

  it('o filtro de tipo destaca os nós no desenho', async () => {
    const t = await abrir('valido');
    const f = t.$('filtro-tipo');
    f.value = 'NUMERO';
    f.dispatchEvent(new t.w.Event('change'));
    expect(t.$('arvore-desenho').querySelectorAll('.no-g.filtrado').length).toBe(8);
  });

  it('a AST exportada não contém dados internos do desenho', async () => {
    const t = await abrir('valido');
    let json = null;
    t.w.Blob = class { constructor(p) { this.p = p; } };
    t.w.URL.createObjectURL = vi.fn((b) => { json = b.p.join(''); return 'blob:x'; });
    t.w.URL.revokeObjectURL = vi.fn();
    t.w.HTMLAnchorElement.prototype.click = () => {};
    t.$('btn-exportar').click();
    expect(JSON.parse(json)).toEqual(fixture('valido').sintatico.ast);
  });

  it('a árvore acompanha a caixa de texto: análise automática enquanto digita', async () => {
    const t = await abrir(null, { config: { esperaAnaliseAutomaticaMs: 5 } });
    t.$('analise-automatica').click();
    t.digitar(fixture('valido').codigo);
    await new Promise((r) => setTimeout(r, 40));
    await esperar();
    expect(t.fetchImpl.enviados).toContain(fixture('valido').codigo);
    expect(t.nos().length).toBe(20);
    expect(t.armazenamento.getItem('compiladores.analiseAutomatica')).toBe('1');
  });

  it('sem a opção marcada, digitar não envia nada', async () => {
    const t = await abrir(null, { config: { esperaAnaliseAutomaticaMs: 5 } });
    t.digitar('x = 1');
    await new Promise((r) => setTimeout(r, 30));
    expect(t.fetchImpl.enviados).toEqual([]);
  });
});

// ===================================================================== (6) legenda
describe('(6) Legenda dos símbolos', () => {
  it('explica cada forma, as ligações, a ordem e os botões do desenho', async () => {
    const t = await abrir('valido');
    const leg = t.$('legenda-ast');
    expect(leg.open).toBe(true);
    const texto = leg.textContent;
    for (const termo of ['Programa', 'Atribuição', 'Operação', 'Agrupamento', 'Identificador', 'Número', 'Texto',
      'Ligação', 'esq', 'dir', 'alvo', 'valor', 'Ordem de cálculo', '−/+', 'tracejado', 'folha', 'nó interno']) {
      expect(texto, termo).toContain(termo);
    }
    expect(leg.querySelectorAll('svg.icone-legenda').length).toBe(11);
  });

  it('o passo a passo tem legenda dos símbolos da pilha', async () => {
    const t = await abrir('valido');
    const texto = t.d.querySelector('.legenda-passos').textContent;
    for (const termo of ['não-terminal', 'terminal', 'ação semântica', '$', 'ε', 'NOVA_LINHA', "EXPR'", 'topo da pilha']) {
      expect(texto, termo).toContain(termo);
    }
  });
});

// ===================================================================== (1) precedência
describe('(1) Passo a passo e precedência', () => {
  it('"Por que a árvore tem esta forma?" lista a ordem de cálculo com o motivo', async () => {
    const t = await abrir('valido');
    const itens = [...t.$('lista-ordem').querySelectorAll('li')].map((li) => li.textContent);
    expect(itens[0]).toMatch(/^3 \* 4 — Multiplicação\. Feita antes da adição \(\+\) porque \* tem precedência maior que \+, mesmo estando à direita\./);
    expect(itens[1]).toMatch(/^2 \+ 3 \* 4 — Adição\. É a última operação/);
    expect(itens[2]).toMatch(/^2 \+ 3 — Adição\. Está entre parênteses/);
    expect(itens[3]).toMatch(/associatividade à esquerda/);
    t.$('lista-ordem').querySelector('li .link').click();
    expect(t.destacados()).toEqual(['3', '*', '4']);
  });

  it('cada passo traz uma explicação em linguagem simples', async () => {
    const t = await abrir('valido');
    t.$('aba-passos').click();
    expect(t.$('passo-explicacao').textContent).toMatch(/^O que está acontecendo: O parser começa com \$/);
    const passos = fixture('valido').sintatico.passos;
    const k = passos.findIndex((p) => p.celula && p.celula.nao_terminal === "TERMO'" && p.celula.terminal === '+');
    t.w.Analise.irParaPasso(k);
    expect(t.$('passo-explicacao').textContent).toMatch(/É por isso que \* e \/ têm precedência sobre \+ e -/);
  });

  it('a árvore em construção é desenhada, com nós futuros tracejados e o novo destacado', async () => {
    const t = await abrir('valido');
    t.$('aba-passos').click();
    const desenho = t.$('arvore-parcial-desenho');
    expect(desenho.querySelectorAll('.no-g.fantasma').length).toBe(20);    // nada criado ainda
    t.$('passo-no-proximo').click();
    expect(desenho.querySelectorAll('.no-g:not(.fantasma)').length).toBe(1);
    expect(desenho.querySelector('.no-g.novo').textContent).toMatch(/total/);
    t.$('mostrar-fantasmas').click();
    expect(desenho.querySelectorAll('.no-g.fantasma').length).toBe(0);
  });

  it('a multiplicação aparece no desenho antes da adição que a contém', async () => {
    const t = await abrir('valido');
    t.$('aba-passos').click();
    const desenho = t.$('arvore-parcial-desenho');
    const criado = (tipo) => { const g = desenho.querySelector(`.no-g[data-tipo="${tipo}"]`); return g && !g.classList.contains('fantasma'); };
    for (let i = 0; i < 30 && !criado('MULTIPLICACAO'); i++) t.$('passo-no-proximo').click();
    expect(criado('MULTIPLICACAO')).toBe(true);
    expect(criado('ADICAO')).toBe(false);
    expect(t.$('passo-explicacao').textContent).toMatch(/mais embaixo na árvore/);
    t.$('passo-no-proximo').click();
    expect(criado('ADICAO')).toBe(true);
    t.$('passo-no-anterior').click();
    expect(criado('ADICAO')).toBe(false);
  });

  it('com erro, o desenho mostra o que foi reconhecido antes do erro', async () => {
    const t = await abrir('erro-sintatico');
    t.$('aba-passos').click();
    t.$('passo-fim').click();
    const tipos = [...t.$('arvore-parcial-desenho').querySelectorAll('.no-g:not(.fantasma)')].map((g) => g.getAttribute('data-tipo'));
    expect(tipos).toContain('ATRIBUICAO');
    expect(t.$('passo-explicacao').textContent).toMatch(/^✖ Por que o parser parou:/);
  });
});

// ===================================================================== (2) erros
describe('(2) Erro léxico separado do sintático, com onde e como corrigir', () => {
  it('a linha de fases mostra onde a análise parou', async () => {
    const estados = async (nome) => {
      const t = await abrir(nome);
      return [...t.$('fases-analise').querySelectorAll('li')].map((li) => li.dataset.estado);
    };
    expect(await estados('valido')).toEqual(['ok', 'ok', 'futuro']);
    expect(await estados('erro-sintatico')).toEqual(['ok', 'erro', 'futuro']);
    expect(await estados('erro-lexico')).toEqual(['erro', 'parado', 'futuro']);
  });

  it('o erro sintático mostra a linha com o marcador ^ na coluna exata', async () => {
    const t = await abrir('erro-sintatico');
    const pre = t.$('bloco-erro-sintatico').querySelector('.trecho-erro');
    const [linha, marcador] = pre.textContent.split('\n');
    expect(linha).toBe('2 │ b = 2 * (3 + * 4)');
    expect(marcador.indexOf('^') - '  │ '.length).toBe(13);     // coluna 14
  });

  it('o erro sintático explica o tipo de erro e por que o parser parou', async () => {
    const t = await abrir('erro-sintatico');
    const bloco = t.$('bloco-erro-sintatico');
    expect(bloco.querySelector('.selo-fase').textContent).toBe('FASE 2 · SINTÁTICA');
    expect(bloco.textContent).toMatch(/Por que o parser parou aqui\?/);
    expect(bloco.querySelector('.o-que-e').textContent).toMatch(/todos os tokens são válidos/);
  });

  it('"Como corrigir" mostra a linha atual, a sugestão e aplica a correção', async () => {
    const t = await abrir('erro-sintatico');
    const caixa = t.$('bloco-erro-sintatico').querySelector('.como-corrigir');
    expect(caixa.querySelector('.antes').textContent).toBe('b = 2 * (3 + * 4)');
    expect(caixa.querySelector('.depois').textContent).toBe('b = 2 * (3 + 4)');
    caixa.querySelector('.btn-aplicar').click();
    await esperar(); await esperar();
    expect(t.area.value).toBe('a = 1\nb = 2 * (3 + 4)\n');
    expect(t.fetchImpl.enviados.at(-1)).toBe('a = 1\nb = 2 * (3 + 4)\n');
  });

  it('erros léxicos: selo da fase 1, explicação do tipo e dica para cada erro', async () => {
    const t = await abrir('erro-lexico');
    const bloco = t.$('bloco-erros-lexicos');
    expect(bloco.querySelector('.selo-fase').textContent).toBe('FASE 1 · LÉXICA');
    expect(bloco.querySelector('.o-que-e').textContent).toMatch(/o scanner não conseguiu formar um token/);
    expect(bloco.querySelector('.trecho-erro').textContent).toMatch(/\^/);
    expect(bloco.querySelector('.como-corrigir .depois').textContent).toBe('a = 1 * 2');
    expect(t.$('bloco-sintatico-nao-executado').textContent).toMatch(/Onde corrigir: comece pelos erros léxicos/);
  });

  it('não aplica a sugestão se o editor mudou depois da análise', async () => {
    const t = await abrir('erro-sintatico');
    t.digitar('outro = 1');
    const n = t.fetchImpl.enviados.length;
    t.$('bloco-erro-sintatico').querySelector('.btn-aplicar').click();
    expect(t.area.value).toBe('outro = 1');
    expect(t.fetchImpl.enviados.length).toBe(n);
  });
});

// ===================================================================== jogo: encontre os erros
describe('Jogo: encontre os erros (com tempo)', () => {
  // Rodada 1: "qtd = 3 @ 2" (léxico, col 9), "desconto = 5 +" (sintático no fim, col 15),
  // "nome = \"Loja" (léxico, col 8 a 12).
  async function jogar(config = {}) {
    const t = await abrir(null, { config: { jogoSegundos: 30, jogoTickMs: 100000, ...config } });
    t.$('aba-jogo').click();
    t.$('jogo-comecar').click();
    await esperar(); await esperar(); await esperar();
    t.clicar = (l, c) => t.$('jogo-codigo').querySelector(`.ch[data-l="${l}"][data-c="${c}"]`)
      .dispatchEvent(new t.w.MouseEvent('click', { bubbles: true }));
    t.placar = () => [t.$('jogo-contagem').textContent, t.$('jogo-pontos').textContent, t.$('jogo-tempo').textContent];
    return t;
  }

  it('a tela inicial explica as regras e oferece as 100 rodadas em três níveis', async () => {
    const t = await abrir(null);
    expect(t.$('aba-jogo').textContent).toMatch(/Jogo: encontre os erros/);
    expect(t.$('aba-desafios')).toBeNull();
    const painel = t.$('painel-jogo');
    expect(painel.textContent).toMatch(/jogo dos 7 erros/);
    expect(t.$('jogo-rodada').options.length).toBe(100);
    expect([...t.$('jogo-rodada').querySelectorAll('optgroup')].map((g) => g.label))
      .toEqual(['Fácil (rodadas 1 a 30)', 'Médio (rodadas 31 a 70)', 'Difícil (rodadas 71 a 100)']);
    expect(t.$('jogo-rodada').options[0].textContent).toMatch(/Rodada 1: Loja 1 — 3 erros/);
    expect(t.$('jogo-progresso').textContent).toMatch(/0 de 100/);
  });

  it('ao começar, o código aparece com o placar e o tempo', async () => {
    const t = await jogar();
    expect(t.$('jogo-codigo').querySelectorAll('.jogo-linha').length).toBe(6);
    expect(t.placar()).toEqual(['Erros encontrados: 0 de 3', 'Pontos: 0', '⏱ 30 s']);
    expect(t.$('jogo-codigo').querySelectorAll('.fim-linha').length).toBe(6);   // todo fim de linha é clicável
    expect(t.fetchImpl.enviados).toEqual(t.w.RODADAS_JOGO[0].linhas);         // posições vêm do analisador
  });

  it('clicar no erro marca, pontua e explica (fase, mensagem e como corrigir)', async () => {
    const t = await jogar();
    t.clicar(2, 9);                                     // o @ de "qtd = 3 @ 2"
    expect(t.placar().slice(0, 2)).toEqual(['Erros encontrados: 1 de 3', 'Pontos: 100']);
    expect(t.$('jogo-codigo').querySelector('.ch[data-l="2"][data-c="9"]').classList.contains('achado')).toBe(true);
    const cartao = t.$('jogo-achados').querySelector('.jogo-erro');
    expect(cartao.textContent).toMatch(/Erro léxico \(fase 1\)/);
    expect(cartao.textContent).toMatch(/Como corrigir: Apague o '@'/);
    expect(cartao.textContent).toMatch(/Correção: qtd = 3 \* 2/);
  });

  it('erro de algo que falta: clicar no ⏎ do fim da linha', async () => {
    const t = await jogar();
    t.clicar(4, 15);                                    // fim de "desconto = 5 +"
    expect(t.placar()[0]).toBe('Erros encontrados: 1 de 3');
    expect(t.$('jogo-achados').textContent).toMatch(/Erro sintático \(fase 2\)/);
    expect(t.$('jogo-achados').textContent).toMatch(/Erro sintático na linha 4, coluna 15/);   // linha do jogo, não "linha 1"
  });

  it('há tolerância de 2 colunas para o token vizinho', async () => {
    const t = await jogar();
    t.clicar(2, 7);                                     // o "3" antes do @
    expect(t.placar()[0]).toBe('Erros encontrados: 1 de 3');
  });

  it('clique errado custa 5 segundos; repetir um erro achado não pontua de novo', async () => {
    const t = await jogar();
    t.clicar(1, 1);
    expect(t.placar()[2]).toBe('⏱ 25 s');
    expect(t.$('jogo-retorno').textContent).toMatch(/Aí não há erro \(−5 s\)/);
    t.clicar(2, 9);
    t.clicar(2, 9);
    expect(t.$('jogo-retorno').textContent).toMatch(/já encontrou/);
    expect(t.placar()[1]).toBe('Pontos: 100');
  });

  it('a dica custa 10 segundos e indica a linha e o tipo de erro', async () => {
    const t = await jogar();
    t.$('jogo-dica').click();
    expect(t.placar()[2]).toBe('⏱ 20 s');
    expect(t.$('jogo-retorno').textContent).toMatch(/Há um erro léxico na linha 2/);
    expect(t.$('jogo-codigo').querySelector('.jogo-linha[data-l="2"]').classList.contains('pista-linha')).toBe(true);
  });

  it('achar todos encerra a rodada com bônus de tempo e recorde', async () => {
    const t = await jogar();
    t.clicar(2, 9); t.clicar(4, 15); t.clicar(6, 9);
    const fim = t.$('jogo-fim');
    expect(fim.textContent).toMatch(/Você encontrou todos os 3 erros!/);
    expect(fim.textContent).toMatch(/Pontos: 360 \(inclui 60 de bônus/);      // 300 + 30 s × 2
    expect(t.armazenamento.getItem('compiladores.jogo.recorde.1')).toBe('360');
    expect(fim.querySelectorAll('.jogo-erro').length).toBe(3);
    expect(t.$('jogo-proxima')).not.toBeNull();
    t.clicar(1, 1);                                     // depois do fim, cliques não contam
    expect(t.w.Jogo.estado().errados).toBe(0);
    expect(JSON.parse(t.armazenamento.getItem('compiladores.jogo.concluidas'))).toEqual([1]);
    t.$('jogo-menu').click();
    expect(t.$('jogo-progresso').textContent).toMatch(/1 de 100/);
    expect(t.$('jogo-rodada').options[0].textContent).toMatch(/^✔ Rodada 1/);
  });

  it('quando o tempo acaba, os erros que faltaram são revelados e explicados', async () => {
    const t = await jogar({ jogoSegundos: 2, jogoTickMs: 5 });
    t.clicar(2, 9);
    await new Promise((r) => setTimeout(r, 60));
    const fim = t.$('jogo-fim');
    expect(fim.textContent).toMatch(/Tempo esgotado: você encontrou 1 de 3 erros/);
    expect(t.$('jogo-codigo').querySelectorAll('.ch.revelado').length).toBeGreaterThan(0);
    expect(fim.querySelectorAll('.jogo-erro.nao-achado').length).toBe(2);
    expect(fim.textContent).toMatch(/\(não encontrado\)/);
  });

  it('desistir mostra todas as respostas', async () => {
    const t = await jogar();
    t.$('jogo-desistir').click();
    expect(t.$('jogo-fim').textContent).toMatch(/Você encontrou 0 de 3 erros/);
    expect(t.$('jogo-dica').disabled).toBe(true);
  });

  it('próxima rodada carrega a rodada 2', async () => {
    const t = await jogar();
    t.$('jogo-desistir').click();
    t.$('jogo-proxima').click();
    await esperar(); await esperar(); await esperar();
    const r2 = t.w.RODADAS_JOGO[1];
    expect(t.placar()[0]).toBe(`Erros encontrados: 0 de ${r2.erros}`);
    expect(t.$('jogo-codigo').querySelectorAll('.jogo-linha').length).toBe(r2.linhas.length);
  });

  it('rodada aleatória escolhe uma rodada ainda não concluída', async () => {
    const t = await abrir(null, { config: { jogoSegundos: 30, jogoTickMs: 100000 } });
    t.armazenamento.setItem('compiladores.jogo.concluidas', JSON.stringify(t.w.RODADAS_JOGO.map((r) => r.nivel).filter((n) => n !== 2)));
    t.$('aba-jogo').click();
    t.$('jogo-aleatoria').click();
    await esperar(); await esperar(); await esperar();
    expect(t.w.Jogo.estado().rodada).toBe(1);          // a única pendente é a rodada 2 (índice 1)
  });

  it('sem backend, avisa e não começa', async () => {
    const t = await abrir(null);
    t.fetchImpl.fora = true;
    t.$('aba-jogo').click();
    t.$('jogo-comecar').click();
    await esperar(); await esperar(); await esperar();
    expect(t.$('jogo-aviso').textContent).toMatch(/Não foi possível falar com o analisador/);
    expect(t.$('jogo-codigo')).toBeNull();
  });
});

// ===================================================================== (3)(4) aprender e estudar
describe('(3)(4) Aprender e estudar', () => {
  it('a seção está sempre disponível, com cinco abas', async () => {
    const t = await abrir(null);
    expect(t.$('secao-aprender').hidden).toBe(false);
    expect(t.$('secao-aprender').querySelectorAll('[role="tab"]').length).toBe(5);
    expect(t.$('painel-fases').querySelectorAll('.fase-compilador').length).toBe(6);
    expect(t.$('painel-fases').querySelectorAll('.implementada').length).toBe(2);
  });

  it('glossário com busca e tabela de símbolos', async () => {
    const t = await abrir(null);
    t.$('aba-glossario').click();
    const busca = t.$('busca-glossario');
    busca.value = 'first';
    busca.dispatchEvent(new t.w.Event('input'));
    const visiveis = [...t.$('lista-glossario').querySelectorAll('.termo')].filter((x) => !x.hidden);
    expect(visiveis.map((x) => x.querySelector('dt').textContent)).toContain('FIRST(A)');
    expect(t.$('contagem-glossario').textContent).toMatch(/encontrado/);
    expect(t.$('painel-glossario').querySelector('.tabela-simbolos').textContent).toMatch(/ε/);
  });

  it('"Ver exemplo" do glossário carrega o código no editor, analisa e abre a aba certa', async () => {
    const t = await abrir(null);
    const termo = [...t.$('lista-glossario').querySelectorAll('.termo')].find((x) => x.querySelector('dt').textContent === 'Precedência');
    termo.querySelector('.btn-ver').click();
    await esperar(); await esperar();
    expect(t.area.value).toBe('r = 2 + 3 * 4\n');
    expect(t.fetchImpl.enviados).toContain('r = 2 + 3 * 4\n');
    expect(t.$('aba-arvore').getAttribute('aria-selected')).toBe('true');
  });

  it('exercícios: correção imediata com explicação e placar', async () => {
    const t = await abrir(null);
    const ex = t.w.Aprender.EXERCICIOS;
    t.$(`ex-0-${ex[0].certa}`).click();
    t.$(`ex-0-${ex[0].certa}`).dispatchEvent(new t.w.Event('change'));
    const errada = ex[1].certa === 0 ? 1 : 0;
    t.$(`ex-1-${errada}`).click();
    t.$(`ex-1-${errada}`).dispatchEvent(new t.w.Event('change'));
    const itens = t.$('painel-exercicios').querySelectorAll('.exercicio');
    expect(itens[0].dataset.resultado).toBe('certo');
    expect(itens[0].textContent).toMatch(/✔ Correto!/);
    expect(itens[1].dataset.resultado).toBe('errado');
    expect(itens[1].textContent).toMatch(/A resposta é: \(20 - 5\) - 3/);
    expect(t.$('placar-exercicios').textContent).toMatch(/Acertos: 1 de 2 respondidas/);
    t.$('btn-refazer').click();
    expect(t.$('placar-exercicios').textContent).toMatch(/Acertos: 0 de 0/);
  });

  it('cada exercício tem exatamente uma resposta certa válida', async () => {
    const t = await abrir(null);
    t.w.Aprender.EXERCICIOS.forEach((ex) => {
      expect(ex.certa).toBeGreaterThanOrEqual(0);
      expect(ex.certa).toBeLessThan(ex.opcoes.length);
      expect(ex.explicacao.length).toBeGreaterThan(20);
    });
  });

  it('resumo para revisão com todos os tópicos e impressão', async () => {
    const t = await abrir(null);
    const resumo = t.$('resumo-revisao');
    expect(resumo.querySelectorAll('.resumo-secao').length).toBe(8);
    expect(resumo.textContent).toMatch(/Checklist antes da prova/);
    let classeNaImpressao = null;
    t.w.print = () => { classeNaImpressao = t.d.body.classList.contains('imprimir-resumo'); };
    t.$('btn-imprimir-resumo').click();
    expect(classeNaImpressao).toBe(true);
  });
});
