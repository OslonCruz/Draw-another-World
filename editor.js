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
  \   - A tela tem 3 passos: 1. escolher a parte; 2. desenhar; 3. copiar o código. Ela ocupa a página inteira (0-07-001).
  \   - Largura e Altura mudam o tamanho da área (acrescentam ou cortam à direita e embaixo).
  \   - ÂNCORA: escolha o número (1 a 9) e clique numa célula. Nível sem âncora própria usa a do nível 0 (aparece tracejada).
  \   - ELÁSTICA: clique numa linha para pôr ou tirar da lista de linhas elásticas escolhida (a ordem dos cliques é a prioridade).
  \   - FERRAMENTAS ESTILO ASEPRITE: borracha, sombrear, balde, linha, retângulo, elipse, varinha, mover... (veja a seção delas).
  \   - Teclas: 0 a 7 escolhem a cor (e preenchem a seleção). A lista completa está na janela 'Como usar' (ATALHOS_DO_EDITOR).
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

const NOMES_SEM_GRUPO = { maoDir: 'Mão dir.', maoEsq: 'Mão esq.', faixaOlhos: 'Faixa dos olhos' };
/* \ SERVE PARA: O nome na tela das partes que não estão em nenhum grupo da interface. */

function entradasDoEditor() {
/*
  \ SERVE PARA: A lista de tudo o que o editor pode abrir: [{ id, rotulo, guia, etiquetas }].
  \   id       : a chave em PARTES (é o valor do seletor 'Parte').
  \   rotulo   : o nome amigável (o do cartão da interface; 'Braço esq.' quando o grupo tem dois lados).
  \   guia     : a guia da interface a que pertence (Corpo, Cabeça, Rosto, Roupas...), descoberta pelos GRUPOS.
  \              Parte fora de qualquer grupo (a faixaOlhos) fica na guia das partes que se encaixam nela por âncora; sem filhas (as mãos), em 'corpo'.
  \   curto e titulo: só nas peças: o nome na miniatura ('Quadril') e o item que vira o título em cima delas ('Calça jeans do Edu').
  \   etiquetas: palavras extras para a busca (opcional: 'etiquetas' dentro da parte). A busca olha o nome, o rótulo, a guia e elas.
  \ As PEÇAS dos itens entram também: rótulo 'Nome do item · Parte que veste' (ex.: 'Calça jeans do Edu · Quadril'),
  \ na guia do item (Roupas ou Acessórios) e com as etiquetas do item.
  \ Com o personagem girado (vistas.js), entram só os desenhos daquela vista. Numa vista espelhada, os da vista do outro lado.
*/
  const entradaDoCorpo = nome => {
    const grupo = grupoDaParte(nome);
    const categoria = grupo && CATEGORIAS.find(c => c.grupos && c.grupos.includes(grupo.id));
    const lado = grupo && grupo.rotulosPartes ? grupo.rotulosPartes[grupo.partes.indexOf(nome)] : null;
    const categoriaDeFilha = !categoria && categoriaDasFilhas(nome);
    return {
      id: nome,
      rotulo: lado || (grupo ? grupo.rotulo : NOMES_SEM_GRUPO[nome] || nome),
      guia: categoria ? categoria.id : (categoriaDeFilha || 'corpo'),
      etiquetas: PARTES[nome].etiquetas || []
    };
  };
  // A camada de cada gola é a mesma em todas as roupas: entra uma vez só, com a primeira roupa que a usa.
  const golaRepetida = nome => PARTES[nome].idGola && nome !== Object.keys(PARTES).find(outra => PARTES[outra].idGola === PARTES[nome].idGola);
  const vista = vistaDosDesenhos();
  if (vista !== VISTAS[0].id) return Object.keys(PARTES).filter(nome => PARTES[nome].vista === vista).map(nome => Object.assign(entradaDoCorpo(parteOriginal(nome)), { id: nome }));
  return Object.keys(PARTES).filter(nome => !golaRepetida(nome) && !PARTES[nome].vista).map(nome => {
    if (!ehPeca(nome)) return entradaDoCorpo(nome);
    if (PARTES[nome].idGola) return { id: nome, rotulo: 'Gola · ' + GOLAS[PARTES[nome].idGola].nome, curto: GOLAS[PARTES[nome].idGola].nome, titulo: 'Golas', guia: 'roupas', etiquetas: ['gola'] };
    const item = ITENS[PARTES[nome].item];
    const curto = ehPecaPresa(nome) ? nome.slice(nome.indexOf('.') + 1) : entradaDoCorpo(PARTES[nome].veste).rotulo;
    return { id: nome, rotulo: item.nome + ' · ' + curto, curto: curto, titulo: item.nome, guia: item.guia, etiquetas: item.etiquetas || [] };
  });
}

function montarFiltroDoEditor() {
/*
  \ SERVE PARA: Fazer os botões de guia do passo 1, com os mesmos nomes e a mesma ordem do trilho da interface.
  \ Só entram as guias que têm algo para desenhar. Se a guia escolhida não existe mais (ao girar o personagem), vale a primeira.
*/
  const entradas = entradasDoEditor();
  const guias = CATEGORIAS.filter(c => entradas.some(e => e.guia === c.id));
  if (!guias.some(guia => guia.id === editor.filtroGuia)) editor.filtroGuia = guias[0].id;
  editor.faixaGuias.replaceChildren(...guias.map(guia => {
    const aba = criarElemento('button', { type: 'button', className: 'aba', role: 'tab', textContent: guia.nome,
      onclick: () => { editor.filtroGuia = guia.id; editor.campoBusca.value = ''; atualizarListaDoEditor(); } });
    aba.dataset.guia = guia.id;
    return aba;
  }));
  atualizarListaDoEditor();
}

function opcoesPorGuia(entradas) {
/*
  \ SERVE PARA: Transformar uma lista de entradas do editor (veja entradasDoEditor) em opções de um <select>,
  \ divididas por guia (Corpo, Cabeça, Rosto...), na mesma ordem do trilho.
  \ COMO FUNCIONA: cada guia que tem alguma entrada vira um <optgroup> (o navegador mostra como um título em negrito
  \ com as partes embaixo). Cada parte vira um <option> com o nome amigável e, entre parênteses, a chave em PARTES.
  \ É usada pela lista 'Veste' da janela Criar item novo.
  \ DEVOLVE: a lista de <optgroup>, pronta para replaceChildren.
*/
  const opcao = entrada => criarElemento('option', { value: entrada.id, textContent: entrada.rotulo + (entrada.rotulo === entrada.id ? '' : ' (' + entrada.id + ')') });
  return CATEGORIAS
    .filter(categoria => entradas.some(entrada => entrada.guia === categoria.id))
    .map(categoria => criarElemento('optgroup', { label: categoria.nome }, entradas.filter(entrada => entrada.guia === categoria.id).map(opcao)));
}

function atualizarListaDoEditor() {
/*
  \ SERVE PARA: Refazer as miniaturas do passo 1 (Escolha a parte): as partes da guia escolhida ou, com algo na busca, as de TODAS as guias.
  \ A busca ignora maiúsculas e acentos e exige que todas as palavras digitadas apareçam.
  \ As roupas e os cabelos têm várias peças: o nome do item vira um título em cima das peças dele.
  \ A parte aberta não muda aqui: quem abre é o clique numa miniatura (abrirParte).
*/
  const palavras = textoParaBusca(editor.campoBusca.value).split(/\s+/).filter(Boolean);
  const guiaPor = Object.fromEntries(CATEGORIAS.map(c => [c.id, c.nome]));
  const lista = entradasDoEditor().filter(e => {
    if (!palavras.length) return e.guia === editor.filtroGuia;
    const texto = textoParaBusca([e.id, e.rotulo, guiaPor[e.guia]].concat(e.etiquetas).join(' '));
    return palavras.every(p => texto.includes(p));
  });
  editor.faixaGuias.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', !palavras.length && b.dataset.guia === editor.filtroGuia ? 'true' : 'false'));

  editor.miniaturasDasPartes = {};
  const pedacos = [];
  let tituloDeAntes;
  lista.forEach(entrada => {
    if (entrada.titulo && entrada.titulo !== tituloDeAntes) pedacos.push(criarElemento('h3', { textContent: entrada.titulo }));
    tituloDeAntes = entrada.titulo;
    const folha = criarElemento('canvas', { width: 1, height: 1 });
    const botao = criarElemento('button', { type: 'button', className: 'ed-parte', title: entrada.rotulo + ' (' + entrada.id + ')', onclick: () => abrirParte(entrada.id) },
      [criarElemento('span', { className: 'ed-parte-foto' }, [folha]), criarElemento('span', { textContent: entrada.curto || entrada.rotulo })]);
    editor.miniaturasDasPartes[entrada.id] = { botao: botao, folha: folha };
    pedacos.push(botao);
  });
  if (!lista.length) pedacos.push(criarElemento('p', { className: 'editor-dica', textContent: 'Nada com esse nome. Tente outra palavra.' }));
  editor.caixaPartes.replaceChildren(...pedacos);
  marcarParteAberta();
  agendarMiniaturasDoEditor(true);
}

function marcarParteAberta() {
/* \ SERVE PARA: Acender no passo 1 a miniatura da parte aberta e rolar a lista até ela, se estiver fora da vista. */
  Object.keys(editor.miniaturasDasPartes).forEach(nome => editor.miniaturasDasPartes[nome].botao.setAttribute('aria-pressed', nome === editor.parte ? 'true' : 'false'));
  const aberta = editor.miniaturasDasPartes[editor.parte];
  if (!aberta || !editorAberto()) return;
  const botao = aberta.botao.getBoundingClientRect(), caixa = editor.caixaPartes.getBoundingClientRect();
  if (botao.top < caixa.top) editor.caixaPartes.scrollTop -= caixa.top - botao.top + 8;
  else if (botao.bottom > caixa.bottom) editor.caixaPartes.scrollTop += botao.bottom - caixa.bottom + 8;
}

function abrirParte(nome) {
/*
  \ SERVE PARA: Abrir uma parte (ou peça) para desenhar, no tamanho em que o personagem está.
  \ É chamada pelas miniaturas do passo 1 e pelo clique no personagem. Se a parte é de outra guia, a guia dela abre.
*/
  editor.parte = nome;
  editor.nivel = String(nivelEmUso(nome));
  editor.zoomDaGrade = null;   // cada parte abre inteira na grade
  if (!editor.miniaturasDasPartes[nome]) {
    editor.campoBusca.value = '';
    editor.filtroGuia = entradasDoEditor().find(entrada => entrada.id === nome).guia;
    atualizarListaDoEditor();
  }
  carregarMatriz();
}

function parteNoPonto(x, y) {
/*
  \ SERVE PARA: Descobrir qual parte aparece num ponto do plano 64x64 (para abrir a parte clicada no personagem).
  \ COMO FUNCIONA: pinta uma parte por vez na folha de montagem, da que está na frente para a de trás. A primeira que pintar
  \ o ponto é a que se vê ali. Numa vista espelhada, o ponto vira de lado, porque os desenhos são os da vista de origem.
  \ DEVOLVE: o nome da parte, ou null (clicou no fundo).
*/
  const normal = vistaDosDesenhos() === VISTAS[0].id;
  if (vistaAtual.espelhoDe) x = EIXO_DO_ESPELHO - x;
  const procurar = () => (normal && !vistaAtual.espelhoDe ? partesNaTela().sort((a, b) => zDaParte(a) - zDaParte(b)) : partesDaVista(vistaDosDesenhos())).reverse().find(nome => {
    ctxMontagem.clearRect(0, 0, 64, 64);
    desenharParte(nome);
    return ctxMontagem.getImageData(x, y, 1, 1).data[3] > 0;
  });
  const achada = vistaAtual === VISTAS[0] ? procurar() : comManequimNormal(procurar);
  desenharTudo();   // a folha de montagem foi usada como rascunho
  return achada || null;
}

function ligarCliqueNoPersonagem() {
/*
  \ SERVE PARA: No modo Desenvolvedor, clicar numa parte do personagem abre essa parte. Arrastar continua movendo a câmera:
  \ só conta como clique se o mouse andou menos de 4 pixels da tela. O segundo dedo de uma pinça não conta (isPrimary).
  \ A conta do ponto é o contrário da câmera de desenharTudo: plano = (tela - 32) / zoom + foco.
*/
  let inicio = null;
  canvasTela.addEventListener('pointerdown', evento => { inicio = evento.button === 0 && evento.isPrimary ? [evento.clientX, evento.clientY] : null; });
  canvasTela.addEventListener('pointerup', evento => {
    if (!editorAberto() || !inicio || Math.hypot(evento.clientX - inicio[0], evento.clientY - inicio[1]) >= 4) return;
    const quadro = canvasTela.getBoundingClientRect();
    const plano = (posicao, comeco, foco) => Math.floor(((posicao - comeco) / (quadro.width / 64) - 32) / camera.zoom + Math.round(foco));
    const x = plano(evento.clientX, quadro.left, camera.focoX), y = plano(evento.clientY, quadro.top, camera.focoY);
    const nome = x >= 0 && y >= 0 && x < 64 && y < 64 ? parteNoPonto(x, y) : null;
    if (nome && nome !== editor.parte) abrirParte(entradaDaParte(nome));
  });
}

function entradaDaParte(nome) {
/* \ SERVE PARA: O nome que está na lista do passo 1. A camada de uma gola aparece uma vez só, com a primeira roupa que a usa (veja entradasDoEditor). */
  const idGola = PARTES[nome].idGola;
  return idGola ? Object.keys(PARTES).find(outra => PARTES[outra].idGola === idGola) : nome;
}


// ---------- As miniaturas do editor ----------

function agendarMiniaturasDoEditor(todas) {
/*
  \ SERVE PARA: Refazer as miniaturas do editor no próximo quadro do navegador: a da parte aberta e a fileira de tamanhos.
  \ Com todas = true, refaz também as outras partes do passo 1. Vários pedidos seguidos viram um só.
*/
  editor.refazerTodas = editor.refazerTodas || !!todas;
  if (editor.pedidoMiniaturas) return;
  editor.pedidoMiniaturas = requestAnimationFrame(() => {
    editor.pedidoMiniaturas = 0;
    if (!editorAberto()) return;
    const nomes = editor.refazerTodas ? Object.keys(editor.miniaturasDasPartes) : [editor.parte];
    editor.refazerTodas = false;
    nomes.filter(nome => editor.miniaturasDasPartes[nome]).forEach(nome => fotografarParte(nome, editor.miniaturasDasPartes[nome].folha));
    fotografarNiveis();
    desenharTudo();   // as fotos usaram a folha de montagem como rascunho
  });
}

function fotografarParte(nome, folha) {
/*
  \ SERVE PARA: A miniatura de UMA parte sozinha, recortada bem em volta do desenho.
  \ COMO FUNCIONA: pinta só ela na folha de montagem e procura o menor retângulo com algo pintado. As roupas saem na cor padrão.
*/
  ctxMontagem.clearRect(0, 0, 64, 64);
  pintandoManequim = true;
  if (PARTES[nome].vista) comManequimNormal(() => pintarParte(nome)); else pintarParte(nome);
  pintandoManequim = false;
  const pontos = ctxMontagem.getImageData(0, 0, 64, 64).data;
  let x1 = 64, y1 = 64, x2 = -1, y2 = -1;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (pontos[(y * 64 + x) * 4 + 3]) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
  if (x2 < 0) { folha.width = folha.height = 1; return; }   // peça ainda sem nenhum pixel
  folha.width = x2 - x1 + 1; folha.height = y2 - y1 + 1;
  const ampliar = Math.max(1, Math.floor(44 / Math.max(folha.width, folha.height)));   // número inteiro: os pixels ficam todos do mesmo tamanho
  folha.style.width = folha.width * ampliar + 'px';
  folha.getContext('2d').drawImage(canvasMontagem, -x1, -y1);
}

