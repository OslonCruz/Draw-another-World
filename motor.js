// =============================================================================
// DRAW'ANOTHER WORLD — motor.js: O MOTOR DE DESENHO E O HISTÓRICO
// =============================================================================
/*
  \ SERVE PARA: Transformar as PARTES (partes.js) e os ITENS (itens.js) no personagem montado, e guardar as mudanças:
  \   1. a paleta e o estado: o que está escolhido agora (ETAPAS 1 e 3);
  \   2. o motor: como cada parte vira pixels e se pendura nas outras pelas âncoras (ETAPA 4);
  \   3. as regras de forma, comprimento e altura geral (ETAPA 5);
  \   4. o caminho único de toda mudança (função mudar), o desfazer/refazer e a memória do navegador (ETAPA 6).

  \ ORDEM: é o 5º arquivo carregado pelo index.html, depois de interface.js e antes de cor.js.
  \ Os arquivos .js dividem as mesmas variáveis e funções: o que está num pode ser usado nos outros.
  \ Só o que RODA NA HORA em que o arquivo carrega precisa vir de um arquivo carregado antes; as funções
  \ chamadas depois (por um botão, por exemplo) podem estar em qualquer arquivo. Por isso a página só
  \ começa (função iniciarPagina, no fim do interface.js) quando TODOS os arquivos terminaram de carregar.

  \ PALAVRAS QUE APARECEM MUITO:
  \   parte        : um pedaço do corpo com nome (testa, peito, bracoEsq...). Fica em PARTES.
  \   nível        : qual desenho da parte está em uso, de -2 a +2 (0 = o desenho padrão).
  \   forma        : o nível de desenho escolhido para a parte (mais magra, mais larga...).
  \   comprimento  : quantas linhas a parte ganha (+) ou perde (-), repetindo ou tirando as linhas elásticas.
  \   altura geral : põe o mesmo comprimento em todas as partes do CORPO de uma vez.
  \   grupo        : o que vira um cartão no painel (ex.: Braços = bracoEsq + bracoDir).
  \   plano 64x64  : o "papel quadriculado" do personagem: x de 0 a 63 (esquerda para direita), y de 0 a 63 (cima para baixo).
  \   item         : uma roupa ou um acessório do catálogo ITENS (arquivo itens.js). Vestido ou não.
  \   peça         : o pedaço do item que veste UMA parte do corpo (a calça tem 3: quadril e as duas pernas).
  \                  Dentro de PARTES ela se chama 'item.parte' (ex.: 'calcaJeansEdu.quadril') e anda junto com a parte que veste.
*/


// =============================================================================
// ETAPA 1: A PALETA E AS PARTES (os desenhos estão em partes.js)
// =============================================================================

const PALETA = [null, '#000000', '#2b2b2b', '#555555', '#808080', '#aaaaaa', '#d5d5d5', '#ffffff'];
/*
  \ SERVE PARA: Traduzir cada TOM (dígito 0 a 7) dos pixels com Z (ex.: Z4) numa cor da pele. O tom é a posição na lista:
  \   0 = transparente (não pinta nada), 1 = preto, 2 a 6 = os tons da pele (2 o mais escuro, 6 a luz), 7 = branco.
  \ As cores 2 a 6 são trocadas pela aba Cor (função aplicarTom); por isso esta lista não é "const" por dentro.
*/

/*
  \ AS PARTES DO CORPO moram no arquivo partes.js (a lista PARTES, com o manual do formato de uma parte).
  \ Ele é carregado antes deste arquivo (veja o index.html). Os desenhos ficam fora daqui para a frente Arte
  \ trabalhar neles sem esbarrar no motor e na interface (decisão 48).
*/

Object.keys(ITENS).forEach(registrarPecasDoItem);
/*
  \ SERVE PARA: Pôr as PEÇAS dos itens (roupas e acessórios, do arquivo itens.js) dentro de PARTES, com o nome 'item.parte'
  \ (ex.: 'calcaJeansEdu.quadril'). Assim o motor de desenho, as cores por letra e o editor tratam a peça como
  \ qualquer outra parte, sem precisar de um segundo mecanismo. O desenho das partes do corpo continua intocado.
  \ Veja registrarPecasDoItem (ETAPA 4) para saber o que cada peça ganha.
*/

registrarPartesDasVistas();
/*
  \ SERVE PARA: (0-07-001) Pôr os desenhos das vistas novas (vistas.js) dentro de PARTES, com o nome 'vista.parte'
  \ (ex.: 'costasDireita.peito'), do mesmo jeito que as peças dos itens. Veja AS VISTAS (ETAPA 4).
*/

const PARTES_ORIGINAIS = JSON.parse(JSON.stringify(PARTES));
/*
  \ SERVE PARA: Uma cópia intacta das PARTES, feita antes de qualquer edição.
  \ O editor grava as suas mudanças direto em PARTES; o botão 'Restaurar este nível' busca o desenho original aqui.
  \ COMO FUNCIONA: JSON.stringify transforma tudo em texto e JSON.parse monta de volta: o resultado é uma cópia
  \ independente (mexer numa não mexe na outra).
*/

const CORES_ANCORA = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#00c7be', '#32ade6', '#5e5ce6', '#bf5af2', '#ff2d95'];
/* \ SERVE PARA: Uma cor para cada âncora (1 a 9), usada no editor e nos pixels coloridos sobre o desenho. */

const CHAO_Y = 50;
/* \ SERVE PARA: A linha onde começa o chão cinza do fundo 'Tirinha' (os pés terminam na linha 53, então pisam no chão). */


// =============================================================================
// ETAPA 3: O ESTADO E AS FOLHAS DE DESENHO
// =============================================================================

// ---------- O personagem (é isto que o histórico e a memória do navegador guardam) ----------

const formas = {};
/* \ SERVE PARA: O nível de FORMA de cada parte (-2 a +2). Ex.: formas.testa = 1. Começa tudo em 0 (preenchido logo abaixo). */

const comprimentos = {};
/* \ SERVE PARA: O COMPRIMENTO de cada parte com linhas elásticas: quantas linhas ela ganha (+) ou perde (-). Ex.: comprimentos.peito = 2. */

partesDoCorpo().forEach(nome => { formas[nome] = 0; });   // as peças não têm forma própria: usam a da parte que vestem

const ladosSeparados = {};
/* \ SERVE PARA: Quais grupos estão com o interruptor 'Separar' ligado. Ex.: ladosSeparados.bracos === true. */

const estilosEscolhidos = {};
/*
  \ SERVE PARA: O ESTILO escolhido de cada parte que tem 'estilos' em partes.js. Ex.: estilosEscolhidos.abdomen = 'liso'.
  \ Sem entrada = o estilo NATURAL (os desenhos de 'niveis' da parte, os de sempre). O estilo não muda o tamanho:
  \ o nível continua em 'formas'. Veja desenhoDoEstilo.
*/

const coresDasPartes = {};
/*
  \ SERVE PARA: As cores escolhidas pelo usuário, por parte e por letra (ex.: coresDasPartes.olhoEsq = { A: '#3f6f3a' }). Sem entrada = o 'padrao' do código.
  \ Nos itens a cor é do ITEM inteiro, não de cada peça: coresDasPartes.calcaJeansEdu = { A: '#2b2b2b' } (veja donoDaCor).
*/

const partesOcultas = new Set(partesOpcionais());
/*
  \ SERVE PARA: As partes que o personagem está SEM agora (a opção 'Sem' dos grupos com 'opcional'). Ex.: Set { 'olhoEsq', 'olhoDir' }.
  \ Começa com todas as partes opcionais: o personagem novo nasce sem rosto. A parte continua com a forma e a cor dela guardadas:
  \ escolher um formato de novo faz ela voltar como estava.
*/

const opacidadesEscolhidas = {};
/*
  \ SERVE PARA: A opacidade escolhida pelo usuário, por dono da cor e por letra, de 0 a 1 (ex.: opacidadesEscolhidas.oculos = { B: 0.5 }).
  \ Sem entrada = a do código ('alfa' da área; sem 'alfa' = 1, opaca). Igual à cor: no item vale para todas as peças.
*/

let opacidadeDoPersonagem = 1;
/* \ SERVE PARA: A opacidade do personagem inteiro, de 0,1 a 1 (cartão "Opacidade" da guia Cor). Aplicada sobre o personagem já montado (veja carimbarPersonagem). */

const alturasDosItens = {};
/*
  \ SERVE PARA: A altura que o usuário escolheu para cada item com 'alturaAjustavel' (ex.: o chapéu mais alto ou mais baixo):
  \ alturasDosItens.chapeuAbaLarga = 1 sobe o chapéu 1 pixel. Item sem entrada = 0, a altura desenhada.
  \ É a ÂNCORA que anda (veja mapaDaParte), então todas as camadas do item sobem e descem juntas.
*/

const camadasTiradas = new Set();
/*
  \ SERVE PARA: As camadas opcionais que o usuário escolheu deixar SEM, pelo nome da peça. Ex.: Set { 'franja' } = cabelo sem franja.
  \ Vale para o personagem, não para um item só: trocar de cabelo mantém a escolha. Veja 'opcional' em itens.js.
*/

const golasDosItens = {};
/*
  \ SERVE PARA: A gola que o usuário escolheu para cada roupa de cima (fileira 'Gola' do cartão):
  \ golasDosItens.camiseta = 'v'. Item sem entrada = a gola do desenho ('gola' em itens.js). Os tipos ficam em GOLAS (itens.js).
*/

const itensPorDentro = new Set();
/*
  \ SERVE PARA: As roupas de cima que estão POR DENTRO da roupa de baixo (a chave "Por dentro da calça" do cartão).
  \ Ex.: Set { 'camisaMangaLonga' }. Com a camisa aqui, o cós da calça é pintado por cima da barra da camisa (veja zDaParte).
*/

const itensVestidos = new Set();
/* \ SERVE PARA: Os ids dos itens (de ITENS) que o personagem está vestindo agora. Ex.: Set { 'calcaJeansEdu', 'tenisEdu' }. */

const guardadosPelaFarda = {};
/*
  \ SERVE PARA: O cabelo e a barba que o uniforme tirou, para voltarem quando ele sair (veja seguirRegulamento).
  \ Ex.: { cabelo: { era: 'cabeloLongo', entrou: 'cabeloMilitar' }, barba: { era: 'barbaCurta', entrou: null } }.
*/

let sexoAtual = 'masculino';
/* \ SERVE PARA: O corpo-base escolhido na guia Gênero: o id de um item de SEXOS. Muda qual desenho cada parte usa (veja desenhoDoNivel). */

let tomAtual = 'cinza';
/* \ SERVE PARA: O tom de pele escolhido: 'cinza' (molde), um id de TONS_PELE ('pele1'...) ou uma cor '#rrggbb' (tom livre). */


// ---------- A tela (não entra no histórico) ----------

let vistaAtual = VISTAS[0];     // a direção em que o personagem está virado (só muda no modo Desenvolvedor)
let categoriaAtual = 'corpo';   // a categoria aberta no painel
let fundoAtual = 'tirinha';     // um dos FUNDOS
let reflexoLigado = false;      // a chave 'Reflexo' embaixo do quadro: o reflexo do personagem no chão
let horarioAtual = 'meiodia';   // o id de um dos HORARIOS (o horário do dia escolhido no Cenário)
let pintandoNoHorario = false;  // true só enquanto montarPersonagem pinta: aí corDoPixel usa as cores do horário
let somLigado = true;

const camera = { zoom: 1, focoX: 32, focoY: 32 };
/*
  \ SERVE PARA: A câmera do quadro.
  \   zoom         : um dos ZOOMS (interface.js). De 1x a 6x aproxima; abaixo de 1x afasta, para ver o personagem de longe.
  \   focoX, focoY : o ponto do plano 64x64 que fica no MEIO do quadro (começa no centro, 32 e 32).
*/

const arraste = { ativo: false, ultimoX: 0, ultimoY: 0, folha: null, camera: null, mudarZoom: null };
/*
  \ SERVE PARA: O arraste com o mouse ou o dedo: se está acontecendo, onde o mouse estava no último movimento, em qual folha
  \ ele começou (o quadro ou a janela de exportar), a câmera dela e a função que põe o zoom e redesenha.
*/

let atualizadoresDoPainel = [];
/* \ SERVE PARA: Uma função por pedaço do painel que precisa se atualizar quando o personagem muda (valores, botões ativos...). */

let fileirasDeMiniaturas = [];
/* \ SERVE PARA: As fileiras de miniaturas visíveis. Cada uma sabe fotografar as suas opções (função renderizarFileira). */

let identificacoesDoPainel = [];
/*
  \ SERVE PARA: As miniaturas de IDENTIFICAÇÃO dos títulos dos cartões (o quadradinho ao lado do nome). Cada uma é
  \ { canvas, partes, preparar, chave } e é fotografada por renderizarIdentificacao.
*/

const cartoesAbertos = new Set(['altura', 'tom', 'sexo', 'expressoes', 'itens-cabelo', 'cor-cabelo', 'itens-barba', 'itens-pele']);
/* \ SERVE PARA: Quais cartões estão com as variações à mostra. Começa com a Altura (Corpo), o Tom (Cor) o Gênero e as Expressões. */

const historico = { passado: [], futuro: [] };
/* \ SERVE PARA: O desfazer e o refazer. Cada item é uma "foto" do personagem em texto (função estadoEmTexto). */

const editor = { painel: null, destaque: null };
/*
  \ SERVE PARA: O estado do editor de partes (modo Desenvolvedor). O resto dos campos é criado em criarEditor.
  \   painel   : a caixa do editor no HTML (ou null se a página não tiver uma).
  \   destaque : o retângulo verde que marca a parte em edição sobre o desenho (ou null).
  \ Fica aqui em cima porque o desenho (desenharTudo) também consulta o editor.
*/


// ---------- As folhas de desenho (canvas) ----------

function criarFolha64() {
/*
  \ SERVE PARA: Criar uma folha de desenho invisível de 64x64 (só existe na memória, não aparece na página).
  \ COMO FUNCIONA: cria um <canvas> que nunca é posto no HTML, pega o pincel 2D e desliga a suavização
  \ (sem suavização, ampliar não borra os pixels).
  \ DEVOLVE: { folha, pincel }.
*/
  const folha = document.createElement('canvas');
  folha.width = folha.height = 64;
  const pincel = folha.getContext('2d');
  pincel.imageSmoothingEnabled = false;
  return { folha: folha, pincel: pincel };
}

const canvasTela = document.getElementById('meuCanvas');
const ctxTela = canvasTela.getContext('2d');
ctxTela.imageSmoothingEnabled = false;
/*
  \ A folha VISÍVEL (o <canvas id="meuCanvas"> do quadro) e o seu pincel ('ctx' = contexto de desenho).
  \ É nela que a câmera mostra o resultado final, com zoom e arraste.
*/

const { folha: canvasMontagem, pincel: ctxMontagem } = criarFolha64();
/*
  \ A folha de MONTAGEM: o personagem é montado aqui, parte por parte, no tamanho real (64x64).
  \ Depois a câmera copia esta folha para a tela. As miniaturas e a imagem exportada também saem daqui.
  \ (A escrita "const { folha: a, pincel: b } = ..." pega os dois campos do objeto e dá nomes novos para eles.)
*/

const { folha: canvasReflexo, pincel: ctxReflexo } = criarFolha64();
/* \ Uma cópia do personagem montado, sem as marcas do editor: é ela que aparece de cabeça para baixo no reflexo. */

const { folha: personagemExportado, pincel: pincelExportado } = criarFolha64();
/* \ Outra cópia do personagem, feita ao abrir a janela de exportar: assim, mover a imagem não precisa montar tudo de novo. */

const { folha: canvasRealce, pincel: ctxRealce } = criarFolha64();
const { folha: canvasMascara, pincel: ctxMascara } = criarFolha64();
/* \ Duas folhas de rascunho para o efeito de realce (a parte que mudou pisca em verde). Veja prepararRealce. */


// =============================================================================
// ETAPA 4: O MOTOR DE DESENHO
// =============================================================================

// ---------- Itens: as peças de roupa e acessório dentro de PARTES ----------

function idDaPeca(idItem, nomeParte) {
/* \ SERVE PARA: O nome da peça dentro de PARTES: o id do item + ponto + a parte que ela veste. Ex.: ('tenisEdu', 'peEsq') -> 'tenisEdu.peEsq'. */
  return idItem + '.' + nomeParte;
}

function registrarPecasDoItem(idItem) {
/*
  \ SERVE PARA: Pôr as peças de UM item de ITENS dentro de PARTES (roda ao abrir a página e quando o editor cria um item novo).
  \ COMO FUNCIONA: a peça que entra em PARTES é o MESMO objeto que está em ITENS (não é uma cópia). Por isso o que o
  \ editor pinta numa peça já fica no item, e o código do item sai sempre atualizado (veja codigoDoItem).
  \ ETAPAS:
  \   1. Garante que o item tem 'cores' (mesmo vazio) e cada peça tem 'niveis' (mesmo vazio).
  \   2. Para cada peça, anota três coisas que o script usa (elas NÃO vão para o código do item):
  \        item  : o id do item (para achar o nome, a guia e as cores);
  \        veste : a parte do corpo que a peça veste (é ela que dita nível, posição e comprimento);
  \                Numa peça PRESA POR ÂNCORA (com 'prende'), é a parte onde ela se prende. Aí o nome da peça é livre
  \                ('fundo', 'copa', 'aba'...), e o item pode ter várias camadas na mesma parte do corpo.
  \        cores : as cores do item (a peça pinta 'A4' com a mesma cor A que o item inteiro).
  \   3. Peça de uma parte que não existe é ignorada (um erro de digitação em itens.js não quebra a página).
*/
  const item = ITENS[idItem];
  item.cores = item.cores || {};
  Object.keys(item.pecas).forEach(nomeParte => {
    const peca = item.pecas[nomeParte];
    const parteVestida = peca.prende ? peca.prende.em : nomeParte;
    if (!PARTES[parteVestida]) return;
    peca.niveis = peca.niveis || {};
    Object.defineProperties(peca, {   // 'enumerable: false' = o campo existe, mas não aparece ao copiar ou escrever o objeto
      item:  { value: idItem, configurable: true },
      veste: { value: parteVestida, configurable: true },
      cores: { value: item.cores, configurable: true }
    });
    PARTES[idDaPeca(idItem, nomeParte)] = peca;
  });
  if (temGola(idItem)) registrarGolasDoItem(idItem);
}

