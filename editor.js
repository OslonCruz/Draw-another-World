// =============================================================================
// DRAW'ANOTHER WORLD — editor.js: O EDITOR DE PARTES (MODO DESENVOLVEDOR)
// =============================================================================
/*
  \ SERVE PARA: O editor que aparece no botão Desenvolvedor: a grade para pintar os pixels, as linhas elásticas,
  \ as âncoras, o desfazer do editor e o código pronto para copiar para o partes.js.

  \ ORDEM: é o 7º arquivo carregado pelo index.html, depois de cor.js (o último).
  \ Os arquivos .js dividem as mesmas variáveis e funções: o que está num pode ser usado nos outros.
  \ Só o que RODA NA HORA em que o arquivo carrega precisa vir de um arquivo carregado antes; as funções
  \ chamadas depois (por um botão, por exemplo) podem estar em qualquer arquivo. Por isso a página só
  \ começa (função iniciarPagina, no fim do interface.js) quando TODOS os arquivos terminaram de carregar.
*/


// =============================================================================
// ETAPA 11: EDITOR DE PARTES (MODO DESENVOLVEDOR)
// =============================================================================
/*
  \ Um painel dentro da página (na caixa <div id="editor-partes">) para VER e EDITAR os pixels das partes.
  \ Cada pixel vira uma célula colorida da grade. Dá para:
  \   - PINTAR: escolha um dígito na paleta (0 a 7) e clique ou arraste sobre as células.
  \   - SELECIONAR: clique no número de uma COLUNA (em cima) ou de uma LINHA (à esquerda). Arraste pelos números para
  \     pegar várias; Shift+clique estende. Com a ferramenta 'Selecionar' dá para arrastar um retângulo. O canto (▦) pega tudo.
  \   - Com algo selecionado: Preencher, Apagar (vira 0), Excluir linhas/colunas, Copiar, Recortar, Colar, Inserir.
  \   - Largura e Altura mudam o tamanho da área (acrescentam ou cortam à direita e embaixo).
  \   - ÂNCORA: escolha o número (1 a 9) e clique numa célula. Nível sem âncora própria usa a do nível 0 (aparece tracejada).
  \   - ELÁSTICA: clique numa linha para pôr ou tirar da lista de linhas elásticas escolhida (a ordem dos cliques é a prioridade).
  \   - Teclas: 0 a 7 escolhem a cor (e preenchem a seleção), Delete apaga, Ctrl+Z desfaz, Ctrl+C/X/V copiam e colam.
  \     Botão direito numa célula pega a cor dela.
  \ x e y dizem onde o canto de cima à esquerda da matriz fica no plano 64x64.
  \ O campo 'Código' mostra o texto pronto do nível: é ele que vai para o script.
  \ Tudo que você edita vale na hora, mas só nesta aba: para ficar para sempre, o código precisa ir para PARTES.
*/

function posicaoX() { return Number(editor.campoX.value) || 0; }
function posicaoY() { return Number(editor.campoY.value) || 0; }
/* \ SERVE PARA: Ler os campos x e y do editor como números (campo vazio = 0). */

function categoriaDasFilhas(nome) {
/* \ SERVE PARA: A guia da primeira parte de um GRUPO que se encaixa (prende) na parte 'nome'. Serve para as partes soltas: a faixaOlhos é da guia Rosto. */
  const filha = Object.keys(PARTES).find(outra => PARTES[outra].prende && PARTES[outra].prende.em === nome && grupoDaParte(outra));
  const grupo = filha && grupoDaParte(filha);
  const categoria = grupo && CATEGORIAS.find(c => c.grupos && c.grupos.includes(grupo.id));
  return categoria ? categoria.id : null;
}

function entradasDoEditor() {
/*
  \ SERVE PARA: A lista de tudo o que o editor pode abrir: [{ id, rotulo, guia, etiquetas }].
  \   id       : a chave em PARTES (é o valor do seletor 'Parte').
  \   rotulo   : o nome amigável (o do cartão da interface; 'Braço esq.' quando o grupo tem dois lados).
  \   guia     : a guia da interface a que pertence (Corpo, Cabeça, Rosto, Roupas...), descoberta pelos GRUPOS.
  \              Parte fora de qualquer grupo (a faixaOlhos) fica na guia das partes que se encaixam nela por âncora; sem filhas (as mãos), em 'corpo'.
  \   etiquetas: palavras extras para a busca (opcional: 'etiquetas' dentro da parte). A busca olha o nome, o rótulo, a guia e elas.
  \ As PEÇAS dos itens entram também: rótulo 'Nome do item · Parte que veste' (ex.: 'Calça jeans do Edu · Quadril'),
  \ na guia do item (Roupas ou Acessórios) e com as etiquetas do item.
*/
  const entradaDoCorpo = nome => {
    const grupo = grupoDaParte(nome);
    const categoria = grupo && CATEGORIAS.find(c => c.grupos && c.grupos.includes(grupo.id));
    const lado = grupo && grupo.rotulosPartes ? grupo.rotulosPartes[grupo.partes.indexOf(nome)] : null;
    const categoriaDeFilha = !categoria && categoriaDasFilhas(nome);
    return {
      id: nome,
      rotulo: lado || (grupo ? grupo.rotulo : nome),
      guia: categoria ? categoria.id : (categoriaDeFilha || 'corpo'),
      etiquetas: PARTES[nome].etiquetas || []
    };
  };
  // A camada de cada gola é a mesma em todas as roupas: entra uma vez só, com a primeira roupa que a usa.
  const golaRepetida = nome => PARTES[nome].idGola && nome !== Object.keys(PARTES).find(outra => PARTES[outra].idGola === PARTES[nome].idGola);
  return Object.keys(PARTES).filter(nome => !golaRepetida(nome)).map(nome => {
    if (!ehPeca(nome)) return entradaDoCorpo(nome);
    if (PARTES[nome].idGola) return { id: nome, rotulo: 'Gola · ' + GOLAS[PARTES[nome].idGola].nome, guia: 'roupas', etiquetas: ['gola'] };
    const item = ITENS[PARTES[nome].item];
    return { id: nome, rotulo: item.nome + ' · ' + (ehPecaPresa(nome) ? nome.slice(nome.indexOf('.') + 1) : entradaDoCorpo(PARTES[nome].veste).rotulo), guia: item.guia, etiquetas: item.etiquetas || [] };
  });
}

function montarFiltroDoEditor() {
/*
  \ SERVE PARA: Fazer os botões de guia do editor, iguais aos do trilho da interface (mesmos nomes, na mesma ordem).
  \ Só entram as guias que têm algo no editor, mais 'Todas'. Cada botão mostra quantas entradas tem.
*/
  const entradas = entradasDoEditor();
  const guias = [{ id: 'todas', nome: 'Todas' }].concat(CATEGORIAS.filter(c => entradas.some(e => e.guia === c.id)));
  editor.faixaGuias.replaceChildren(...guias.map(guia => {
    const total = guia.id === 'todas' ? entradas.length : entradas.filter(e => e.guia === guia.id).length;
    return criarElemento('button', {
      type: 'button', className: 'aba', role: 'tab', textContent: guia.nome + ' ' + total,
      onclick: () => { editor.filtroGuia = guia.id; atualizarListaDoEditor(); }
    });
  }));
  editor.faixaGuias.querySelectorAll('button').forEach((b, i) => { b.dataset.guia = guias[i].id; });
  atualizarListaDoEditor();
}

function opcoesPorGuia(entradas) {
/*
  \ SERVE PARA: Transformar uma lista de entradas do editor (veja entradasDoEditor) em opções de um <select>,
  \ divididas por guia (Corpo, Cabeça, Rosto...), na mesma ordem do trilho.
  \ COMO FUNCIONA: cada guia que tem alguma entrada vira um <optgroup> (o navegador mostra como um título em negrito
  \ com as partes embaixo). Cada parte vira um <option> com o nome amigável e, entre parênteses, a chave em PARTES.
  \ É usada pelos DOIS seletores de parte do editor: 'Parte' (o que editar) e 'Prende em' (do bloco Criar).
  \ DEVOLVE: a lista de <optgroup>, pronta para replaceChildren.
*/
  const opcao = entrada => criarElemento('option', { value: entrada.id, textContent: entrada.rotulo + (entrada.rotulo === entrada.id ? '' : ' (' + entrada.id + ')') });
  return CATEGORIAS
    .filter(categoria => entradas.some(entrada => entrada.guia === categoria.id))
    .map(categoria => criarElemento('optgroup', { label: categoria.nome }, entradas.filter(entrada => entrada.guia === categoria.id).map(opcao)));
}

function atualizarListaDoEditor() {
/*
  \ SERVE PARA: Refazer o seletor 'Parte' com o que passa no filtro de guia e na busca, dividido por guia (um <optgroup> por guia).
  \ A busca ignora maiúsculas e acentos e exige que todas as palavras digitadas apareçam. Se a parte aberta continua na lista,
  \ ela continua aberta; se saiu, o editor abre a primeira da lista (se a lista ficou vazia, não muda nada).
*/
  const palavras = textoParaBusca(editor.campoBusca.value).split(/\s+/).filter(Boolean);
  const guiaPor = Object.fromEntries(CATEGORIAS.map(c => [c.id, c.nome]));
  const lista = entradasDoEditor().filter(e => {
    if (editor.filtroGuia !== 'todas' && e.guia !== editor.filtroGuia) return false;
    const texto = textoParaBusca([e.id, e.rotulo, guiaPor[e.guia]].concat(e.etiquetas).join(' '));
    return palavras.every(p => texto.includes(p));
  });
  const aberta = editor.seletorParte.value;
  editor.seletorParte.replaceChildren(...opcoesPorGuia(lista));   // dividida por guia (Corpo, Cabeça, Rosto...)
  editor.faixaGuias.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.guia === editor.filtroGuia ? 'true' : 'false'));
  editor.textoContagem.textContent = lista.length + (lista.length === 1 ? ' item' : ' itens');
  if (!lista.length) return;
  const manter = lista.some(e => e.id === aberta);
  editor.seletorParte.value = manter ? aberta : lista[0].id;
  if (!manter && editor.seletorNivel && editor.seletorNivel.options.length) { editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value)); carregarMatriz(); }
}