function fotografarNiveis() {
/*
  \ SERVE PARA: As fotos da fileira de tamanhos: o personagem com a parte aberta em cada nível, todas com o mesmo recorte em volta dela.
  \ É a mesma ideia de renderizarFileira (as miniaturas do painel): guarda o estado, simula cada nível, fotografa e devolve.
*/
  const dona = parteDoTamanho(editor.parte);
  if (!dona || editor.niveisNaTela.length < 2) return;
  const estado = guardarEstadoRapido(), [x1, y1, x2, y2] = caixaDasPartes([parteGuia(editor.parte)]);
  const lado = Math.min(64, Math.max(26, x2 - x1 + 8, y2 - y1 + 8));
  const x = Math.max(0, Math.min(64 - lado, Math.round((x1 + x2 - lado) / 2))), y = Math.max(0, Math.min(64 - lado, Math.round((y1 + y2 - lado) / 2)));
  editor.niveisNaTela.forEach(({ nivel, folha }) => {
    formas[dona] = nivel;
    montarPersonagem();
    folha.width = folha.height = lado;
    folha.getContext('2d').drawImage(canvasMontagem, -x, -y);
  });
  voltarEstadoRapido(estado);
}

function criarEditor() {
/*
  \ SERVE PARA: Montar a tela do modo Desenvolvedor (começa escondida; o botão Desenvolvedor mostra).
  \ ETAPAS:
  \   1. Cria os campos (x, y, largura, altura, busca), a paleta e os botões de ferramenta.
  \   2. Monta as três colunas:
  \      - ESCOLHA A PARTE: o gênero, a busca, as guias e uma miniatura para cada parte;
  \      - DESENHE: os botões de ajuste (cada um abre uma janelinha: função janelinhaDoEditor), as ferramentas, a grade,
  \        as cores e a fileira de tamanhos;
  \      - o personagem (a caixa .palco da página vem para cá: veja alternarDesenvolvedor) e GUARDE O DESENHO.
  \      E as duas janelas: Criar item novo e Como usar (função janelaDoEditor).
  \   3. Liga os eventos: mudar x/y/tamanho e o mouse na grade. O teclado chega por atalhosDoTeclado (interface.js).
  \   4. Abre o busto, no nível em que o personagem já está.
*/
  const painel = $('editor-partes');
  if (!painel) return;
  editor.painel = painel;
  painel.hidden = true;

  Object.assign(editor, {
    matriz: [], selecao: null, digito: 1, letra: LETRA_DO_CORPO, ferramenta: 'pintar', pilhaDesfazer: [], pilhaRefazer: [], arrasteGrade: null,
    solta: null, ultimoPonto: null, janelinhaAberta: null, lugarDaJanelinha: null, eixoSimetria: null, zoomDaGrade: null, digitoPreenche: true,
    celulas: [], cabecalhosColunas: [], cabecalhosLinhas: [], areaCopiada: null, ancoras: {}, ancoraEscolhida: 1,
    parte: 'peito', nivel: '0', niveisNaTela: [], miniaturasDasPartes: {}, verCodigos: false
  });
  /*
    \ parte e nivel   : o que está aberto: a chave em PARTES ('peito') e o nível em texto ('0', '-1').
    \ niveisNaTela    : os botões da fileira de tamanhos.   miniaturasDasPartes: os do passo 1.   verCodigos: mostrar 'Z4' nas células.
    \ matriz          : o desenho em edição (lista de linhas; cada linha é uma lista de pixels em texto: 'Z0' (vazio), 'Z4' (pele) ou 'A4' (letra + tom)).
    \ selecao         : { linha1, coluna1, linha2, coluna2 } ou null (com 'celulas' quando não é um retângulo cheio; veja selecionarCelulas).
    \ ferramenta      : o nome da ferramenta em uso (as chaves de editor.botoesFerramenta).   digito: a cor escolhida na paleta.
    \ digito e letra  : o pincel: o tom (0 a 7) e a letra da área de cor ('' = pele). O pixel pintado é letra + tom (ver pixelEscolhido).
    \ pilhaDesfazer   : fotos da matriz para o Ctrl+Z do editor (pilhaRefazer: para o Ctrl+Y).   arrasteGrade: o que o mouse está arrastando.
    \ solta           : os pixels descolados do desenho (veja soltarSelecao).   ultimoPonto: onde o último traço acabou (Shift+clique).
    \ eixoSimetria    : o x do eixo da simetria (null = o meio da grade).       zoomDaGrade: o lado da célula (null = automático).
    \ digitoPreenche  : se escolher um tom ou uma letra também preenche a seleção (não, quando você escolheu uma ferramenta de pintar depois de selecionar).
    \ celulas e cabecalhos: os quadradinhos da grade na tela.           areaCopiada: o que foi copiado (Ctrl+C).
    \ ancoras         : as âncoras do nível em edição.                  ancoraEscolhida: o número (1 a 9) da ferramenta Âncora.
  */

  // 1. campos
  const campoNumero = (valor, extras) => criarElemento('input', Object.assign({ type: 'number', value: valor, className: 'campo-curto' }, extras || {}));
  editor.campoBusca = criarElemento('input', { type: 'search', placeholder: 'Buscar parte ou item…', className: 'editor-busca', ariaLabel: 'Buscar parte ou item' });
  editor.filtroGuia = 'corpo';
  editor.faixaGuias = criarElemento('div', { className: 'abas editor-guias', role: 'tablist', ariaLabel: 'Filtrar por guia' });
  editor.caixaPartes = criarElemento('div', { className: 'ed-partes' });
  montarFiltroDoEditor();
  editor.fileiraNiveis = criarElemento('div', { className: 'ed-niveis' });
  editor.campoX = campoNumero(0);
  editor.campoY = campoNumero(0);
  editor.campoLargura = campoNumero(1, { min: 1, max: 64 });
  editor.campoAltura = campoNumero(1, { min: 1, max: 64 });
  editor.caixaColarSemZero = criarElemento('input', { type: 'checkbox', checked: false });
  editor.destacar = true;     // pinta o retângulo verde da parte em edição no quadro (botão com o olho)
  editor.verAncoras = true;   // mostra as âncoras da parte em edição no quadro (botão com o alvo)

  editor.paleta = criarElemento('div', { className: 'ed-tons' });
  editor.botoesPaleta = [];
  for (let digito = 0; digito <= 7; digito++) {
    const botao = criarElemento('button', { type: 'button', className: 'paleta-botao', textContent: String(digito), title: digito === 0 ? 'Vazio (transparente). Atalho: 0' : PALETA[digito] });
    if (digito === 0) botao.classList.add('vazio');
    else { botao.style.backgroundColor = PALETA[digito]; botao.style.color = digito <= 3 ? '#ffffff' : '#000000'; }
    botao.onclick = () => { editor.digito = digito; marcarFerramentas(); };
    editor.paleta.append(botao);
    editor.botoesPaleta.push(botao);
  }
  editor.botoesLetra = LETRAS_DO_EDITOR.map(letra => {
    const botaoLetra = criarElemento('button', { type: 'button', className: 'ed-letra' }, [criarElemento('i'), criarElemento('span')]);   // a cor e o nome: veja pintarPaletaDoEditor
    botaoLetra.onclick = () => { editor.letra = letra; marcarFerramentas(); if (editor.selecao && editor.digitoPreenche) preencherSelecao(pixelEscolhido()); };
    return botaoLetra;
  });

  editor.opacidades = {};     // e um campo de opacidade (%) para cada letra: o 'alfa' da área
  editor.coresDeOrigem = {};   // um seletor de cor para cada letra: a cor de ORIGEM (o 'padrao' no código) da área naquela parte
  editor.caixaCoresDeOrigem = criarElemento('div', { className: 'editor-origens' });   // fica na janelinha 'Cores de origem'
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
  const botaoComNome = (icone, nome, tecla, dica, acao) => {
    // Um botão da coluna de ferramentas: o ícone, o nome e a tecla de atalho. A explicação aparece ao passar o mouse.
    const botaoNovo = criarElemento('button', { type: 'button', className: 'ed-ferramenta', title: dica, innerHTML: iconeSvg(ICONES_BOTOES[icone]), onclick: acao });
    botaoNovo.append(criarElemento('span', { textContent: nome }));
    if (tecla) botaoNovo.append(criarElemento('kbd', { textContent: tecla }));
    return botaoNovo;
  };
  const ferramenta = (id, icone, nome, tecla, dica) => botaoComNome(icone, nome, tecla, dica, () => escolherFerramenta(id));
  editor.botoesFerramenta = {
    pintar: ferramenta('pintar', 'pincel', 'Pintar', 'B', 'Clique ou arraste na grade. Shift+clique faz uma linha desde o último ponto'),
    borracha: ferramenta('borracha', 'borracha', 'Borracha', 'E', 'Apaga os pixels'),
    balde: ferramenta('balde', 'balde', 'Balde', 'G', 'Enche a área da mesma cor'),
    sombrear: ferramenta('sombrear', 'sombrear', 'Sombrear', 'S', 'Escurece 1 tom por traço, sem trocar a cor. Com Shift, clareia'),
    contagotas: ferramenta('contagotas', 'contagotas', 'Pegar cor', 'I', 'Pega a cor da célula. O botão direito e o Alt+clique também pegam'),
    linha: ferramenta('linha', 'linha', 'Linha', 'L', 'Arraste de uma ponta à outra. Com Shift, reta ou em diagonal'),
    retangulo: ferramenta('retangulo', 'retangulo', 'Retângulo', 'U', 'Arraste de um canto ao outro. Com Shift, quadrado'),
    elipse: ferramenta('elipse', 'elipse', 'Elipse', '⇧U', 'Arraste de um canto ao outro. Com Shift, círculo'),
    selecionar: ferramenta('selecionar', 'selecao', 'Selecionar', 'M', 'Arraste para marcar um retângulo. Shift soma, Alt tira. Arrastar dentro da seleção move'),
    varinha: ferramenta('varinha', 'varinha', 'Varinha', 'W', 'Seleciona a área da mesma cor. Shift soma, Alt tira'),
    mover: ferramenta('mover', 'mover', 'Mover', 'V', 'Arrasta a seleção ou, sem seleção, a parte inteira. As setas movem 1 pixel'),
    ancora: ferramenta('ancora', 'ancora', 'Pôr na grade', '', 'Depois, clique numa célula da grade: a âncora escolhida vai para ela'),
    elastica: ferramenta('elastica', 'elastica', 'Marcar na grade', '', 'Depois, clique nas linhas da grade para marcar ou desmarcar')
  };
  editor.seletorEstilo = criarElemento('select', { title: 'Qual estilo da parte o editor abre (Natural = os desenhos de sempre). Só nas partes com tamanho e estilo.', onchange: escolherEstiloDoEditor });
  // as opções são montadas por atualizarSeletorEstilo, a cada parte aberta
  editor.botoesVisao = {
    destacar: botao('Destacar a parte', () => alternarVisao('destacar'), 'O retângulo verde mostra no personagem onde fica a parte aberta'),
    verAncoras: botao('Ver encaixes', () => alternarVisao('verAncoras'), 'Mostra no personagem os pontos coloridos de encaixe (âncoras) da parte')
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
  editor.textoSelecao = criarElemento('span');
  editor.textoAviso = criarElemento('div', { className: 'ed-aviso', role: 'status' });   // as respostas dos botões: aparecem em cima da grade e somem (avisarNoEditor)
  editor.textoDetalhes = criarElemento('p', { className: 'editor-dica' });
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

  // 2. a montagem da tela
  const rotulo = (texto, campo) => criarElemento('label', { className: 'editor-rotulo' }, [document.createTextNode(texto + ' '), campo]);
  const linha = filhos => criarElemento('div', { className: 'editor-linha' }, filhos);
  const campoTamanho = (texto, campo) => criarElemento('label', { className: 'editor-campo' }, [criarElemento('span', { textContent: texto }), campo]);
  const dica = texto => criarElemento('p', { className: 'editor-dica', textContent: texto });
  const passo = (numero, texto) => criarElemento('h2', { className: 'ed-passo' }, [criarElemento('em', { textContent: numero }), texto]);
  const cartao = (classe, filhos) => criarElemento('section', { className: 'ed-cartao ' + classe }, filhos);

  editor.botoesSexo = SEXOS.map(sexo => criarElemento('button', { type: 'button', textContent: sexo.rotulo, onclick: () => definirSexo(sexo.id), title: 'Desenhar no corpo ' + sexo.rotulo.toLowerCase() }));
  editor.caixaSexo = criarElemento('div', { className: 'ed-sexo', role: 'group', ariaLabel: 'Corpo-base' }, editor.botoesSexo);
  const colunaEscolher = cartao('ed-escolher', [passo('1', 'Escolha a parte'), editor.campoBusca, editor.caixaSexo, editor.faixaGuias, editor.caixaPartes]);

  editor.nomeDaParte = criarElemento('span');
  editor.barraDaSelecao = criarElemento('div', { className: 'ed-selecao', hidden: true }, [   // aparece embaixo da grade quando há algo selecionado
    editor.textoSelecao,
    botao('Preencher', () => preencherSelecao(pixelEscolhido()), 'Pinta a seleção com a cor escolhida'),
    botao('Apagar', () => preencherSelecao(editor.letra + '0'), 'Deixa a seleção vazia. Atalho: Delete'),
    botao('Copiar', () => copiarSelecao(false), 'Atalho: Ctrl+C'),
    botao('Recortar', () => copiarSelecao(true), 'Copia e apaga. Atalho: Ctrl+X'),
    botao('Colar', colarSelecao, 'Cola no canto de cima da seleção. Atalho: Ctrl+V'),
    botao('Tirar seleção', tirarSelecao, 'Atalho: Esc')
  ]);
  const doDesenho = ['pintar', 'borracha', 'balde', 'sombrear', 'contagotas', 'linha', 'retangulo', 'elipse'], daSelecao = ['selecionar', 'varinha', 'mover'];
  editor.palcoDaGrade = criarElemento('div', { className: 'ed-grade' }, [criarElemento('div', { className: 'editor-caixa' }, [editor.grade]), editor.textoAviso, editor.barraDaSelecao]);
  editor.tituloNiveis = criarElemento('b');
  editor.caixaNiveis = criarElemento('div', { className: 'ed-tamanhos' }, [editor.tituloNiveis, editor.fileiraNiveis]);
  editor.seletorComprimento = criarElemento('select', { title: 'Estica ou encolhe a parte no personagem, para conferir as linhas marcadas',
    onchange: () => definirComprimento(grupoDaParte(parteGuia(editor.parte)).partes, Number(editor.seletorComprimento.value)) },
    NIVEIS.map(nivel => criarElemento('option', { value: String(nivel), textContent: comSinal(nivel) })));
  editor.testeDoComprimento = rotulo('Testar o comprimento', editor.seletorComprimento);
  editor.janelinhas = {};      // as janelinhas de ajuste, pelo nome
  editor.botoesDeAjuste = {};  // o botão que abre cada uma
  const ajuste = (id, icone, nome, titulo, explicacao, conteudo) => {
    // Um botão de ajuste e a janelinha dele. O botão fica aceso enquanto ela está aberta.
    const botaoNovo = criarElemento('button', { type: 'button', className: 'ed-ajuste', title: explicacao, innerHTML: iconeSvg(ICONES_BOTOES[icone]), onclick: () => alternarJanelinha(id) }, [criarElemento('span', { textContent: nome })]);
    botaoNovo.setAttribute('aria-expanded', 'false');
    editor.botoesDeAjuste[id] = botaoNovo;
    editor.janelinhas[id] = janelinhaDoEditor(titulo, [dica(explicacao), ...conteudo]);
    return botaoNovo;
  };
  const barraDeAjustes = criarElemento('div', { className: 'ed-ajustes', role: 'group', ariaLabel: 'Ajustes da parte' }, [
    ajuste('posicao', 'medidas', 'Posição', 'Posição e tamanho', 'Onde a parte fica no personagem e o tamanho da grade dela.', [
      criarElemento('div', { className: 'editor-campos' }, [campoTamanho('x', editor.campoX), campoTamanho('y', editor.campoY),
        campoTamanho('Largura', editor.campoLargura), campoTamanho('Altura', editor.campoAltura)]),
      linha([botao('Cortar vazio', cortarVazio, 'Tira as linhas e colunas vazias das bordas')]),
      editor.textoDetalhes
    ]),
    ajuste('linhas', 'linhasColunas', 'Linhas', 'Linhas e colunas', 'Selecione na grade (ou clique no número da linha ou da coluna) e escolha o que fazer.', [
      linha([botao('+ Linha acima', () => inserir('linha', true)), botao('+ Linha abaixo', () => inserir('linha', false)),
        botao('+ Coluna à esq.', () => inserir('coluna', true)), botao('+ Coluna à dir.', () => inserir('coluna', false))]),
      linha([botao('Excluir linhas', excluirLinhas, 'Remove da grade as linhas selecionadas'), botao('Excluir colunas', excluirColunas, 'Remove da grade as colunas selecionadas')]),
      linha([rotulo('Ao colar, o vazio não apaga', editor.caixaColarSemZero)])
    ]),
    ajuste('ancoras', 'ancora', 'Âncoras', 'Âncoras (encaixes)', 'Os pontos em que uma parte se prende na outra. Escolha o número e clique na grade.', [
      linha([editor.seletorAncora, editor.campoNomeAncora]),
      linha([editor.botoesFerramenta.ancora, botao('Remover âncora', removerAncora, 'Tira a âncora escolhida deste nível (o nível passa a usar a do nível 0)')]),
      editor.textoAncora
    ]),
    ajuste('elasticas', 'elastica', 'Elásticas', 'Linhas elásticas', 'As linhas que se repetem ou somem quando a parte estica ou encolhe. Clique nelas na grade.', [
      linha([rotulo('Lista', editor.seletorListaElastica)]),
      linha([editor.botoesFerramenta.elastica, botao('Limpar lista', limparElasticas, 'Tira todas as linhas elásticas da lista escolhida')]),
      editor.testeDoComprimento
    ]),
    ajuste('cores', 'gota', 'Cores', 'Cores de origem', 'A cor e a opacidade (%) de cada letra nesta parte, quando o usuário ainda não escolheu outra.', [editor.caixaCoresDeOrigem])
  ]);
  const colunaDesenhar = cartao('ed-desenhar', [
    criarElemento('div', { className: 'ed-titulo' }, [passo('2', editor.nomeDaParte), barraDeAjustes, editor.seletorEstilo]),
    criarElemento('div', { className: 'ed-ferramentas', role: 'toolbar', ariaLabel: 'Ferramentas de desenho' }, [
      criarElemento('small', { textContent: 'Desenhar' }), ...doDesenho.map(id => editor.botoesFerramenta[id]),
      criarElemento('small', { textContent: 'Selecionar e mover' }), ...daSelecao.map(id => editor.botoesFerramenta[id]),
      botaoComNome('espelharH', 'Espelhar', '⇧H', 'Troca o lado esquerdo com o direito (na seleção ou na parte toda)', () => transformarDesenho('horizontal')),
      botaoComNome('espelharV', 'Inverter', '⇧V', 'Vira de cabeça para baixo (a seleção ou a parte toda)', () => transformarDesenho('vertical')),
      botaoComNome('girar90', 'Girar', '', 'Gira 90 graus (a seleção ou a parte toda)', () => transformarDesenho('girar'))
    ]),
    criarElemento('div', { className: 'ed-mesa' }, [criarOpcoesDasFerramentas(botaoIcone), editor.palcoDaGrade]),
    criarElemento('div', { className: 'ed-cores' }, [criarElemento('b', { textContent: 'Tom' }), editor.paleta,
      criarElemento('div', { className: 'ed-letras' }, [criarElemento('b', { textContent: 'Pinta com' }), ...editor.botoesLetra])]),
    editor.caixaNiveis
  ]);

  editor.lugarDoPalco = criarElemento('div');
  editor.textoOndeColar = criarElemento('p', { className: 'editor-dica' });
  editor.detalhesCodigo = criarElemento('details', { className: 'ed-codigo' }, [criarElemento('summary', { textContent: 'Ver o código' }), editor.campoCodigo]);
  editor.botaoCopiarVista = botao('Copiar a vista inteira', copiarVista, 'Copia o código de todas as partes desta vista, já com os seus retoques, para colar no vistas.js');
  const colunaLado = criarElemento('div', { className: 'ed-lado' }, [
    cartao('ed-personagem', [criarElemento('h2', { className: 'ed-passo', textContent: 'Como está ficando' }), editor.lugarDoPalco,
      dica('Clique numa parte do personagem para abri-la.'), criarElemento('div', { className: 'editor-linha ed-centro' }, Object.values(editor.botoesVisao))]),
    cartao('ed-guardar', [passo('3', 'Guarde o desenho'),
      criarElemento('button', { type: 'button', className: 'ed-copiar', textContent: 'Copiar o código', onclick: () => copiarCodigo(editor.campoCodigo.value) }),
      editor.textoOndeColar, dica('O que você pinta vale só nesta aba até copiar.'),
      linha([editor.botaoCopiarVista, botao('Voltar ao original', restaurarNivel, 'Descarta o que foi pintado neste desenho e volta ao que está no código')]),
      editor.detalhesCodigo])
  ]);

  editor.janelaCriar = janelaDoEditor('Criar item novo', [
    dica('Uma roupa, um cabelo ou um acessório. Depois de criar, a primeira peça abre na grade.'),
    criarElemento('div', { className: 'editor-formulario' }, [
      campoTamanho('Nome', editor.criar.nome), campoTamanho('Guia', editor.criar.guia), campoTamanho('Tipo', editor.criar.tipo),
      campoTamanho('Etiquetas (para a busca)', editor.criar.etiquetas), campoTamanho('Veste (Ctrl+clique: várias)', editor.criar.veste),
      criarElemento('div', {}, [campoTamanho('Gênero da roupa', editor.criar.genero), campoTamanho('Camada', editor.criar.camada)])
    ]),
    linha([rotulo('Já começar com a forma do corpo, na cor A', editor.criar.cobre)]),
    linha([criarElemento('span', { textContent: 'Com a forma do corpo, cobrir' }), editor.criar.faixaDe, editor.criar.faixaLinhas, dica('linhas')]),
    linha([criarElemento('span', { textContent: 'Sem ela, grade vazia de' }), editor.criar.largura, criarElemento('span', { textContent: 'x' }), editor.criar.altura]),
    linha([editor.criar.botao, editor.criar.aviso])
  ]);
  editor.janelaAjuda = janelaDoEditor('Como usar', [
    criarElemento('ol', { className: 'ed-ajuda' }, [
      'Escolha a parte: clique numa miniatura à esquerda ou direto no personagem.',
      'Desenhe: escolha um tom e pinte na grade. O personagem muda na hora. Embaixo, escolha o tamanho da parte: cada um tem o seu desenho.',
      'Guarde: clique em Copiar o código e cole no arquivo indicado. O código é só do desenho aberto: repita em cada parte e tamanho que você mudar.'
    ].map(texto => criarElemento('li', { textContent: texto }))),
    dica('Errou? Use Desfazer. Os botões em cima da grade (Posição, Linhas, Âncoras, Elásticas e Cores) abrem janelinhas de ajuste, que você pode arrastar pelo título.'),
    criarElemento('h3', { textContent: 'Atalhos' }),
    criarElemento('dl', { className: 'editor-atalhos' }, ATALHOS_DO_EDITOR.flatMap(([teclas, efeito]) => [criarElemento('dt', { textContent: teclas }), criarElemento('dd', { textContent: efeito })]))
  ]);
  painel.append(colunaEscolher, colunaDesenhar, colunaLado, ...Object.values(editor.janelinhas), editor.janelaCriar, editor.janelaAjuda);
  editor.colunaLado = colunaLado;

  // os botões do topo da página, no lugar dos do criador
  const botaoDoTopo = (icone, texto, titulo, acao, classe) => {
    const botaoNovo = criarElemento('button', { type: 'button', className: 'bt ' + (classe || ''), title: titulo, onclick: acao }, [criarElemento('span', { textContent: texto })]);
    if (icone) porIcone(botaoNovo, icone);
    return botaoNovo;
  };
  $('acoesDev').append(
    botaoDoTopo('mais', 'Criar item novo', 'Criar uma roupa, um cabelo ou um acessório', () => editor.janelaCriar.showModal()),
    botaoDoTopo('', '? Como usar', 'Os 3 passos e os atalhos', () => editor.janelaAjuda.showModal()),
    botaoDoTopo('desfazer', 'Desfazer', 'Volta a última mudança no desenho (Ctrl+Z)', desfazerEditor),
    botaoDoTopo('refazer', 'Refazer', 'Põe de volta o que foi desfeito (Ctrl+Y)', refazerEditor),
    botaoDoTopo('', 'Sair', 'Volta ao criador de personagem', alternarDesenvolvedor, 'ed-sair'));

  // 3. eventos
  editor.campoBusca.oninput = atualizarListaDoEditor;
  editor.campoX.oninput = () => { editor.solta = null; renderizarGrade(); aplicarMatriz(true); };
  editor.campoY.oninput = () => { editor.solta = null; renderizarGrade(); aplicarMatriz(true); };
  editor.campoLargura.onchange = redimensionar;
  editor.campoAltura.onchange = redimensionar;

  editor.grade.addEventListener('mousedown', aoApertarNaGrade);
  editor.grade.addEventListener('mouseover', aoPassarNaGrade);
  editor.grade.addEventListener('contextmenu', evento => {   // botão direito: pega a cor da célula
    const celula = evento.target.closest('[data-tipo="celula"]');
    if (celula) { evento.preventDefault(); pegarCor(+celula.dataset.linha, +celula.dataset.coluna); }
  });
  document.addEventListener('mouseup', aoSoltarNaGrade);
  const caixaDaGrade = editor.grade.parentElement;
  document.addEventListener('mousemove', evento => {   // botão do meio: arrasta a vista da grade
    const arraste = editor.arrasteGrade;
    if (!arraste || arraste.tipo !== 'vista') return;
    caixaDaGrade.scrollLeft -= evento.clientX - arraste.x;
    caixaDaGrade.scrollTop -= evento.clientY - arraste.y;
    arraste.x = evento.clientX; arraste.y = evento.clientY;
  });
  caixaDaGrade.addEventListener('wheel', evento => {   // Ctrl+rodinha: zoom da grade (passive: false deixa impedir o zoom da página)
    if (!evento.ctrlKey && !evento.metaKey) return;
    evento.preventDefault();
    if (!editor.arrasteGrade) mudarZoomDaGrade(evento.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  ligarCliqueNoPersonagem();
  new ResizeObserver(() => {   // a janela mudou de tamanho: a grade automática volta a caber
    posicionarJanelinha();
    if (editorAberto() && !editor.zoomDaGrade && !editor.arrasteGrade) renderizarGrade();
  }).observe(editor.palcoDaGrade);

  // 4. começa no nível atual da parte
  editor.nivel = String(nivelEmUso(editor.parte));
  carregarMatriz();
  criarBarraDeVistas();
}


// ---------- Girar o personagem (0-07-001) ----------

function criarBarraDeVistas() {
/*
  \ SERVE PARA: Montar a barra de girar, embaixo do quadro (a caixa <div id="barraVistas">, que só aparece no modo Desenvolvedor).
  \ Ela tem: girar para um lado, a lista das 8 vistas (VISTAS), girar para o outro lado e um aviso.
*/
  const girar = passo => definirVista(VISTAS[(VISTAS.indexOf(vistaAtual) + passo + VISTAS.length) % VISTAS.length]);
  const botaoGirar = (icone, dica, passo) => criarElemento('button', { type: 'button', className: 'bt bt-icone', title: dica, ariaLabel: dica, innerHTML: iconeSvg(ICONES_BOTOES[icone]), onclick: () => girar(passo) });
  editor.seletorVista = criarElemento('select', { ariaLabel: 'Vista do personagem', onchange: () => definirVista(VISTAS[editor.seletorVista.selectedIndex]) },
    VISTAS.map(vista => criarElemento('option', { value: vista.id, textContent: vista.nome })));
  editor.avisoVista = criarElemento('p', { className: 'aviso-vista', role: 'status' });
  $('barraVistas').append(botaoGirar('girarEsq', 'Girar para a esquerda', -1), editor.seletorVista, botaoGirar('girarDir', 'Girar para a direita', 1), editor.avisoVista);
  editor.botaoCopiarVista.hidden = true;   // só aparece nas vistas novas (definirVista)
}

function definirVista(vista) {
/*
  \ SERVE PARA: Virar o personagem para uma das VISTAS e mostrar no editor os desenhos dela.
  \ COMO FUNCIONA: se os desenhos vêm de outra vista, refaz as miniaturas do passo 1 e abre a mesma parte na vista nova.
  \ A vista não entra no histórico nem na memória do navegador: ao abrir a página, o personagem está na vista de sempre.
*/
  const desenhosDeAntes = vistaDosDesenhos();
  vistaAtual = vista;
  if (vistaDosDesenhos() !== desenhosDeAntes) {
    const nomes = entradasDoEditor().map(entrada => entrada.id);
    editor.campoBusca.value = '';
    montarFiltroDoEditor();
    abrirParte(nomes.find(nome => parteOriginal(nome) === parteOriginal(parteGuia(editor.parte))) || nomes[0]);   // a mesma parte, na outra vista
  }
  const origem = VISTAS.find(outra => outra.id === vista.espelhoDe);
  editor.seletorVista.value = vista.id;
  editor.botaoCopiarVista.hidden = vistaDosDesenhos() === VISTAS[0].id;
  editor.avisoVista.textContent = vista === VISTAS[0] ? ''
    : 'Rascunho: manequim masculino normal, sem roupa.' + (origem ? ' Esta vista é o espelho da ' + origem.nome + ': o que você pintar muda as duas.' : '');
  aplicarMatriz(false);   // refaz o retângulo verde e redesenha o quadro
}

function codigoDaVista(idVista) {
/* \ SERVE PARA: O texto de uma vista inteira, no formato do vistas.js: todas as partes, com o z e os níveis (já com o que foi pintado). */
  const partes = Object.keys(PARTES).filter(nome => PARTES[nome].vista === idVista).map(nome => {
    const parte = PARTES[nome];
    const niveis = Object.keys(parte.niveis).map(nivel => codigoDoNivel(nivel, parte.niveis[nivel], '        ')).join(',\n');
    return '    ' + parte.original + ': {\n      z: ' + parte.z + ',\n      niveis: {\n' + niveis + '\n      }\n    }';
  });
  return '  ' + idVista + ': {\n' + partes.join(',\n') + '\n  }';
}

function copiarVista() {
/* \ SERVE PARA: O botão 'Copiar a vista': copia o código da vista inteira. No vistas.js, ele entra no lugar da vista antiga. */
  copiarCodigo(codigoDaVista(vistaDosDesenhos()));
}

const FERRAMENTA_DA_JANELINHA = { ancoras: 'ancora', elasticas: 'elastica' };
/* \ SERVE PARA: As janelinhas que usam a grade. Ao abrir, a ferramenta dela já liga; ao fechar, volta a ser Pintar. */

function janelinhaDoEditor(titulo, conteudo) {
/*
  \ SERVE PARA: Uma janelinha de ajuste (Posição, Linhas, Âncoras...). Diferente de janelaDoEditor, ela não trava a tela:
  \ dá para pintar e clicar na grade com ela aberta.
  \ ETAPAS:
  \   1. Cria a caixa com o título, o botão Fechar e os controles (começa escondida).
  \   2. Arrastar pelo título muda a janelinha de lugar. O lugar vale para todas (editor.lugarDaJanelinha), até sair da página.
  \   3. A tecla Esc fecha, mesmo com o cursor num campo dela.
*/
  const cabecalho = criarElemento('header', {}, [criarElemento('h3', { textContent: titulo }), criarElemento('button', { type: 'button', textContent: 'Fechar', onclick: () => fecharJanelinha() })]);
  const janelinha = criarElemento('section', { className: 'ed-janelinha', hidden: true, ariaLabel: titulo }, [cabecalho, ...conteudo]);
  cabecalho.addEventListener('pointerdown', evento => {
    if (evento.target.closest('button')) return;
    const caixa = janelinha.getBoundingClientRect(), dx = evento.clientX - caixa.left, dy = evento.clientY - caixa.top;
    const arrastar = movimento => { editor.lugarDaJanelinha = { x: movimento.clientX - dx, y: movimento.clientY - dy }; posicionarJanelinha(); };
    const soltar = () => { cabecalho.removeEventListener('pointermove', arrastar); };
    cabecalho.setPointerCapture(evento.pointerId);   // o título continua recebendo o movimento, mesmo se o mouse sair dele
    cabecalho.addEventListener('pointermove', arrastar);
    cabecalho.addEventListener('pointerup', soltar, { once: true });
    cabecalho.addEventListener('pointercancel', soltar, { once: true });
  });
  janelinha.addEventListener('keydown', evento => { if (evento.key === 'Escape') { evento.stopPropagation(); fecharJanelinha(); } });
  return janelinha;
}

function alternarJanelinha(id) {
/* \ SERVE PARA: Os botões de ajuste em cima da grade: abre a janelinha (fechando a que estiver aberta) ou, se já era ela, fecha. */
  const eraEla = editor.janelinhaAberta === id;
  fecharJanelinha();
  if (eraEla) return;
  editor.janelinhaAberta = id;
  editor.janelinhas[id].hidden = false;
  editor.botoesDeAjuste[id].setAttribute('aria-expanded', 'true');
  if (FERRAMENTA_DA_JANELINHA[id]) escolherFerramenta(FERRAMENTA_DA_JANELINHA[id]);
  posicionarJanelinha();
}

function fecharJanelinha() {
/* \ SERVE PARA: Fechar a janelinha aberta, se houver. Se a ferramenta dela estava ligada, volta a ser Pintar (senão ficaria ligada sem ninguém ver). */
  const id = editor.janelinhaAberta;
  if (!id) return;
  editor.janelinhaAberta = null;
  editor.janelinhas[id].hidden = true;
  editor.botoesDeAjuste[id].setAttribute('aria-expanded', 'false');
  if (FERRAMENTA_DA_JANELINHA[id] === editor.ferramenta) escolherFerramenta('pintar');
}

function posicionarJanelinha() {
/*
  \ SERVE PARA: Pôr a janelinha aberta no lugar, sempre inteira dentro da tela.
  \ COMO FUNCIONA: se ela já foi arrastada, usa aquele lugar. Se não, fica embaixo do personagem, na coluna da direita,
  \ para não cobrir a grade nem o personagem. Em tela estreita (uma coluna só), abre embaixo do botão dela.
*/
  const id = editor.janelinhaAberta;
  if (!id) return;
  const janelinha = editor.janelinhas[id], coluna = editor.colunaLado.getBoundingClientRect(), botao = editor.botoesDeAjuste[id].getBoundingClientRect();
  const umaColuna = coluna.left < botao.left;
  janelinha.style.width = (umaColuna ? 340 : coluna.width) + 'px';
  const lugar = editor.lugarDaJanelinha || (umaColuna ? { x: botao.left, y: botao.bottom + 8 }
    : { x: coluna.left, y: editor.colunaLado.querySelector('.ed-guardar').getBoundingClientRect().top });
  janelinha.style.left = Math.max(8, Math.min(lugar.x, window.innerWidth - janelinha.offsetWidth - 8)) + 'px';
  janelinha.style.top = Math.max(8, Math.min(lugar.y, window.innerHeight - janelinha.offsetHeight - 8)) + 'px';
}

function janelaDoEditor(titulo, conteudo) {
/*
  \ SERVE PARA: Uma janela por cima da tela (Criar item novo, Como usar).
  \ COMO FUNCIONA: usa a etiqueta <dialog> do HTML: showModal() abre, a tecla Esc fecha, e o resto da página espera.
  \ Clicar fora da caixa também fecha (o clique no fundo escuro chega como clique no próprio <dialog>).
*/
  const janela = criarElemento('dialog', { className: 'ed-janela' }, [
    criarElemento('div', { className: 'ed-janela-caixa' }, [
      criarElemento('header', {}, [criarElemento('h2', { textContent: titulo }), criarElemento('button', { type: 'button', textContent: 'Fechar', onclick: () => janela.close() })]),
      ...conteudo
    ])
  ]);
  janela.addEventListener('mousedown', evento => { if (evento.target === janela) janela.close(); });
  return janela;
}

function avisarNoEditor(texto) {
/* \ SERVE PARA: Mostrar uma resposta curta em cima da grade ('Código copiado.'). Some sozinha em 4 segundos. */
  editor.textoAviso.textContent = texto;
  clearTimeout(editor.timerAviso);
  editor.timerAviso = setTimeout(() => { editor.textoAviso.textContent = ''; }, 4000);
}

function atalhosDoEditor(evento) {
/*
  \ SERVE PARA: As teclas do modo Desenvolvedor (quem chama é atalhosDoTeclado, no interface.js). Não agem num campo nem com uma janela aberta. A lista para ler está em ATALHOS_DO_EDITOR.
  \ Enquanto o mouse arrasta algo na grade, as teclas esperam.
*/
  if (/^(SELECT|TEXTAREA)$/.test(evento.target.tagName) || (evento.target.tagName === 'INPUT' && evento.target.type !== 'checkbox')) return;
  if (editor.arrasteGrade || editor.painel.querySelector('dialog[open]')) return;
  const ctrl = evento.ctrlKey || evento.metaKey, tecla = evento.key.toLowerCase(), shift = evento.shiftKey;
  const setas = { arrowup: [-1, 0], arrowdown: [1, 0], arrowleft: [0, -1], arrowright: [0, 1] };
  const agir = acao => { evento.preventDefault(); acao(); };   // preventDefault: o navegador não faz o atalho dele (ex.: Ctrl+D = favoritos)
  if (ctrl && tecla === 'z') agir(shift ? refazerEditor : desfazerEditor);
  else if (ctrl && tecla === 'y') agir(refazerEditor);
  else if (ctrl && tecla === 'a') agir(selecionarTudo);
  else if (ctrl && tecla === 'd') agir(tirarSelecao);
  else if (ctrl && tecla === 'c') agir(() => copiarSelecao(false));
  else if (ctrl && tecla === 'x') agir(() => copiarSelecao(true));
  else if (ctrl && tecla === 'v') agir(colarSelecao);
  else if (ctrl || evento.altKey) return;
  else if (tecla === 'escape') { if (editor.janelinhaAberta) fecharJanelinha(); else tirarSelecao(); }
  else if (/^[0-7]$/.test(tecla)) { editor.digito = Number(tecla); marcarFerramentas(); if (editor.selecao && editor.digitoPreenche) preencherSelecao(pixelEscolhido()); }
  else if (tecla === 'delete' || tecla === 'backspace') agir(() => preencherSelecao(editor.letra + '0'));
  else if (setas[tecla] && (editor.selecao || editor.ferramenta === 'mover')) agir(() => moverComSetas(setas[tecla][0] * (shift ? 4 : 1), setas[tecla][1] * (shift ? 4 : 1)));
  else if (tecla === '+' || tecla === '=') mudarTamanhoDoPincel(1);
  else if (tecla === '-') mudarTamanhoDoPincel(-1);
  else if (shift && tecla === 'h') transformarDesenho('horizontal');
  else if (shift && tecla === 'v') transformarDesenho('vertical');
  else if (shift && tecla === 'u') escolherFerramenta('elipse');
  else if (!shift && TECLAS_DAS_FERRAMENTAS[tecla]) escolherFerramenta(TECLAS_DAS_FERRAMENTAS[tecla]);
}

function escolherFerramenta(nome) {
/*
  \ SERVE PARA: Trocar a ferramenta do editor (as chaves de editor.botoesFerramenta). 
  \ Ao escolher uma que pinta, os tons e as letras param de preencher a seleção que já existe: servem só para escolher a cor.
*/
  editor.ferramenta = nome;
  if (nome === 'balde' || FERRAMENTAS_DE_TRACO.includes(nome)) editor.digitoPreenche = false;
  marcarFerramentas();
}

function marcarFerramentas() {
/* \ SERVE PARA: Acender o dígito escolhido na paleta, o botão da ferramenta ativa e os botões de "ver" que estão ligados. */
  editor.botoesPaleta.forEach((botao, digito) => botao.classList.toggle('ativo', digito === editor.digito));
  editor.botoesLetra.forEach((botao, i) => botao.classList.toggle('ativo', LETRAS_DO_EDITOR[i] === editor.letra));
  pintarPaletaDoEditor();
  atualizarOpcoes();
  editor.grade.dataset.ferramenta = editor.ferramenta;   // o CSS troca o desenho do cursor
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
  \ SERVE PARA: Os dois botões embaixo do personagem: 'destacar' (retângulo verde da parte no quadro)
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
  const parte = PARTES[editor.parte];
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
  const nome = editor.parte, parte = PARTES[nome];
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
/*
  \ SERVE PARA: Mostrar nos botões de tom as cores da letra escolhida (Z: a pele; A a D: a cor da área) para a parte aberta,
  \ e nos botões 'Pinta com' a cor e o nome de cada área ('Pele', 'Cor da calça'...).
  \ Só aparecem as áreas que a parte já tem e mais uma, com '+', para começar uma cor nova.
*/
  if (!editor.botoesPaleta || !editor.parte) return;
  const paleta = paletaDaParte(editor.parte, editor.letra);
  editor.botoesPaleta.forEach((botao, digito) => { if (digito > 0) { botao.style.backgroundColor = paleta[digito]; botao.title = 'Tom ' + digito + ' (' + editor.letra + digito + '). Atalho: ' + digito; } });
  const cores = PARTES[editor.parte].cores || {}, proxima = LETRAS_DE_COR.find(letra => !cores[letra]);
  editor.botoesLetra.forEach((botao, i) => {
    const letra = LETRAS_DO_EDITOR[i], doCorpo = letra === LETRA_DO_CORPO, existe = doCorpo || cores[letra];
    botao.hidden = !existe && letra !== proxima && letra !== editor.letra;
    botao.classList.toggle('nova', !existe);
    botao.firstChild.style.backgroundColor = existe ? paletaDaParte(editor.parte, letra)[5] : '';
    botao.lastChild.textContent = doCorpo ? 'Pele' : cores[letra] ? cores[letra].rotulo : '+ Cor ' + letra;
    botao.title = doCorpo ? 'Letra Z: segue a cor da pele do personagem' : 'Letra ' + letra + (existe ? ': o usuário pode trocar esta cor' : ': uma cor nova nesta parte. Escolha a cor no botão Cores, em cima da grade');
  });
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
  celula.style.backgroundColor = silhueta ? corDoPixel(editor.parte, silhueta) : digito === 0 ? '' : corDoPixel(editor.parte, pixel);
  celula.style.color = digito === 0 ? '#777777' : (digito <= 3 ? '#ffffff' : '#000000');
}

function pixelDaSilhueta(linha, coluna) {
/*
  \ SERVE PARA: O pixel da silhueta que fica por baixo de uma célula da grade, quando a peça aberta tem 'cobre'. Ex.: 'A4'.
  \ COMO FUNCIONA: acha o desenho da parte do corpo (no nível do editor), sem as marcas da pele (corpoSemMarcas), e lê o pixel que cai no mesmo ponto do plano 64x64.
  \ DEVOLVE: o pixel com a letra da área, ou null (a parte não é uma peça com 'cobre', ou ali o corpo está vazio).
*/
  const parte = PARTES[editor.parte];
  if (!parte || !parte.cobre) return null;
  const corpo = corpoSemMarcas(figurinhaDoNivel(PARTES[parte.veste], Number(editor.nivel)));   // igual à roupa no quadro (0-07-000)
  if (!linhasCobertas(editor.parte).includes(posicaoY() + linha - corpo.y)) return null;   // fora da faixa coberta
  if (naGola(editor.parte, posicaoX() + coluna, posicaoY() + linha)) return null;                                   // na abertura da gola
  const linhaDoCorpo = corpo.linhas[posicaoY() + linha - corpo.y];
  const pixel = linhaDoCorpo !== undefined ? celulasDaLinha(linhaDoCorpo)[posicaoX() + coluna - corpo.x] : undefined;
  return (pixel && !pixelVazio(pixel)) ? parte.cobre + pixel.slice(-1) : null;
}

function renderizarGrade() {
/*
  \ SERVE PARA: Desenhar a grade inteira a partir da matriz (use quando o tamanho ou a posição mudam).
  \ ETAPAS:
  \   1. Escolhe o tamanho da célula (tamanhoDaCelula; em célula pequena os textos somem) e monta as colunas da grade CSS.
  \   2. Cria o canto (▦), os números das colunas (x) e, para cada linha, o número dela (y) e as células.
  \      Cada pedaço guarda em data-tipo o que é ('tudo', 'coluna', 'linha', 'celula') e a sua posição.
  \   3. Atualiza os campos de tamanho e marca âncoras, linhas elásticas, seleção e o eixo da simetria.
*/
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  const x0 = posicaoX(), y0 = posicaoY();
  const tamanho = tamanhoDaCelula();
  editor.grade.classList.toggle('sem-numeros', tamanho < 14);
  editor.grade.classList.toggle('sem-codigos', tamanho < 18 || !editor.verCodigos);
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
  marcarSimetria();
}

function selecionarCelulas(chaves) {
/*
  \ SERVE PARA: Transformar uma lista de células em SELEÇÃO. 'chaves' é um Set de textos 'linha,coluna' (Set = lista sem repetidos).
  \ COMO FUNCIONA: guarda o retângulo que envolve as células (linha1, coluna1, linha2, coluna2). Se as células não enchem o
  \ retângulo (a varinha pega qualquer formato), guarda também quais são, em 'celulas'. Lista vazia = sem seleção.
*/
  let linha1 = Infinity, coluna1 = Infinity, linha2 = -1, coluna2 = -1;
  chaves.forEach(chave => {
    const [linha, coluna] = chave.split(',').map(Number);
    linha1 = Math.min(linha1, linha); linha2 = Math.max(linha2, linha);
    coluna1 = Math.min(coluna1, coluna); coluna2 = Math.max(coluna2, coluna);
  });
  editor.selecao = chaves.size ? { linha1, coluna1, linha2, coluna2 } : null;
  if (chaves.size && chaves.size < (linha2 - linha1 + 1) * (coluna2 - coluna1 + 1)) editor.selecao.celulas = chaves;
  editor.digitoPreenche = true;
}

function selecionarRetangulo(linhaA, colunaA, linhaB, colunaB) {
/* \ SERVE PARA: Selecionar o retângulo entre dois cantos, em qualquer ordem. */
  editor.selecao = { linha1: Math.min(linhaA, linhaB), coluna1: Math.min(colunaA, colunaB), linha2: Math.max(linhaA, linhaB), coluna2: Math.max(colunaA, colunaB) };
  editor.digitoPreenche = true;
}

function naSelecao(linha, coluna) {
/* \ SERVE PARA: Saber se uma célula está dentro da seleção (false quando não há seleção). */
  const s = editor.selecao;
  return !!s && linha >= s.linha1 && linha <= s.linha2 && coluna >= s.coluna1 && coluna <= s.coluna2 && (!s.celulas || s.celulas.has(linha + ',' + coluna));
}

function chavesDaSelecao() {
/* \ SERVE PARA: O contrário de selecionarCelulas: as células selecionadas, num Set de textos 'linha,coluna'. */
  const s = editor.selecao, chaves = new Set();
  if (s) for (let linha = s.linha1; linha <= s.linha2; linha++) for (let coluna = s.coluna1; coluna <= s.coluna2; coluna++) if (naSelecao(linha, coluna)) chaves.add(linha + ',' + coluna);
  return chaves;
}

function combinarSelecao(antes, novas, modo) {
/* \ SERVE PARA: Juntar células à seleção de antes ('somar', com Shift), tirar dela ('tirar', com Alt) ou começar outra ('nova'). */
  const chaves = new Set(modo === 'nova' ? [] : antes);
  novas.forEach(chave => { if (modo === 'tirar') chaves.delete(chave); else chaves.add(chave); });
  selecionarCelulas(chaves);
  marcarSelecao();
}

function selecionarTudo() {
/* \ SERVE PARA: Selecionar a grade inteira (o canto ▦ e o atalho Ctrl+A). */
  selecionarRetangulo(0, 0, editor.matriz.length - 1, editor.matriz[0].length - 1);
  marcarSelecao();
}

function tirarSelecao() {
/* \ SERVE PARA: Ficar sem nada selecionado (Ctrl+D ou Esc). */
  editor.selecao = null;
  marcarSelecao();
}

function marcarSelecao() {
/* \ SERVE PARA: Pintar de amarelo as células e os números dentro da seleção e mostrar a barra dela embaixo da grade. */
  const s = editor.selecao;
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  const inteira = !!s && !s.celulas;   // um retângulo cheio: só assim os números de linha e coluna acendem
  for (let linha = 0; linha < altura; linha++) {
    editor.cabecalhosLinhas[linha].classList.toggle('sel', inteira && linha >= s.linha1 && linha <= s.linha2 && s.coluna1 === 0 && s.coluna2 === largura - 1);
    for (let coluna = 0; coluna < largura; coluna++) editor.celulas[linha][coluna].classList.toggle('sel', naSelecao(linha, coluna));
  }
  for (let coluna = 0; coluna < largura; coluna++) {
    editor.cabecalhosColunas[coluna].classList.toggle('sel', inteira && coluna >= s.coluna1 && coluna <= s.coluna2 && s.linha1 === 0 && s.linha2 === altura - 1);
  }
  editor.barraDaSelecao.hidden = !s;
  if (s) editor.textoSelecao.textContent = (s.celulas ? s.celulas.size : (s.coluna2 - s.coluna1 + 1) + ' x ' + (s.linha2 - s.linha1 + 1)) + ' células';
}

function aoApertarNaGrade(evento) {
/*
  \ SERVE PARA: O clique do mouse na grade. O que acontece depende do botão, do que foi clicado e da ferramenta:
  \   botão do meio              : arrasta a vista da grade.   botão direito: pega a cor (evento 'contextmenu', em criarEditor).
  \   célula ou linha + Elástica : marca/desmarca a linha.     célula + Âncora: põe a âncora ali.
  \   célula + ferramenta que pinta (FERRAMENTAS_DE_TRACO): começa um traço. Alt+clique pega a cor em vez de pintar.
  \   célula + Balde, Varinha ou Conta-gotas: age na hora.     célula + Mover: começa a arrastar o desenho.
  \   célula + Selecionar        : começa um retângulo (Shift soma, Alt tira). Dentro da seleção, sem tecla: move o que está selecionado.
  \   número de coluna/linha     : seleciona a coluna/linha (Shift estende).      canto (▦): seleciona tudo.
  \ O que está sendo arrastado fica em editor.arrasteGrade: { tipo, ... }.
*/
  if (evento.button === 2) return;
  evento.preventDefault();
  if (document.activeElement) document.activeElement.blur();   // sai do campo em que estava: as teclas voltam a ser atalhos
  if (evento.button === 1) { editor.arrasteGrade = { tipo: 'vista', x: evento.clientX, y: evento.clientY }; return; }
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  const altura = editor.matriz.length, largura = editor.matriz[0].length, tipo = alvo.dataset.tipo, ferramenta = editor.ferramenta;
  const linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);

  if ((tipo === 'celula' || tipo === 'linha') && ferramenta === 'elastica') {
    alternarElastica(linha);
  } else if (tipo === 'coluna') {
    const inicio = evento.shiftKey && editor.selecao ? editor.selecao.coluna1 : coluna;
    editor.arrasteGrade = { tipo: 'coluna', inicio: inicio };
    selecionarRetangulo(0, inicio, altura - 1, coluna);
    marcarSelecao();
  } else if (tipo === 'linha') {
    const inicio = evento.shiftKey && editor.selecao ? editor.selecao.linha1 : linha;
    editor.arrasteGrade = { tipo: 'linha', inicio: inicio };
    selecionarRetangulo(inicio, 0, linha, largura - 1);
    marcarSelecao();
  } else if (tipo === 'tudo') {
    selecionarTudo();
  } else if (ferramenta === 'ancora') {
    definirAncora(linha, coluna);
  } else if (ferramenta === 'contagotas' || (evento.altKey && (ferramenta === 'balde' || FERRAMENTAS_DE_TRACO.includes(ferramenta)))) {
    pegarCor(linha, coluna);
  } else if (FERRAMENTAS_DE_TRACO.includes(ferramenta)) {
    comecarTraco(linha, coluna, evento.shiftKey);
  } else if (ferramenta === 'balde') {
    encherComBalde(linha, coluna);
  } else if (ferramenta === 'varinha') {
    combinarSelecao(chavesDaSelecao(), areaDaCor(linha, coluna), modoDaSelecao(evento));
  } else if (ferramenta === 'mover' || (naSelecao(linha, coluna) && modoDaSelecao(evento) === 'nova')) {
    comecarMover(linha, coluna);
  } else {
    editor.arrasteGrade = { tipo: 'selecionar', linha: linha, coluna: coluna, antes: chavesDaSelecao(), modo: modoDaSelecao(evento) };
    aoPassarNaGrade(evento);   // a primeira célula já entra
  }
}

function modoDaSelecao(evento) {
/* \ SERVE PARA: Shift soma à seleção, Alt tira dela, sem tecla começa outra (igual ao Aseprite). */
  return evento.shiftKey ? 'somar' : evento.altKey ? 'tirar' : 'nova';
}

function aoPassarNaGrade(evento) {
/* \ SERVE PARA: O mouse passando com o botão apertado: continua o traço, estende a seleção ou arrasta o desenho. */
  const arraste = editor.arrasteGrade;
  if (!arraste || arraste.tipo === 'vista') return;
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  const tipo = alvo.dataset.tipo, linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);
  if (arraste.tipo === 'coluna' && tipo === 'coluna') { selecionarRetangulo(0, arraste.inicio, editor.matriz.length - 1, coluna); marcarSelecao(); }
  else if (arraste.tipo === 'linha' && tipo === 'linha') { selecionarRetangulo(arraste.inicio, 0, linha, editor.matriz[0].length - 1); marcarSelecao(); }
  else if (tipo !== 'celula') return;
  else if (arraste.tipo === 'traco') continuarTraco(linha, coluna, evento.shiftKey);
  else if (arraste.tipo === 'mover') continuarMover(linha, coluna);
  else if (arraste.tipo === 'selecionar') {
    const novas = new Set();
    for (let l = Math.min(arraste.linha, linha); l <= Math.max(arraste.linha, linha); l++) for (let c = Math.min(arraste.coluna, coluna); c <= Math.max(arraste.coluna, coluna); c++) novas.add(l + ',' + c);
    combinarSelecao(arraste.antes, novas, arraste.modo);
  }
}

function aoSoltarNaGrade() {
/* \ SERVE PARA: O botão do mouse foi solto (em qualquer lugar da página): termina o traço ou o arraste do desenho. */
  const arraste = editor.arrasteGrade;
  editor.arrasteGrade = null;
  if (!arraste) return;
  if (arraste.tipo === 'traco') terminarTraco(arraste);
  else if (arraste.tipo === 'mover') terminarMover(arraste);
}


// ---------- Ferramentas estilo Aseprite (0-07-001) ----------
/*
  \ As ferramentas de desenho da coluna ao lado da grade, com os mesmos atalhos do Aseprite sempre que deu.
  \ Os números 0 a 7 continuam escolhendo o tom (no Aseprite eles são o zoom).
  \   Quem PINTA (FERRAMENTAS_DE_TRACO): Pintar, Borracha, Sombrear, Linha, Retângulo e Elipse. Todas usam o mesmo caminho:
  \     comecarTraco -> continuarTraco -> terminarTraco. A cada movimento, o desenho volta ao de antes do clique e o traço
  \     inteiro é refeito (desenharTraco). Por isso a linha e o retângulo mostram a prévia enquanto você arrasta.
  \   Quem MOVE (Mover, setas, Colar, Espelhar o desenho e Girar o desenho): os pixels ficam SOLTOS por cima do desenho
  \     (editor.solta) até você tirar a seleção ou desenhar. Assim dá para arrastar várias vezes sem apagar o que está embaixo.
*/

const FERRAMENTAS_DE_TRACO = ['pintar', 'borracha', 'sombrear', 'linha', 'retangulo', 'elipse'];
/* \ SERVE PARA: As ferramentas que pintam arrastando. Só elas usam o tamanho do pincel e a simetria. */

const TECLAS_DAS_FERRAMENTAS = { b: 'pintar', e: 'borracha', s: 'sombrear', l: 'linha', u: 'retangulo', g: 'balde', i: 'contagotas', m: 'selecionar', w: 'varinha', v: 'mover' };
/* \ SERVE PARA: A letra do teclado que escolhe cada ferramenta (as do Aseprite; S, de Sombrear, é só nossa). Shift+U é a Elipse. */

const ATALHOS_DO_EDITOR = [
/* \ SERVE PARA: O texto dos atalhos da janela 'Como usar': [teclas, o que fazem]. Mudou um atalho em atalhosDoEditor? Mude aqui também. */
  ['B', 'Pintar'], ['E', 'Borracha'], ['S', 'Sombrear (Shift clareia)'], ['G', 'Balde'],
  ['L', 'Linha (Shift: reta ou diagonal)'], ['U', 'Retângulo (Shift: quadrado)'], ['Shift+U', 'Elipse (Shift: círculo)'], ['I', 'Pegar cor'],
  ['M', 'Selecionar (Shift soma, Alt tira)'], ['W', 'Varinha (Shift soma, Alt tira)'], ['V', 'Mover'], ['Setas', 'Movem 1 pixel (Shift: 4)'],
  ['0 a 7', 'Escolhem o tom'], ['+ e -', 'Tamanho do pincel'], ['Shift+clique', 'Com o Pintar: linha desde o último ponto'], ['Alt+clique', 'Pega a cor (ou botão direito)'],
  ['Shift+H', 'Espelha o desenho'], ['Shift+V', 'Vira de cabeça para baixo'], ['Ctrl+A', 'Seleciona tudo'], ['Ctrl+D ou Esc', 'Tira a seleção (Esc fecha antes a janelinha)'],
  ['Ctrl+C, X, V', 'Copiar, recortar, colar'], ['Delete', 'Apaga a seleção'], ['Ctrl+Z', 'Desfaz'], ['Ctrl+Y', 'Refaz'],
  ['Ctrl+rodinha', 'Zoom da grade'], ['Botão do meio', 'Arrasta a vista da grade']
];

function criarOpcoesDasFerramentas(botaoIcone) {
/*
  \ SERVE PARA: Montar a faixa de opções em cima da grade: as opções da ferramenta em uso (tamanho, contíguo, preenchido...),
  \ a simetria, 'Códigos' (as letras nas células) e o zoom da grade.
  \ editor.opcoes guarda os valores; editor.camposOpcao guarda os campos, para mostrar só os que a ferramenta usa (atualizarOpcoes).
*/
  editor.opcoes = { tamanho: 1, pixelPerfeito: false, contiguo: true, preenchido: false, simetria: false };
  const caixa = (nome, texto, dica) => criarElemento('label', { className: 'editor-opcao', title: dica }, [
    criarElemento('input', { type: 'checkbox', checked: editor.opcoes[nome], onchange: evento => { editor.opcoes[nome] = evento.target.checked; marcarSimetria(); atualizarOpcoes(); } }),
    document.createTextNode(texto)]);
  editor.campoTamanho = criarElemento('input', { type: 'number', min: 1, max: 8, value: 1, className: 'campo-curto', onchange: () => mudarTamanhoDoPincel(0) });
  editor.campoEixo = criarElemento('input', { type: 'number', step: 0.5, className: 'campo-curto', ariaLabel: 'Eixo da simetria (x)', title: 'O x do eixo da simetria. Meio ponto (ex.: 20.5) = entre duas colunas',
    oninput: () => { editor.eixoSimetria = Number(editor.campoEixo.value); marcarSimetria(); } });
  editor.camposOpcao = {
    tamanho: criarElemento('label', { className: 'editor-opcao', title: 'Tamanho do pincel, em pixels. Atalhos: + e -' }, [document.createTextNode('Tamanho'), editor.campoTamanho]),
    pixelPerfeito: caixa('pixelPerfeito', 'Traço fino', 'Pixel-perfect do Aseprite: tira os cantinhos dobrados do traço à mão livre (só no tamanho 1)'),
    preenchido: caixa('preenchido', 'Preenchido', 'Ligado: pinta por dentro. Desligado: só o contorno'),
    contiguo: caixa('contiguo', 'Contíguo', 'Ligado: só a área encostada. Desligado: todos os pixels iguais do desenho (bom para trocar uma cor)'),
    simetria: caixa('simetria', 'Simetria', 'O que você pinta de um lado aparece espelhado do outro lado do eixo'),
    eixo: criarElemento('label', { className: 'editor-opcao' }, [document.createTextNode('eixo x'), editor.campoEixo])
  };
  const codigos = criarElemento('label', { className: 'editor-opcao', title: 'Escreve em cada célula a letra e o tom (ex.: Z4), como no código' }, [
    criarElemento('input', { type: 'checkbox', onchange: evento => { editor.verCodigos = evento.target.checked; renderizarGrade(); } }), document.createTextNode('Códigos')]);
  return criarElemento('div', { className: 'editor-opcoes' }, [
    ...Object.values(editor.camposOpcao),
    criarElemento('div', { className: 'editor-opcoes-fixas' }, [
      codigos,
      botaoIcone('menos', 'Afastar a grade. Atalho: Ctrl+rodinha', () => mudarZoomDaGrade(-1)),
      criarElemento('button', { type: 'button', textContent: 'Ajustar', title: 'A parte inteira volta a caber na tela', onclick: () => mudarZoomDaGrade(0) }),
      botaoIcone('mais', 'Aproximar a grade. Atalho: Ctrl+rodinha', () => mudarZoomDaGrade(1))
    ])
  ]);
}

function atualizarOpcoes() {
/* \ SERVE PARA: Mostrar na faixa só as opções que a ferramenta escolhida usa. */
  const ferramenta = editor.ferramenta, pinta = FERRAMENTAS_DE_TRACO.includes(ferramenta);
  const aparece = {
    tamanho: pinta, pixelPerfeito: ferramenta === 'pintar', preenchido: ferramenta === 'retangulo' || ferramenta === 'elipse',
    contiguo: ferramenta === 'balde' || ferramenta === 'varinha', simetria: pinta, eixo: pinta && editor.opcoes.simetria
  };
  Object.keys(aparece).forEach(nome => { editor.camposOpcao[nome].hidden = !aparece[nome]; });
}

function mudarTamanhoDoPincel(passo) {
/* \ SERVE PARA: Aumentar (1), diminuir (-1) ou só reler (0) o tamanho do pincel, de 1 a 8 pixels. */
  editor.opcoes.tamanho = Math.max(1, Math.min(8, Math.round(Number(editor.campoTamanho.value) || 1) + passo));
  editor.campoTamanho.value = editor.opcoes.tamanho;
}

function mudarZoomDaGrade(passo) {
/* \ SERVE PARA: Aproximar (1) ou afastar (-1) a grade; 0 volta ao tamanho automático. A célula vai de 6 a 64 pixels da tela. */
  const agora = tamanhoDaCelula();
  editor.zoomDaGrade = passo === 0 ? null : Math.max(6, Math.min(64, Math.round(agora * (passo > 0 ? 1.25 : 0.8))));
  renderizarGrade();
}

function tamanhoDaCelula() {
/*
  \ SERVE PARA: O lado de uma célula da grade na tela: o do zoom ou, no automático, o maior em que a parte inteira cabe (de 8 a 48).
  \ Os descontos (60 e 44) são os números das linhas e das colunas, mais uma folga nas bordas.
*/
  if (editor.zoomDaGrade) return editor.zoomDaGrade;
  const palco = editor.palcoDaGrade;
  return Math.max(8, Math.min(48, Math.floor(Math.min((palco.clientWidth - 60) / editor.matriz[0].length, (palco.clientHeight - 44) / editor.matriz.length)) - 1));
}

function marcarSimetria() {
/*
  \ SERVE PARA: Desenhar a linha do eixo da simetria por cima da grade (ou tirar, com a simetria desligada).
  \ O eixo é um x do plano. Enquanto você não escolher outro, é o meio da grade (editor.eixoSimetria vazio).
  \ A conta do lugar: 32px (os números das linhas e as bordas) + as colunas até o eixo, cada uma com 1px de separação.
*/
  const antiga = editor.grade.querySelector('.g-eixo');
  if (antiga) antiga.remove();
  if (document.activeElement !== editor.campoEixo) editor.campoEixo.value = eixoDaSimetria();
  if (!editor.opcoes.simetria) return;
  const lado = tamanhoDaCelula(), linhaDoEixo = criarElemento('div', { className: 'g-eixo' });
  linhaDoEixo.style.left = (32 + (eixoDaSimetria() - posicaoX()) * (lado + 1) + lado / 2 - 1) + 'px';
  editor.grade.append(linhaDoEixo);
}

function eixoDaSimetria() {
/* \ SERVE PARA: O x do plano em que fica o eixo da simetria: o escolhido ou o meio da grade. */
  return editor.eixoSimetria === null ? posicaoX() + (editor.matriz[0].length - 1) / 2 : editor.eixoSimetria;
}

function pegarCor(linha, coluna) {
/* \ SERVE PARA: O conta-gotas: o pincel passa a ter a letra e o tom do pixel clicado. */
  const pixel = editor.matriz[linha][coluna];
  editor.digito = Number(pixel.slice(-1));
  editor.letra = pixel.length > 1 ? pixel[0] : LETRA_DO_CORPO;
  marcarFerramentas();
}

function atualizarGrade() {
/* \ SERVE PARA: Repintar só as células que mudaram (bem mais rápido que renderizarGrade). Serve quando o tamanho da matriz é o mesmo. */
  editor.matriz.forEach((linha, l) => linha.forEach((pixel, c) => { if (editor.celulas[l][c].textContent !== pixel) pintarCelula(editor.celulas[l][c], pixel); }));
}

function pontosDaLinha(linhaA, colunaA, linhaB, colunaB) {
/*
  \ SERVE PARA: As células de uma linha reta entre duas células: [[linha, coluna], ...] (algoritmo de Bresenham, o mesmo dos editores de pixel art).
  \ COMO FUNCIONA: anda uma célula por vez; 'erro' guarda o quanto o caminho se afastou da reta e decide quando mudar de linha ou de coluna.
*/
  const pontos = [], distanciaC = Math.abs(colunaB - colunaA), distanciaL = -Math.abs(linhaB - linhaA);
  const passoC = colunaA < colunaB ? 1 : -1, passoL = linhaA < linhaB ? 1 : -1;
  let linha = linhaA, coluna = colunaA, erro = distanciaC + distanciaL;
  for (;;) {
    pontos.push([linha, coluna]);
    if (linha === linhaB && coluna === colunaB) return pontos;
    const dobro = 2 * erro;
    if (dobro >= distanciaL) { erro += distanciaL; coluna += passoC; }
    if (dobro <= distanciaC) { erro += distanciaC; linha += passoL; }
  }
}

function pontosDoRetangulo(linhaA, colunaA, linhaB, colunaB, preenchido) {
/* \ SERVE PARA: As células de um retângulo entre dois cantos: todas (preenchido) ou só as da borda. */
  const pontos = [], l1 = Math.min(linhaA, linhaB), l2 = Math.max(linhaA, linhaB), c1 = Math.min(colunaA, colunaB), c2 = Math.max(colunaA, colunaB);
  for (let l = l1; l <= l2; l++) for (let c = c1; c <= c2; c++) if (preenchido || l === l1 || l === l2 || c === c1 || c === c2) pontos.push([l, c]);
  return pontos;
}

function pontosDaElipse(linhaA, colunaA, linhaB, colunaB, preenchido) {
/*
  \ SERVE PARA: As células de uma elipse que cabe no retângulo entre dois cantos.
  \ COMO FUNCIONA: uma célula está dentro quando o centro dela passa na conta (x/raio)² + (y/raio)² <= 1. No contorno ficam só
  \ as células de dentro que encostam (em cima, embaixo ou dos lados) numa de fora.
*/
  const l1 = Math.min(linhaA, linhaB), l2 = Math.max(linhaA, linhaB), c1 = Math.min(colunaA, colunaB), c2 = Math.max(colunaA, colunaB);
  const raioL = (l2 - l1 + 1) / 2, raioC = (c2 - c1 + 1) / 2;
  const dentro = (l, c) => ((l + 0.5 - l1 - raioL) / raioL) ** 2 + ((c + 0.5 - c1 - raioC) / raioC) ** 2 <= 1;
  return pontosDoRetangulo(l1, c1, l2, c2, true).filter(([l, c]) => dentro(l, c)
    && (preenchido || !dentro(l - 1, c) || !dentro(l + 1, c) || !dentro(l, c - 1) || !dentro(l, c + 1)));
}

function semCantosDobrados(pontos) {
/*
  \ SERVE PARA: O 'Traço fino' (pixel-perfect): tira do traço a célula que faz um cantinho em L, deixando a diagonal limpa.
  \ Uma célula sai quando a anterior está do lado dela, a seguinte está em cima ou embaixo (ou o contrário).
*/
  const limpos = [];
  pontos.forEach((ponto, i) => {
    const antes = limpos[limpos.length - 1], depois = pontos[i + 1];
    const canto = antes && depois && (antes[0] === ponto[0] || antes[1] === ponto[1]) && (depois[0] === ponto[0] || depois[1] === ponto[1])
      && antes[0] !== depois[0] && antes[1] !== depois[1];
    if (!canto) limpos.push(ponto);
  });
  return limpos;
}

function comecarTraco(linha, coluna, shift) {
/*
  \ SERVE PARA: O clique de uma ferramenta que pinta. Guarda a foto do desenho (para refazer o traço a cada movimento e para o Ctrl+Z).
  \ Com algo selecionado, clicar DENTRO pinta só na seleção; clicar FORA tira a seleção e pinta normalmente.
  \ Pintar ou Borracha com Shift: o traço sai em linha reta do último ponto do traço anterior.
*/
  if (editor.selecao && !naSelecao(linha, coluna)) tirarSelecao();
  const livre = editor.ferramenta === 'pintar' || editor.ferramenta === 'borracha';
  const ultimo = livre && shift ? editor.ultimoPonto : null;
  editor.solta = null;
  editor.arrasteGrade = {
    tipo: 'traco', ferramenta: editor.ferramenta, foto: fotoDoEditor(), base: editor.matriz.map(l => l.slice()), clarear: shift,
    pontos: ultimo ? pontosDaLinha(ultimo[0] - posicaoY(), ultimo[1] - posicaoX(), linha, coluna) : [[linha, coluna]],
    linha: linha, coluna: coluna
  };
  desenharTraco();
}

function continuarTraco(linha, coluna, shift) {
/*
  \ SERVE PARA: O mouse andou durante o traço. À mão livre, liga o último ponto ao novo (o mouse rápido pula células, a linha
  \ fecha os buracos). Nas formas, refaz do clique até aqui; com Shift, a linha fica reta ou em diagonal e a forma, com lados iguais.
*/
  const traco = editor.arrasteGrade;
  if (['pintar', 'borracha', 'sombrear'].includes(traco.ferramenta)) {
    const [l, c] = traco.pontos[traco.pontos.length - 1];
    traco.pontos.push(...pontosDaLinha(l, c, linha, coluna).slice(1));
  } else {
    if (shift) {
      const andouL = linha - traco.linha, andouC = coluna - traco.coluna, maior = Math.max(Math.abs(andouL), Math.abs(andouC));
      const reta = traco.ferramenta === 'linha';
      linha = traco.linha + (reta && Math.abs(andouL) * 2 < maior ? 0 : (andouL < 0 ? -maior : maior));
      coluna = traco.coluna + (reta && Math.abs(andouC) * 2 < maior ? 0 : (andouC < 0 ? -maior : maior));
    }
    traco.pontos = traco.ferramenta === 'linha' ? pontosDaLinha(traco.linha, traco.coluna, linha, coluna)
      : (traco.ferramenta === 'elipse' ? pontosDaElipse : pontosDoRetangulo)(traco.linha, traco.coluna, linha, coluna, editor.opcoes.preenchido);
  }
  desenharTraco();
}

function desenharTraco() {
/*
  \ SERVE PARA: Refazer o traço inteiro por cima do desenho de antes do clique.
  \ ETAPAS:
  \   1. Traço fino: tira os cantinhos dobrados.   2. Cada ponto vira um quadrado do tamanho do pincel.
  \   3. Simetria: cada célula ganha a sua par do outro lado do eixo.   4. Fora da grade ou da seleção, nada muda.
  \   5. Pinta: a cor do pincel, o vazio (Borracha) ou o tom vizinho (Sombrear: -1; com Shift: +1; o vazio não muda).
*/
  const traco = editor.arrasteGrade, { tamanho, simetria, pixelPerfeito } = editor.opcoes;
  const pontos = pixelPerfeito && traco.ferramenta === 'pintar' && tamanho === 1 ? semCantosDobrados(traco.pontos) : traco.pontos;
  const recuo = Math.floor((tamanho - 1) / 2), somaDoEixo = 2 * (eixoDaSimetria() - posicaoX());
  const celulas = new Set();
  pontos.forEach(([linha, coluna]) => {
    for (let l = linha - recuo; l < linha - recuo + tamanho; l++) for (let c = coluna - recuo; c < coluna - recuo + tamanho; c++) {
      celulas.add(l + ',' + c);
      if (simetria) celulas.add(l + ',' + Math.round(somaDoEixo - c));
    }
  });
  editor.matriz = traco.base.map(linha => linha.slice());
  celulas.forEach(chave => {
    const [l, c] = chave.split(',').map(Number);
    if (l < 0 || c < 0 || l >= editor.matriz.length || c >= editor.matriz[0].length || (editor.selecao && !naSelecao(l, c))) return;
    const pixel = traco.base[l][c];
    if (traco.ferramenta === 'sombrear') {
      if (!pixelVazio(pixel)) editor.matriz[l][c] = pixel.slice(0, -1) + Math.max(1, Math.min(7, Number(pixel.slice(-1)) + (traco.clarear ? 1 : -1)));
    } else editor.matriz[l][c] = traco.ferramenta === 'borracha' ? editor.letra + '0' : pixelEscolhido();
  });
  atualizarGrade();
  aplicarMatriz(true);
}

function terminarTraco(traco) {
/* \ SERVE PARA: Fechar o traço: guarda o Ctrl+Z (só se algo mudou) e lembra o último ponto, para o Shift+clique. */
  const [linha, coluna] = traco.pontos[traco.pontos.length - 1];
  editor.ultimoPonto = [posicaoY() + linha, posicaoX() + coluna];
  if (fotoDoEditor() !== traco.foto) salvarDesfazerEditor(traco.foto);
}

function areaDaCor(linha, coluna) {
/*
  \ SERVE PARA: As células com o mesmo pixel da clicada, num Set de textos 'linha,coluna'. É a conta do Balde e da Varinha.
  \ COMO FUNCIONA: com 'Contíguo', começa na célula clicada e vai passando para as vizinhas iguais (em cima, embaixo e dos lados)
  \ até acabar. Sem 'Contíguo', pega todas as iguais do desenho. Todo vazio é igual, com qualquer letra ('Z0' = 'A0').
*/
  const igual = (l, c) => { const a = editor.matriz[l][c], b = editor.matriz[linha][coluna]; return a === b || (pixelVazio(a) && pixelVazio(b)); };
  const area = new Set();
  if (!editor.opcoes.contiguo) {
    editor.matriz.forEach((pixels, l) => pixels.forEach((pixel, c) => { if (igual(l, c)) area.add(l + ',' + c); }));
    return area;
  }
  const fila = [[linha, coluna]];
  while (fila.length) {
    const [l, c] = fila.pop(), chave = l + ',' + c;
    if (l < 0 || c < 0 || l >= editor.matriz.length || c >= editor.matriz[0].length || area.has(chave) || !igual(l, c)) continue;
    area.add(chave);
    fila.push([l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]);
  }
  return area;
}

function encherComBalde(linha, coluna) {
/* \ SERVE PARA: O Balde: pinta a área da cor clicada com o pincel. Com algo selecionado, só dentro da seleção (clicar fora tira a seleção). */
  if (editor.selecao && !naSelecao(linha, coluna)) tirarSelecao();
  const foto = fotoDoEditor();
  areaDaCor(linha, coluna).forEach(chave => {
    const [l, c] = chave.split(',').map(Number);
    if (!editor.selecao || naSelecao(l, c)) editor.matriz[l][c] = pixelEscolhido();
  });
  if (fotoDoEditor() === foto) return;
  salvarDesfazerEditor(foto);
  atualizarGrade();
  aplicarMatriz(true);
}

function soltarSelecao() {
/*
  \ SERVE PARA: Descolar do desenho os pixels selecionados, para mover, espelhar ou girar. Se eles já estão soltos, continua com eles.
  \ editor.solta guarda, com posições do PLANO (x e y de verdade, que não mudam quando a grade cresce):
  \   base, x, y : o desenho sem os pixels soltos e onde fica o canto dele;
  \   pixels     : os pixels soltos, [y, x, pixel];      celulas: as posições selecionadas, [y, x];
  \   selecao    : a seleção que vale para eles. Se a seleção da tela for outra, os soltos já foram colados e começa de novo.
*/
  if (editor.solta && editor.solta.selecao === editor.selecao) return editor.solta;
  const x = posicaoX(), y = posicaoY(), base = editor.matriz.map(linha => linha.slice()), pixels = [], celulas = [];
  chavesDaSelecao().forEach(chave => {
    const [l, c] = chave.split(',').map(Number);
    celulas.push([y + l, x + c]);
    if (!pixelVazio(base[l][c])) { pixels.push([y + l, x + c, base[l][c]]); base[l][c] = PIXEL_VAZIO; }
  });
  editor.solta = { base: base, x: x, y: y, pixels: pixels, celulas: celulas, selecao: editor.selecao };
  return editor.solta;
}

function juntarSolta(solta, podeCrescer) {
/*
  \ SERVE PARA: Montar o desenho com os pixels soltos por cima e a seleção em volta deles.
  \ Com podeCrescer, a grade aumenta o que precisar para nada ficar cortado (até as bordas do plano 64x64) e x e y se ajustam.
  \ Sem ele (enquanto o mouse arrasta), a grade fica do tamanho que está, para não fugir debaixo do mouse.
*/
  let x1 = posicaoX(), y1 = posicaoY(), x2 = x1 + editor.matriz[0].length - 1, y2 = y1 + editor.matriz.length - 1;
  if (podeCrescer) {
    x1 = solta.x; y1 = solta.y; x2 = x1 + solta.base[0].length - 1; y2 = y1 + solta.base.length - 1;
    const plano = [Math.min(0, x1), Math.min(0, y1), Math.max(63, x2), Math.max(63, y2)];
    solta.pixels.forEach(([y, x]) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); });
    x1 = Math.max(x1, plano[0]); y1 = Math.max(y1, plano[1]); x2 = Math.min(x2, plano[2]); y2 = Math.min(y2, plano[3]);
    editor.campoX.value = x1; editor.campoY.value = y1;
  }
  const dentro = (y, x) => y >= y1 && y <= y2 && x >= x1 && x <= x2;
  editor.matriz = Array.from({ length: y2 - y1 + 1 }, (_, l) => Array.from({ length: x2 - x1 + 1 }, (_, c) => (solta.base[y1 + l - solta.y] || [])[x1 + c - solta.x] || PIXEL_VAZIO));
  solta.pixels.forEach(([y, x, pixel]) => { if (dentro(y, x)) editor.matriz[y - y1][x - x1] = pixel; });
  selecionarCelulas(new Set(solta.celulas.filter(([y, x]) => dentro(y, x)).map(([y, x]) => (y - y1) + ',' + (x - x1))));
  solta.selecao = editor.selecao;
  editor.solta = solta.selecao ? solta : null;
}

