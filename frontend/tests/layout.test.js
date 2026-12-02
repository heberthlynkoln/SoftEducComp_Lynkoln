// Layout didático: menu de navegação, trilha de aprendizagem com missões automáticas,
// "Comece aqui", veredito em destaque, abas na ordem das fases com "O que observar" e
// botões "Próximo". Respostas do backend reais, gravadas em tests/fixtures.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregar, clicarAnalisar, esperar, ArmazenamentoFalso } from './helpers.js';

const pasta = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const fixture = (nome) => JSON.parse(readFileSync(path.join(pasta, `${nome}.json`), 'utf-8'));
const saudavel = { ok: true, status: 200, json: async () => ({ status: 'ok' }) };

function backend({ alterar = false } = {}) {
  const porCodigo = new Map();
  ['valido', 'erro-sintatico', 'erro-fim', 'erro-lexico', 'comentario'].forEach((n) => { const f = fixture(n); porCodigo.set(f.codigo, f); });
  Object.entries(fixture('jogo')).forEach(([codigo, resp]) => porCodigo.set(codigo, resp));
  const enviados = [];
  const impl = (url, op = {}) => {
    if (url === '/api/health') return Promise.resolve(saudavel);
    if (url === '/api/gramatica') return Promise.resolve({ ok: true, status: 200, json: async () => fixture('gramatica') });
    const { codigo } = JSON.parse(op.body);
    enviados.push(codigo);
    const base = porCodigo.get(codigo) || { ...fixture('comentario'), codigo };
    const corpo = alterar ? { ...base, codigo: codigo + '!' } : base;
    return Promise.resolve({ ok: true, status: 200, json: async () => corpo });
  };
  impl.enviados = enviados;
  return impl;
}

async function abrir(nome, opcoes = {}) {
  const fetchImpl = backend(opcoes);
  const t = await carregar({ fetchImpl, armazenamento: opcoes.armazenamento, semStorage: opcoes.semStorage, config: opcoes.config });
  t.fetchImpl = fetchImpl;
  t.$ = (id) => t.d.getElementById(id);
  t.feitas = () => t.w.Trilha.feitas();
  t.missao = (id) => t.d.querySelector(`.missao[data-missao="${id}"]`);
  if (nome) await analisarFixture(t, nome);
  return t;
}
async function analisarFixture(t, nome) {
  t.digitar(fixture(nome).codigo);
  await clicarAnalisar(t);
  await esperar();
}
const aguardar = async () => { await esperar(); await esperar(); await esperar(); };

// ===================================================================== estrutura da página
describe('Estrutura: menu, seções numeradas e objetivos', () => {
  it('o menu fixo leva a todas as seções e mostra o progresso da trilha', async () => {
    const t = await abrir(null);
    const links = [...t.d.querySelectorAll('nav.menu a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#trilha', '#secao-entrada', '#secao-resultados', '#secao-analise', '#secao-aprender']);
    links.forEach((a) => expect(t.d.querySelector(a.getAttribute('href')), a.getAttribute('href')).not.toBeNull());
    expect(t.$('menu-progresso').textContent).toBe('0/8');
  });

  it('cada seção tem um número e uma frase de objetivo dizendo o que fazer nela', async () => {
    const t = await abrir(null);
    ['secao-entrada', 'secao-resultados', 'secao-analise', 'secao-aprender'].forEach((id, i) => {
      const s = t.$(id);
      expect(s.querySelector('h2 .num-secao').textContent, id).toBe(String(i + 1));
      expect(s.querySelector('.objetivo'), id).not.toBeNull();
    });
  });

  it('as abas de estudo são numeradas na ordem do roteiro e cada uma leva à próxima', async () => {
    const t = await abrir(null);
    const abas = [...t.$('secao-aprender').querySelectorAll('[role="tab"]')];
    expect(abas.map((b) => b.querySelector('.num-aba').textContent)).toEqual(['1', '2', '3', '4', '5']);
    const seguir = (painel) => t.$(painel).querySelector('.proximo-passo button').click();
    seguir('painel-fases');
    expect(t.$('aba-glossario').getAttribute('aria-selected')).toBe('true');
    seguir('painel-glossario');
    expect(t.$('aba-exercicios').getAttribute('aria-selected')).toBe('true');
    seguir('painel-exercicios');
    expect(t.$('aba-jogo').getAttribute('aria-selected')).toBe('true');
    t.$('btn-refazer').click();              // recomeçar os exercícios mantém o botão Próximo
    expect(t.$('painel-exercicios').querySelector('.proximo-passo button')).not.toBeNull();
  });
});