function criarEditor() {
/*
  \ SERVE PARA: Montar o painel do editor (começa escondido; o botão Desenvolvedor mostra).
  \ ETAPAS:
  \   1. Cria os campos (parte, nível, x, y, largura, altura), a paleta de dígitos e os botões de ferramenta (só ícones).
  \   2. Monta o painel em duas partes:
  \      - a parte FIXA (fica grudada no alto do editor ao rolar): guias, busca, parte, nível, a "mesa de desenho"
  \        (paleta em pé | grade | ferramentas em pé) e os avisos;
  \      - os BLOCOS que abrem e fecham, um por assunto: Criar item novo, Posição e tamanho, Cores A–D, Âncoras, Linhas elásticas,
  \        Seleção e ações, Código (função blocoDoEditor).
  \   3. Liga os eventos: trocar parte/nível, mudar x/y/tamanho, mouse na grade e teclado.
  \   4. Abre no nível em que o personagem já está.
*/
  const painel = $('editor-partes');
  if (!painel) return;
  editor.painel = painel;
  painel.hidden = true;
  painel.tabIndex = 0;   // deixa o painel receber as teclas (0 a 7, Delete, Ctrl+Z)

  Object.assign(editor, {
    matriz: [], selecao: null, digito: 1, letra: LETRA_DO_CORPO, ferramenta: 'pintar', pilhaDesfazer: [], arrasteGrade: null,
    celulas: [], cabecalhosColunas: [], cabecalhosLinhas: [], areaCopiada: null, ancoras: {}, ancoraEscolhida: 1
  });
  /*
    \ matriz          : o desenho em edição (lista de linhas; cada linha é uma lista de pixels em texto: 'Z0' (vazio), 'Z4' (pele) ou 'A4' (letra + tom)).
    \ selecao         : { linha1, coluna1, linha2, coluna2 } ou null.   digito: a cor escolhida na paleta.
    \ ferramenta      : 'pintar', 'selecionar', 'ancora' ou 'elastica'.
    \ digito e letra  : o pincel: o tom (0 a 7) e a letra da área de cor ('' = pele). O pixel pintado é letra + tom (ver pixelEscolhido).
    \ pilhaDesfazer   : fotos da matriz para o Ctrl+Z do editor.        arrasteGrade: o que o mouse está arrastando.
    \ celulas e cabecalhos: os quadradinhos da grade na tela.           areaCopiada: o que foi copiado (Ctrl+C).
    \ ancoras         : as âncoras do nível em edição.                  ancoraEscolhida: o número (1 a 9) da ferramenta Âncora.
  */

  // 1. campos
  const campoNumero = (valor, extras) => criarElemento('input', Object.assign({ type: 'number', value: valor, className: 'campo-curto' }, extras || {}));
  editor.seletorParte = criarElemento('select');
  editor.campoBusca = criarElemento('input', { type: 'search', placeholder: 'Buscar parte ou item…', className: 'editor-busca', ariaLabel: 'Buscar parte ou item' });
  editor.filtroGuia = 'todas';
  editor.faixaGuias = criarElemento('div', { className: 'abas editor-guias', role: 'tablist', ariaLabel: 'Filtrar por guia' });
  editor.textoContagem = criarElemento('span', { className: 'editor-contagem' });
  montarFiltroDoEditor();
  editor.seletorNivel = criarElemento('select');
  editor.campoX = campoNumero(0);
  editor.campoY = campoNumero(0);
  editor.campoLargura = campoNumero(1, { min: 1, max: 64 });
  editor.campoAltura = campoNumero(1, { min: 1, max: 64 });
  editor.caixaColarSemZero = criarElemento('input', { type: 'checkbox', checked: false });
  editor.destacar = true;     // pinta o retângulo azul da parte em edição no quadro (botão com o olho)
  editor.verAncoras = true;   // mostra as âncoras da parte em edição no quadro (botão com o alvo)

  editor.paleta = criarElemento('div', { className: 'editor-paleta' });
  editor.botoesPaleta = [];
  for (let digito = 0; digito <= 7; digito++) {
    const botao = criarElemento('button', { type: 'button', className: 'paleta-botao', textContent: String(digito), title: digito === 0 ? '0 = transparente' : PALETA[digito] });
    if (digito === 0) botao.classList.add('vazio');
    else { botao.style.backgroundColor = PALETA[digito]; botao.style.color = digito <= 3 ? '#ffffff' : '#000000'; }
    botao.onclick = () => { editor.digito = digito; marcarFerramentas(); };
    editor.paleta.append(botao);
    editor.botoesPaleta.push(botao);
  }
  editor.botoesLetra = LETRAS_DO_EDITOR.map(letra => {
    const doCorpo = letra === LETRA_DO_CORPO;
    const botaoLetra = criarElemento('button', { type: 'button', className: 'paleta-botao letra-botao', textContent: letra,
      title: doCorpo ? 'Letra Z: o pixel usa a cor do corpo, a pele (ex.: Z4)' : 'Letra ' + letra + ': o pixel usa a cor da área ' + letra + ' da parte (ex.: ' + letra + '4)' });
    botaoLetra.onclick = () => { editor.letra = letra; marcarFerramentas(); if (editor.selecao) preencherSelecao(pixelEscolhido()); };
    return botaoLetra;
  });
  editor.paleta.append(...editor.botoesLetra);

  editor.opacidades = {};     // e um campo de opacidade (%) para cada letra: o 'alfa' da área
  editor.coresDeOrigem = {};   // um seletor de cor para cada letra: a cor de ORIGEM (o 'padrao' no código) da área naquela parte
  editor.caixaCoresDeOrigem = criarElemento('div', { className: 'editor-origens' });   // o título fica no bloco 'Cores de origem A–D'
  LETRAS_DE_COR.forEach(letra => {
    const seletor = criarElemento('input', { type: 'color', className: 'cor-livre', value: '#808080' });
    seletor.oninput = () => editarCorDeOrigem(letra, seletor.value);
    const opacidade = criarElemento('input', { type: 'number', min: 0, max: 100, step: 5, value: 100, className: 'campo-curto', title: 'Opacidade da letra ' + letra + ' em % (100 = opaca, 0 = invisível)' });
    opacidade.oninput = () => editarCorDeOrigem(letra, editor.coresDeOrigem[letra].value, Math.max(0, Math.min(100, Number(opacidade.value) || 0)) / 100);
    editor.coresDeOrigem[letra] = seletor;
    editor.opacidades[letra] = opacidade;
    editor.caixaCoresDeOrigem.append(criarElemento('label', { className: 'origem-letra', title: 'Cor de origem e opacidade da letra ' + letra + ' nesta parte' }, [document.createTextNode(letra), seletor, opacidade, document.createTextNode('%')]));
  });

  const botao = (texto, acao, dica) => criarElemento('button', { type: 'button', textContent: texto, title: dica || '', onclick: acao });
  const botaoIcone = (icone, dica, acao) => {
    // Um botão só com ícone (coluna da direita da grade). O nome aparece ao passar o mouse (title) e é lido pelo leitor de tela (aria-label).
    const botaoNovo = criarElemento('button', { type: 'button', className: 'editor-icone', title: dica, innerHTML: iconeSvg(ICONES_BOTOES[icone]), onclick: acao });
    botaoNovo.setAttribute('aria-label', dica.replace(/[.:].*/, ''));
    return botaoNovo;
  };
  editor.botoesFerramenta = {
    pintar: botaoIcone('pincel', 'Pintar: clique ou arraste na grade. Atalhos: 0 a 7 escolhem o tom', () => escolherFerramenta('pintar')),
    selecionar: botaoIcone('selecao', 'Selecionar: arraste para marcar um retângulo (as ações ficam em "Seleção e ações")', () => escolherFerramenta('selecionar')),
    ancora: botaoIcone('ancora', 'Âncora: clique numa célula para pôr a âncora escolhida no bloco "Âncoras"', () => escolherFerramenta('ancora')),
    elastica: botaoIcone('elastica', 'Elástica: clique numa linha para marcar ou desmarcar (repete ou some ao mudar o comprimento)', () => escolherFerramenta('elastica'))
  };
  editor.seletorEstilo = criarElemento('select', { title: 'Qual estilo da parte o editor abre (Natural = os desenhos de sempre). Só nas partes com tamanho e estilo.', onchange: escolherEstiloDoEditor });
  // as opções são montadas por atualizarSeletorEstilo, a cada parte aberta
  editor.botoesVisao = {
    destacar: botaoIcone('olho', 'Destacar no quadro: o retângulo azul mostra onde fica a parte em edição', () => alternarVisao('destacar')),
    verAncoras: botaoIcone('alvo', 'Ver âncoras no quadro: os pontos coloridos de encaixe da parte', () => alternarVisao('verAncoras'))
  };

  editor.seletorListaElastica = criarElemento('select', { title: 'Em qual lista a linha entra', onchange: marcarElasticas });
  [['linhas', 'linhas (esticar e encolher)'], ['mais', 'mais (só esticar)'], ['menos', 'menos (só encolher)']]
    .forEach(([valor, texto]) => editor.seletorListaElastica.append(criarElemento('option', { value: valor, textContent: texto })));

  editor.seletorAncora = criarElemento('select', { title: 'Número da âncora (1 a 9)' });
  for (let numero = 1; numero <= 9; numero++) editor.seletorAncora.append(criarElemento('option', { value: String(numero) }));
  editor.seletorAncora.onchange = () => { editor.ancoraEscolhida = Number(editor.seletorAncora.value); atualizarSeletorAncora(true); };
  editor.campoNomeAncora = criarElemento('input', { type: 'text', placeholder: 'nome (opcional)', className: 'campo-nome', maxLength: 20, oninput: nomearAncora });

  editor.grade = criarElemento('div', { className: 'editor-grade' });
  editor.textoAncora = criarElemento('div', { className: 'editor-status' });
  editor.textoSelecao = criarElemento('div', { className: 'editor-status' });
  editor.textoStatus = criarElemento('div', { className: 'editor-status' });
  editor.campoCodigo = criarElemento('textarea', { className: 'editor-codigo', readOnly: true, rows: 6, spellcheck: false });
  editor.campoCodigo.setAttribute('wrap', 'off');

  // O lugar para CRIAR um item novo (roupa ou acessório). Os campos ficam em editor.criar; o botão chama criarItemNovo.
  editor.criar = {
    nome: criarElemento('input', { type: 'text', placeholder: 'ex.: Calça jeans', className: 'editor-campo-largo', maxLength: 40 }),
    guia: criarElemento('select', {}, CATEGORIAS.filter(categoria => categoria.tipo === 'itens').map(categoria => criarElemento('option', { value: categoria.id, textContent: categoria.nome }))),
    etiquetas: criarElemento('input', { type: 'text', placeholder: 'separe por vírgula: jeans, casual', className: 'editor-campo-largo' }),
    veste: criarElemento('select', { multiple: true, size: 6, title: 'Ctrl+clique (ou Cmd+clique) para escolher mais de uma parte' }),
    cobre: criarElemento('input', { type: 'checkbox', checked: true }),
    tipo: criarElemento('select', {}),
    genero: criarElemento('select', {}, Object.keys(GENEROS_DE_ITEM).map(id => criarElemento('option', { value: id, textContent: GENEROS_DE_ITEM[id] }))),
    camada: criarElemento('select', {}, CAMADAS.map(camada => criarElemento('option', { value: camada.id, textContent: camada.nome + ' (' + camada.exemplo + ')', selected: camada.id === 'principal' }))),
    faixaDe: criarElemento('select', {}, [['', 'a parte toda'], ['cima', 'só as linhas de cima'], ['baixo', 'só as linhas de baixo']]
      .map(([valor, texto]) => criarElemento('option', { value: valor, textContent: texto }))),
    faixaLinhas: campoNumero(2, { min: 1, max: 64 }),
    largura: campoNumero(16, { min: 1, max: 64 }),
    altura: campoNumero(16, { min: 1, max: 64 }),
    botao: criarElemento('button', { type: 'button', className: 'editor-botao-criar', textContent: 'Criar item', onclick: criarItemNovo,
      title: 'Cria o item, veste no personagem e abre a primeira peça no editor' }),
    aviso: criarElemento('span', { className: 'editor-dica' })
  };
  atualizarListaVeste();
  editor.criar.guia.onchange = atualizarListaDeTipos;
  atualizarListaDeTipos();
  /* \ tipo     : o tipo de roupa (TIPOS_DE_ITEM, do itens.js) da guia escolhida; o tipo decide em que cartão o item aparece.
     \ guia     : só as guias de itens (tipo 'itens' em CATEGORIAS: Cabelo, Roupas e Acessórios).
     \ veste    : as partes do CORPO que o item veste (uma peça para cada uma). Dá para escolher várias (a calça veste 3).
     \ camada   : de dentro para fora (CAMADAS). Decide quem tira quem e quem fica por cima na mesma parte.
     \ faixaDe e faixaLinhas: a peça cobre a parte toda, ou só as N linhas de cima ou de baixo (vale para todas as peças do item;
     \            no código dá para mudar peça por peça).
     \ cobre    : ligado = cada peça já nasce com a silhueta da parte na cor A (a skin); depois você desenha os detalhes.
     \            Desligado = a peça nasce vazia, com Largura x Altura, para desenhar um formato próprio (chapéu, saia...).
     \ aviso    : a resposta do botão (o que foi criado, ou o que falta preencher). */

  // 2. a montagem do painel: a parte FIXA (sempre à vista) e os BLOCOS que abrem e fecham
  const rotulo = (texto, campo) => criarElemento('label', { className: 'editor-rotulo' }, [document.createTextNode(texto + ' '), campo]);
  const linha = filhos => criarElemento('div', { className: 'editor-linha' }, filhos);
  const campoTamanho = (texto, campo) => criarElemento('label', { className: 'editor-campo' }, [criarElemento('span', { textContent: texto }), campo]);

  const parteFixa = criarElemento('div', { className: 'editor-fixo' }, [
    criarElemento('h3', { textContent: 'Editor de partes' }),
    editor.faixaGuias,
    linha([editor.campoBusca, editor.textoContagem]),
    criarElemento('div', { className: 'editor-linha editor-linha-parte' }, [rotulo('Parte', editor.seletorParte), editor.seletorNivel,
      editor.seletorEstilo,
      botao('+ Novo', () => abrirBlocoDoEditor('criar'), 'Criar uma roupa ou um acessório novo')]),
    // A "mesa de desenho": a paleta em pé à esquerda, a grade no meio e as ferramentas (só ícones) à direita.
    criarElemento('div', { className: 'editor-mesa' }, [
      editor.paleta,
      criarElemento('div', { className: 'editor-caixa' }, [editor.grade]),
      criarElemento('div', { className: 'editor-ferramentas', role: 'toolbar', ariaLabel: 'Ferramentas do editor' }, [
        editor.botoesFerramenta.pintar, editor.botoesFerramenta.selecionar, editor.botoesFerramenta.ancora, editor.botoesFerramenta.elastica,
        criarElemento('hr'),
        botaoIcone('desfazer', 'Desfazer: volta a última mudança no desenho. Atalho: Ctrl+Z', desfazerEditor),
        criarElemento('hr'),
        editor.botoesVisao.destacar, editor.botoesVisao.verAncoras
      ])
    ]),
    editor.textoSelecao,
    editor.textoStatus
  ]);

  const blocos = criarElemento('div', { className: 'editor-blocos' }, [
    blocoDoEditor('criar', 'Criar item novo', [
      criarElemento('div', { className: 'editor-formulario' }, [
        campoTamanho('Nome', editor.criar.nome), campoTamanho('Guia', editor.criar.guia), campoTamanho('Tipo', editor.criar.tipo),
        campoTamanho('Etiquetas (para a busca)', editor.criar.etiquetas), campoTamanho('Veste (Ctrl+clique: várias)', editor.criar.veste),
        campoTamanho('Largura (sem cobrir)', editor.criar.largura), campoTamanho('Altura (sem cobrir)', editor.criar.altura)
      ]),
      criarElemento('div', { className: 'editor-formulario' }, [
        campoTamanho('Camada', editor.criar.camada), campoTamanho('Gênero da roupa', editor.criar.genero),
        criarElemento('div', { className: 'editor-campo' }, [criarElemento('span', { textContent: 'Cobrir' }),
          criarElemento('div', { className: 'editor-linha' }, [editor.criar.faixaDe, editor.criar.faixaLinhas, criarElemento('span', { className: 'editor-dica', textContent: 'linhas' })])])
      ]),
      linha([rotulo('Cobrir a parte com a cor A (skin)', editor.criar.cobre)]),
      linha([editor.criar.botao, editor.criar.aviso])
    ]),
    blocoDoEditor('posicao', 'Posição e tamanho', [
      criarElemento('div', { className: 'editor-campos' }, [
        campoTamanho('x', editor.campoX), campoTamanho('y', editor.campoY),
        campoTamanho('Largura', editor.campoLargura), campoTamanho('Altura', editor.campoAltura)
      ]),
      linha([botao('Cortar vazio', cortarVazio, 'Tira as linhas e colunas vazias (0) das bordas')])
    ]),
    blocoDoEditor('cores', 'Cores de origem A–D', [
      criarElemento('p', { className: 'editor-dica', textContent: 'A cor e a opacidade (%) que cada letra tem nesta parte, quando o usuário ainda não escolheu outra.' }),
      editor.caixaCoresDeOrigem
    ]),
    blocoDoEditor('ancoras', 'Âncoras', [
      linha([rotulo('Âncora', editor.seletorAncora), editor.campoNomeAncora]),
      linha([botao('Remover âncora', removerAncora, 'Tira a âncora escolhida deste nível (o nível passa a usar a do nível 0)')]),
      editor.textoAncora
    ]),
    blocoDoEditor('elasticas', 'Linhas elásticas', [
      linha([rotulo('Lista', editor.seletorListaElastica), botao('Limpar lista', limparElasticas, 'Tira todas as linhas elásticas da lista escolhida')])
    ]),
    blocoDoEditor('acoes', 'Seleção e ações', [
      linha([
        botao('Preencher', () => preencherSelecao(pixelEscolhido()), 'Pinta a seleção com o pixel escolhido (letra + tom)'),
        botao('Apagar', () => preencherSelecao(editor.letra + '0'), 'Põe 0 (transparente) na seleção, com a letra escolhida (ex.: Z0). Atalho: Delete'),
        botao('Excluir linhas', excluirLinhas, 'Remove da matriz as linhas selecionadas'),
        botao('Excluir colunas', excluirColunas, 'Remove da matriz as colunas selecionadas')
      ]),
      linha([
        botao('Copiar seleção', () => copiarSelecao(false), 'Copia as células selecionadas. Atalho: Ctrl+C'),
        botao('Recortar', () => copiarSelecao(true), 'Copia e apaga (vira 0). Atalho: Ctrl+X'),
        botao('Colar', colarSelecao, 'Cola no canto de cima da seleção (ou em 0,0). Atalho: Ctrl+V'),
        rotulo('Colar sem os 0', editor.caixaColarSemZero)
      ]),
      linha([
        botao('+ Linha acima', () => inserir('linha', true)), botao('+ Linha abaixo', () => inserir('linha', false)),
        botao('+ Coluna à esq.', () => inserir('coluna', true)), botao('+ Coluna à dir.', () => inserir('coluna', false))
      ]),
      linha([botao('Restaurar este nível', restaurarNivel, 'Volta este nível ao desenho que está no script (descarta o que foi pintado aqui)')])
    ]),
    blocoDoEditor('codigo', 'Código', [
      linha([botao('Copiar código', copiarCodigo), criarElemento('span', { className: 'editor-dica', textContent: 'É isto que vai para o script.' })]),
      editor.campoCodigo
    ])
  ]);
  painel.append(parteFixa, blocos);

  // 3. eventos
  editor.seletorParte.onchange = carregarMatriz;
  editor.campoBusca.oninput = atualizarListaDoEditor;
  editor.seletorNivel.onchange = carregarMatriz;
  editor.campoX.oninput = () => { renderizarGrade(); aplicarMatriz(true); };
  editor.campoY.oninput = () => { renderizarGrade(); aplicarMatriz(true); };
  editor.campoLargura.onchange = redimensionar;
  editor.campoAltura.onchange = redimensionar;

  editor.grade.addEventListener('mousedown', aoApertarNaGrade);
  editor.grade.addEventListener('mouseover', aoPassarNaGrade);
  editor.grade.addEventListener('contextmenu', evento => {   // botão direito: pega a cor da célula
    const celula = evento.target.closest('[data-tipo="celula"]');
    if (celula) { evento.preventDefault(); const pixel = editor.matriz[+celula.dataset.linha][+celula.dataset.coluna]; editor.digito = Number(pixel.slice(-1)); editor.letra = pixel.length > 1 ? pixel[0] : LETRA_DO_CORPO; marcarFerramentas(); }
  });
  document.addEventListener('mouseup', () => { editor.arrasteGrade = null; });
  painel.addEventListener('keydown', atalhosDoEditor);

  // 4. começa no nível atual da parte
  NIVEIS.forEach(nivel => editor.seletorNivel.append(criarElemento('option', { value: String(nivel) })));
  editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value));
  carregarMatriz();
}