function soltaMovida(solta, andouL, andouC) {
/* \ SERVE PARA: Uma cópia dos pixels soltos, andados tantas linhas e colunas. */
  return Object.assign({}, solta, { pixels: solta.pixels.map(([y, x, pixel]) => [y + andouL, x + andouC, pixel]), celulas: solta.celulas.map(([y, x]) => [y + andouL, x + andouC]) });
}

function comecarMover(linha, coluna) {
/* \ SERVE PARA: Começar a arrastar: a seleção ou, sem seleção, a parte inteira (aí quem muda é o x e o y dela). */
  editor.arrasteGrade = { tipo: 'mover', linha: linha, coluna: coluna, foto: fotoDoEditor(), x: posicaoX(), y: posicaoY(), solta: editor.selecao ? soltarSelecao() : null, andou: false };
}

function continuarMover(linha, coluna) {
/* \ SERVE PARA: O mouse andou: põe os pixels na posição nova (a grade não cresce durante o arraste; veja juntarSolta). */
  const arraste = editor.arrasteGrade, andouL = linha - arraste.linha, andouC = coluna - arraste.coluna;
  if (!andouL && !andouC && !arraste.andou) return;
  arraste.andou = true;
  if (arraste.solta) {
    juntarSolta(soltaMovida(arraste.solta, andouL, andouC), false);
    arraste.ultima = soltaMovida(arraste.solta, andouL, andouC);
    atualizarGrade();
    marcarSelecao();
  } else {
    editor.campoX.value = arraste.x + andouC;
    editor.campoY.value = arraste.y + andouL;
  }
  aplicarMatriz(true);
}