function registrarGolasDoItem(idItem) {
/*
  \ SERVE PARA: Pôr em PARTES a CAMADA de cada gola para uma roupa de cima (ex.: 'camiseta.gola-colarinho'), para o motor de
  \ desenho, as cores e o editor tratarem a gola como qualquer outra peça.
  \ COMO FUNCIONA: os desenhos ('niveis' e 'sexos') são os MESMOS objetos de GOLAS em todas as roupas: editar a gola numa delas
  \ muda em todas. A cor é da roupa: a área D nasce aqui e segue a cor A ('segue'), até o usuário escolher outra.
*/
  const cores = ITENS[idItem].cores;
  if (!cores[COR_DA_GOLA] && cores.A) cores[COR_DA_GOLA] = { rotulo: 'Gola', segue: 'A', opcoes: cores.A.opcoes };
  Object.keys(GOLAS).filter(id => GOLAS[id].niveis).forEach(id => {
    const gola = GOLAS[id];
    gola.sexos = gola.sexos || {};
    const peca = { pontos: { 1: 'cabeca' }, prende: { em: 'peito', ponto: 'cabeca', meu: 'cabeca' }, niveis: gola.niveis, sexos: gola.sexos };
    if (gola.z !== undefined) peca.z = gola.z;
    if (gola.cresceCom) peca.cresceCom = gola.cresceCom;
    Object.defineProperties(peca, {
      item:   { value: idItem },
      veste:  { value: 'peito' },
      cores:  { value: cores },
      idGola: { value: id }
    });
    PARTES[idDaPeca(idItem, 'gola-' + id)] = peca;
  });
}

function camadaDaGola(idItem) {
/* \ SERVE PARA: O nome (em PARTES) da camada da gola que a roupa usa agora, ou null (item sem gola, ou gola só com recorte, como a Fechada). */
  const nome = temGola(idItem) ? idDaPeca(idItem, 'gola-' + golaDoItem(idItem)) : '';
  return PARTES[nome] ? nome : null;
}

const CAMADAS = [
/*
  \ SERVE PARA: As camadas de roupa, de dentro para fora. Cada item diz a sua em 'camada' (sem 'camada' = 'principal').
  \ DUAS REGRAS usam a camada:
  \   1. Quem se tira: vestir um item só tira os itens da MESMA camada que cobrem o MESMO lugar (mesma parte e mesmas linhas).
  \      Ex.: o macacão (principal) tira a calça (principal); a camiseta por baixo (interna) fica, embaixo do macacão.
  \   2. Quem fica por cima: na mesma parte do corpo, a camada de fora é pintada por cima da de dentro.
  \ Para criar mais uma camada, acrescente aqui na posição certa (a ordem da lista é a ordem de dentro para fora).
*/
  { id: 'interna',   nome: 'Por baixo', exemplo: 'camiseta por baixo, meia' },
  { id: 'principal', nome: 'Principal', exemplo: 'calça, camiseta, macacão, tênis' },
  { id: 'externa',   nome: 'Por cima',  exemplo: 'casaco, colete, capa' }
];

function camadaDoItem(idItem) {
/* \ SERVE PARA: A posição da camada do item na lista CAMADAS (0 = a de dentro). Item sem 'camada' (ou com uma que não existe) fica na 'principal'. */
  const posicao = CAMADAS.findIndex(camada => camada.id === ITENS[idItem].camada);
  return posicao >= 0 ? posicao : CAMADAS.findIndex(camada => camada.id === 'principal');
}

function linhasCobertas(nomePeca) {
/*
  \ SERVE PARA: Quais linhas do desenho da parte do corpo (no nível em uso) a peça cobre: uma lista de posições (0 = a de cima).
  \ COMO FUNCIONA: sem 'faixa', todas. Com faixa: { de: 'cima' | 'baixo', linhas: N }, só as N primeiras (cima) ou as N
  \ últimas (baixo). Ex.: a calça que sobe 2 linhas no abdômen cobre as 2 de BAIXO dele: abdomen: { cobre: 'A', faixa: { de: 'baixo', linhas: 2 } }.
  \ As linhas contam no DESENHO (antes de esticar): se o comprimento repete uma linha coberta, a cópia também fica coberta.
*/
  const peca = PARTES[nomePeca];
  const total = figurinhaDoNivel(PARTES[peca.veste], nivelEmUso(nomePeca)).linhas.length;
  const todas = Array.from({ length: total }, (_, i) => i);
  const doCorpo = peca.sexos && peca.sexos[sexoAtual];
  const faixa = (doCorpo && doCorpo.faixa) || peca.faixa;   // a faixa própria deste corpo-base, se houver, vale no lugar da geral
  if (!faixa) return todas;
  const quantas = Math.max(0, Math.min(total, faixa.linhas));
  return faixa.de === 'baixo' ? todas.slice(total - quantas) : todas.slice(0, quantas);
}

const GENEROS_DE_ITEM = { unissex: 'Unissex', masculino: 'Masculina', feminino: 'Feminina' };
/* \ SERVE PARA: Os valores de 'genero' de um item e o nome que aparece no cartão. Sem 'genero' = unissex. */

function generoPermite(idItem) {
/* \ SERVE PARA: Saber se o item serve no corpo-base de agora: unissex serve sempre; masculino e feminino, só no seu. */
  const genero = ITENS[idItem].genero || 'unissex';
  return genero === 'unissex' || genero === sexoAtual;
}

function ehRoupaDeCima(idItem) {
/*
  \ SERVE PARA: Saber se o item pode ir "por dentro" de uma roupa de baixo: ele veste o abdômen (desce até a cintura)
  \ até embaixo e não veste o quadril (não é calça, saia nem macacão). Ex.: camiseta, camisa, blusa.
*/
  const pecas = ITENS[idItem].pecas;
  const barra = pecas.abdomen;
  return !!barra && !pecas.quadril && !barra.cos && !(barra.faixa && barra.faixa.de === 'cima');   // o top, que cobre só o alto do abdômen, não desce até a calça
}

function temCosVestido(camada) {
/* \ SERVE PARA: Saber se há uma roupa de baixo vestida com cós, na camada dada (é aí que a chave "Por dentro" faz sentido). */
  return [...itensVestidos].some(idItem => camadaDoItem(idItem) === camada && Object.values(ITENS[idItem].pecas).some(peca => peca.cos));
}

function itensSeCobrem(idItem, outro) {
/*
  \ SERVE PARA: Saber se dois itens disputam o mesmo lugar: mesma camada E alguma parte do corpo em comum com linhas em comum.
  \ Peça sem 'cobre' (formato próprio, como um chapéu) conta como cobrindo a parte inteira.
  \ O CÓS não conta: é a faixa da cintura da roupa de baixo, que divide o lugar com a barra da camisa (por dentro ou por fora).
  \ O CANO da bota também não conta: ele fica por cima da calça.
  \ Fora da guia Roupas (acessórios, barba), a disputa é pelo CARTÃO: um boné tira o gorro, mas o boné, o lápis na orelha
  \ e o fone, que têm cartões ou lugares diferentes, se usam juntos. Assim um acessório também nunca tira uma roupa.
*/
  if (camadaDoItem(idItem) !== camadaDoItem(outro)) return false;
  if (ITENS[idItem].guia !== ITENS[outro].guia) return false;
  if (ITENS[idItem].guia !== 'roupas') {
    const cartoesDe = id => (TIPOS_DE_ITEM.find(tipo => tipo.id === ITENS[id].tipo) || { cartoes: [] }).cartoes;
    if (cartoesDe(idItem).length) return cartoesDe(idItem).some(cartao => cartoesDe(outro).includes(cartao));
  }
  return pecasDoItem(idItem).some(minha => pecasDoItem(outro).some(dele => {
    if (parteGuia(minha) !== parteGuia(dele) || PARTES[minha].cos || PARTES[dele].cos || PARTES[minha].cano || PARTES[dele].cano) return false;
    const linhasDele = linhasCobertas(dele);
    return linhasCobertas(minha).some(linha => linhasDele.includes(linha));
  }));
}

function ehPeca(nome) {
/* \ SERVE PARA: Saber se um nome de PARTES é uma peça de item (true) ou uma parte do corpo (false). */
  return !!(PARTES[nome] && PARTES[nome].veste);
}

function ehPecaPresa(nome) {
/*
  \ SERVE PARA: Saber se é uma peça PRESA POR ÂNCORA (com 'prende' em itens.js), como as camadas de um chapéu.
  \ Ela tem um desenho só (o nível 0), que serve em todos os níveis da parte: anda com a âncora, mas não estica nem muda de forma.
*/
  return ehPeca(nome) && !!PARTES[nome].prende;
}

function parteGuia(nome) {
/* \ SERVE PARA: A parte do corpo que manda na posição e no nível: para uma peça, a parte que ela veste; para uma parte do corpo, ela mesma. */
  return ehPeca(nome) ? PARTES[nome].veste : nome;
}

function parteDoTamanho(nome) {
/*
  \ SERVE PARA: A parte do corpo que dita o NÍVEL (o tamanho) do desenho: a própria parte ou a que a peça veste.
  \ Peça presa por âncora tem um desenho só (null), a não ser que tenha 'cresceCom': a gola alta cresce com a bochecha.
*/
  if (PARTES[nome].vista) return null;   // o desenho de uma vista nova tem um tamanho só, por enquanto (vistas.js)
  if (ehPecaPresa(nome)) return PARTES[nome].cresceCom || null;
  return parteGuia(nome);
}

function nivelEmUso(nome) {
/* \ SERVE PARA: O nível de forma que a parte (ou a peça) mostra agora: o da parte que dita o tamanho (parteDoTamanho). Sem ela, o 0. */
  return formas[parteDoTamanho(nome)] || 0;
}

function donoDaCor(nome) {
/*
  \ SERVE PARA: Onde a cor escolhida fica guardada em coresDasPartes: no ITEM, para as peças (a calça muda inteira); na própria
  \ parte, para o corpo; e no TIPO, quando ele tem 'corUnica' (o cabelo: todos os cortes usam a mesma cor).
*/
  if (!ehPeca(nome)) return parteOriginal(nome);   // o olho do perfil usa a cor escolhida para o olho
  const idItem = PARTES[nome].item;
  const tipo = TIPOS_DE_ITEM.find(t => t.id === ITENS[idItem].tipo);
  return tipo && tipo.corUnica ? tipo.id : idItem;
}

function areasDoDono(dono) {
/* \ SERVE PARA: As áreas de cor de um dono (veja donoDaCor): de uma parte do corpo, de um item ou de um tipo com 'corUnica' (as de todos os modelos). Dono que não existe = null. */
  if (PARTES[dono]) return PARTES[dono].cores;
  if (ITENS[dono]) return ITENS[dono].cores;
  const tipo = TIPOS_DE_ITEM.find(t => t.id === dono && t.corUnica);
  return tipo ? Object.assign({}, ...Object.values(ITENS).filter(item => item.tipo === dono).map(item => item.cores)) : null;
}

function partesDoCorpo() {
/* \ SERVE PARA: Os nomes de PARTES que são do corpo (sem as peças dos itens e sem os desenhos das vistas novas). */
  return Object.keys(PARTES).filter(nome => !ehPeca(nome) && !PARTES[nome].vista);
}

function pecasDoItem(idItem) {
/* \ SERVE PARA: Os nomes (em PARTES) das peças de um item. Ex.: 'tenisEdu' -> ['tenisEdu.peEsq', 'tenisEdu.peDir']. */
  return Object.keys(ITENS[idItem].pecas).map(nomeParte => idDaPeca(idItem, nomeParte)).filter(nome => PARTES[nome]);
}

function camadaDaPeca(nome) {
/* \ SERVE PARA: O nome da peça dentro do item, sem o id dele. Ex.: 'cabeloCurto.franja' -> 'franja'. */
  return nome.slice(nome.indexOf('.') + 1);
}

function pecaTirada(nome) {
/* \ SERVE PARA: Saber se a peça é uma camada opcional (ex.: a franja) que o usuário deixou SEM. */
  return ehPeca(nome) && !!PARTES[nome].opcional && camadasTiradas.has(camadaDaPeca(nome));
}

function parteEscondida(nome) {
/*
  \ SERVE PARA: Saber se uma parte do corpo está escondida por um item vestido: o campo 'esconde' do item (itens.js) lista as partes.
  \ Ex.: o hijab cobre as orelhas. O que veste a parte escondida (um brinco) some junto,
  \ menos o próprio item que esconde.
*/
  return [...itensVestidos].some(idItem => (ITENS[idItem].esconde || []).includes(parteGuia(nome)) && PARTES[nome].item !== idItem);
}

function partesNaTela() {
/*
  \ SERVE PARA: Tudo o que aparece no personagem agora: as partes do corpo e as peças dos itens vestidos,
  \ menos as partes que estão SEM (partesOcultas) ou escondidas por um item (parteEscondida), as peças que vestem uma delas
  \ e as camadas opcionais tiradas (a franja).
  \ A roupa de cima leva junto a camada da gola escolhida (camadaDaGola).
*/
  const pecasComGola = idItem => pecasDoItem(idItem).concat(camadaDaGola(idItem) || []);
  return partesDoCorpo().concat(...[...itensVestidos].map(pecasComGola)).filter(nome => !partesOcultas.has(parteGuia(nome)) && !parteEscondida(nome) && !pecaTirada(nome));
}

function partesOpcionais() {
/* \ SERVE PARA: As partes dos grupos com 'opcional' (as do rosto): são as que podem ficar SEM, e as que um personagem novo não tem. */
  return GRUPOS.filter(grupo => grupo.opcional).flatMap(grupo => grupo.partes);
}

function zDaParte(nome) {
/*
  \ SERVE PARA: A ordem de empilhamento. A peça sem 'z' próprio fica logo acima da parte que veste:
  \ o z da parte + 0,05, mais 0,01 por camada (a camada de fora fica por cima da de dentro, na mesma parte).
  \ O CÓS (a faixa da cintura da calça) fica um pouquinho abaixo ou acima das outras peças da camada: veja o fim da função.
  \ Limite: entre partes DIFERENTES manda o z do corpo (a roupa do peito fica por cima da roupa do abdômen, como a pele).
  \ Se uma peça precisar furar essa ordem, ela pode ter 'z' próprio em itens.js.
*/
  const parte = PARTES[nome];
  if (parte.idGola && parte.z !== undefined) return parte.z + 0.01 * camadaDoItem(parte.item);   // duas golas altas: a de fora na frente
  if (parte.z !== undefined) return parte.z;
  if (!ehPeca(nome)) return 0;
  if (golaSaiPorCima(nome)) return PARTES.peito.z + 0.05 + 0.01 * CAMADAS.length;   // acima da roupa de fora e da gola dela
  if (ehQuadrilDaCalca(nome)) return PARTES.abdomen.z + 0.05 + 0.01 * camadaDoItem(parte.item)
    + (temCamisaPorFora(camadaDoItem(parte.item)) ? -0.003 : 0.005);   // logo acima do cós, e abaixo da camisa por fora (veja linhasPintadas)
  const z = PARTES[parte.veste].z + 0.05 + 0.01 * camadaDoItem(parte.item) + (parte.idGola && GOLAS[parte.idGola].porFora ? 0.007 : 0);   // o colarinho fica por cima da gravata
  if (parte.cano) return z + 0.004;   // o cano da bota fica por cima da calça
  if (!parte.cos) return z;
  // O cós fica logo ABAIXO das outras peças da mesma camada (a camisa por fora cobre a cintura da calça)
  // ou logo ACIMA delas, quando alguma roupa de cima vestida está por dentro.
  // Na barriga muito grande ele fica sempre abaixo: a barriga, com a camisa, cai por cima da calça.
  const camada = camadaDoItem(parte.item);
  const temCamisaPorDentro = !barrigaSobreACalca() && [...itensPorDentro].some(idItem => itensVestidos.has(idItem) && camadaDoItem(idItem) === camada);
  return z + (temCamisaPorDentro ? 0.004 : -0.004);
}


// ---------- Os desenhos de cada nível ----------

function niveisDoSexo(parte, criar) {
/*
  \ SERVE PARA: A caixa onde ficam os desenhos PRÓPRIOS da parte no corpo-base de agora (sexoAtual).
  \ No masculino é o 'niveis' da parte. Nos outros é 'sexos[<id>].niveis' (criado só se 'criar' for true; senão devolve null).
*/
  if (sexoAtual === SEXOS[0].id || parte.vista) return parte.niveis;   // as vistas novas só têm o masculino, por enquanto
  if (!parte.sexos || !parte.sexos[sexoAtual] || !parte.sexos[sexoAtual].niveis) {
    if (!criar) return null;
    parte.sexos = parte.sexos || {};
    parte.sexos[sexoAtual] = parte.sexos[sexoAtual] || {};
    parte.sexos[sexoAtual].niveis = {};
  }
  return parte.sexos[sexoAtual].niveis;
}

function nivelDeEmprestimo(parte, nivel) {
/*
  \ SERVE PARA: Quando a parte não tem desenho próprio neste corpo-base, de qual nível do MASCULINO ela empresta o desenho
  \ (a regra 'usa' de 'sexos'). Sem regra, é o mesmo nível. Isso é o rascunho: depois você desenha o próprio.
*/
  const regra = sexoAtual !== SEXOS[0].id && parte.sexos && parte.sexos[sexoAtual] && parte.sexos[sexoAtual].usa;
  return (regra && regra[nivel] !== undefined) ? regra[nivel] : nivel;
}

function desenhoDoNivel(parte, nivel) {
/*
  \ SERVE PARA: O desenho bruto de uma parte num nível, no corpo-base de agora. A ordem de busca:
  \   1. o desenho próprio deste corpo-base;  2. o nível emprestado do masculino (regra 'usa');
  \   3. o nível pedido no masculino;  4. o nível '0' do masculino (todo nível que falta "herda" o padrão).
  \ As peças dos itens têm a busca delas (desenhoDaPeca). Um ESTILO escolhido (ex.: abdômen liso) passa na
  \ frente, se ele tiver desenho para este nível (veja desenhoDoEstilo).
  \ A âncora que o desenho do estilo não tiver vem do original.
*/
  if (parte.veste) return desenhoDaPeca(parte, nivel);
  const proprios = niveisDoSexo(parte, false);
  const emprestado = parte.niveis[nivelDeEmprestimo(parte, nivel)];
  const original = (proprios && proprios[nivel] !== undefined) ? proprios[nivel] : emprestado !== undefined ? emprestado : parte.niveis['0'];
  const daFrente = desenhoDoEstilo(parte, nivel);
  if (daFrente) return Object.assign({}, daFrente, { ancoras: Object.assign({}, original.ancoras, daFrente.ancoras) });
  return original;
}

