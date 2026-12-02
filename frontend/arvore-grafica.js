// Desenho da AST em SVG: nós internos, folhas e ligações (pai → filho).
//
//   const g = ArvoreGrafica.criar(elemento, { aoSelecionar(id) {...} });
//   g.desenhar(raizes, { visiveis, novo, fantasmas, ordem });
//   g.selecionar(id); g.ajustar(); g.zoom(1.2);
//
// * Nós internos (comandos e operações) e folhas (identificadores, números, textos)
//   têm formas diferentes, explicadas na legenda (index.html); cor é só um reforço.
// * As ligações de operações e atribuições levam rótulos (esq/dir, alvo/valor).
// * Clique seleciona; o botão −/+ de um nó recolhe ou expande seus filhos;
//   arrastar move o desenho; Ctrl + roda do mouse ou os botões dão zoom.
// * Teclado (com o desenho em foco): setas percorrem pai/filhos/irmãos, Enter recolhe/expande.
// * No passo a passo, `visiveis` diz quais nós já foram criados; os demais aparecem
//   como "fantasmas" tracejados (ou somem, se fantasmas = false).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const ALTURA_NO = 34;
  const ESPACO_X = 18;
  const ESPACO_Y = 74;
  const LIMITE_NOS_DESENHO = 600;

  const OPERACOES = { ADICAO: '+', SUBTRACAO: '-', MULTIPLICACAO: '*', DIVISAO: '/' };
  const FOLHAS = new Set(['IDENTIFICADOR', 'NUMERO', 'TEXTO']);

  function categoria(tipo) {
    if (OPERACOES[tipo]) return 'operacao';
    if (tipo === 'NUMERO' || tipo === 'TEXTO') return tipo === 'NUMERO' ? 'numero' : 'texto';
    return tipo.toLowerCase();
  }

  function rotuloCurto(no) {
    const a = no.atributos || {};
    switch (no.tipo) {
      case 'PROGRAMA': return 'Programa';
      case 'ATRIBUICAO': return `= ${a.nome}`;
      case 'IDENTIFICADOR': return a.nome;
      case 'NUMERO': return a.valor;
      case 'TEXTO': return a.valor.length > 18 ? a.valor.slice(0, 16) + '…' + a.valor.slice(-1) : a.valor;
      case 'AGRUPAMENTO': return '( )';
      default: return a.operador;
    }
  }

  function descricao(no) {
    const a = no.atributos || {};
    const base = {
      PROGRAMA: 'Programa: raiz da árvore, reúne as atribuições',
      ATRIBUICAO: `Atribuição a ${a.nome}: nó interno (alvo à esquerda, valor à direita)`,
      IDENTIFICADOR: `Folha identificador "${a.nome}"` + (a.papel === 'alvo' ? ' (recebe o valor)' : ' (usa o valor)'),
      NUMERO: `Folha número ${a.valor}`,
      TEXTO: `Folha texto ${a.valor}`,
      AGRUPAMENTO: 'Agrupamento: parênteses, resolvidos como um único operando',
    }[no.tipo];
    return base || `${no.rotulo} (${a.operador}): nó interno, operando esquerdo e direito`;
  }

  function largura(no) {
    if (OPERACOES[no.tipo]) return ALTURA_NO + 4;               // círculo
    const n = Array.from(rotuloCurto(no)).length;
    return Math.max(ALTURA_NO + 8, n * 8.4 + 24);
  }

  function svg(tag, attrs, ...filhos) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null) e.setAttribute(k, v);
    for (const f of filhos) if (f) e.append(f);
    return e;
  }

  function criar(container, opcoes = {}) {
    const estado = {
      raizes: [], recolhidos: new Set(), selecionado: null, visiveis: null, novo: null,
      fantasmas: true, ordem: true, posicoes: new Map(), pais: new Map(), vista: null, total: 0, larg: new Map(),
    };

    const raiz = svg('svg', {
      class: 'ast-svg', role: 'img', tabindex: '0', focusable: 'true',
      'aria-label': 'Desenho da árvore sintática abstrata. Use as setas para percorrer os nós e Enter para recolher ou expandir.',
    });
    const camada = svg('g', { class: 'ast-camada' });
    raiz.append(camada);
    const aviso = document.createElement('p');
    aviso.className = 'ajuda ast-aviso';
    aviso.hidden = true;
    container.replaceChildren(raiz, aviso);

    // ---------------------------------------------------------- layout
    function filhosVisiveis(no) {
      return estado.recolhidos.has(no.id) ? [] : no.filhos;
    }

    function medir(no) {
      const filhos = filhosVisiveis(no);
      const propria = largura(no);
      if (!filhos.length) { estado.larg.set(no, propria); return propria; }
      const soma = filhos.reduce((s, f) => s + medir(f), 0) + ESPACO_X * (filhos.length - 1);
      estado.larg.set(no, Math.max(propria, soma));
      return estado.larg.get(no);
    }

    function posicionar(no, x0, nivel, pai) {
      estado.pais.set(no.id, pai);
      const filhos = filhosVisiveis(no);
      const y = nivel * ESPACO_Y + ALTURA_NO;
      if (!filhos.length) {
        estado.posicoes.set(no.id, { x: x0 + estado.larg.get(no) / 2, y, no });
        return;
      }
      const W = (n) => estado.larg.get(n);
      const soma = filhos.reduce((s, f) => s + W(f), 0) + ESPACO_X * (filhos.length - 1);
      let x = x0 + (W(no) - soma) / 2;
      filhos.forEach((f) => { posicionar(f, x, nivel + 1, no.id); x += W(f) + ESPACO_X; });
      const primeiro = estado.posicoes.get(filhos[0].id);
      const ultimo = estado.posicoes.get(filhos[filhos.length - 1].id);
      estado.posicoes.set(no.id, { x: (primeiro.x + ultimo.x) / 2, y, no });
    }

    function contar(raizes) {
      let n = 0;
      const pilha = [...raizes];
      while (pilha.length) { const no = pilha.pop(); n++; pilha.push(...no.filhos); }
      return n;
    }

    // Ordem de cálculo: percurso pós-ordem das operações de cada atribuição.
    function calcularOrdem() {
      const ordem = new Map();
      const visitar = (no, cont) => {
        no.filhos.forEach((f) => visitar(f, cont));
        if (OPERACOES[no.tipo]) ordem.set(no.id, ++cont.n);
      };
      const porAtribuicao = (no) => {
        if (no.tipo === 'ATRIBUICAO') visitar(no, { n: 0 });
        else no.filhos.forEach(porAtribuicao);
      };
      estado.raizes.forEach((r) => (r.tipo === 'ATRIBUICAO' || r.tipo === 'PROGRAMA' ? porAtribuicao(r) : visitar(r, { n: 0 })));
      return ordem;
    }

    // ---------------------------------------------------------- desenho
    function rotuloAresta(pai, indice) {
      if (OPERACOES[pai.tipo]) return indice === 0 ? 'esq' : 'dir';
      if (pai.tipo === 'ATRIBUICAO') return indice === 0 ? 'alvo' : 'valor';
      return null;
    }

    function formaDo(no, w, fantasma) {
      const cat = categoria(no.tipo);
      const h = ALTURA_NO;
      if (OPERACOES[no.tipo]) return svg('circle', { r: h / 2 + 2, class: `forma-no f-${cat}` });
      if (FOLHAS.has(no.tipo)) {
        return svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, class: `forma-no f-${cat}` });
      }
      if (no.tipo === 'AGRUPAMENTO') {
        return svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, class: `forma-no f-${cat}`,
          'stroke-dasharray': fantasma ? null : '5 3' });
      }
      return svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 4, class: `forma-no f-${cat}` });
    }

    function desenhar(raizes, op = {}) {
      estado.raizes = raizes || [];
      estado.visiveis = op.visiveis || null;
      estado.novo = op.novo || null;
      if (op.fantasmas !== undefined) estado.fantasmas = op.fantasmas;
      if (op.ordem !== undefined) estado.ordem = op.ordem;
      if (op.reiniciar) { estado.recolhidos = new Set(); estado.vista = null; }
      estado.total = contar(estado.raizes);
      camada.replaceChildren();
      estado.posicoes = new Map();
      estado.pais = new Map();
      aviso.hidden = true;
      if (!estado.raizes.length) { raiz.setAttribute('viewBox', '0 0 300 60'); return; }
      if (estado.total > LIMITE_NOS_DESENHO) {
        aviso.hidden = false;
        aviso.textContent = `A árvore tem ${estado.total} nós: grande demais para o desenho. Use a visualização em lista.`;
        raiz.setAttribute('viewBox', '0 0 300 60');
        return;
      }
      let x = 0;
      estado.larg = new Map();
      estado.raizes.forEach((r) => { medir(r); posicionar(r, x, 0, null); x += estado.larg.get(r) + ESPACO_X * 2; });

      const ordem = estado.ordem ? calcularOrdem() : new Map();
      const visivel = (id) => !estado.visiveis || estado.visiveis.has(id);
      const ligacoes = svg('g', { class: 'ast-ligacoes' });
      const nos = svg('g', { class: 'ast-nos' });

      estado.posicoes.forEach(({ x: px, y: py, no }) => {
        const filhos = filhosVisiveis(no);
        filhos.forEach((f, i) => {
          const c = estado.posicoes.get(f.id);
          const fantasma = !visivel(f.id);
          if (fantasma && !estado.fantasmas) return;
          ligacoes.append(svg('line', {
            x1: px, y1: py + ALTURA_NO / 2, x2: c.x, y2: c.y - ALTURA_NO / 2,
            class: 'ligacao' + (fantasma || !visivel(no.id) ? ' fantasma' : ''),
          }));
          const r = rotuloAresta(no, i);
          if (r) {
            const t = svg('text', { x: (px + c.x) / 2 + (i === 0 ? -6 : 6), y: (py + c.y) / 2 + 4,
              class: 'rotulo-aresta' + (fantasma ? ' fantasma' : ''), 'text-anchor': i === 0 ? 'end' : 'start' });
            t.textContent = r;
            ligacoes.append(t);
          }
        });
      });

      estado.posicoes.forEach(({ x: px, y: py, no }) => {
        const fantasma = !visivel(no.id);
        if (fantasma && !estado.fantasmas) return;
        const w = largura(no);
        const classes = ['no-g', `no-${categoria(no.tipo)}`, FOLHAS.has(no.tipo) ? 'folha' : 'interno'];
        if (fantasma) classes.push('fantasma');
        if (no.id === estado.selecionado) classes.push('selecionado');
        if (no.id === estado.novo) classes.push('novo');
        const g = svg('g', { class: classes.join(' '), transform: `translate(${px},${py})`, 'data-id': no.id, 'data-tipo': no.tipo });
        const titulo = svg('title');
        titulo.textContent = fantasma ? 'Nó que ainda será criado' : `${descricao(no)}. Linha ${no.linha}, coluna ${no.coluna}. ${no.regra}`;
        g.append(titulo, formaDo(no, w, fantasma));
        const texto = svg('text', { class: 'rotulo-no-svg', 'text-anchor': 'middle', y: 5 });
        texto.textContent = fantasma ? '?' : rotuloCurto(no);
        g.append(texto);
        if (ordem.has(no.id) && !fantasma) {
          const b = svg('g', { class: 'ordem', transform: `translate(${ALTURA_NO / 2 + 4},${-ALTURA_NO / 2 - 2})` },
            svg('circle', { r: 10 }));
          const tb = svg('text', { 'text-anchor': 'middle', y: 4 });
          tb.textContent = `${ordem.get(no.id)}º`;
          b.append(tb);
          g.append(b);
        }
        if (no.filhos.length && !fantasma) {
          const recolhido = estado.recolhidos.has(no.id);
          const botao = svg('g', { class: 'alternar-svg', transform: `translate(0,${ALTURA_NO / 2 + 2})`, 'data-alternar': no.id },
            svg('circle', { r: 8 }));
          const tb = svg('text', { 'text-anchor': 'middle', y: 4 });
          tb.textContent = recolhido ? '+' : '−';
          const tt = svg('title');
          tt.textContent = recolhido ? 'Expandir os filhos deste nó' : 'Recolher os filhos deste nó';
          botao.append(tt, tb);
          g.append(botao);
          if (recolhido) {
            const oc = svg('text', { class: 'ocultos', 'text-anchor': 'middle', y: ALTURA_NO + 14 });
            oc.textContent = `+${contar(no.filhos)} nós`;
            g.append(oc);
          }
        }
        nos.append(g);
      });
      camada.append(ligacoes, nos);
      if (!estado.vista || op.ajustar) ajustar();
      else aplicarVista();
    }

    // ---------------------------------------------------------- zoom e arrasto
    function limites() {
      let x0 = Infinity; let x1 = -Infinity; let y1 = 0;
      estado.posicoes.forEach(({ x, y, no }) => {
        const w = largura(no) / 2;
        x0 = Math.min(x0, x - w); x1 = Math.max(x1, x + w + 24); y1 = Math.max(y1, y + ALTURA_NO);
      });
      return { x: x0 - 16, y: 0, w: Math.max(x1 - x0 + 32, 120), h: y1 + 24 };
    }

    function aplicarVista() {
      const v = estado.vista;
      raiz.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    }

    function ajustar() {
      if (!estado.posicoes.size) return;
      estado.vista = limites();
      // Altura proporcional à árvore: evita que uma árvore larga fique minúscula.
      const largura = raiz.clientWidth || container.clientWidth || 0;
      if (largura && !opcoes.alturaFixa) {   // alturaFixa: o CSS define a altura (janela do passo a passo)
        const escala = Math.min(1.3, largura / estado.vista.w);
        const alturaMin = opcoes.alturaMinima || 180;
        raiz.style.height = `${Math.round(Math.max(alturaMin, Math.min(760, estado.vista.h * Math.max(escala, 0.75))))}px`;
      }
      aplicarVista();
    }

    function zoom(fator) {
      if (!estado.vista) return;
      const v = estado.vista;
      const cx = v.x + v.w / 2; const cy = v.y + v.h / 2;
      v.w /= fator; v.h /= fator;
      v.x = cx - v.w / 2; v.y = cy - v.h / 2;
      aplicarVista();
    }

    let arrasto = null;
    raiz.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('.no-g') || !estado.vista) return;
      arrasto = { x: ev.clientX, y: ev.clientY, vx: estado.vista.x, vy: estado.vista.y };
      raiz.classList.add('arrastando');
      if (raiz.setPointerCapture && ev.pointerId !== undefined) { try { raiz.setPointerCapture(ev.pointerId); } catch (e) { /* jsdom */ } }
    });
    raiz.addEventListener('pointermove', (ev) => {
      if (!arrasto) return;
      const escala = estado.vista.w / (raiz.clientWidth || estado.vista.w);
      estado.vista.x = arrasto.vx - (ev.clientX - arrasto.x) * escala;
      estado.vista.y = arrasto.vy - (ev.clientY - arrasto.y) * escala;
      aplicarVista();
    });
    const soltar = () => { arrasto = null; raiz.classList.remove('arrastando'); };
    raiz.addEventListener('pointerup', soltar);
    raiz.addEventListener('pointerleave', soltar);
    raiz.addEventListener('wheel', (ev) => {
      if (!ev.ctrlKey) return;              // sem Ctrl, a roda continua rolando a página
      ev.preventDefault();
      zoom(ev.deltaY < 0 ? 1.15 : 1 / 1.15);
    }, { passive: false });

    // ---------------------------------------------------------- interação
    function alternar(id) {
      if (estado.recolhidos.has(id)) estado.recolhidos.delete(id); else estado.recolhidos.add(id);
      desenhar(estado.raizes, { visiveis: estado.visiveis, novo: estado.novo });
    }

    function expandirTudo() {
      estado.recolhidos = new Set();
      desenhar(estado.raizes, { visiveis: estado.visiveis, novo: estado.novo, ajustar: true });
    }

    function recolherTudo() {
      estado.recolhidos = new Set();
      const pilha = [...estado.raizes];
      while (pilha.length) {
        const no = pilha.pop();
        no.filhos.forEach((f) => { if (f.filhos.length) estado.recolhidos.add(f.id); });
        pilha.push(...no.filhos);
      }
      // mantém abertos o programa e as atribuições (o primeiro nível útil)
      estado.raizes.forEach((r) => r.filhos.forEach((f) => estado.recolhidos.delete(f.id)));
      desenhar(estado.raizes, { visiveis: estado.visiveis, novo: estado.novo, ajustar: true });
    }

    function selecionar(id, { avisar = false } = {}) {
      estado.selecionado = id;
      // garante que o nó está visível (expande os ancestrais recolhidos)
      let mudou = false;
      for (let p = estado.pais.get(id); p; p = estado.pais.get(p)) {
        if (estado.recolhidos.has(p)) { estado.recolhidos.delete(p); mudou = true; }
      }
      if (mudou || !estado.posicoes.has(id)) {
        // procura ancestrais recolhidos mesmo sem posição calculada
        const caminho = (nos, alvo, trilha) => {
          for (const n of nos) {
            if (n.id === alvo) return trilha;
            const r = caminho(n.filhos, alvo, [...trilha, n.id]);
            if (r) return r;
          }
          return null;
        };
        (caminho(estado.raizes, id, []) || []).forEach((a) => estado.recolhidos.delete(a));
        desenhar(estado.raizes, { visiveis: estado.visiveis, novo: estado.novo });
      } else {
        camada.querySelectorAll('.no-g.selecionado').forEach((g) => g.classList.remove('selecionado'));
        const g = camada.querySelector(`.no-g[data-id="${id}"]`);
        if (g) g.classList.add('selecionado');
      }
      if (avisar && opcoes.aoSelecionar) opcoes.aoSelecionar(id);
    }

    raiz.addEventListener('click', (ev) => {
      const botao = ev.target.closest('[data-alternar]');
      if (botao) { alternar(botao.getAttribute('data-alternar')); return; }
      const g = ev.target.closest('.no-g');
      if (g && !g.classList.contains('fantasma')) selecionar(g.getAttribute('data-id'), { avisar: true });
    });

    raiz.addEventListener('keydown', (ev) => {
      const atual = estado.selecionado && estado.posicoes.get(estado.selecionado);
      const ids = [...estado.posicoes.keys()];
      if (!ids.length) return;
      if (!atual) {
        if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home'].includes(ev.key)) {
          ev.preventDefault();
          selecionar(estado.raizes[0].id, { avisar: true });   // começa pela raiz
        }
        return;
      }
      const no = atual.no;
      const pai = estado.pais.get(no.id);
      const irmaos = pai ? filhosVisiveis(estado.posicoes.get(pai).no) : estado.raizes;
      const i = irmaos.findIndex((n) => n.id === no.id);
      let alvo = null;
      switch (ev.key) {
        case 'ArrowUp': alvo = pai; break;
        case 'ArrowDown': alvo = filhosVisiveis(no)[0] && filhosVisiveis(no)[0].id; break;
        case 'ArrowLeft': alvo = irmaos[i - 1] && irmaos[i - 1].id; break;
        case 'ArrowRight': alvo = irmaos[i + 1] && irmaos[i + 1].id; break;
        case 'Enter': case ' ': if (no.filhos.length) alternar(no.id); ev.preventDefault(); return;
        case '+': case '=': zoom(1.2); ev.preventDefault(); return;
        case '-': zoom(1 / 1.2); ev.preventDefault(); return;
        default: return;
      }
      ev.preventDefault();
      if (alvo) selecionar(alvo, { avisar: true });
    });

    return {
      desenhar, selecionar, ajustar, zoom, expandirTudo, recolherTudo, alternar, elemento: raiz,
      estado: () => ({ total: estado.total, recolhidos: [...estado.recolhidos], selecionado: estado.selecionado,
        desenhados: camada.querySelectorAll('.no-g').length }),
    };
  }

  window.ArvoreGrafica = { criar, OPERACOES, rotuloCurto, descricao };
})();