// ===================================================================== comece aqui e veredito
describe('Comece aqui e veredito', () => {
  it('a tela inicial explica onde aparecem os resultados e oferece três jeitos de começar', async () => {
    const t = await abrir(null);
    expect(t.resultados.dataset.estado).toBe('inicial');
    expect(t.resultados.textContent).toMatch(/aparecerão aqui/);
    const botoes = [...t.$('comece-aqui').querySelectorAll('button')].map((b) => b.id);
    expect(botoes).toEqual(['comece-valido', 'comece-erro', 'comece-escrever']);
  });

  it('"Ver um programa válido" e "Ver um programa com erro" carregam um exemplo e analisam', async () => {
    const t = await abrir(null);
    const exemplos = t.w.eval('EXEMPLOS');
    t.$('comece-valido').click();
    await aguardar();
    expect(t.seletor.value).toBe('expressao-parenteses');
    expect(t.fetchImpl.enviados.at(-1)).toBe(exemplos.find((e) => e.id === 'expressao-parenteses').codigo);
    expect(t.$('secao-analise').hidden).toBe(false);
    t.$('btn-limpar').click();
    expect(t.$('comece-aqui')).not.toBeNull();          // volta a aparecer depois de Limpar
    t.$('comece-erro').click();
    await aguardar();
    expect(t.seletor.value).toBe('erro-parenteses');
    expect(t.fetchImpl.enviados.at(-1)).toBe(exemplos.find((e) => e.id === 'erro-parenteses').codigo);
  });

  it('"Escrever meu próprio código" leva o cursor ao editor', async () => {
    const t = await abrir(null);
    t.$('comece-escrever').click();
    expect(t.d.activeElement).toBe(t.area);
  });

  it.each([
    ['valido', 'valido', /Programa válido!/, /Resultado: programa válido/],
    ['erro-sintatico', 'sintatico', /Erro sintático/, /um erro sintático/],
    ['erro-lexico', 'lexico', /Erro léxico/, /erros léxicos; a análise sintática não foi executada/],
  ])('%s: o veredito vem primeiro e os detalhes técnicos ficam recolhidos', async (nome, tipo, titulo, resumo) => {
    const t = await abrir(nome);
    const v = t.resultados.firstElementChild;
    expect(v.id).toBe('veredito');
    expect(v.dataset.veredito).toBe(tipo);
    expect(v.querySelector('.veredito-titulo').textContent).toMatch(titulo);
    const tecnico = t.resultados.querySelector('details.tecnico');
    expect(tecnico.open).toBe(false);
    expect(tecnico.textContent).toMatch(/bytes/);
    expect(tecnico.textContent).toMatch(resumo);
    expect(tecnico.querySelector('#eco-codigo')).not.toBeNull();
  });

  it('o botão do veredito leva à árvore (válido) ou ao erro', async () => {
    const t = await abrir('valido');
    t.$('aba-tokens').click();
    t.$('veredito').querySelector('button').click();
    expect(t.$('aba-arvore').getAttribute('aria-selected')).toBe('true');
    await analisarFixture(t, 'erro-sintatico');
    expect(t.$('veredito').querySelector('button').textContent).toMatch(/Ver o erro/);
  });

  it('se o código voltar diferente do enviado, não há veredito e o aviso continua à vista', async () => {
    const t = await abrir(null, { alterar: true });
    t.digitar('x = 1\n');
    await clicarAnalisar(t);
    expect(t.resultados.dataset.estado).toBe('erro');
    expect(t.$('veredito')).toBeNull();
    expect(t.resultados.querySelector('details.tecnico')).toBeNull();
    expect(t.resultados.querySelector('.titulo-msg').textContent).toBe('Código recebido com divergência');
  });
});

// ===================================================================== abas da seção 3
describe('Seção 3: abas na ordem das fases, "O que observar" e "Próximo"', () => {
  it('cada aba tem perguntas do que observar e um botão para a etapa seguinte', async () => {
    const t = await abrir('valido');
    const ordem = [...t.$('secao-analise').querySelectorAll('[role="tab"]')];
    expect(ordem.map((b) => b.querySelector('.num-aba').textContent)).toEqual(['1', '2', '3', '4']);
    ['painel-tokens', 'painel-arvore', 'painel-passos', 'painel-gramatica'].forEach((id) => {
      const obs = t.$(id).querySelector('.observar');
      expect(obs, id).not.toBeNull();
      expect(obs.querySelectorAll('li').length, id).toBeGreaterThanOrEqual(3);
      expect(t.$(id).lastElementChild.className, id).toBe('proximo-passo');
    });
  });

  it('os botões "Próximo" percorrem Tokens → Árvore → Passo a passo → Gramática → Exercícios', async () => {
    const t = await abrir('valido');
    t.$('aba-tokens').click();
    const proximo = (painel) => t.$(painel).querySelector('.proximo-passo button').click();
    proximo('painel-tokens');
    expect(t.$('aba-arvore').getAttribute('aria-selected')).toBe('true');
    proximo('painel-arvore');
    expect(t.$('aba-passos').getAttribute('aria-selected')).toBe('true');
    proximo('painel-passos');
    expect(t.$('aba-gramatica').getAttribute('aria-selected')).toBe('true');
    await aguardar();
    proximo('painel-gramatica');
    expect(t.$('aba-exercicios').getAttribute('aria-selected')).toBe('true');
    expect(t.$('painel-exercicios').hidden).toBe(false);
  });
});