function desenhoDoEstilo(parte, nivel) {
/*
  \ SERVE PARA: O desenho do ESTILO escolhido para a parte, neste nível (ou null: aí vale o desenho natural).
  \ COMO FUNCIONA: um estilo mora em partes.js, dentro da parte: estilos: { liso: { rotulo: 'Liso', niveis: { ... }, sexos: { ... } } }.
  \ A busca é igual à dos desenhos naturais: o próprio do corpo-base de agora; no feminino sem desenho próprio neste
  \ nível (que está mostrando o masculino), o estilo masculino do nível emprestado. Não herda o nível 0: um estilo que
  \ não foi desenhado num nível mostra o desenho natural desse nível (assim nenhum tamanho fica sem desenho).
*/
  if (!parte.estilos) return null;
  const estilo = parte.estilos[estilosEscolhidos[nomeDaParte(parte)]];
  if (!estilo) return null;
  const proprios = niveisDoSexo(estilo, false);
  if (proprios && proprios[nivel] !== undefined) return proprios[nivel];
  if (sexoAtual !== SEXOS[0].id && !temDesenhoProprio(parte, nivel)) {
    const doMasculino = (estilo.niveis || {})[nivelDeEmprestimo(parte, nivel)];
    if (doMasculino !== undefined) return doMasculino;
  }
  return null;
}

function idsDosEstilos(nome) {
/* \ SERVE PARA: Os estilos que a parte tem, em ordem: sempre 'natural' (os desenhos de 'niveis') e depois os de 'estilos'. Ex.: ['natural', 'liso', 'sarado']. */
  return ['natural'].concat(Object.keys((PARTES[nome] && PARTES[nome].estilos) || {}));
}

function rotuloDoEstilo(nome, id) {
/* \ SERVE PARA: O nome de um estilo na tela: 'Natural' ou o 'rotulo' que o estilo tem em partes.js (sem rótulo, o próprio id). */
  if (id === 'natural') return 'Natural';
  const estilo = PARTES[nome].estilos[id];
  return estilo.rotulo || id;
}

const memoriaDeNomes = new Map();
/* \ SERVE PARA: (0-07-002) Os nomes já procurados por nomeDaParte (objeto da parte -> nome). A procura passava por todas as peças de todos os itens, milhares de vezes por desenho. */

function nomeDaParte(parte) {
/* \ SERVE PARA: O nome (a chave em PARTES) de um objeto de parte. Ex.: o objeto do peito -> 'peito'. */
  const guardado = memoriaDeNomes.get(parte);
  if (guardado && PARTES[guardado] === parte) return guardado;
  const achado = Object.keys(PARTES).find(nome => PARTES[nome] === parte) || null;
  if (achado) memoriaDeNomes.set(parte, achado);
  return achado;
}

function desenhoDaPeca(peca, nivel) {
/*
  \ SERVE PARA: Os DETALHES de uma peça num nível (o que ela desenha por cima da silhueta). A ordem de busca:
  \   1. os detalhes próprios do corpo-base de agora (no masculino, o 'niveis' da peça; no feminino, 'sexos.feminino.niveis');
  \   2. se o corpo, neste nível, está mostrando um desenho do MASCULINO (o feminino ainda não tem o próprio, ou o nível falta),
  \      os detalhes masculinos desse mesmo desenho: eles encaixam, porque o corpo por baixo é o mesmo;
  \   3. senão, nenhum detalhe: um desenho vazio (só 'Z0') do tamanho da parte do corpo naquele nível.
  \      Ele serve de ponto de partida no editor: a grade já abre do tamanho e no lugar certo.
  \ Não existe "herdar o nível 0" aqui: um detalhe do nível 0 não encaixaria num corpo de outro formato.
*/
  const proprios = niveisDoSexo(peca, false);
  if (proprios && proprios[nivel] !== undefined) return proprios[nivel];
  if (peca.prende && peca.niveis['0']) return peca.niveis['0'];   // presa por âncora: um desenho só, para todos os níveis e gêneros
  const corpo = PARTES[peca.veste];
  const nivelDoMasculino = nivelDeEmprestimo(corpo, nivel);
  const desenhoMostrado = corpo.niveis[nivelDoMasculino] !== undefined ? nivelDoMasculino : 0;   // o corpo também cai no 0 quando o nível falta
  const corpoMostraOMasculino = sexoAtual === SEXOS[0].id || !temDesenhoProprio(corpo, nivel);
  if (corpoMostraOMasculino && peca.niveis[desenhoMostrado] !== undefined) return peca.niveis[desenhoMostrado];
  const molde = desenhoDoNivel(corpo, nivel);
  return { x: molde.x, y: molde.y, linhas: molde.linhas.map(linha => PIXEL_VAZIO.repeat(celulasDaLinha(linha).length)) };
}

function temDesenhoProprio(parte, nivel) {
/* \ SERVE PARA: Saber se o nível tem desenho gravado para o corpo-base de agora (sem contar os emprestados nem o nível 0 herdado). */
  const proprios = niveisDoSexo(parte, false);
  return !!proprios && proprios[nivel] !== undefined;
}

function figurinhaDoNivel(parte, nivel) {
/*
  \ SERVE PARA: Pegar o desenho de uma parte num nível: { x, y, linhas, ancoras } (veja desenhoDoNivel para saber de onde vem).
*/
  const desenho = desenhoDoNivel(parte, nivel);
  return { x: desenho.x, y: desenho.y, linhas: desenho.linhas, ancoras: desenho.ancoras || null };
}

const memoriaDeCelulas = new Map();
const LETRA_DO_CORPO = 'Z';
/*
  \ SERVE PARA: A letra dos pixels que usam a cor do CORPO (a pele, da PALETA): 'Z4' = tom 4 da pele (0-06-013).
  \ As letras A a D são as áreas de cor escolhidas pelo usuário. Todo pixel leva letra, até o vazio: 'Z0'.
  \ Um número sozinho (ex.: '4', o formato de antes) continua valendo como pele (e '0' como vazio).
*/

const PIXEL_VAZIO = LETRA_DO_CORPO + '0';
/* \ SERVE PARA: O pixel vazio (transparente) que o código cria sozinho (linhas novas, peças novas, molde): 'Z0'. */

function pixelVazio(pixel) {
/* \ SERVE PARA: Saber se um pixel é vazio (tom 0), com qualquer letra ou sem letra: 'Z0', 'A0' e '0' são vazios. */
  return pixel.slice(-1) === '0';
}

function celulasDaLinha(linha) {
/*
  \ SERVE PARA: Quebrar uma linha de desenho em pixels. Cada pixel é um tom (0 a 7) com uma LETRA na frente:
  \ 'Z0' vazio, 'Z4' tom 4 da pele, 'A4' tom 4 da área de cor A. Ex.: 'Z0Z1A5A5Z7' = ['Z0', 'Z1', 'A5', 'A5', 'Z7'].
  \ A resposta fica guardada (memoriaDeCelulas): as mesmas linhas são lidas a cada quadro.
*/
  let celulas = memoriaDeCelulas.get(linha);
  if (!celulas) { celulas = linha.match(/[A-Z]?[0-7]/g) || []; memoriaDeCelulas.set(linha, celulas); }
  return celulas;
}

function larguraDoDesenho(linhas) {
/* \ SERVE PARA: A largura de um desenho = o número de pixels da linha mais comprida (um pixel como 'A4' conta um só). */
  return Math.max.apply(null, linhas.map(linha => celulasDaLinha(linha).length));
}

function idAncora(nomeParte, referencia) {
/*
  \ SERVE PARA: Descobrir o número (1 a 9) de uma âncora.
  \ COMO FUNCIONA: se 'referencia' já é um número, devolve ele; se é um nome ('boca'), procura em 'pontos' da parte.
  \ DEVOLVE: o número, ou null se não existir.
*/
  if (typeof referencia === 'number') return referencia;
  const pontos = (PARTES[nomeParte] && PARTES[nomeParte].pontos) || {};
  for (const numero in pontos) if (pontos[numero] === referencia) return Number(numero);
  return null;
}

function ancoraDaParte(nome, numero, nivel) {
/*
  \ SERVE PARA: Onde está a âncora 'numero' da parte, no nível dado: [x, y] no plano 64x64 (ainda sem deslocamentos).
  \ ETAPAS:
  \   1. Procura a âncora no desenho do nível.
  \   2. Se não achar, usa a do nível 0.
  \   3. Se nenhum dos dois tiver, devolve null.
*/
  const parte = PARTES[nome];
  if (!parte || !numero) return null;
  const desenho = figurinhaDoNivel(parte, nivel);
  if (desenho.ancoras && desenho.ancoras[numero]) return desenho.ancoras[numero];
  const desenho0 = figurinhaDoNivel(parte, 0);
  return (desenho0.ancoras && desenho0.ancoras[numero]) || null;
}

function esticoDaParte(nome) {
/*
  \ SERVE PARA: Quantas linhas a parte ganha (+) ou perde (-) agora.
  \ COMO FUNCIONA: lê o comprimento dela; parte sem 'elasticas' nunca estica (0). O valor fica entre -4 e +4 por segurança.
  \ Uma peça de item com 'esticaCom' (a gravata) soma as linhas que essas partes do corpo ganharam ou perderam de fato.
*/
  const parte = PARTES[nome];
  if (!parte || !parte.elasticas) return 0;
  const linhas = !parte.esticaCom ? comprimentos[nome] || 0
    : parte.esticaCom.flatMap(doCorpo => Object.values(linhasExtrasDaParte(doCorpo))).reduce((total, extra) => total + extra, 0);
  return Math.max(-4, Math.min(4, linhas));
}

function linhasExtrasDaParte(nome) {
/*
  \ SERVE PARA: Dizer quais linhas da parte repetem ou somem agora: { y: extra }.
  \   extra +1 = a linha aparece 1 vez a mais; +2 = 2 vezes a mais; -1 = a linha some.
  \ COMO FUNCIONA:
  \   1. Vê quantas linhas mudar (esticoDaParte) e escolhe a lista: 'mais' para esticar, 'menos' para encolher
  \      (ou 'linhas' quando a lista específica não existe).
  \   2. Joga fora as linhas que não existem no desenho do nível atual (assim nunca abre um buraco).
  \   3. Percorre a lista em círculo até completar a quantidade: ao esticar, a mesma linha pode ser escolhida de novo;
  \      ao encolher, cada linha só pode sumir uma vez (se acabarem as linhas, encolhe menos do que o pedido).
*/
  const extras = {};
  const quantas = esticoDaParte(nome);
  if (!quantas) return extras;
  const parte = PARTES[nome];
  const elasticas = parte.elasticas;
  const desenho = figurinhaDoNivel(parte, formas[nome] || 0);
  const primeiraLinha = desenho.y, ultimaLinha = desenho.y + desenho.linhas.length - 1;
  const listaBruta = quantas > 0 ? (elasticas.mais || elasticas.linhas) : (elasticas.menos || elasticas.linhas);
  const lista = (listaBruta || []).filter(y => y >= primeiraLinha && y <= ultimaLinha);
  if (!lista.length) return extras;

  let feitas = 0;
  for (let i = 0; feitas < Math.abs(quantas) && i < lista.length * 4; i++) {
    const y = lista[i % lista.length];
    if (quantas > 0) { extras[y] = (extras[y] || 0) + 1; feitas++; }
    else if (!extras[y]) { extras[y] = -1; feitas++; }
  }
  return extras;
}

function mapaDaParte(nome, profundidade) {
/*
  \ SERVE PARA: Descobrir onde a parte aparece DE FATO no desenho. É o coração das ligações entre partes.
  \ DEVOLVE: { dx, extras, mapY(y) }
  \   dx      : quanto a parte anda para os lados.
  \   extras  : as linhas que repetem ou somem (linhasExtrasDaParte).
  \   mapY(y) : em que linha da tela a linha 'y' do desenho começa a ser pintada.
  \ COMO FUNCIONA:
  \   A parte cresce "para cima": a linha de baixo fica no lugar e o que está acima sobe (ou desce) conforme as linhas
  \   extras. Por isso S(y) soma as extras da linha y para baixo, e mapY(y) = y + base - S(y).
  \   A 'base' vem do PAI (regra 'prende'): a âncora 'meu' desta parte vai para onde a âncora 'ponto' do pai aparece
  \   (o pai já com o seu próprio mapa). Sem pai (ou com âncora faltando) a parte não anda (dx = 0, base = 0).
  \   'profundidade' conta quantos pais já foram visitados: para em 8, por segurança contra ligações em círculo.
  \   Uma PEÇA de item usa o mapa da parte que veste: anda, estica e encolhe exatamente como ela.
  \   A camada da GOLA anda com o peito, mas NÃO estica: ela fica inteira embaixo do queixo em qualquer altura (veja mapaDaGola).
  \   A peça PRESA POR ÂNCORA (com 'prende') é diferente: segue a conta normal das âncoras, como a cabeça no peito.
  \   Ela sobe e desce com o ponto da parte, sem esticar (a menos que tenha 'esticaCom'), e ainda anda a altura escolhida pelo usuário (alturasDosItens).
*/
  const parte = PARTES[nome];
  if (parte && parte.idGola) return mapaDaGola(profundidade);
  if (parte && parte.veste && !parte.prende) return mapaDaParte(parte.veste, profundidade);
  const extras = linhasExtrasDaParte(nome);
  const somaDaquiParaBaixo = y => {
    let total = 0;
    for (const linha in extras) if (Number(linha) >= y) total += extras[linha];
    return total;
  };
  const nivelDoPai = profundidade || 0;
  let dx = 0, base = 0;

  if (parte && parte.prende && nivelDoPai <= 8) {
    const regra = parte.prende;
    const ancoraPai = ancoraDaParte(regra.em, idAncora(regra.em, regra.ponto), formas[regra.em] || 0);
    const minhaAncora = ancoraDaParte(nome, idAncora(nome, regra.meu), formas[nome] || 0);
    if (ancoraPai && minhaAncora) {
      const mapaPai = mapaDaParte(regra.em, nivelDoPai + 1);
      dx = ancoraPai[0] + mapaPai.dx - minhaAncora[0];
      base = regra.linha !== undefined ? mapaPai.mapY(regra.linha) - regra.linha + somaDaquiParaBaixo(regra.linha)   // o detalhe preso numa linha do tecido (o bolso do peito)
        : mapaPai.mapY(ancoraPai[1]) - minhaAncora[1] + somaDaquiParaBaixo(minhaAncora[1]);
    }
  }
  if (ehPecaPresa(nome)) base -= alturaDoItem(parte.item);   // para cima, o y diminui
  return { dx: dx, extras: extras, mapY: y => y + base - somaDaquiParaBaixo(y) };
}

function limitarAlturaDoItem(idItem, altura) {
/* \ SERVE PARA: Manter a altura de um item dentro dos limites dele ('alturaAjustavel' em itens.js). Item sem esse campo fica sempre em 0. */
  const limites = ITENS[idItem].alturaAjustavel;
  return limites ? Math.max(limites.min, Math.min(limites.max, Math.round(altura) || 0)) : 0;
}

function alturaDoItem(idItem) {
/* \ SERVE PARA: Quantos pixels o item está acima (+) ou abaixo (-) da altura desenhada. */
  return limitarAlturaDoItem(idItem, alturasDosItens[idItem] || 0);
}

function deslocamentoDaParte(nome) {
/* \ SERVE PARA: Quanto a parte anda [dx, dy], medido no topo do desenho do nível atual (o editor mostra isso). */
  const parte = PARTES[nome];
  if (!parte) return [0, 0];
  const mapa = mapaDaParte(nome);
  const desenho = figurinhaDoNivel(parte, nivelEmUso(nome));
  return [mapa.dx, mapa.mapY(desenho.y) - desenho.y];
}

function retanguloDaParte(nome, x, y, largura, altura) {
/*
  \ SERVE PARA: Onde um retângulo do desenho da parte aparece de fato: [x, y, largura, altura],
  \ já com o deslocamento e as linhas esticadas (o topo e a base passam pelo mapa da parte).
*/
  const mapa = mapaDaParte(nome);
  const topo = mapa.mapY(y);
  return [x + mapa.dx, topo, largura, Math.max(0, mapa.mapY(y + altura) - topo)];
}

function caixaDasPartes(nomes) {
/*
  \ SERVE PARA: O menor retângulo que contém as partes agora: [x1, y1, x2, y2]. Sem lista = tudo o que está na tela.
  \ As miniaturas usam isso para recortar só a região que interessa.
*/
  let x1 = 64, y1 = 64, x2 = 0, y2 = 0;
  (nomes || partesNaTela()).forEach(nome => {
    const desenho = figurinhaDoNivel(PARTES[nome], nivelEmUso(nome));
    const r = retanguloDaParte(nome, desenho.x, desenho.y, larguraDoDesenho(desenho.linhas), desenho.linhas.length);
    x1 = Math.min(x1, r[0]); y1 = Math.min(y1, r[1]);
    x2 = Math.max(x2, r[0] + r[2]); y2 = Math.max(y2, r[1] + r[3]);
  });
  return [x1, y1, x2, y2];
}

function temListras(nome, linha) {
/* \ SERVE PARA: Saber se esta linha da peça faz parte das listras do item (campo 'listras': { de, ate, cada }). Só no peito e no abdômen. */
  const parte = PARTES[nome], listras = parte.item && ITENS[parte.item].listras;
  return !!listras && (parte.veste === 'peito' || parte.veste === 'abdomen') && linha >= listras.de && linha <= listras.ate;
}