const BLOCO_DA_FERRAMENTA = { ancora: 'ancoras', elastica: 'elasticas' };
/* \ SERVE PARA: As ferramentas que precisam de um bloco aberto: a Âncora usa o número escolhido no bloco 'Âncoras';
   \ a Elástica usa a lista escolhida no bloco 'Linhas elásticas'. Ao escolher a ferramenta, o bloco abre sozinho. */

function blocosAbertosSalvos() {
/* \ SERVE PARA: Quais blocos do editor estavam abertos da última vez (memória do navegador). Sem memória: nenhum. */
  try { return JSON.parse(localStorage.getItem('dw-editor-blocos')) || []; } catch (erro) { return []; }
}

function blocoDoEditor(id, titulo, conteudo) {
/*
  \ SERVE PARA: Um bloco do editor que abre e fecha (Parte e posição, Âncoras, Código...).
  \ COMO FUNCIONA: usa a etiqueta <details> do próprio HTML: o <summary> é o título clicável e o resto aparece
  \ só quando o bloco está aberto. O navegador cuida do abre e fecha; o script só lembra qual bloco ficou
  \ aberto (localStorage), para o editor abrir do mesmo jeito na próxima vez.
  \ ETAPAS:
  \   1. Cria o <details> com o título e o conteúdo; abre se estava aberto da última vez.
  \   2. Ao ABRIR um bloco, fecha os outros (um aberto por vez: o espaço dos blocos é pequeno) e guarda qual ficou aberto.
  \ DEVOLVE: o <details> (o id fica em data-bloco, para a função abrirBlocoDoEditor achar).
*/
  const bloco = criarElemento('details', { className: 'editor-bloco', open: blocosAbertosSalvos()[0] === id },
    [criarElemento('summary', { textContent: titulo })].concat(conteudo));
  bloco.dataset.bloco = id;
  bloco.addEventListener('toggle', () => {
    if (bloco.open) document.querySelectorAll('.editor-bloco[open]').forEach(outro => { if (outro !== bloco) outro.open = false; });
    const abertos = [...document.querySelectorAll('.editor-bloco[open]')].map(b => b.dataset.bloco);
    try { localStorage.setItem('dw-editor-blocos', JSON.stringify(abertos)); } catch (erro) { /* sem memória: tudo bem */ }
  });
  return bloco;
}

function abrirBlocoDoEditor(id) {
/* \ SERVE PARA: Abrir um bloco do editor pelo id e rolar o editor até ele (usado quando uma ferramenta precisa do bloco). */
  const bloco = document.querySelector('.editor-bloco[data-bloco="' + id + '"]');
  if (!bloco) return;
  bloco.open = true;
  bloco.scrollIntoView({ block: 'start', behavior: 'smooth' });   // rola só a área dos blocos (é ela que tem rolagem)
}

function atalhosDoEditor(evento) {
/* \ SERVE PARA: As teclas do editor (só quando o foco está no painel e não num campo de texto). */
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(evento.target.tagName)) return;
  const ctrl = evento.ctrlKey || evento.metaKey, tecla = evento.key.toLowerCase();
  if (ctrl && tecla === 'z') { evento.preventDefault(); desfazerEditor(); }
  else if (ctrl && tecla === 'c') { evento.preventDefault(); copiarSelecao(false); }
  else if (ctrl && tecla === 'x') { evento.preventDefault(); copiarSelecao(true); }
  else if (ctrl && tecla === 'v') { evento.preventDefault(); colarSelecao(); }
  else if (/^[0-7]$/.test(evento.key) && !ctrl) { editor.digito = Number(evento.key); marcarFerramentas(); if (editor.selecao) preencherSelecao(pixelEscolhido()); }
  else if (evento.key === 'Delete' || evento.key === 'Backspace') { evento.preventDefault(); preencherSelecao(editor.letra + '0'); }
}

function escolherFerramenta(nome) {
/* \ SERVE PARA: Trocar a ferramenta do editor ('pintar', 'selecionar', 'ancora' ou 'elastica'). Se ela usa um bloco (veja BLOCO_DA_FERRAMENTA), o bloco abre. */
  editor.ferramenta = nome;
  marcarFerramentas();
  if (BLOCO_DA_FERRAMENTA[nome]) abrirBlocoDoEditor(BLOCO_DA_FERRAMENTA[nome]);
}

function marcarFerramentas() {
/* \ SERVE PARA: Acender o dígito escolhido na paleta, o botão da ferramenta ativa e os botões de "ver" que estão ligados. */
  editor.botoesPaleta.forEach((botao, digito) => botao.classList.toggle('ativo', digito === editor.digito));
  editor.botoesLetra.forEach((botao, i) => botao.classList.toggle('ativo', LETRAS_DO_EDITOR[i] === editor.letra));
  pintarPaletaDoEditor();
  Object.keys(editor.botoesFerramenta).forEach(nome => {
    editor.botoesFerramenta[nome].classList.toggle('ativo', nome === editor.ferramenta);
    editor.botoesFerramenta[nome].setAttribute('aria-pressed', nome === editor.ferramenta ? 'true' : 'false');
  });
  Object.keys(editor.botoesVisao).forEach(nome => {
    editor.botoesVisao[nome].classList.toggle('ativo', editor[nome]);
    editor.botoesVisao[nome].setAttribute('aria-pressed', editor[nome] ? 'true' : 'false');
  });
}

function alternarVisao(nome) {
/*
  \ SERVE PARA: Os dois botões de "ver" da coluna de ferramentas: 'destacar' (retângulo azul da parte no quadro)
  \ e 'verAncoras' (os pontos de encaixe no quadro). Cada clique liga ou desliga, acende o botão e redesenha.
*/
  editor[nome] = !editor[nome];
  marcarFerramentas();
  aplicarMatriz(false);
}


// ---------- A grade ----------

const LETRAS_DE_COR = ['A', 'B', 'C', 'D'];
/* \ SERVE PARA: As letras de área de cor que o editor oferece. Para ter mais, acrescente aqui e um botão na paleta aparece. */