function terminarMover(arraste) {
/* \ SERVE PARA: Soltar o que foi arrastado: a grade cresce se precisar. Clicar na seleção sem arrastar tira a seleção (como no Aseprite). */
  if (!arraste.andou) { if (arraste.solta && editor.ferramenta === 'selecionar') tirarSelecao(); return; }
  if (arraste.ultima) juntarSolta(arraste.ultima, true);
  if (fotoDoEditor() !== arraste.foto) { const solta = editor.solta; salvarDesfazerEditor(arraste.foto); editor.solta = solta; }
  renderizarGrade();
  aplicarMatriz(true);
}

function moverComSetas(andouL, andouC) {
/* \ SERVE PARA: As setas do teclado: movem a seleção ou, com a ferramenta Mover e sem seleção, a parte inteira. */
  const solta = editor.selecao ? soltarSelecao() : null;
  salvarDesfazerEditor();
  if (solta) juntarSolta(soltaMovida(solta, andouL, andouC), true);
  else { editor.campoX.value = posicaoX() + andouC; editor.campoY.value = posicaoY() + andouL; }
  renderizarGrade();
  aplicarMatriz(true);
}

function transformarDesenho(como) {
/*
  \ SERVE PARA: Espelhar ('horizontal', 'vertical') ou girar 90 graus ('girar') a seleção; sem seleção, a parte inteira.
  \ Não confunda com girar o PERSONAGEM (a barra embaixo do quadro, que troca a vista): aqui só mudam os pixels desta parte.
  \ COMO FUNCIONA: solta os pixels, troca a posição de cada um dentro do retângulo da seleção e junta de novo.
  \ As âncoras ficam onde estavam.
*/
  const tudo = !editor.selecao;
  if (tudo) selecionarTudo();
  const solta = soltarSelecao();
  const ys = solta.celulas.map(([y]) => y), xs = solta.celulas.map(([, x]) => x);
  const y1 = Math.min(...ys), y2 = Math.max(...ys), x1 = Math.min(...xs), x2 = Math.max(...xs);
  const sobra = Math.trunc(((y2 - y1) - (x2 - x1)) / 2);   // ao girar, o retângulo deita: isto mantém o centro no lugar
  const novoLugar = (y, x) => como === 'horizontal' ? [y, x1 + x2 - x] : como === 'vertical' ? [y1 + y2 - y, x] : [y1 + sobra + (x - x1), x1 - sobra + (y2 - y)];
  salvarDesfazerEditor();
  juntarSolta(Object.assign({}, solta, { pixels: solta.pixels.map(([y, x, pixel]) => [...novoLugar(y, x), pixel]), celulas: solta.celulas.map(([y, x]) => novoLugar(y, x)) }), true);
  if (tudo) { editor.selecao = null; editor.solta = null; }
  renderizarGrade();
  aplicarMatriz(true);
}