function celulasListradas(nome, mapa, y, copia, celulas) {
/*
  \ SERVE PARA: Manter as listras com a mesma grossura em qualquer altura (campo 'listras' do item, em itens.js).
  \ Sem isso, a linha elástica que repete deixa uma listra mais grossa, e a que some pode levar uma listra embora.
  \ RECEBE: a peça, o mapa dela, a linha do desenho (y), qual cópia dessa linha é (0 = a primeira) e os pixels dela.
  \ COMO FUNCIONA: a FORMA e a SOMBRA continuam sendo as da linha que esticou; só a COR (a letra) é trocada.
  \   1. Soma quantas linhas o corpo ganhou (ou perdeu) acima desta: é quanto a listra precisa andar no desenho.
  \      No abdômen, conta também tudo o que o peito ganhou, para a listra seguir de um para o outro.
  \   2. Fora das linhas listradas desta peça, anda de 'cada' em 'cada' linhas até voltar para dentro: é a listra que continua.
  \   3. Pega a letra de lá. Onde um dos dois lugares está vazio, o pixel fica como estava.
*/
  const listras = ITENS[PARTES[nome].item].listras;
  const inteiro = figurinhaDoNivel(PARTES[nome], nivelEmUso(nome));   // sem os recortes da gola e da calça: a listra é procurada no desenho completo
  const primeira = Math.max(listras.de, inteiro.y), ultima = Math.min(listras.ate, inteiro.y + inteiro.linhas.length - 1);
  const somar = (extras, ate) => Object.keys(extras).reduce((total, linha) => total + (Number(linha) < ate ? extras[linha] : 0), 0);
  let linha = y + copia + somar(mapa.extras, y) + (PARTES[nome].veste === 'abdomen' ? somar(linhasExtrasDaParte('peito'), Infinity) : 0);
  while (linha > ultima) linha -= listras.cada;
  while (linha < primeira) linha += listras.cada;
  if (linha > ultima) return celulas;
  const modelo = celulasDaLinha(inteiro.linhas[linha - inteiro.y]);
  return celulas.map((pixel, i) => (pixelVazio(pixel) || !modelo[i] || pixelVazio(modelo[i]) ? pixel : modelo[i].slice(0, -1) + pixel.slice(-1)));
}

function temCamuflagem(nome) {
/* \ SERVE PARA: Saber se a peça é de tecido camuflado (campo 'camuflagem' do item). Os detalhes (tarjeta, zíper, bandeira) não são. */
  const parte = PARTES[nome];
  return !!parte.item && !!ITENS[parte.item].camuflagem && !parte.detalhe;
}

function celulasCamufladas(celulas, manchasDoTecido, x, linha) {
/*
  \ SERVE PARA: Pôr as manchas do camuflado numa linha de tecido.
  \ RECEBE: os pixels da linha, as manchas do tecido (um bloco de CAMUFLAGENS, em itens.js), a coluna do primeiro
  \  e a linha contada na tela a partir do alto da peça.
  \ COMO FUNCIONA: só a letra muda (a área de cor); o tom, que é a sombra, fica. Como a linha é a da tela, e não a do desenho,
  \ as manchas não engrossam quando a altura repete linhas. Onde a mancha é 'A' (o fundo), o pixel fica como estava.
*/
  const manchas = manchasDoTecido[linha % manchasDoTecido.length];
  return celulas.map((pixel, i) => {
    const mancha = manchas[(x + i) % manchas.length];
    return pixelVazio(pixel) || mancha === 'A' ? pixel : mancha + pixel.slice(-1);
  });
}

function pintarDesenho(nome, desenho, mapa, letraDaSilhueta, recorte) {
/*
  \ SERVE PARA: Pintar UM desenho ({ x, y, linhas }) na folha de montagem, no lugar que o mapa manda.
  \ RECEBE:
  \   nome            : de quem são as cores (a parte, ou a peça: aí as cores são as do item).
  \   desenho, mapa   : o desenho do nível e o mapa da parte (onde ela fica e quais linhas repetem/somem).
  \   letraDaSilhueta : (só para as peças com 'cobre') a letra que entra na frente de cada pixel: o '4' do corpo vira 'A4'.
  \                     Vazio ('') = pinta o desenho como ele é.
  \   recorte         : (opcional) o teste de recorteDaPeca (gola ou cinto): os pixels em que ele dá true não são pintados.
  \ ETAPAS:
  \   1. Para cada linha do desenho, calcula quantas cópias pintar (0 = some, 1 = normal, 2 = repetida...).
  \   2. Troca a letra dos pixels, se for uma silhueta (o tom continua o mesmo: a sombra do corpo vira a sombra da roupa).
  \   3. Pinta cada cópia na linha de destino. Pixels vizinhos iguais (mesma letra e mesmo tom) viram UM retângulo só
  \      (menos chamadas de pintura = mais rápido). O tom 0 é pulado (transparente). A cor de cada pixel vem de corDoPixel.
*/
  desenho.linhas.forEach((linha, i) => {
    const y = desenho.y + i;
    const copias = 1 + (mapa.extras[y] || 0);
    const destino = mapa.mapY(y);
    const celulasDaPeca = letraDaSilhueta
      ? celulasDaLinha(linha).map(pixel => (pixelVazio(pixel) ? pixel : letraDaSilhueta + pixel.slice(-1)))
      : celulasDaLinha(linha);
    const listrada = !letraDaSilhueta && temListras(nome, y);
    for (let copia = 0; copia < copias; copia++) {
      const listras = listrada ? celulasListradas(nome, mapa, y, copia, celulasDaPeca) : celulasDaPeca;
      const inteiras = temCamuflagem(nome) ? celulasCamufladas(listras, CAMUFLAGENS[ITENS[PARTES[nome].item].camuflagem], desenho.x, destino + copia - mapa.mapY(desenho.y) + desenho.y) : listras;
      const celulas = recorte ? inteiras.map((pixel, coluna) => (recorte(desenho.x + coluna, destino + copia) ? PIXEL_VAZIO : pixel)) : inteiras;
      let inicio = 0;
      while (inicio < celulas.length) {
        const pixel = celulas[inicio];
        let fim = inicio;
        while (fim + 1 < celulas.length && celulas[fim + 1] === pixel) fim++;
        if (!pixelVazio(pixel)) {
          ctxMontagem.fillStyle = corDoPixel(nome, pixel);
          ctxMontagem.fillRect(desenho.x + mapa.dx + inicio, destino + copia, fim - inicio + 1, 1);
        }
        inicio = fim + 1;
      }
    }
  });
}

const MARCA_MAIS_LARGA = 2;
/*
  \ SERVE PARA: (0-07-000) Até quantos pixels seguidos uma MARCA da pele pode ter para corpoSemMarcas apagá-la na roupa.
  \ 1 = só pixels soltos; 2 = também as marcas de 2 pixels (o umbigo e as linhas do abdômen e do busto).
  \ Com 3 ou mais, a função começa a apagar sombras de verdade (as faixas de sombra têm 3 ou mais pixels).
*/

const memoriaSemMarcas = new Map();
/* \ SERVE PARA: Guardar os desenhos já limpos por corpoSemMarcas (as roupas são pintadas a cada quadro; a conta é feita uma vez só). */

function corpoSemMarcas(desenho) {
/*
  \ SERVE PARA: (0-07-000) O desenho de uma parte do corpo SEM as marcas da pele, para servir de silhueta da roupa.
  \ Sem isso, a camiseta mostrava o umbigo e as linhas da barriga e do peito, porque a silhueta copia o tom de cada pixel.
  \ O desenho do corpo NÃO muda: esta função faz uma cópia limpa só para as roupas (e para a silhueta do editor).
  \ O QUE É UMA MARCA: um trecho de 1 ou 2 pixels (MARCA_MAIS_LARGA) mais ESCURO que os dois vizinhos das pontas,
  \ na mesma linha (marca em pé) ou na mesma coluna (marca deitada). Ex.: na linha 5 5 3 5 5, o 3 é uma marca.
  \ Uma sombra de verdade não é marca, porque ela encosta na borda (vazio) ou só vai escurecendo: 5 4 3 0.
  \ ETAPAS:
  \   1. Se esse desenho já foi limpo antes, devolve a cópia guardada.
  \   2. Lê o desenho como uma grade de tons (0 = vazio).
  \   3. Para cada pixel, nas duas direções (para o lado e para baixo): o vizinho de ANTES tem que ser mais claro;
  \      depois procura, a 1 ou 2 pixels, um vizinho de DEPOIS também mais claro que todo o trecho do meio.
  \   4. Achou: o trecho vira o tom do vizinho mais escuro dos dois (assim a sombra de volume em volta continua igual).
  \   5. Monta as linhas de novo (com a letra da pele: a letra da roupa entra depois, em pintarDesenho) e guarda.
*/
  const chave = [desenho.x, desenho.y].concat(desenho.linhas).join('|');   // com o lugar: dois níveis podem ter as mesmas linhas em lugares diferentes
  if (memoriaSemMarcas.has(chave)) return memoriaSemMarcas.get(chave);
  const grade = desenho.linhas.map(linha => celulasDaLinha(linha).map(pixel => (pixelVazio(pixel) ? 0 : Number(pixel.slice(-1)))));
  const tomEm = (y, x) => (grade[y] && grade[y][x]) || 0;   // fora do desenho conta como vazio
  const limpa = grade.map(linha => linha.slice());
  const direcoes = [[0, 1], [1, 0]];   // [passo em y, passo em x]: ao longo da linha e ao longo da coluna
  grade.forEach((linha, y) => linha.forEach((tom, x) => {
    if (!tom) return;
    for (const [passoY, passoX] of direcoes) {
      const antes = tomEm(y - passoY, x - passoX);
      if (!antes || antes <= tom) continue;   // o vizinho de antes precisa existir e ser mais claro
      for (let tamanho = 1; tamanho <= MARCA_MAIS_LARGA; tamanho++) {
        const depois = tomEm(y + passoY * tamanho, x + passoX * tamanho);
        if (!depois) break;   // bateu na borda: é sombra de volume, não marca
        let trecho = [];
        for (let i = 0; i < tamanho; i++) trecho.push(tomEm(y + passoY * i, x + passoX * i));
        if (trecho.every(t => t && t < antes && t < depois)) {
          const novoTom = Math.min(antes, depois);
          for (let i = 0; i < tamanho; i++) {
            const ly = y + passoY * i, lx = x + passoX * i;
            limpa[ly][lx] = Math.max(limpa[ly][lx], novoTom);
          }
          return;   // este pixel já foi resolvido
        }
      }
    }
  }));
  const resultado = { x: desenho.x, y: desenho.y, linhas: limpa.map(linha => linha.map(tom => LETRA_DO_CORPO + tom).join('')) };
  memoriaSemMarcas.set(chave, resultado);
  return resultado;
}

function linhaDoChapeu() {
/*
  \ SERVE PARA: Até que linha da folha de montagem o chapéu vestido esconde o cabelo (-1 = nenhum chapéu esconde).
  \ COMO FUNCIONA: o item diz a linha no desenho dele ('cobreCabelo', em itens.js) e o mapa da peça leva essa linha para o
  \ lugar de agora. Assim ela acompanha o tamanho da testa e a altura escolhida para o chapéu.
*/
  const linhas = [...itensVestidos].filter(idItem => ITENS[idItem].cobreCabelo !== undefined)
    .map(idItem => mapaDaParte(pecasDoItem(idItem)[0]).mapY(ITENS[idItem].cobreCabelo));
  return Math.max(-1, ...linhas);
}

function beiradaDaParte(nome, y) {
/* \ SERVE PARA: De que x até que x a parte (ou peça) tem pixels na linha y da folha de montagem: { de, ate } (null = nenhum). */
  const desenho = figurinhaDoNivel(PARTES[nome], nivelEmUso(nome)), mapa = mapaDaParte(nome);
  const linha = desenho.linhas[y - mapa.mapY(desenho.y)];
  if (!linha) return null;
  const cheias = celulasDaLinha(linha).map((pixel, i) => (pixelVazio(pixel) ? -1 : i)).filter(i => i >= 0);
  return cheias.length ? { de: desenho.x + mapa.dx + cheias[0], ate: desenho.x + mapa.dx + cheias[cheias.length - 1] } : null;
}

function desenharParte(nome) {
/*
  \ SERVE PARA: Pintar UMA parte (ou UMA peça de item) na folha de montagem, já com o corte do chapéu.
  \ COMO FUNCIONA: só o cabelo é cortado: clip() limita a pintura ao pedaço da folha que fica abaixo da linha do chapéu.
  \ As duas primeiras linhas que sobram perdem 2 e 1 pixels em cada ponta, para o cabelo volumoso sair arredondado
  \ de baixo do chapéu, e não com um canto quadrado. Só perde o que passa da largura da cabeça: a pele nunca aparece no corte.
  \ Quem pinta de verdade é pintarParte.
*/
  const ehCabelo = ehPeca(nome) && ITENS[PARTES[nome].item].guia === 'cabelo';
  const linha = ehCabelo ? linhaDoChapeu() : -1;
  if (linha < 0) { pintarParte(nome); return; }
  ctxMontagem.save();
  ctxMontagem.beginPath();
  [2, 1].forEach((recuo, i) => {
    const y = linha + 1 + i, cabelo = beiradaDaParte(nome, y), cabeca = beiradaDaParte('testa', y);
    if (!cabelo) return;
    const de = Math.min(cabelo.de + recuo, cabeca ? Math.max(cabelo.de, cabeca.de) : 64);
    const ate = Math.max(cabelo.ate - recuo, cabeca ? Math.min(cabelo.ate, cabeca.ate) : 0);
    ctxMontagem.rect(de, y, Math.max(0, ate - de + 1), 1);
  });
  ctxMontagem.rect(0, linha + 3, 64, 64);
  ctxMontagem.clip();
  pintarParte(nome);
  ctxMontagem.restore();
}

const NIVEL_DA_BARRIGA = 2;
/* \ SERVE PARA: (0-07-000) O nível do abdômen em que a barriga cai por cima da calça: nele a camisa desce inteira, sem o corte de linhaDaCalca. */

function barrigaSobreACalca() {
/*
  \ SERVE PARA: (0-07-001) Saber se a barriga de agora é grande o bastante para cair por cima da calça e do cinto.
  \ Nela a camisa cobre a barriga inteira, mesmo com a chave "Por dentro da calça" ligada.
*/
  return nivelEmUso('abdomen') >= NIVEL_DA_BARRIGA;
}

function linhaDoQuadril() {
/*
  \ SERVE PARA: (0-07-000) A linha da folha de montagem em que o quadril passa a ser mais largo que o abdômen.
  \ É a referência do encontro da camisa com a calça (veja linhaDaCalca).
  \ Devolve null quando o corpo-base não usa essa regra ('barraNoQuadril' em SEXOS), quando a barriga cai
  \ por cima da calça (NIVEL_DA_BARRIGA) ou quando o quadril nunca passa do abdômen.
*/
  if (!SEXOS.find(sexo => sexo.id === sexoAtual).barraNoQuadril || barrigaSobreACalca()) return null;
  const abdomen = figurinhaDoNivel(PARTES.abdomen, nivelEmUso('abdomen'));
  const mapa = mapaDaParte('abdomen');
  for (let i = 0; i < abdomen.linhas.length; i++) {
    const y = mapa.mapY(abdomen.y + i);
    const quadril = beiradaDaParte('quadril', y);
    const cheias = celulasDaLinha(abdomen.linhas[i]).map((pixel, x) => (pixelVazio(pixel) ? -1 : x)).filter(x => x >= 0);
    if (!quadril || !cheias.length) continue;
    const esquerda = abdomen.x + mapa.dx + cheias[0], direita = abdomen.x + mapa.dx + cheias[cheias.length - 1];
    if (quadril.de < esquerda || quadril.ate > direita) return y;
  }
  return null;
}

const RECUO_DA_BARRA = 2;
/* \ SERVE PARA: (0-07-000) Quantos pixels a última linha da camisa por fora perde em cada ponta, para a barra ficar arredondada. */

function temCamisaPorFora(camada) {
/*
  \ SERVE PARA: Saber se há uma camisa que aparece por FORA da calça, na camada dada: a chave 'Por dentro da calça' está
  \ desligada, ou a barriga é tão grande que leva a camisa por cima da calça (barrigaSobreACalca).
*/
  return [...itensVestidos].some(idItem => ehRoupaDeCima(idItem) && camadaDoItem(idItem) === camada && (!itensPorDentro.has(idItem) || barrigaSobreACalca()));
}

function linhaDaCalca(camada) {
/*
  \ SERVE PARA: (0-07-000) A linha da folha de montagem em que a calça começa, na camada dada (null = sem essa regra).
  \ COMO FUNCIONA:
  \   Sem camisa, ou com ela por dentro: a calça começa onde o quadril abre (linhaDoQuadril), numa linha reta.
  \   Com a camisa por fora: a última linha da camisa divide o lugar com a primeira da calça. A camisa fica por cima e
  \   perde as pontas (RECUO_DA_BARRA), então a calça aparece dos lados e a barra fica arredondada.
*/
  const abertura = linhaDoQuadril();
  if (abertura === null || !temCamisaPorFora(camada)) return abertura;
  const abdomen = figurinhaDoNivel(PARTES.abdomen, nivelEmUso('abdomen'));
  const ultima = mapaDaParte('abdomen').mapY(abdomen.y + abdomen.linhas.length - 1);
  return Math.min(abertura, ultima - 1);
}

function ehQuadrilDaCalca(nome) {
/* \ SERVE PARA: Saber se a peça é o quadril de uma roupa com cós que segue a regra de linhaDoQuadril (ele fica por cima do cós). */
  const peca = PARTES[nome];
  return peca.veste === 'quadril' && !!(ITENS[peca.item].pecas.abdomen || {}).cos && linhaDoQuadril() !== null;
}

function faixasNaTela(nome) {
/* \ SERVE PARA: Onde a parte do corpo tem pixels na folha de montagem: { linha: [de, ate] }, já contando as linhas que a altura repete ou tira. */
  const desenho = figurinhaDoNivel(PARTES[nome], nivelEmUso(nome)), mapa = mapaDaParte(nome), faixas = {};
  desenho.linhas.forEach((linha, i) => {
    const cheias = celulasDaLinha(linha).map((pixel, x) => (pixelVazio(pixel) ? -1 : x)).filter(x => x >= 0);
    if (!cheias.length) return;
    for (let copia = 0; copia < 1 + (mapa.extras[desenho.y + i] || 0); copia++) {
      faixas[mapa.mapY(desenho.y + i) + copia] = [desenho.x + mapa.dx + cheias[0], desenho.x + mapa.dx + cheias[cheias.length - 1]];
    }
  });
  return faixas;
}

const PONTA_DO_CINTO = 4;          // quantos pixels do cinto aparecem de cada lado dessa barriga