// ===================================================================== trilha
describe('Trilha de aprendizagem', () => {
  it('mostra 8 missões em ordem, com a primeira como atual', async () => {
    const t = await abrir(null);
    const missoes = [...t.$('trilha-missoes').children];
    expect(missoes.map((m) => m.dataset.missao)).toEqual(['valido', 'tokens', 'no', 'passos', 'erro', 'exercicios', 'jogo', 'resumo']);
    expect(missoes[0].dataset.estado).toBe('atual');
    expect(missoes.slice(1).every((m) => m.dataset.estado === 'pendente')).toBe(true);
    expect(t.$('trilha-resumo').textContent).toMatch(/0 de 8 missões cumpridas\. Próxima: Analise um programa válido/);
    expect(t.$('trilha-recomecar').hidden).toBe(true);
  });

  it('as missões da análise se marcam sozinhas quando o estudante faz cada coisa', async () => {
    const t = await abrir('valido');
    expect(t.feitas()).toEqual(['valido']);
    expect(t.$('trilha-aviso').hidden).toBe(false);
    expect(t.$('trilha-aviso').textContent).toMatch(/Missão cumprida: Analise um programa válido.*Próxima: Descubra os tokens/);
    expect(t.missao('tokens').dataset.estado).toBe('atual');

    t.$('aba-tokens').click();
    t.$('tabela-tokens').querySelector('tr[data-i="0"]').click();
    expect(t.feitas()).toContain('tokens');

    t.$('aba-arvore').click();
    t.w.Analise.selecionarNo(t.w.Analise.estado().selecionado || 'n1');
    expect(t.feitas()).toContain('no');

    t.$('aba-passos').click();
    for (let i = 0; i < 3; i++) t.$('passo-proximo').click();
    expect(t.feitas()).not.toContain('passos');   // ainda poucos passos vistos
    t.$('passo-proximo').click();
    t.$('passo-proximo').click();
    expect(t.feitas()).toContain('passos');

    await analisarFixture(t, 'erro-sintatico');
    expect(t.feitas()).toContain('erro');
    expect(t.$('menu-progresso').textContent).toBe('5/8');
    expect(t.$('trilha-barra').style.width).toBe('63%');
  });

  it('passos vistos com a aba fechada não contam', async () => {
    const t = await abrir('valido');
    t.w.Analise.irParaPasso(5);
    t.w.Analise.irParaPasso(9999);
    expect(t.feitas()).not.toContain('passos');
  });

  it('exercícios, jogo e resumo também cumprem missões', async () => {
    const t = await abrir(null, { config: { jogoSegundos: 1, jogoTickMs: 5 } });
    const ex = t.w.Aprender.EXERCICIOS;
    [0, 1].forEach((i) => t.$(`ex-${i}-${ex[i].certa}`).dispatchEvent(new t.w.Event('change')));
    expect(t.feitas()).not.toContain('exercicios');
    t.$(`ex-2-${ex[2].certa}`).dispatchEvent(new t.w.Event('change'));
    expect(t.feitas()).toContain('exercicios');

    t.$('aba-jogo').click();
    t.$('jogo-comecar').click();
    await aguardar();
    t.$('jogo-desistir').click();
    expect(t.feitas()).not.toContain('jogo');     // desistir não conta
    t.$('jogo-repetir').click();
    await aguardar();
    await new Promise((r) => setTimeout(r, 80));   // o tempo acaba: rodada jogada até o fim
    expect(t.feitas()).toContain('jogo');

    t.$('aba-resumo').click();
    expect(t.feitas()).toContain('resumo');
  });

  it('"Fazer agora" leva ao lugar certo, mesmo sem análise feita', async () => {
    const t = await abrir(null);
    t.missao('tokens').querySelector('button').click();
    await aguardar();
    expect(t.$('aba-tokens').getAttribute('aria-selected')).toBe('true');
    expect(t.$('secao-analise').hidden).toBe(false);          // carregou um exemplo e analisou
    expect(t.seletor.value).toBe('expressao-parenteses');
    t.missao('resumo').querySelector('button').click();
    expect(t.$('aba-resumo').getAttribute('aria-selected')).toBe('true');
  });

  it('o progresso fica guardado no navegador; dá para recomeçar e recolher a trilha', async () => {
    const armazenamento = new ArmazenamentoFalso();
    let t = await abrir('valido', { armazenamento });
    t.$('trilha-alternar').click();
    expect(t.$('trilha-corpo').hidden).toBe(true);
    expect(t.$('trilha-alternar').getAttribute('aria-expanded')).toBe('false');

    t = await abrir(null, { armazenamento });                  // recarregou a página
    expect(t.feitas()).toEqual(['valido']);
    expect(t.missao('valido').dataset.estado).toBe('feita');
    expect(t.missao('valido').querySelector('button').textContent).toBe('Rever');
    expect(t.$('trilha-corpo').hidden).toBe(true);
    t.$('trilha-alternar').click();
    t.$('trilha-recomecar').click();
    expect(t.feitas()).toEqual([]);
    expect(t.$('menu-progresso').textContent).toBe('0/8');
  });

  it('funciona sem armazenamento local (o progresso só não é guardado)', async () => {
    const t = await abrir('valido', { semStorage: true });
    expect(t.feitas()).toEqual(['valido']);
  });

  it('a trilha completa mostra os parabéns', async () => {
    const t = await abrir(null);
    t.w.Trilha.MISSOES.forEach((m) => t.w.Trilha.cumprir(m.id));
    expect(t.$('trilha-resumo').textContent).toMatch(/Parabéns! Você completou a trilha/);
    expect(t.$('trilha-aviso').textContent).toMatch(/Trilha completa/);
  });
});

