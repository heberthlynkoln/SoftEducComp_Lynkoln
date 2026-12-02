// Jogo "Encontre os erros" (seção 4), no estilo do jogo dos 7 erros:
// um código com vários erros aparece na tela, e o aluno tem um tempo limite para clicar
// onde cada erro está. Cada acerto mostra a explicação (fase, mensagem, como corrigir);
// clicar onde não há erro custa tempo. No fim, os erros não encontrados são revelados.
//
// As posições dos erros NÃO são fixas no código-fonte do jogo: no início da rodada cada linha é
// enviada ao analisador (POST /api/analisar) e a posição vem dele. Rodadas: jogo-rodadas.js.
(function () {
  const $ = (id) => document.getElementById(id);
  const cp = (s) => Array.from(s);
  const TOLERANCIA = 2;          // colunas de folga ao redor do erro (para cliques no token vizinho)
  const PENALIDADE = 5;          // segundos perdidos por clique errado
  const CUSTO_DICA = 10;         // segundos perdidos por dica
  const PONTOS_ACERTO = 100;
  const CHAVE_RECORDE = 'compiladores.jogo.recorde.';
  const CHAVE_CONCLUIDAS = 'compiladores.jogo.concluidas';
  const NIVEIS = [['fácil', 'Fácil'], ['médio', 'Médio'], ['difícil', 'Difícil']];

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

  const config = () => window.APP_CONFIG || {};
  const RODADAS = window.RODADAS_JOGO || [];
  const FASES = {
    lexico: { selo: 'Erro léxico (fase 1)', porque: 'o scanner não consegue formar um token com estes caracteres.' },
    sintatico: { selo: 'Erro sintático (fase 2)', porque: 'os tokens existem, mas a ordem deles não segue a gramática.' },
  };

  const jogo = {
    estado: 'pronto', rodada: 0, erros: [], restante: 0, pontos: 0, temporizador: null, cliques: 0, errados: 0,
  };

  function lerRecorde(nivel) {
    try { return Number(window.localStorage.getItem(CHAVE_RECORDE + nivel)) || 0; } catch (e) { return 0; }
  }
  function gravarRecorde(nivel, pontos) {
    try { window.localStorage.setItem(CHAVE_RECORDE + nivel, String(pontos)); } catch (e) { /* sem armazenamento */ }
  }
  function concluidas() {
    try { return new Set(JSON.parse(window.localStorage.getItem(CHAVE_CONCLUIDAS) || '[]')); } catch (e) { return new Set(); }
  }
  function marcarConcluida(nivel) {
    const c = concluidas();
    c.add(nivel);
    try { window.localStorage.setItem(CHAVE_CONCLUIDAS, JSON.stringify([...c])); } catch (e) { /* sem armazenamento */ }
  }
  function sortear() {
    const feitas = concluidas();
    const pendentes = RODADAS.map((r, i) => i).filter((i) => !feitas.has(RODADAS[i].nivel));
    const opcoes = pendentes.length ? pendentes : RODADAS.map((r, i) => i);
    return opcoes[Math.floor(Math.random() * opcoes.length)];
  }

  // ------------------------------------------------------------------ tela inicial
  function renderizarInicio() {
    pararTempo();
    jogo.estado = 'pronto';
    const painel = $('painel-jogo');
    const feitas = concluidas();
    const seletor = el('select', { id: 'jogo-rodada', 'aria-label': 'Rodada' });
    NIVEIS.forEach(([chave, nome]) => {
      const doNivel = RODADAS.map((r, i) => [r, i]).filter(([r]) => (r.dificuldade || 'fácil') === chave);
      if (!doNivel.length) return;
      const grupo = el('optgroup', { label: `${nome} (rodadas ${doNivel[0][0].nivel} a ${doNivel[doNivel.length - 1][0].nivel})` });
      doNivel.forEach(([r, i]) => grupo.append(el('option', { value: String(i),
        text: `${feitas.has(r.nivel) ? '✔ ' : ''}Rodada ${r.nivel}: ${r.titulo} — ${r.erros} erros, ${segundosDe(r)} s` })));
      seletor.append(grupo);
    });
    seletor.value = String(jogo.rodada);
    painel.replaceChildren(
      el('div', { class: 'jogo-intro' },
        el('h3', { text: '🔎 Encontre os erros' }),
        el('p', { text: `Como no jogo dos 7 erros: são ${RODADAS.length} rodadas, em três níveis. Cada uma mostra um código com alguns erros escondidos entre linhas corretas. ` +
          'Clique exatamente onde está cada erro antes de o tempo acabar.' }),
        el('ul', null,
          el('li', { text: 'Os erros podem ser léxicos (um caractere ou número que não forma token) ou sintáticos (tokens na ordem errada).' }),
          el('li', { text: 'Se o problema é algo que FALTA no fim da linha (um operando, um parêntese), clique no ⏎ do fim da linha.' }),
          el('li', { text: `Cada erro encontrado vale ${PONTOS_ACERTO} pontos e mostra a explicação. Clique errado: −${PENALIDADE} s. Dica: −${CUSTO_DICA} s.` }),
          el('li', { text: 'Achou todos? O tempo que sobrar vira pontos extras.' })),
        el('div', { class: 'barra-ferramentas' },
          el('label', { class: 'inline', for: 'jogo-rodada', text: 'Rodada' }), seletor,
          el('button', { type: 'button', class: 'primario', id: 'jogo-comecar', text: '▶ Começar', onclick: () => comecar(Number(seletor.value)) }),
          el('button', { type: 'button', class: 'secundario', id: 'jogo-aleatoria', text: '🎲 Rodada aleatória', onclick: () => comecar(sortear()) })),
        el('p', { id: 'jogo-progresso', class: 'placar',
          text: `Rodadas concluídas (todos os erros achados): ${feitas.size} de ${RODADAS.length}.` }),
        el('p', { id: 'jogo-recorde', class: 'ajuda', text: textoRecorde(Number(seletor.value)) }),
        el('p', { id: 'jogo-aviso', class: 'ajuda', 'aria-live': 'polite' })));
    seletor.addEventListener('change', () => { $('jogo-recorde').textContent = textoRecorde(Number(seletor.value)); });
  }

  const segundosDe = (r) => config().jogoSegundos || r.segundos;
  const nomeNivel = (r) => (NIVEIS.find(([k]) => k === (r.dificuldade || 'fácil')) || NIVEIS[0])[1];
  function textoRecorde(i) {
    const r = RODADAS[i];
    const rec = r ? lerRecorde(r.nivel) : 0;
    return rec ? `Seu recorde nesta rodada: ${rec} pontos.` : 'Você ainda não jogou esta rodada.';
  }

  // ------------------------------------------------------------------ preparação da rodada
  async function comecar(indice) {
    jogo.rodada = indice;
    const r = RODADAS[indice];
    const aviso = $('jogo-aviso');
    if (aviso) aviso.textContent = 'Preparando a rodada (o analisador está localizando os erros)…';
    const respostas = await Promise.all(r.linhas.map((l) => window.ApiCompiladores.enviarCodigo(l)));
    if (respostas.some((x) => x.tipo !== 'sucesso')) {
      if (aviso) aviso.textContent = 'Não foi possível falar com o analisador agora. Verifique se o backend está conectado e tente de novo.';
      return;
    }
    jogo.erros = [];
    respostas.forEach((resp, i) => {
      const d = resp.dados;
      const lex = d.lexico.erros[0];
      const sin = d.sintatico.erros[0];
      const e = lex || sin;
      if (!e) return;
      const fim = lex ? lex.coluna + Math.max(cp(lex.lexema).length, 1) - 1 : sin.coluna_fim;
      jogo.erros.push({ linha: i + 1, fase: lex ? 'lexico' : 'sintatico', ini: e.coluna, fim, erro: e, achado: false, texto: r.linhas[i] });
    });
    jogo.restante = segundosDe(r);
    jogo.pontos = 0;
    jogo.cliques = 0;
    jogo.errados = 0;
    jogo.estado = 'jogando';
    renderizarJogo(r);
    iniciarTempo();
  }

  // ------------------------------------------------------------------ tela do jogo
  function renderizarJogo(r) {
    const painel = $('painel-jogo');
    const codigo = el('pre', { class: 'jogo-codigo', id: 'jogo-codigo', 'aria-label': `Código da rodada ${r.nivel}: clique onde estão os erros` });
    r.linhas.forEach((linha, i) => {
      const nl = i + 1;
      const span = el('span', { class: 'jogo-linha', dataset: { l: nl } },
        el('span', { class: 'num-linha', 'aria-hidden': 'true', text: `${String(nl).padStart(2, ' ')} │ ` }));
      cp(linha).forEach((ch, j) => span.append(el('span', { class: 'ch', dataset: { l: nl, c: j + 1 }, text: ch })));
      span.append(el('span', { class: 'ch fim-linha', dataset: { l: nl, c: cp(linha).length + 1 }, title: 'fim da linha', text: '⏎' }));
      codigo.append(span, '\n');
    });
    codigo.addEventListener('click', cliqueNoCodigo);
    painel.replaceChildren(
      el('div', { class: 'jogo-placar' },
        el('span', { class: 'jogo-titulo', text: `Rodada ${r.nivel} · ${nomeNivel(r)}: ${r.titulo}` }),
        el('span', { id: 'jogo-contagem', class: 'jogo-contagem' }),
        el('span', { id: 'jogo-pontos', class: 'jogo-pontos' }),
        el('span', { id: 'jogo-tempo', class: 'jogo-tempo', role: 'timer', 'aria-live': 'off' })),
      el('div', { class: 'jogo-barra', 'aria-hidden': 'true' }, el('div', { id: 'jogo-barra-tempo', class: 'jogo-barra-tempo' })),
      codigo,
      el('div', { class: 'barra-ferramentas' },
        el('button', { type: 'button', class: 'secundario', id: 'jogo-dica', text: `💡 Dica (−${CUSTO_DICA} s)`, onclick: darDica }),
        el('button', { type: 'button', class: 'secundario', id: 'jogo-desistir', text: 'Desistir e ver as respostas', onclick: () => terminar('desistiu') })),
      el('div', { id: 'jogo-retorno', class: 'jogo-retorno', 'aria-live': 'polite' }),
      el('ol', { id: 'jogo-achados', class: 'jogo-achados' }));
    atualizarPlacar();
  }

  function atualizarPlacar() {
    const r = RODADAS[jogo.rodada];
    const achados = jogo.erros.filter((e) => e.achado).length;
    const c = $('jogo-contagem');
    if (!c) return;
    c.textContent = `Erros encontrados: ${achados} de ${jogo.erros.length}`;
    $('jogo-pontos').textContent = `Pontos: ${jogo.pontos}`;
    $('jogo-tempo').textContent = `⏱ ${jogo.restante} s`;
    const total = segundosDe(r);
    const barra = $('jogo-barra-tempo');
    barra.style.width = `${Math.max(0, (jogo.restante / total) * 100)}%`;
    barra.dataset.nivel = jogo.restante <= total * 0.2 ? 'critico' : (jogo.restante <= total * 0.5 ? 'medio' : 'ok');
  }

  function marcar(e, classe) {
    const marcados = [...$('jogo-codigo').querySelectorAll(`.ch[data-l="${e.linha}"]`)]
      .filter((s) => Number(s.dataset.c) >= e.ini && Number(s.dataset.c) <= e.fim);
    marcados.forEach((s) => s.classList.add(classe));
    if (marcados.length) {                    // uma marca contínua: bordas só nas pontas
      marcados[0].classList.add('ini');
      marcados[marcados.length - 1].classList.add('fim');
    }
    const linha = $('jogo-codigo').querySelector(`.jogo-linha[data-l="${e.linha}"]`);
    if (linha) linha.classList.add(classe === 'achado' ? 'linha-achada' : 'linha-revelada');
  }

  function cartaoErro(e, numero) {
    const f = FASES[e.fase];
    const li = el('li', { class: `jogo-erro ${e.achado ? 'achado' : 'nao-achado'}`, dataset: { fase: e.fase } },
      el('p', null, el('span', { class: `selo-fase selo-${e.fase}`, text: f.selo }), ' ',
        el('strong', { text: `${numero ? `${numero}. ` : ''}Linha ${e.linha}, coluna ${e.ini}` }),
        e.achado ? '' : el('span', { class: 'ajuda', text: ' (não encontrado)' })),
      el('pre', { class: 'trecho-erro', text: e.texto }),
      el('p', null, el('strong', { text: 'Por que é erro: ' }), f.porque),
      el('p', { text: e.erro.mensagem.replace(/na linha 1([,:])/, `na linha ${e.linha}$1`) }));
    if (e.erro.dica) li.append(el('p', null, el('strong', { text: 'Como corrigir: ' }), e.erro.dica));
    if (e.erro.linha_sugerida) li.append(el('p', null, el('strong', { text: 'Correção: ' }), el('code', { class: 'depois', text: e.erro.linha_sugerida })));
    if (window.Aprender && window.Aprender.verNaFerramenta) {
      li.append(el('button', { type: 'button', class: 'secundario btn-ver', text: 'Abrir esta linha no analisador',
        onclick: () => window.Aprender.verNaFerramenta(e.texto + '\n', 'aba-passos') }));
    }
    return li;
  }

  function cliqueNoCodigo(ev) {
    if (jogo.estado !== 'jogando') return;
    const s = ev.target.closest('.ch[data-c]');
    if (!s) return;
    const l = Number(s.dataset.l);
    const c = Number(s.dataset.c);
    jogo.cliques++;
    const perto = (e) => e.linha === l && c >= e.ini - TOLERANCIA && c <= e.fim + TOLERANCIA;
    const novo = jogo.erros.find((e) => !e.achado && perto(e));
    const retorno = $('jogo-retorno');
    if (novo) {
      novo.achado = true;
      jogo.pontos += PONTOS_ACERTO;
      marcar(novo, 'achado');
      const n = jogo.erros.filter((e) => e.achado).length;
      retorno.replaceChildren(el('p', { class: 'certo', text: `✔ Achou! Erro ${n} de ${jogo.erros.length}.` }));
      $('jogo-achados').append(cartaoErro(novo, n));
      atualizarPlacar();
      if (jogo.erros.every((e) => e.achado)) terminar('venceu');
      return;
    }
    if (jogo.erros.some((e) => e.achado && perto(e))) {
      retorno.replaceChildren(el('p', { class: 'ajuda', text: 'Esse erro você já encontrou. Procure os outros!' }));
      return;
    }
    jogo.errados++;
    jogo.restante = Math.max(0, jogo.restante - PENALIDADE);
    s.classList.add('errou');
    setTimeout(() => s.classList.remove('errou'), 700);
    retorno.replaceChildren(el('p', { class: 'errado', text: `✖ Aí não há erro (−${PENALIDADE} s). Olhe com atenção: o caractere existe na linguagem? A ordem dos tokens segue a gramática?` }));
    atualizarPlacar();
    if (jogo.restante <= 0) terminar('tempo');
  }

  function darDica() {
    if (jogo.estado !== 'jogando') return;
    const alvo = jogo.erros.find((e) => !e.achado);
    if (!alvo) return;
    jogo.restante = Math.max(0, jogo.restante - CUSTO_DICA);
    const linha = $('jogo-codigo').querySelector(`.jogo-linha[data-l="${alvo.linha}"]`);
    linha.classList.add('pista-linha');
    setTimeout(() => linha.classList.remove('pista-linha'), 2500);
    $('jogo-retorno').replaceChildren(el('p', { class: 'ajuda',
      text: `💡 Há um erro ${alvo.fase === 'lexico' ? 'léxico' : 'sintático'} na linha ${alvo.linha}.` }));
    atualizarPlacar();
    if (jogo.restante <= 0) terminar('tempo');
  }

  // ------------------------------------------------------------------ tempo e fim
  function iniciarTempo() {
    pararTempo();
    jogo.temporizador = setInterval(() => {
      if (jogo.estado !== 'jogando') return;
      jogo.restante = Math.max(0, jogo.restante - 1);
      atualizarPlacar();
      if (jogo.restante <= 0) terminar('tempo');
    }, config().jogoTickMs || 1000);
  }

  function pararTempo() {
    if (jogo.temporizador) clearInterval(jogo.temporizador);
    jogo.temporizador = null;
  }

  function terminar(motivo) {
    if (jogo.estado !== 'jogando') return;
    jogo.estado = 'fim';
    pararTempo();
    const r = RODADAS[jogo.rodada];
    const achados = jogo.erros.filter((e) => e.achado).length;
    let bonus = 0;
    if (motivo === 'venceu') { bonus = jogo.restante * 2; jogo.pontos += bonus; marcarConcluida(r.nivel); }
    jogo.erros.filter((e) => !e.achado).forEach((e) => marcar(e, 'revelado'));
    const recordeAnterior = lerRecorde(r.nivel);
    const novoRecorde = jogo.pontos > recordeAnterior;
    if (novoRecorde) gravarRecorde(r.nivel, jogo.pontos);
    atualizarPlacar();
    window.dispatchEvent(new CustomEvent('didatico', { detail: { acao: 'jogo-fim', motivo, achados } }));
    const titulo = {
      venceu: `🏆 Você encontrou todos os ${jogo.erros.length} erros!`,
      tempo: `⏰ Tempo esgotado: você encontrou ${achados} de ${jogo.erros.length} erros.`,
      desistiu: `Você encontrou ${achados} de ${jogo.erros.length} erros.`,
    }[motivo];
    const proxima = jogo.rodada + 1 < RODADAS.length;
    const lista = el('ol', { class: 'jogo-achados' });
    jogo.erros.forEach((e) => lista.append(cartaoErro(e)));
    $('jogo-retorno').replaceChildren(el('div', { class: `jogo-fim jogo-fim-${motivo}`, id: 'jogo-fim' },
      el('h3', { text: titulo }),
      el('p', { text: `Pontos: ${jogo.pontos}` + (bonus ? ` (inclui ${bonus} de bônus pelo tempo que sobrou)` : '') +
        `. Cliques errados: ${jogo.errados}.` + (novoRecorde ? ' Novo recorde nesta rodada!' : (recordeAnterior ? ` Recorde: ${recordeAnterior}.` : '')) }),
      achados < jogo.erros.length ? el('p', { class: 'ajuda', text: 'Os erros que faltaram estão marcados com contorno tracejado no código.' }) : null,
      el('div', { class: 'barra-ferramentas' },
        el('button', { type: 'button', class: 'secundario', id: 'jogo-repetir', text: '↻ Jogar de novo', onclick: () => comecar(jogo.rodada) }),
        proxima ? el('button', { type: 'button', class: 'primario', id: 'jogo-proxima', text: 'Próxima rodada ▶', onclick: () => comecar(jogo.rodada + 1) }) : null,
        el('button', { type: 'button', class: 'secundario', id: 'jogo-sortear', text: '🎲 Rodada aleatória', onclick: () => comecar(sortear()) }),
        el('button', { type: 'button', class: 'secundario', id: 'jogo-menu', text: 'Escolher rodada', onclick: renderizarInicio })),
      el('h4', { text: 'Todos os erros desta rodada, explicados' }), lista));
    $('jogo-achados').replaceChildren();
    $('jogo-dica').disabled = true;
    $('jogo-desistir').disabled = true;
  }

  renderizarInicio();
  window.Jogo = { comecar, estado: () => ({ ...jogo, erros: jogo.erros.map((e) => ({ ...e })) }), RODADAS, TOLERANCIA, PENALIDADE };
})();