function curvaDoCinto() {
/*
  \ SERVE PARA: Em que linha da folha de montagem o cinto passa, em cada coluna: { coluna: linha }. Vazio = o cinto não aparece.
  \ O cinto não é uma régua: ele acompanha a borda de cima da calça. Debaixo da barriga ele desce; dos lados, sobe com a calça.
  \ COMO FUNCIONA:
  \   1. Com um casaco ou uma gandola por cima, o cinto fica escondido: devolve vazio.
  \   2. Acha onde a calça começa no abdômen (linhaDaCalca, ou o cós, se ele começar antes).
  \   3. Em cada coluna, procura o primeiro pixel da calça que a camisa (ou a barriga) não cobre.
  \   4. Sai do meio da barriga para os dois lados. Sobe no máximo uma linha por coluna, para o cinto não ter degraus,
  \      e para quando a borda volta a descer: dali para fora já é a curva do quadril.
  \   5. Na barriga muito grande (barrigaSobreACalca), ela cai por cima do cinto: só as pontas aparecem, uma de cada lado.
*/
  const camada = CAMADAS.findIndex(c => c.id === 'principal');
  if (temCamisaPorFora(camada + 1)) return {};
  const porFora = temCamisaPorFora(camada), cintura = linhaDaCalca(camada);
  const abdomen = faixasNaTela('abdomen'), linhasDoAbdomen = Object.keys(abdomen).map(Number), ultima = Math.max(...linhasDoAbdomen);
  const desenho = figurinhaDoNivel(PARTES.abdomen, nivelEmUso('abdomen'));
  const cos = mapaDaParte('abdomen').mapY(desenho.y + desenho.linhas.length - 2);           // o alto do cós: as 2 últimas linhas do desenho
  const inicio = cintura !== null ? Math.min(cintura, cos) : cos;                           // a primeira linha da calça no abdômen
  const barra = !porFora ? inicio - 1 : cintura !== null ? cintura : ultima;                // a última linha da camisa
  const dentro = (faixa, x, folga) => !!faixa && x >= faixa[0] + folga && x <= faixa[1] - folga;
  const coberto = (x, y) => y <= barra && dentro(abdomen[y], x, porFora && y === cintura ? RECUO_DA_BARRA : 0);
  const debaixo = ['quadril', 'pernaDir', 'pernaEsq'].map(faixasNaTela);
  const naCalca = (x, y) => (y >= inicio && dentro(abdomen[y], x, 0)) || ((cintura === null || y >= cintura) && debaixo.some(faixas => dentro(faixas[y], x, 0)));
  const borda = x => {
    for (let y = Math.min(...linhasDoAbdomen); y <= ultima + 3; y++) if (naCalca(x, y) && !coberto(x, y)) return y;
    return Infinity;
  };
  const meio = Math.round((abdomen[ultima][0] + abdomen[ultima][1]) / 2), curva = {};
  if (borda(meio) < Infinity) curva[meio] = borda(meio);
  [-1, 1].forEach(lado => {
    let x = meio + lado;
    if (curva[meio] === undefined) {   // o meio é o vão entre as pernas: começa na primeira coluna que tem calça (0-07-002: antes a conta não acabava e o site travava)
      while (borda(x) === Infinity && x > 0 && x < 63) x += lado;
      if (borda(x) === Infinity) return;
      curva[x] = borda(x);
      x += lado;
    }
    for (; borda(x) <= curva[x - lado]; x += lado) curva[x] = Math.max(borda(x), curva[x - lado] - 1);
  });
  if (barrigaSobreACalca()) {
    const colunas = Object.keys(curva).map(Number), esquerda = Math.min(...colunas), direita = Math.max(...colunas);
    colunas.filter(x => x - esquerda >= PONTA_DO_CINTO && direita - x >= PONTA_DO_CINTO).forEach(x => delete curva[x]);
  }
  return curva;
}

function linhasPintadas(nome) {
/*
  \ SERVE PARA: As linhas que a peça PINTA de verdade. Quase sempre são as cobertas (linhasCobertas).
  \ A exceção é a cintura, quando há camisa e calça na mesma camada (veja linhaDaCalca): por dentro, a camisa para
  \ logo acima da calça; por fora, ela ainda pinta a primeira linha da calça (veja arredondarBarra). O cós pinta dali para
  \ baixo, para a pele não aparecer entre os dois. O quadril da calça, que nesse caso fica por cima do cós (zDaParte),
  \ também só pinta dali para baixo.
*/
  const peca = PARTES[nome];
  const cobertas = linhasCobertas(nome);
  if (ehQuadrilDaCalca(nome)) {
    const cinturaDaCalca = linhaDaCalca(camadaDoItem(peca.item)), quadril = figurinhaDoNivel(PARTES.quadril, nivelEmUso(nome)), mapaDoQuadril = mapaDaParte(nome);
    return cinturaDaCalca === null ? cobertas : cobertas.filter(i => mapaDoQuadril.mapY(quadril.y + i) >= cinturaDaCalca);
  }
  const ehCamisa = ehRoupaDeCima(peca.item), temPorFora = temCamisaPorFora(camadaDoItem(peca.item));
  if (peca.veste !== 'abdomen' || !(peca.cos || (ehCamisa && temCosVestido(camadaDoItem(peca.item))))) return cobertas;
  const cintura = linhaDaCalca(camadaDoItem(peca.item));
  if (cintura === null) return cobertas;
  const corpo = figurinhaDoNivel(PARTES.abdomen, nivelEmUso(nome)), mapa = mapaDaParte(nome);
  const abaixo = i => mapa.mapY(corpo.y + i) >= cintura;
  if (ehCamisa) return cobertas.filter(i => temPorFora ? mapa.mapY(corpo.y + i) <= cintura : !abaixo(i));
  return corpo.linhas.map((_, i) => i).filter(i => cobertas.includes(i) || abaixo(i));
}

function arredondarBarra(nome, silhueta, mapa) {
/*
  \ SERVE PARA: (0-07-000) Tirar as pontas da última linha da camisa por fora (RECUO_DA_BARRA de cada lado): a barra fica arredondada.
  \ Só age na camisa que está por cima de uma calça da mesma camada, nos corpos-base com 'barraNoQuadril'. As outras peças voltam iguais.
*/
  const peca = PARTES[nome], camada = camadaDoItem(peca.item);
  if (peca.veste !== 'abdomen' || !ehRoupaDeCima(peca.item) || itensPorDentro.has(peca.item) || !temCosVestido(camada)) return silhueta;
  const barra = linhaDaCalca(camada);
  if (barra === null) return silhueta;
  const semPontas = linha => {
    const celulas = celulasDaLinha(linha);
    const cheias = celulas.map((pixel, x) => (pixelVazio(pixel) ? -1 : x)).filter(x => x >= 0);
    return celulas.map((pixel, x) => (x < cheias[0] + RECUO_DA_BARRA || x > cheias[cheias.length - 1] - RECUO_DA_BARRA ? PIXEL_VAZIO : pixel)).join('');
  };
  return { x: silhueta.x, y: silhueta.y, linhas: silhueta.linhas.map((linha, i) => (mapa.mapY(silhueta.y + i) === barra ? semPontas(linha) : linha)) };
}

function temGola(idItem) {
/* \ SERVE PARA: Saber se o item pode ter gola: ele cobre o peito (camiseta, blusa, macacão, casaco...). */
  const peito = ITENS[idItem].pecas.peito;
  return !!peito && !!peito.cobre;
}

function golaDoItem(idItem) {
/* \ SERVE PARA: O tipo de gola em uso (um nome de GOLAS): a escolhida pelo usuário ou, sem escolha, a do desenho do item. Sem nenhuma = 'fechada'. */
  return golasDosItens[idItem] || ITENS[idItem].pecas.peito.gola || 'fechada';
}

function golaSaiPorCima(nomePeca) {
/*
  \ SERVE PARA: Saber se a camada da gola aparece por cima das roupas de fora (o colarinho da camisa por cima do casaco).
  \ COMO FUNCIONA: a gola precisa ter 'porFora' (GOLAS) e TODAS as roupas de cima vestidas por fora dela precisam ter gola
  \ aberta. Uma roupa de fora Fechada tampa a gola; uma que também tem 'porFora' (outro colarinho) fica na frente.
*/
  const gola = PARTES[nomePeca].idGola, item = PARTES[nomePeca].item;
  if (!gola || !GOLAS[gola].porFora) return false;
  const roupasDeFora = [...itensVestidos].filter(outro => temGola(outro) && camadaDoItem(outro) > camadaDoItem(item)).map(outro => GOLAS[golaDoItem(outro)]);
  return roupasDeFora.length > 0 && roupasDeFora.every(deFora => deFora.abertura.length > 0 && !deFora.porFora);
}

function golasPorCimaDe(idItem) {
/* \ SERVE PARA: As roupas de baixo vestidas que têm a gola por cima desta roupa (ex.: a camisa de colarinho, para o casaco aberto). */
  return [...itensVestidos].filter(outro => temGola(outro) && camadaDoItem(outro) < camadaDoItem(idItem) && camadaDaGola(outro) && golaSaiPorCima(camadaDaGola(outro)));
}

function naGola(nomePeca, x, y) {
/*
  \ SERVE PARA: Saber se o pixel [x, y] (posição no desenho, antes de esticar) está na abertura da gola da peça.
  \ COMO FUNCIONA: a gola se prende à âncora 'cabeca' do peito, a mesma que segura a cabeça. Por isso ela fica embaixo
  \ do queixo em qualquer largura do peito e nos dois gêneros. Só a peça do peito tem gola (temGola).
  \ Se uma roupa de baixo tem a gola por cima desta (golaSaiPorCima), a abertura dela também conta: assim nada da roupa
  \ de fora aparece no meio do colarinho.
*/
  const peca = PARTES[nomePeca];
  if (peca.veste !== 'peito' || !temGola(peca.item)) return false;
  const ancora = ancoraDaParte(peca.veste, idAncora(peca.veste, 'cabeca'), nivelEmUso(nomePeca));
  if (!ancora) return false;
  const naAbertura = idItem => {
    const colunas = GOLAS[golaDoItem(idItem)].abertura[Math.max(0, y - ancora[1])];
    return !!colunas && x - ancora[0] >= colunas[0] && x - ancora[0] <= colunas[1];
  };
  return naAbertura(peca.item) || golasPorCimaDe(peca.item).some(naAbertura);
}

function mapaDaGola(profundidade) {
/*
  \ SERVE PARA: O mapa da GOLA (o formato é o de mapaDaParte): ela fica presa à âncora 'cabeca' do peito e nunca estica.
  \ Quando a altura muda, só o tecido do peito, embaixo dela, ganha ou perde linhas. O colarinho continua inteiro.
*/
  const mapa = mapaDaParte('peito', profundidade), ancora = ancoraDaParte('peito', idAncora('peito', 'cabeca'), nivelEmUso('peito'));
  if (!ancora) return mapa;
  return { dx: mapa.dx, extras: {}, mapY: y => mapa.mapY(ancora[1]) + y - ancora[1] };
}

function recorteDaPeca(nome) {
/*
  \ SERVE PARA: O teste que recorta o tecido da peça: recebe a coluna do desenho e a linha DA TELA, e devolve true onde não se pinta.
  \ No cinto, só é pintada a curva da cintura (curvaDoCinto), mesmo que a altura repita linhas do corpo.
  \ Nas roupas do peito, é a abertura da gola.
  \ COMO FUNCIONA: a linha da tela é contada a partir do queixo (mapaDaGola). Assim o recorte tem sempre o tamanho da gola,
  \ mesmo quando o tecido por baixo tem linhas repetidas. Devolve null nas peças sem recorte.
*/
  if (PARTES[nome].cinto) {
    const curva = curvaDoCinto(), dx = mapaDaParte(nome).dx;
    return (coluna, linhaDaTela) => curva[coluna + dx] !== linhaDaTela;
  }
  if (PARTES[nome].idGola || PARTES[nome].veste !== 'peito' || !temGola(PARTES[nome].item)) return null;
  const queixo = mapaDaGola().mapY(0);
  return (coluna, linhaDaTela) => naGola(nome, coluna, linhaDaTela - queixo);
}

function desenhoDaGola(nome) {
/*
  \ SERVE PARA: O desenho da camada da gola pronto para pintar na roupa.
  \ ETAPAS:
  \   1. Anda até a âncora 'cabeca' do peito (se o peito de um nível tiver a âncora em outro lugar, a gola vai junto com o recorte).
  \   2. Corta o que passa para fora do peito: num corpo estreito, a borda não fica solta em cima do braço.
  \      A gola com 'cresceCom' (a alta) não é cortada: ela sobe pelo pescoço e tem um desenho para cada tamanho.
  \   3. Corta também o que cai na abertura do colarinho de uma roupa de baixo que sai por cima (golasPorCimaDe).
  \   4. Com uma gravata vestida, abre o vão do nó (vaoDaGravata). As pontas do colarinho ficam por cima dela.
*/
  const gola = figurinhaDoNivel(PARTES[nome], nivelEmUso(nome)), peito = figurinhaDoNivel(PARTES.peito, nivelEmUso('peito'));
  const destino = ancoraDaParte('peito', idAncora('peito', 'cabeca'), nivelEmUso('peito')), minha = ancoraDaParte(nome, 1, nivelEmUso(nome));
  const x = gola.x + (destino && minha ? destino[0] - minha[0] : 0), y = gola.y + (destino && minha ? destino[1] - minha[1] : 0);
  const pecaDoPeito = idDaPeca(PARTES[nome].item, 'peito'), temGolaPorCima = golasPorCimaDe(PARTES[nome].item).length > 0;
  const vaos = GOLAS[PARTES[nome].idGola].vaoDaGravata, camadaPrincipal = CAMADAS.findIndex(camada => camada.id === 'principal');
  const temGravata = !!vaos && camadaDoItem(PARTES[nome].item) <= camadaPrincipal && [...itensVestidos].some(idItem => ITENS[idItem].passaNaGola);
  const noVao = (coluna, linha) => {   // o lugar do nó da gravata, contado a partir da âncora da gola
    const vao = temGravata && minha && vaos[linha - minha[1]];
    return !!vao && coluna - minha[0] >= vao[0] && coluna - minha[0] <= vao[1];
  };
  const mapaGola = mapaDaGola(), tecido = mapaDaParte('peito');   // iguais para todos os pixels: calculados uma vez só (0-07-002)
  const temPeito = (coluna, linha) => {
    if (PARTES[nome].cresceCom) return true;
    const naTela = mapaGola.mapY(linha);   // a gola não estica e o peito sim: procura a linha do peito que está embaixo dela
    const doPeito = peito.linhas.findIndex((_, i) => naTela >= tecido.mapY(peito.y + i) && naTela <= tecido.mapY(peito.y + i) + (tecido.extras[peito.y + i] || 0));
    const celulas = doPeito < 0 ? [] : celulasDaLinha(peito.linhas[doPeito]);
    return celulas[coluna - peito.x] !== undefined && !pixelVazio(celulas[coluna - peito.x]);
  };
  return { x: x, y: y, linhas: gola.linhas.map((linha, i) => celulasDaLinha(linha).map((pixel, c) => (temPeito(x + c, y + i) && !noVao(gola.x + c, gola.y + i) && !(temGolaPorCima && naGola(pecaDoPeito, x + c, y + i)) ? pixel : PIXEL_VAZIO)).join('')) };
}

function pintarDetalhes(nome, silhueta, mapa) {
/*
  \ SERVE PARA: Pintar os DETALHES da roupa (bolso, estampa: as peças com 'detalhe' em itens.js) por cima do tecido de uma peça dela.
  \ COMO FUNCIONA: a roupa é a janela. O pincel só alcança os pixels do tecido (clip): o que passa da gola, dos lados ou da
  \ barra é cortado. O detalhe fica preso pela âncora dele, então anda com o corpo, mas nunca estica nem perde linhas.
  \ Um bolso entre o peito e o abdômen aparece inteiro: cada peça da roupa pinta o pedaço que cai no tecido dela.
  \ A ordem dos detalhes no item é a ordem de pintura (o de baixo na lista fica na frente).
*/
  const detalhes = pecasDoItem(PARTES[nome].item).filter(peca => PARTES[peca].detalhe && !pecaTirada(peca));
  if (!detalhes.length) return;
  const recorte = recorteDaPeca(nome);
  ctxMontagem.save();
  ctxMontagem.beginPath();
  silhueta.linhas.forEach((linha, i) => {
    const y = silhueta.y + i, copias = 1 + (mapa.extras[y] || 0);
    for (let destino = mapa.mapY(y); destino < mapa.mapY(y) + copias; destino++) {
      celulasDaLinha(linha).forEach((pixel, coluna) => { if (!pixelVazio(pixel) && !(recorte && recorte(silhueta.x + coluna, destino))) ctxMontagem.rect(silhueta.x + mapa.dx + coluna, destino, 1, 1); });
    }
  });
  ctxMontagem.clip();
  detalhes.forEach(pintarParte);
  ctxMontagem.restore();
}

function pintarParte(nome) {
/*
  \ SERVE PARA: Pintar UMA parte (ou UMA peça de item) na folha de montagem.
  \ ETAPAS:
  \   1. Pega o nível em uso e o mapa (a peça usa os da parte que veste).
  \   2. Peça com 'cobre': primeiro pinta a SILHUETA, que é o desenho da parte do corpo com a letra da área na frente.
  \      Antes, o desenho do corpo passa por corpoSemMarcas: as marcas da pele (umbigo, linhas do abdômen e do peito)
  \      somem e só a sombra de volume fica (0-07-000).
  \      Só as linhas de linhasPintadas (a 'faixa' e o encontro da camisa com a calça); as outras viram 0 e a pele aparece.
  \      A gola (recorteDaPeca) e a barra arredondada (arredondarBarra) também tiram pixels da silhueta.
  \   3. Pinta o desenho do nível: numa parte do corpo é o próprio desenho; numa peça são os detalhes por cima da silhueta.
  \      No peito e no abdômen, os detalhes (listras, botões) passam pelos mesmos recortes da silhueta: gola e barra.
  \   4. Por cima do tecido, pinta os detalhes presos nele: bolso e estampa (veja pintarDetalhes).
*/
  const parte = PARTES[nome];
  const nivel = nivelEmUso(nome);
  const mapa = mapaDaParte(nome);
  let desenho = figurinhaDoNivel(parte, nivel);
  let tecido = null, recorte = null;
  if (parte.cobre) {
    const corpo = corpoSemMarcas(figurinhaDoNivel(PARTES[parte.veste], nivel));   // 0-07-000: a roupa não copia umbigo e marcas
    const cobertas = linhasPintadas(nome);
    const silhueta = cobertas.length === corpo.linhas.length ? corpo
      : { x: corpo.x, y: corpo.y, linhas: corpo.linhas.map((linha, i) => (cobertas.includes(i) ? linha : PIXEL_VAZIO.repeat(celulasDaLinha(linha).length))) };
    const recortar = figura => arredondarBarra(nome, figura, mapa);
    recorte = recorteDaPeca(nome);
    tecido = recortar(silhueta);
    pintarDesenho(nome, tecido, mapa, parte.cobre, recorte);
    if (parte.veste === 'peito' || parte.veste === 'abdomen') {
      desenho = recortar({ x: desenho.x, y: desenho.y, linhas: desenho.linhas.map((linha, i) => (cobertas.includes(desenho.y + i - corpo.y) ? linha : PIXEL_VAZIO.repeat(celulasDaLinha(linha).length))) });
    }
  }
  pintarDesenho(nome, parte.idGola ? desenhoDaGola(nome) : desenho, mapa, '', recorte);
  if (tecido) pintarDetalhes(nome, tecido, mapa);
}