// ===================================================================== passo a passo em janela fixa
describe('Passo a passo em janela de tamanho fixo', () => {
  it('controles, explicação, passo atual e árvore em construção ficam juntos na mesma janela', async () => {
    const t = await abrir('valido');
    const janela = t.$('janela-passos');
    ['passo-reproduzir', 'passo-faixa', 'passo-rotulo', 'passo-no-proximo', 'passo-explicacao', 'passo-atual',
      'arvore-parcial-desenho', 'mostrar-fantasmas'].forEach((id) => expect(janela.contains(t.$(id)), id).toBe(true));
    expect(janela.contains(t.$('tabela-passos'))).toBe(false);     // a tabela completa fica abaixo da janela
  });

  it('a reprodução não rola a página: só a tabela e o código rolam dentro das próprias caixas', async () => {
    const t = await abrir('valido', { config: { intervaloReproducaoMs: 5 } });
    const rolagens = [];
    t.w.Element.prototype.scrollIntoView = function () { rolagens.push(this); };
    t.w.scrollBy = () => rolagens.push('pagina');
    t.$('aba-passos').click();
    t.$('passo-reproduzir').click();
    await new Promise((r) => setTimeout(r, 120));
    expect(t.w.Analise.estado().passo).toBeGreaterThan(5);
    t.$('passo-proximo').click();
    t.$('passo-fim').click();
    expect(rolagens).toEqual([]);
  });

  it('a caixa de explicação nunca fica vazia (a janela não muda de tamanho)', async () => {
    const t = await abrir('valido');
    t.$('aba-passos').click();
    const total = t.w.Analise.estado().passo;
    expect(total).toBe(0);
    for (let k = 0; k < 40; k++) {
      t.w.Analise.irParaPasso(k);
      expect(t.$('passo-explicacao').textContent.trim().length, `passo ${k}`).toBeGreaterThan(0);
    }
  });

  it('a barra de espaço dentro da janela reproduz e pausa', async () => {
    const t = await abrir('valido', { config: { intervaloReproducaoMs: 100000 } });
    t.$('aba-passos').click();
    const espaco = () => t.$('janela-passos').dispatchEvent(new t.w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    espaco();
    expect(t.$('passo-reproduzir').textContent).toMatch(/Pausar/);
    espaco();
    expect(t.$('passo-reproduzir').textContent).toMatch(/Reproduzir/);
  });

  it('o desenho da árvore em construção não muda de altura sozinho', async () => {
    const t = await abrir('valido');
    t.$('aba-passos').click();
    t.w.Analise.irParaPasso(30);
    expect(t.$('arvore-parcial-desenho').querySelector('svg').style.height).toBe('');
  });
});
