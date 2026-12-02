// Lógica da interface: editor, exemplos, envio e mensagens de comunicação.
// O código é guardado, pode ser editado/substituído e é enviado ao backend como texto
// puro. A análise léxica e sintática é feita no backend; a exibição dos tokens, da AST,
// dos erros e do passo a passo fica em analise.js (window.Analise).
(function () {
  const LIMITE_CARACTERES = 100000;           // igual ao do backend
  const CHAVE_STORAGE = 'compiladores.codigo'; // onde o código é preservado entre recargas
  const CODIGO_INICIAL = 'x = 5\ntotal = preco * (qtd + 1)\n';

  const $ = (id) => document.getElementById(id);
  // Rola a página até o elemento (jsdom e navegadores antigos não têm scrollIntoView).
  const rolarAte = (e) => { if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const codigo = $('codigo');
  const seletor = $('seletor-exemplos');
  const descricao = $('descricao-exemplo');
  const resultados = $('resultados');
  const contador = $('contador');
  const statusBackend = $('status-backend');
  const btnAnalisar = $('btn-analisar');
  const autoAnalise = $('analise-automatica');

  // ---- Armazenamento local (pode estar indisponível: sempre dentro de try/catch) ----
  function lerSalvo() {
    try { return window.localStorage.getItem(CHAVE_STORAGE); } catch (e) { return null; }
  }
  function salvar(texto) {
    try { window.localStorage.setItem(CHAVE_STORAGE, texto); } catch (e) { /* ignora */ }
  }

  // ---- Contagem de linhas (mesma regra do backend: \n, \r\n e \r; terminador final não conta) ----
  function contarLinhas(texto) {
    if (texto === '') return 0;
    return texto.replace(/(\r\n|\r|\n)$/, '').split(/\r\n|\r|\n/).length;
  }
  const rotuloLinhas = (n) => `${n} ${n === 1 ? 'linha' : 'linhas'}`;

  // ---- Código atual: única fonte de verdade é o conteúdo do campo, exatamente como está ----
  function obterCodigo() { return codigo.value; }

  function definirCodigo(texto) {
    codigo.value = texto;
    atualizarContador();
    salvar(texto);
  }

  // Caracteres = pontos de código Unicode (um emoji conta 1), igual ao backend.
  const contarCaracteres = (texto) => Array.from(texto).length;

  function atualizarContador() {
    const texto = obterCodigo();
    contador.textContent = `${rotuloLinhas(contarLinhas(texto))} · ${contarCaracteres(texto)} caracteres`;
  }

  codigo.maxLength = LIMITE_CARACTERES;
  codigo.addEventListener('input', () => { atualizarContador(); salvar(obterCodigo()); });

  // ---- Exemplos ----
  const construcoes = $('construcoes-exemplo');
  let exemploAtual = null; // exemplo carregado e ainda não modificado pelo usuário

  function criarGrupo(rotulo, lista) {
    const grupo = document.createElement('optgroup');
    grupo.label = rotulo;
    lista.forEach((ex) => {
      const opt = document.createElement('option');
      opt.value = ex.id;
      opt.textContent = ex.titulo;
      grupo.appendChild(opt);
    });
    seletor.appendChild(grupo);
  }
  criarGrupo('Programas válidos', EXEMPLOS.filter((e) => e.valido));
  criarGrupo('Programas com erro intencional', EXEMPLOS.filter((e) => !e.valido));

  function mostrarInfoExemplo(descricaoTexto, demonstraTexto) {
    descricao.textContent = descricaoTexto;
    construcoes.textContent = demonstraTexto ? `Demonstra: ${demonstraTexto}` : '';
  }

  seletor.addEventListener('change', () => {
    const ex = EXEMPLOS.find((e) => e.id === seletor.value);
    if (!ex) { exemploAtual = null; mostrarInfoExemplo('', ''); return; }
    definirCodigo(ex.codigo);     // substitui todo o conteúdo atual, que continua editável
    exemploAtual = ex;
    mostrarInfoExemplo(ex.descricao, ex.demonstra);
    invalidarEnvioPendente();
    mostrarResultado('inicial');
    if (autoAnalise.checked) analisar({ silencioso: true });
  });

  // Ao editar um exemplo carregado, o seletor volta ao início: assim o mesmo exemplo
  // pode ser selecionado de novo para restaurar o original.
  codigo.addEventListener('input', () => {
    if (exemploAtual && obterCodigo() !== exemploAtual.codigo) {
      mostrarInfoExemplo(`Você editou o exemplo "${exemploAtual.titulo}". ` +
        'Selecione-o novamente para restaurar o original.', exemploAtual.demonstra);
      seletor.value = '';
      exemploAtual = null;
    }
  });

  // ---- "Comece aqui": atalhos para quem abre a ferramenta pela primeira vez ----
  function carregarExemplo(id) {
    const ex = EXEMPLOS.find((e) => e.id === id);
    if (!ex) return;
    seletor.value = id;
    seletor.dispatchEvent(new Event('change'));
    analisar();
    rolarAte($('secao-resultados'));
  }
  function comeceAqui() {
    const caixa = document.createElement('div');
    caixa.className = 'comece-aqui';
    caixa.id = 'comece-aqui';
    const t = document.createElement('p');
    t.className = 'comece-titulo';
    t.textContent = '👋 Comece aqui: escolha um jeito de começar';
    const botoes = document.createElement('div');
    botoes.className = 'comece-botoes';
    [
      ['comece-valido', '✔ Ver um programa válido', 'Mostra os tokens e a árvore com precedência.', () => carregarExemplo('expressao-parenteses')],
      ['comece-erro', '✖ Ver um programa com erro', 'Mostra onde o parser parou e como corrigir.', () => carregarExemplo('erro-parenteses')],
      ['comece-escrever', '✎ Escrever meu próprio código', 'Digite atribuições e clique em Analisar.', () => { codigo.focus(); codigo.select(); }],
    ].forEach(([id, rotulo, dica, acao]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = id;
      b.className = 'comece-botao';
      const forte = document.createElement('strong');
      forte.textContent = rotulo;
      const pequeno = document.createElement('span');
      pequeno.textContent = dica;
      b.append(forte, pequeno);
      b.addEventListener('click', acao);
      botoes.append(b);
    });
    caixa.append(t, botoes);
    return caixa;
  }

  // Veredito: a primeira coisa que o estudante lê depois de analisar.
  function veredito(d) {
    const tipo = !d.lexico.sucesso ? 'lexico' : (d.sintatico.sucesso ? 'valido' : 'sintatico');
    const textos = {
      valido: ['✔', 'Programa válido!', 'Passou pela análise léxica e pela sintática. Próximo passo: veja os tokens e a árvore na seção 3.'],
      lexico: ['✖', 'Erro léxico', 'Algum trecho não forma um token da linguagem. Veja abaixo onde está e como corrigir.'],
      sintatico: ['✖', 'Erro sintático', 'Os tokens são válidos, mas a ordem deles não segue a gramática. Veja abaixo onde o parser parou e como corrigir.'],
    }[tipo];
    const caixa = document.createElement('div');
    caixa.className = `veredito veredito-${tipo}`;
    caixa.id = 'veredito';
    caixa.dataset.veredito = tipo;
    const icone = document.createElement('span');
    icone.className = 'veredito-icone';
    icone.setAttribute('aria-hidden', 'true');
    icone.textContent = textos[0];
    const corpo = document.createElement('div');
    const t = document.createElement('p');
    t.className = 'veredito-titulo';
    t.textContent = textos[1];
    const p = document.createElement('p');
    p.textContent = textos[2];
    corpo.append(t, p);
    const ir = document.createElement('button');
    ir.type = 'button';
    ir.className = tipo === 'valido' ? 'primario' : 'secundario';
    ir.textContent = tipo === 'valido' ? 'Ver a árvore →' : 'Ver o erro no código →';
    ir.addEventListener('click', () => {
      if (tipo === 'valido') window.Analise.ativarAba('aba-arvore');
      const alvo = tipo === 'valido' ? $('secao-analise') : $('erros-analise');
      rolarAte(alvo);
    });
    caixa.append(icone, corpo, ir);
    return caixa;
  }

  // ---- Resultados ----
  function mostrarResultado(estado, titulo, linhas, textoCodigo) {
    resultados.dataset.estado = estado;
    resultados.replaceChildren();
    window.Analise.limpar();   // qualquer novo estado descarta a análise anterior
    if (estado === 'inicial') {
      const p = document.createElement('p');
      p.className = 'vazio';
      p.textContent = 'Os resultados aparecerão aqui: mensagens de validação, o resumo da análise e ' +
        'os erros léxicos e sintáticos (com posição e tokens esperados).';
      resultados.append(p, comeceAqui());
      resultados.removeAttribute('role');
      return;
    }
    resultados.setAttribute('role', estado === 'erro' ? 'alert' : 'status');
    const t = document.createElement('p');
    t.className = 'titulo-msg';
    t.textContent = titulo;
    resultados.appendChild(t);
    (linhas || []).forEach((txt) => {
      const p = document.createElement('p');
      p.textContent = txt;
      resultados.appendChild(p);
    });
    if (textoCodigo !== undefined) {
      // Com sucesso, os detalhes da comunicação ficam recolhidos, abaixo do veredito;
      // uma divergência (estado 'erro') continua à vista.
      let destino = resultados;
      if (estado === 'info') {
        destino = document.createElement('details');
        destino.className = 'tecnico';
        const sum = document.createElement('summary');
        sum.textContent = 'Detalhes técnicos (o que o backend recebeu)';
        destino.append(sum, ...Array.from(resultados.children));
        resultados.append(destino);
      }
      const caixa = document.createElement('details');
      caixa.className = 'eco';
      const rotulo = document.createElement('summary');
      rotulo.textContent = 'Código recebido pelo backend';
      const pre = document.createElement('pre');
      pre.className = 'eco-codigo';
      pre.id = 'eco-codigo';
      pre.textContent = textoCodigo;   // textContent: nunca interpreta HTML
      caixa.append(rotulo, pre);
      destino.append(caixa);
    }
  }

  // ---- Envio ao backend ----
  let envioAtual = 0; // identifica o envio mais recente; respostas antigas são descartadas
  function invalidarEnvioPendente() {
    envioAtual++;
    btnAnalisar.disabled = false;
  }

  async function analisar(opcoes) {
    const silencioso = Boolean(opcoes && opcoes.silencioso);   // análise automática: sem "Enviando…"
    const texto = obterCodigo();
    if (texto.trim() === '') {
      invalidarEnvioPendente();
      const vazio = texto === '';
      mostrarResultado('erro',
        vazio ? 'Informe um código-fonte antes de solicitar a análise.'
              : 'O código contém apenas espaços em branco.',
        ['Escreva um programa na área de código ou selecione um exemplo, e clique em Analisar.']);
      codigo.focus();
      return;
    }

    const meuEnvio = ++envioAtual;
    btnAnalisar.disabled = true;
    if (!silencioso) mostrarResultado('info', 'Enviando código ao backend…');

    try {
      // A comunicação (HTTP, formato do contrato, timeout) fica em api.js.
      const r = await ApiCompiladores.enviarCodigo(texto);
      if (meuEnvio !== envioAtual) return;     // o usuário já mudou de ideia: descarta a resposta
      btnAnalisar.disabled = false;
      exibirRetorno(r, texto);
    } catch (e) {
      // Falha não prevista: a mensagem é genérica (sem detalhes técnicos) e o editor é preservado.
      if (meuEnvio !== envioAtual) return;
      btnAnalisar.disabled = false;
      mostrarResultado('erro', 'Ocorreu um erro inesperado ao analisar o código.',
        ['Seu código continua no editor.', 'Tente novamente. Se o problema persistir, recarregue a página.']);
    }
  }

  // Exibe o resultado devolvido por ApiCompiladores.enviarCodigo.
  function resumoAnalise(d) {
    if (!d.lexico.sucesso) return 'Resultado: o código tem erros léxicos; a análise sintática não foi executada.';
    if (!d.sintatico.sucesso) return 'Resultado: o código tem um erro sintático (detalhes abaixo).';
    return 'Resultado: programa válido para o subconjunto. Veja a árvore sintática na seção 3.';
  }

  function exibirRetorno(r, texto) {
    if (r.tipo === 'sucesso') {
      const d = r.dados;
      const integro = d.codigo === texto;
      mostrarResultado(
        integro ? 'info' : 'erro',
        integro ? d.mensagem : 'Código recebido com divergência',
        [
          `${rotuloLinhas(d.estatisticas.linhas)}, ${d.estatisticas.caracteres} caracteres (${d.estatisticas.bytes} bytes).`,
          integro
            ? 'O backend recebeu o texto exatamente como foi informado.'
            : 'O texto devolvido pelo backend difere do enviado.',
          resumoAnalise(d),
        ],
        d.codigo);
      if (integro) resultados.prepend(veredito(d));
      window.Analise.mostrar(d);
    } else if (r.tipo === 'rejeitado') {
      // O backend respondeu, mas recusou a entrada: mostramos a mensagem dele.
      const detalhes = (r.erro.detalhes || []).map((x) => x.problema).filter((p) => p !== r.erro.mensagem);
      mostrarResultado('erro', r.erro.mensagem,
        [...detalhes, `Código do erro: ${r.erro.codigo} (HTTP ${r.status}).`]);
    } else {
      // Mensagens para quem usa a ferramenta: sem comandos nem caminhos internos.
      const falhas = {
        rede: ['Falha de comunicação',
          ['Não foi possível comunicar com o servidor. Verifique a conexão e tente novamente.']],
        tempo: ['O servidor demorou demais para responder', ['Verifique a conexão e tente novamente.']],
        http: ['O servidor respondeu com um erro inesperado', [`Tente novamente em instantes. (HTTP ${r.status})`]],
        'resposta-invalida': ['Resposta inesperada do backend',
          ['O servidor respondeu, mas de forma que a aplicação não reconhece. Tente novamente.']],
      };
      const [titulo, dicas] = falhas[r.motivo] || falhas.rede;
      mostrarResultado('erro', titulo, [...dicas, 'Seu código continua no editor.']);
    }
  }

  btnAnalisar.addEventListener('click', () => analisar());

  // ---- Análise automática enquanto digita (a árvore acompanha o texto da caixa) ----
  const CHAVE_AUTO = 'compiladores.analiseAutomatica';
  const ESPERA_AUTO_MS = (window.APP_CONFIG || {}).esperaAnaliseAutomaticaMs || 700;
  let temporizadorAuto = null;
  try { autoAnalise.checked = window.localStorage.getItem(CHAVE_AUTO) === '1'; } catch (e) { /* sem armazenamento */ }
  autoAnalise.addEventListener('change', () => {
    try { window.localStorage.setItem(CHAVE_AUTO, autoAnalise.checked ? '1' : '0'); } catch (e) { /* ignora */ }
    if (autoAnalise.checked && obterCodigo().trim()) analisar({ silencioso: true });
  });
  codigo.addEventListener('input', () => {
    if (!autoAnalise.checked) return;
    clearTimeout(temporizadorAuto);
    temporizadorAuto = setTimeout(() => { if (obterCodigo().trim()) analisar({ silencioso: true }); }, ESPERA_AUTO_MS);
  });
  $('btn-limpar').addEventListener('click', () => {
    invalidarEnvioPendente();
    seletor.value = '';
    exemploAtual = null;
    mostrarInfoExemplo('', '');
    definirCodigo('');
    mostrarResultado('inicial');
    codigo.focus();
  });
  codigo.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); analisar(); }
  });

  // ---- Status do backend ----
  function definirStatus(estado, texto) {
    statusBackend.dataset.estado = estado;
    statusBackend.textContent = texto;
  }
  fetch('/api/health')
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(() => definirStatus('ok', 'Backend conectado'))
    .catch(() => definirStatus('erro', 'Backend indisponível'));

  // ---- Início: restaura o que o usuário tinha ou usa o código inicial ----
  window.App = { carregarExemplo, analisar };
  const salvo = lerSalvo();
  definirCodigo(salvo !== null ? salvo : CODIGO_INICIAL);
  mostrarResultado('inicial');   // mostra o "Comece aqui"
})();