function desenharPartes(nomes) {
/* \ SERVE PARA: Pintar as partes (sem lista: tudo o que está na tela, com as peças vestidas) em ordem de z: as de z maior ficam por cima. Os detalhes (bolso, estampa) ficam de fora: a roupa deles já os pinta. */
  (nomes || partesNaTela())
    .filter(nome => PARTES[nome] && !PARTES[nome].detalhe)
    .sort((a, b) => zDaParte(a) - zDaParte(b))
    .forEach(desenharParte);
}

function desenharAncoras(nome) {
/* \ SERVE PARA: (modo Desenvolvedor) Pintar um pixel colorido em cada âncora da parte, onde ela aparece de fato. */
  const mapa = mapaDaParte(nome);
  for (let numero = 1; numero <= 9; numero++) {
    const ancora = ancoraDaParte(nome, numero, nivelEmUso(nome));
    if (!ancora) continue;
    ctxMontagem.fillStyle = CORES_ANCORA[numero - 1];
    const x = ancora[0] + mapa.dx;
    ctxMontagem.fillRect(vistaAtual.espelhoDe ? EIXO_DO_ESPELHO - x : x, mapa.mapY(ancora[1]), 1, 1);
  }
}

function montarPersonagem() {
/*
  \ SERVE PARA: Deixar na folha de montagem só o personagem, sem marcas do editor (usado pelo quadro, pelas miniaturas e pela imagem exportada).
  \ O personagem sai com as cores do horário do dia escolhido no Cenário (veja paletaNoHorario).
*/
  ctxMontagem.clearRect(0, 0, 64, 64);
  pintandoNoHorario = true;    // só a montagem usa as cores do horário do dia (a grade do editor mostra as cores desenhadas)
  desenharPartes();
  pintandoNoHorario = false;
}

// ---------- AS VISTAS: girar o personagem (0-07-001; por enquanto só no modo Desenvolvedor) ----------

function registrarPartesDasVistas() {
/*
  \ SERVE PARA: Pôr os desenhos de PARTES_DAS_VISTAS (vistas.js) dentro de PARTES. Roda uma vez, ao abrir a página.
  \ COMO FUNCIONA: cada desenho ganha o nome da vista e o da parte original, e usa as MESMAS cores e etiquetas dela.
  \ Assim o motor de desenho e o editor tratam o desenho como qualquer outra parte, sem um segundo mecanismo.
*/
  Object.keys(PARTES_DAS_VISTAS).forEach(vista => Object.keys(PARTES_DAS_VISTAS[vista]).forEach(nome => {
    PARTES[vista + '.' + nome] = Object.assign(PARTES_DAS_VISTAS[vista][nome],
      { vista: vista, original: nome, cores: PARTES[nome].cores, etiquetas: PARTES[nome].etiquetas });
  }));
}

function parteOriginal(nome) {
/* \ SERVE PARA: O nome da parte no partes.js: 'costasDireita.peito' -> 'peito'. As outras partes e as peças voltam iguais. */
  return PARTES[nome].original || nome;
}

function vistaDosDesenhos() {
/* \ SERVE PARA: O id da vista de onde vêm os desenhos de agora. Numa vista espelhada, é a do outro lado (é ela que se retoca). */
  return vistaAtual.espelhoDe || vistaAtual.id;
}

function comManequimNormal(fazer) {
/*
  \ SERVE PARA: Rodar 'fazer' com o corpo masculino normal (tudo no tamanho 0) e devolver a resposta.
  \ As vistas novas só têm esse corpo; o espelho da frente usa o mesmo, para combinar no giro.
  \ COMO FUNCIONA: guarda o gênero, as formas, os comprimentos e os estilos, zera, roda e põe tudo de volta.
  \ O personagem do usuário não muda (o 'finally' devolve os valores mesmo se der erro no meio).
*/
  const guardados = [formas, comprimentos, estilosEscolhidos].map(lista => [lista, Object.assign({}, lista)]);
  const sexoGuardado = sexoAtual;
  guardados.forEach(([lista]) => Object.keys(lista).forEach(nome => { delete lista[nome]; }));
  sexoAtual = SEXOS[0].id;
  try { return fazer(); }
  finally {
    sexoAtual = sexoGuardado;
    guardados.forEach(([lista, valores]) => Object.assign(lista, valores));
  }
}

function partesDaVista(idVista) {
/* \ SERVE PARA: Os nomes (em PARTES) do que aparece numa vista desenhada, de trás para a frente. Parte do rosto que está SEM não entra. */
  return (idVista === VISTAS[0].id ? partesDoCorpo() : Object.keys(PARTES).filter(nome => PARTES[nome].vista === idVista))
    .filter(nome => !partesOcultas.has(parteOriginal(nome)))
    .sort((a, b) => zDaParte(a) - zDaParte(b));
}

function pixelsDaParte(nome) {
/* \ SERVE PARA: Os pixels cheios de uma parte, já no lugar em que aparecem na folha: [{ x, y, pixel }]. */
  const desenho = figurinhaDoNivel(PARTES[nome], 0), mapa = mapaDaParte(nome);
  return desenho.linhas.flatMap((linha, i) => celulasDaLinha(linha)
    .map((pixel, coluna) => ({ x: desenho.x + mapa.dx + coluna, y: mapa.mapY(desenho.y + i), pixel: pixel }))
    .filter(ponto => !pixelVazio(ponto.pixel)));
}

function pintarEspelho(vista) {
/*
  \ SERVE PARA: Pintar uma vista espelhada na folha de montagem, a partir dos desenhos da vista do outro lado.
  \ COMO FUNCIONA: pinta as partes de trás para a frente, na mesma ordem da origem, e só troca a coluna de cada pixel
  \ (x vira EIXO_DO_ESPELHO - x). A cor não muda: a sombra vira junto com o desenho (modo C, veja A LUZ NO GIRO no vistas.js).
*/
  partesDaVista(vista.espelhoDe).forEach(nome => pixelsDaParte(nome).forEach(ponto => {
    ctxMontagem.fillStyle = corDoPixel(nome, ponto.pixel);
    ctxMontagem.fillRect(EIXO_DO_ESPELHO - ponto.x, ponto.y, 1, 1);
  }));
}

function montarVista() {
/*
  \ SERVE PARA: Deixar na folha de montagem o personagem virado para a vista de agora (vistaAtual).
  \ Na primeira vista é o personagem de sempre (montarPersonagem). Nas outras é o manequim masculino normal.
  \ Só o quadro usa esta função: as miniaturas e a imagem exportada continuam na vista de sempre.
*/
  if (vistaAtual === VISTAS[0]) { montarPersonagem(); return; }
  ctxMontagem.clearRect(0, 0, 64, 64);
  pintandoNoHorario = true;
  if (vistaAtual.espelhoDe) comManequimNormal(() => pintarEspelho(vistaAtual));
  else partesDaVista(vistaAtual.id).forEach(pintarParte);
  pintandoNoHorario = false;
}

function editorAberto() {
/* \ SERVE PARA: Saber se o painel do editor (modo Desenvolvedor) está à mostra. */
  return !!(editor.painel && !editor.painel.hidden);
}

function ladoDaFolha(zoom) {
/* \ SERVE PARA: O lado da folha em que a cena é pintada: 64 de perto, e mais do que isso de longe (ex.: 128 no 0,5x). */
  return Math.round(64 / Math.min(1, zoom));
}

function apontarCamera(pincel, lado, alvo) {
/*
  \ SERVE PARA: Deixar um pincel com o zoom e o foco de uma câmera ({ zoom, focoX, focoY }): o ponto do foco cai no meio da folha.
  \ De longe (zoom menor que 1x) o pincel não encolhe nada: é a folha que é maior (ladoDaFolha).
*/
  pincel.translate(lado / 2, lado / 2);
  pincel.scale(Math.max(1, alvo.zoom), Math.max(1, alvo.zoom));
  pincel.translate(-Math.round(alvo.focoX), -Math.round(alvo.focoY));
}

function pintarCena(pincel, cena) {
/*
  \ SERVE PARA: Pintar o fundo, o reflexo (ou a sombra) e o personagem, com o pincel já apontado pela câmera (apontarCamera).
  \ É a ÚNICA função que pinta a cena: o quadro e a janela de exportar usam esta, então os dois saem iguais.
  \ RECEBE a cena:
  \   fundo      : um dos FUNDOS, ou 'cor' (a cor livre da janela de exportar, que vem em 'cor');
  \   reflexo    : true ou false. Com o reflexo, a sombra no chão some: é um ou outro;
  \   personagem : a folha 64x64 com o personagem montado; semMarcas: a folha que vira o reflexo (sem as marcas do editor);
  \   pes        : a medida dos pés (medirOsPes).
*/
  const coresDoFundo = horarioEscolhido().fundos;          // as cores do fundo mudam com o horário do dia
  if (cena.fundo !== 'transparente') {                     // 'transparente': não pinta fundo (o CSS mostra o xadrez)
    pincel.fillStyle = cena.fundo === 'tirinha' ? coresDoFundo.parede : cena.fundo === 'verde' ? coresDoFundo.verde : cena.cor;
    pincel.fillRect(-400, -400, 864, 864);
  }
  if (cena.fundo === 'tirinha') {
    pincel.fillStyle = coresDoFundo.chao;
    pincel.fillRect(-400, CHAO_Y, 864, 500);
  }
  if (cena.reflexo) pintarReflexo(pincel, cena.semMarcas, cena.pes);
  else if (cena.fundo === 'tirinha') pintarSombraNoChao(pincel, cena.pes);   // a sombrinha embaixo dos pés
  carimbarPersonagem(pincel, cena.personagem);
}

function desenharTudo() {
/*
  \ SERVE PARA: Redesenhar o quadro inteiro, sempre do zero, a partir das matrizes.
  \ ETAPAS (a ordem de montagem):
  \   1. Prepara o realce (ele usa a folha de montagem como rascunho, por isso vem antes).
  \   2. Monta o personagem na folha 64x64, virado para a vista de agora (montarVista).
  \   3. Modo Desenvolvedor: pinta o retângulo verde da parte em edição e as âncoras dela.
  \   4. A câmera: leva o ponto (0,0) ao centro, aplica o zoom e recua até o foco.
  \      Conta da câmera: posição na tela = (ponto - foco) x zoom + 32.
  \      De longe (zoom menor que 1x), a folha da tela é que cresce (ex.: 128x128 no 0,5x): nenhum pixel do personagem se perde.
  \   5. Pinta a cena (pintarCena: fundo, reflexo ou sombra, e o personagem) e, se houver, o realce por cima.
  \      A janela de exportar usa as mesmas funções (apontarCamera e pintarCena): por isso a imagem sai igual ao quadro.
  \   6. Se o balão de fala está aberto, reposiciona o risquinho (o personagem ou a câmera podem ter mudado).
*/
  const ladoDaTela = ladoDaFolha(camera.zoom);   // quantos pixels do desenho cabem na folha da tela
  if (canvasTela.width !== ladoDaTela) {
    canvasTela.width = canvasTela.height = ladoDaTela;
    ctxTela.imageSmoothingEnabled = false;                 // mudar o tamanho de um canvas apaga as opções do pincel
  }
  ctxTela.clearRect(0, 0, canvasTela.width, canvasTela.height);

  const forcaRealce = prepararRealce() * (vistaAtual === VISTAS[0] ? 1 : 0);   // o realce é desenhado na vista de sempre: nas outras ele não aparece
  montarVista();
  const pes = medirOsPes();   // para a sombra no chão (medida antes das marcas do editor)
  if (reflexoLigado) {
    ctxReflexo.clearRect(0, 0, 64, 64);
    ctxReflexo.drawImage(canvasMontagem, 0, 0);
  }

  if (editor.destaque) {
    const d = editor.destaque;
    const r = retanguloDaParte(d.nome, d.x, d.y, d.largura, d.altura);
    ctxMontagem.fillStyle = 'rgba(108, 194, 74, 0.40)';   // o verde do site (--verde, no CSS) meio transparente
    ctxMontagem.fillRect(vistaAtual.espelhoDe ? EIXO_DO_ESPELHO - (r[0] + r[2] - 1) : r[0], r[1], r[2], r[3]);   // no espelho, o retângulo também vira
  }
  if (editorAberto() && editor.verAncoras) desenharAncoras(editor.parte);

  ctxTela.save();                                          // guarda o pincel "limpo" (sem zoom)
  apontarCamera(ctxTela, ladoDaTela, camera);
  pintarCena(ctxTela, { fundo: fundoAtual, reflexo: reflexoLigado, personagem: canvasMontagem, semMarcas: canvasReflexo, pes: pes });
  if (forcaRealce > 0) {
    ctxTela.globalAlpha = forcaRealce;
    ctxTela.drawImage(canvasRealce, 0, 0);
    ctxTela.globalAlpha = 1;
  }
  ctxTela.restore();                                       // volta ao pincel sem zoom

  if (!$('balao').hidden) posicionarBalao();
}


// =============================================================================
// ETAPA 5: AS REGRAS DE FORMA, COMPRIMENTO E ALTURA GERAL
// =============================================================================

function niveisDaParte(nome) {
/*
  \ SERVE PARA: A lista dos níveis que a parte TEM desenhados, em ordem. Ex.: testa -> [-2, -1, 0, 1, 2].
  \ COMO FUNCIONA: lê as chaves de 'niveis' e os níveis próprios do corpo-base de agora (respeitando 'min' e 'max', se a parte tiver) e garante o 0.
  \ Se você desenhar um nível '3', ele aparece sozinho no menu (a fileira de miniaturas passa a deslizar).
  \ Uma peça de item tem os níveis da parte que veste.
*/
  const parte = PARTES[nome];
  if (!parte) return [0];
  if (!parteDoTamanho(nome)) return [0];                         // presa por âncora: um desenho só
  if (parte.veste) return niveisDaParte(parteDoTamanho(nome));   // a peça tem os mesmos níveis da parte que dita o tamanho dela
  const proprios = niveisDoSexo(parte, false) || {};
  const lista = [...new Set(Object.keys(parte.niveis).concat(Object.keys(proprios)))].map(Number).filter(n => !isNaN(n)
    && (parte.min === undefined || n >= parte.min) && (parte.max === undefined || n <= parte.max));
  if (!lista.includes(0)) lista.push(0);
  return lista.sort((a, b) => a - b);
}

function niveisDoGrupo(nomes) {
/* \ SERVE PARA: Os níveis de um grupo = todos os níveis que ALGUMA das partes tem, sem repetir. */
  const todos = new Set();
  nomes.forEach(nome => niveisDaParte(nome).forEach(nivel => todos.add(nivel)));
  return [...todos].sort((a, b) => a - b);
}

function limitarNivel(nivel, nome) {
/* \ SERVE PARA: Manter o nível dentro dos que a parte tem (do menor ao maior desenhado). */
  const lista = niveisDaParte(nome);
  return Math.max(lista[0], Math.min(lista[lista.length - 1], nivel));
}

function temFormas(nome) {
/* \ SERVE PARA: Saber se a parte já tem mais de um desenho (senão não há o que escolher no 'Formato'). */
  return niveisDaParte(nome).length > 1;
}

function temComprimentoProprio(nome) {
/* \ SERVE PARA: Saber se a parte ganha seletor 'Comprimento': tem linhas elásticas e não copia o comprimento de outra. Peça de item nunca: ela usa o da parte que veste. */
  const parte = PARTES[nome];
  return !!(parte && parte.elasticas && !parte.comprimentoDe && !parte.veste);
}

function seguidoresDe(nome) {
/* \ SERVE PARA: As partes que copiam o comprimento desta (as que têm comprimentoDe: nome). Ex.: peito -> os dois ombros. */
  return Object.keys(PARTES).filter(outro => PARTES[outro].comprimentoDe === nome);
}

function comSeguidores(nomes) {
/* \ SERVE PARA: A lista de partes mais as que acompanham o comprimento delas (para o realce e as miniaturas). */
  return nomes.concat(...nomes.map(seguidoresDe));
}

function sincronizarSeguidores() {
/* \ SERVE PARA: Copiar o comprimento para as partes com 'comprimentoDe' (os ombros recebem o do peito). */
  Object.keys(PARTES).forEach(nome => {
    const lider = PARTES[nome].comprimentoDe;
    if (lider) comprimentos[nome] = comprimentos[lider] || 0;
  });
}

function partesDaAlturaGeral() {
/*
  \ SERVE PARA: Quais partes a ALTURA GERAL controla.
  \ REGRA: toda parte com comprimento próprio, menos as marcadas com 'foraDaAlturaGeral' (a cabeça).
  \ Assim a altura geral mexe só no corpo (peito, braços, abdômen, pernas), e uma parte nova com 'elasticas'
  \ entra sozinha, sem precisar mudar esta função.
*/
  return Object.keys(PARTES).filter(nome => temComprimentoProprio(nome) && !PARTES[nome].foraDaAlturaGeral);
}

function aplicarAlturaGeral(nivel) {
/* \ SERVE PARA: Pôr o mesmo comprimento em todas as partes da altura geral (e copiar para os seguidores). */
  partesDaAlturaGeral().forEach(nome => { comprimentos[nome] = nivel; });
  sincronizarSeguidores();
}

function alturaGeralAtual() {
/*
  \ SERVE PARA: Descobrir o nível da altura geral olhando as partes do corpo.
  \ COMO FUNCIONA: se todas têm o mesmo comprimento (e ele está entre -2 e +2), esse é o nível.
  \ Se alguma foi mexida sozinha e ficou diferente, devolve null (a tela mostra '--').
*/
  const valores = partesDaAlturaGeral().map(nome => comprimentos[nome] || 0);
  if (!valores.length) return 0;
  const primeiro = valores[0];
  return (valores.every(v => v === primeiro) && NIVEIS.includes(primeiro)) ? primeiro : null;
}