function atualizarCoresDeOrigem() {
/* \ SERVE PARA: Mostrar nos seletores de origem a cor de cada letra da parte aberta (cinza e apagado = a parte ainda não tem aquela letra). */
  const parte = PARTES[editor.seletorParte.value];
  LETRAS_DE_COR.forEach(letra => {
    const area = parte.cores && parte.cores[letra];
    editor.coresDeOrigem[letra].value = area ? area.padrao || parte.cores[area.segue].padrao : '#808080';
    editor.opacidades[letra].value = area && area.alfa !== undefined ? Math.round(area.alfa * 100) : 100;
    editor.coresDeOrigem[letra].parentElement.classList.toggle('sem-area', !area);
  });
}

function editarCorDeOrigem(letra, hex, alfa) {
/*
  \ SERVE PARA: (Desenvolvedor) Mudar a cor de ORIGEM (e a opacidade, 'alfa') de uma letra na parte aberta: o 'padrao' que fica no código e para o qual o botão 'Padrão' volta.
  \ Letra que a parte ainda não tinha vira uma área nova ('Cor B', com essa cor como única amostra); depois você ajusta o rótulo e as opções no código.
  \ A escolha que o usuário já tinha feito para essa letra é apagada, senão a mudança não apareceria. O código novo aparece no campo de código.
*/
  const nome = editor.seletorParte.value, parte = PARTES[nome];
  const nova = !(parte.cores && parte.cores[letra]);
  parte.cores = parte.cores || {};
  if (nova) parte.cores[letra] = { rotulo: 'Cor ' + letra, padrao: hex, opcoes: [hex] };
  else { parte.cores[letra].padrao = hex; delete parte.cores[letra].segue; }   // com cor de origem própria, a área deixa de seguir outra (a gola)
  if (alfa !== undefined) { if (alfa >= 1) delete parte.cores[letra].alfa; else parte.cores[letra].alfa = alfa; }   // 100% = opaca = sem o campo
  esquecerCor(donoDaCor(nome), letra);
  if (alfa !== undefined && opacidadesEscolhidas[donoDaCor(nome)]) delete opacidadesEscolhidas[donoDaCor(nome)][letra];   // senão a opacidade nova não apareceria
  editor.coresDeOrigem[letra].parentElement.classList.remove('sem-area');
  marcarFerramentas();
  renderizarGrade();
  aplicarMatriz(false);
  if (nova) renderizarPainel(); else { atualizarTela(); }
  desenharTudo();
}

const LETRAS_DO_EDITOR = [LETRA_DO_CORPO, 'A', 'B', 'C', 'D'];
/* \ SERVE PARA: Os botões de letra da paleta do editor, em ordem: Z (a pele) e as áreas de cor A a D. */

function pixelEscolhido() {
/* \ SERVE PARA: O pixel que o pincel pinta: letra + tom ('Z4' na pele, 'A4' na área A; o 0, que apaga, também leva letra: 'Z0'). */
  return editor.letra + editor.digito;
}

function pintarPaletaDoEditor() {
/* \ SERVE PARA: Mostrar nos botões de tom as cores da letra escolhida (Z: a pele; A a D: a cor da área) para a parte aberta. */
  if (!editor.botoesPaleta || !editor.seletorParte.value) return;
  const paleta = paletaDaParte(editor.seletorParte.value, editor.letra);
  editor.botoesPaleta.forEach((botao, digito) => { if (digito > 0) { botao.style.backgroundColor = paleta[digito]; botao.title = editor.letra + digito + ' = ' + paleta[digito]; } });
}

function pintarCelula(celula, pixel) {
/*
  \ SERVE PARA: Dar a uma célula da grade a cor e o texto do pixel ('Z0', 'Z4' ou 'A4'; texto claro em cores escuras e vice-versa).
  \ Numa peça com 'cobre', a célula vazia (0) mostra, escurecida, a SILHUETA que vai por baixo (veja pixelDaSilhueta):
  \ assim dá para desenhar os detalhes vendo onde a roupa está. O 0 continua sendo 0 (a silhueta não entra no código).
*/
  const digito = Number(pixel.slice(-1));
  const silhueta = digito === 0 ? pixelDaSilhueta(Number(celula.dataset.linha), Number(celula.dataset.coluna)) : null;
  celula.textContent = pixel;
  celula.classList.toggle('vazio', digito === 0 && !silhueta);
  celula.classList.toggle('silhueta', !!silhueta);
  celula.style.backgroundColor = silhueta ? corDoPixel(editor.seletorParte.value, silhueta) : digito === 0 ? '' : corDoPixel(editor.seletorParte.value, pixel);
  celula.style.color = digito === 0 ? '#777777' : (digito <= 3 ? '#ffffff' : '#000000');
}

function pixelDaSilhueta(linha, coluna) {
/*
  \ SERVE PARA: O pixel da silhueta que fica por baixo de uma célula da grade, quando a peça aberta tem 'cobre'. Ex.: 'A4'.
  \ COMO FUNCIONA: acha o desenho da parte do corpo (no nível do editor), sem as marcas da pele (corpoSemMarcas), e lê o pixel que cai no mesmo ponto do plano 64x64.
  \ DEVOLVE: o pixel com a letra da área, ou null (a parte não é uma peça com 'cobre', ou ali o corpo está vazio).
*/
  const parte = PARTES[editor.seletorParte.value];
  if (!parte || !parte.cobre) return null;
  const corpo = corpoSemMarcas(figurinhaDoNivel(PARTES[parte.veste], Number(editor.seletorNivel.value)));   // igual à roupa no quadro (0-07-000)
  if (!linhasCobertas(editor.seletorParte.value).includes(posicaoY() + linha - corpo.y)) return null;   // fora da faixa coberta
  if (naGola(editor.seletorParte.value, posicaoX() + coluna, posicaoY() + linha)) return null;                                   // na abertura da gola
  const linhaDoCorpo = corpo.linhas[posicaoY() + linha - corpo.y];
  const pixel = linhaDoCorpo !== undefined ? celulasDaLinha(linhaDoCorpo)[posicaoX() + coluna - corpo.x] : undefined;
  return (pixel && !pixelVazio(pixel)) ? parte.cobre + pixel.slice(-1) : null;
}

function renderizarGrade() {
/*
  \ SERVE PARA: Desenhar a grade inteira a partir da matriz (use quando o tamanho ou a posição mudam).
  \ ETAPAS:
  \   1. Escolhe o tamanho da célula (cabe em ~380px, entre 14 e 26px) e monta as colunas da grade CSS.
  \   2. Cria o canto (▦), os números das colunas (x) e, para cada linha, o número dela (y) e as células.
  \      Cada pedaço guarda em data-tipo o que é ('tudo', 'coluna', 'linha', 'celula') e a sua posição.
  \   3. Atualiza os campos de tamanho e marca âncoras, linhas elásticas e seleção.
*/
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  const x0 = posicaoX(), y0 = posicaoY();
  const tamanho = Math.max(14, Math.min(26, Math.floor(380 / largura)));
  editor.grade.style.setProperty('--cel', tamanho + 'px');
  editor.grade.style.gridTemplateColumns = '30px repeat(' + largura + ', var(--cel))';
  editor.grade.textContent = '';
  editor.celulas = []; editor.cabecalhosColunas = []; editor.cabecalhosLinhas = [];

  const pedaco = (classe, texto, titulo, dados) => {
    const div = criarElemento('div', { className: classe, textContent: texto, title: titulo || '' });
    Object.assign(div.dataset, dados);
    editor.grade.append(div);
    return div;
  };
  pedaco('g-cab g-canto', '▦', 'Selecionar tudo', { tipo: 'tudo' });
  for (let coluna = 0; coluna < largura; coluna++) {
    editor.cabecalhosColunas.push(pedaco('g-cab g-col', String(x0 + coluna), 'Coluna x = ' + (x0 + coluna), { tipo: 'coluna', coluna: coluna }));
  }
  for (let linha = 0; linha < altura; linha++) {
    editor.cabecalhosLinhas.push(pedaco('g-cab g-lin', String(y0 + linha), 'Linha y = ' + (y0 + linha), { tipo: 'linha', linha: linha }));
    const celulasDaLinha = [];
    for (let coluna = 0; coluna < largura; coluna++) {
      const celula = pedaco('g-cel', '', '', { tipo: 'celula', linha: linha, coluna: coluna });
      pintarCelula(celula, editor.matriz[linha][coluna]);
      celulasDaLinha.push(celula);
    }
    editor.celulas.push(celulasDaLinha);
  }
  editor.campoLargura.value = largura;
  editor.campoAltura.value = altura;
  marcarAncoras();
  marcarElasticas();
  marcarSelecao();
}

function limitesDaSelecao() {
/* \ SERVE PARA: A seleção com os cantos em ordem (linha1 <= linha2, coluna1 <= coluna2), ou null se não há seleção. */
  const s = editor.selecao;
  if (!s) return null;
  return { linha1: Math.min(s.linha1, s.linha2), linha2: Math.max(s.linha1, s.linha2), coluna1: Math.min(s.coluna1, s.coluna2), coluna2: Math.max(s.coluna1, s.coluna2) };
}

function marcarSelecao() {
/* \ SERVE PARA: Pintar de amarelo as células e os números dentro da seleção e escrever o resumo dela. */
  const s = limitesDaSelecao();
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  for (let linha = 0; linha < altura; linha++) {
    const linhaDentro = !!s && linha >= s.linha1 && linha <= s.linha2;
    editor.cabecalhosLinhas[linha].classList.toggle('sel', linhaDentro && s.coluna1 === 0 && s.coluna2 === largura - 1);
    for (let coluna = 0; coluna < largura; coluna++) editor.celulas[linha][coluna].classList.toggle('sel', linhaDentro && coluna >= s.coluna1 && coluna <= s.coluna2);
  }
  for (let coluna = 0; coluna < largura; coluna++) {
    editor.cabecalhosColunas[coluna].classList.toggle('sel', !!s && coluna >= s.coluna1 && coluna <= s.coluna2 && s.linha1 === 0 && s.linha2 === altura - 1);
  }
  const x0 = posicaoX(), y0 = posicaoY();
  editor.textoSelecao.textContent = s
    ? 'Seleção: x ' + (x0 + s.coluna1) + ' a ' + (x0 + s.coluna2) + ', y ' + (y0 + s.linha1) + ' a ' + (y0 + s.linha2)
      + ' (' + (s.coluna2 - s.coluna1 + 1) + ' col. x ' + (s.linha2 - s.linha1 + 1) + ' lin.)'
    : 'Sem seleção. Clique no número de uma coluna ou linha para selecionar.';
}

function aoApertarNaGrade(evento) {
/*
  \ SERVE PARA: O clique do mouse na grade. O que acontece depende do que foi clicado e da ferramenta:
  \   célula ou linha + Elástica : marca/desmarca a linha.     célula + Âncora   : põe a âncora ali.
  \   célula + Pintar            : pinta e começa a pintar arrastando.
  \   célula + Selecionar        : começa um retângulo.        número de coluna/linha: seleciona a coluna/linha (Shift estende).
  \   canto (▦)                  : seleciona tudo.
*/
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  evento.preventDefault();
  editor.painel.focus();
  const altura = editor.matriz.length, largura = editor.matriz[0].length, tipo = alvo.dataset.tipo;
  const linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);

  if ((tipo === 'celula' || tipo === 'linha') && editor.ferramenta === 'elastica') {
    alternarElastica(linha);
  } else if (tipo === 'celula' && editor.ferramenta === 'ancora') {
    definirAncora(linha, coluna);
  } else if (tipo === 'celula' && editor.ferramenta === 'pintar') {
    salvarDesfazerEditor();
    editor.selecao = null; marcarSelecao();
    editor.arrasteGrade = 'pintar';
    pintarEm(linha, coluna);
  } else if (tipo === 'celula') {
    editor.arrasteGrade = 'celula';
    editor.selecao = { linha1: linha, coluna1: coluna, linha2: linha, coluna2: coluna };
    marcarSelecao();
  } else if (tipo === 'coluna') {
    editor.arrasteGrade = 'coluna';
    if (evento.shiftKey && editor.selecao) editor.selecao.coluna2 = coluna;
    else editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: coluna, coluna2: coluna };
    marcarSelecao();
  } else if (tipo === 'linha') {
    editor.arrasteGrade = 'linha';
    if (evento.shiftKey && editor.selecao) editor.selecao.linha2 = linha;
    else editor.selecao = { linha1: linha, linha2: linha, coluna1: 0, coluna2: largura - 1 };
    marcarSelecao();
  } else if (tipo === 'tudo') {
    editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: 0, coluna2: largura - 1 };
    marcarSelecao();
  }
}

