// Trilha de aprendizagem e menu de navegação.
//   * 8 missões, na ordem em que um estudante aprende: análise válida → tokens → árvore →
//     passo a passo (precedência) → erro e correção → exercícios → jogo → revisão;
//   * cada missão se marca sozinha: analise.js, aprender.js e jogo.js disparam no window o
//     evento 'didatico' (detail.acao) quando o estudante faz algo; esta trilha só escuta;
//   * o progresso fica no navegador (localStorage), e "Fazer agora" leva ao lugar certo;
//   * o menu fixo do topo mostra o progresso e destaca a seção que está na tela.
(function () {
  const CHAVE = 'compiladores.trilha';
  const CHAVE_RECOLHIDA = 'compiladores.trilha.recolhida';
  const $ = (id) => document.getElementById(id);

  function el(tag, props, ...filhos) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === null || v === undefined) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'dataset') Object.assign(e.dataset, v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    filhos.flat().forEach((f) => { if (f !== null && f !== undefined) e.append(f); });
    return e;
  }

  // ---- ações dos botões "Fazer agora"
  const rolar = (id) => { const a = $(id); if (a && a.scrollIntoView) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  function exemplo(id) { if (window.App) window.App.carregarExemplo(id); }
  function abrirAba(aba) {
    // As abas da seção 3 precisam de uma análise; sem ela, carrega um exemplo válido.
    window.Analise.ativarAba(aba);
    if ($('secao-analise').hidden) exemplo('expressao-parenteses');
    rolar('secao-analise');
  }
  function aprender(aba) {
    if (window.Aprender) window.Aprender.ativar(aba, true);
    rolar('secao-aprender');
  }

  const MISSOES = [
    { id: 'valido', titulo: 'Analise um programa válido',
      texto: 'Veja as duas fases do compilador funcionando e a árvore que o parser constrói.',
      fazer: () => exemplo('expressao-parenteses') },
    { id: 'tokens', titulo: 'Descubra os tokens (fase 1)',
      texto: 'Na aba 1 Tokens, clique em um token: é assim que o scanner "lê" as palavras do código.',
      fazer: () => abrirAba('aba-tokens') },
    { id: 'no', titulo: 'Explore a árvore sintática (fase 2)',
      texto: 'Na aba 2 Árvore, clique em um nó e veja qual trecho do código ele representa.',
      fazer: () => abrirAba('aba-arvore') },
    { id: 'passos', titulo: 'Veja a precedência acontecer',
      texto: 'Na aba 3 Passo a passo, avance pelo menos 5 passos (ou use ▶ Reproduzir) e observe a multiplicação ficar abaixo da soma.',
      fazer: () => abrirAba('aba-passos') },
    { id: 'erro', titulo: 'Analise um código com erro',
      texto: 'Leia em que fase o erro aconteceu, onde o parser parou e como corrigir.',
      fazer: () => exemplo('erro-parenteses') },
    { id: 'exercicios', titulo: 'Acerte 3 exercícios',
      texto: 'Confira o que você aprendeu: a correção e a explicação aparecem na hora.',
      fazer: () => aprender('aba-exercicios') },
    { id: 'jogo', titulo: 'Jogue uma rodada do jogo',
      texto: 'Encontre erros léxicos e sintáticos contra o relógio, até o fim da rodada.',
      fazer: () => aprender('aba-jogo') },
    { id: 'resumo', titulo: 'Revise com o resumo',
      texto: 'O essencial numa página: ótimo para estudar antes da prova ou do trabalho.',
      fazer: () => aprender('aba-resumo') },
  ];

  // Qual missão cada evento cumpre.
  function missaoDoEvento(d) {
    switch (d.acao) {
      case 'analise': return d.resultado === 'valido' ? 'valido' : 'erro';
      case 'token': return 'tokens';
      case 'no': return 'no';
      case 'passo': return (d.vistos >= 5 || d.ultimo) ? 'passos' : null;
      case 'exercicio': return d.certas >= 3 ? 'exercicios' : null;
      case 'jogo-fim': return d.motivo !== 'desistiu' ? 'jogo' : null;
      case 'aprender-aba': return d.aba === 'aba-resumo' ? 'resumo' : null;
      default: return null;
    }
  }

  // ---- progresso (localStorage pode estar indisponível)
  function ler() {
    try {
      const v = JSON.parse(window.localStorage.getItem(CHAVE) || '[]');
      return new Set(Array.isArray(v) ? v.filter((id) => MISSOES.some((m) => m.id === id)) : []);
    } catch (e) { return new Set(); }
  }
  const feitas = ler();
  function gravar() {
    try { window.localStorage.setItem(CHAVE, JSON.stringify([...feitas])); } catch (e) { /* ignora */ }
  }

  const proxima = () => MISSOES.find((m) => !feitas.has(m.id)) || null;

  function renderizar() {
    const atual = proxima();
    const lista = $('trilha-missoes');
    lista.replaceChildren(...MISSOES.map((m, i) => {
      const feita = feitas.has(m.id);
      const estado = feita ? 'feita' : (atual && atual.id === m.id ? 'atual' : 'pendente');
      return el('li', { class: `missao missao-${estado}`, dataset: { missao: m.id, estado } },
        el('span', { class: 'missao-marca', 'aria-hidden': 'true', text: feita ? '✔' : String(i + 1) }),
        el('div', { class: 'missao-corpo' },
          el('p', { class: 'missao-titulo' }, m.titulo, feita ? el('span', { class: 'sr-only', text: ' (concluída)' }) : null),
          el('p', { class: 'missao-texto', text: m.texto })),
        el('button', { type: 'button', class: estado === 'atual' ? 'primario pequeno' : 'secundario pequeno',
          text: feita ? 'Rever' : 'Fazer agora', 'aria-label': `${feita ? 'Rever' : 'Fazer agora'}: ${m.titulo}`,
          onclick: m.fazer }));
    }));
    const n = feitas.size;
    $('trilha-barra').style.width = `${Math.round((n / MISSOES.length) * 100)}%`;
    $('menu-progresso').textContent = `${n}/${MISSOES.length}`;
    $('trilha-resumo').textContent = n === MISSOES.length
      ? '🎓 Parabéns! Você completou a trilha. Continue praticando no jogo e nos exercícios.'
      : `${n} de ${MISSOES.length} missões cumpridas. Próxima: ${atual.titulo}.`;
    $('trilha-recomecar').hidden = n === 0;
  }

  // Aviso flutuante: a trilha pode estar fora da tela quando a missão é cumprida.
  let temporizadorAviso = null;
  function avisarConquista(m) {
    const aviso = $('trilha-aviso');
    const prox = proxima();
    aviso.replaceChildren(
      el('strong', { text: `✔ Missão cumprida: ${m.titulo}` }),
      el('span', { text: prox ? ` Próxima: ${prox.titulo}.` : ' Trilha completa! 🎓' }));
    aviso.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 4500);
  }

  function cumprir(id) {
    if (!id || feitas.has(id)) return;
    feitas.add(id);
    gravar();
    renderizar();
    avisarConquista(MISSOES.find((m) => m.id === id));
  }

  window.addEventListener('didatico', (ev) => cumprir(missaoDoEvento(ev.detail || {})));
  $('trilha-aviso').addEventListener('click', () => { $('trilha-aviso').hidden = true; });   // some ao clicar

  // ---- recolher / recomeçar
  function recolher(sim) {
    $('trilha-corpo').hidden = sim;
    const b = $('trilha-alternar');
    b.setAttribute('aria-expanded', String(!sim));
    b.textContent = sim ? 'Mostrar' : 'Recolher';
    try { window.localStorage.setItem(CHAVE_RECOLHIDA, sim ? '1' : '0'); } catch (e) { /* ignora */ }
  }
  $('trilha-alternar').addEventListener('click', () => recolher(!$('trilha-corpo').hidden));
  $('trilha-recomecar').addEventListener('click', () => {
    feitas.clear();
    gravar();
    renderizar();
  });
  try { if (window.localStorage.getItem(CHAVE_RECOLHIDA) === '1') recolher(true); } catch (e) { /* ignora */ }

  // ---- menu: destaca a seção visível
  const links = Array.from(document.querySelectorAll('.menu a[href^="#"]'));
  function marcarAtual(id) {
    links.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.filter((e) => e.isIntersecting).forEach((e) => marcarAtual(e.target.id));
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const alvo = document.querySelector(a.getAttribute('href')); if (alvo) obs.observe(alvo); });
  }

  renderizar();
  window.Trilha = { MISSOES, cumprir, feitas: () => [...feitas], missaoDoEvento };
})();