// ---------- Linhas elásticas ----------

function alternarElastica(linha) {
/*
  \ SERVE PARA: Ferramenta 'Elástica': põe ou tira a linha clicada da lista escolhida (linhas, mais ou menos).
  \ COMO FUNCIONA: o número guardado é o y do plano (y da matriz + linha). Lista vazia é apagada; 'elasticas' vazio também.
*/
  if (avisarPecaSemElastica()) return;
  const parte = PARTES[editor.parte], lista = editor.seletorListaElastica.value;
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
  const parte = PARTES[editor.parte];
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
  const nome = editor.parte;
  if (!ehPeca(nome)) return false;
  avisarNoEditor('Peças não têm linhas elásticas próprias: esticam com as da parte que vestem ("' + PARTES[nome].veste + '"). Mude lá.');
  return true;
}

function marcarElasticas() {
/*
  \ SERVE PARA: Pintar de verde o número das linhas elásticas da lista escolhida, com a posição delas na lista (↕1,2...).
  \ Numa peça de item mostra as da parte que ela veste (são essas que esticam a peça).
*/
  const parte = PARTES[parteGuia(editor.parte)];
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
  const desenho0 = figurinhaDoNivel(PARTES[editor.parte], 0);
  return (desenho0.ancoras && desenho0.ancoras[numero]) || null;
}