function aoPassarNaGrade(evento) {
/* \ SERVE PARA: O mouse passando com o botão apertado: continua pintando ou estende a seleção. */
  if (!editor.arrasteGrade) return;
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  const tipo = alvo.dataset.tipo, linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);
  if (editor.arrasteGrade === 'pintar' && tipo === 'celula') pintarEm(linha, coluna);
  else if (editor.arrasteGrade === 'celula' && tipo === 'celula') { editor.selecao.linha2 = linha; editor.selecao.coluna2 = coluna; marcarSelecao(); }
  else if (editor.arrasteGrade === 'coluna' && tipo === 'coluna') { editor.selecao.coluna2 = coluna; marcarSelecao(); }
  else if (editor.arrasteGrade === 'linha' && tipo === 'linha') { editor.selecao.linha2 = linha; marcarSelecao(); }
}

function pintarEm(linha, coluna) {
/* \ SERVE PARA: Pintar um pixel com o dígito escolhido e atualizar só a célula (mais rápido que refazer a grade). */
  const pixel = pixelEscolhido();
  if (editor.matriz[linha][coluna] === pixel) return;
  editor.matriz[linha][coluna] = pixel;
  pintarCelula(editor.celulas[linha][coluna], pixel);
  aplicarMatriz(true);
}


// ---------- Linhas elásticas ----------

function alternarElastica(linha) {
/*
  \ SERVE PARA: Ferramenta 'Elástica': põe ou tira a linha clicada da lista escolhida (linhas, mais ou menos).
  \ COMO FUNCIONA: o número guardado é o y do plano (y da matriz + linha). Lista vazia é apagada; 'elasticas' vazio também.
*/
  if (avisarPecaSemElastica()) return;
  const parte = PARTES[editor.seletorParte.value], lista = editor.seletorListaElastica.value;
  const y = posicaoY() + linha;
  if (!parte.elasticas) parte.elasticas = {};
  const linhas = parte.elasticas[lista] || (parte.elasticas[lista] = []);
  if (linhas.includes(y)) parte.elasticas[lista] = linhas.filter(outra => outra !== y);
  else linhas.push(y);
  if (!parte.elasticas[lista].length) delete parte.elasticas[lista];
  if (!Object.keys(parte.elasticas).length) delete parte.elasticas;
  marcarElasticas();
  aplicarMatriz(false);
}

function limparElasticas() {
/* \ SERVE PARA: Esvaziar a lista de linhas elásticas escolhida da parte em edição. */
  if (avisarPecaSemElastica()) return;
  const parte = PARTES[editor.seletorParte.value];
  if (parte.elasticas) {
    delete parte.elasticas[editor.seletorListaElastica.value];
    if (!Object.keys(parte.elasticas).length) delete parte.elasticas;
  }
  marcarElasticas();
  aplicarMatriz(false);
}

function avisarPecaSemElastica() {
/*
  \ SERVE PARA: Impedir que uma peça de item ganhe linhas elásticas próprias: ela estica com as da parte que veste.
  \ DEVOLVE: true (e escreve o aviso) se a parte aberta é uma peça; false se é uma parte do corpo.
*/
  const nome = editor.seletorParte.value;
  if (!ehPeca(nome)) return false;
  editor.textoStatus.textContent = 'Peças não têm linhas elásticas próprias: esticam com as da parte que vestem ("' + PARTES[nome].veste + '"). Mude lá.';
  return true;
}

function marcarElasticas() {
/*
  \ SERVE PARA: Pintar de azul o número das linhas elásticas da lista escolhida, com a posição delas na lista (↕1,2...).
  \ Numa peça de item mostra as da parte que ela veste (são essas que esticam a peça).
*/
  const parte = PARTES[parteGuia(editor.seletorParte.value)];
  const lista = (parte.elasticas && parte.elasticas[editor.seletorListaElastica.value]) || [];
  const y0 = posicaoY();
  editor.cabecalhosLinhas.forEach((cabecalho, linha) => {
    const posicoes = [];
    lista.forEach((y, i) => { if (y === y0 + linha) posicoes.push(i + 1); });
    cabecalho.classList.toggle('elastica', posicoes.length > 0);
    cabecalho.textContent = String(y0 + linha) + (posicoes.length ? '↕' + posicoes.join(',') : '');
  });
}


// ---------- Âncoras ----------

function ancoraHerdada(numero) {
/* \ SERVE PARA: A âncora do nível 0 da parte em edição (a que os outros níveis usam quando não têm a sua), ou null. */
  const desenho0 = figurinhaDoNivel(PARTES[editor.seletorParte.value], 0);
  return (desenho0.ancoras && desenho0.ancoras[numero]) || null;
}

function marcarAncoras() {
/* \ SERVE PARA: Mostrar as âncoras na grade: número colorido na célula; contorno tracejado = herdada do nível 0. */
  const x0 = posicaoX(), y0 = posicaoY();
  const nivelZero = Number(editor.seletorNivel.value) === 0;
  editor.celulas.forEach(linha => linha.forEach(celula => {
    celula.removeAttribute('data-a');
    celula.classList.remove('ancora', 'herdada');
    celula.style.removeProperty('--ac');
  }));
  for (let numero = 1; numero <= 9; numero++) {
    let ancora = editor.ancoras[numero], herdada = false;
    if (!ancora && !nivelZero) { ancora = ancoraHerdada(numero); herdada = true; }
    if (!ancora) continue;
    const linha = ancora[1] - y0, coluna = ancora[0] - x0;
    if (linha < 0 || coluna < 0 || linha >= editor.matriz.length || coluna >= editor.matriz[0].length) continue;   // fora da grade
    const celula = editor.celulas[linha][coluna];
    celula.dataset.a = (celula.dataset.a ? celula.dataset.a + ',' : '') + numero;
    celula.classList.add(herdada ? 'herdada' : 'ancora');
    celula.style.setProperty('--ac', CORES_ANCORA[numero - 1]);
  }
}

function atualizarSeletorAncora(atualizarNome) {
/* \ SERVE PARA: Escrever no seletor o estado de cada âncora (própria ✓, herdada, vazia), o nome e a linha de informação. */
  const nomes = PARTES[editor.seletorParte.value].pontos || {};
  const nivelZero = Number(editor.seletorNivel.value) === 0;
  for (let numero = 1; numero <= 9; numero++) {
    const opcao = editor.seletorAncora.options[numero - 1];
    const propria = !!editor.ancoras[numero], herdada = !propria && !nivelZero && !!ancoraHerdada(numero);
    opcao.textContent = numero + (nomes[numero] ? ' · ' + nomes[numero] : '') + (propria ? ' ✓' : herdada ? ' (herdada)' : ' (vazia)');
    opcao.style.backgroundColor = CORES_ANCORA[numero - 1];
    opcao.style.color = '#000000';
  }
  const numero = editor.ancoraEscolhida;
  editor.seletorAncora.value = String(numero);
  if (atualizarNome) editor.campoNomeAncora.value = nomes[numero] || '';
  const ancora = editor.ancoras[numero] || (!nivelZero ? ancoraHerdada(numero) : null);
  editor.textoAncora.textContent = ancora
    ? 'Âncora ' + numero + (nomes[numero] ? ' "' + nomes[numero] + '"' : '') + ' em x ' + ancora[0] + ', y ' + ancora[1] + (editor.ancoras[numero] ? ' (deste nível).' : ' (herdada do nível 0).')
    : 'Âncora ' + numero + ' ainda não existe: escolha a ferramenta Âncora e clique numa célula.';
}

function definirAncora(linha, coluna) {
/* \ SERVE PARA: Pôr a âncora escolhida na célula clicada, neste nível (guardada em coordenadas do plano). */
  salvarDesfazerEditor();
  editor.ancoras[editor.ancoraEscolhida] = [posicaoX() + coluna, posicaoY() + linha];
  marcarAncoras();
  atualizarSeletorAncora(false);
  aplicarMatriz(true);
}

function removerAncora() {
/* \ SERVE PARA: Tirar a âncora escolhida DESTE nível (no nível 0 ela some de vez; nos outros, volta a valer a do 0). */
  if (!editor.ancoras[editor.ancoraEscolhida]) { editor.textoStatus.textContent = 'A âncora ' + editor.ancoraEscolhida + ' não tem posição própria neste nível.'; return; }
  salvarDesfazerEditor();
  delete editor.ancoras[editor.ancoraEscolhida];
  marcarAncoras();
  atualizarSeletorAncora(false);
  aplicarMatriz(true);
}

function nomearAncora() {
/* \ SERVE PARA: Guardar o nome (opcional) da âncora escolhida. O nome vale para a parte toda, em todos os níveis. */
  const parte = PARTES[editor.seletorParte.value];
  parte.pontos = parte.pontos || {};
  const nome = editor.campoNomeAncora.value.trim();
  if (nome) parte.pontos[editor.ancoraEscolhida] = nome; else delete parte.pontos[editor.ancoraEscolhida];
  atualizarSeletorAncora(false);
  aplicarMatriz(false);
}


// ---------- Desfazer do editor e operações na matriz ----------

function fotoDoEditor() {
/* \ SERVE PARA: Uma foto da matriz, da posição e das âncoras (em texto), para o desfazer do editor. */
  return JSON.stringify({ x: posicaoX(), y: posicaoY(), matriz: editor.matriz, ancoras: editor.ancoras });
}

function salvarDesfazerEditor() {
/* \ SERVE PARA: Guardar a foto de agora na pilha do Ctrl+Z do editor (no máximo 100). */
  editor.pilhaDesfazer.push(fotoDoEditor());
  if (editor.pilhaDesfazer.length > 100) editor.pilhaDesfazer.shift();
}

function desfazerEditor() {
/* \ SERVE PARA: Voltar a matriz para a última foto guardada (o Ctrl+Z do editor é separado do Ctrl+Z do personagem). */
  const anterior = editor.pilhaDesfazer.pop();
  if (!anterior) { editor.textoStatus.textContent = 'Nada para desfazer.'; return; }
  const foto = JSON.parse(anterior);
  editor.campoX.value = foto.x;
  editor.campoY.value = foto.y;
  editor.matriz = foto.matriz;
  editor.ancoras = foto.ancoras || {};
  editor.selecao = null;
  atualizarSeletorAncora(false);
  renderizarGrade();
  aplicarMatriz(true);
}

function operar(mudanca) {
/* \ SERVE PARA: Rodar uma mudança na estrutura da matriz: guarda o desfazer, muda, refaz a grade, grava e redesenha. */
  salvarDesfazerEditor();
  mudanca();
  renderizarGrade();
  aplicarMatriz(true);
}

function exigirSelecao(aviso) {
/* \ SERVE PARA: Devolver a seleção, ou escrever o aviso e devolver null quando não há nada selecionado. */
  const s = limitesDaSelecao();
  if (!s) editor.textoStatus.textContent = aviso;
  return s;
}

function preencherSelecao(digito) {
/* \ SERVE PARA: Pintar toda a seleção com o dígito (0 apaga). */
  const s = exigirSelecao('Selecione algo primeiro (clique no número de uma coluna ou linha).');
  if (!s) return;
  operar(() => {
    for (let linha = s.linha1; linha <= s.linha2; linha++) for (let coluna = s.coluna1; coluna <= s.coluna2; coluna++) editor.matriz[linha][coluna] = digito;
  });
}

function copiarSelecao(recortar) {
/* \ SERVE PARA: Copiar as células selecionadas (vale entre partes e níveis). Recortar = copiar e depois apagar (vira 0). */
  const s = exigirSelecao('Selecione algo para copiar (clique no número de uma coluna ou linha, ou arraste com "Selecionar").');
  if (!s) return;
  editor.areaCopiada = editor.matriz.slice(s.linha1, s.linha2 + 1).map(linha => linha.slice(s.coluna1, s.coluna2 + 1));
  const tamanho = editor.areaCopiada[0].length + ' col. x ' + editor.areaCopiada.length + ' lin.';
  if (recortar) preencherSelecao(PIXEL_VAZIO);
  editor.textoStatus.textContent = (recortar ? 'Recortado: ' : 'Copiado: ') + tamanho + '. Selecione o destino e use Colar (Ctrl+V).';
}