// =============================================================================
// ETAPA 6: AS MUDANÇAS NO PERSONAGEM, O HISTÓRICO E A MEMÓRIA DO NAVEGADOR
// =============================================================================
/*
  \ REGRA DE OURO: toda mudança que o usuário faz passa pela função 'mudar'. Assim, com uma única porta de entrada,
  \ nenhuma mudança esquece de entrar no histórico, redesenhar, atualizar o painel ou fazer o personagem reagir.
*/

function mudar(tipo, sentido, fazerMudanca) {
/*
  \ SERVE PARA: A porta de entrada de toda mudança no personagem.
  \ ETAPAS:
  \   1. Guarda a foto de ANTES no histórico (para o Ctrl+Z).
  \   2. Faz a mudança (a função recebida em 'fazerMudanca').
  \   3. Atualiza o painel, redesenha o quadro e o editor (se estiver aberto).
  \   4. O personagem reage: pulinho, bip e, às vezes, uma fala. 'tipo' e 'sentido' (+ cresceu, - diminuiu) escolhem a fala.
*/
  registrarHistorico();
  fazerMudanca();
  atualizarTela();
  desenharTudo();
  sincronizarEditor();
  reagir(tipo, sentido);
}

function definirForma(nomes, nivel) {
/*
  \ SERVE PARA: Escolher o nível de FORMA de uma ou mais partes (o grupo inteiro ou um lado só).
  \ ETAPAS:
  \   1. Se todas já estão nesse nível (e aparecendo), não faz nada (não enche o histórico à toa).
  \   2. Muda (cada parte fica dentro dos níveis que tem desenhados). Uma parte que estava SEM volta a aparecer.
  \   3. Faz as partes piscarem no desenho.
*/
  if (nomes.every(nome => formas[nome] === limitarNivel(nivel, nome) && !partesOcultas.has(nome))) return;
  const antes = formas[nomes[0]];
  mudar('forma', nivel - antes, () => nomes.forEach(nome => { formas[nome] = limitarNivel(nivel, nome); partesOcultas.delete(nome); }));
  realcar(nomes);
}

function definirSem(nomes) {
/*
  \ SERVE PARA: A opção 'Sem' das fileiras de formato (grupos com 'opcional'): o personagem fica sem essas partes.
  \ A forma e a cor de cada parte ficam guardadas para quando ela voltar. Não pisca: não há mais nada para mostrar ali.
*/
  if (nomes.every(nome => partesOcultas.has(nome))) return;
  mudar('sem', -1, () => nomes.forEach(nome => partesOcultas.add(nome)));
}

function textoDoNivel(nome, nivel) {
/*
  \ SERVE PARA: O texto que a tela mostra para um nível de uma parte.
  \   - parte de NÍVEL (tamanho): o nível com sinal: -2, -1, 0, +1, +2;
  \   - parte de SEQUÊNCIA (grupo com 'sequencia', ex.: olhos): a posição do modelo, contando de 1: 1, 2, 3...
  \ COMO FUNCIONA: na sequência, procura o nível na lista dos níveis desenhados do grupo inteiro (os dois lados contam
  \ igual), para o 'Olho 2' ser o mesmo modelo nos dois olhos.
*/
  const grupo = grupoDaParte(nome);
  if (grupo && grupo.sequencia) return String(niveisDoGrupo(grupo.partes).indexOf(nivel) + 1);
  return comSinal(nivel);
}

function grupoDaParte(nome) {
/* \ SERVE PARA: O grupo (de GRUPOS) a que a parte pertence, ou undefined (mãos, faixaOlhos e peças de item não têm grupo). */
  return GRUPOS.find(grupo => grupo.partes.includes(nome));
}

function valorDaFileira(nomes) {
/* \ SERVE PARA: O que uma fileira de formato mostra como escolhido: 'sem' se as partes estão todas SEM; senão o nível da primeira. */
  return nomes.every(nome => partesOcultas.has(nome)) ? 'sem' : formas[nomes[0]];
}