function marcarAncoras() {
/* \ SERVE PARA: Mostrar as âncoras na grade: número colorido na célula; contorno tracejado = herdada do nível 0. */
  const x0 = posicaoX(), y0 = posicaoY();
  const nivelZero = Number(editor.nivel) === 0;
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
  const nomes = PARTES[editor.parte].pontos || {};
  const nivelZero = Number(editor.nivel) === 0;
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
  if (!editor.ancoras[editor.ancoraEscolhida]) { avisarNoEditor('A âncora ' + editor.ancoraEscolhida + ' não tem posição própria neste nível.'); return; }
  salvarDesfazerEditor();
  delete editor.ancoras[editor.ancoraEscolhida];
  marcarAncoras();
  atualizarSeletorAncora(false);
  aplicarMatriz(true);
}

function nomearAncora() {
/* \ SERVE PARA: Guardar o nome (opcional) da âncora escolhida. O nome vale para a parte toda, em todos os níveis. */
  const parte = PARTES[editor.parte];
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

function salvarDesfazerEditor(foto) {
/*
  \ SERVE PARA: Guardar uma foto na pilha do Ctrl+Z do editor (no máximo 100): a de agora ou a recebida (a de antes de um arraste).
  \ Uma mudança nova apaga o que dava para refazer e cola os pixels que estavam soltos (editor.solta).
*/
  editor.pilhaDesfazer.push(foto || fotoDoEditor());
  if (editor.pilhaDesfazer.length > 100) editor.pilhaDesfazer.shift();
  editor.pilhaRefazer = [];
  editor.solta = null;
}

function desfazerEditor() {
/* \ SERVE PARA: O Ctrl+Z do editor (é separado do Ctrl+Z do personagem). */
  trocarFoto(editor.pilhaDesfazer, editor.pilhaRefazer, 'Nada para desfazer.');
}

function refazerEditor() {
/* \ SERVE PARA: O Ctrl+Y do editor: põe de volta o que foi desfeito. */
  trocarFoto(editor.pilhaRefazer, editor.pilhaDesfazer, 'Nada para refazer.');
}

function trocarFoto(tirarDe, guardarEm, aviso) {
/* \ SERVE PARA: Voltar a matriz para a última foto de uma pilha, guardando a de agora na outra. É o miolo do desfazer e do refazer. */
  if (!tirarDe.length) { avisarNoEditor(aviso); return; }
  guardarEm.push(fotoDoEditor());
  const foto = JSON.parse(tirarDe.pop());
  editor.campoX.value = foto.x;
  editor.campoY.value = foto.y;
  editor.matriz = foto.matriz;
  editor.ancoras = foto.ancoras || {};
  editor.selecao = null;
  editor.solta = null;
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
  const s = editor.selecao;
  if (!s) avisarNoEditor(aviso);
  return s;
}

function preencherSelecao(digito) {
/* \ SERVE PARA: Pintar toda a seleção com o dígito (0 apaga). */
  const s = exigirSelecao('Selecione algo primeiro (clique no número de uma coluna ou linha).');
  if (!s) return;
  operar(() => {
    for (let linha = s.linha1; linha <= s.linha2; linha++) for (let coluna = s.coluna1; coluna <= s.coluna2; coluna++) if (naSelecao(linha, coluna)) editor.matriz[linha][coluna] = digito;
  });
}

function copiarSelecao(recortar) {
/* \ SERVE PARA: Copiar as células selecionadas (vale entre partes e níveis). Recortar = copiar e depois apagar (vira 0). Célula do retângulo que não está selecionada vai como null (não cola). */
  const s = exigirSelecao('Selecione algo para copiar (clique no número de uma coluna ou linha, ou arraste com "Selecionar").');
  if (!s) return;
  editor.areaCopiada = editor.matriz.slice(s.linha1, s.linha2 + 1).map((linha, i) => linha.slice(s.coluna1, s.coluna2 + 1).map((pixel, j) => naSelecao(s.linha1 + i, s.coluna1 + j) ? pixel : null));
  const tamanho = editor.areaCopiada[0].length + ' col. x ' + editor.areaCopiada.length + ' lin.';
  if (recortar) preencherSelecao(PIXEL_VAZIO);
  avisarNoEditor((recortar ? 'Recortado: ' : 'Copiado: ') + tamanho + '. Selecione o destino e use Colar (Ctrl+V).');
}

function colarSelecao() {
/*
  \ SERVE PARA: Colar a área copiada com o canto de cima à esquerda na seleção (ou em 0,0 sem seleção).
  \ A cópia fica SOLTA e selecionada: dá para arrastar com Mover (ou com as setas) até o lugar certo sem apagar o que está embaixo.
  \ Se não couber, a matriz cresce para a direita e para baixo (até a borda do plano). Com 'Colar sem os 0', o 0 não apaga nada.
*/
  const copia = editor.areaCopiada;
  if (!copia) { avisarNoEditor('Nada copiado ainda: selecione e use Copiar seleção.'); return; }
  const s = editor.selecao, x = posicaoX(), y = posicaoY();
  const x1 = x + (s ? s.coluna1 : 0), y1 = y + (s ? s.linha1 : 0);
  const pixels = [], celulas = [];
  copia.forEach((linha, i) => linha.forEach((pixel, j) => {
    if (pixel === null) return;
    celulas.push([y1 + i, x1 + j]);
    if (!(editor.caixaColarSemZero.checked && pixelVazio(pixel))) pixels.push([y1 + i, x1 + j, pixel]);
  }));
  salvarDesfazerEditor();
  juntarSolta({ base: editor.matriz.map(linha => linha.slice()), x: x, y: y, pixels: pixels, celulas: celulas }, true);
  renderizarGrade();
  aplicarMatriz(true);
  avisarNoEditor('Colado em x ' + x1 + ', y ' + y1 + '. Arraste com Mover (V) para ajustar.');
}

function excluirLinhas() {
/* \ SERVE PARA: Remover as linhas selecionadas. Se saírem as de cima, y desce junto: o resto do desenho NÃO se mexe. */
  const s = exigirSelecao('Selecione as linhas (clique no número delas).');
  if (!s) return;
  const quantas = s.linha2 - s.linha1 + 1;
  if (quantas >= editor.matriz.length) { avisarNoEditor('Não dá para excluir todas as linhas.'); return; }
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
  if (quantas >= editor.matriz[0].length) { avisarNoEditor('Não dá para excluir todas as colunas.'); return; }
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
  const s = editor.selecao;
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
  if (linha2 < 0) { avisarNoEditor('A matriz só tem zeros: nada para cortar.'); return; }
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
  \ SERVE PARA: Montar a fileira de tamanhos (embaixo da grade) para a parte aberta. Parte de desenho único: a fileira some.
  \   - parte de NÍVEL (tamanho): os níveis permitidos, de 'min' a 'max' (padrão -2 a +2);
  \   - parte de SEQUÊNCIA (grupo com 'sequencia', ex.: olhos): os modelos desenhados, 'Modelo 1', 'Modelo 2'... (o nível de dentro,
  \     que é a chave em partes.js, aparece ao passar o mouse), e no fim '+ Modelo novo': o próximo nível livre, para desenhar outro modelo.
  \   - peça PRESA POR ÂNCORA (camada de chapéu): só 'Desenho único', o nível 0, que serve em todos os tamanhos
  \     (menos as que têm 'cresceCom', como a gola alta: essas têm um desenho por nível).
  \ ETAPAS: 1. monta a lista [nível, texto]; 2. refaz os botões, mantendo o nível que estava escolhido (ou o 0). As fotos: fotografarNiveis.
*/
  const nome = editor.parte;
  const parte = PARTES[nome];
  const grupo = grupoDaParte(nome);
  let opcoes;
  if (grupo && grupo.sequencia) {
    const modelos = niveisDoGrupo(grupo.partes);
    const proximo = modelos[modelos.length - 1] + 1;
    opcoes = modelos.map((nivel, i) => [nivel, 'Modelo ' + (i + 1)])
      .concat([[proximo, '+ Modelo novo']]);
  } else if (!parteDoTamanho(nome)) {
    opcoes = [[0, 'Desenho único']];
  } else {
    const menor = parte.min !== undefined ? parte.min : -2, maior = parte.max !== undefined ? parte.max : 2;
    opcoes = [];
    for (let nivel = menor; nivel <= maior; nivel++) opcoes.push([nivel, comSinal(nivel)]);
  }
  if (!opcoes.some(([nivel]) => String(nivel) === editor.nivel)) editor.nivel = '0';
  editor.niveisNaTela = opcoes.map(([nivel, texto]) => {
    const folha = criarElemento('canvas', { width: 1, height: 1 });
    const botao = criarElemento('button', { type: 'button', className: 'ed-nivel', title: 'Nível ' + comSinal(nivel), onclick: () => { editor.nivel = String(nivel); carregarMatriz(); } }, [folha, criarElemento('span', { textContent: texto })]);
    botao.setAttribute('aria-pressed', String(nivel) === editor.nivel ? 'true' : 'false');
    return { nivel: nivel, folha: folha, botao: botao };
  });
  editor.tituloNiveis.textContent = grupo && grupo.sequencia ? 'Modelo' : 'Tamanho da parte';
  editor.fileiraNiveis.replaceChildren(...editor.niveisNaTela.map(opcao => opcao.botao));
  editor.caixaNiveis.hidden = opcoes.length < 2;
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
  const nome = editor.parte, nivel = Number(editor.nivel);
  const desenho = figurinhaDoNivel(PARTES[nome], nivel);
  editor.campoX.value = desenho.x;
  editor.campoY.value = desenho.y;
  editor.matriz = desenho.linhas.map(linha => celulasDaLinha(linha).slice());
  const nivelExiste = estiloEmEdicao(nome) ? !!desenhoDoEstilo(PARTES[nome], nivel)
    : temDesenhoProprio(PARTES[nome], String(nivel)) || (sexoAtual !== SEXOS[0].id && PARTES[nome].niveis[nivelDeEmprestimo(PARTES[nome], nivel)] !== undefined);
  editor.ancoras = (nivelExiste && desenho.ancoras) ? JSON.parse(JSON.stringify(desenho.ancoras)) : {};
  const trocouDeSexo = editor.sexoCarregado !== sexoAtual;
  editor.sexoCarregado = sexoAtual;
  atualizarTituloDaParte();
  atualizarSeletorAncora(true);
  editor.selecao = null;
  editor.solta = null;
  editor.ultimoPonto = null;
  editor.eixoSimetria = null;
  editor.pilhaDesfazer = [];
  editor.pilhaRefazer = [];
  marcarFerramentas();
  atualizarCoresDeOrigem();
  renderizarGrade();

  if (ehPeca(nome) && !itensVestidos.has(PARTES[nome].item)) aplicarItem(PARTES[nome].item, true);
  if (PARTES[nome].idGola) golasDosItens[PARTES[nome].item] = PARTES[nome].idGola;   // a roupa passa a usar a gola que está aberta, para dar para ver o que se desenha
  partesOcultas.delete(parteOriginal(parteGuia(nome)));   // a parte que está SEM volta a aparecer, para dar para ver o que se desenha
  if (parteDoTamanho(nome)) formas[parteDoTamanho(nome)] = nivel;   // a peça de desenho único não muda o corpo
  atualizarTela();
  aplicarMatriz(false);
  marcarParteAberta();
  agendarMiniaturasDoEditor(trocouDeSexo);   // no outro corpo, todas as partes têm outro desenho
}

function atualizarTituloDaParte() {
/* \ SERVE PARA: Escrever o que está aberto: o nome no passo 2, o corpo-base ligado no passo 1 e, em Linhas elásticas, o teste do comprimento (só nas partes que esticam). */
  const nome = editor.parte, entrada = entradasDoEditor().find(outra => outra.id === entradaDaParte(nome));
  editor.nomeDaParte.textContent = 'Desenhe: ' + (entrada ? entrada.rotulo : nome);
  editor.caixaSexo.hidden = vistaDosDesenhos() !== VISTAS[0].id;   // as vistas novas só têm o masculino
  editor.botoesSexo.forEach((botao, i) => botao.setAttribute('aria-pressed', SEXOS[i].id === sexoAtual ? 'true' : 'false'));
  const grupo = grupoDaParte(parteGuia(nome));
  editor.testeDoComprimento.hidden = !grupo || !grupo.partes.every(temComprimentoProprio);
  if (grupo) editor.seletorComprimento.value = String(comprimentos[grupo.partes[0]] || 0);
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
  const nome = editor.parte;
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
  const nome = editor.parte;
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
  const nome = editor.parte, nivel = editor.nivel;
  const copias = PARTES_ORIGINAIS, fonte = fonteDoEditor(nome);
  const idEstilo = estiloEmEdicao(nome) ? estilosEscolhidos[nome] : null;
  const copia = copias[nome] && (idEstilo ? (copias[nome].estilos || {})[idEstilo] : copias[nome]);   // no estilo, o original do estilo
  const originais = copia ? niveisDoSexo(copia, false) : null;   // um item (ou estilo) criado agora no editor não tem original
  const original = originais && originais[nivel];
  if (original) niveisDoSexo(fonte, true)[nivel] = JSON.parse(JSON.stringify(original));
  else if (niveisDoSexo(fonte, false)) delete niveisDoSexo(fonte, false)[nivel];
  carregarMatriz();
  avisarNoEditor(original ? 'Nível restaurado ao desenho do script.' : 'Este nível não existe no script: foi apagado (vale o rascunho ou o nível 0).');
}

function copiarCodigo(texto) {
/* \ SERVE PARA: Copiar um código para a área de transferência do computador. Se o navegador não deixar, abre o campo com o texto e copia dele. */
  const avisar = () => { avisarNoEditor('Código copiado.'); };
  const copiarDoCampo = () => { editor.campoCodigo.value = texto; editor.detalhesCodigo.open = true; editor.campoCodigo.select(); document.execCommand('copy'); avisar(); };
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(avisar, copiarDoCampo);
  else copiarDoCampo();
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
  \   4. Escreve onde colar o código e os detalhes (Posição e tamanho): tamanho, área ocupada e, se a parte está presa a outra, quanto ela está deslocada no desenho.
  \   5. Atualiza o retângulo verde, redesenha e, se gravou, refaz as miniaturas do editor.
*/
  const nome = editor.parte, nivel = editor.nivel, parte = PARTES[nome];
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
  if (parte.vista) codigo = '// VISTA: cole este nível no arquivo vistas.js, em PARTES_DAS_VISTAS, na vista ' + parte.vista + ', parte ' + parte.original + ':\n' + codigoDoNivel(nivel, desenhoNovo, '');
  else if (parte.idGola) codigo = '// A GOLA: cole dentro de GOLAS, no arquivo itens.js (no lugar da antiga). Ela vale para todas as roupas de cima.\n' + codigoDaGola(parte.idGola);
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
  editor.textoDetalhes.textContent = nome + (estiloEmEdicao(nome) ? ' (estilo ' + rotuloDoEstilo(nome, estilosEscolhidos[nome]) + ')' : '') + (sexoAtual !== SEXOS[0].id && !parte.vista ? ' (' + sexoAtual + (temDesenhoProprio(parte, nivel) ? '' : ', ainda rascunho') + ')' : '') + ', nível ' + nivel + ': ' + largura + ' colunas x ' + linhas.length + ' linhas, '
    + 'ocupa x ' + x + ' a ' + (x + largura - 1) + ' e y ' + y + ' a ' + (y + linhas.length - 1) + '.' + presa;

  editor.textoOndeColar.textContent = 'Cole no ' + (parte.vista ? 'vistas.js, na vista ' + parte.vista + ', parte ' + parte.original + ', nível ' + nivel
    : parte.idGola ? 'itens.js, em GOLAS, no lugar da gola ' + parte.idGola : parte.veste ? 'itens.js, em ITENS, no lugar do item ' + parte.item
    : 'partes.js, na parte ' + nome + ', nível ' + nivel + (sexoAtual !== SEXOS[0].id ? ' (' + sexoAtual + ')' : '') + (estiloEmEdicao(nome) ? ', estilo ' + estilosEscolhidos[nome] : '')) + '.';

  editor.destaque = (editor.destacar && editorAberto()) ? { nome: nome, x: x, y: y, largura: largura, altura: linhas.length } : null;
  desenharTudo();
  if (gravar) agendarMiniaturasDoEditor();
}

function textoEntreAspas(texto) {
/* \ SERVE PARA: Escrever um texto como no código: entre aspas simples, com uma barra antes das aspas que estiverem dentro (ex.: Edu's -> 'Edu\'s'). */
  return "'" + String(texto).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

function codigoDoNivel(nivel, desenho, recuo) {
/*
  \ SERVE PARA: O texto de UM nível, pronto para o script: a chave, x e y, as âncoras (se houver) e as linhas, cada uma com o y dela.
  \ É usado nas partes do corpo (em 'Ver o código') e em cada nível das peças (codigoDoItem). 'recuo' são os espaços na frente de cada linha.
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
  if (gola.vaoDaGravata) campos.push('    vaoDaGravata: { ' + Object.keys(gola.vaoDaGravata).map(linha => linha + ': [' + gola.vaoDaGravata[linha].join(', ') + ']').join(', ') + ' }');
  if (gola.cresceCom) campos.push('    cresceCom: ' + textoEntreAspas(gola.cresceCom));
  if (gola.z !== undefined) campos.push('    z: ' + gola.z);
  if (gola.niveis && gola.niveis['0']) campos.push(niveis(gola.niveis, '    '));
  const sexos = Object.keys(gola.sexos || {}).filter(sexo => (gola.sexos[sexo].niveis || {})['0']);
  if (sexos.length) campos.push('    sexos: {\n' + sexos.map(sexo => '      ' + sexo + ': {\n' + niveis(gola.sexos[sexo].niveis, '        ') + '\n      }').join(',\n') + '\n    }');
  return '  ' + id + ': {\n' + campos.join(',\n') + '\n  },';
}

function codigoDoItem(idItem) {
/*
  \ SERVE PARA: O código de um item INTEIRO, no formato de itens.js (o editor mostra isso em 'Ver o código' quando a parte aberta é uma peça).
  \ ETAPAS:
  \   1. Escreve nome, guia, etiquetas, a camada (só se não for a 'principal'), o gênero (só se não for unissex) e as cores (com 'alfa' só quando a área é transparente).
  \   2. Para cada peça: 'cobre', 'gola', 'cos', 'cano', 'cinto', 'detalhe', 'faixa', 'z', 'opcional', 'pontos', 'prende', 'elasticas' e 'esticaCom' (se tiver), os níveis de detalhes em ordem (-2 a +2) e os detalhes próprios de cada corpo-base em 'sexos'.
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
      + (area.fixa ? ', fixa: true' : '') + (area.alfa !== undefined ? ', alfa: ' + area.alfa : '') + ', opcoes: ' + lista(area.opcoes) + ' }';
  });

  const pecas = Object.keys(item.pecas).map(nomeParte => {
    const peca = item.pecas[nomeParte];
    const campos = [];
    if (peca.cobre) campos.push('cobre: ' + textoEntreAspas(peca.cobre));
    if (peca.gola) campos.push('gola: ' + textoEntreAspas(peca.gola));
    if (peca.cos) campos.push('cos: true');
    if (peca.cano) campos.push('cano: true');
    if (peca.cinto) campos.push('cinto: true');
    if (peca.detalhe) campos.push('detalhe: true');
    const codigoDaFaixa = faixa => 'faixa: { de: ' + textoEntreAspas(faixa.de) + ', linhas: ' + faixa.linhas + ' }';
    if (peca.faixa) campos.push(codigoDaFaixa(peca.faixa));
    if (peca.z !== undefined) campos.push('z: ' + peca.z);
    if (peca.opcional) campos.push('opcional: ' + textoEntreAspas(peca.opcional));
    if (peca.pontos) campos.push('pontos: { ' + Object.keys(peca.pontos).map(numero => numero + ': ' + textoEntreAspas(peca.pontos[numero])).join(', ') + ' }');
    if (peca.prende) campos.push('prende: { em: ' + textoEntreAspas(peca.prende.em) + ', ponto: ' + textoEntreAspas(peca.prende.ponto) + ', meu: ' + textoEntreAspas(peca.prende.meu) + (peca.prende.linha !== undefined ? ', linha: ' + peca.prende.linha : '') + ' }');
    if (peca.elasticas) campos.push('elasticas: { ' + Object.keys(peca.elasticas).map(lista => lista + ': [' + peca.elasticas[lista].join(', ') + ']').join(', ') + ' }');
    if (peca.esticaCom) campos.push('esticaCom: ' + lista(peca.esticaCom));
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
    + (item.camuflagem ? '    camuflagem: ' + textoEntreAspas(item.camuflagem) + ',\n' : '')
    + (item.regulamento ? '    regulamento: ' + textoEntreAspas(item.regulamento) + ',\n' : '')
    + (item.passaNaGola ? '    passaNaGola: true,\n' : '')
    + (item.esconde ? '    esconde: ' + lista(item.esconde) + ',\n' : '')
    + (item.listras ? '    listras: { de: ' + item.listras.de + ', ate: ' + item.listras.ate + ', cada: ' + item.listras.cada + ' },\n' : '')
    + '    cores: { ' + cores.join(', ') + ' },\n'
    + '    pecas: {\n' + pecas.join(',\n') + '\n    }\n'
    + '  },';
}

function atualizarListaVeste() {
/*
  \ SERVE PARA: Montar a lista 'Veste' da janela Criar item novo: só as partes do CORPO (uma peça não veste outra peça),
  \ divididas por guia como o seletor 'Parte' (função opcoesPorGuia).
*/
  editor.criar.veste.replaceChildren(...opcoesPorGuia(entradasDoEditor().filter(entrada => !ehPeca(entrada.id))));
}

function atualizarListaDeTipos() {
/* \ SERVE PARA: A lista 'Tipo' da janela Criar item novo: os tipos (TIPOS_DE_ITEM) da guia escolhida em 'Guia'. */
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
  \ SERVE PARA: O botão 'Criar item' da janela Criar item novo.
  \ ETAPAS:
  \   1. Confere os campos: precisa de um nome e de pelo menos uma parte em 'Veste'.
  \   2. Monta o item: id tirado do nome, a guia, as etiquetas (separadas por vírgula, em minúsculas) e uma área de cor A.
  \      Cada parte escolhida vira uma peça: com 'cobre' ligado, a peça já tem a silhueta na cor A; desligado, ganha um
  \      nível 0 vazio de Largura x Altura, no canto da parte (para desenhar um formato próprio).
  \   3. Põe o item em ITENS e as peças em PARTES (registrarPecasDoItem), e veste no personagem (com histórico).
  \   4. Refaz as listas do editor e do painel e abre a primeira peça no editor, pronta para desenhar.
  \ O item vale nesta aba. Para ficar para sempre, copie o código (passo 3) para itens.js.
*/
  const campos = editor.criar;
  const nome = campos.nome.value.trim();
  const partes = [...campos.veste.selectedOptions].map(opcao => opcao.value);
  if (vistaAtual !== VISTAS[0]) definirVista(VISTAS[0]);   // o item novo é desenhado na vista de sempre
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
  if (CATEGORIAS.find(c => c.id === categoriaAtual).tipo === 'itens') renderizarPainel();   // o cartão novo aparece no painel do criador

  editor.filtroGuia = campos.guia.value;
  editor.campoBusca.value = '';
  editor.parte = pecasDoItem(idItem)[0];
  montarFiltroDoEditor();
  editor.nivel = String(nivelEmUso(editor.parte));
  carregarMatriz();
  campos.nome.value = '';
  campos.aviso.textContent = '';
  editor.janelaCriar.close();
  avisarNoEditor('Criado: ' + nome + '. Desenhe as peças e copie o código.');
}

function sincronizarEditor() {
/*
  \ SERVE PARA: Se a parte aberta no editor mudou de nível ou de corpo-base pelo painel (ou pelo desfazer), o editor passa a mostrar o desenho novo.
  \ Uma peça de item muda junto com a parte que veste (nivelEmUso).
*/
  if (!editorAberto()) return;
  const nome = editor.parte;
  editor.seletorComprimento.value = String(comprimentos[parteGuia(nome)] || 0);
  if (String(nivelEmUso(nome)) !== editor.nivel || editor.sexoCarregado !== sexoAtual) {
    editor.nivel = String(nivelEmUso(nome));
    carregarMatriz();
  }
}

function alternarDesenvolvedor() {
/*
  \ SERVE PARA: Os botões 'Desenvolvedor' e 'Sair': entram na tela do modo Desenvolvedor e voltam ao criador.
  \ COMO FUNCIONA: a classe 'modo-dev' no <body> faz o CSS esconder o criador (categorias, painel e botões do topo) e mostrar o editor.
  \ O personagem é o mesmo nas duas telas: a caixa .palco (quadro, zoom e fundos) muda de lugar, para dentro do editor e de volta.
  \ Na primeira vez, a janela 'Como usar' abre sozinha (lembrada em localStorage 'dw-dev-ajuda').
*/
  if (!editor.painel) return;
  const ligar = editor.painel.hidden, palco = document.querySelector('.palco');
  fecharJanelinha();
  editor.painel.hidden = !ligar;
  document.body.classList.toggle('modo-dev', ligar);
  $('acoesDev').hidden = !ligar;
  $('barraVistas').hidden = !ligar;
  if (ligar) editor.lugarDoPalco.append(palco); else $('app').insertBefore(palco, editor.painel);
  if (!ligar && vistaAtual !== VISTAS[0]) definirVista(VISTAS[0]);   // fora do modo Desenvolvedor o personagem fica sempre na vista normal
  if (ligar) { atualizarListaDoEditor(); editor.nivel = String(nivelEmUso(editor.parte)); carregarMatriz(); }
  else { versaoDosDesenhos++; atualizarTela(); }   // o painel do criador mostra o que foi desenhado (as fotos guardadas não valem mais)
  aplicarMatriz(false);   // liga ou desliga o retângulo verde e redesenha
  window.scrollTo(0, 0);
  if (!ligar) return;
  try {
    if (!localStorage.getItem('dw-dev-ajuda')) editor.janelaAjuda.showModal();
    localStorage.setItem('dw-dev-ajuda', 'visto');
  } catch (erro) { /* sem memória no navegador: a ajuda fica só no botão */ }
}