function colarSelecao() {
/*
  \ SERVE PARA: Colar a área copiada com o canto de cima à esquerda na seleção (ou em 0,0 sem seleção).
  \ Se não couber, a matriz cresce para a direita e para baixo (até 64). Com 'Colar sem os 0', o 0 não apaga nada.
*/
  const copia = editor.areaCopiada;
  if (!copia) { editor.textoStatus.textContent = 'Nada copiado ainda: selecione e use Copiar seleção.'; return; }
  const s = limitesDaSelecao();
  const linha0 = s ? s.linha1 : 0, coluna0 = s ? s.coluna1 : 0;
  const pularZeros = editor.caixaColarSemZero.checked;
  operar(() => {
    const novaAltura = Math.min(64, Math.max(editor.matriz.length, linha0 + copia.length));
    const novaLargura = Math.min(64, Math.max(editor.matriz[0].length, coluna0 + copia[0].length));
    while (editor.matriz.length < novaAltura) editor.matriz.push(new Array(editor.matriz[0].length).fill(PIXEL_VAZIO));
    editor.matriz.forEach(linha => { while (linha.length < novaLargura) linha.push(PIXEL_VAZIO); });
    copia.forEach((linhaCopiada, i) => linhaCopiada.forEach((digito, j) => {
      const linha = linha0 + i, coluna = coluna0 + j;
      if (linha < novaAltura && coluna < novaLargura && !(pularZeros && pixelVazio(digito))) editor.matriz[linha][coluna] = digito;
    }));
    editor.selecao = { linha1: linha0, coluna1: coluna0, linha2: Math.min(novaAltura - 1, linha0 + copia.length - 1), coluna2: Math.min(novaLargura - 1, coluna0 + copia[0].length - 1) };
  });
  editor.textoStatus.textContent = 'Colado em x ' + (posicaoX() + coluna0) + ', y ' + (posicaoY() + linha0) + '.';
}

function excluirLinhas() {
/* \ SERVE PARA: Remover as linhas selecionadas. Se saírem as de cima, y desce junto: o resto do desenho NÃO se mexe. */
  const s = exigirSelecao('Selecione as linhas (clique no número delas).');
  if (!s) return;
  const quantas = s.linha2 - s.linha1 + 1;
  if (quantas >= editor.matriz.length) { editor.textoStatus.textContent = 'Não dá para excluir todas as linhas.'; return; }
  operar(() => {
    editor.matriz.splice(s.linha1, quantas);
    if (s.linha1 === 0) editor.campoY.value = posicaoY() + quantas;
    editor.selecao = null;
  });
}

function excluirColunas() {
/* \ SERVE PARA: Remover as colunas selecionadas. Se saírem as da esquerda, x anda junto: o resto do desenho NÃO se mexe. */
  const s = exigirSelecao('Selecione as colunas (clique no número delas).');
  if (!s) return;
  const quantas = s.coluna2 - s.coluna1 + 1;
  if (quantas >= editor.matriz[0].length) { editor.textoStatus.textContent = 'Não dá para excluir todas as colunas.'; return; }
  operar(() => {
    editor.matriz.forEach(linha => linha.splice(s.coluna1, quantas));
    if (s.coluna1 === 0) editor.campoX.value = posicaoX() + quantas;
    editor.selecao = null;
  });
}

function inserir(tipo, antes) {
/*
  \ SERVE PARA: Inserir linhas ou colunas vazias (0) antes ou depois da seleção (sem seleção: 1, no começo ou no fim).
  \ Inserir no começo recua x ou y: o desenho que já existia fica no mesmo lugar do plano.
*/
  const s = limitesDaSelecao();
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  operar(() => {
    if (tipo === 'linha') {
      const quantas = s ? s.linha2 - s.linha1 + 1 : 1;
      const posicao = antes ? (s ? s.linha1 : 0) : (s ? s.linha2 + 1 : altura);
      for (let i = 0; i < quantas; i++) editor.matriz.splice(posicao, 0, new Array(largura).fill(PIXEL_VAZIO));
      if (posicao === 0) editor.campoY.value = posicaoY() - quantas;
      editor.selecao = { linha1: posicao, linha2: posicao + quantas - 1, coluna1: 0, coluna2: largura - 1 };
    } else {
      const quantas = s ? s.coluna2 - s.coluna1 + 1 : 1;
      const posicao = antes ? (s ? s.coluna1 : 0) : (s ? s.coluna2 + 1 : largura);
      editor.matriz.forEach(linha => linha.splice(posicao, 0, ...new Array(quantas).fill(PIXEL_VAZIO)));
      if (posicao === 0) editor.campoX.value = posicaoX() - quantas;
      editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: posicao, coluna2: posicao + quantas - 1 };
    }
  });
}

function redimensionar() {
/* \ SERVE PARA: Mudar a Largura/Altura da matriz: acrescenta zeros ou corta à direita e embaixo (de 1 a 64). */
  const novaLargura = Math.max(1, Math.min(64, Math.round(Number(editor.campoLargura.value) || 1)));
  const novaAltura = Math.max(1, Math.min(64, Math.round(Number(editor.campoAltura.value) || 1)));
  operar(() => {
    editor.matriz.length = Math.min(editor.matriz.length, novaAltura);
    while (editor.matriz.length < novaAltura) editor.matriz.push([]);
    editor.matriz.forEach(linha => { linha.length = Math.min(linha.length, novaLargura); while (linha.length < novaLargura) linha.push(PIXEL_VAZIO); });
    editor.selecao = null;
  });
}

function cortarVazio() {
/* \ SERVE PARA: Tirar as linhas e colunas só de zeros das bordas (x e y se ajustam: o desenho não se mexe). */
  let linha1 = Infinity, linha2 = -1, coluna1 = Infinity, coluna2 = -1;
  editor.matriz.forEach((linha, l) => linha.forEach((digito, c) => {
    if (!pixelVazio(digito)) { linha1 = Math.min(linha1, l); linha2 = Math.max(linha2, l); coluna1 = Math.min(coluna1, c); coluna2 = Math.max(coluna2, c); }
  }));
  if (linha2 < 0) { editor.textoStatus.textContent = 'A matriz só tem zeros: nada para cortar.'; return; }
  operar(() => {
    editor.matriz = editor.matriz.slice(linha1, linha2 + 1).map(linha => linha.slice(coluna1, coluna2 + 1));
    editor.campoX.value = posicaoX() + coluna1;
    editor.campoY.value = posicaoY() + linha1;
    editor.selecao = null;
  });
}


// ---------- Parte, nível, código e ligação com o personagem ----------

function atualizarOpcoesNivel() {
/*
  \ SERVE PARA: Montar o seletor de nível do editor para a parte escolhida.
  \   - parte de NÍVEL (tamanho): os níveis permitidos, de 'min' a 'max' (padrão -2 a +2), escritos 'Nível -2' ... 'Nível +2';
  \   - parte de SEQUÊNCIA (grupo com 'sequencia', ex.: olhos): os modelos desenhados, 'Modelo 1', 'Modelo 2'... (com o nível
  \     de dentro entre parênteses, que é a chave em partes.js), e no fim 'Modelo novo': o próximo nível livre, para desenhar outro modelo.
  \   - peça PRESA POR ÂNCORA (camada de chapéu): só 'Desenho único', o nível 0, que serve em todos os tamanhos
  \     (menos as que têm 'cresceCom', como a gola alta: essas têm um desenho por nível).
  \ ETAPAS: 1. monta a lista [nível, texto]; 2. refaz as opções, mantendo o nível que estava escolhido (ou o 0).
*/
  const nome = editor.seletorParte.value;
  const parte = PARTES[nome];
  const grupo = grupoDaParte(nome);
  let opcoes;
  if (grupo && grupo.sequencia) {
    const modelos = niveisDoGrupo(grupo.partes);
    const proximo = modelos[modelos.length - 1] + 1;
    opcoes = modelos.map((nivel, i) => [nivel, 'Modelo ' + (i + 1) + ' (nível ' + comSinal(nivel) + ')'])
      .concat([[proximo, 'Modelo novo (nível ' + comSinal(proximo) + ')']]);
  } else if (!parteDoTamanho(nome)) {
    opcoes = [[0, 'Desenho único']];
  } else {
    const menor = parte.min !== undefined ? parte.min : -2, maior = parte.max !== undefined ? parte.max : 2;
    opcoes = [];
    for (let nivel = menor; nivel <= maior; nivel++) opcoes.push([nivel, 'Nível ' + comSinal(nivel)]);
  }
  const atual = Number(editor.seletorNivel.value);
  const escolhido = opcoes.some(([nivel]) => nivel === atual) ? atual : 0;
  editor.seletorNivel.textContent = '';
  opcoes.forEach(([nivel, texto]) => editor.seletorNivel.append(criarElemento('option', { value: String(nivel), textContent: texto, selected: nivel === escolhido })));
}

function carregarMatriz() {
/*
  \ SERVE PARA: Mostrar no editor a parte e o nível escolhidos e levar o personagem para esse nível.
  \ ETAPAS:
  \   1. Ajusta as opções de nível e lê o desenho (nível sem desenho mostra o do 0, para servir de ponto de partida).
  \   2. Copia o desenho para a matriz (texto -> pixels) e as âncoras (só se o nível existe de verdade, próprio ou emprestado do masculino).
  \   3. Zera a seleção e o desfazer, refaz a grade e põe o personagem nesse nível (sem entrar no histórico).
  \      Numa peça de item, quem muda de nível é a parte que ela veste, e o item é vestido (para aparecer no quadro).
  \      Uma parte que estava SEM (opção 'Sem' do painel) volta a aparecer.
*/
  atualizarSeletorEstilo();
  atualizarOpcoesNivel();
  const nome = editor.seletorParte.value, nivel = Number(editor.seletorNivel.value);
  const desenho = figurinhaDoNivel(PARTES[nome], nivel);
  editor.campoX.value = desenho.x;
  editor.campoY.value = desenho.y;
  editor.matriz = desenho.linhas.map(linha => celulasDaLinha(linha).slice());
  const nivelExiste = estiloEmEdicao(nome) ? !!desenhoDoEstilo(PARTES[nome], nivel)
    : temDesenhoProprio(PARTES[nome], String(nivel)) || (sexoAtual !== SEXOS[0].id && PARTES[nome].niveis[nivelDeEmprestimo(PARTES[nome], nivel)] !== undefined);
  editor.ancoras = (nivelExiste && desenho.ancoras) ? JSON.parse(JSON.stringify(desenho.ancoras)) : {};
  editor.sexoCarregado = sexoAtual;
  atualizarSeletorAncora(true);
  editor.selecao = null;
  editor.pilhaDesfazer = [];
  marcarFerramentas();
  atualizarCoresDeOrigem();
  renderizarGrade();

  if (ehPeca(nome) && !itensVestidos.has(PARTES[nome].item)) aplicarItem(PARTES[nome].item, true);
  if (PARTES[nome].idGola) golasDosItens[PARTES[nome].item] = PARTES[nome].idGola;   // a roupa passa a usar a gola que está aberta, para dar para ver o que se desenha
  partesOcultas.delete(parteGuia(nome));   // a parte que está SEM volta a aparecer, para dar para ver o que se desenha
  if (parteDoTamanho(nome)) formas[parteDoTamanho(nome)] = nivel;   // a peça de desenho único não muda o corpo
  atualizarTela();
  aplicarMatriz(false);
}

function fonteDoEditor(nome) {
/*
  \ SERVE PARA: Onde o editor GRAVA o desenho da parte aberta: no estilo aberto (se houver) ou na própria parte (PARTES).
*/
  if (ehPeca(nome)) return PARTES[nome];
  return estiloEmEdicao(nome) || PARTES[nome];
}

function estiloEmEdicao(nome) {
/*
  \ SERVE PARA: O objeto do ESTILO que o editor está pintando (ex.: PARTES.abdomen.estilos.liso), ou null quando é o Natural.
  \ O estilo em edição é o que o personagem está usando naquela parte (estilosEscolhidos): assim o quadro mostra o que se pinta.
*/
  const id = estilosEscolhidos[nome];
  return (id && PARTES[nome].estilos && PARTES[nome].estilos[id]) || null;
}