function definirEstilo(nomes, id) {
/*
  \ SERVE PARA: Escolher o ESTILO de uma ou mais partes (a fileira 'Estilo' do cartão), com histórico. 'natural' = os desenhos de sempre.
  \ O tamanho (nível) não muda: só o desenho troca pelo do estilo, nos níveis em que ele foi desenhado.
*/
  if (nomes.every(nome => (estilosEscolhidos[nome] || 'natural') === id)) return;
  mudar('estilo', 0, () => nomes.forEach(nome => { if (id === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = id; }));
  realcar(nomes);
}

function definirComprimento(nomes, nivel) {
/*
  \ SERVE PARA: Escolher o COMPRIMENTO de uma ou mais partes (o seletor 'Comprimento' de qualquer cartão).
  \ ETAPAS: igual a definirForma; no fim, os seguidores (ombros) copiam o novo comprimento e piscam junto.
  \ Mexer numa parte do corpo sozinha pode deixar a altura geral em '--' (as partes deixam de combinar).
*/
  if (nomes.every(nome => (comprimentos[nome] || 0) === nivel)) return;
  const antes = comprimentos[nomes[0]] || 0;
  mudar('comprimento', nivel - antes, () => {
    nomes.forEach(nome => { comprimentos[nome] = nivel; });
    sincronizarSeguidores();
  });
  realcar(comSeguidores(nomes));
}

function definirSexo(id) {
/*
  \ SERVE PARA: Escolher o corpo-base (cartão da guia Gênero).
  \ ETAPAS: muda o corpo-base, mantém cada forma dentro dos níveis que a parte tem nele e faz o corpo todo piscar.
  \ As alturas, a cor e as formas escolhidas ficam como estavam. As roupas que não servem no gênero novo saem
  \ (ex.: a saia, ao passar para o masculino); dá para desfazer.
*/
  if (id === sexoAtual) return;
  mudar('sexo', 0, () => {
    sexoAtual = id;
    Object.keys(formas).forEach(nome => { formas[nome] = limitarNivel(formas[nome], nome); });
    [...itensVestidos].forEach(idItem => { if (!generoPermite(idItem)) itensVestidos.delete(idItem); });
    seguirRegulamento();
  });
  realcar(null);
}

const ultimoArraste = {};
/* \ SERVE PARA: A hora (em ms) da última mudança de cada controle de arrastar (cor livre, tom livre, opacidades). Veja mudarArrastando. */

function mudarArrastando(controle, tipo, aplicar, arrastando) {
/*
  \ SERVE PARA: Mudar algo que o usuário arrasta (seletor de cor, deslizante), sem encher o histórico.
  \ COMO FUNCIONA: arrastando, o valor muda dezenas de vezes por segundo. Mudanças com menos de 0,4 s de intervalo
  \ NÃO entram no histórico (senão o Ctrl+Z teria que voltar passo por passo): só aplicam e redesenham.
  \ A primeira de cada arrastada entra (com mudar). 'controle' separa os controles (cada um tem o seu relógio).
  \ É usada pela cor livre das áreas, pelo tom livre da pele, pela opacidade das áreas e pela do personagem inteiro.
*/
  if (arrastando && Date.now() - (ultimoArraste[controle] || 0) < 400) { aplicar(); atualizarTela(); desenharTudo(); }
  else mudar(tipo, 0, aplicar);
  ultimoArraste[controle] = Date.now();
}

function guardarCor(nome, letra, cor) {
/*
  \ SERVE PARA: Gravar a cor de uma área. Escolher a cor padrão do código apaga a escolha (só guarda o que é diferente do código).
  \ A cor fica no 'dono' (donoDaCor): na parte do corpo, ou no item inteiro quando 'nome' é uma peça.
*/
  const dono = donoDaCor(nome);
  if (cor && cor.toLowerCase() !== corPadraoDaArea(nome, letra).toLowerCase()) (coresDasPartes[dono] = coresDasPartes[dono] || {})[letra] = cor;
  else esquecerCor(dono, letra);
}

function esquecerCor(dono, letra) {
/* \ SERVE PARA: Apagar a cor escolhida pelo usuário numa área (volta a valer o 'padrao' do código). Dono sem nenhuma cor escolhida sai da lista. */
  if (!coresDasPartes[dono]) return;
  delete coresDasPartes[dono][letra];
  if (!Object.keys(coresDasPartes[dono]).length) delete coresDasPartes[dono];
}

function definirCor(nomes, letra, cor, veioDoSeletorLivre) {
/*
  \ SERVE PARA: Escolher a cor de uma área (letra) em uma ou mais partes (o grupo unido ou um lado só). cor = null volta ao padrão do código.
  \ Arrastando o seletor livre, quem cuida do histórico é mudarArrastando.
*/
  const igual = nome => (cor || corPadraoDaArea(nome, letra)).toLowerCase() === corDaArea(nome, letra).toLowerCase();
  if (nomes.every(igual)) return;
  mudarArrastando('cor', 'cor', () => nomes.forEach(nome => guardarCor(nome, letra, cor)), veioDoSeletorLivre);
  if (editorAberto()) renderizarGrade();
}

function definirOpacidade(nomes, letra, opacidade, arrastando) {
/*
  \ SERVE PARA: Escolher a opacidade de uma área (letra): 1 = opaca, 0,5 = metade transparente, 0 = invisível.
  \ Vale para o dono da cor (o item inteiro, ou a parte), como a cor. A opacidade igual à do código apaga a escolha.
*/
  const alvo = Math.max(0, Math.min(1, Math.round(opacidade * 100) / 100));
  if (nomes.every(nome => alfaDaArea(nome, letra) === alvo)) return;
  mudarArrastando('opacidade', 'cor', () => nomes.forEach(nome => {
    const dono = donoDaCor(nome), doCodigo = alfaPadraoDaArea(nome, letra);
    if (alvo === doCodigo) { if (opacidadesEscolhidas[dono]) { delete opacidadesEscolhidas[dono][letra]; if (!Object.keys(opacidadesEscolhidas[dono]).length) delete opacidadesEscolhidas[dono]; } }
    else (opacidadesEscolhidas[dono] = opacidadesEscolhidas[dono] || {})[letra] = alvo;
  }), arrastando);
  if (editorAberto()) renderizarGrade();
}

function definirOpacidadeDoPersonagem(opacidade, arrastando) {
/* \ SERVE PARA: A opacidade do personagem INTEIRO (de 0,1 a 1; 1 = normal). É aplicada uma vez só, sobre o personagem já montado. */
  const alvo = Math.max(0.1, Math.min(1, Math.round(opacidade * 100) / 100));
  if (alvo === opacidadeDoPersonagem) return;
  mudarArrastando('personagem', 'opacidade', () => { opacidadeDoPersonagem = alvo; }, arrastando);
}

function definirExpressao(expressao) {
/* \ SERVE PARA: Aplicar uma receita de EXPRESSOES: cada grupo citado vai para o nível dela (os dois lados) e aparece (sai do 'Sem'), e as partes piscam. */
  const partes = [];
  mudar('expressao', 0, () => {
    Object.keys(expressao.formas).forEach(idGrupo => {
      const grupo = GRUPOS.find(g => g.id === idGrupo);
      grupo.partes.forEach(nome => { formas[nome] = limitarNivel(expressao.formas[idGrupo], nome); partesOcultas.delete(nome); partes.push(nome); });
    });
  });
  realcar(partes);
}

function aplicarItem(idItem, vestir) {
/*
  \ SERVE PARA: Vestir ou tirar um item no estado (sem histórico e sem redesenhar: quem chama cuida disso).
  \ REGRA: só sai o que está na MESMA camada e é do mesmo tipo (ex.: outra calça) ou cobre o mesmo lugar (itensSeCobrem).
  \ Uma calça nova tira a calça velha; o tênis (pés) continua; a camiseta por baixo (camada interna) continua debaixo da
  \ camiseta e do macacão.
  \ Quem chama: definirItem (o clique) e as miniaturas (para a foto).
*/
  if (!vestir) { itensVestidos.delete(idItem); return; }
  const mesmoTipo = outro => ITENS[idItem].tipo && ITENS[outro].tipo === ITENS[idItem].tipo && camadaDoItem(outro) === camadaDoItem(idItem);
  [...itensVestidos].forEach(outro => { if (outro !== idItem && (mesmoTipo(outro) || itensSeCobrem(idItem, outro))) itensVestidos.delete(outro); });
  itensVestidos.add(idItem);
}

function regulamentoVestido() {
/* \ SERVE PARA: O regulamento (de REGULAMENTOS, em itens.js) do uniforme vestido agora. Sem uniforme, devolve null. */
  const farda = [...itensVestidos].find(idItem => ITENS[idItem].regulamento);
  return farda ? REGULAMENTOS[ITENS[farda].regulamento] : null;
}

function proibidoPeloRegulamento(idItem) {
/* \ SERVE PARA: Saber se o uniforme vestido proíbe este item (um cabelo comprido, uma barba). Sem uniforme, nada é proibido. */
  const regulamento = regulamentoVestido(), permitidos = regulamento && regulamento.permitidos[ITENS[idItem].tipo];
  return !!permitidos && !permitidos.includes(idItem);
}

function seguirRegulamento() {
/*
  \ SERVE PARA: Deixar o cabelo e a barba de acordo com o uniforme, logo depois de vestir ou tirar um item.
  \ COMO FUNCIONA:
  \   1. Com uniforme: cada item proibido sai e fica anotado em guardadosPelaFarda. No lugar do cabelo entra o da 'troca'.
  \   2. Sem uniforme: o que saiu volta. Se nesse meio-tempo o usuário escolheu outro modelo, vale a escolha dele.
  \ DEVOLVE: 'farda' (trocou alguma coisa), 'baixa' (devolveu alguma coisa) ou null (não mudou nada).
*/
  const regulamento = regulamentoVestido();
  if (regulamento) {
    const proibidos = [...itensVestidos].filter(proibidoPeloRegulamento);
    proibidos.forEach(idItem => {
      const tipo = ITENS[idItem].tipo, troca = tipo === 'cabelo' ? regulamento.troca[sexoAtual] : null;
      aplicarItem(idItem, false);
      if (troca) aplicarItem(troca, true);
      guardadosPelaFarda[tipo] = { era: idItem, entrou: troca };
    });
    return proibidos.length ? 'farda' : null;
  }
  let devolveu = false;
  Object.keys(guardadosPelaFarda).forEach(tipo => {
    const { era, entrou } = guardadosPelaFarda[tipo], agora = [...itensVestidos].find(idItem => ITENS[idItem].tipo === tipo) || null;
    delete guardadosPelaFarda[tipo];
    if (agora !== entrou || !generoPermite(era)) return;
    aplicarItem(era, true);
    devolveu = true;
  });
  return devolveu ? 'baixa' : null;
}

function definirPorDentro(idItem, dentro) {
/* \ SERVE PARA: A chave "Por dentro da calça" do cartão de uma roupa de cima: põe ou tira a roupa da lista itensPorDentro (com histórico). */
  if (itensPorDentro.has(idItem) === dentro) return;
  mudar('dentro', 0, () => { if (dentro) itensPorDentro.add(idItem); else itensPorDentro.delete(idItem); });
  realcar(pecasDoItem(idItem));
}

function definirItem(idItem, vestir) {
/*
  \ SERVE PARA: Vestir (vestir = true) ou tirar (false) um item pelo painel.
  \ ETAPAS: se já está assim, não faz nada; senão muda (com histórico) e faz piscar as partes do corpo que o item veste.
  \ Com um uniforme, o cabelo e a barba seguem o regulamento (seguirRegulamento), e o personagem avisa o que aconteceu.
*/
  if (itensVestidos.has(idItem) === vestir || (vestir && proibidoPeloRegulamento(idItem))) return;
  let aviso = null;
  mudar(vestir ? 'vestir' : 'tirar', 0, () => {
    aplicarItem(idItem, vestir);
    aviso = seguirRegulamento();
  });
  if (aviso) falar(sortearFala(FALAS[aviso]), true);
  realcar(vestir ? pecasDoItem(idItem) : [...new Set(pecasDoItem(idItem).map(parteGuia))]);
}

function definirAlturaDoItem(idItem, altura) {
/* \ SERVE PARA: Subir ou descer um item pelo painel (a fileira 'Altura' do cartão dele), com histórico. A altura 0 não fica guardada. */
  const alvo = limitarAlturaDoItem(idItem, altura), antes = alturaDoItem(idItem);
  if (alvo === antes) return;
  mudar('altura-item', alvo - antes, () => { if (alvo) alturasDosItens[idItem] = alvo; else delete alturasDosItens[idItem]; });
  realcar(pecasDoItem(idItem));
}

function definirGolaDoItem(idItem, gola) {
/* \ SERVE PARA: A fileira 'Gola' do cartão de uma roupa de cima: troca o tipo de gola, com histórico. A gola do desenho não fica guardada. */
  if (golaDoItem(idItem) === gola) return;
  mudar('gola', 0, () => { if (gola === ITENS[idItem].pecas.peito.gola) delete golasDosItens[idItem]; else golasDosItens[idItem] = gola; });
  realcar(['peito']);
}

function definirCamadaOpcional(camada, mostrar) {
/* \ SERVE PARA: A fileira de uma camada opcional (ex.: 'Franja', Com ou Sem): mostra ou tira a camada, com histórico. */
  if (camadasTiradas.has(camada) !== mostrar) return;
  mudar('camada', 0, () => { if (mostrar) camadasTiradas.delete(camada); else camadasTiradas.add(camada); });
  realcar([...itensVestidos].flatMap(pecasDoItem).filter(nome => !pecaTirada(nome) && ITENS[PARTES[nome].item].pecas[camada]));
}

function expressaoAtual() {
/* \ SERVE PARA: O id da expressão em que o rosto está agora (todas as partes da receita no nível dela) ou null. */
  const achada = EXPRESSOES.find(e => Object.keys(e.formas).every(idGrupo =>
    GRUPOS.find(g => g.id === idGrupo).partes.every(nome => formas[nome] === limitarNivel(e.formas[idGrupo], nome) && !partesOcultas.has(nome))));
  return achada ? achada.id : null;
}

function estiloDoPerfil(perfil, idGrupo, nome) {
/* \ SERVE PARA: O estilo que um perfil dá a uma parte: o da receita, se a parte já tem esse estilo desenhado; senão 'natural'. */
  const id = (perfil.estilos || {})[idGrupo];
  return id && idsDosEstilos(nome).includes(id) ? id : 'natural';
}

function aplicarPerfil(perfil) {
/*
  \ SERVE PARA: Pôr o corpo num PERFIL (sem histórico e sem redesenhar: quem chama cuida disso; as miniaturas também usam).
  \ Para cada grupo da receita: une os lados, põe o nível de cada parte (dentro dos desenhados) e o estilo (estiloDoPerfil).
*/
  Object.keys(perfil.formas).forEach(idGrupo => {
    const grupo = GRUPOS.find(g => g.id === idGrupo);
    ladosSeparados[idGrupo] = false;
    grupo.partes.forEach(nome => {
      formas[nome] = limitarNivel(perfil.formas[idGrupo], nome);
      const estilo = estiloDoPerfil(perfil, idGrupo, nome);
      if (estilo === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = estilo;
    });
  });
}

function definirPerfil(perfil) {
/* \ SERVE PARA: O clique num perfil do cartão 'Perfis': aplica a receita com histórico, e as partes do corpo piscam. */
  mudar('perfil', 0, () => aplicarPerfil(perfil));
  realcar(Object.keys(perfil.formas).flatMap(idGrupo => GRUPOS.find(g => g.id === idGrupo).partes));
}

function perfilAtual() {
/* \ SERVE PARA: O id do perfil em que o corpo está agora (todas as partes da receita no nível e no estilo dela, lados unidos) ou null. */
  const achado = perfisDoSexo().find(perfil => Object.keys(perfil.formas).every(idGrupo =>
    GRUPOS.find(g => g.id === idGrupo).partes.every(nome => formas[nome] === limitarNivel(perfil.formas[idGrupo], nome)
      && (estilosEscolhidos[nome] || 'natural') === estiloDoPerfil(perfil, idGrupo, nome))));
  return achado ? achado.id : null;
}

function perfisDoSexo() {
/* \ SERVE PARA: Os perfis que servem no corpo-base de agora (os sem 'sexo' servem em todos). */
  return PERFIS.filter(perfil => !perfil.sexo || perfil.sexo === sexoAtual);
}

function definirAlturaGeral(nivel) {
/* \ SERVE PARA: O cartão 'Altura': põe o comprimento de todo o corpo no nível escolhido (veja aplicarAlturaGeral). */
  const antes = alturaGeralAtual();
  if (antes === nivel) return;
  mudar('altura', nivel - (antes === null ? 0 : antes), () => aplicarAlturaGeral(nivel));
  realcar(comSeguidores(partesDaAlturaGeral()));
}

function alternarSeparacao(grupo, separar) {
/*
  \ SERVE PARA: O interruptor 'Separar esquerda e direita' de um grupo.
  \ COMO FUNCIONA: ao SEPARAR, cada lado ganha a sua fileira. Ao UNIR, todos os lados copiam o nível do primeiro (a esquerda), a cor e o 'Sem'.
*/
  mudar(separar ? 'separar' : 'unir', 0, () => {
    ladosSeparados[grupo.id] = separar;
    if (!separar) {
      const nivel = formas[grupo.partes[0]];
      const semOPrimeiro = partesOcultas.has(grupo.partes[0]);
      grupo.partes.forEach(nome => { formas[nome] = limitarNivel(nivel, nome); if (semOPrimeiro) partesOcultas.add(nome); else partesOcultas.delete(nome); });
      areasDaParte(grupo.partes[0]).forEach(letra => {   // as cores também copiam as do primeiro lado
        const cor = corDaArea(grupo.partes[0], letra);
        grupo.partes.forEach(nome => guardarCor(nome, letra, cor));
      });
    }
  });
}

function surpreender() {
/*
  \ SERVE PARA: O botão 'Surpreenda-me': um personagem sorteado.
  \ ETAPAS:
  \   1. Sorteia a altura geral (o corpo todo).
  \   2. Para cada grupo: une os lados, sorteia uma forma, um estilo (se o grupo tem estilos), uma cor (se o grupo tem cor) e,
  \      nas partes fora da altura geral (a testa), também o comprimento.
  \   3. O sorteado sempre tem rosto: as partes que estavam SEM voltam a aparecer.
*/
  mudar('aleatorio', 0, () => {
    aplicarAlturaGeral(sortear(NIVEIS));
    partesOcultas.clear();
    GRUPOS.forEach(grupo => {
      ladosSeparados[grupo.id] = false;
      const nivel = sortear(niveisDoGrupo(grupo.partes));
      grupo.partes.forEach(nome => {
        formas[nome] = limitarNivel(nivel, nome);
        if (temComprimentoProprio(nome) && PARTES[nome].foraDaAlturaGeral) comprimentos[nome] = sortear(NIVEIS);
      });
      const estilos = idsDosEstilos(grupo.partes[0]);
      if (estilos.length > 1) {   // um estilo sorteado, se o grupo tem mais de um (o natural sempre conta)
        const estilo = sortear(estilos);
        grupo.partes.forEach(nome => { if (estilo === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = estilo; });
      }
      areasDaParte(grupo.partes[0]).forEach(letra => {   // um sorteio de cor por área para o grupo (os lados ficam unidos)
        const cor = sortear(PARTES[grupo.partes[0]].cores[letra].opcoes);
        grupo.partes.forEach(nome => guardarCor(nome, letra, cor));
      });
    });
    sincronizarSeguidores();
  });
}

function recomecar() {
/*
  \ SERVE PARA: O botão 'Recomeçar': volta a um personagem novo. Todas as formas e comprimentos em 0, todos os estilos no natural, todos os lados unidos,
  \ SEM as partes opcionais (sem rosto), sem roupas, no molde cinza, com as cores e opacidades no padrão do código e o personagem opaco.
  \ Só o Gênero (Ele/Ela) fica como está: é a base escolhida, não um ajuste. Dá para desfazer (botão Desfazer).
*/
  mudar('padrao', 0, () => {
    itensVestidos.clear();
    itensPorDentro.clear();
    Object.keys(guardadosPelaFarda).forEach(tipo => { delete guardadosPelaFarda[tipo]; });
    camadasTiradas.clear();
    Object.keys(alturasDosItens).forEach(idItem => { delete alturasDosItens[idItem]; });
    Object.keys(golasDosItens).forEach(idItem => { delete golasDosItens[idItem]; });
    Object.keys(opacidadesEscolhidas).forEach(dono => { delete opacidadesEscolhidas[dono]; });
    opacidadeDoPersonagem = 1;
    Object.keys(coresDasPartes).forEach(dono => { delete coresDasPartes[dono]; });
    aplicarTom('cinza');
    partesOcultas.clear();
    partesOpcionais().forEach(nome => partesOcultas.add(nome));
    Object.keys(formas).forEach(nome => { formas[nome] = 0; });
    Object.keys(comprimentos).forEach(nome => { comprimentos[nome] = 0; });
    Object.keys(ladosSeparados).forEach(id => { ladosSeparados[id] = false; });
    Object.keys(estilosEscolhidos).forEach(nome => delete estilosEscolhidos[nome]);
    forcaDaTemperatura = TEMPERATURA_PADRAO;
    aplicarTom('cinza');   // de novo, agora com a temperatura padrão
  });
}


// ---------- Histórico (desfazer / refazer) ----------

function estadoEmTexto() {
/* \ SERVE PARA: Uma "foto" do personagem em texto (JSON). É o que o histórico e a memória do navegador guardam. */
  return JSON.stringify({ formas: formas, comprimentos: comprimentos, ladosSeparados: ladosSeparados, estilos: estilosEscolhidos, temperatura: forcaDaTemperatura, tom: tomAtual, sexo: sexoAtual, cores: coresDasPartes, opacidades: opacidadesEscolhidas, opacidade: opacidadeDoPersonagem, itens: [...itensVestidos], porDentro: [...itensPorDentro], guardadosPelaFarda: guardadosPelaFarda, alturasDosItens: alturasDosItens, golasDosItens: golasDosItens, camadasTiradas: [...camadasTiradas], sem: [...partesOcultas], ladosDoCorpo: true });
}

const PARES_DO_ROSTO_TROCADOS = [['olhoEsq', 'olhoDir'], ['sobrancelhaEsq', 'sobrancelhaDir']];
/*
  \ SERVE PARA: Os nomes que trocaram de lado na 0-06-009. Até a 0-06-008, 'olhoEsq' era o olho da ESQUERDA DA TELA;
  \ agora esquerda e direita são do CORPO do personagem (o olho esquerdo dele fica à direita da tela), como nos braços e pernas.
*/

function traduzirFotoAntiga(foto) {
/*
  \ SERVE PARA: Ler fotos salvas antes da 0-06-009 (sem 'ladosDoCorpo') sem o personagem mudar: troca os nomes do rosto
  \ (olhoEsq <-> olhoDir, sobrancelhaEsq <-> sobrancelhaDir) nas formas, comprimentos, cores, opacidades e partes SEM.
  \ Assim quem tinha um olho de cada cor continua com a mesma cor no mesmo lugar da tela.
*/
  if (foto.ladosDoCorpo) return foto;
  const trocarNome = nome => { for (const [a, b] of PARES_DO_ROSTO_TROCADOS) { if (nome === a) return b; if (nome === b) return a; } return nome; };
  const trocarChaves = objeto => { const novo = {}; Object.keys(objeto || {}).forEach(nome => { novo[trocarNome(nome)] = objeto[nome]; }); return novo; };
  ['formas', 'niveis', 'comprimentos', 'alturaInd', 'cores', 'opacidades'].forEach(campo => { if (foto[campo]) foto[campo] = trocarChaves(foto[campo]); });
  if (foto.sem) foto.sem = foto.sem.map(trocarNome);
  return foto;
}

function carregarEstadoDeTexto(texto) {
/*
  \ SERVE PARA: Voltar o personagem para uma foto em texto.
  \ ETAPAS:
  \   1. Lê o texto. Aceita também fotos de versões anteriores (com os nomes antigos 'niveis', 'alturaInd' e 'separado',
  \      e os lados do rosto antigos: veja traduzirFotoAntiga).
  \   2. Copia as formas (só de partes que existem, dentro dos níveis desenhados).
  \   3. Troca os comprimentos, os lados separados e os estilos pelos da foto e copia o comprimento para os seguidores.
  \      A temperatura das sombras também vem da foto (foto antiga, sem ela = 0, as cores de sempre).
  \   4. Aplica o corpo-base (fotos antigas, sem 'sexo', ficam no masculino), as cores e as opacidades das partes e dos itens
  \      (sem elas = tudo no padrão), a opacidade do personagem inteiro (sem ela = 1, normal) e o tom de pele.
  \      O corpo-base vem ANTES das formas: ele decide quais níveis cada parte tem.
  \   5. Veste os itens da foto (só os que ainda existem em ITENS e servem no gênero; fotos antigas, sem 'itens', ficam sem roupa)
  \      e lembra quais roupas de cima estão por dentro, o que o uniforme tirou, a altura dos itens ajustáveis (sem ela = 0) e as camadas tiradas (a franja).
  \   6. As partes SEM (opção 'Sem'). Foto antiga, sem essa lista, começa como um personagem novo: sem rosto.
*/
  const foto = traduzirFotoAntiga(JSON.parse(texto));
  sexoAtual = SEXOS.some(sexo => sexo.id === foto.sexo) ? foto.sexo : SEXOS[0].id;
  const formasFoto = foto.formas || foto.niveis || {};
  const comprimentosFoto = foto.comprimentos || foto.alturaInd || {};
  Object.keys(formasFoto).forEach(nome => { if (nome in formas) formas[nome] = limitarNivel(Number(formasFoto[nome]) || 0, nome); });
  Object.keys(comprimentos).forEach(nome => delete comprimentos[nome]);
  Object.keys(comprimentosFoto).forEach(nome => { if (PARTES[nome]) comprimentos[nome] = Number(comprimentosFoto[nome]) || 0; });
  sincronizarSeguidores();
  Object.keys(ladosSeparados).forEach(id => delete ladosSeparados[id]);
  Object.assign(ladosSeparados, foto.ladosSeparados || foto.separado || {});
  Object.keys(estilosEscolhidos).forEach(nome => delete estilosEscolhidos[nome]);
  Object.keys(foto.estilos || {}).forEach(nome => { if (idsDosEstilos(nome).includes(foto.estilos[nome]) && foto.estilos[nome] !== 'natural') estilosEscolhidos[nome] = foto.estilos[nome]; });
  forcaDaTemperatura = FORCAS_DA_TEMPERATURA.includes(foto.temperatura) ? foto.temperatura : 0;   // foto antiga: 0, para não mudar de cor
  Object.keys(coresDasPartes).forEach(nome => delete coresDasPartes[nome]);
  Object.keys(foto.cores || {}).forEach(dono => {
    const areas = areasDoDono(dono);
    Object.keys(areas || {}).forEach(letra => { if (ehCorLivre((foto.cores[dono] || {})[letra])) (coresDasPartes[dono] = coresDasPartes[dono] || {})[letra] = foto.cores[dono][letra]; });
  });
  Object.keys(opacidadesEscolhidas).forEach(dono => { delete opacidadesEscolhidas[dono]; });
  Object.keys(foto.opacidades || {}).forEach(dono => {
    const areas = areasDoDono(dono);
    Object.keys(areas || {}).forEach(letra => {
      const valor = (foto.opacidades[dono] || {})[letra];
      if (typeof valor === 'number' && valor >= 0 && valor <= 1) (opacidadesEscolhidas[dono] = opacidadesEscolhidas[dono] || {})[letra] = valor;
    });
  });
  opacidadeDoPersonagem = (typeof foto.opacidade === 'number' && foto.opacidade >= 0.1 && foto.opacidade <= 1) ? foto.opacidade : 1;
  aplicarTom(foto.tom || 'cinza');
  itensVestidos.clear();
  (foto.itens || []).forEach(idItem => { if (ITENS[idItem] && generoPermite(idItem)) itensVestidos.add(idItem); });
  itensPorDentro.clear();
  (foto.porDentro || []).forEach(idItem => { if (ITENS[idItem]) itensPorDentro.add(idItem); });
  Object.keys(guardadosPelaFarda).forEach(tipo => { delete guardadosPelaFarda[tipo]; });
  Object.keys(foto.guardadosPelaFarda || {}).forEach(tipo => { if (ITENS[foto.guardadosPelaFarda[tipo].era]) guardadosPelaFarda[tipo] = foto.guardadosPelaFarda[tipo]; });
  Object.keys(alturasDosItens).forEach(idItem => { delete alturasDosItens[idItem]; });
  Object.keys(golasDosItens).forEach(idItem => { delete golasDosItens[idItem]; });
  Object.keys(foto.alturasDosItens || {}).forEach(idItem => {
    const altura = ITENS[idItem] ? limitarAlturaDoItem(idItem, Number(foto.alturasDosItens[idItem])) : 0;
    if (altura) alturasDosItens[idItem] = altura;
  });
  Object.keys(foto.golasDosItens || {}).forEach(idItem => {
    if (ITENS[idItem] && temGola(idItem) && GOLAS[foto.golasDosItens[idItem]]) golasDosItens[idItem] = foto.golasDosItens[idItem];
  });
  camadasTiradas.clear();
  (foto.camadasTiradas || []).forEach(camada => camadasTiradas.add(camada));
  partesOcultas.clear();
  (foto.sem || partesOpcionais()).forEach(nome => { if (PARTES[nome]) partesOcultas.add(nome); });
}

function registrarHistorico() {
/* \ SERVE PARA: Guardar a foto de agora no passado (no máximo 80) e esquecer o futuro (uma mudança nova apaga o "refazer"). */
  historico.passado.push(estadoEmTexto());
  if (historico.passado.length > 80) historico.passado.shift();
  historico.futuro = [];
}

function andarHistorico(origem, destino) {
/*
  \ SERVE PARA: Desfazer ou refazer (é a mesma conta, só trocando as pilhas de lugar).
  \ ETAPAS:
  \   1. Se a pilha de origem está vazia, o personagem avisa.
  \   2. Guarda a foto de agora na pilha de destino e volta para a última foto da origem.
  \   3. Atualiza o painel, o desenho e o editor; pulinho e bip.
*/
  if (!origem.length) { falar(sortearFala(FALAS.vazio), true); return; }
  destino.push(estadoEmTexto());
  carregarEstadoDeTexto(origem.pop());
  atualizarTela();
  desenharTudo();
  sincronizarEditor();
  pular();
  tocarBip(1, 'triangle');
}
function desfazerPersonagem() { andarHistorico(historico.passado, historico.futuro); }
function refazerPersonagem() { andarHistorico(historico.futuro, historico.passado); }


// ---------- Memória do navegador (localStorage) ----------

function salvarLocal() {
/*
  \ SERVE PARA: Lembrar o personagem, o fundo, o reflexo, o horário do dia e o som neste navegador.
  \ O 'try' existe porque alguns navegadores bloqueiam a memória (aba anônima, por exemplo): aí só não salva.
*/
  try {
    localStorage.setItem('dw-personagem', estadoEmTexto());
    localStorage.setItem('dw-fundo', fundoAtual);
    localStorage.setItem('dw-reflexo', reflexoLigado ? '1' : '0');
    localStorage.setItem('dw-horario', horarioAtual);
    localStorage.setItem('dw-som', somLigado ? '1' : '0');
  } catch (erro) { /* sem memória: tudo bem */ }
}

function carregarLocal() {
/*
  \ SERVE PARA: Recuperar o último personagem deste navegador ao abrir a página.
  \ Os nomes antigos de fundo ('grama' e 'xadrez') são traduzidos para os atuais ('verde' e 'transparente').
*/
  try {
    const texto = localStorage.getItem('dw-personagem');
    if (texto) carregarEstadoDeTexto(texto);
    const nomesAntigos = { grama: 'verde', xadrez: 'transparente' };
    const fundo = localStorage.getItem('dw-fundo');
    const fundoTraduzido = nomesAntigos[fundo] || fundo;
    if (FUNDOS.includes(fundoTraduzido)) fundoAtual = fundoTraduzido;
    reflexoLigado = localStorage.getItem('dw-reflexo') === '1';
    const horario = localStorage.getItem('dw-horario');
    if (HORARIOS.some(h => h.id === horario)) horarioAtual = horario;
    somLigado = localStorage.getItem('dw-som') !== '0';
  } catch (erro) { /* começa do zero */ }
}