function atualizarSeletorEstilo() {
/*
  \ SERVE PARA: Montar o seletor de estilo do editor para a parte aberta: 'Natural', os estilos dela e '+ Estilo novo'.
  \ Só aparece nas partes de grupos com 'estilo' (tamanho e estilo).
*/
  const nome = editor.seletorParte.value;
  const grupo = grupoDaParte(nome);
  editor.seletorEstilo.hidden = !(grupo && grupo.estilo);
  if (editor.seletorEstilo.hidden) return;
  editor.seletorEstilo.textContent = '';
  idsDosEstilos(nome).forEach(id => editor.seletorEstilo.append(criarElemento('option', { value: id, textContent: 'Estilo: ' + rotuloDoEstilo(nome, id) })));
  editor.seletorEstilo.append(criarElemento('option', { value: '+novo', textContent: '+ Estilo novo...' }));
  editor.seletorEstilo.value = estilosEscolhidos[nome] || 'natural';
}

function escolherEstiloDoEditor() {
/*
  \ SERVE PARA: Trocar o estilo que o editor abre. O personagem passa a usar esse estilo na parte (para o quadro mostrar).
  \ '+ Estilo novo...' pergunta o nome (ex.: 'Sarado'), cria o estilo vazio em PARTES.<parte>.estilos e abre ele:
  \ nível sem desenho no estilo mostra o natural, como ponto de partida; o que você gravar vai para o estilo.
*/
  const nome = editor.seletorParte.value;
  let id = editor.seletorEstilo.value;
  if (id === '+novo') {
    const rotulo = (window.prompt('Nome do estilo novo (ex.: Sarado):') || '').trim();
    id = rotulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');   // 'Barriga grande' -> 'barrigagrande'
    if (!id || id === 'natural') { atualizarSeletorEstilo(); return; }
    PARTES[nome].estilos = PARTES[nome].estilos || {};
    PARTES[nome].estilos[id] = PARTES[nome].estilos[id] || { rotulo: rotulo, niveis: {} };
  }
  if (id === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = id;
  carregarMatriz();
  atualizarTela();
}

function restaurarNivel() {
/* \ SERVE PARA: Voltar o nível em edição ao desenho de quando a página abriu (PARTES_ORIGINAIS; num estilo, o do estilo), no corpo-base de agora. Nível que não existia é apagado. */
  const nome = editor.seletorParte.value, nivel = editor.seletorNivel.value;
  const copias = PARTES_ORIGINAIS, fonte = fonteDoEditor(nome);
  const idEstilo = estiloEmEdicao(nome) ? estilosEscolhidos[nome] : null;
  const copia = copias[nome] && (idEstilo ? (copias[nome].estilos || {})[idEstilo] : copias[nome]);   // no estilo, o original do estilo
  const originais = copia ? niveisDoSexo(copia, false) : null;   // um item (ou estilo) criado agora no editor não tem original
  const original = originais && originais[nivel];
  if (original) niveisDoSexo(fonte, true)[nivel] = JSON.parse(JSON.stringify(original));
  else if (niveisDoSexo(fonte, false)) delete niveisDoSexo(fonte, false)[nivel];
  carregarMatriz();
  editor.textoStatus.textContent = original ? 'Nível restaurado ao desenho do script.' : 'Este nível não existe no script: foi apagado (vale o rascunho ou o nível 0).';
}

function copiarCodigo() {
/* \ SERVE PARA: Copiar o texto do campo 'Código' para a área de transferência do computador. */
  const texto = editor.campoCodigo.value;
  const avisar = () => { editor.textoStatus.textContent = 'Código copiado.'; };
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(avisar, () => { editor.campoCodigo.select(); document.execCommand('copy'); avisar(); });
  else { editor.campoCodigo.select(); document.execCommand('copy'); avisar(); }
}

function codigoDasRegras(parte) {
/* \ SERVE PARA: As linhas de comentário do código que lembram as regras da parte (elas ficam FORA dos níveis, em PARTES). */
  let texto = '';
  const pontos = parte.pontos || {};
  if (Object.keys(pontos).length) texto += '// pontos: { ' + Object.keys(pontos).map(n => n + ": '" + pontos[n] + "'").join(', ') + ' }\n';
  if (parte.prende) texto += "// prende: { em: '" + parte.prende.em + "', ponto: '" + parte.prende.ponto + "', meu: '" + parte.prende.meu + "' }\n";
  if (parte.elasticas) {
    const listas = ['linhas', 'mais', 'menos'].filter(lista => parte.elasticas[lista] && parte.elasticas[lista].length);
    texto += '// elasticas: { ' + listas.map(lista => lista + ': [' + parte.elasticas[lista].join(', ') + ']').join(', ') + ' }\n';
  }
  if (parte.cores) texto += '// cores: { ' + Object.keys(parte.cores).map(l => l + ": { rotulo: '" + parte.cores[l].rotulo + "', padrao: '" + parte.cores[l].padrao + "'" + (parte.cores[l].alfa !== undefined ? ', alfa: ' + parte.cores[l].alfa : '') + ", opcoes: [" + parte.cores[l].opcoes.map(o => "'" + o + "'").join(', ') + '] }').join(', ') + ' }\n';
  const emprestimo = sexoAtual !== SEXOS[0].id && parte.sexos && parte.sexos[sexoAtual] && parte.sexos[sexoAtual].usa;
  if (emprestimo) texto += '// sexos.' + sexoAtual + '.usa: { ' + Object.keys(emprestimo).map(n => "'" + n + "': " + emprestimo[n]).join(', ') + ' }\n';
  return texto ? '// regras da parte (ficam fora dos níveis):\n' + texto : '';
}

function aplicarMatriz(gravar) {
/*
  \ SERVE PARA: Atualizar o código, o texto de status e o desenho. Com gravar = true, guarda a matriz no nível em PARTES.
  \ ETAPAS:
  \   1. Transforma a matriz em linhas de texto (pixels -> 'Z4' ou 'A4').
  \   2. Se for para gravar, troca o desenho do nível em PARTES (ou no estilo aberto; veja fonteDoEditor),
  \      com as âncoras, se houver, no corpo-base de agora.
  \   3. Escreve o código pronto: as regras da parte (em comentário) e o nível, linha por linha, com o y de cada linha.
  \   4. Escreve o status: tamanho, área ocupada e, se a parte está presa a outra, quanto ela está deslocada no desenho.
  \   5. Atualiza o retângulo azul, redesenha e, se gravou, refaz as miniaturas do painel.
*/
  const nome = editor.seletorParte.value, nivel = editor.seletorNivel.value, parte = PARTES[nome];
  const x = posicaoX(), y = posicaoY();
  const linhas = editor.matriz.map(linha => linha.join('')), largura = editor.matriz[0].length;
  const temAncoras = Object.keys(editor.ancoras).length > 0;

  const desenhoNovo = { x: x, y: y, linhas: linhas };
  if (temAncoras) desenhoNovo.ancoras = JSON.parse(JSON.stringify(editor.ancoras));
  if (gravar) {
    const vazio = linhas.every(linha => celulasDaLinha(linha).every(pixelVazio)) && !temAncoras;
    if (parte.veste && vazio) delete niveisDoSexo(parte, true)[nivel];   // peça sem nenhum detalhe neste nível: não guarda um desenho só de 0
    else niveisDoSexo(fonteDoEditor(nome), true)[nivel] = desenhoNovo;
  }

  let codigo;
  if (parte.idGola) codigo = '// A GOLA: cole dentro de GOLAS, no arquivo itens.js (no lugar da antiga). Ela vale para todas as roupas de cima.\n' + codigoDaGola(parte.idGola);
  else if (parte.veste) codigo = '// O ITEM INTEIRO: cole dentro de ITENS, no arquivo itens.js (no lugar do item antigo, se ele já estiver lá)\n' + codigoDoItem(parte.item);
  else if (estiloEmEdicao(nome)) {
    const idEstilo = estilosEscolhidos[nome];
    codigo = '// ESTILO "' + rotuloDoEstilo(nome, idEstilo) + '": cole este nível em partes.js, dentro da parte ' + nome + ':\n'
      + '//   estilos: { ' + idEstilo + ": { rotulo: " + textoEntreAspas(rotuloDoEstilo(nome, idEstilo)) + ', '
      + (sexoAtual !== SEXOS[0].id ? 'sexos: { ' + sexoAtual + ': { niveis: { ... } } }' : 'niveis: { ... }') + ' } }\n'
      + codigoDoNivel(nivel, desenhoNovo, '');
  }
  else {
    codigo = codigoDasRegras(parte);
    if (sexoAtual !== SEXOS[0].id) codigo += '// versão ' + sexoAtual + ': cole este nível dentro de  sexos: { ' + sexoAtual + ': { niveis: { ... } } }  da parte\n';
    codigo += codigoDoNivel(nivel, desenhoNovo, '');
  }
  editor.campoCodigo.value = codigo;
  editor.campoCodigo.rows = codigo.split('\n').length + 1;

  const deslocamento = deslocamentoDaParte(nome);
  const presa = parte.veste && !parte.prende
    ? ' Peça do item "' + ITENS[parte.item].nome + '": veste "' + parte.veste + '" e segue o nível, o comprimento, o gênero e a posição dela.'
      + (parte.cobre ? ' A silhueta (cor ' + parte.cobre + ') aparece escurecida nas células 0; pinte por cima os detalhes.' : '')
    : parte.prende
    ? ' Prende em "' + parte.prende.em + '" (ponto ' + parte.prende.ponto + ') pelo ponto ' + parte.prende.meu
      + ((deslocamento[0] || deslocamento[1]) ? '; no desenho está deslocada (' + deslocamento[0] + ', ' + deslocamento[1] + ').' : '.')
    : '';
  editor.textoStatus.textContent = nome + (estiloEmEdicao(nome) ? ' (estilo ' + rotuloDoEstilo(nome, estilosEscolhidos[nome]) + ')' : '') + (sexoAtual !== SEXOS[0].id ? ' (' + sexoAtual + (temDesenhoProprio(parte, nivel) ? '' : ', ainda rascunho') + ')' : '') + ', nível ' + nivel + ': ' + largura + ' colunas x ' + linhas.length + ' linhas, '
    + 'ocupa x ' + x + ' a ' + (x + largura - 1) + ' e y ' + y + ' a ' + (y + linhas.length - 1) + '.' + presa;

  editor.destaque = (editor.destacar && editorAberto()) ? { nome: nome, x: x, y: y, largura: largura, altura: linhas.length } : null;
  desenharTudo();
  if (gravar) agendarMiniaturas();
}

function textoEntreAspas(texto) {
/* \ SERVE PARA: Escrever um texto como no código: entre aspas simples, com uma barra antes das aspas que estiverem dentro (ex.: Edu's -> 'Edu\'s'). */
  return "'" + String(texto).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

function codigoDoNivel(nivel, desenho, recuo) {
/*
  \ SERVE PARA: O texto de UM nível, pronto para o script: a chave, x e y, as âncoras (se houver) e as linhas, cada uma com o y dela.
  \ É usado nas partes do corpo (bloco Código) e em cada nível das peças (codigoDoItem). 'recuo' são os espaços na frente de cada linha.
*/
  const ancoras = desenho.ancoras || {};
  let codigo = recuo + "'" + nivel + "': {\n" + recuo + '  x: ' + desenho.x + ', y: ' + desenho.y + ',\n';
  if (Object.keys(ancoras).length) codigo += recuo + '  ancoras: { ' + Object.keys(ancoras).map(n => n + ': [' + ancoras[n][0] + ', ' + ancoras[n][1] + ']').join(', ') + ' },\n';
  codigo += recuo + '  linhas: [\n';
  desenho.linhas.forEach((linha, i) => { codigo += recuo + "    '" + linha + "'" + (i < desenho.linhas.length - 1 ? ',' : ' ') + '   // linha ' + (desenho.y + i) + '\n'; });
  return codigo + recuo + '  ]\n' + recuo + '}';
}

function codigoDaGola(id) {
/* \ SERVE PARA: O código de uma gola inteira, no formato de GOLAS (itens.js): o nome, o recorte e a camada desenhada (e a própria do feminino, se houver). */
  const gola = GOLAS[id];
  const niveis = (lista, recuo) => recuo + 'niveis: {\n' + Object.keys(lista).map(Number).sort((a, b) => a - b).map(n => codigoDoNivel(String(n), lista[n], recuo + '  ')).join(',\n') + '\n' + recuo + '}';
  const campos = ['    nome: ' + textoEntreAspas(gola.nome), '    abertura: [' + gola.abertura.map(([de, ate]) => '[' + de + ', ' + ate + ']').join(', ') + ']'];
  if (gola.porFora) campos.push('    porFora: true');
  if (gola.cresceCom) campos.push('    cresceCom: ' + textoEntreAspas(gola.cresceCom));
  if (gola.z !== undefined) campos.push('    z: ' + gola.z);
  if (gola.niveis && gola.niveis['0']) campos.push(niveis(gola.niveis, '    '));
  const sexos = Object.keys(gola.sexos || {}).filter(sexo => (gola.sexos[sexo].niveis || {})['0']);
  if (sexos.length) campos.push('    sexos: {\n' + sexos.map(sexo => '      ' + sexo + ': {\n' + niveis(gola.sexos[sexo].niveis, '        ') + '\n      }').join(',\n') + '\n    }');
  return '  ' + id + ': {\n' + campos.join(',\n') + '\n  },';
}

function codigoDoItem(idItem) {
/*
  \ SERVE PARA: O código de um item INTEIRO, no formato de itens.js (o editor mostra isso no bloco 'Código' quando a parte aberta é uma peça).
  \ ETAPAS:
  \   1. Escreve nome, guia, etiquetas, a camada (só se não for a 'principal'), o gênero (só se não for unissex) e as cores (com 'alfa' só quando a área é transparente).
  \   2. Para cada peça: 'cobre', 'gola', 'cos', 'faixa', 'z', 'opcional', 'pontos' e 'prende' (se tiver), os níveis de detalhes em ordem (-2 a +2) e os detalhes próprios de cada corpo-base em 'sexos'.
  \      Peça só com a silhueta vira uma linha só: quadril: { cobre: 'A' }.
  \ Só entram os campos do item: o que o script anota sozinho (item, veste) fica de fora.
*/
  const item = ITENS[idItem];
  const lista = valores => '[' + valores.map(textoEntreAspas).join(', ') + ']';
  const niveisEmOrdem = niveis => Object.keys(niveis).sort((a, b) => Number(a) - Number(b));
  const blocoDeNiveis = (niveis, recuo) => recuo + 'niveis: {\n'
    + niveisEmOrdem(niveis).map(nivel => codigoDoNivel(nivel, niveis[nivel], recuo + '  ')).join(',\n') + '\n' + recuo + '}';

  const cores = Object.keys(item.cores).map(letra => {
    const area = item.cores[letra];
    return letra + ': { rotulo: ' + textoEntreAspas(area.rotulo) + (area.segue ? ', segue: ' + textoEntreAspas(area.segue) : ', padrao: ' + textoEntreAspas(area.padrao))
      + (area.alfa !== undefined ? ', alfa: ' + area.alfa : '') + ', opcoes: ' + lista(area.opcoes) + ' }';
  });

  const pecas = Object.keys(item.pecas).map(nomeParte => {
    const peca = item.pecas[nomeParte];
    const campos = [];
    if (peca.cobre) campos.push('cobre: ' + textoEntreAspas(peca.cobre));
    if (peca.gola) campos.push('gola: ' + textoEntreAspas(peca.gola));
    if (peca.cos) campos.push('cos: true');
    const codigoDaFaixa = faixa => 'faixa: { de: ' + textoEntreAspas(faixa.de) + ', linhas: ' + faixa.linhas + ' }';
    if (peca.faixa) campos.push(codigoDaFaixa(peca.faixa));
    if (peca.z !== undefined) campos.push('z: ' + peca.z);
    if (peca.opcional) campos.push('opcional: ' + textoEntreAspas(peca.opcional));
    if (peca.pontos) campos.push('pontos: { ' + Object.keys(peca.pontos).map(numero => numero + ': ' + textoEntreAspas(peca.pontos[numero])).join(', ') + ' }');
    if (peca.prende) campos.push('prende: { em: ' + textoEntreAspas(peca.prende.em) + ', ponto: ' + textoEntreAspas(peca.prende.ponto) + ', meu: ' + textoEntreAspas(peca.prende.meu) + ' }');
    const temNiveis = Object.keys(peca.niveis || {}).length > 0;
    const temNiveisNoSexo = id => Object.keys(peca.sexos[id].niveis || {}).length > 0;
    const sexos = Object.keys(peca.sexos || {}).filter(id => peca.sexos[id].faixa || temNiveisNoSexo(id));
    const codigoDoSexo = id => '          ' + id + ': {\n' + [
      peca.sexos[id].faixa ? '            ' + codigoDaFaixa(peca.sexos[id].faixa) : '',   // a faixa própria do corpo-base (ex.: calça de cintura alta)
      temNiveisNoSexo(id) ? blocoDeNiveis(peca.sexos[id].niveis, '            ') : ''
    ].filter(Boolean).join(',\n') + '\n          }';
    if (!temNiveis && !sexos.length) return '      ' + nomeParte + ': { ' + campos.join(', ') + ' }';
    const linhas = campos.map(campo => '        ' + campo);
    if (temNiveis) linhas.push(blocoDeNiveis(peca.niveis, '        '));
    if (sexos.length) linhas.push('        sexos: {\n' + sexos.map(codigoDoSexo).join(',\n') + '\n        }');
    return '      ' + nomeParte + ': {\n' + linhas.join(',\n') + '\n      }';
  });

  return '  ' + idItem + ': {\n'
    + '    nome: ' + textoEntreAspas(item.nome) + ',\n'
    + '    guia: ' + textoEntreAspas(item.guia) + ',\n'
    + (item.tipo ? '    tipo: ' + textoEntreAspas(item.tipo) + ',\n' : '')
    + '    etiquetas: ' + lista(item.etiquetas || []) + ',\n'
    + (item.camada && item.camada !== 'principal' ? '    camada: ' + textoEntreAspas(item.camada) + ',\n' : '')
    + (item.genero && item.genero !== 'unissex' ? '    genero: ' + textoEntreAspas(item.genero) + ',\n' : '')
    + (item.alturaAjustavel ? '    alturaAjustavel: { min: ' + item.alturaAjustavel.min + ', max: ' + item.alturaAjustavel.max + ' },\n' : '')
    + (item.cobreCabelo !== undefined ? '    cobreCabelo: ' + item.cobreCabelo + ',\n' : '')
    + '    cores: { ' + cores.join(', ') + ' },\n'
    + '    pecas: {\n' + pecas.join(',\n') + '\n    }\n'
    + '  },';
}

function atualizarListaVeste() {
/*
  \ SERVE PARA: Montar a lista 'Veste' do bloco Criar item novo: só as partes do CORPO (uma peça não veste outra peça),
  \ divididas por guia como o seletor 'Parte' (função opcoesPorGuia).
*/
  editor.criar.veste.replaceChildren(...opcoesPorGuia(entradasDoEditor().filter(entrada => !ehPeca(entrada.id))));
}

function atualizarListaDeTipos() {
/* \ SERVE PARA: A lista 'Tipo' do bloco Criar item novo: os tipos (TIPOS_DE_ITEM) da guia escolhida em 'Guia'. */
  editor.criar.tipo.replaceChildren(...TIPOS_DE_ITEM.filter(tipo => guiaDoTipo(tipo) === editor.criar.guia.value)
    .map(tipo => criarElemento('option', { value: tipo.id, textContent: tipo.nome })));
}

function idLivreParaItem(nome) {
/*
  \ SERVE PARA: Criar o id (a chave em ITENS) a partir do nome do item: 'Calça jeans' -> 'calcaJeans'.
  \ COMO FUNCIONA: tira os acentos, junta as palavras com a primeira letra maiúscula (menos a primeira palavra) e, se o id
  \ já existe, acrescenta um número (calcaJeans2, calcaJeans3...). Id que começaria com número ganha 'item' na frente.
*/
  const palavras = textoParaBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  let base = palavras.map((palavra, i) => (i ? palavra[0].toUpperCase() + palavra.slice(1) : palavra)).join('') || 'item';
  if (/^[0-9]/.test(base)) base = 'item' + base;
  let id = base, numero = 2;
  while (ITENS[id]) id = base + numero++;
  return id;
}

function criarItemNovo() {
/*
  \ SERVE PARA: O botão 'Criar item' do bloco Criar item novo.
  \ ETAPAS:
  \   1. Confere os campos: precisa de um nome e de pelo menos uma parte em 'Veste'.
  \   2. Monta o item: id tirado do nome, a guia, as etiquetas (separadas por vírgula, em minúsculas) e uma área de cor A.
  \      Cada parte escolhida vira uma peça: com 'cobre' ligado, a peça já tem a silhueta na cor A; desligado, ganha um
  \      nível 0 vazio de Largura x Altura, no canto da parte (para desenhar um formato próprio).
  \   3. Põe o item em ITENS e as peças em PARTES (registrarPecasDoItem), e veste no personagem (com histórico).
  \   4. Refaz as listas do editor e do painel e abre a primeira peça no editor, pronta para desenhar.
  \ O item vale nesta aba. Para ficar para sempre, copie o código do bloco 'Código' para itens.js.
*/
  const campos = editor.criar;
  const nome = campos.nome.value.trim();
  const partes = [...campos.veste.selectedOptions].map(opcao => opcao.value);
  if (!nome) { campos.aviso.textContent = 'Dê um nome ao item.'; campos.nome.focus(); return; }
  if (!partes.length) { campos.aviso.textContent = 'Escolha pelo menos uma parte em "Veste".'; campos.veste.focus(); return; }

  const idItem = idLivreParaItem(nome);
  const largura = Math.max(1, Math.min(64, Number(campos.largura.value) || 16));
  const altura = Math.max(1, Math.min(64, Number(campos.altura.value) || 16));
  const pecas = {};
  partes.forEach(nomeParte => {
    if (campos.cobre.checked) {
      pecas[nomeParte] = { cobre: 'A' };
      if (nomeParte === 'peito') pecas[nomeParte].gola = 'redonda';   // roupa de cima nova já nasce com o pescoço aberto (GOLAS, em itens.js)
      if (campos.faixaDe.value) pecas[nomeParte].faixa = { de: campos.faixaDe.value, linhas: Math.max(1, Number(campos.faixaLinhas.value) || 1) };
      return;
    }
    const canto = PARTES[nomeParte].niveis['0'];
    pecas[nomeParte] = { niveis: { '0': { x: canto.x, y: canto.y, linhas: Array.from({ length: altura }, () => PIXEL_VAZIO.repeat(largura)) } } };
  });
  ITENS[idItem] = {
    nome: nome,
    guia: campos.guia.value,
    tipo: campos.tipo.value,
    etiquetas: campos.etiquetas.value.split(',').map(etiqueta => etiqueta.trim().toLowerCase()).filter(Boolean),
    camada: campos.camada.value,
    genero: campos.genero.value,
    cores: { A: { rotulo: 'Cor principal', padrao: '#5a6fb0', opcoes: ['#5a6fb0'] } },
    pecas: pecas
  };
  registrarPecasDoItem(idItem);
  mudar('vestir', 0, () => aplicarItem(idItem, true));
  if (CATEGORIAS.find(c => c.id === categoriaAtual).tipo === 'itens') renderizarPainel();   // o cartão novo aparece na hora

  editor.filtroGuia = 'todas';
  editor.campoBusca.value = '';
  montarFiltroDoEditor();
  editor.seletorParte.value = pecasDoItem(idItem)[0];
  editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value));
  carregarMatriz();
  campos.nome.value = '';
  campos.aviso.textContent = 'Criado: ' + idItem + '. Desenhe as peças e copie o código (bloco Código) para itens.js.';
}

function sincronizarEditor() {
/*
  \ SERVE PARA: Se a parte aberta no editor mudou de nível ou de corpo-base pelo painel (ou pelo desfazer), o editor passa a mostrar o desenho novo.
  \ Uma peça de item muda junto com a parte que veste (nivelEmUso).
*/
  if (!editorAberto()) return;
  const nome = editor.seletorParte.value;
  if (String(nivelEmUso(nome)) !== editor.seletorNivel.value || editor.sexoCarregado !== sexoAtual) {
    editor.seletorNivel.value = String(nivelEmUso(nome));
    carregarMatriz();
  }
}

function alternarDesenvolvedor() {
/*
  \ SERVE PARA: O botão 'Desenvolvedor': mostra ou esconde o editor.
  \ COMO FUNCIONA: põe a classe 'dev' no <main> (o CSS abre a coluna do editor) e, ao abrir, carrega o nível atual da parte.
*/
  if (!editor.painel) return;
  const ligar = editor.painel.hidden;
  editor.painel.hidden = !ligar;
  $('app').classList.toggle('dev', ligar);
  $('botaoDev').setAttribute('aria-pressed', ligar ? 'true' : 'false');
  if (ligar) { editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value)); carregarMatriz(); }
  aplicarMatriz(false);   // liga ou desliga o retângulo azul e redesenha
}
