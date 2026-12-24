// =============================================================================
// DRAW'ANOTHER WORLD — CATÁLOGO DE ITENS (itens.js): cabelos, roupas e acessórios
// =============================================================================
/*
  \ Este arquivo só guarda DADOS: a lista ITENS. Quem desenha, veste e mostra no painel é o código (motor.js e interface.js).
  \ Ele é carregado ANTES dos arquivos do código (veja o index.html), então o motor.js já encontra a lista pronta.
  \ Fica num arquivo separado de propósito: o catálogo vai crescer muito, e assim quem mexe nas roupas não esbarra
  \ em quem mexe nas partes do corpo (motor.js).

  \ A IDEIA (decisão 39 do painel do projeto): a roupa funciona como uma SKIN de jogo.
  \   Ela parte do desenho do corpo que está na tela e acrescenta coisas por cima.
  \   - 'cobre' : a peça pinta a silhueta da parte do corpo na cor de uma área (ex.: 'A'). O tom de cada pixel do corpo
  \               continua o mesmo (a sombra do corpo vira a sombra da roupa): o 'Z4' da perna vira 'A4' da calça.
  \               Como o desenho vem do corpo, a peça já serve nos 5 níveis, em qualquer comprimento e nos dois gêneros.
  \   - 'niveis': (opcional) os DETALHES da peça, desenhados por cima da silhueta: bainha, costura, bolso, cadarço...
  \               Usam o mesmo plano 64x64 e o mesmo formato das PARTES (x, y, linhas). Cada nível tem o seu desenho;
  \               nível sem desenho fica sem detalhes. Peças com formato próprio (saia, casaco largo, chapéu) não usam
  \               'cobre': desenham a peça inteira aqui, pixel a pixel.

  \ FORMATO DE UM ITEM:

        idDoItem: {
          nome: 'Calça jeans',                  o nome do modelo, que aparece debaixo da miniatura dele no painel.
          guia: 'roupas',                       a guia do painel: 'cabelo', 'barba', 'roupas' ou 'acessorios'.
          tipo: 'calca',                        o TIPO de roupa (um id de TIPOS_DE_ITEM): o painel mostra um cartão por tipo
                                                  ("Calça") e, dentro dele, todos os modelos daquele tipo. Vestir um modelo tira
                                                  o outro modelo do mesmo tipo que estiver vestido.
          etiquetas: ['calça', 'jeans', 'edu'], palavras para a busca. Aparecem como balõezinhos no cartão: é assim que
                                                  um modelo fica identificado (ex.: 'edu' = a roupa do Edu das tirinhas).
          camada: 'principal',                  (opcional) de dentro para fora: 'interna' (por baixo), 'principal' ou 'externa' (por cima).
                                                  Sem 'camada' = 'principal'. Veja CAMADAS no motor.js.
          genero: 'feminino',                   (opcional) 'unissex', 'masculino' ou 'feminino'. Sem 'genero' = unissex.
                                                  O painel só mostra o que serve no gênero escolhido (nada de saia no masculino).
          cores: { A: { rotulo: 'Calça',        as ÁREAS DE COR do item, iguais às das PARTES: um pixel 'A4' usa o tom 4
                        padrao: '#405684',        da cor escolhida para a área A. 'padrao' é a cor que fica no código;
                        opcoes: ['#...'] } },     'opcoes' são as amostras do painel; 'alfa' (opcional) é a transparência.
                                                  Todas as peças do item usam as mesmas cores (a calça inteira muda junto).
          pecas: {                              uma entrada para cada parte do corpo que o item veste (a chave é o nome da parte).
            quadril: {
              cobre: 'A',                       (opcional) pinta a silhueta da parte com a área A.
              faixa: { de: 'baixo', linhas: 2 },  (opcional) cobre só as 2 linhas de baixo da parte (ou de: 'cima').
                                                  Sem 'faixa' = a parte toda. Ex.: a calça que sobe um pouco no abdômen.
                                                  Para mudar só num corpo-base: sexos: { feminino: { faixa: { ... } } }.
              gola: 'redonda',                  (opcional, só na peça do peito) a gola com que a roupa começa: 'fechada', 'redonda',
                                                  'v', 'quadrada', 'canoa', 'colarinho' ou 'alta'. O usuário troca na fileira 'Gola' do cartão.
                                                  Sem 'gola' = fechada. Os desenhos ficam em GOLAS, aqui em cima.
              cos: true,                        (opcional) esta peça é o CÓS: a faixa da cintura da calça, da saia ou da bermuda
                                                  (as últimas linhas do abdômen). O cós não tira a camisa: os dois dividem a cintura.
                                                  Camisa por fora = a barra dela fica por cima do cós; com a chave "Por dentro da calça"
                                                  do cartão da camisa, o cós fica por cima e a barra some dentro da calça.
              z: 5.5,                           (opcional) ordem de empilhamento. Sem 'z', a peça fica logo acima da parte que veste.
              niveis: { '0': { x, y, linhas } },  (opcional) os detalhes por nível (formato das PARTES).
              sexos: { feminino: { niveis: { ... } } }   (opcional) detalhes próprios do corpo feminino.
            }
          }
        }

  \ PEÇA PRESA POR ÂNCORA (cabelos e chapéus; depois logos de camisa):
  \   - Com 'prende', a peça se prende a um ponto (âncora) da parte, em vez de copiar a parte inteira. O nome dela é livre
  \     ('fundo', 'copa', 'aba'...), então o item pode ter quantas camadas quiser na mesma parte; o 'z' de cada uma diz a ordem.
  \         prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },   em = a parte; ponto = a âncora dela; meu = a âncora da peça
  \         pontos: { 1: 'cabeca' },                                 o nome das âncoras da peça (a posição fica no nível, em 'ancoras')
  \   - Um desenho só (o nível '0') serve em todos os níveis e comprimentos da parte: a peça anda, mas não estica.
  \   - No item, alturaAjustavel: { min: -2, max: 2 } mostra a fileira 'Altura' no cartão, para o usuário subir ou descer o item.
  \   - Na peça, opcional: 'Franja' mostra a fileira 'Franja' (Com ou Sem) no cartão: o usuário escolhe se aquela camada aparece.
  \     A camada de baixo precisa ficar bonita sozinha (no cabelo, o 'meio' já tem a linha do cabelo pronta).
  \   - 'z' de referência: 0.3 atrás de tudo, 12 a cabeça, 13 o rosto, 13.2 o cabelo, 13.3 a franja, 13.5 o chapéu, 14 os óculos.

  \ CABELO E CHAPÉU:
  \   - O cabelo é um item da guia 'cabelo', na camada 'interna', então o chapéu (camada 'principal') não tira o cabelo.
  \   - No chapéu, cobreCabelo: 18 esconde o cabelo da linha 18 do desenho para cima: o topete não atravessa a copa, e o que
  \     passa por baixo da aba (franja, lados e nuca) continua aparecendo. Se o chapéu sobe ou desce, a linha vai junto.

  \ LISTRAS: no item, listras: { de: 34, ate: 43, cada: 3 } = as linhas do desenho com listras e de quantas em quantas linhas
  \   elas se repetem. Assim, quando a altura estica ou encolhe o corpo, as listras continuam com a mesma grossura.
  \ DETALHES (bolso, estampa, logo): faça uma peça à parte com detalhe: true e 'prende' (ex.: camisetaDW, jaquetaJeans, moletom).
  \   Ela anda com a âncora, mas nunca estica nem perde linhas, e só aparece em cima do tecido: a roupa corta o que passar dela.
  \   Bolso do peito: ponto 'ombroDir' ou 'ombroEsq' (acompanha a largura). Bolso da barriga: no abdômen, ponto 'quadril' (a barra).
  \   No 'prende', linha: 35 segura a altura do detalhe naquela linha do tecido, em vez da linha da âncora. Assim o bolso do peito
  \   não sobe para a gola quando o peito estica (a linha que estica é a 34, logo acima).
  \ PEÇA QUE ESTICA SÓ NO MEIO: na peça com 'prende', esticaCom: ['peito', 'abdomen'] + elasticas: { mais: [38], menos: [38] }.
  \   Ela ganha ou perde tantas linhas quanto essas partes do corpo, mas só nas linhas que você marcar em 'elasticas'.
  \   Ex.: gravata (o nó e a ponta ficam inteiros) e os botões da camisaSocial (a distância muda, o botão não).
  \ CAMUFLADO: no item, camuflagem: 'farda' (ou 'camiseta') troca a cor A do tecido pelas manchas de CAMUFLAGENS (áreas A, B e C).
  \   As manchas nunca esticam: quando a altura muda, o desenho delas só continua para baixo.
  \ REGULAMENTO: no item, regulamento: 'exercito' limita o cabelo e a barba enquanto ele está vestido (veja REGULAMENTOS).
  \ COR FIXA: numa área de cor, fixa: true deixa a cor fora do painel (ex.: as cores da Bandeira Nacional na gandola).
  \ CANO DA BOTA: na peça, cano: true é a parte da bota que sobe na perna. Ela fica por cima da calça e não tira a calça.
  \ CINTO: na peça, cinto: true pinta só a curva da cintura: a borda de cima da calça, embaixo da barriga (curvaDoCinto, em motor.js).
  \ MÁSCARA: no item, esconde: ['orelhas'] tira essas partes do corpo enquanto ele está vestido (ex.: o hijab esconde as orelhas).

  \ REGRAS QUE O SCRIPT SEGUE SOZINHO:
  \   - A peça anda junto com a parte que veste: mesmo nível, mesmas linhas elásticas, mesmo encaixe por âncoras.
  \   - Vestir um item só tira os itens da MESMA camada que cobrem o mesmo lugar (mesma parte e mesmas linhas):
  \     uma calça tira a outra; um top no peito e uma calça que sobe 2 linhas no abdômen ficam juntos;
  \     a camiseta 'interna' fica por baixo do macacão 'principal'.
  \   - Na mesma parte do corpo, a camada de fora é pintada por cima da de dentro.
  \   - Trocar o gênero tira as roupas que não servem no gênero novo (dá para desfazer).

  \ OS DESENHOS DESTE CATÁLOGO SÃO RASCUNHO (06/12): a maioria só usa a silhueta ('cobre'); a saia, a capa, o chapéu
  \ e os óculos têm formato próprio. Os detalhes (botões, bolsos, costuras, cadarços) ficam para o dono lapidar no editor.
  \   - O modo Desenvolvedor abre cada peça no editor (aparece na lista como "Nome do item · Parte") e o bloco 'Código'
  \     mostra o item inteiro pronto para colar aqui.
*/

const CARTOES_DE_ITENS = [
/*
  \ SERVE PARA: Os CARTÕES das guias Cabelo, Barba, Roupas e Acessórios, na ordem em que aparecem no painel. Cada cartão junta os tipos
  \ que vestem o mesmo lugar do corpo (ex.: "Calças e shorts" tem calça, bermuda, short e saia), com uma busca só dele.
  \   id       : o nome usado em 'cartoes' nos tipos (TIPOS_DE_ITEM).    nome : o título do cartão.
  \   guia     : 'cabelo', 'barba', 'roupas' ou 'acessorios'.
  \   exemplos : as palavras de exemplo que aparecem dentro da caixa de busca.
  \   lugares  : (opcional) o nome de cada camada nas abas do cartão (ex.: 'Por baixo', 'Camisa', 'Por cima'). Sem ele, vale o nome em CAMADAS.
  \ Cartão sem nenhum modelo para o gênero de agora não aparece. Para criar um cartão novo, acrescente uma linha aqui.
*/
  { id: 'cabelo',   nome: 'Cabelo',           guia: 'cabelo',     exemplos: 'curto, liso, franja' },
  { id: 'cima',     nome: 'Camisas e casacos', guia: 'roupas',     exemplos: 'camiseta, casaco, social', lugares: { interna: 'Por baixo', principal: 'Camisa', externa: 'Por cima' } },
  { id: 'baixo',    nome: 'Calças e shorts',  guia: 'roupas',     exemplos: 'calça, macacão, verão' },
  { id: 'calcados', nome: 'Calçados e meias', guia: 'roupas',     exemplos: 'tênis, sapato, social', lugares: { interna: 'Meia', principal: 'Calçado' } },
  { id: 'oculos',   nome: 'Óculos',           guia: 'acessorios', exemplos: 'óculos, sol' },
  { id: 'chapeus',  nome: 'Chapéus',          guia: 'acessorios', exemplos: 'boné, gorro, turbante' },
  { id: 'orelhas',  nome: 'Orelhas',          guia: 'acessorios', exemplos: 'brinco, lápis, fone', lugares: { interna: 'Brinco', principal: 'Na orelha', externa: 'Fone' } },
  { id: 'corpo',    nome: 'Pescoço, pulso e costas', guia: 'acessorios', exemplos: 'gravata, relógio, mochila', lugares: { interna: 'Pescoço', principal: 'Pulso', externa: 'Costas' } },
  { id: 'cintura',  nome: 'Cintos',           guia: 'acessorios', exemplos: 'couro, fivela, militar' },
  { id: 'barba',    nome: 'Barba',            guia: 'barba',      exemplos: 'curta, bigode, longa' },
  { id: 'pele',     nome: 'Detalhes do rosto', guia: 'barba',     exemplos: 'sardas, vitiligo, aparelho', lugares: { interna: 'Sardas', principal: 'Manchas', externa: 'Dentes' } }
];

const TIPOS_DE_ITEM = [
/*
  \ SERVE PARA: Os TIPOS de roupa e acessório. Cada item de ITENS diz o seu em 'tipo'. O tipo decide em que cartões o item aparece;
  \ dentro do cartão, os modelos seguem a ordem desta lista. A busca do cartão também conhece o nome do tipo.
  \   id   : o nome usado em 'tipo' nos itens.    nome : o nome do tipo.
  \   cartoes : os cartões onde ele aparece (CARTOES_DE_ITENS), todos da mesma guia. A roupa de corpo inteiro (macacão) aparece
  \             em dois: vestir ou tirar num cartão vale para o outro.
  \   corUnica : (opcional) true = a cor escolhida vale para todos os modelos do tipo. No cabelo, trocar de corte mantém a cor.
  \              A cor é escolhida num cartão próprio da guia Cor ("Cor do cabelo"), não no cartão do item.
  \              Os modelos do tipo devem ter as mesmas letras de cor com o mesmo 'padrao'.
  \   artigo : (opcional) 'a' quando o nome é feminino ("Cor da barba"). Sem ele, vale 'o' ("Cor do cabelo").
  \ Para criar um tipo novo, acrescente uma linha aqui (e use o id dele nos itens).
*/
  { id: 'cabelo',   nome: 'Cabelo',   cartoes: ['cabelo'], corUnica: true },
  { id: 'barba',    nome: 'Barba',    cartoes: ['barba'], corUnica: true, artigo: 'a' },
  { id: 'sardas',   nome: 'Sardas',   cartoes: ['pele'] },
  { id: 'vitiligo', nome: 'Vitiligo', cartoes: ['pele'] },
  { id: 'dentes',   nome: 'Dentes',   cartoes: ['pele'] },
  { id: 'camiseta', nome: 'Camiseta', cartoes: ['cima'] },
  { id: 'camisa',   nome: 'Camisa',   cartoes: ['cima'] },
  { id: 'blusa',    nome: 'Blusa',    cartoes: ['cima'] },
  { id: 'top',      nome: 'Top',      cartoes: ['cima'] },
  { id: 'calca',    nome: 'Calça',    cartoes: ['baixo'] },
  { id: 'bermuda',  nome: 'Bermuda',  cartoes: ['baixo'] },
  { id: 'short',    nome: 'Short',    cartoes: ['baixo'] },
  { id: 'saia',     nome: 'Saia',     cartoes: ['baixo'] },
  { id: 'macacao',  nome: 'Macacão',  cartoes: ['cima', 'baixo'] },
  { id: 'vestido',  nome: 'Vestido',  cartoes: ['cima', 'baixo'] },
  { id: 'casaco',   nome: 'Casaco',   cartoes: ['cima'] },
  { id: 'colete',   nome: 'Colete',   cartoes: ['cima'] },
  { id: 'capa',     nome: 'Capa',     cartoes: ['cima'] },
  { id: 'tenis',    nome: 'Tênis',    cartoes: ['calcados'] },
  { id: 'sapato',   nome: 'Sapato',   cartoes: ['calcados'] },
  { id: 'bota',     nome: 'Bota',     cartoes: ['calcados'] },
  { id: 'meia',     nome: 'Meia',     cartoes: ['calcados'] },
  { id: 'oculos',   nome: 'Óculos',   cartoes: ['oculos'] },
  { id: 'chapeu',   nome: 'Chapéu',   cartoes: ['chapeus'] },
  { id: 'brinco',   nome: 'Brinco',   cartoes: ['orelhas'] },
  { id: 'orelha',   nome: 'Orelha',   cartoes: ['orelhas'] },
  { id: 'fone',     nome: 'Fone',     cartoes: ['orelhas'] },
  { id: 'gravata',  nome: 'Gravata',  cartoes: ['corpo'] },
  { id: 'relogio',  nome: 'Relógio',  cartoes: ['corpo'] },
  { id: 'mochila',  nome: 'Mochila',  cartoes: ['corpo'] },
  { id: 'cinto',    nome: 'Cinto',    cartoes: ['cintura'] }
];

const CAMUFLAGENS = {
/*
  \ SERVE PARA: As manchas dos tecidos camuflados. O item escolhe uma delas pelo nome, no campo 'camuflagem'.
  \   farda    : manchas grandes, da gandola, da calça e do gorro.
  \   camiseta : pintas pequenas, da camiseta que vai por baixo da gandola.
  \ Cada letra é a área de cor daquele pixel: A = o fundo, B e C = as manchas. As cores são as do item.
  \ O bloco se repete para os lados e para baixo. Só a COR vem daqui: a sombra continua sendo a do corpo.
  \ Para mudar as manchas, troque as letras. Num mesmo bloco, todas as linhas precisam ter o mesmo tamanho.
*/
  farda: [
    'AAABBBAAACCAA',
    'AABBBBAACCAAB',
    'CAABBAAACAAAB',
    'CCAAAAABAAABB',
    'ACAAABBBAAAAB',
    'AAAABBBAACAAA',
    'BAAAABAACCAAA',
    'BBAACAAACAABB',
    'BAACCAAAAABBB',
    'AAACAABBAAABA',
    'AAAAABBBAAAAC'
  ],
  camiseta: [
    'ABAAAAACCAAAA',
    'ABBAAAAACAAAB',
    'AAAACAAAAABBA',
    'CAAACCABAAAAA',
    'AAAAAAABBAAAC',
    'AABBAAAAAACAA',
    'AAABACAAAACCA',
    'BAAAACAABAAAA',
    'BAACAAAABBAAB'
  ]
};

const REGULAMENTOS = {
/*
  \ SERVE PARA: O que combina com um uniforme. O item que segue um deles tem o campo regulamento: 'exercito'.
  \ Ao vestir esse item, o cabelo e a barba que não estão nas listas saem, e entra o cabelo do campo 'troca'. Ao tirar o último
  \ item do uniforme, tudo volta como era (veja seguirRegulamento, em motor.js). No painel, os proibidos ficam apagados.
  \   permitidos : por tipo de item, os ids que podem ser usados. Ficar SEM cabelo ou SEM barba sempre pode.
  \   troca      : para cada gênero, o cabelo que entra no lugar do proibido.
  \   aviso      : o texto que aparece no cartão, embaixo dos modelos.
  \ De onde vem: Regulamento de Uniformes do Exército (5ª edição, 2025), artigos 68 e 69, sobre a apresentação pessoal.
*/
  exercito: {
    permitidos: {
      cabelo: ['cabeloMilitar', 'cabeloRaspado', 'cabeloCalvicie', 'cabeloCoqueBaixo', 'cabeloRaboBaixo', 'cabeloCoque', 'cabeloPixie'],
      barba: ['bigode']
    },
    troca: { masculino: 'cabeloMilitar', feminino: 'cabeloCoqueBaixo' },
    aviso: 'A farda só aceita os modelos do regulamento do Exército. Para liberar os outros, tire a gandola e o gorro ou a boina.'
  }
};

const GOLAS = {
/*
  \ SERVE PARA: (0-07-000) Os tipos de GOLA que o usuário escolhe nas roupas de cima (fileira 'Gola' do cartão). A ordem daqui é a
  \ ordem das miniaturas. Uma gola serve em TODAS as roupas que cobrem o peito: mudar o desenho aqui muda em todas.
  \ Cada gola junta duas coisas, as duas presas na âncora 'cabeca' do peito (a mesma que segura a cabeça):
  \   abertura : o RECORTE, o pedaço da roupa que fica aberto e mostra o que está embaixo (a pele ou a outra roupa).
  \              Uma linha para cada linha do desenho, [de, ate] = as colunas abertas, contadas a partir da âncora (0 = a coluna
  \              dela; negativo = à esquerda). A primeira é a linha da âncora (o queixo) e as outras descem. [] = sem recorte.
  \   niveis   : (opcional) a CAMADA, o desenho que fica por cima da roupa (a borda, o colarinho...). Um desenho só, o nível '0',
  \              serve em todos os corpos. O que passa para fora do peito é cortado. Dá para editar no modo Desenvolvedor.
  \              A letra D é a cor da gola: ela acompanha a cor A da roupa até o usuário escolher outra.
  \   z        : (opcional) a ordem de empilhamento. Sem 'z', a gola fica logo acima da roupa. A gola alta passa na frente do queixo.
  \   porFora  : (opcional) true = a gola aparece também por cima da roupa de fora, quando a gola de fora é aberta. Ex.: o
  \              colarinho da camisa sai por cima do casaco com decote V (veja golaSaiPorCima, em motor.js).
  \   cresceCom : (opcional) a parte do corpo que dita o tamanho da gola. A gola alta tem 'bochecha': um desenho para cada nível
  \              (-2 a +2), porque ela abraça o queixo. Uma gola assim não é cortada na borda do peito.
  \   vaoDaGravata : (opcional) os pixels da gola que somem para o nó da gravata aparecer: { linha: [de, ate] }, contados a partir
  \              da âncora, como na 'abertura'. As pontas do colarinho continuam por cima da gravata.
  \   nome     : o nome que aparece no painel.
  \ O personagem está um pouco virado para a direita da tela: o meio do peito fica perto da coluna 32. Por isso o lado
  \ esquerdo da gola é mais largo e claro, e o direito é mais estreito, inclinado e escuro (veja 'v' e 'colarinho').
  \ A gola com que cada roupa começa fica em 'gola', na peça do peito do item. Para criar uma gola, acrescente um bloco aqui.
*/
  fechada: {
    nome: 'Fechada',
    abertura: []
  },
  redonda: {
    nome: 'Redonda',
    abertura: [[-5, 2], [-5, 1], [-4, 0]],
    niveis: {
      '0': {
        x: 26, y: 31,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4Z0Z0Z0Z0Z0Z0Z0D3',   // linha 31
          'Z0D4Z0Z0Z0Z0Z0D3Z0',   // linha 32
          'Z0Z0D4D4D4D3D3Z0Z0'    // linha 33
        ]
      }
    }
  },
  v: {
    nome: 'Decote V',
    abertura: [[-6, 3], [-6, 2], [-4, 2], [-3, 1], [-1, 1], [0, 0]],
    niveis: {
      '0': {
        x: 25, y: 31,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4Z0Z0Z0Z0Z0Z0Z0Z0Z0D3',   // linha 31
          'Z0D4D4Z0Z0Z0Z0Z0Z0Z0D3',   // linha 32
          'Z0Z0Z0D4Z0Z0Z0Z0Z0D3Z0',   // linha 33
          'Z0Z0Z0Z0D4D4Z0Z0Z0D3Z0',   // linha 34
          'Z0Z0Z0Z0Z0Z0D4Z0D3Z0Z0',   // linha 35
          'Z0Z0Z0Z0Z0Z0Z0D3Z0Z0Z0'    // linha 36
        ]
      }
    }
  },
  quadrada: {
    nome: 'Quadrada',
    abertura: [[-6, 2], [-6, 2], [-6, 2], [-6, 2]],
    niveis: {
      '0': {
        x: 25, y: 31,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4Z0Z0Z0Z0Z0Z0Z0Z0Z0D3',   // linha 31
          'D4Z0Z0Z0Z0Z0Z0Z0Z0Z0D3',   // linha 32
          'D4Z0Z0Z0Z0Z0Z0Z0Z0Z0D3',   // linha 33
          'D4D4D4D4D4D4D3D3D3D3D3'    // linha 34
        ]
      }
    }
  },
  canoa: {
    nome: 'Canoa',
    abertura: [[-7, 4], [-7, 3]],
    niveis: {
      '0': {
        x: 24, y: 31,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0D3',   // linha 31
          'Z0D4D4D4D4D4D4D3D3D3D3D3Z0'    // linha 32
        ]
      }
    }
  },
  colarinho: {
    nome: 'Colarinho',
    abertura: [[-5, 2], [-4, 1], [-2, 0], [-1, 0]],
    porFora: true,
    vaoDaGravata: { 4: [-1, 0] },
    niveis: {
      '0': {
        x: 25, y: 30,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D5D6Z0Z0Z0Z0Z0Z0Z0Z0D5D4',   // linha 30
          'D5D6D6Z0Z0Z0Z0Z0Z0D5D5D3',   // linha 31
          'D3D6D6D6D5Z0Z0Z0D5D5D4D2',   // linha 32
          'Z0D3D6D6D6D5Z0Z0D5D5D4D2',   // linha 33
          'Z0Z0D3D6D5D5D3D3D3D5D2Z0',   // linha 34
          'Z0Z0Z0D3D3D3Z0Z0Z0D2Z0Z0'    // linha 35
        ]
      }
    }
  },
  alta: {
    nome: 'Alta',
    abertura: [],
    porFora: true,
    cresceCom: 'bochecha',
    z: 12.1,
    niveis: {
      '-2': {
        x: 26, y: 29,
        ancoras: { 1: [32, 30] },
        linhas: [
          'Z0D5D5Z0Z0Z0Z0Z0',   // linha 29
          'D4D5D6D5D5D5D4D3',   // linha 30
          'D4D5D6D6D5D5D4D3',   // linha 31
          'D3D3D5D5D5D5D3D3',   // linha 32
          'Z0Z0D3D3D3D3Z0Z0'    // linha 33
        ]
      },
      '-1': {
        x: 25, y: 29,
        ancoras: { 1: [32, 30] },
        linhas: [
          'Z0D5D5Z0Z0Z0Z0Z0Z0Z0',   // linha 29
          'D4D5D6D5D5Z0Z0D4D4D3',   // linha 30
          'D4D5D6D6D5D5D5D4D4D3',   // linha 31
          'D3D3D5D5D5D5D5D4D3D3',   // linha 32
          'Z0Z0D3D3D3D3D3D3Z0Z0'    // linha 33
        ]
      },
      '0': {
        x: 25, y: 29,
        ancoras: { 1: [32, 30] },
        linhas: [
          'Z0D5D5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
          'D4D5D6D5D5Z0Z0Z0D4D4D3',   // linha 30
          'D4D5D6D6D5D5D5D4D4D4D3',   // linha 31
          'D3D3D5D5D5D5D5D4D4D3D3',   // linha 32
          'Z0Z0D3D3D3D3D3D3D3Z0Z0'    // linha 33
        ]
      },
      '1': {
        x: 23, y: 29,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4D5D5Z0Z0Z0Z0Z0Z0Z0Z0Z0D4D3',   // linha 29
          'D4D5D6D5D5D5Z0Z0Z0Z0D4D4D4D3',   // linha 30
          'D4D5D6D6D5D5D5D5D5D4D4D4D4D3',   // linha 31
          'D4D5D6D5D5D5D5D5D5D4D4D4D4D3',   // linha 32
          'Z0D3D5D5D5D5D5D5D5D4D4D4D3Z0',   // linha 33
          'Z0Z0D3D3D3D3D3D3D3D3D3D3Z0Z0'    // linha 34
        ]
      },
      '2': {
        x: 22, y: 29,
        ancoras: { 1: [32, 30] },
        linhas: [
          'D4D5D5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0D4D3',   // linha 29
          'D4D5D6D5D5D5Z0Z0Z0Z0Z0Z0D4D4D4D3',   // linha 30
          'D4D5D6D6D5D5D5D5D5D5D4D4D4D4D4D3',   // linha 31
          'D4D5D6D5D5D5D5D5D5D5D4D4D4D4D4D3',   // linha 32
          'Z0D3D5D5D5D5D5D5D5D5D4D4D4D4D3Z0',   // linha 33
          'Z0Z0D3D3D3D3D3D3D3D3D3D3D3D3Z0Z0'    // linha 34
        ]
      }
    },
    sexos: {
      feminino: {
        niveis: {
          '-2': {
            x: 27, y: 29,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0D5D5Z0Z0Z0Z0',   // linha 29
              'D4D5D6D5D5D4D3',   // linha 30
              'D4D5D6D6D5D4D3',   // linha 31
              'D3D3D5D5D5D3D3',   // linha 32
              'Z0Z0D3D3D3Z0Z0'    // linha 33
            ]
          },
          '-1': {
            x: 26, y: 29,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0D5D5Z0Z0Z0Z0Z0Z0',   // linha 29
              'D4D5D6D5D5Z0D4D4D3',   // linha 30
              'D4D5D6D6D5D5D4D4D3',   // linha 31
              'D3D3D5D5D5D5D4D3D3',   // linha 32
              'Z0Z0D3D3D3D3D3Z0Z0'    // linha 33
            ]
          },
          '0': {
            x: 25, y: 29,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0D5D5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'D4D5D6D5D5Z0Z0Z0D4D4D3',   // linha 30
              'D4D5D6D6D5D5D5D4D4D4D3',   // linha 31
              'D3D3D5D5D5D5D5D4D4D3D3',   // linha 32
              'Z0Z0D3D3D3D3D3D3D3Z0Z0'    // linha 33
            ]
          },
          '1': {
            x: 24, y: 29,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0D5D5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'D4D5D6D5D5Z0Z0Z0Z0Z0D4D4D3',   // linha 30
              'D4D5D6D6D5D5D5D5D4D4D4D4D3',   // linha 31
              'D3D3D5D5D5D5D5D5D4D4D4D3D3',   // linha 32
              'Z0Z0D3D3D3D3D3D3D3D3D3Z0Z0'    // linha 33
            ]
          },
          '2': {
            x: 22, y: 29,
            ancoras: { 1: [32, 30] },
            linhas: [
              'D4D5D5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0D4D3',   // linha 29
              'D4D5D6D5D5D5Z0Z0Z0Z0Z0Z0D4D4D4D3',   // linha 30
              'D4D5D6D6D5D5D5D5D5D5D4D4D4D4D4D3',   // linha 31
              'D4D5D6D5D5D5D5D5D5D5D4D4D4D4D4D3',   // linha 32
              'Z0D3D5D5D5D5D5D5D5D5D4D4D4D4D3Z0',   // linha 33
              'Z0Z0D3D3D3D3D3D3D3D3D3D3D3D3Z0Z0'    // linha 34
            ]
          }
        }
      }
    }
  }
};

const COR_DA_GOLA = 'D';
/* \ SERVE PARA: A letra da área de cor das golas (GOLAS). As roupas de cima não devem usar essa letra para outra coisa. */

const ITENS = {

  // ================================================================ CABELOS
  // Desenhados com o Gemini do dono em 23/12, em cima do manequim. Três camadas: atrás, meio e franja.
  // Primeiro os 5 masculinos, depois os 5 femininos (a partir do cabeloChanel).
  cabeloCurto: {
    nome: 'Curto',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'curto', 'franja', 'liso', 'casual'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 19, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0',   // linha 17
              'Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 18
              'Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 19
              'A3A4A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A3A2',   // linha 20
              'A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 21
              'A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 23
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 24
              'Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 28
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 19, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A4A5A5A5A4A4A4A3Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0Z0A4A4A5A5A5A5A5A5A5A4A3A3Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0A5A5A4A4A4A5A5A5A5A5A4A4A4A3A3A3Z0Z0',   // linha 12
              'Z0Z0A5A6A5A5A4A5A5A5A5A5A5A5A4A3A3A4A3Z0Z0',   // linha 13
              'Z0A5A6A6A5A5A4A4A5A6A6A4A4A5A4A4A3A4A3A2Z0',   // linha 14
              'Z0A5A6A5A6A6A5A4A5A5A6A5A4A4A4A4A4A3A3A2Z0',   // linha 15
              'A4A5A5A4A5A6A5A3A3A3A3A3A3A3A3A3A3A4A3A3A2',   // linha 16
              'A4A5A4A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A2',   // linha 17
              'A4A5A4A4A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A3A2',   // linha 18
              'A4A4A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A2',   // linha 19
              'Z0Z0Z0Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0',   // linha 20
              'Z0Z0Z0Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 23
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0A4A4A5A5A5A4Z0Z0A4A4Z0',   // linha 16
              'A5A4Z0A4A5A5A4A4A3A3A3A4',   // linha 17
              'A4Z0Z0Z0Z0A4A4A4A3Z0A3Z0',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloTopete: {
    nome: 'Topete',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'topete', 'volumoso', 'anos 50', 'rock'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 22
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 21, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A4A4A4A4Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A4A5A4A4A3Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A5A5A4A5A4A3A3Z0',   // linha 8
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A5A4A5A4A3A3Z0',   // linha 9
              'Z0Z0Z0Z0Z0A6A6A6A6A6A5A5A5A4A5A4A3A3A2',   // linha 10
              'Z0Z0A6A6A6A5A5A5A5A4A5A5A5A4A4A4A3A3A2',   // linha 11
              'Z0A6A5A5A5A5A5A5A4A4A5A5A4A4A4A3A2A3A2',   // linha 12
              'Z0A5A5A5A5A4A5A4A4A5A5A4A3A4A4A3A2A2A2',   // linha 13
              'A4A4A5A4A5A4A3A4A4A4A3A3A4A4A3A2A3A2Z0',   // linha 14
              'A3A4A4A4A3A3A3A3A3A3A3A4A4A2A2A2A2A2Z0',   // linha 15
              'A3A3A3A3A3A3Z0Z0Z0Z0A3A3A3Z0Z0A2A2Z0Z0',   // linha 16
              'A4A4A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0',   // linha 17
              'A4A3A3A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'A4A4A4A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 27, y: 15,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A4A5A5A4A4A3Z0',   // linha 15
              'A5A5A5A4A4Z0Z0',   // linha 16
              'Z0A6A5A4A4A4A3',   // linha 17
              'Z0Z0A5A5A4A4A3',   // linha 18
              'Z0Z0Z0Z0A4A4A3'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloBlackPower: {
    nome: 'Black power',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'black power', 'afro', 'cacheado', 'volumoso'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 16, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 19
              'A3A4A4A4A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 20
              'A4A4A4A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 21
              'Z0A3A4A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0A3A3A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 23
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 24
              'Z0Z0A3A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0',   // linha 25
              'Z0Z0Z0A2A2A2A2A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A2A2A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0Z0'    // linha 28
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 16, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A5A5A5A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0Z0A6A6A5A5A5A5A5A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0A6A6A5A5A5A5A5A5A4A5A4A5A4A4A3A3A3Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0A6A6A6A5A5A5A5A5A5A5A5A4A4A4A4A4A3A3A3Z0Z0Z0',   // linha 9
              'Z0Z0A6A6A6A5A6A6A5A5A5A5A4A5A4A4A4A3A3A4A4A3A3A3Z0Z0',   // linha 10
              'Z0Z0A6A6A5A5A5A5A5A5A5A5A5A4A4A4A4A4A4A4A3A4A3A3Z0Z0',   // linha 11
              'Z0A6A6A5A6A5A6A5A5A4A4A5A4A4A4A4A4A3A4A3A4A3A3A3A3Z0',   // linha 12
              'Z0A6A5A5A5A5A5A5A5A4A4A4A4A4A4A4A3A4A3A4A3A4A3A3A3Z0',   // linha 13
              'A6A5A6A5A5A5A5A4A4A4A3A4A4A4A3A3A4A3A3A3A3A3A3A3A3A3',   // linha 14
              'A6A5A5A5A5A4A4A4A4A4A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A3',   // linha 15
              'A5A5A5A5A4A5A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A2A3A2',   // linha 16
              'A5A4A5A4A4A4A3A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3A3A2',   // linha 17
              'A5A4A5A5A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2A2',   // linha 18
              'A4A4A4A4A4A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 15,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0A4Z0A4A4Z0A4Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0A4A4A3A4A3A4A3A3A3Z0',   // linha 16
              'Z0A4A4A3A4A4A4A3A3A3A3A3',   // linha 17
              'A4A3A3A4A3A3A4A3A3A3A3A2',   // linha 18
              'Z0A3Z0A3A3Z0Z0A3A3Z0A2Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloLongo: {
    nome: 'Longo',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'longo', 'comprido', 'liso', 'ombros', 'rock'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 20, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0Z0A4A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0A5A4A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 28
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 29
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 30
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 31
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 32
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 18, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A4A4Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0Z0A5A5A5A5A5A5A5A4A4A5A5A4A4Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0A5A6A6A5A5A5A4A4A5A4A4A5A5A5A4Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0A5A6A6A6A6A5A5A5A5A5A4A4A4A5A5A5A3Z0Z0Z0',   // linha 13
              'Z0Z0Z0A6A6A6A6A5A6A5A5A5A5A5A4A5A5A5A4A4A3Z0Z0',   // linha 14
              'Z0Z0A5A6A5A6A5A5A6A6A5A3A3A5A4A5A3A3A5A4A4A3Z0',   // linha 15
              'Z0Z0A5A5A5A5A4A6A6A5A3A3A3A3A4A3A3A3A3A5A4A3Z0',   // linha 16
              'Z0A4A5A5A5A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3Z0',   // linha 17
              'Z0A4A5A4A5A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3',   // linha 18
              'Z0A4A5A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3',   // linha 19
              'Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3',   // linha 20
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3',   // linha 21
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 22
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 23
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0',   // linha 24
              'Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2Z0',   // linha 25
              'Z0A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0',   // linha 26
              'Z0A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0',   // linha 27
              'Z0A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2Z0',   // linha 28
              'A4A5A4A3A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2A2Z0',   // linha 29
              'A4A5A4A3A4A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2A2Z0',   // linha 30
              'A4A5A3A3A3A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3A2A2Z0',   // linha 31
              'A4A5A3Z0Z0A3A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2A2A2Z0',   // linha 32
              'A4A4Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2Z0A2Z0',   // linha 33
              'A4A4Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0A2Z0',   // linha 34
              'Z0A4Z0Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0Z0Z0Z0'    // linha 35
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 23, y: 17,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0A5A4',   // linha 17
              'Z0Z0A5A5A4',   // linha 18
              'Z0A5A5A4Z0',   // linha 19
              'A4A5A5A4Z0',   // linha 20
              'A4A5A4Z0Z0',   // linha 21
              'A4A5A4Z0Z0',   // linha 22
              'A4A5A4Z0Z0',   // linha 23
              'A4A5A4Z0Z0',   // linha 24
              'Z0A4A4Z0Z0',   // linha 25
              'Z0Z0A4Z0Z0'    // linha 26
            ]
          }
        }
      }
    }
  },

  cabeloEspetado: {
    nome: 'Espetado',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'espetado', 'anime', 'pontas', 'arrepiado'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 16, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0',   // linha 19
              'A4A4A4A4A4A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A3A2A2',   // linha 20
              'Z0Z0A3A4A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A3A2A2',   // linha 21
              'Z0Z0A3A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0A2A2',   // linha 22
              'Z0Z0Z0A3A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0A2',   // linha 23
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0',   // linha 24
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 17, y: 5,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A6Z0Z0Z0Z0Z0Z0A6A6A5Z0Z0Z0Z0Z0Z0',   // linha 5
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A4Z0Z0Z0Z0A6A6A5A4Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A5A4Z0Z0A6A6A6A5A4A4Z0Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A4Z0A6A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0Z0Z0Z0A6A6A5A4A4A6A5A5A5A5A4A4Z0Z0A4A4Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0Z0Z0Z0Z0A6A6A5A4A5A5A5A5A5A4A4A3A4A4A4A4A3A2A2Z0',   // linha 10
              'Z0Z0Z0Z0A6A6A6A5A6A5A5A5A5A5A5A4A4A4A4A4A4A4A2A2A2Z0Z0',   // linha 11
              'Z0Z0Z0A6A6A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A3A3A2A2Z0Z0Z0',   // linha 12
              'Z0Z0A6A5A5A5A6A5A5A5A5A5A5A5A5A5A5A4A4A3A3A2A2Z0Z0Z0Z0',   // linha 13
              'Z0A6A5A5A5A6A6A6A5A5A5A5A5A5A5A4A4A4A4A4A3A3A3A2Z0Z0Z0',   // linha 14
              'A5A4A4A4A5A5A6A5A5A5A5A5A5A5A5A5A4A4A4A4A4A2A3A3A2Z0Z0',   // linha 15
              'Z0Z0A5A5A5A5A4A5A5A5A3A3A3A3A3A3A3A3A3A4A4A2A2A3A3A2Z0',   // linha 16
              'Z0A5A5A5A5A4A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A2A2A3A2Z0',   // linha 17
              'Z0A5A5A4A4A4A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A2A2A2A2A2',   // linha 18
              'A5A4A4A4A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A2Z0Z0A2A2',   // linha 19
              'Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 23
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 24, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0Z0',   // linha 14
              'Z0Z0A6Z0A4Z0Z0A6Z0Z0Z0A5Z0Z0',   // linha 15
              'Z0A6Z0A5A4A4A5A6A5A4Z0A4A5Z0',   // linha 16
              'Z0Z0A5A4Z0Z0A4A5A5A4Z0A3A4Z0',   // linha 17
              'Z0A5A4Z0Z0Z0A4A5A5A4Z0Z0A3A4',   // linha 18
              'A5A5A4Z0Z0Z0Z0A5A4A4Z0Z0Z0A3',   // linha 19
              'A5A4Z0Z0Z0Z0Z0A5A4Z0Z0Z0Z0Z0',   // linha 20
              'A5A4Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  cabeloChanel: {
    nome: 'Chanel',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'chanel', 'bob', 'curto', 'liso'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça e das costas, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 25
              'A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 26
              'A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0Z0A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 28
              'Z0Z0Z0A3A3A2A2A2A2A2A2A2A2A2A2A2Z0'    // linha 29
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 18, y: 11,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A5A5A5A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5A5A4A4A4A3A3Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0A6A6A6A5A5A5A5A5A5A4A4A4A4A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0A6A6A6A5A6A5A5A5A5A5A5A4A4A4A4A3Z0Z0Z0',   // linha 14
              'Z0Z0Z0A6A6A6A6A6A6A5A6A6A5A4A5A4A4A3A4A4A3Z0Z0',   // linha 15
              'Z0Z0A5A6A5A6A5A3A3A3A3A3A3A3A3A3A3A3A3A4A3Z0Z0',   // linha 16
              'Z0Z0A5A5A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3A4A3Z0',   // linha 17
              'Z0A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A3A3Z0',   // linha 18
              'Z0A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3Z0',   // linha 19
              'A4A5A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 20
              'A4A5A5A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 21
              'A4A5A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 22
              'A4A5A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 23
              'A3A4A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 24
              'Z0A3A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 25
              'Z0A3A4A4A3A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3',   // linha 26
              'Z0Z0A3A4A3A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0',   // linha 27
              'Z0Z0Z0A3A4A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3Z0',   // linha 28
              'Z0Z0Z0Z0A3A3A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3Z0Z0',   // linha 29
              'Z0Z0Z0Z0Z0Z0A3A3A3A3Z0Z0Z0Z0Z0Z0Z0A2A2A3Z0Z0Z0'    // linha 30
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A6A4A6A6A6A6A4A4A5A4A4',   // linha 16
              'A5A4A6A5A4A5A4A3A5A4A4',   // linha 17
              'A3A4A4A4Z0A4A4A4A4A3A4',   // linha 18
              'A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloLongoLiso: {
    nome: 'Longo liso',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'longo', 'comprido', 'liso', 'cintura'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça e das costas, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 15, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 19
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 23
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 24
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 25
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 26
              'Z0Z0A4A5A4A3A2A4A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2Z0Z0',   // linha 27
              'Z0Z0A4A5A4A3A2A4A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A3A3A2Z0Z0',   // linha 28
              'Z0Z0A4A5A4A2A2A2A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A4A3A2Z0Z0',   // linha 29
              'Z0Z0A4A5A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A4A2A2Z0Z0',   // linha 30
              'Z0A4A5A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A4A2A3A2Z0',   // linha 31
              'Z0A4A5A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2A3A2Z0',   // linha 32
              'Z0A4A5A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2A3A2Z0',   // linha 33
              'Z0A4A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2Z0',   // linha 34
              'A4A5A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2Z0',   // linha 35
              'A4A5A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2',   // linha 36
              'A4A5A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2',   // linha 37
              'A4A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2',   // linha 38
              'A4A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2',   // linha 39
              'A4A4A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A2',   // linha 40
              'Z0A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0A2A2',   // linha 41
              'Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0A2Z0',   // linha 42
              'Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 43
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja. As linhas 25 a 28 repetem o 'atras' dos lados, para tampar a bochecha +2
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 18, y: 9,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A4A4A4A4Z0A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0Z0Z0A4A4A5A5A5A4A3A3A4A5A4A3A3Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0A4A5A5A5A5A4A4A4A3A3A4A4A4A4A3Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0A4A6A5A6A5A5A5A5A5A5A3A4A4A3A4A4A3Z0Z0Z0',   // linha 12
              'Z0Z0A4A6A6A6A5A5A5A5A4A4A5A5A4A4A4A3A4A4A3Z0Z0',   // linha 13
              'Z0Z0A4A6A6A6A6A6A6A4A5A5A5A5A5A4A5A4A3A4A3Z0Z0',   // linha 14
              'Z0A4A5A5A6A5A6A6A4A5A6A6A4A6A5A5A3A5A4A3A4A3Z0',   // linha 15
              'Z0A4A5A5A5A5A6A4A3A3A3A3A3A3A3A3A3A4A4A3A4A3Z0',   // linha 16
              'A4A5A5A5A4A5A5A4A3Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3A3A2',   // linha 17
              'A4A5A5A5A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A3A3A2',   // linha 18
              'A4A5A5A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A2',   // linha 19
              'A4A5A5A4A4A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 20
              'A4A5Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 21
              'A4A5Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 22
              'A4A5Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 23
              'A4A5Z0Z0A4A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 24
              'A4A5A3A3A4A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 25
              'A4A5A3A2A4A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 26
              'Z0Z0A3A2A4A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0',   // linha 27
              'Z0Z0A3A2A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0Z0',   // linha 29
              'Z0Z0Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3Z0Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4Z0Z0Z0',   // linha 31
              'Z0Z0Z0Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4Z0Z0Z0',   // linha 32
              'Z0Z0Z0Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4Z0Z0Z0',   // linha 33
              'Z0Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4Z0Z0Z0',   // linha 34
              'Z0Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0Z0Z0',   // linha 36
              'Z0Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0Z0Z0'    // linha 37
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 26, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A4A5A5A5A4A5A5A5',   // linha 16
              'A5A5A5A4A4A5A4A4',   // linha 17
              'A5A4A4A4Z0A4A4A4',   // linha 18
              'A4Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloCacheado: {
    nome: 'Cacheado',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'cacheado', 'cachos', 'ondulado', 'volumoso', 'médio'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça e das costas, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 20, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0',   // linha 16
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0',   // linha 17
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 18
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 22
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 23
              'A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2',   // linha 24
              'A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 25
              'A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 26
              'A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 27
              'A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 28
              'A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 29
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 30
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 31
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 16, y: 11,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5A4A4Z0A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0Z0Z0Z0A6A6A5A5A5A5A4A3A4A5A5A5A4A3Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0Z0A6A6A5A5A5A5A4A4A4A4A4A4A4A5A4A3Z0Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0A6A6A6A6A5A6A5A5A5A5A4A5A5A5A5A5A4A3Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A6A6A5A5A6A6A5A5A5A4A6A5A4A5A5A4A5A4A4A3Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A6A5A5A4A6A3A3A3A3A3A3A3A3A3A3A3A4A5A4A3Z0Z0Z0',   // linha 16
              'Z0Z0Z0A6A5A5A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A5A5A4A3Z0Z0',   // linha 17
              'Z0Z0Z0A6A4A5A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A5A4A3Z0Z0',   // linha 18
              'Z0Z0Z0A4A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A3Z0Z0',   // linha 19
              'Z0Z0A6A6A5A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A3A3Z0Z0',   // linha 20
              'Z0A6A5A5A4A3A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0',   // linha 21
              'Z0A6A5A4A3A5A6A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3Z0Z0',   // linha 22
              'Z0Z0A4A4A5A4A6A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3Z0',   // linha 23
              'Z0A6A6A5A5A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3Z0',   // linha 24
              'A4A6A5A5A3A4A3A5A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3Z0',   // linha 25
              'Z0A4A4A5A3A3A3A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2Z0Z0',   // linha 26
              'Z0Z0A3A4A4A3A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2Z0Z0',   // linha 27
              'Z0A4A4A4A3A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A3A2Z0',   // linha 28
              'A4A6A5A3A3A4A6A5A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2A3A3A2',   // linha 29
              'A4A6A5A3A3A3A4A6A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A3A3A2A3A2',   // linha 30
              'Z0A3A4A4A3A3A3A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2A2Z0',   // linha 31
              'Z0Z0A3A3A3Z0Z0A3A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2A2',   // linha 32
              'Z0Z0Z0A3Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0Z0'    // linha 33
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A5A4A6A5Z0A5A6A5Z0A5A5',   // linha 16
              'A4A5A6A5A3A3A5A5A3A3A5',   // linha 17
              'A4A4A5A4Z0Z0A5A4Z0Z0A5',   // linha 18
              'A4A4A4Z0Z0A4A4Z0Z0A4A4',   // linha 19
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          }
        }
      }
    }
  },

  cabeloRaboDeCavalo: {
    nome: 'Rabo de cavalo',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'rabo de cavalo', 'preso', 'liso', 'esporte'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça e das costas, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 12, y: 7,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0A6A6A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0A6A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'Z0Z0A6A6A6A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0A6A6A5A5A4A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 11
              'Z0A6A6A5A5A4A4A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0A6A5A5A4A4A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 13
              'A6A6A5A4A4A3A3A2A2Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'A6A5A5A4A4A3A2A2A2Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'A6A5A4A4A3A3A2A2A4Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'A6A5A4A4A3A3A2A2A3Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'A6A5A4A4A3A3A2A2A4Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A5A4A4A4A3A2A2A4Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A5A5A4A4A3A2A2A2A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'Z0A5A5A4A4A3A3A2Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'Z0Z0A5A5A4A4A3A2Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'Z0Z0A5A5A4A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'Z0Z0Z0A5A4A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'Z0Z0Z0A5A4A4A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0Z0A5A4A4A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0A5A4A4A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0A5A4A4A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0A4A4A4A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0Z0Z0A4A4A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0Z0A4A4A3A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 31
              'A4A4A4A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 32
              'Z0A3A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 33
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 21, y: 7,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 7
              'A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'A4A2A2A2Z0A6A6A6A6A5A5A4A4Z0Z0Z0Z0Z0Z0',   // linha 10
              'A3A3A2A6A6A5A5A5A5A5A5A5A5A4A4Z0Z0Z0Z0',   // linha 11
              'A3A2A5A5A5A5A5A5A5A5A5A5A5A5A4A3Z0Z0Z0',   // linha 12
              'A2A4A4A5A6A5A5A5A5A5A5A5A6A6A4A4A3Z0Z0',   // linha 13
              'A4A5A4A5A5A6A4A5A5A6A5A6A5A6A6A4A4A3Z0',   // linha 14
              'A4A5A5A4A5A5A4A4A5A5A6A5A6A5A6A6A4A3Z0',   // linha 15
              'A5A4A5A5A3A3A3A3A3A3A3A3A3A3A3A3A5A4A3',   // linha 16
              'A5A4A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A5A4A3',   // linha 17
              'A5A5A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A3',   // linha 18
              'A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3',   // linha 19
              'Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 20
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 21
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 23
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A4A4A4A4A4A5A5A6A5A6A5A5',   // linha 16
              'A5A4Z0Z0A4A4A5A5A5A5A6A4',   // linha 17
              'A4Z0Z0Z0Z0Z0A4A4A4A4A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4'    // linha 19
            ]
          }
        }
      }
    }
  },

  cabeloCoque: {
    nome: 'Coque',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'coque', 'preso', 'alto', 'elegante'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o cabelo atrás da cabeça e das costas, completo: aparece nos lados e quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 22
            ]
          }
        }
      },
      meio: {   // o alto e os lados, com a linha do cabelo já pronta para quem fica sem franja
        z: 13.2,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 19, y: 7,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0A6A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0A6A6A6A5A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0A6A6A5A5A5A5A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'A6A5A5A5A5A4A5A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 10
              'A6A5A5A5A5A4A4A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 11
              'A5A5A4A5A5A2A2A2A4A4A4A4A4A3A3Z0Z0Z0Z0Z0',   // linha 12
              'A4A5A4A4A2A2A4A4A5A4A4A4A4A5A4A3A3Z0Z0Z0',   // linha 13
              'Z0A4A4A2A4A4A5A4A4A5A4A5A4A5A5A4A4A3Z0Z0',   // linha 14
              'Z0Z0A2A3A5A6A5A5A4A5A5A5A5A5A5A5A4A4A3Z0',   // linha 15
              'Z0Z0A4A4A6A5A3A3A3A3A3A3A3A3A3A3A3A3A4A3',   // linha 16
              'Z0Z0A4A5A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3',   // linha 17
              'Z0A4A4A5A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 18
              'Z0A4A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 19
              'Z0A4Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'Z0Z0Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'Z0Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          }
        }
      },
      franja: {   // o cabelo na frente da testa: o usuário escolhe se ele aparece
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A5A5A6A4A5A5A4A5A4A4A5A4',   // linha 16
              'A5A4A5A5A4A5A4A5A4Z0A4Z0',   // linha 17
              'A4Z0A4A4A4A4A4A4A4Z0A3A3',   // linha 18
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pelo regulamento do Exército (REGULAMENTOS)
  cabeloMilitar: {
    nome: 'Corte militar',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'militar', 'curto', 'máquina', 'quartel'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o fundo: só aparece quando a cabeça é menor
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 22, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 22
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A6A6A5A5A4A4A4A3Z0Z0Z0',   // linha 12
              'Z0Z0Z0A6A6A5A5A4A4A4A4A4A4A3Z0Z0',   // linha 13
              'Z0Z0A6A5A5A4A4A4A4A4A4A4A4A3A3Z0',   // linha 14
              'Z0A6A6A4A4A4A4A4A4A4A4A4A4A3A3A3',   // linha 15
              'Z0A6A5A4A4A4A4A4A4A4A4A3A3A3A3Z0',   // linha 16
              'A5A5A5A4A4A4Z0Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 17
              'A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 18
              'A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'Z0Z0A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pelo regulamento do Exército (REGULAMENTOS)
  cabeloCoqueBaixo: {
    nome: 'Coque baixo',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'coque', 'baixo', 'preso', 'militar'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o fundo e o coque, atrás da cabeça
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 18, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'Z0Z0Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'Z0Z0Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'Z0Z0A3A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'Z0A4A2A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'A4A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'A4A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'A4A4A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0A3A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4A4A4A3A3Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0A5A5A5A5A5A5A5A4A4A4A4A3Z0Z0',   // linha 13
              'Z0Z0Z0A6A6A6A5A5A5A5A5A4A4A4A4A4A3Z0',   // linha 14
              'Z0Z0A5A6A6A5A5A5A4A4A4A4A4A4A4A4A3Z0',   // linha 15
              'Z0A5A5A5A6A6A5A4Z0Z0Z0Z0Z0Z0Z0A4A3A3',   // linha 16
              'Z0A4A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A3',   // linha 17
              'A4A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 18
              'A4A4A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'A4A4Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'A4Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'A4Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pelo regulamento do Exército (REGULAMENTOS)
  cabeloRaboBaixo: {
    nome: 'Rabo de cavalo baixo',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'rabo de cavalo', 'baixo', 'preso', 'militar'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {   // o fundo e o rabo de cavalo, atrás do corpo
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 16, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A6A2A4Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A6A6A2A4Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A6A6A5A2Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A6A5A4A2Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A6A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'A5A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'A5A4A4A3A3A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'A5A4A4A3A3Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 31
              'Z0A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 32
              'Z0A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 33
              'Z0A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 34
              'Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 35
              'Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 36
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A6A6A6A6A5A5A4A4A4Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0A6A6A6A5A5A5A5A5A5A5A4A4A4Z0Z0',   // linha 13
              'Z0Z0A6A6A6A5A5A5A5A5A5A5A5A5A4A4A4Z0',   // linha 14
              'Z0A5A5A5A5A5A5A4A4A4A4A4A4A4A4A4A4A4',   // linha 15
              'Z0A5A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 16
              'A4A5A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 17
              'A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  // rente à cabeça: as áreas B e C são a mesma cor do cabelo, meio transparentes (a C, na linha do cabelo, é mais rala)
  cabeloRaspado: {
    nome: 'Raspado',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'raspado', 'máquina', 'curto', 'militar'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Cabelo', segue: 'A', alfa: 0.62, opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      C: { rotulo: 'Cabelo', segue: 'A', alfa: 0.32, opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      testa: {
        z: 12.5,
        niveis: {
          '0': {
            x: 22, y: 14,
            linhas: [
              'Z0Z0Z0Z0B5B5B5B5B4B4B4B3Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0B5B5B5B5B5B5B4B4B4B3Z0Z0Z0',   // linha 15
              'Z0Z0B5B5B5B5B5B5B5B5B4B4B4B3Z0Z0',   // linha 16
              'Z0B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0C3Z0',   // linha 17
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0C3',   // linha 18
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          },
          '1': {
            x: 22, y: 14,
            linhas: [
              'Z0Z0Z0Z0B5B5B5B5B4B4B3B3Z0Z0Z0Z0',   // linha 14
              'Z0Z0B5B5B5B5B5B5B5B4B4B4B3B3Z0Z0',   // linha 15
              'Z0B5B5B5B5B5B5B5B5B5B4B4B4B3B3Z0',   // linha 16
              'B5B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0C3Z0',   // linha 17
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0C3',   // linha 18
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          },
          '2': {
            x: 22, y: 14,
            linhas: [
              'Z0Z0Z0B5B5B5B5B5B4B4B4B3B3B3Z0Z0',   // linha 14
              'Z0Z0B5B5B5B5B5B5B5B4B4B4B4B3B3Z0',   // linha 15
              'Z0B5B5B5B5B5B5B5B5B5B4B4B4B4B3B3',   // linha 16
              'B5B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0C4B3',   // linha 17
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0C3',   // linha 18
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          },
          '-2': {
            x: 22, y: 15,
            linhas: [
              'Z0Z0Z0Z0B5B5B5B5B4B4B4B3Z0',   // linha 15
              'Z0Z0Z0B5B5B5B5B5B5B5B4B4B3',   // linha 16
              'Z0Z0B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 17
              'Z0B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'Z0B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          },
          '-1': {
            x: 22, y: 14,
            linhas: [
              'Z0Z0Z0Z0Z0B5B5B5B4B4B3Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0B5B5B5B5B5B5B4B4B4B3Z0Z0',   // linha 15
              'Z0Z0B5B5B5B5B5B5B5B5B4B4B4B3Z0',   // linha 16
              'Z0B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0C3',   // linha 17
              'Z0B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'B5B5B5C5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          }
        }
      },
      faixaOlhos: {   // a costeleta
        z: 12.5,
        niveis: {
          '0': {
            x: 25, y: 21,
            linhas: [
              'C5'    // linha 21
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloCalvicie: {
    nome: 'Calvície',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'careca', 'calvo', 'coroa', 'idoso'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 20,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A2A2A2A2A2',   // linha 20
              'A2A2A2A2A2',   // linha 21
              'A2A2A2A2A2',   // linha 22
              'A2A2Z0A2A2',   // linha 23
              'A2A2Z0Z0Z0',   // linha 24
              'A3A2Z0Z0Z0',   // linha 25
              'A3A3Z0Z0Z0',   // linha 26
              'Z0A3Z0Z0Z0'    // linha 27
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0',   // linha 16
              'Z0A5A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0',   // linha 17
              'A5A5A5A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2',   // linha 18
              'A4A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2',   // linha 19
              'A3A3A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2',   // linha 20
              'Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2',   // linha 21
              'Z0Z0Z0A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 23
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloRepartido: {
    nome: 'Repartido de lado',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'repartido', 'social', 'curto', 'lado'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 23
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A6A6A5A4A4A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0A4A5A6A6A5A5A5A5A4A4A3A3Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0A4A4A5A5A6A6A6A5A4A4A4A4A3A3Z0Z0Z0',   // linha 12
              'Z0Z0A4A4A3A4A5A5A5A6A6A6A5A5A4A4A4A3Z0Z0',   // linha 13
              'Z0A6A5A4A4A4A4A4A5A6A6A3A3A3A3A3A4A4A3Z0',   // linha 14
              'A5A6A5A5A4A4A3A4A5A3A3A3A4A4A3A3A3A4A4A3',   // linha 15
              'A4A5A6A5A5A4Z0A4A3A3A3A4A3A3A3A3A3A3A4A3',   // linha 16
              'A4A5A5A6A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3',   // linha 17
              'A4A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 18
              'A3A3A3A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 19
              'A3Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 20
              'Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloCacheadoCurto: {
    nome: 'Cacheado curto',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'cacheado', 'curto', 'cachos'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2A2Z0'    // linha 28
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 17, y: 8,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A6A6A5Z0Z0A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0Z0Z0Z0A6A6A6A5A4A4A5A6A6A5A4Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0Z0Z0Z0A5A6A6A5A5A5A4A5A6A6A5A4A3A3A3Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0A6A4A4A6A6A5A5A5A5A5A5A5A5A4A4A5A5A3Z0Z0Z0',   // linha 11
              'Z0Z0Z0A6A6A6A4A5A5A5A4A4A5A5A5A4A4A4A4A5A5A4A3Z0Z0',   // linha 12
              'Z0Z0A5A6A6A5A5A4A5A5A5A5A4A5A5A5A5A3A4A4A4A4A3Z0Z0',   // linha 13
              'Z0Z0A5A5A6A5A5A5A5A5A6A5A5A4A6A6A5A4A3A4A4A3A3Z0Z0',   // linha 14
              'Z0Z0A4A5A5A5A5A5A5A6A6A5A5A4A5A6A5A4A3A4A5A3A3A3Z0',   // linha 15
              'Z0A5A5A4A4A6A6A5A3A3A3A3A3A3A3A3A3A3A3A4A5A4A3A4A3',   // linha 16
              'A5A6A6A5A4A5A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3A4A3',   // linha 17
              'A5A6A5A5A4A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3',   // linha 18
              'A4A5A5A5A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3Z0',   // linha 19
              'Z0A4A5A4Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0',   // linha 20
              'A4A5A4Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2Z0',   // linha 21
              'A4A5A4Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2Z0',   // linha 22
              'A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0',   // linha 23
              'Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0Z0',   // linha 24
              'Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 27
            ]
          }
        }
      },
      franja: {
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A4A5A5A5A4A4A5A5A5A4A3',   // linha 16
              'A4A5A5A4Z0Z0A4A5A5A3Z0',   // linha 17
              'A4A4A4Z0Z0Z0Z0A3A3Z0Z0',   // linha 18
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloDreadsCurtos: {
    nome: 'Dreads curtos',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'dreads', 'rasta', 'curto'],
    camada: 'interna',
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Anéis', padrao: '#e0b04a', opcoes: ['#e0b04a', '#e8e8e8', '#d0417a', '#a8321f', '#2b2b2b', '#3fae5a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A2A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2A2Z0'    // linha 28
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 17, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A6A6A6A4A4Z0Z0A5A4A4Z0Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0Z0A6A6A5A4A5A5A5A4A3A5A4A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0A6A5A5A4A3A3A3A4A4A3A5A4A3A4A4A4A4Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0A6A5A4A3A3A4A4A3A3A3A3A3A3A3A3A3A3A4A4Z0Z0Z0',   // linha 13
              'Z0Z0Z0A5A3A3A5A4A3A6A4A4A3A4A3A3A4A4A5A3A3A4A4Z0Z0',   // linha 14
              'Z0Z0A6A4A3A5A4A3A6A5A3A3A3A4A3A3A4A3A4A5A4A3A4A4Z0',   // linha 15
              'Z0A5A4A3B6A4A3A5A3A3A3A3A3A3A3A3A3A3A3A4A5A3A3A4Z0',   // linha 16
              'Z0A5A3B6B5A3A3A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A5A3Z0Z0',   // linha 17
              'A5A4A3B5B3A3A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A3A4Z0',   // linha 18
              'A5A3A5A4A3A3B6B5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4Z0',   // linha 19
              'Z0Z0A5A4Z0Z0B5B4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3A4',   // linha 20
              'Z0A5A4Z0Z0Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3A4',   // linha 21
              'Z0A5A3Z0Z0Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3A4',   // linha 22
              'A5A4A3Z0Z0Z0A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4Z0Z0',   // linha 23
              'A5A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3B5Z0Z0',   // linha 24
              'A4A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3B4A4Z0',   // linha 25
              'Z0Z0A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4Z0',   // linha 26
              'Z0Z0A4A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0A3Z0',   // linha 27
              'Z0Z0A4A3Z0A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0Z0'    // linha 29
            ]
          }
        }
      },
      franja: {
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A4A3Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 16
              'A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 17
              'A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 18
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloMariaChiquinha: {
    nome: 'Maria-chiquinha',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'maria chiquinha', 'rabo', 'fofo', 'duas'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Elástico', padrao: '#e0b04a', opcoes: ['#e0b04a', '#e8e8e8', '#d0417a', '#a8321f', '#2b2b2b', '#3fae5a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0Z0A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 27
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 13, y: 9,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0Z0A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A4A3Z0Z0Z0',   // linha 10
              'Z0Z0Z0A4A6A6A6A5A5A4Z0Z0Z0A4A4A4A4A4A4A4A4Z0A3A4A4A4A4A4A3Z0Z0',   // linha 11
              'Z0Z0A4A6A6A6A5A5A5B6B5A4A4A5A5A5A5A4A4A5A5A4A4B5A4A4A4A4A4A3Z0',   // linha 12
              'Z0A4A6A6A6A5A5A5B6B5B4A5A5A5A5A5A5A5A5A5A5A5A4A4B5A3A3A4A4A3Z0',   // linha 13
              'Z0A4A6A6A5A5A4B6B5B4A5A5A6A5A5A5A5A5A5A5A5A5A5A4A4B5A3A3A4A4A3',   // linha 14
              'A4A5A6A5A5A4A4B5B4A5A5A6A6A5A5A5A4A5A5A6A4A4A5A5A4B4A3A3A3A4A3',   // linha 15
              'A4A5A6A5A4A4A3A4A5A5A5A6A3A3A3A3A3A3A3A3A3A3A3A5A5A4A3A3A3A4A3',   // linha 16
              'A4A5A5A5A4A4A3A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5A4A3A3A4A4A3',   // linha 17
              'A4A5A5A5A4A4A3A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A5A4A3A3A4A4A3',   // linha 18
              'A4A5A5A5A4A4A3A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A5A4A3A3A4A4A3',   // linha 19
              'A4A5A5A5A4A4A3A4A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A3A3A4A4A3',   // linha 20
              'A4A5A5A5A4A4A3A4Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A4A4A3',   // linha 21
              'Z0A4A5A5A5A4A3A4Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3Z0',   // linha 22
              'Z0A4A5A5A5A4A3A4Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3Z0',   // linha 23
              'Z0A4A5A5A5A4A4A3A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3Z0',   // linha 24
              'Z0Z0A4A5A5A5A4A3A3A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A3Z0Z0',   // linha 25
              'Z0Z0A4A5A5A5A4A3Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A3Z0Z0',   // linha 26
              'Z0Z0A4A5A5A5A4A3Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3Z0Z0',   // linha 27
              'Z0Z0A4A5A5A5A4A3Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3Z0Z0',   // linha 28
              'Z0Z0A4A5A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A4A4A3Z0Z0',   // linha 29
              'Z0Z0A4A5A5A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A4A3Z0Z0',   // linha 30
              'Z0Z0A4A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A4A3Z0Z0',   // linha 31
              'Z0Z0A4A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3Z0',   // linha 32
              'Z0A4A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A3',   // linha 33
              'A4A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3Z0',   // linha 34
              'Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 35
            ]
          }
        }
      },
      franja: {
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A5A6A6A5A4A5A5A6A4A4A5',   // linha 16
              'A4A5A5A4Z0A4A5A5A4Z0A4',   // linha 17
              'A5A5A4Z0Z0A4A5A5A4Z0Z0',   // linha 18
              'A5A4Z0Z0Z0A4A5A4Z0Z0Z0',   // linha 19
              'A4Z0Z0Z0Z0Z0A4Z0Z0Z0Z0'    // linha 20
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloTrancaLateral: {
    nome: 'Trança lateral',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'trança', 'lateral', 'longo'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Elástico', padrao: '#e0b04a', opcoes: ['#e0b04a', '#e8e8e8', '#d0417a', '#a8321f', '#2b2b2b', '#3fae5a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0Z0Z0A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 28
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 19, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4A3A3A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0A4A4A5A5A5A5A5A3A3A4A4A3A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0A4A5A6A5A5A5A5A5A5A4A4A5A5A4A3Z0Z0Z0',   // linha 14
              'Z0Z0A4A5A6A6A6A5A5A5A5A5A5A5A5A4A5A5A3Z0Z0',   // linha 15
              'Z0Z0A4A6A5A6A3A3A3A3A3A3A3A3A3A3A3A5A4A2Z0',   // linha 16
              'Z0A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A2Z0',   // linha 17
              'Z0A4A5A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3A2',   // linha 18
              'A4A5A5A5A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2',   // linha 19
              'A4A5A4A4A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2',   // linha 20
              'A3A4Z0Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0',   // linha 21
              'A3A4Z0Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 22
              'A3A3Z0Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'A3A3A3Z0Z0A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'A3A4A3A3Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'A3A4A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0A3A4A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0A3A4A3A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0A3A4A3A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0Z0A3A4A5A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0Z0Z0A3A5A5A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 31
              'Z0Z0Z0Z0A3A3A3A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 32
              'Z0Z0Z0Z0A3A5A5A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 33
              'Z0Z0Z0Z0Z0A3A5A3A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 34
              'Z0Z0Z0Z0Z0Z0A3A3A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0A3A5A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 36
              'Z0Z0Z0Z0Z0Z0Z0A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 37
              'Z0Z0Z0Z0Z0Z0Z0B6B5B3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 38
              'Z0Z0Z0Z0Z0Z0Z0A3A4A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 39
              'Z0Z0Z0Z0Z0Z0Z0A3A5A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 40
              'Z0Z0Z0Z0Z0Z0Z0A3A5A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
              'Z0Z0Z0Z0Z0Z0Z0Z0A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
              'Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 43
            ]
          }
        }
      },
      franja: {
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A5A5A6A6A5A4A5A6A5A3A4',   // linha 16
              'A4A6A6A6A4Z0A4A6A5A4A3',   // linha 17
              'A5A5A5A4Z0Z0A4A5A4A4Z0',   // linha 18
              'A5A5A4A4Z0Z0A4A5A4Z0Z0',   // linha 19
              'A5A4A4Z0Z0Z0A4A4Z0Z0Z0',   // linha 20
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 25
              'A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 26
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloBoxBraids: {
    nome: 'Box braids',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'tranças', 'box braids', 'afro', 'longo'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Anéis', padrao: '#e0b04a', opcoes: ['#e0b04a', '#e8e8e8', '#d0417a', '#a8321f', '#2b2b2b', '#3fae5a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 19, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 18
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 19
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 20
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 21
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 23
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 24
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 25
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 26
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 27
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 28
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 29
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 30
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 31
              'Z0A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 32
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 33
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2',   // linha 34
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2',   // linha 35
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2',   // linha 36
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2'    // linha 37
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 19, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5Z0A4A5A4A3Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0A5A6A6A6A4A4A5A4A5A4A4A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0A5A6A4A4A4A5A5A4Z0A3A4A5A4A3Z0Z0Z0',   // linha 14
              'Z0Z0Z0A5A6A4A4A6A5A4A4A4Z0Z0A3A3A4A4A3Z0Z0',   // linha 15
              'Z0Z0A5A6A4A5A6A5A4A4Z0Z0Z0Z0Z0Z0A3A4A3Z0Z0',   // linha 16
              'Z0Z0A5A4A6A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3Z0',   // linha 17
              'Z0A4A4A4A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 18
              'Z0A5A4A5A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 19
              'Z0A4A5Z0A4A3A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 20
              'Z0A4Z0Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 21
              'Z0A4Z0Z0A4A3A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 22
              'Z0A4Z0Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 23
              'Z0A5A3Z0A4A3A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 24
              'Z0A5A3A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 25
              'Z0A4A3A2A5A3A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 26
              'Z0A5A3A2A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 27
              'Z0A5A3A2A5A2A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0',   // linha 28
              'Z0A5A3A2A5A2A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3Z0',   // linha 29
              'Z0A5A3A2A5A2A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0A3Z0',   // linha 30
              'Z0A5A3A2A5Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0A3Z0',   // linha 31
              'Z0A4A3Z0A4Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0A3Z0',   // linha 32
              'A5A3Z0Z0A4A4Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0A3Z0',   // linha 33
              'A4A3Z0Z0Z0A4Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0A3A3',   // linha 34
              'A5A2Z0Z0Z0A4Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0A3',   // linha 35
              'A4A2Z0Z0Z0A4A4Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0A3',   // linha 36
              'A5A2Z0Z0Z0A2A5Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0A3',   // linha 37
              'A4A2Z0Z0Z0A2A4Z0A4Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0A3',   // linha 38
              'A4A2Z0Z0Z0A2B6Z0A4Z0Z0Z0Z0Z0Z0A2A2B4Z0Z0B4',   // linha 39
              'B6A2Z0Z0Z0Z0A4Z0A4Z0Z0Z0Z0Z0Z0A2A2A3Z0Z0A3',   // linha 40
              'A4A2Z0Z0Z0Z0A4Z0B6Z0Z0Z0Z0Z0Z0A2A2A3Z0Z0A3',   // linha 41
              'A4Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0A2Z0Z0Z0Z0',   // linha 42
              'Z0Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 43
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloBlackPowerFeminino: {
    nome: 'Black power',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'black power', 'afro', 'crespo', 'volume'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 14, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 19
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 20
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 21
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 23
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 24
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 25
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 30
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 14, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A4A4A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0Z0A6A6A6A5A5A5A5A5A5A4A4A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0Z0A6A6A6A5A5A5A4A5A5A4A4A5A5A4A5A4A4A3A3Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0A6A6A6A6A6A6A5A5A5A5A4A4A4A5A4A5A4A4A4A4A3A3Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0A6A6A5A6A6A6A5A5A4A5A5A5A4A4A5A5A4A4A4A3A3A3A3A3Z0Z0Z0',   // linha 10
              'Z0Z0Z0A6A6A6A6A6A5A5A5A6A5A5A5A4A5A5A4A5A4A4A4A4A4A3A3A3Z0Z0',   // linha 11
              'Z0Z0A6A5A6A5A6A6A5A5A5A5A5A5A4A4A5A4A4A4A4A4A4A4A4A3A4A3Z0Z0',   // linha 12
              'Z0Z0A5A5A5A6A5A5A5A5A5A5A5A4A4A4A4A4A4A4A4A4A4A6A3A4A3A3A3Z0',   // linha 13
              'Z0A5A5A5A6A5A5A6A5A6A6A4A4A4A4A4A4A4A4A3A3A3A4A3A4A3A3A3A3Z0',   // linha 14
              'Z0A5A5A5A5A5A5A5A6A5A5A4A4A4A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2Z0',   // linha 15
              'Z0A5A5A5A5A5A5A5A5A5A5A4A4A3A3Z0Z0Z0Z0Z0A3A3A3A3A4A3A3A2A2Z0',   // linha 16
              'A4A5A4A5A5A5A5A5A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3A3A2A3A3A3',   // linha 17
              'A4A4A5A5A4A5A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3',   // linha 18
              'A4A4A5A5A5A4A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2A3A3A3',   // linha 19
              'A4A4A4A4A4A4A4A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A2A2A2',   // linha 20
              'Z0A4A4A4A4A4A3Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A3A2A2',   // linha 21
              'Z0A3A4A3A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A2A2Z0',   // linha 22
              'Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A2A2Z0',   // linha 23
              'Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A2A2Z0',   // linha 24
              'Z0Z0Z0A3A3A3A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A2Z0Z0',   // linha 25
              'Z0Z0Z0A2A2A3A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0Z0Z0',   // linha 27
              'Z0Z0Z0Z0Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0Z0Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloOndulado: {
    nome: 'Ondulado médio',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'ondulado', 'ondas', 'médio', 'solto'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 16, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0Z0Z0',   // linha 19
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 20
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 21
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 22
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 23
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 24
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 25
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 26
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 28
              'Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 29
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 30
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 31
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 32
              'Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0'    // linha 33
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 16, y: 11,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A3A3Z0A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0Z0Z0Z0A4A4A5A5A5A5A4A3A4A5A5A5A3A3Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0Z0A4A6A5A5A5A5A5A5A4A3A4A5A5A5A4A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0A4A6A6A6A5A5A6A6A6A5A4A3A4A5A5A5A4A3Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A4A6A6A6A6A5A6A6A4A3A3A5A4A5A3A3A5A5A3Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0A4A5A6A6A5A6A6A4A3A3A3A3A4A3A3A3A3A5A4A3Z0Z0',   // linha 16
              'Z0Z0Z0A4A5A5A5A5A4A6A6A4Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3Z0Z0',   // linha 17
              'Z0Z0Z0A4A5A5A5A4A5A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3Z0',   // linha 18
              'Z0Z0Z0A4A5A5A4A5A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A4A3Z0',   // linha 19
              'Z0Z0Z0A4A5A4A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3Z0',   // linha 20
              'Z0Z0Z0A4A4A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3Z0',   // linha 21
              'Z0Z0Z0A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0',   // linha 22
              'Z0Z0A4A5A5A4A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0',   // linha 23
              'Z0Z0A4A6A5A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3Z0',   // linha 24
              'Z0A4A6A6A4A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3Z0',   // linha 25
              'Z0A4A6A5A4A4A3A6A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3',   // linha 26
              'Z0A4A5A5A4A4A3A6A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3',   // linha 27
              'Z0Z0A4A5A5A3A6A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A4A3',   // linha 28
              'Z0Z0Z0A4A5A3A6A5A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A4A3Z0',   // linha 29
              'Z0Z0A4A5A5A3A5A5A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A2A4A3Z0Z0',   // linha 30
              'Z0Z0A4A5A4A4A3A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2A3A4A3Z0',   // linha 31
              'A4A5A5A4A4A3Z0A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A4A3',   // linha 32
              'Z0A4A4A4A3Z0Z0Z0A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A3Z0',   // linha 33
              'Z0Z0A3A3A3Z0Z0A3A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0',   // linha 34
              'Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 35
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloPixie: {
    nome: 'Pixie',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'curto', 'pixie', 'moderno'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A2A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'Z0A2A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0A2A2A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0Z0A2A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 27
              'Z0Z0Z0A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 28
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 11,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4A5A5A4A4A4Z0Z0Z0Z0Z0',   // linha 11
              'Z0Z0Z0Z0A4A4A4A4A5A5A5A5A5A5A5A3A3Z0Z0Z0',   // linha 12
              'Z0Z0Z0A5A5A4A4A4A4A4A5A5A4A4A5A5A4A3Z0Z0',   // linha 13
              'Z0Z0A5A6A5A5A4A5A5A5A5A5A6A5A4A5A5A4A3Z0',   // linha 14
              'Z0A5A6A6A5A5A5A5A5A6A6A5A5A6A6A4A5A4A3Z0',   // linha 15
              'Z0A5A6A5A6A3A3A3A3A3A3A3A3A3A3A3A3A4A4A3',   // linha 16
              'A4A5A5A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A3A4A3',   // linha 17
              'A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A3A3',   // linha 18
              'A4A5A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3A3',   // linha 19
              'A4A4A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 20
              'A4Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2Z0',   // linha 21
              'Z0Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 22
              'Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0'    // linha 23
            ]
          }
        }
      },
      franja: {
        z: 13.3,
        opcional: 'Franja',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'A6A5A4A4A5A6A5A4A5A5A5',   // linha 16
              'A6A4Z0Z0A4A4A5A5A4A4A5',   // linha 17
              'A4A4Z0Z0Z0Z0A4A4A4A3A4',   // linha 18
              'A4Z0A3Z0Z0Z0Z0Z0Z0Z0A3'    // linha 19
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cabeloCoqueAlto: {
    nome: 'Coque alto',
    guia: 'cabelo',
    tipo: 'cabelo',
    etiquetas: ['cabelo', 'coque', 'alto', 'bagunçado', 'solto'],
    camada: 'interna',
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Cabelo', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Elástico', padrao: '#e0b04a', opcoes: ['#e0b04a', '#e8e8e8', '#d0417a', '#a8321f', '#2b2b2b', '#3fae5a'] }
    },
    pecas: {
      atras: {
        z: 0.35,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 22, y: 14,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0A3A3A3A3A2A2A2A2Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0A3A3A3A3A3A2A2A2A2A2Z0Z0Z0',   // linha 15
              'Z0Z0A3A3A3A3A3A3A2A2A2A2A2A2Z0Z0',   // linha 16
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2Z0',   // linha 17
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 18
              'Z0A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 19
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 20
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 21
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 25
            ]
          }
        }
      },
      meio: {
        z: 13.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 5,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A6A5A5A4Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 5
              'Z0Z0Z0A6A6A4A5A5A4A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0A6A6A4A5A4A4A4A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0A5A5A6A4A5A4A4A3A3A4A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0A4A5A4A5A4A4B6B5B4A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 9
              'Z0A4A4A4A4B6B6B5B5B4B3B3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0A3A3B6B5B4A4A4A4A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 11
              'Z0A4A3B6B5A4A4A5A5A4A5A5A4A4A3A2Z0Z0Z0Z0',   // linha 12
              'A4Z0Z0B4A4A4A6A6A5A5A4A5A5A3A4A4A2Z0Z0Z0',   // linha 13
              'Z0Z0A3A5A6A4A6A4A5A5A5A4A5A4A3A4A3A2Z0Z0',   // linha 14
              'Z0Z0A5A4A6A4A5A4A4A5A5A4A4A3A3A4A3A2A2Z0',   // linha 15
              'Z0A3A5A4A5A4A4A5A5A4A4A4A3A3A3A3A4A4A2Z0',   // linha 16
              'Z0A3A5A4A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0A3A3A3A2',   // linha 17
              'Z0A3A4A4A4A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 18
              'Z0A3A4A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2',   // linha 19
              'Z0A3A3A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2',   // linha 20
              'Z0Z0Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2',   // linha 21
              'Z0Z0Z0A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2',   // linha 22
              'Z0Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 23
              'Z0Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0',   // linha 24
              'Z0Z0A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 25
              'Z0Z0A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 26
              'Z0Z0A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 27
              'Z0Z0A5Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 28
              'Z0A5Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 29
              'Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 30
              'Z0Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 31
              'Z0Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 32
            ]
          }
        }
      }
    }
  },

  // ================================================================ ROUPAS
  camiseta: {
    nome: 'Camiseta',
    guia: 'roupas',
    tipo: 'camiseta',
    etiquetas: ['camiseta', 'manga curta', 'casual', 'básica'],
    cores: {
      A: { rotulo: 'Camiseta', padrao: '#e8e8e8', opcoes: ['#e8e8e8', '#2b2b2b', '#a8321f', '#2f5fa8', '#4f7a3a', '#e3b23c'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } },
      bracoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } }
    }
  },

  camisaMangaLonga: {
    nome: 'Camisa de manga longa',
    guia: 'roupas',
    tipo: 'camisa',
    etiquetas: ['camisa', 'manga longa', 'social'],
    cores: {
      A: { rotulo: 'Camisa', padrao: '#5a8fd6', opcoes: ['#5a8fd6', '#e8e8e8', '#2b2b2b', '#a8321f', '#c9b48a'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'colarinho' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } }
    }
  },

  // camada interna: fica por baixo do macacão, do colete e do casaco
  camisetaPorBaixo: {
    nome: 'Camiseta por baixo',
    guia: 'roupas',
    tipo: 'camiseta',
    etiquetas: ['camiseta', 'regata', 'por baixo', 'básica'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Camiseta', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#c9b48a', '#8a8f96'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' }
    }
  },

  blusa: {
    nome: 'Blusa',
    guia: 'roupas',
    tipo: 'blusa',
    etiquetas: ['blusa', 'manga', 'casual'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Blusa', padrao: '#e07aa0', opcoes: ['#e07aa0', '#e8e8e8', '#7a4fb0', '#4f7a3a', '#e3b23c'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' }
    }
  },

  top: {
    nome: 'Top',
    guia: 'roupas',
    tipo: 'top',
    etiquetas: ['top', 'cropped', 'verão'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Top', padrao: '#7a4fb0', opcoes: ['#7a4fb0', '#2b2b2b', '#e8e8e8', '#a8321f', '#e07aa0'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      abdomen: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } }
    }
  },

  calcaJeansEdu: {
    nome: 'Calça jeans',
    guia: 'roupas',
    tipo: 'calca',
    etiquetas: ['calça', 'jeans', 'edu', 'casual'],
    cores: {
      A: { rotulo: 'Calça', padrao: '#405684', opcoes: ['#405684', '#2b2b2b', '#6b5440', '#4f7a3a', '#8a8f96'] }
    },
    pecas: {
      // o cós: a cintura da roupa (a camisa pode ir por dentro)
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A' },
      pernaDir: { cobre: 'A' }
    }
  },

  calcaCinturaAlta: {
    nome: 'Calça de cintura alta',
    guia: 'roupas',
    tipo: 'calca',
    etiquetas: ['calça', 'cintura alta', 'jeans'],
    cores: {
      A: { rotulo: 'Calça', padrao: '#2f5fa8', opcoes: ['#2f5fa8', '#2b2b2b', '#c9b48a', '#e8e8e8'] }
    },
    pecas: {
      // o cós: a cintura da roupa (a camisa pode ir por dentro)
      abdomen: {
        cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 4 },
        sexos: { feminino: { faixa: { de: 'baixo', linhas: 3 } } }   // a cintura feminina tem 1 linha a menos: sobra a linha de pele abaixo do top
      },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A' },
      pernaDir: { cobre: 'A' }
    }
  },

  bermuda: {
    nome: 'Bermuda',
    guia: 'roupas',
    tipo: 'bermuda',
    etiquetas: ['bermuda', 'verão', 'casual'],
    cores: {
      A: { rotulo: 'Bermuda', padrao: '#c2a36b', opcoes: ['#c2a36b', '#405684', '#2b2b2b', '#4f7a3a', '#8a8f96'] }
    },
    pecas: {
      // o cós: a cintura da roupa (a camisa pode ir por dentro)
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 1 } },
      quadril: { cobre: 'A' },
      pernaEsq: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 4 },
        niveis: {
          '-2': {
            x: 30, y: 46,
            linhas: [
              'A2Z0Z0Z0Z0Z0',   // linha 46
              'A2Z0Z0Z0Z0Z0',   // linha 47
              'Z0A2Z0Z0Z0Z0',   // linha 48
              'Z0A2A2A2A2Z0'    // linha 49
            ]
          },
          '-1': {
            x: 30, y: 46,
            linhas: [
              'A2Z0Z0Z0Z0Z0',   // linha 46
              'A2Z0Z0Z0Z0Z0',   // linha 47
              'A2Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2Z0'    // linha 49
            ]
          },
          '0': {
            x: 30, y: 46,
            linhas: [
              'A2Z0Z0Z0Z0Z0',   // linha 46
              'A2Z0Z0Z0Z0Z0',   // linha 47
              'A2Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2'    // linha 49
            ]
          },
          '1': {
            x: 30, y: 46,
            linhas: [
              'A2Z0Z0Z0Z0Z0Z0',   // linha 46
              'A2Z0Z0Z0Z0Z0Z0',   // linha 47
              'A2Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '2': {
            x: 30, y: 46,
            linhas: [
              'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 46
              'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 47
              'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2A2Z0'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '-2': {
              x: 30, y: 45,
              linhas: [
                'A2Z0Z0Z0Z0',   // linha 45
                'A2Z0Z0Z0Z0',   // linha 46
                'Z0A2Z0Z0Z0',   // linha 47
                'Z0A2A2A2A2'    // linha 48
              ]
            },
            '-1': {
              x: 30, y: 45,
              linhas: [
                'A2Z0Z0Z0Z0Z0',   // linha 45
                'A2Z0Z0Z0Z0Z0',   // linha 46
                'A2Z0Z0Z0Z0Z0',   // linha 47
                'A2A2A2A2A2Z0'    // linha 48
              ]
            },
            '0': {
              x: 30, y: 45,
              linhas: [
                'A2Z0Z0Z0Z0Z0Z0',   // linha 45
                'A2Z0Z0Z0Z0Z0Z0',   // linha 46
                'A2Z0Z0Z0Z0Z0Z0',   // linha 47
                'A2A2A2A2A2A2Z0'    // linha 48
              ]
            },
            '1': {
              x: 30, y: 45,
              linhas: [
                'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 45
                'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'A2Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'A2A2A2A2A2A2A2Z0'    // linha 48
              ]
            },
            '2': {
              x: 30, y: 46,
              linhas: [
                'A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'A2A2A2A2A2A2A2A2Z0'    // linha 49
              ]
            }
          }
        } }
      },
      pernaDir: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 4 },
        niveis: {
          '-2': {
            x: 25, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0',   // linha 46
              'Z0Z0Z0Z0Z0',   // linha 47
              'Z0Z0Z0Z0Z0',   // linha 48
              'A3A3A3A3Z0'    // linha 49
            ]
          },
          '-1': {
            x: 24, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0',   // linha 46
              'Z0Z0Z0Z0Z0Z0',   // linha 47
              'Z0Z0Z0Z0Z0Z0',   // linha 48
              'A3A3A3A3A3Z0'    // linha 49
            ]
          },
          '0': {
            x: 24, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0',   // linha 46
              'Z0Z0Z0Z0Z0Z0',   // linha 47
              'Z0Z0Z0Z0Z0Z0',   // linha 48
              'A3A3A3A3A3A3'    // linha 49
            ]
          },
          '1': {
            x: 23, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0',   // linha 46
              'Z0Z0Z0Z0Z0Z0Z0',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'A3A3A3A3A3A3A3'    // linha 49
            ]
          },
          '2': {
            x: 22, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 46
              'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'Z0A3A3A3A3A3A3A3'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '-2': {
              x: 25, y: 45,
              linhas: [
                'Z0Z0Z0Z0Z0',   // linha 45
                'Z0Z0Z0Z0Z0',   // linha 46
                'Z0Z0Z0Z0Z0',   // linha 47
                'A3A3A3A3Z0'    // linha 48
              ]
            },
            '-1': {
              x: 24, y: 45,
              linhas: [
                'Z0Z0Z0Z0Z0Z0',   // linha 45
                'Z0Z0Z0Z0Z0Z0',   // linha 46
                'Z0Z0Z0Z0Z0Z0',   // linha 47
                'Z0A3A3A3A3A3'    // linha 48
              ]
            },
            '0': {
              x: 23, y: 45,
              linhas: [
                'Z0Z0Z0Z0Z0Z0Z0',   // linha 45
                'Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'Z0A3A3A3A3A3A3'    // linha 48
              ]
            },
            '1': {
              x: 22, y: 45,
              linhas: [
                'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 45
                'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'Z0A3A3A3A3A3A3A3'    // linha 48
              ]
            },
            '2': {
              x: 21, y: 46,
              linhas: [
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'Z0A3A3A3A3A3A3A3A3'    // linha 49
              ]
            }
          }
        } }
      }
    }
  },

  short: {
    nome: 'Short',
    guia: 'roupas',
    tipo: 'short',
    etiquetas: ['short', 'verão', 'esporte'],
    cores: {
      A: { rotulo: 'Short', padrao: '#3b6fb0', opcoes: ['#3b6fb0', '#2b2b2b', '#a8321f', '#e8e8e8', '#e3b23c'] }
    },
    pecas: {
      // o cós: a cintura da roupa (a camisa pode ir por dentro)
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 1 } },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 } },
      pernaDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 } }
    }
  },

  saia: {
    nome: 'Saia',
    guia: 'roupas',
    tipo: 'saia',
    etiquetas: ['saia', 'casual'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Saia', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#a8321f', '#405684', '#e07aa0', '#c9b48a'] }
    },
    pecas: {
      // o cós: a cintura da roupa (a camisa pode ir por dentro)
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: { cobre: 'A' },
      pernaEsq: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 4 },
        niveis: {
          '0': {
            x: 30, y: 46,
            linhas: [
              'A4Z0Z0Z0Z0Z0Z0',   // linha 46
              'A4Z0Z0Z0Z0Z0Z0',   // linha 47
              'A4Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '1': {
            x: 30, y: 46,
            linhas: [
              'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 46
              'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 47
              'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '2': {
            x: 30, y: 46,
            linhas: [
              'A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 46
              'A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 47
              'A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2A2A2Z0'    // linha 49
            ]
          },
          '-2': {
            x: 30, y: 46,
            linhas: [
              'A4Z0Z0Z0Z0Z0Z0',   // linha 46
              'A4Z0Z0Z0Z0Z0Z0',   // linha 47
              'Z0A4Z0Z0Z0Z0Z0',   // linha 48
              'Z0A2A2A2A2A2Z0'    // linha 49
            ]
          },
          '-1': {
            x: 30, y: 46,
            linhas: [
              'A4Z0Z0Z0Z0Z0Z0',   // linha 46
              'A4Z0Z0Z0Z0Z0Z0',   // linha 47
              'A4Z0Z0Z0Z0Z0Z0',   // linha 48
              'A2A2A2A2A2A2Z0'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '-2': {
              x: 30, y: 45,
              linhas: [
                'A4A4A4A4A3',   // linha 45
                'A4A4A4A4A3',   // linha 46
                'A4A4A4A4A3',   // linha 47
                'A2A2A2A2A2'    // linha 48
              ]
            },
            '-1': {
              x: 30, y: 45,
              linhas: [
                'A4A4A4A4A4A3',   // linha 45
                'A4A4A4A4A4A3',   // linha 46
                'A4A4A4A4A4A3',   // linha 47
                'A2A2A2A2A2A2'    // linha 48
              ]
            },
            '0': {
              x: 30, y: 45,
              linhas: [
                'A4A4A4A4A4A3Z0',   // linha 45
                'A4A4A4A4A4A4A3',   // linha 46
                'A4A4A4A4A4A4A3',   // linha 47
                'A2A2A2A2A2A2A2'    // linha 48
              ]
            },
            '1': {
              x: 30, y: 45,
              linhas: [
                'A4A4A4A4A4A4A3Z0',   // linha 45
                'A4A4A4A4A4A4A4A3',   // linha 46
                'A4A4A4A4A4A4A4A3',   // linha 47
                'A2A2A2A2A2A2A2A2'    // linha 48
              ]
            },
            '2': {
              x: 30, y: 46,
              linhas: [
                'A4A4A4A4A4A4A4A4A3',   // linha 46
                'A4A4A4A4A4A4A4A4A3',   // linha 47
                'A4A4A4A4A4A4A4A4A3',   // linha 48
                'A2A2A2A2A2A2A2A2A2'    // linha 49
              ]
            }
          }
        } }
      },
      pernaDir: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 4 },
        niveis: {
          '0': {
            x: 23, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4',   // linha 46
              'Z0Z0Z0Z0Z0Z0A4',   // linha 47
              'Z0Z0Z0Z0Z0Z0A4',   // linha 48
              'A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '1': {
            x: 22, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 46
              'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 48
              'A2A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '2': {
            x: 21, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 46
              'Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 48
              'Z0A2A2A2A2A2A2A2A2'    // linha 49
            ]
          },
          '-2': {
            x: 24, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0A4',   // linha 46
              'Z0Z0Z0Z0Z0A4',   // linha 47
              'Z0Z0Z0Z0A4Z0',   // linha 48
              'A2A2A2A2A2Z0'    // linha 49
            ]
          },
          '-1': {
            x: 23, y: 46,
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4',   // linha 46
              'Z0Z0Z0Z0Z0Z0A4',   // linha 47
              'Z0Z0Z0Z0Z0A4Z0',   // linha 48
              'A2A2A2A2A2A2Z0'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '-2': {
              x: 25, y: 45,
              linhas: [
                'A4A5A5A5A4',   // linha 45
                'A4A5A5A5A4',   // linha 46
                'A4A5A5A5A4',   // linha 47
                'A2A2A2A2A2'    // linha 48
              ]
            },
            '-1': {
              x: 24, y: 45,
              linhas: [
                'A4A5A5A5A5A4',   // linha 45
                'A4A5A5A5A5A4',   // linha 46
                'A4A5A5A5A5A4',   // linha 47
                'A2A2A2A2A2A2'    // linha 48
              ]
            },
            '0': {
              x: 23, y: 45,
              linhas: [
                'Z0A4A5A5A5A5A4',   // linha 45
                'A4A5A5A5A5A5A4',   // linha 46
                'A4A5A5A5A5A5A4',   // linha 47
                'A2A2A2A2A2A2A2'    // linha 48
              ]
            },
            '1': {
              x: 22, y: 45,
              linhas: [
                'Z0A4A5A5A5A5A5A4',   // linha 45
                'A4A5A5A5A5A5A5A4',   // linha 46
                'A4A5A5A5A5A5A5A4',   // linha 47
                'A2A2A2A2A2A2A2A2'    // linha 48
              ]
            },
            '2': {
              x: 21, y: 46,
              linhas: [
                'A4A5A5A5A5A5A5A5A4',   // linha 46
                'A4A5A5A5A5A5A5A5A4',   // linha 47
                'A4A5A5A5A5A5A5A5A4',   // linha 48
                'A2A2A2A2A2A2A2A2A2'    // linha 49
              ]
            }
          }
        } }
      }
    }
  },

  macacao: {
    nome: 'Macacão',
    guia: 'roupas',
    tipo: 'macacao',
    etiquetas: ['macacão', 'trabalho', 'jardineira'],
    cores: {
      A: { rotulo: 'Macacão', padrao: '#a8321f', opcoes: ['#a8321f', '#405684', '#4f7a3a', '#c2a36b', '#2b2b2b'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      abdomen: { cobre: 'A' },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A' },
      pernaDir: { cobre: 'A' }
    }
  },

  casaco: {
    nome: 'Casaco',
    guia: 'roupas',
    tipo: 'casaco',
    etiquetas: ['casaco', 'jaqueta', 'inverno', 'frio'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Casaco', padrao: '#6b5440', opcoes: ['#6b5440', '#2b2b2b', '#405684', '#4f7a3a', '#a8321f'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'v' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } }
    }
  },

  colete: {
    nome: 'Colete',
    guia: 'roupas',
    tipo: 'colete',
    etiquetas: ['colete', 'social'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Colete', padrao: '#4f7a3a', opcoes: ['#4f7a3a', '#2b2b2b', '#6b5440', '#8a8f96'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'v' },
      abdomen: { cobre: 'A' }
    }
  },

  // formato próprio: um retângulo ATRÁS do corpo (z: 0.5), desenhado em cada nível do peito
  /*capa: {
    nome: 'Capa',
    guia: 'roupas',
    tipo: 'capa',
    etiquetas: ['capa', 'herói', 'fantasia'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Capa', padrao: '#8b1e2d', opcoes: ['#8b1e2d', '#2b2b2b', '#2f5fa8', '#4f7a3a', '#e3b23c'] }
    },
    pecas: {
      peito: {
        z: 0.5,
        niveis: {
          '0': {
            x: 19, y: 31,
            linhas: [
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
            ]
          },
          '1': {
            x: 18, y: 31,
            linhas: [
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
            ]
          },
          '2': {
            x: 18, y: 30,
            linhas: [
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 30
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
            ]
          },
          '-2': {
            x: 21, y: 31,
            linhas: [
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
              'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
              'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 20, y: 31,
              linhas: [
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 31
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 32
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 33
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 34
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 35
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 36
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 37
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 38
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 39
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 40
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 41
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 42
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 43
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 44
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 45
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 46
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 47
                'A3A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A3',   // linha 48
                'A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3'    // linha 49
              ]
            }
          }
        } }
      }
    }
  },*/

  // camada interna: o tênis e o sapato ficam por cima
  meia: {
    nome: 'Meia',
    guia: 'roupas',
    tipo: 'meia',
    etiquetas: ['meia', 'pés'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Meia', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#a8321f', '#2f5fa8'] }
    },
    pecas: {
      peEsq: { cobre: 'A' },
      peDir: { cobre: 'A' },
      pernaEsq: { cobre: 'A', faixa: { de: 'baixo', linhas: 1 } },
      pernaDir: { cobre: 'A', faixa: { de: 'baixo', linhas: 1 } }
    }
  },

  tenisEdu: {
    nome: 'Tênis casual',
    guia: 'roupas',
    tipo: 'tenis',
    etiquetas: ['tênis', 'sapato', 'calçado', 'edu', 'casual'],
    cores: {
      A: { rotulo: 'Tênis', padrao: '#181425', opcoes: ['#181425', '#ffffff', '#a8321f', '#2f5fa8', '#6b5440'] }
    },
    pecas: {
      peEsq: { cobre: 'A' },
      peDir: { cobre: 'A' }
    }
  },

  tenis2: {
    nome: 'Tênis casual',
    guia: 'roupas',
    tipo: 'tenis',
    etiquetas: ['tênis', 'sapato', 'calçado', 'edu', 'casual'],
    cores: { A: { rotulo: 'Tênis', padrao: '#181425', opcoes: ['#181425', '#ffffff', '#a8321f', '#2f5fa8', '#6b5440'] } },
    pecas: {
      peEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 30, y: 51,
            linhas: [
              'Z0Z0A2A2A2A2Z0Z0',   // linha 51
              'A2A2A2A2A2A2A2A2',   // linha 52
              'A2A2A2A2A2A7A7A2'    // linha 53
            ]
          }
        }
      },
      peDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 51,
            linhas: [
              'Z0A3A3A3A3Z0',   // linha 51
              'A3A3A3A3A3A3',   // linha 52
              'A3A3A7A7A3A3'    // linha 53
            ]
          }
        }
      }
    }
  },

  sapato: {
    nome: 'Sapato',
    guia: 'roupas',
    tipo: 'sapato',
    etiquetas: ['sapato', 'calçado', 'social'],
    cores: {
      A: { rotulo: 'Sapato', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#2b2b2b', '#6b5440', '#8b1e2d'] }
    },
    pecas: {
      peEsq: { cobre: 'A' },
      peDir: { cobre: 'A' }
    }
  },

  camisetaDW: {
    nome: 'Camiseta DW',
    guia: 'roupas',
    tipo: 'camiseta',
    etiquetas: ['camiseta', 'dw', 'logo', 'monograma', 'estampa'],
    cores: {
      A: { rotulo: 'Camiseta', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#847e87', '#a8321f', '#4f7a3a', '#e3b23c'] },
      B: { rotulo: 'Estampa', padrao: '#3a3a3f', opcoes: ['#3a3a3f', '#f2f2f2', '#a8321f', '#e3b23c'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } },
      bracoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } },
      estampa: {   // o monograma DW, preso no peito: serve em todos os corpos
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 26, y: 34,
            ancoras: { 1: [32, 30] },
            linhas: [
              'B4B4B4Z0Z0B3Z0Z0Z0B3',   // linha 34
              'B4Z0Z0B4Z0B3Z0Z0Z0B3',   // linha 35
              'B4Z0Z0B4Z0B3Z0B3Z0B3',   // linha 36
              'B4Z0Z0B4Z0B3B3B3B3B3',   // linha 37
              'B4B4B4Z0Z0Z0B3Z0B3Z0'    // linha 38
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  camisetaListrada: {
    nome: 'Camiseta listrada',
    guia: 'roupas',
    tipo: 'camiseta',
    etiquetas: ['camiseta', 'listras', 'listrada', 'marinheiro'],
    listras: { de: 34, ate: 43, cada: 3 },   // as listras não engrossam nem somem com a altura
    cores: {
      A: { rotulo: 'Camiseta', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#e3b23c', '#e07aa0'] },
      B: { rotulo: 'Listras', padrao: '#a8321f', opcoes: ['#a8321f', '#2f5fa8', '#2b2b2b', '#4f7a3a', '#f2f2f2'] }
    },
    pecas: {
      peito: {
        cobre: 'A', gola: 'redonda',
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0A3A2A2Z0',   // linha 31
              'B5A5A5A3A3Z0Z0Z0Z0Z0A3A3A3A3A2',   // linha 32
              'B6B5A5A5A5A3A3A3A3A3A4A4A3B3B2',   // linha 33
              'B5B5B5B5A5A5A5A5A5A4A4B4B3B3A3',   // linha 34
              'A5A4B4B5B6B6B6B5B5B5B5B4B3A2A3',   // linha 35
              'B4A3A4A5B5B5B5B5B5B5B4A4A3A2B3',   // linha 36
              'A4A2B3B4A5A5A5A5A5A5A4A4B3A2A3',   // linha 37
              'Z0A2B3B4B6B6B6B5B5B5B5B4B3A2Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2A2Z0Z0',   // linha 31
              'B5A5A5A3A3A3Z0Z0Z0Z0Z0A3A3A3A3A2Z0',   // linha 32
              'B6B5A5A5A5A5A3A3A3A3A3A4A4A3B3B3B2',   // linha 33
              'B5B5B5B5B5A5A5A5A5A5A4A4B4B3B3B3A3',   // linha 34
              'A5A4B4B5B5B6B6B6B5B5B5B5B4B3A2A2A3',   // linha 35
              'B4A3A4A5A5B5B5B5B5B5B5B4A4A3A2A2B3',   // linha 36
              'A4A2B3B4B4A5A5A5A5A5A5A4A4B3A2A2A3',   // linha 37
              'Z0A2B3B4B4B6B6B6B5B5B5B5B4B3B3A2Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A5A5A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2A2A2Z0',   // linha 31
              'B5A5A5A5A3A3A3Z0Z0Z0Z0Z0A3A3A3A3A3A2',   // linha 32
              'B6B5A5A5A5A5A5A3A3A3A3A3A4A4A3B3B3B2',   // linha 33
              'B5B5B5B5B5A5A5A5A5A5A5A4A4B4B3B3B3A3',   // linha 34
              'A5A4B4B4B5B6B6B6B6B5B5B5B5B4B3A2A2A3',   // linha 35
              'B4A3A4A4A5B5B5B5B5B5B5B5B4A4A3A2A2B3',   // linha 36
              'A4A2B3B3B4A5A5A5A5A5A5A5A4A4B3A2A2A3',   // linha 37
              'Z0A2B3B4B4B6B6B6B6B5B5B5B5B4B3B3A2Z0'    // linha 38
            ]
          },
          '-2': {
            x: 24, y: 30,
            linhas: [
              'Z0Z0A3A3A3A3Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0A5A5Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 31
              'Z0B5A5A3Z0Z0Z0Z0Z0A3A3Z0',   // linha 32
              'B6B5A5A5A3A3A3A3A3A4A4B2',   // linha 33
              'B5B5B5A5A5A5A5A5A4A4B4A3',   // linha 34
              'A5A4B4B6B6B6B5B5B5B5B4A3',   // linha 35
              'B4A3A4B5B5B5B5B5B5B4A4B3',   // linha 36
              'Z0A4A2B4A5A5A5A5A5A4A4A3',   // linha 37
              'Z0Z0A2B3B6B6B5B5B5B5B4A2'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A5A5A3Z0Z0Z0Z0Z0Z0Z0A3A2Z0',   // linha 31
              'B5A5A5A3Z0Z0Z0Z0Z0A3A3A3A2',   // linha 32
              'B6B5A5A5A3A3A3A3A3A4A4B3B2',   // linha 33
              'B5B5B5A5A5A5A5A5A4A4B4B3A3',   // linha 34
              'A5A4B4B6B6B6B5B5B5B5B4A2A3',   // linha 35
              'B4A3A4B5B5B5B5B5B5B4A4A2B3',   // linha 36
              'A4A2B3A5A5A5A5A5A5A4A4A2A3',   // linha 37
              'Z0A2B3B6B6B6B5B5B5B5B4A2Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A5A5A3Z0Z0Z0Z0Z0Z0Z0A3A2Z0',   // linha 31
                'B5A5A5A3Z0Z0Z0Z0Z0A3A3A3A2',   // linha 32
                'B6B5A5A5A3A3A3A3A3A4A4B3B2',   // linha 33
                'B5B5B5A5A5A5A5A5A4A4B4B3A3',   // linha 34
                'A5A4B4B6B6B6B5B5B5B5B4A2A3',   // linha 35
                'Z0B4A3A5B5B5B5B5B5B4A4A2B3',   // linha 36
                'Z0A4A2B4A5A5A5A5A5A4A4A2A3',   // linha 37
                'Z0Z0A2B3B6B6B5B5B5B5B4Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A5A5A3Z0Z0Z0Z0Z0Z0Z0A3A2Z0Z0Z0',   // linha 31
                'B5A5A5A3Z0Z0Z0Z0Z0A3A3A3A2Z0Z0',   // linha 32
                'B6B5A5A5A3A3A3A3A3A4A4A3B3B2Z0',   // linha 33
                'B5B5B5A5A5A5A5A5A4A4B4B3B3B3A3',   // linha 34
                'A5A4B4B6B6B6B5B5B5B5B4B3A2A2A3',   // linha 35
                'B4A3A4B5B5B5B5B5B5B4A4A3A2A2B3',   // linha 36
                'A4A2B3A5A5A5A5A5A5A4A4B3A2A2A3',   // linha 37
                'Z0A2B3B6B6B6B5B5B5B5B4B3B3A2Z0',   // linha 38
                'Z0Z0Z0A2A6A6A5A5Z0A5A4A2Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 23, y: 30,
              linhas: [
                'Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'Z0A5A5A3Z0Z0Z0Z0Z0Z0Z0A3A2A2Z0Z0',   // linha 31
                'B5A5A5A3A3Z0Z0Z0Z0Z0A3A3A3A3A2Z0',   // linha 32
                'A5A5A5A3A3Z0Z0Z0Z0Z0A3A3A3A3A3A2',   // linha 33
                'B6B5A5A5A5A3A3A3A3A3A4A4A3B3B3B2',   // linha 34
                'B5B5B5B5A5A5A5A5A5A4A4B4B3B3B3A3',   // linha 35
                'A5A4B4B5B6B6B6B5B5B5B5B4B3A2A2A3',   // linha 36
                'B4A3A4A5B5B5B5B5B5B5B4A4A3A2A2B3',   // linha 37
                'Z0A3A3A4A5A5A5A5A5A5A4A4A3A2A2A2',   // linha 38
                'Z0Z0A4A2B4B5B5B5B5B5B4B4B3A2A3Z0',   // linha 39
                'Z0Z0Z0A2B3B6B6B5B5B5B5B4B3A2Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A3A3A3A3A3Z0Z0Z0Z0Z0Z0',   // linha 30
                'A5A5Z0Z0Z0Z0Z0Z0Z0A3A2',   // linha 31
                'B5A5A3Z0Z0Z0Z0Z0A3A3A2',   // linha 32
                'B6B5A5A3A3A3A3A3A4A4B2',   // linha 33
                'B5B5B5A5A5A5A5A4A4B4A3',   // linha 34
                'A5A4B5B6B6B5B5B5B5B4A3',   // linha 35
                'Z0B4A3B5B5B5B5B5B4A4B3',   // linha 36
                'Z0Z0A4A5A5A5A5A5A4A4Z0',   // linha 37
                'Z0Z0A2B6B6B5B5B5B5Z0Z0'    // linha 38
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A5A5Z0Z0Z0Z0Z0Z0Z0A3A2Z0',   // linha 31
                'B5A5A3Z0Z0Z0Z0Z0A3A3A2Z0',   // linha 32
                'B6B5A5A3A3A3A3A3A4A4B2Z0',   // linha 33
                'B5B5B5A5A5A5A5A4A4B4B3A3',   // linha 34
                'A5A4B5B6B6B5B5B5B5B4A2A3',   // linha 35
                'B4A3A5B5B5B5B5B5B4A4A2B3',   // linha 36
                'Z0A4A2A5A5A5A5A5A4A4A3Z0',   // linha 37
                'Z0Z0A2B6B6B5B5B5B5Z0Z0Z0'    // linha 38
              ]
            }
          }
        } }
      },
      ombroEsq: {
        cobre: 'A'
      },
      ombroDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0A6',   // linha 31
              'Z0A6B6',   // linha 32
              'A4A6B6',   // linha 33
              'A4A6A5',   // linha 34
              'B6B5A5'    // linha 35
            ]
          },
          '1': {
            x: 19, y: 31,
            linhas: [
              'Z0Z0A6A6',   // linha 31
              'Z0A6B6B6',   // linha 32
              'A4A6B6B6',   // linha 33
              'A4A6A5A5',   // linha 34
              'B6B5A5A5'    // linha 35
            ]
          },
          '2': {
            x: 19, y: 31,
            linhas: [
              'Z0A6A6Z0',   // linha 31
              'A6B6B6B6',   // linha 32
              'A4A6B6B6',   // linha 33
              'A4A6A5A5',   // linha 34
              'B6B5A5A5'    // linha 35
            ]
          },
          '-2': {
            x: 21, y: 32,
            linhas: [
              'Z0A6',   // linha 32
              'Z0A4',   // linha 33
              'A4A5',   // linha 34
              'B6A5',   // linha 35
              'B6A5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0Z0A6',   // linha 31
              'Z0Z0A6Z0',   // linha 32
              'Z0A4B6Z0',   // linha 33
              'A4A6A5Z0',   // linha 34
              'B6B5A5Z0'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 31,
              linhas: [
                'Z0Z0A6',   // linha 31
                'Z0A6Z0',   // linha 32
                'A4B6Z0',   // linha 33
                'A4A5Z0',   // linha 34
                'B6A5Z0'    // linha 35
              ]
            },
            '1': {
              x: 20, y: 31,
              linhas: [
                'Z0Z0A6',   // linha 31
                'Z0A6B6',   // linha 32
                'A4A6B6',   // linha 33
                'A4A6A5',   // linha 34
                'B6B5A5'    // linha 35
              ]
            },
            '2': {
              x: 19, y: 31,
              linhas: [
                'Z0Z0Z0A6',   // linha 31
                'Z0A6B6B6',   // linha 32
                'A4A6B6B6',   // linha 33
                'A4A6A5A5',   // linha 34
                'B6B5A5A5'    // linha 35
              ]
            },
            '-2': {
              x: 23, y: 32,
              linhas: [
                'A6',   // linha 32
                'A4',   // linha 33
                'A4',   // linha 34
                'B6'    // linha 35
              ]
            },
            '-1': {
              x: 23, y: 31,
              linhas: [
                'Z0A6',   // linha 31
                'A6Z0',   // linha 32
                'A4Z0',   // linha 33
                'A4Z0',   // linha 34
                'B6Z0'    // linha 35
              ]
            }
          }
        } }
      },
      abdomen: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 39,
            linhas: [
              'A2A3A4B5B5B5B5B5B5B4A4A3',   // linha 39
              'A2B3B4A4A4A4A4A4A4A4A4B3',   // linha 40
              'A2B3B4B5B5B5B5B5B5B4B4B3',   // linha 41
              'A2A2A4B4B4B4B4B4B4B4A3A3',   // linha 42
              'A2A2A3A4A4A4A4A4A3A3A3A2',   // linha 43
              'A2Z0A2A2A2A2A2A2A2A2A2Z0'    // linha 44
            ]
          },
          '1': {
            x: 22, y: 39,
            linhas: [
              'Z0A2A3A4A4B5B5B5B5B5B5B4A4A4A3Z0',   // linha 39
              'A2B3B4B4A4A4A4A4A4A4A4A4A4A4B3B3',   // linha 40
              'A2B3B4B4B5B5B5B5B5B5B5B4B4B4B3B3',   // linha 41
              'A2A2A4A4B4B4B4B4B4B4B4B4A3A3A3A3',   // linha 42
              'A2A2A3A3A4A4A4A4A4A4A3A3A3A3A2A2',   // linha 43
              'A2Z0A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 44
              'Z0A2Z0A2A2A2A2A2A2A2A2A2A2A2Z0Z0'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 39,
            linhas: [
              'Z0A2A3A4A4B5B5B5B5B5B5B5B4A4A4A4A3A3',   // linha 39
              'A2B3B4B4B4A4A4A4A4A4A4A4A4A4A4A4B3B3',   // linha 40
              'A2A2A4A4A4A4A4A4A4A4A4A4A4A4A4A4A4A4',   // linha 41
              'A2B3B4B4B4B5B5B5B5B5B5B5B4B4B4B4B3B3',   // linha 42
              'A2A2A4A4A4B4B4B4B4B4B4B4B4A3A3A3A3A3',   // linha 43
              'A2A2A4A4A4A4A4A4A4A4A4A4A3A3A3A3A3A3',   // linha 44
              'Z0A2A2A3A3A4A4A4A4A4A4A3A3A3A3A2A2Z0',   // linha 45
              'Z0Z0A2Z0A2A2A2A2A2A2A2A2A2A2A2Z0Z0Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 39,
            linhas: [
              'A2A3B5B5B5B5B5B5B4A4',   // linha 39
              'Z0A2B3A4A4A4A4A4A4Z0',   // linha 40
              'Z0A2B3B5B5B5B5B5B4Z0',   // linha 41
              'Z0A2A2B4B4B4B4B4B4Z0',   // linha 42
              'Z0A2A2A4A4A4A4A3A3Z0',   // linha 43
              'Z0Z0Z0A2A2A2A2A2Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 39,
            linhas: [
              'A2A3B5B5B5B5B5B5B4A4',   // linha 39
              'A2B3A4A4A4A4A4A4A4A4',   // linha 40
              'A2B3B5B5B5B5B5B5B4B4',   // linha 41
              'A2A2B4B4B4B4B4B4B4A3',   // linha 42
              'A2A2A4A4A4A4A4A3A3A3',   // linha 43
              'Z0Z0Z0A2A2A2A2A2A2Z0'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 25, y: 39,
              linhas: [
                'Z0A2A3B5B5B5B5B5B4Z0',   // linha 39
                'Z0Z0A2A4A4A4A4A4A4Z0',   // linha 40
                'Z0A2B3B5B5B5B5B5B4Z0',   // linha 41
                'Z0A2A2B4B4B4B4B4B4A3',   // linha 42
                'A2A2A4A4A4A4A4A3A3A3'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 39,
              linhas: [
                'Z0A2A3B5B5B5B5B5B5B4A4Z0',   // linha 39
                'Z0A2B3A4A4A4A4A4A4A4A4Z0',   // linha 40
                'Z0A2B3B5B5B5B5B5B5B4B4B3',   // linha 41
                'A2A2A4B4B4B4B4B4B4B4A3A3',   // linha 42
                'A2A2A3A4A4A4A4A4A3A3A3A2',   // linha 43
                'Z0A2Z0A2A2A2A2A2A2A2A2Z0'    // linha 44
              ]
            },
            '2': {
              x: 23, y: 39,
              linhas: [
                'Z0A2A3A4B5B5B5B5B5B5B4A4A3Z0',   // linha 39
                'A2B3B4B4A4A4A4A4A4A4A4A4A4B3',   // linha 40
                'A2A2A4A4A4A4A4A4A4A4A4A4A4A4',   // linha 41
                'A2B3B4B4B5B5B5B5B5B5B4B4B4B3',   // linha 42
                'A2A2A4A4B4B4B4B4B4B4B4A3A3A3',   // linha 43
                'A2A2A4A4A4A4A4A4A4A4A3A3A3A3',   // linha 44
                'Z0A2A2A3A4A4A4A4A4A3A3A3A2Z0',   // linha 45
                'Z0Z0A2Z0A2A2A2A2A2A2A2A2Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 27, y: 39,
              linhas: [
                'A2B5B5B5B5B5B4',   // linha 39
                'Z0A4A4A4A4A4Z0',   // linha 40
                'A2B5B5B5B5B5B4',   // linha 41
                'A2B4B4B4B4B4B4',   // linha 42
                'A2A4A4A4A4A3A3'    // linha 43
              ]
            },
            '-1': {
              x: 26, y: 39,
              linhas: [
                'Z0A2B5B5B5B5B5B4Z0',   // linha 39
                'Z0A2A4A4A4A4A4A4Z0',   // linha 40
                'A2B3B5B5B5B5B5B4B4',   // linha 41
                'A2A2B4B4B4B4B4B4A3',   // linha 42
                'A2A2A4A4A4A4A3A3A3'    // linha 43
              ]
            }
          }
        } }
      },
      bracoEsq: {
        cobre: 'A', faixa: { de: 'cima', linhas: 2 },
        niveis: {
          '0': {
            x: 38, y: 35,
            linhas: [
              'B2',   // linha 35
              'A3'    // linha 36
            ]
          },
          '1': {
            x: 38, y: 35,
            linhas: [
              'B2',   // linha 35
              'A3'    // linha 36
            ]
          },
          '-2': {
            x: 37, y: 35,
            linhas: [
              'B2',   // linha 35
              'A3'    // linha 36
            ]
          },
          '-1': {
            x: 38, y: 35,
            linhas: [
              'B2',   // linha 35
              'A3'    // linha 36
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 37, y: 35,
              linhas: [
                'B2',   // linha 35
                'A3'    // linha 36
              ]
            },
            '1': {
              x: 38, y: 35,
              linhas: [
                'B2',   // linha 35
                'A3'    // linha 36
              ]
            },
            '2': {
              x: 39, y: 35,
              linhas: [
                'B2',   // linha 35
                'A3'    // linha 36
              ]
            },
            '-2': {
              x: 36, y: 35,
              linhas: [
                'B2',   // linha 35
                'A3'    // linha 36
              ]
            },
            '-1': {
              x: 36, y: 35,
              linhas: [
                'B2',   // linha 35
                'A3'    // linha 36
              ]
            }
          }
        } }
      },
      bracoDir: {
        cobre: 'A', faixa: { de: 'cima', linhas: 2 },
        niveis: {
          '0': {
            x: 20, y: 36,
            linhas: [
              'A6A5B5'    // linha 36
            ]
          },
          '1': {
            x: 20, y: 36,
            linhas: [
              'A6A5B5'    // linha 36
            ]
          },
          '2': {
            x: 20, y: 34,
            linhas: [
              'A6'    // linha 34
            ]
          },
          '-2': {
            x: 20, y: 36,
            linhas: [
              'A6B5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 36,
            linhas: [
              'A6A5B5'    // linha 36
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 36,
              linhas: [
                'A6B5'    // linha 36
              ]
            },
            '1': {
              x: 20, y: 36,
              linhas: [
                'A6A5B5'    // linha 36
              ]
            },
            '2': {
              x: 19, y: 36,
              linhas: [
                'A6A5B5B5'    // linha 36
              ]
            },
            '-2': {
              x: 23, y: 36,
              linhas: [
                'A6'    // linha 36
              ]
            },
            '-1': {
              x: 23, y: 36,
              linhas: [
                'A6'    // linha 36
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  camisaSocial: {
    nome: 'Camisa social',
    guia: 'roupas',
    tipo: 'camisa',
    etiquetas: ['camisa', 'social', 'botões', 'formal', 'manga longa'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Camisa', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#a9c4e6', '#e6b8c4', '#2b2b2b', '#c9b48a'] },
      B: { rotulo: 'Botões', padrao: '#8a8f96', opcoes: ['#8a8f96', '#2b2b2b', '#c9a14a'] }
    },
    pecas: {
      peito: {
        cobre: 'A', gola: 'colarinho',
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A4A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A4A6A5A4A4Z0Z0Z0Z0A4A4A3A3Z0',   // linha 31
              'A5A5A3A6A6A5A3Z0Z0A4A5A4A3A3A2',   // linha 32
              'A5A5A5A4A6A3A4A3A4A3A5A3A4A3A3',   // linha 33
              'A5A5A5A5A4A4A5A4A4A4A4A4A4A3A3',   // linha 34
              'A5A4A5A5A5A5A5A5A5A5A5A4A4A2A3',   // linha 35
              'A5A4A5A5A5A5A5A5A5A5A5A5A4A2A3',   // linha 36
              'A4A3A4A5A5A5A5A5A5A5A5A5A4A2A3',   // linha 37
              'Z0A3A4A5A5A5A5A5A5A5A5A5A4A2Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A4A6A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A4A6A5A5A4A4Z0Z0Z0Z0A4A4A3A3Z0Z0',   // linha 31
              'A5A5A3A6A6A6A5A3Z0Z0A4A5A4A3A3A2Z0',   // linha 32
              'A5A5A5A4A4A6A3A4A3A4A3A5A3A4A3A3A3',   // linha 33
              'A5A5A5A5A5A4A4A5A4A4A4A4A4A4A3A3A3',   // linha 34
              'A5A4A5A5A5A5A5A5A5A5A5A5A4A4A2A2A3',   // linha 35
              'A5A4A5A5A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 36
              'A4A3A4A5A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 37
              'Z0A3A4A5A5A5A5A5A5A5A5A5A5A4A4A2Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A4A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A4A6A6A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A4A6A6A5A4A4A4Z0Z0Z0Z0A4A4A3A3A3Z0',   // linha 31
              'A5A5A3A3A6A6A6A5A3Z0Z0A4A5A4A3A3A3A2',   // linha 32
              'A5A5A5A5A4A6A6A3A4A3A4A3A5A3A4A3A3A3',   // linha 33
              'A5A5A5A5A5A3A4A4A5A4A4A4A4A4A4A3A3A3',   // linha 34
              'A5A4A5A5A5A5A5A5A5A5A5A5A5A4A4A2A2A3',   // linha 35
              'A5A4A5A5A5A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 36
              'A4A3A4A5A5A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 37
              'Z0A3A4A5A5A5A5A5A5A5A5A5A5A5A4A4A2Z0'    // linha 38
            ]
          },
          '-2': {
            x: 24, y: 30,
            linhas: [
              'Z0Z0A4A6A6A6Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0A6A4A5A4Z0Z0Z0Z0A4A4Z0',   // linha 31
              'Z0A5A5A6A5A3Z0Z0A4A5A4Z0',   // linha 32
              'A5A5A5A6A3A4A3A4A3A5A3A3',   // linha 33
              'A5A5A5A4A4A5A4A4A4A3A4A3',   // linha 34
              'A5A4A5A5A5A5A5A5A5A5A4A3',   // linha 35
              'A5A4A5A5A5A5A5A5A5A5A5A3',   // linha 36
              'Z0A4A3A5A5A5A5A5A5A5A5A3',   // linha 37
              'Z0Z0A3A5A5A5A5A5A5A5A5A2'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A4A6A6A6A6Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A4A6A4A4Z0Z0Z0Z0A4A4A3Z0',   // linha 31
              'A5A5A3A6A5A3Z0Z0A4A5A4A3A2',   // linha 32
              'A5A5A5A6A3A4A3A4A3A5A3A3A3',   // linha 33
              'A5A5A5A4A4A5A4A4A4A4A4A3A3',   // linha 34
              'A5A4A5A5A5A5A5A5A5A5A4A2A3',   // linha 35
              'A5A4A5A5A5A5A5A5A5A5A5A2A3',   // linha 36
              'A4A3A4A5A5A5A5A5A5A5A5A2A3',   // linha 37
              'Z0A3A4A5A5A5A5A5A5A5A5A2Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A4A6A6A6A6Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A4A6A4A4Z0Z0Z0Z0A4A4A3Z0',   // linha 31
                'A5A5A3A6A5A3Z0Z0A4A5A4A3A2',   // linha 32
                'A5A5A5A6A3A4A3A4A3A5A3A3A3',   // linha 33
                'A5A5A5A4A4A5A4A4A4A4A4A3A3',   // linha 34
                'A5A4A5A5A5A5A5A5A5A5A4A2A3',   // linha 35
                'Z0A5A4A5A5A5A5A5A5A5A5A2A3',   // linha 36
                'Z0A4A3A5A5A5A5A5A5A5A5A2A3',   // linha 37
                'Z0Z0A3A5A5A5A5A5A5A5A5Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A4A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A4A6A4A4Z0Z0Z0Z0A4A4A3Z0Z0Z0',   // linha 31
                'A5A5A3A6A5A3Z0Z0A4A5A4A3A2Z0Z0',   // linha 32
                'A5A5A5A6A3A4A3A4A3A5A3A4A3A3Z0',   // linha 33
                'A5A5A5A4A4A5A4A4A4A4A4A4A3A3A3',   // linha 34
                'A5A4A5A5A5A5A5A5A5A5A4A4A2A2A3',   // linha 35
                'A5A4A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 36
                'A4A3A4A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 37
                'Z0A3A4A5A5A5A5A5A5A5A5A4A4A2Z0',   // linha 38
                'Z0Z0Z0A3A5A5A5A5Z0A5A5A2Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 23, y: 30,
              linhas: [
                'Z0Z0A4A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'Z0A6A4A6A4A4Z0Z0Z0Z0A4A4A3A3Z0Z0',   // linha 31
                'A5A5A3A6A6A5A3Z0Z0A4A5A4A3A3A2Z0',   // linha 32
                'A5A5A3A6A6A5A3Z0Z0A4A5A4A3A3A3A2',   // linha 33
                'A5A5A5A4A6A4A4A3A3A5A5A4A4A3A3A3',   // linha 34
                'A5A5A5A5A3A4A5A4A4A4A3A4A4A3A3A3',   // linha 35
                'A5A4A5A5A5A5A5A5A5A5A5A4A4A2A2A3',   // linha 36
                'A5A4A5A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 37
                'Z0A5A4A5A5A5A5A5A5A5A5A5A4A2A2A3',   // linha 38
                'Z0Z0A4A3A5A5A5A5A5A5Z0A5A4A2A3Z0',   // linha 39
                'Z0Z0Z0A3A4A4A5A5Z0Z0Z0A5A4A2Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A4A6A6A6A6Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A4A5A4Z0Z0Z0Z0A4A4A3',   // linha 31
                'A5A5A6A5A3Z0Z0A4A5A4A2',   // linha 32
                'A5A5A4A3A4A3A4A3A5A3A3',   // linha 33
                'A5A5A5A4A5A4A4A4A3A4A3',   // linha 34
                'A5A4A5A5A5A5A5A5A5A4A3',   // linha 35
                'Z0A5A4A5A5A5A5A5A5A5A3',   // linha 36
                'Z0Z0A4A5A5A5A5A5A5A5Z0',   // linha 37
                'Z0Z0A3A5A5A5A5A5A5Z0Z0'    // linha 38
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A4A6A6A6A6Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A4A5A4Z0Z0Z0Z0A4A4A3Z0',   // linha 31
                'A5A5A6A5A3Z0Z0A4A5A4A2Z0',   // linha 32
                'A5A5A4A3A4A3A4A3A5A3A3Z0',   // linha 33
                'A5A5A5A4A5A4A4A4A4A4A3A3',   // linha 34
                'A5A4A5A5A5A5A5A5A5A4A2A3',   // linha 35
                'A5A4A4A5A5A5A5A5A5A5A2A3',   // linha 36
                'Z0A4A3A5A5A5A5A5A5A5A3Z0',   // linha 37
                'Z0Z0A3A5A5A5A5A5A5Z0Z0Z0'    // linha 38
              ]
            }
          }
        } }
      },
      ombroEsq: {
        cobre: 'A'
      },
      ombroDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0A6',   // linha 31
              'Z0A6A6',   // linha 32
              'A6A6A5',   // linha 33
              'A6A5A5',   // linha 34
              'A6A5A5'    // linha 35
            ]
          },
          '1': {
            x: 19, y: 31,
            linhas: [
              'Z0Z0A6A6',   // linha 31
              'Z0A6A6A6',   // linha 32
              'A6A6A5A5',   // linha 33
              'A6A5A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '2': {
            x: 19, y: 31,
            linhas: [
              'Z0A6A6Z0',   // linha 31
              'A6A6A6A6',   // linha 32
              'A6A6A5A5',   // linha 33
              'A6A5A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '-2': {
            x: 21, y: 32,
            linhas: [
              'Z0A6',   // linha 32
              'Z0A6',   // linha 33
              'A6A5',   // linha 34
              'A6A5',   // linha 35
              'A6A5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0Z0A6',   // linha 31
              'Z0Z0A6Z0',   // linha 32
              'Z0A6A5Z0',   // linha 33
              'A6A5A5Z0',   // linha 34
              'A6A5A5Z0'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 31,
              linhas: [
                'Z0Z0A6',   // linha 31
                'Z0A6Z0',   // linha 32
                'A6A5Z0',   // linha 33
                'A6A5Z0',   // linha 34
                'A6A5Z0'    // linha 35
              ]
            },
            '1': {
              x: 20, y: 31,
              linhas: [
                'Z0Z0A6',   // linha 31
                'Z0A6A6',   // linha 32
                'A6A6A5',   // linha 33
                'A6A5A5',   // linha 34
                'A6A5A5'    // linha 35
              ]
            },
            '2': {
              x: 19, y: 31,
              linhas: [
                'Z0Z0Z0A6',   // linha 31
                'Z0A6A6A6',   // linha 32
                'A6A6A5A5',   // linha 33
                'A6A5A5A5',   // linha 34
                'A6A5A5A5'    // linha 35
              ]
            },
            '-2': {
              x: 23, y: 32,
              linhas: [
                'A6',   // linha 32
                'A6',   // linha 33
                'A6',   // linha 34
                'A6'    // linha 35
              ]
            },
            '-1': {
              x: 23, y: 31,
              linhas: [
                'Z0A6',   // linha 31
                'A6Z0',   // linha 32
                'A6Z0',   // linha 33
                'A6Z0',   // linha 34
                'A6Z0'    // linha 35
              ]
            }
          }
        } }
      },
      abdomen: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 39,
            linhas: [
              'A3A4A5A4A5A5A5A5A5A5A4A4',   // linha 39
              'A3A4A5A5A5A5A5A5A5A5A5A4',   // linha 40
              'A3A4A5A5A5A5A5A5A5A5A5A4',   // linha 41
              'A4A4A5A5A5A5A5A5A5A5A5A4',   // linha 42
              'A4A4A5A5A5A5A5A5A5A5A5A4',   // linha 43
              'A3A3A4A5A5A5A4A4A5A5A4A3'    // linha 44
            ]
          },
          '1': {
            x: 22, y: 39,
            linhas: [
              'Z0A3A4A5A5A4A5A5A5A5A5A5A4A4A4Z0',   // linha 39
              'A3A4A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 40
              'A3A4A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 41
              'A4A4A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 42
              'A4A4A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 43
              'A3A3A4A4A5A5A5A5A4A4A5A5A4A4A3A3',   // linha 44
              'Z0A3A3A4A4A5A5A5A4A4A5A5A4A4A3Z0'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 39,
            linhas: [
              'Z0A3A4A5A5A4A4A5A5A5A5A5A5A4A4A4A4A4',   // linha 39
              'A3A4A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 40
              'A3A4A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 41
              'A3A4A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 42
              'A4A4A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 43
              'A4A4A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4',   // linha 44
              'Z0A4A4A5A5A5A5A5A5A5A5A5A5A5A5A4A4Z0',   // linha 45
              'Z0Z0A3A3A4A4A5A5A5A4A4A5A5A4A4A3Z0Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 39,
            linhas: [
              'A3A4A4A5A5A5A5A5A5A4',   // linha 39
              'Z0A3A4A5A5A5A5A5A5Z0',   // linha 40
              'Z0A3A4A5A5A5A5A5A5Z0',   // linha 41
              'Z0A4A4A5A5A5A5A5A5Z0',   // linha 42
              'Z0A4A4A5A5A5A5A5A5Z0',   // linha 43
              'Z0Z0Z0A5A5A4A4A5Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 39,
            linhas: [
              'A3A4A4A5A5A5A5A5A5A4',   // linha 39
              'A3A4A5A5A5A5A5A5A5A5',   // linha 40
              'A3A4A5A5A5A5A5A5A5A5',   // linha 41
              'A4A4A5A5A5A5A5A5A5A5',   // linha 42
              'A4A4A5A5A5A5A5A5A5A5',   // linha 43
              'Z0Z0Z0A5A5A4A4A5A5Z0'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 25, y: 39,
              linhas: [
                'Z0A3A4A5A5A5A5A5A5Z0',   // linha 39
                'Z0Z0A3A5A5A5A5A5A5Z0',   // linha 40
                'Z0A3A4A5A5A5A5A5A5Z0',   // linha 41
                'Z0A4A4A5A5A5A5A5A5A5',   // linha 42
                'A4A4A5A5A5A5A5A5A5A5'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 39,
              linhas: [
                'Z0A3A4A4A5A5A5A5A5A5A4Z0',   // linha 39
                'Z0A3A4A5A5A5A5A5A5A5A5Z0',   // linha 40
                'Z0A3A4A5A5A5A5A5A5A5A5A4',   // linha 41
                'A4A4A5A5A5A5A5A5A5A5A5A4',   // linha 42
                'A4A4A5A5A5A5A5A5A5A5A5A4',   // linha 43
                'Z0A3A3A5A5A5A4A4A5A5A4Z0'    // linha 44
              ]
            },
            '2': {
              x: 23, y: 39,
              linhas: [
                'Z0A3A4A5A4A5A5A5A5A5A5A4A4Z0',   // linha 39
                'A3A4A5A5A5A5A5A5A5A5A5A5A5A4',   // linha 40
                'A3A4A5A5A5A5A5A5A5A5A5A5A5A4',   // linha 41
                'A3A4A5A5A5A5A5A5A5A5A5A5A5A4',   // linha 42
                'A4A4A5A5A5A5A5A5A5A5A5A5A5A4',   // linha 43
                'A4A4A5A5A5A5A5A5A5A5A5A5A5A4',   // linha 44
                'Z0A4A4A5A5A5A5A5A5A5A5A5A4Z0',   // linha 45
                'Z0Z0A3A3A5A5A5A4A4A5A5A4Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 27, y: 39,
              linhas: [
                'A3A5A5A5A5A5A5',   // linha 39
                'Z0A5A5A5A5A5Z0',   // linha 40
                'A3A5A5A5A5A5A5',   // linha 41
                'A4A5A5A5A5A5A5',   // linha 42
                'A4A5A5A5A5A5A5'    // linha 43
              ]
            },
            '-1': {
              x: 26, y: 39,
              linhas: [
                'Z0A3A5A5A5A5A5A5Z0',   // linha 39
                'Z0A3A5A5A5A5A5A5Z0',   // linha 40
                'A3A4A5A5A5A5A5A5A5',   // linha 41
                'A4A4A5A5A5A5A5A5A5',   // linha 42
                'A4A4A5A5A5A5A5A5A5'    // linha 43
              ]
            }
          }
        } }
      },
      bracoEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A2',   // linha 35
              'Z0Z0A2',   // linha 36
              'Z0Z0A3',   // linha 37
              'Z0A3A3',   // linha 38
              'A2A3A3',   // linha 39
              'A2A2A2',   // linha 40
              'A2A3A3'    // linha 41
            ]
          },
          '1': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0A2',   // linha 35
              'Z0Z0Z0A2',   // linha 36
              'Z0Z0Z0A3',   // linha 37
              'Z0A3A3A3',   // linha 38
              'A2A3A3A3',   // linha 39
              'Z0A2A2A2',   // linha 40
              'Z0A2A3A3'    // linha 41
            ]
          },
          '2': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0Z0A2',   // linha 35
              'Z0Z0Z0Z0A3',   // linha 36
              'Z0Z0A3A3A3',   // linha 37
              'A2A3A3A3Z0',   // linha 38
              'Z0A2A2A2A2',   // linha 39
              'Z0A2A2A2A2',   // linha 40
              'Z0A2A3A3Z0'    // linha 41
            ]
          },
          '-2': {
            x: 36, y: 35,
            linhas: [
              'Z0A2',   // linha 35
              'Z0A2',   // linha 36
              'Z0A3',   // linha 37
              'Z0A3',   // linha 38
              'A2A3',   // linha 39
              'A2A2'    // linha 40
            ]
          },
          '-1': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A2',   // linha 35
              'Z0Z0A2',   // linha 36
              'Z0Z0A3',   // linha 37
              'Z0A3Z0',   // linha 38
              'A2A3Z0',   // linha 39
              'A2A2Z0'    // linha 40
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 36, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A3',   // linha 37
                'Z0A3',   // linha 38
                'A2A3',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '1': {
              x: 37, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A3',   // linha 37
                'A3A3',   // linha 38
                'A2A3',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '2': {
              x: 37, y: 35,
              linhas: [
                'Z0Z0A2',   // linha 35
                'Z0Z0A2',   // linha 36
                'Z0Z0A3',   // linha 37
                'A3A3A3',   // linha 38
                'Z0A2A3',   // linha 39
                'Z0A2A2'    // linha 40
              ]
            },
            '-2': {
              x: 35, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A3',   // linha 37
                'Z0A3',   // linha 38
                'A2A3',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '-1': {
              x: 36, y: 35,
              linhas: [
                'A2Z0',   // linha 35
                'A2Z0',   // linha 36
                'A3Z0',   // linha 37
                'Z0A3',   // linha 38
                'A2A3',   // linha 39
                'A2A2'    // linha 40
              ]
            }
          }
        } }
      },
      bracoDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A4',   // linha 38
              'A5A5A4',   // linha 39
              'A4A4A3',   // linha 40
              'A6A5A4'    // linha 41
            ]
          },
          '1': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5Z0',   // linha 36
              'A5A5A5A5',   // linha 37
              'A5A5A5A4',   // linha 38
              'A5A5A5A4',   // linha 39
              'A4A4A3Z0',   // linha 40
              'A6A5A4Z0'    // linha 41
            ]
          },
          '2': {
            x: 19, y: 34,
            linhas: [
              'Z0A5Z0Z0Z0Z0',   // linha 34
              'A5A5A5A5Z0Z0',   // linha 35
              'A5A5A5A5Z0Z0',   // linha 36
              'A5A5A5A5A4A4',   // linha 37
              'Z0A5A5A5A4Z0',   // linha 38
              'A4A4A4A3A3Z0',   // linha 39
              'A4A4A4A3A3Z0',   // linha 40
              'Z0A6A5A5A4Z0'    // linha 41
            ]
          },
          '-2': {
            x: 20, y: 36,
            linhas: [
              'A5A5',   // linha 36
              'A5A5',   // linha 37
              'A5A4',   // linha 38
              'A5A4',   // linha 39
              'A4A3',   // linha 40
              'A6A4'    // linha 41
            ]
          },
          '-1': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'Z0A5A4',   // linha 38
              'Z0A5A4',   // linha 39
              'Z0A4A3',   // linha 40
              'Z0A6A4'    // linha 41
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 36,
              linhas: [
                'A5A5Z0',   // linha 36
                'A5A5Z0',   // linha 37
                'A5A5A4',   // linha 38
                'A5A5A4',   // linha 39
                'A4A4A3'    // linha 40
              ]
            },
            '1': {
              x: 20, y: 36,
              linhas: [
                'A5A5A5Z0',   // linha 36
                'A5A5A5Z0',   // linha 37
                'A5A5A5A4',   // linha 38
                'Z0A5A5A4',   // linha 39
                'Z0A4A4A3'    // linha 40
              ]
            },
            '2': {
              x: 19, y: 36,
              linhas: [
                'A5A5A5A5Z0',   // linha 36
                'A5A5A5A5Z0',   // linha 37
                'A5A5A5A4A4',   // linha 38
                'Z0A5A5A5A4',   // linha 39
                'Z0A4A4A3Z0'    // linha 40
              ]
            },
            '-2': {
              x: 23, y: 36,
              linhas: [
                'A5Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A4',   // linha 39
                'A4A3'    // linha 40
              ]
            },
            '-1': {
              x: 23, y: 36,
              linhas: [
                'A5Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A4',   // linha 39
                'A4A3'    // linha 40
              ]
            }
          }
        } }
      },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      bolso: {   // o bolso do peito, do lado do ombro direito
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'ombroDir', meu: 'encaixe', linha: 35 },
        niveis: {
          '0': {
            x: 26, y: 36,
            ancoras: { 1: [23, 33] },
            linhas: [
              'A3A3A3',   // linha 36
              'A4A5A4',   // linha 37
              'A4A4A4'    // linha 38
            ]
          }
        }
      },
      botoes: {   // a abertura da frente, com os botões: a distância entre eles muda com a altura, o botão não
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        elasticas: { mais: [38, 41, 35, 44], menos: [38, 41, 35, 44] },
        esticaCom: ['peito', 'abdomen'],
        niveis: {
          '0': {
            x: 31, y: 34,
            ancoras: { 1: [32, 30] },
            linhas: [
              'A3',   // linha 34
              'A3',   // linha 35
              'B4',   // linha 36
              'A3',   // linha 37
              'A3',   // linha 38
              'B4',   // linha 39
              'A3',   // linha 40
              'A3',   // linha 41
              'B4',   // linha 42
              'A3',   // linha 43
              'A3',   // linha 44
              'B4',   // linha 45
              'A3'    // linha 46
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  moletom: {
    nome: 'Moletom com capuz',
    guia: 'roupas',
    tipo: 'casaco',
    etiquetas: ['moletom', 'capuz', 'casaco', 'frio', 'casual'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Moletom', padrao: '#8a8f96', opcoes: ['#8a8f96', '#2b2b2b', '#a8321f', '#405684', '#4f7a3a', '#7a4fb0', '#e3b23c'] },
      B: { rotulo: 'Cordão', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b'] }
    },
    pecas: {
      peito: {
        cobre: 'A', gola: 'redonda',
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A5A3Z0Z0Z0Z0Z0Z0A2A3A4A3Z0',   // linha 31
              'A5A4A4A5A5A4A3Z0Z0A3A4A4A3A4A3',   // linha 32
              'A5A5A4A3A3B3A5A3A3A5B3A3A4A4A4',   // linha 33
              'A5A5A5A5A5A4B4A5A5A4B4A4A4A4A4',   // linha 34
              'A5A4A5A5A5A5B5A5A5A5B5A4A4A3A4',   // linha 35
              'A5A3A5A5A5A5B5A5A5A5B5A5A4A3A4',   // linha 36
              'A4A3A4A5A5A5B6A5A5A5B6A5A4A3A4',   // linha 37
              'Z0A4A4A5A5A5A5A5A5A5A5A5A4A3Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A5A3A3Z0Z0Z0Z0Z0Z0A2A3A4A3Z0Z0',   // linha 31
              'A5A4A4A5A5A5A4A3Z0Z0A3A4A4A3A4A3Z0',   // linha 32
              'A5A5A4A3A3A3B3A5A3A3A5B3A3A4A4A4A4',   // linha 33
              'A5A5A5A5A5A5A4B4A5A5A4B4A4A4A4A4A4',   // linha 34
              'A5A4A5A5A5A5A5B5A5A5A5B5A4A4A3A3A4',   // linha 35
              'A5A3A5A5A5A5A5B5A5A5A5B5A5A4A3A3A4',   // linha 36
              'A4A3A4A5A5A5A5B6A5A5A5B6A5A4A3A3A4',   // linha 37
              'Z0A4A4A5A5A5A5A5A5A5A5A5A5A4A4A3Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A2A2A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A5A5A3Z0Z0Z0Z0Z0Z0Z0A2A3A4A4A3Z0',   // linha 31
              'A5A4A4A4A5A5A5A4A3Z0Z0A3A4A4A3A4A4A3',   // linha 32
              'A5A5A4A4A3A3A3B3A5A3A3A5B3A3A4A4A4A4',   // linha 33
              'A5A5A5A5A5A5A5A4B4A5A5A4B4A4A4A4A4A4',   // linha 34
              'A5A4A5A5A5A5A5A5B5A5A5A5B5A4A4A3A3A4',   // linha 35
              'A5A3A5A5A5A5A5A5B5A5A5A5B5A5A4A3A3A4',   // linha 36
              'A4A3A4A4A5A5A5A5B6A5A5A5B6A5A4A3A3A4',   // linha 37
              'Z0A4A4A5A5A5A5A5A5A5A5A5A5A5A4A4A3Z0'    // linha 38
            ]
          },
          '-2': {
            x: 24, y: 30,
            linhas: [
              'Z0Z0A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0A4A5A3Z0Z0Z0Z0Z0A2A3Z0',   // linha 31
              'Z0A5A4A5A4A3Z0Z0A3A4A4Z0',   // linha 32
              'A5A5A4A3B3A5A3A3A5B3A3A4',   // linha 33
              'A5A5A5A5A4B4A5A5A4B4A4A4',   // linha 34
              'A5A4A5A5A5B5A5A5A5B5A4A4',   // linha 35
              'A5A3A5A5A5B5A5A5A5B5A5A4',   // linha 36
              'Z0A4A3A5A5B6A5A5A5B6A5A4',   // linha 37
              'Z0Z0A4A4A5A5A5A5A5A5A5A3'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A5Z0Z0Z0Z0Z0Z0A2A3A3Z0',   // linha 31
              'A5A4A4A5A4A3Z0Z0A3A4A4A4A3',   // linha 32
              'A5A5A4A3B3A5A3A3A5B3A3A4A4',   // linha 33
              'A5A5A5A5A4B4A5A5A4B4A4A4A4',   // linha 34
              'A5A4A5A5A5B5A5A5A5B5A4A3A4',   // linha 35
              'A5A3A5A5A5B5A5A5A5B5A5A3A4',   // linha 36
              'A4A3A4A5A5B6A5A5A5B6A5A3A4',   // linha 37
              'Z0A4A4A5A5A5A5A5A5A5A5A3Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A5Z0Z0Z0Z0Z0Z0A2A3A3Z0',   // linha 31
                'A5A4A4A5A4A3Z0Z0A3A4A4A4A3',   // linha 32
                'A5A5A4A3B3A5A3A3A5B3A3A4A4',   // linha 33
                'A5A5A5A5A4B4A5A5A4B4A4A4A4',   // linha 34
                'A5A4A5A5A5B5A5A5A5B5A4A3A4',   // linha 35
                'Z0A5A3A5A5B5A5A5A5B5A5A3A4',   // linha 36
                'Z0A4A3A5A5B6A5A5A5B6A5A3A4',   // linha 37
                'Z0Z0A4A4A5A5A5A5A5A5A5Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A5Z0Z0Z0Z0Z0Z0A2A3A3Z0Z0Z0',   // linha 31
                'A5A4A4A5A4A3Z0Z0A3A4A4A4A3Z0Z0',   // linha 32
                'A5A5A4A3B3A5A3A3A5B3A3A4A4A4Z0',   // linha 33
                'A5A5A5A5A4B4A5A5A4B4A4A4A4A4A4',   // linha 34
                'A5A4A5A5A5B5A5A5A5B5A4A4A3A3A4',   // linha 35
                'A5A3A5A5A5B5A5A5A5B5A5A4A3A3A4',   // linha 36
                'A4A3A4A5A5B6A5A5A5B6A5A4A3A3A4',   // linha 37
                'Z0A4A4A5A5A5A5A5A5A5A5A4A4A3Z0',   // linha 38
                'Z0Z0Z0A4A5A5A5A5Z0A5A5A3Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 23, y: 30,
              linhas: [
                'Z0Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'Z0A4A5A5Z0Z0Z0Z0Z0Z0A2A3A4A3Z0Z0',   // linha 31
                'A5A4A4A5A5A4A3Z0Z0A3A4A4A3A4A3Z0',   // linha 32
                'A5A4A4A5A5A4A3Z0Z0A3A4A4A3A4A4A3',   // linha 33
                'A5A5A4A3A3B3A5A3A3A5B3A3A4A4A4A4',   // linha 34
                'A5A5A5A5A5A4B4A5A5A4B4A4A4A4A4A4',   // linha 35
                'A5A4A5A5A5A5B5A5A5A5B5A4A4A3A3A4',   // linha 36
                'A5A3A5A5A5A5B5A5A5A5B5A5A4A3A3A4',   // linha 37
                'Z0A5A3A5A5A5A5A5A5A5A5A5A4A3A3A4',   // linha 38
                'Z0Z0A4A3A5A5B6A5A5A5Z0A5A4A3A4Z0',   // linha 39
                'Z0Z0Z0A4A4A5A5A5Z0Z0Z0A5A4A3Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A3Z0Z0Z0Z0Z0A2A3A3',   // linha 31
                'A5A4A5A4A3Z0Z0A3A4A4A3',   // linha 32
                'A5A5A3B3A5A3A3A5B3A3A4',   // linha 33
                'A5A5A5A4B4A5A5A4B4A4A4',   // linha 34
                'A5A4A5A5B5A5A5A5B5A4A4',   // linha 35
                'Z0A5A3A5B5A5A5A5B5A5A4',   // linha 36
                'Z0Z0A4A5B6A5A5A5B6A5Z0',   // linha 37
                'Z0Z0A4A5A5A5A5A5A5Z0Z0'    // linha 38
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A3Z0Z0Z0Z0Z0A2A3A3Z0',   // linha 31
                'A5A4A5A4A3Z0Z0A3A4A4A3Z0',   // linha 32
                'A5A5A3B3A5A3A3A5B3A3A4Z0',   // linha 33
                'A5A5A5A4B4A5A5A4B4A4A4A4',   // linha 34
                'A5A4A5A5B5A5A5A5B5A4A3A4',   // linha 35
                'A5A3A5A5B5A5A5A5B5A5A3A4',   // linha 36
                'Z0A4A3A5B6A5A5A5B6A5A4Z0',   // linha 37
                'Z0Z0A4A5A5A5A5A5A5Z0Z0Z0'    // linha 38
              ]
            }
          }
        } }
      },
      ombroEsq: {
        cobre: 'A'
      },
      ombroDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0A4',   // linha 31
              'Z0A4A6',   // linha 32
              'A4A6A5',   // linha 33
              'A4A6A5',   // linha 34
              'A6A5A5'    // linha 35
            ]
          },
          '1': {
            x: 19, y: 31,
            linhas: [
              'Z0Z0A4A4',   // linha 31
              'Z0A4A6A6',   // linha 32
              'A4A6A5A5',   // linha 33
              'A4A6A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '2': {
            x: 19, y: 31,
            linhas: [
              'Z0A4A4Z0',   // linha 31
              'A4A6A6A6',   // linha 32
              'A4A6A5A5',   // linha 33
              'A4A6A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '-2': {
            x: 21, y: 32,
            linhas: [
              'Z0A4',   // linha 32
              'Z0A4',   // linha 33
              'A4A5',   // linha 34
              'A6A5',   // linha 35
              'A6A5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0Z0A4',   // linha 31
              'Z0Z0A4Z0',   // linha 32
              'Z0A4A5Z0',   // linha 33
              'A4A6A5Z0',   // linha 34
              'A6A5A5Z0'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 31,
              linhas: [
                'Z0Z0A4',   // linha 31
                'Z0A4Z0',   // linha 32
                'A4A5Z0',   // linha 33
                'A4A5Z0',   // linha 34
                'A6A5Z0'    // linha 35
              ]
            },
            '1': {
              x: 20, y: 31,
              linhas: [
                'Z0Z0A4',   // linha 31
                'Z0A4A6',   // linha 32
                'A4A6A5',   // linha 33
                'A4A6A5',   // linha 34
                'A6A5A5'    // linha 35
              ]
            },
            '2': {
              x: 19, y: 31,
              linhas: [
                'Z0Z0Z0A4',   // linha 31
                'Z0A4A6A6',   // linha 32
                'A4A6A5A5',   // linha 33
                'A4A6A5A5',   // linha 34
                'A6A5A5A5'    // linha 35
              ]
            },
            '-2': {
              x: 23, y: 32,
              linhas: [
                'A4',   // linha 32
                'A4',   // linha 33
                'A4',   // linha 34
                'A6'    // linha 35
              ]
            },
            '-1': {
              x: 23, y: 31,
              linhas: [
                'Z0A4',   // linha 31
                'A4Z0',   // linha 32
                'A4Z0',   // linha 33
                'A4Z0',   // linha 34
                'A6Z0'    // linha 35
              ]
            }
          }
        } }
      },
      abdomen: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 39,
            linhas: [
              'A4A4A5A5A5A4A4A4A4A4A5A4',   // linha 39
              'A4A4A5A5A4A4A4A5A5A5A4A3',   // linha 40
              'A4A4A5A4A4A5A5A5A5A5A4A3',   // linha 41
              'A4A4A4A5A5A5A5A5A5A4A4A3',   // linha 42
              'A3A3A3A4A4A4A4A4A3A3A3A3',   // linha 43
              'A4A4A4A5A4A5A4A5A4A5A4A3'    // linha 44
            ]
          },
          '1': {
            x: 22, y: 39,
            linhas: [
              'Z0A4A4A5A5A5A5A4A4A4A4A4A5A5A4Z0',   // linha 39
              'A4A4A5A5A5A5A4A4A4A5A5A5A4A4A3A3',   // linha 40
              'A4A4A5A5A4A4A4A5A5A5A5A5A4A4A3A3',   // linha 41
              'A4A4A4A4A5A5A5A5A5A5A5A4A4A4A3A3',   // linha 42
              'A3A3A3A3A4A4A4A4A4A4A3A3A3A3A3A3',   // linha 43
              'A4A4A4A4A5A5A4A5A4A5A4A5A4A4A3A3',   // linha 44
              'Z0A4A4A4A4A5A4A5A4A5A4A5A4A4A3Z0'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 39,
            linhas: [
              'Z0A4A4A5A5A5A5A5A4A4A4A4A4A5A5A5A4A4',   // linha 39
              'A4A4A5A5A5A5A5A4A4A4A5A5A5A4A4A4A3A3',   // linha 40
              'A4A4A5A5A5A5A5A4A4A4A5A5A5A4A4A4A3A3',   // linha 41
              'A4A4A5A5A5A4A4A4A5A5A5A5A5A4A4A4A3A3',   // linha 42
              'A4A4A4A4A4A5A5A5A5A5A5A5A4A4A4A4A3A3',   // linha 43
              'A4A4A4A4A4A5A5A5A5A5A5A5A4A4A4A4A3A3',   // linha 44
              'Z0A3A3A3A3A4A4A4A4A4A4A3A3A3A3A3A3Z0',   // linha 45
              'Z0Z0A4A4A4A4A5A4A5A4A5A4A5A4A4A3Z0Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 39,
            linhas: [
              'A4A4A5A5A4A4A4A4A4A5',   // linha 39
              'Z0A4A4A4A4A4A5A5A5Z0',   // linha 40
              'Z0A4A4A4A5A5A5A5A5Z0',   // linha 41
              'Z0A4A4A5A5A5A5A5A4Z0',   // linha 42
              'Z0A3A3A4A4A4A4A3A3Z0',   // linha 43
              'Z0Z0Z0A4A5A4A5A4Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 39,
            linhas: [
              'A4A4A5A5A4A4A4A4A4A5',   // linha 39
              'A4A4A5A4A4A4A5A5A5A4',   // linha 40
              'A4A4A4A4A5A5A5A5A5A4',   // linha 41
              'A4A4A5A5A5A5A5A5A4A4',   // linha 42
              'A3A3A4A4A4A4A4A3A3A3',   // linha 43
              'Z0Z0Z0A4A5A4A5A4A5Z0'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 25, y: 39,
              linhas: [
                'Z0A4A4A5A4A4A4A4A4Z0',   // linha 39
                'Z0Z0A4A4A4A4A5A5A5Z0',   // linha 40
                'Z0A4A4A4A5A5A5A5A5Z0',   // linha 41
                'Z0A4A4A5A5A5A5A5A4A4',   // linha 42
                'A3A3A4A4A4A4A4A3A3A3'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 39,
              linhas: [
                'Z0A4A4A5A5A4A4A4A4A4A5Z0',   // linha 39
                'Z0A4A4A5A4A4A4A5A5A5A4Z0',   // linha 40
                'Z0A4A4A4A4A5A5A5A5A5A4A3',   // linha 41
                'A4A4A4A5A5A5A5A5A5A4A4A3',   // linha 42
                'A3A3A3A4A4A4A4A4A3A3A3A3',   // linha 43
                'Z0A4A4A5A4A5A4A5A4A5A4Z0'    // linha 44
              ]
            },
            '2': {
              x: 23, y: 39,
              linhas: [
                'Z0A4A4A5A5A5A4A4A4A4A4A5A4Z0',   // linha 39
                'A4A4A5A5A5A4A4A4A5A5A5A4A4A3',   // linha 40
                'A4A4A5A5A5A4A4A4A5A5A5A4A4A3',   // linha 41
                'A4A4A5A5A4A4A5A5A5A5A5A4A4A3',   // linha 42
                'A4A4A4A4A5A5A5A5A5A5A4A4A4A3',   // linha 43
                'A4A4A4A4A5A5A5A5A5A5A4A4A4A3',   // linha 44
                'Z0A3A3A3A4A4A4A4A4A3A3A3A3Z0',   // linha 45
                'Z0Z0A4A4A5A4A5A4A5A4A5A4Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 27, y: 39,
              linhas: [
                'A4A5A4A4A4A4A4',   // linha 39
                'Z0A4A4A4A5A5Z0',   // linha 40
                'A4A4A5A5A5A5A5',   // linha 41
                'A4A5A5A5A5A5A4',   // linha 42
                'A3A4A4A4A4A3A3'    // linha 43
              ]
            },
            '-1': {
              x: 26, y: 39,
              linhas: [
                'Z0A4A5A4A4A4A4A4Z0',   // linha 39
                'Z0A4A4A4A4A5A5A5Z0',   // linha 40
                'A4A4A4A5A5A5A5A5A4',   // linha 41
                'A4A4A5A5A5A5A5A4A4',   // linha 42
                'A3A3A4A4A4A4A3A3A3'    // linha 43
              ]
            }
          }
        } }
      },
      bracoEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A3',   // linha 35
              'Z0Z0A3',   // linha 36
              'Z0Z0A4',   // linha 37
              'Z0A3A4',   // linha 38
              'A3A3A4',   // linha 39
              'A3A4A3',   // linha 40
              'A3A3A4'    // linha 41
            ]
          },
          '1': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0A3',   // linha 35
              'Z0Z0Z0A3',   // linha 36
              'Z0Z0Z0A4',   // linha 37
              'Z0A3A3A4',   // linha 38
              'A3A3A3A4',   // linha 39
              'Z0A3A4A3',   // linha 40
              'Z0A3A3A4'    // linha 41
            ]
          },
          '2': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0Z0A3',   // linha 35
              'Z0Z0Z0Z0A4',   // linha 36
              'Z0Z0A3A4A4',   // linha 37
              'A3A3A3A4Z0',   // linha 38
              'Z0A3A4A4A3',   // linha 39
              'Z0A3A4A4A3',   // linha 40
              'Z0A3A3A4Z0'    // linha 41
            ]
          },
          '-2': {
            x: 36, y: 35,
            linhas: [
              'Z0A3',   // linha 35
              'Z0A3',   // linha 36
              'Z0A4',   // linha 37
              'Z0A4',   // linha 38
              'A3A4',   // linha 39
              'A3A3'    // linha 40
            ]
          },
          '-1': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A3',   // linha 35
              'Z0Z0A3',   // linha 36
              'Z0Z0A4',   // linha 37
              'Z0A4Z0',   // linha 38
              'A3A4Z0',   // linha 39
              'A3A3Z0'    // linha 40
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 36, y: 35,
              linhas: [
                'Z0A3',   // linha 35
                'Z0A3',   // linha 36
                'Z0A4',   // linha 37
                'Z0A4',   // linha 38
                'A3A4',   // linha 39
                'A3A3'    // linha 40
              ]
            },
            '1': {
              x: 37, y: 35,
              linhas: [
                'Z0A3',   // linha 35
                'Z0A3',   // linha 36
                'Z0A4',   // linha 37
                'A3A4',   // linha 38
                'A3A4',   // linha 39
                'A3A3'    // linha 40
              ]
            },
            '2': {
              x: 37, y: 35,
              linhas: [
                'Z0Z0A3',   // linha 35
                'Z0Z0A3',   // linha 36
                'Z0Z0A4',   // linha 37
                'A3A3A4',   // linha 38
                'Z0A3A4',   // linha 39
                'Z0A3A3'    // linha 40
              ]
            },
            '-2': {
              x: 35, y: 35,
              linhas: [
                'Z0A3',   // linha 35
                'Z0A3',   // linha 36
                'Z0A4',   // linha 37
                'Z0A4',   // linha 38
                'A3A4',   // linha 39
                'A3A3'    // linha 40
              ]
            },
            '-1': {
              x: 36, y: 35,
              linhas: [
                'A3Z0',   // linha 35
                'A3Z0',   // linha 36
                'A4Z0',   // linha 37
                'Z0A4',   // linha 38
                'A3A4',   // linha 39
                'A3A3'    // linha 40
              ]
            }
          }
        } }
      },
      bracoDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 36,
            linhas: [
              'A6A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A4',   // linha 38
              'A5A5A5',   // linha 39
              'A5A4A4',   // linha 40
              'A5A5A4'    // linha 41
            ]
          },
          '1': {
            x: 20, y: 36,
            linhas: [
              'A6A5A5Z0',   // linha 36
              'A5A5A5A5',   // linha 37
              'A5A5A5A4',   // linha 38
              'A5A5A5A5',   // linha 39
              'A5A4A4Z0',   // linha 40
              'A5A5A4Z0'    // linha 41
            ]
          },
          '2': {
            x: 19, y: 34,
            linhas: [
              'Z0A6Z0Z0Z0Z0',   // linha 34
              'A6A5A5A5Z0Z0',   // linha 35
              'A5A5A5A5Z0Z0',   // linha 36
              'A5A5A5A5A4A4',   // linha 37
              'Z0A5A5A5A5Z0',   // linha 38
              'A5A5A4A4A4Z0',   // linha 39
              'A5A5A4A4A4Z0',   // linha 40
              'Z0A5A5A5A4Z0'    // linha 41
            ]
          },
          '-2': {
            x: 20, y: 36,
            linhas: [
              'A6A5',   // linha 36
              'A5A5',   // linha 37
              'A5A4',   // linha 38
              'A5A5',   // linha 39
              'A5A4',   // linha 40
              'A5A4'    // linha 41
            ]
          },
          '-1': {
            x: 20, y: 36,
            linhas: [
              'A6A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'Z0A5A4',   // linha 38
              'Z0A5A5',   // linha 39
              'Z0A5A4',   // linha 40
              'Z0A5A4'    // linha 41
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 36,
              linhas: [
                'A6A5Z0',   // linha 36
                'A5A5Z0',   // linha 37
                'A5A5A4',   // linha 38
                'A5A5A5',   // linha 39
                'A5A4A4'    // linha 40
              ]
            },
            '1': {
              x: 20, y: 36,
              linhas: [
                'A6A5A5Z0',   // linha 36
                'A5A5A5Z0',   // linha 37
                'A5A5A5A4',   // linha 38
                'Z0A5A5A5',   // linha 39
                'Z0A5A4A4'    // linha 40
              ]
            },
            '2': {
              x: 19, y: 36,
              linhas: [
                'A6A5A5A5Z0',   // linha 36
                'A5A5A5A5Z0',   // linha 37
                'A5A5A5A4A4',   // linha 38
                'Z0A5A5A5A5',   // linha 39
                'Z0A5A4A4Z0'    // linha 40
              ]
            },
            '-2': {
              x: 23, y: 36,
              linhas: [
                'A6Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A5',   // linha 39
                'A5A4'    // linha 40
              ]
            },
            '-1': {
              x: 23, y: 36,
              linhas: [
                'A6Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A5',   // linha 39
                'A5A4'    // linha 40
              ]
            }
          }
        } }
      },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      capuz: {   // o capuz caído nas costas: fica atrás do corpo inteiro, e só aparece dos lados do pescoço
        z: 0.32,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 22, y: 28,
            ancoras: { 1: [32, 30] },
            linhas: [
              'A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'A6A3A2Z0A2A2A2A2A2A2A2A2A2A2A2',   // linha 29
              'A5A5A2A2A2A2A2A2A2A2A2A2A2A3A3',   // linha 30
              'Z0Z0Z0Z0A2A2A2A2A2A2A2A2A2A2A2'    // linha 31
            ]
          }
        }
      },
      bolso: {   // o bolso canguru, preso na barra
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'abdomen', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 26, y: 39,
            ancoras: { 1: [32, 45] },
            linhas: [
              'Z0Z0A3A3A3A3A3Z0Z0',   // linha 39
              'Z0A3A6A5A5A5A5A3Z0',   // linha 40
              'A3A6A5A5A5A5A4A4A3',   // linha 41
              'A3A5A5A5A5A4A4A4A3'    // linha 42
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  jaquetaJeans: {
    nome: 'Jaqueta jeans',
    guia: 'roupas',
    tipo: 'casaco',
    etiquetas: ['jaqueta', 'jeans', 'casaco', 'rua'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Jaqueta', padrao: '#4f72a8', opcoes: ['#4f72a8', '#2f4468', '#2b2b2b', '#8a8f96'] },
      B: { rotulo: 'Costura', padrao: '#e0a85a', opcoes: ['#e0a85a', '#e8e8e8', '#2b2b2b'] }
    },
    pecas: {
      peito: {
        cobre: 'A', gola: 'colarinho',
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A4A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4B5A5A5Z0Z0Z0Z0Z0Z0A4A3A2A2Z0',   // linha 31
              'A6A4B5A5A5A5Z0Z0Z0A4A4B4A3A3A2',   // linha 32
              'A5A5A4B5B4A3A3Z0Z0A3B4A3A3A3A3',   // linha 33
              'A5A5A5A4A3A4A4A3A3A4A3A3A4A3A3',   // linha 34
              'A5A4A4A4A4A4A4A4A3A4A4A4A4A3A3',   // linha 35
              'A4A3A4A5A5A5A4A4A3A4A5A5A4A2A3',   // linha 36
              'A4A2A4A4A4A4A4A4A3A4A4A4A4A2A3',   // linha 37
              'Z0A3A4A4A4A4A4A4A3A4A4A4A4A2Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A4A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4B5A5A5A5Z0Z0Z0Z0Z0Z0A4A3A2A2Z0Z0',   // linha 31
              'A6A4B5A5A5A5A5Z0Z0Z0A4A4B4A3A3A2Z0',   // linha 32
              'A5A5A4B5A4B4A3A3Z0Z0A3B4A3A3A3A3A3',   // linha 33
              'A5A5A5A4A4A3A4A4A3A3A4A3A3A4A3A3A3',   // linha 34
              'A5A4A4A4A4A4A4A4A4A3A4A4A4A4A3A3A3',   // linha 35
              'A4A3A4A5A5A5A5A4A4A3A4A5A5A4A2A2A3',   // linha 36
              'A4A2A4A4A4A4A4A4A4A3A4A4A4A4A2A2A3',   // linha 37
              'Z0A3A4A4A4A4A4A4A4A3A4A4A4A4A2A2Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A4A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A4A5A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4B5A5A5A5Z0Z0Z0Z0Z0Z0Z0A4A3A2A2A2Z0',   // linha 31
              'A6A4B5A5A5A5A5A5Z0Z0Z0A4A4B4A3A3A3A2',   // linha 32
              'A5A5A4A4B5B4A3A3A3Z0Z0A3B4A3A3A3A3A3',   // linha 33
              'A5A5A5A5A4A3A3A4A4A3A3A4A3A3A4A3A3A3',   // linha 34
              'A5A4A4A4A4A4A4A4A4A4A3A4A4A4A4A3A3A3',   // linha 35
              'A4A3A4A4A5A5A5A5A4A4A3A4A5A5A4A2A2A3',   // linha 36
              'A4A2A4A4A4A4A4A4A4A4A3A4A4A4A4A2A2A3',   // linha 37
              'Z0A3A4A4A4A4A4A4A4A4A3A4A4A4A4A2A2Z0'    // linha 38
            ]
          },
          '-2': {
            x: 24, y: 30,
            linhas: [
              'Z0Z0A4A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 30
              'Z0A4B5A5Z0Z0Z0Z0Z0A4A3Z0',   // linha 31
              'Z0A6A4A5A5Z0Z0Z0A4A4B4Z0',   // linha 32
              'A5A5A4B4A3A3Z0Z0A3B4A3A3',   // linha 33
              'A5A5A5A3A4A4A3A3A4A3A3A3',   // linha 34
              'A5A4A4A4A4A4A4A3A4A4A4A3',   // linha 35
              'A4A3A4A4A5A4A4A3A4A5A5A3',   // linha 36
              'Z0A4A2A2A2A4A4A3A4A4A4A3',   // linha 37
              'Z0Z0A3A4A4A4A4A3A4A4A4A2'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4B5A5Z0Z0Z0Z0Z0Z0A4A3A2Z0',   // linha 31
              'A6A4B5A5A5Z0Z0Z0A4A4B4A3A2',   // linha 32
              'A5A5A4B4A3A3Z0Z0A3B4A3A3A3',   // linha 33
              'A5A5A5A3A4A4A3A3A4A3A3A3A3',   // linha 34
              'A5A4A4A4A4A4A4A3A4A4A4A3A3',   // linha 35
              'A4A3A4A4A5A4A4A3A4A5A5A2A3',   // linha 36
              'A4A2A4A4A4A4A4A3A4A4A4A2A3',   // linha 37
              'Z0A3A4A4A4A4A4A3A4A4A4A2Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4B5A5Z0Z0Z0Z0Z0Z0A4A3A2Z0',   // linha 31
                'A6A4B5A5A5Z0Z0Z0A4A4B4A3A2',   // linha 32
                'A5A5A4B4A3A3Z0Z0A3B4A3A3A3',   // linha 33
                'A5A5A5A3A4A4A3A3A4A3A3A3A3',   // linha 34
                'A5A4A4A4A4A4A4A3A4A4A4A3A3',   // linha 35
                'Z0A4A3A5A5A4A4A3A4A5A5A2A3',   // linha 36
                'Z0A4A2A2A2A4A4A3A4A4A4A2A3',   // linha 37
                'Z0Z0A3A4A4A4A4A3A4A4A4Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4B5A5Z0Z0Z0Z0Z0Z0A4A3A2Z0Z0Z0',   // linha 31
                'A6A4B5A5A5Z0Z0Z0A4A4B4A3A2Z0Z0',   // linha 32
                'A5A5A4B4A3A3Z0Z0A3B4A3A3A3A3Z0',   // linha 33
                'A5A5A5A3A4A4A3A3A4A3A3A4A3A3A3',   // linha 34
                'A5A4A4A4A4A4A4A3A4A4A4A4A3A3A3',   // linha 35
                'A4A3A4A4A5A4A4A3A4A5A5A4A2A2A3',   // linha 36
                'A4A2A4A4A4A4A4A3A4A4A4A4A2A2A3',   // linha 37
                'Z0A3A4A4A4A4A4A3A4A4A4A4A2A2Z0',   // linha 38
                'Z0Z0Z0A3A4A4A4A3Z0A4A4A2Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 23, y: 30,
              linhas: [
                'Z0Z0A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'Z0A4B5A5Z0Z0Z0Z0Z0Z0A4A3A2A2Z0Z0',   // linha 31
                'A6A4B5A5A5A5Z0Z0Z0A4A4B4A3A3A2Z0',   // linha 32
                'A6A4A5A5A5A5Z0Z0Z0A4A4A3A3A3A3A2',   // linha 33
                'A5A5A4B5B4A3A3Z0Z0A3B4A3A3A3A3A3',   // linha 34
                'A5A5A5A4A3A4A4A3A3A4A3A3A4A3A3A3',   // linha 35
                'A5A4A4A4A4A4A4A4A3A4A4A4A4A3A3A3',   // linha 36
                'A4A3A4A5A5A5A4A4A3A4A5A5A4A2A2A3',   // linha 37
                'Z0A4A3A4A5A5A4A3A3A4A5A4A4A2A2A3',   // linha 38
                'Z0Z0A4A2A2A2A4A4A3A4Z0A4A4A2A3Z0',   // linha 39
                'Z0Z0Z0A3A4A4A4A4Z0Z0Z0A4A4A2Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A4A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4B5A5Z0Z0Z0Z0Z0A4A3A2',   // linha 31
                'A6A4A5A5Z0Z0Z0A4A4B4A2',   // linha 32
                'A5A5B5A3A3Z0Z0A3B4A3A3',   // linha 33
                'A5A5A4A4A4A3A3A4A3A3A3',   // linha 34
                'A5A4A4A4A4A4A3A4A4A4A3',   // linha 35
                'Z0A4A3A5A4A4A3A4A5A5A3',   // linha 36
                'Z0Z0A4A4A4A4A3A4A4A4Z0',   // linha 37
                'Z0Z0A3A3A4A4A3A4A4Z0Z0'    // linha 38
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A4A5A5A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4B5A5Z0Z0Z0Z0Z0A4A3A2Z0',   // linha 31
                'A6A4A5A5Z0Z0Z0A4A4B4A2Z0',   // linha 32
                'A5A5B5A3A3Z0Z0A3B4A3A3Z0',   // linha 33
                'A5A5A4A4A4A3A3A4A3A3A3A3',   // linha 34
                'A5A4A4A4A4A4A3A4A4A4A3A3',   // linha 35
                'A4A3A5A5A4A4A3A4A5A5A2A3',   // linha 36
                'Z0A4A2A2A4A4A3A4A4A4A3Z0',   // linha 37
                'Z0Z0A3A3A4A4A3A4A4Z0Z0Z0'    // linha 38
              ]
            }
          }
        } }
      },
      ombroEsq: {
        cobre: 'A'
      },
      ombroDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0A4',   // linha 31
              'Z0A4A6',   // linha 32
              'A4A6A5',   // linha 33
              'A4A6A5',   // linha 34
              'A6A5A5'    // linha 35
            ]
          },
          '1': {
            x: 19, y: 31,
            linhas: [
              'Z0Z0A4A4',   // linha 31
              'Z0A4A6A6',   // linha 32
              'A4A6A5A5',   // linha 33
              'A4A6A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '2': {
            x: 19, y: 31,
            linhas: [
              'Z0A4A4Z0',   // linha 31
              'A4A6A6A6',   // linha 32
              'A4A6A5A5',   // linha 33
              'A4A6A5A5',   // linha 34
              'A6A5A5A5'    // linha 35
            ]
          },
          '-2': {
            x: 21, y: 32,
            linhas: [
              'Z0A4',   // linha 32
              'Z0A4',   // linha 33
              'A4A5',   // linha 34
              'A6A5',   // linha 35
              'A6A5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0Z0A4',   // linha 31
              'Z0Z0A4Z0',   // linha 32
              'Z0A4A5Z0',   // linha 33
              'A4A6A5Z0',   // linha 34
              'A6A5A5Z0'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 31,
              linhas: [
                'Z0Z0A4',   // linha 31
                'Z0A4Z0',   // linha 32
                'A4A5Z0',   // linha 33
                'A4A5Z0',   // linha 34
                'A6A5Z0'    // linha 35
              ]
            },
            '1': {
              x: 20, y: 31,
              linhas: [
                'Z0Z0A4',   // linha 31
                'Z0A4A6',   // linha 32
                'A4A6A5',   // linha 33
                'A4A6A5',   // linha 34
                'A6A5A5'    // linha 35
              ]
            },
            '2': {
              x: 19, y: 31,
              linhas: [
                'Z0Z0Z0A4',   // linha 31
                'Z0A4A6A6',   // linha 32
                'A4A6A5A5',   // linha 33
                'A4A6A5A5',   // linha 34
                'A6A5A5A5'    // linha 35
              ]
            },
            '-2': {
              x: 23, y: 32,
              linhas: [
                'A4',   // linha 32
                'A4',   // linha 33
                'A4',   // linha 34
                'A6'    // linha 35
              ]
            },
            '-1': {
              x: 23, y: 31,
              linhas: [
                'Z0A4',   // linha 31
                'A4Z0',   // linha 32
                'A4Z0',   // linha 33
                'A4Z0',   // linha 34
                'A6Z0'    // linha 35
              ]
            }
          }
        } }
      },
      abdomen: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 39,
            linhas: [
              'A3A4A4A4A4A4A4A3A4A4A4A3',   // linha 39
              'A3A3A3A3A3A3A3A3A3A3A3A3',   // linha 40
              'A3A3A4A4A4A4A4A3A4A4A4A3',   // linha 41
              'A3A3A3A4A4A4A4A3A4A4A3A2',   // linha 42
              'A3A3A3A4A4A4A4A3A4A4A3A2',   // linha 43
              'A2A2A2A2A2A2A2A2A2A2A2Z0'    // linha 44
            ]
          },
          '1': {
            x: 22, y: 39,
            linhas: [
              'Z0A3A4A4A4A4A4A4A4A3A4A4A4A3A3Z0',   // linha 39
              'A3A3A3A4A4A4A4A4A4A3A3A3A3A4A4A3',   // linha 40
              'A3A3A4A4A4A4A4A4A4A3A4A4A4A3A3A3',   // linha 41
              'A3A3A3A3A4A4A4A4A4A3A4A4A3A3A2A2',   // linha 42
              'A3A3A3A3A4A4A4A4A4A3A4A4A3A3A2A2',   // linha 43
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 44
              'Z0A2A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 39,
            linhas: [
              'Z0A3A4A4A4A4A4A4A4A4A3A4A4A4A3A3A3A3',   // linha 39
              'A3A3A3A4A4A4A4A4A4A4A3A3A3A3A4A4A4A3',   // linha 40
              'A3A3A4A4A4A4A4A4A4A3A3A3A4A4A4A4A3A3',   // linha 41
              'A3A3A4A4A4A4A4A4A4A4A3A4A4A4A3A3A3A3',   // linha 42
              'A3A3A3A3A3A4A4A4A4A4A3A4A4A3A3A3A2A2',   // linha 43
              'A3A3A3A3A3A4A4A4A4A4A3A4A4A3A3A3A2A2',   // linha 44
              'Z0A3A3A3A3A4A4A4A4A4A3A4A4A3A3A2A2Z0',   // linha 45
              'Z0Z0A2A2A2A2A2A2A2A2A2A2A2A2A2Z0Z0Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 39,
            linhas: [
              'A3A4A4A4A4A4A3A4A4A4',   // linha 39
              'Z0A3A3A3A3A3A3A3A3Z0',   // linha 40
              'Z0A3A3A4A4A4A3A4A4Z0',   // linha 41
              'Z0A3A3A4A4A4A3A4A4Z0',   // linha 42
              'Z0A3A3A4A4A4A3A4A4Z0',   // linha 43
              'Z0Z0Z0A2A2A2A2A2Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 39,
            linhas: [
              'A3A4A4A4A4A4A3A4A4A4',   // linha 39
              'A3A3A3A3A3A3A3A3A3A3',   // linha 40
              'A3A3A3A4A4A4A3A4A4A4',   // linha 41
              'A3A3A4A4A4A4A3A4A4A3',   // linha 42
              'A3A3A4A4A4A4A3A4A4A3',   // linha 43
              'Z0Z0Z0A2A2A2A2A2A2Z0'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 25, y: 39,
              linhas: [
                'Z0A3A4A4A4A4A3A4A4Z0',   // linha 39
                'Z0Z0A3A3A3A3A3A3A3Z0',   // linha 40
                'Z0A3A3A4A4A4A3A4A4Z0',   // linha 41
                'Z0A3A3A4A4A4A3A4A4A3',   // linha 42
                'A3A3A4A4A4A4A3A4A4A3'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 39,
              linhas: [
                'Z0A3A4A4A4A4A4A3A4A4A4Z0',   // linha 39
                'Z0A3A3A3A3A3A3A3A3A3A3Z0',   // linha 40
                'Z0A3A3A3A4A4A4A3A4A4A4A3',   // linha 41
                'A3A3A3A4A4A4A4A3A4A4A3A2',   // linha 42
                'A3A3A3A4A4A4A4A3A4A4A3A2',   // linha 43
                'Z0A2A2A2A2A2A2A2A2A2A2Z0'    // linha 44
              ]
            },
            '2': {
              x: 23, y: 39,
              linhas: [
                'Z0A3A4A4A4A4A4A4A3A4A4A4A3Z0',   // linha 39
                'A3A3A3A4A4A4A4A4A3A3A3A3A4A4',   // linha 40
                'A3A3A4A4A4A4A4A3A3A3A4A4A4A3',   // linha 41
                'A3A3A4A4A4A4A4A4A3A4A4A4A3A3',   // linha 42
                'A3A3A3A3A4A4A4A4A3A4A4A3A3A2',   // linha 43
                'A3A3A3A3A4A4A4A4A3A4A4A3A3A2',   // linha 44
                'Z0A3A3A3A4A4A4A4A3A4A4A3A2Z0',   // linha 45
                'Z0Z0A2A2A2A2A2A2A2A2A2A2Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 27, y: 39,
              linhas: [
                'A3A4A4A4A3A4A4',   // linha 39
                'Z0A3A3A3A3A3Z0',   // linha 40
                'A3A4A4A4A3A4A4',   // linha 41
                'A3A4A4A4A3A4A4',   // linha 42
                'A3A4A4A4A3A4A4'    // linha 43
              ]
            },
            '-1': {
              x: 26, y: 39,
              linhas: [
                'Z0A3A4A4A4A3A4A4Z0',   // linha 39
                'Z0A3A3A3A3A3A3A3Z0',   // linha 40
                'A3A3A4A4A4A3A4A4A4',   // linha 41
                'A3A3A4A4A4A3A4A4A3',   // linha 42
                'A3A3A4A4A4A3A4A4A3'    // linha 43
              ]
            }
          }
        } }
      },
      bracoEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A2',   // linha 35
              'Z0Z0A2',   // linha 36
              'Z0Z0A2',   // linha 37
              'Z0A3A2',   // linha 38
              'A2A3A2',   // linha 39
              'A2B3A2',   // linha 40
              'A2A2A2'    // linha 41
            ]
          },
          '1': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0A2',   // linha 35
              'Z0Z0Z0A2',   // linha 36
              'Z0Z0Z0A2',   // linha 37
              'Z0A3A3A2',   // linha 38
              'A2A3A3A2',   // linha 39
              'Z0A2B3A2',   // linha 40
              'Z0A2A2A2'    // linha 41
            ]
          },
          '2': {
            x: 35, y: 35,
            linhas: [
              'Z0Z0Z0Z0A2',   // linha 35
              'Z0Z0Z0Z0A2',   // linha 36
              'Z0Z0A3A2A2',   // linha 37
              'A2A3A3A2Z0',   // linha 38
              'Z0A2B3B3A2',   // linha 39
              'Z0A2B3B3A2',   // linha 40
              'Z0A2A2A2Z0'    // linha 41
            ]
          },
          '-2': {
            x: 36, y: 35,
            linhas: [
              'Z0A2',   // linha 35
              'Z0A2',   // linha 36
              'Z0A2',   // linha 37
              'Z0A2',   // linha 38
              'A2A2',   // linha 39
              'A2A2'    // linha 40
            ]
          },
          '-1': {
            x: 36, y: 35,
            linhas: [
              'Z0Z0A2',   // linha 35
              'Z0Z0A2',   // linha 36
              'Z0Z0A2',   // linha 37
              'Z0A2Z0',   // linha 38
              'A2A2Z0',   // linha 39
              'A2A2Z0'    // linha 40
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 36, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A2',   // linha 37
                'Z0A2',   // linha 38
                'A2A2',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '1': {
              x: 37, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A2',   // linha 37
                'A3A2',   // linha 38
                'A2A2',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '2': {
              x: 37, y: 35,
              linhas: [
                'Z0Z0A2',   // linha 35
                'Z0Z0A2',   // linha 36
                'Z0Z0A2',   // linha 37
                'A3A3A2',   // linha 38
                'Z0A2A2',   // linha 39
                'Z0A2A2'    // linha 40
              ]
            },
            '-2': {
              x: 35, y: 35,
              linhas: [
                'Z0A2',   // linha 35
                'Z0A2',   // linha 36
                'Z0A2',   // linha 37
                'Z0A2',   // linha 38
                'A2A2',   // linha 39
                'A2A2'    // linha 40
              ]
            },
            '-1': {
              x: 36, y: 35,
              linhas: [
                'A2Z0',   // linha 35
                'A2Z0',   // linha 36
                'A2Z0',   // linha 37
                'Z0A2',   // linha 38
                'A2A2',   // linha 39
                'A2A2'    // linha 40
              ]
            }
          }
        } }
      },
      bracoDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A4',   // linha 38
              'A5A5A4',   // linha 39
              'B5B4B3',   // linha 40
              'A5A4A3'    // linha 41
            ]
          },
          '1': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5Z0',   // linha 36
              'A5A5A5A5',   // linha 37
              'A5A5A5A4',   // linha 38
              'A5A5A5A4',   // linha 39
              'B5B4B3Z0',   // linha 40
              'A5A4A3Z0'    // linha 41
            ]
          },
          '2': {
            x: 19, y: 34,
            linhas: [
              'Z0A5Z0Z0Z0Z0',   // linha 34
              'A5A5A5A5Z0Z0',   // linha 35
              'A5A5A5A5Z0Z0',   // linha 36
              'A5A5A5A5A4A4',   // linha 37
              'Z0A5A5A5A4Z0',   // linha 38
              'B5B5B4B3B3Z0',   // linha 39
              'B5B5B4B3B3Z0',   // linha 40
              'Z0A5A4A4A3Z0'    // linha 41
            ]
          },
          '-2': {
            x: 20, y: 36,
            linhas: [
              'A5A5',   // linha 36
              'A5A5',   // linha 37
              'A5A4',   // linha 38
              'A5A4',   // linha 39
              'B5B3',   // linha 40
              'A5A3'    // linha 41
            ]
          },
          '-1': {
            x: 20, y: 36,
            linhas: [
              'A5A5A5',   // linha 36
              'A5A5A5',   // linha 37
              'Z0A5A4',   // linha 38
              'Z0A5A4',   // linha 39
              'Z0B5B3',   // linha 40
              'Z0A5A3'    // linha 41
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 36,
              linhas: [
                'A5A5Z0',   // linha 36
                'A5A5Z0',   // linha 37
                'A5A5A4',   // linha 38
                'A5A5A4',   // linha 39
                'B5B4B3'    // linha 40
              ]
            },
            '1': {
              x: 20, y: 36,
              linhas: [
                'A5A5A5Z0',   // linha 36
                'A5A5A5Z0',   // linha 37
                'A5A5A5A4',   // linha 38
                'Z0A5A5A4',   // linha 39
                'Z0B5B4B3'    // linha 40
              ]
            },
            '2': {
              x: 19, y: 36,
              linhas: [
                'A5A5A5A5Z0',   // linha 36
                'A5A5A5A5Z0',   // linha 37
                'A5A5A5A4A4',   // linha 38
                'Z0A5A5A5A4',   // linha 39
                'Z0B5B4B3Z0'    // linha 40
              ]
            },
            '-2': {
              x: 23, y: 36,
              linhas: [
                'A5Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A4',   // linha 39
                'B5B3'    // linha 40
              ]
            },
            '-1': {
              x: 23, y: 36,
              linhas: [
                'A5Z0',   // linha 36
                'A5Z0',   // linha 37
                'A5A4',   // linha 38
                'A5A4',   // linha 39
                'B5B3'    // linha 40
              ]
            }
          }
        } }
      },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      bolsoDir: {   // o bolso do peito, do lado do ombro direito
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'ombroDir', meu: 'encaixe', linha: 35 },
        niveis: {
          '0': {
            x: 25, y: 36,
            ancoras: { 1: [23, 33] },
            linhas: [
              'B5B5B5',   // linha 36
              'B4A3B4',   // linha 37
              'A3B4A3',   // linha 38
              'A3A3A3'    // linha 39
            ]
          }
        }
      },
      bolsoEsq: {   // o bolso do outro lado
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'ombroEsq', meu: 'encaixe', linha: 35 },
        niveis: {
          '0': {
            x: 33, y: 36,
            ancoras: { 1: [36, 33] },
            linhas: [
              'B5B5B4',   // linha 36
              'B4A3B3',   // linha 37
              'A3B3A2',   // linha 38
              'A3A3A2'    // linha 39
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  calcaMoletom: {
    nome: 'Calça de moletom',
    guia: 'roupas',
    tipo: 'calca',
    etiquetas: ['calça', 'moletom', 'esporte', 'conforto'],
    cores: {
      A: { rotulo: 'Calça', padrao: '#8a8f96', opcoes: ['#8a8f96', '#2b2b2b', '#405684', '#a8321f', '#4f7a3a'] },
      B: { rotulo: 'Faixa', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#e3b23c'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 45,
            linhas: [
              'Z0B5A5A5A4B5A4A4A4A4A4A3',   // linha 45
              'A4B5A5A5A4A4A4A2A3A4A4A3'    // linha 46
            ]
          },
          '1': {
            x: 23, y: 45,
            linhas: [
              'Z0B5A5A5A5A4B5A4A4A4A4A4A3',   // linha 45
              'A4B5A5A5A5A4A4A4A2A3A4A4A3'    // linha 46
            ]
          },
          '2': {
            x: 22, y: 43,
            linhas: [
              'Z0B5A5A5A5A5A4B5A4A4A4A4A4A4A3',   // linha 43
              'Z0A5A5A5A5A5A4A4A4A4A4A4A4A4A3',   // linha 44
              'A4B5A5A5A5A5A4A4A4A2A3A4A4A4A3',   // linha 45
              'Z0A4A5A5A5A5A4A4A4A2A3A4A4A3Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 45,
            linhas: [
              'Z0B5A5A4B5A4A4A4A4A4',   // linha 45
              'A4B5A5A4A4A4A2A3A4A4'    // linha 46
            ]
          },
          '-1': {
            x: 24, y: 45,
            linhas: [
              'Z0B5A5A5A4B5A4A4A4A4A4A3',   // linha 45
              'A4B5A5A5A4A4A4A2A3A4A4A3'    // linha 46
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 43,
              linhas: [
                'Z0Z0B5A5A5A4B5A4A4A4A4A4A3Z0',   // linha 43
                'Z0A5A5A5A5A4A4A4A4A4A4A4A4A3',   // linha 44
                'A4B5A5A5A5A4A4A4A2A3A4A4A4A3'    // linha 45
              ]
            },
            '1': {
              x: 22, y: 43,
              linhas: [
                'Z0B5A5A5A5A5A4B5A4A4A4A4A4A4A3A3',   // linha 43
                'A4B5A5A5A5A5A4A4A4A2A3A4A4A4A3A3',   // linha 44
                'Z0A4A5A5A5A5A4A4A4A2A3A4A4A4A3Z0'    // linha 45
              ]
            },
            '2': {
              x: 22, y: 43,
              linhas: [
                'Z0B5A5A5A5A5A4B5A4A4A4A4A4A4A3A3',   // linha 43
                'Z0A5A5A5A5A5A4A4A4A4A4A4A4A4A3A3',   // linha 44
                'A4B5A5A5A5A5A4A4A4A2A3A4A4A4A3A3',   // linha 45
                'Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A3Z0'    // linha 46
              ]
            },
            '-2': {
              x: 26, y: 45,
              linhas: [
                'B5A5A4B5A4A4A4A4A4'    // linha 45
              ]
            },
            '-1': {
              x: 25, y: 45,
              linhas: [
                'B5A5A5A4B5A4A4A4A4A4A3'    // linha 45
              ]
            }
          }
        } }
      },
      pernaEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 30, y: 47,
            linhas: [
              'A2A2A3A4A4A3',   // linha 47
              'A2A3A4A4A4A3',   // linha 48
              'A2A3A4A4A3A2',   // linha 49
              'A2A2A3A3A3A2',   // linha 50
              'A2Z0A3A3Z0Z0'    // linha 51
            ]
          },
          '1': {
            x: 30, y: 47,
            linhas: [
              'A2A2A3A3A4A4A3',   // linha 47
              'A2A3A4A4A4A4A3',   // linha 48
              'A2A3A4A4A4A3A2',   // linha 49
              'A2A2A3A3A3A2Z0',   // linha 50
              'A2Z0A3A3Z0Z0Z0'    // linha 51
            ]
          },
          '2': {
            x: 30, y: 47,
            linhas: [
              'A2A2A2A3A4A4A4A3',   // linha 47
              'A2A3A3A4A4A4A4A3',   // linha 48
              'A2A3A4A4A4A3A2Z0',   // linha 49
              'A2A2A3A3A3A3A2Z0',   // linha 50
              'A2Z0A3A3Z0Z0Z0Z0'    // linha 51
            ]
          },
          '-2': {
            x: 30, y: 47,
            linhas: [
              'A2A2A3A4A3',   // linha 47
              'Z0A2A3A4A3',   // linha 48
              'Z0A2A3A3A2',   // linha 49
              'Z0A2A2A3A2',   // linha 50
              'Z0A2Z0A3Z0'    // linha 51
            ]
          },
          '-1': {
            x: 30, y: 47,
            linhas: [
              'A2A2A3A4A3',   // linha 47
              'A2A3A4A4A3',   // linha 48
              'A2A3A4A3A2',   // linha 49
              'A2A2A3A3A2',   // linha 50
              'A2Z0A3A3Z0'    // linha 51
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 47,
              linhas: [
                'A2A2A3A4A4A3',   // linha 47
                'A2A3A4A4A3Z0',   // linha 48
                'A2A3A4A3A2Z0',   // linha 49
                'A2A2A3A3A2Z0',   // linha 50
                'A2Z0A3Z0Z0Z0'    // linha 51
              ]
            },
            '1': {
              x: 30, y: 47,
              linhas: [
                'A2A2A3A3A4A4A3',   // linha 47
                'A2A3A4A4A4A3Z0',   // linha 48
                'A2A3A4A4A3A2Z0',   // linha 49
                'A2A2A3A3A2Z0Z0',   // linha 50
                'A2Z0A3Z0Z0Z0Z0'    // linha 51
              ]
            },
            '2': {
              x: 30, y: 47,
              linhas: [
                'A2A2A2A3A3A4A4A4A3',   // linha 47
                'A2A3A3A4A4A4A4A4A3',   // linha 48
                'A2A3A3A4A4A3A3A2Z0',   // linha 49
                'A2A2A3A3A3A3A2Z0Z0',   // linha 50
                'A2Z0A3A3Z0Z0Z0Z0Z0'    // linha 51
              ]
            },
            '-2': {
              x: 31, y: 47,
              linhas: [
                'A2A2A4A3',   // linha 47
                'A2A3A4A3',   // linha 48
                'A2A3A3A2',   // linha 49
                'A2A2A3A2',   // linha 50
                'A2Z0Z0Z0'    // linha 51
              ]
            },
            '-1': {
              x: 30, y: 47,
              linhas: [
                'A2A2A3A4A3',   // linha 47
                'A2A3A4A4A3',   // linha 48
                'Z0A2A3A3A2',   // linha 49
                'Z0A2A2A3A2',   // linha 50
                'Z0A2Z0Z0Z0'    // linha 51
              ]
            }
          }
        } }
      },
      pernaDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 47,
            linhas: [
              'B5A5A4A5A4A4',   // linha 47
              'B5A5A5A4A4A4',   // linha 48
              'B5A4A4A4A4A3',   // linha 49
              'A3A5A5A4A3A3',   // linha 50
              'A3Z0A4A4Z0A3'    // linha 51
            ]
          },
          '1': {
            x: 23, y: 47,
            linhas: [
              'B5A5A4A4A5A4A4',   // linha 47
              'B5A5A5A5A4A4A4',   // linha 48
              'B5A4A4A4A4A4A3',   // linha 49
              'Z0A3A5A5A4A3A3',   // linha 50
              'Z0A3Z0A4A4Z0A3'    // linha 51
            ]
          },
          '2': {
            x: 22, y: 47,
            linhas: [
              'B5A5A5A4A5A4A4A4',   // linha 47
              'B5A5A5A5A4A4A4A4',   // linha 48
              'Z0B5A4A4A4A4A4A3',   // linha 49
              'Z0A3A5A5A5A4A3A3',   // linha 50
              'Z0A3Z0A4A4A4Z0A3'    // linha 51
            ]
          },
          '-2': {
            x: 25, y: 47,
            linhas: [
              'B5A5A4A4A4',   // linha 47
              'B5A5A4A4Z0',   // linha 48
              'B5A4A4A3Z0',   // linha 49
              'A3A5A3A3Z0',   // linha 50
              'A3Z0Z0A3Z0'    // linha 51
            ]
          },
          '-1': {
            x: 24, y: 47,
            linhas: [
              'B5A5A4A5A4A4',   // linha 47
              'B5A5A5A4A4Z0',   // linha 48
              'B5A4A4A4A3Z0',   // linha 49
              'A3A5A5A3A3Z0',   // linha 50
              'A3Z0A4Z0A3Z0'    // linha 51
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 47,
              linhas: [
                'B5A5A4A5A4A4',   // linha 47
                'Z0B5A5A5A4A4',   // linha 48
                'Z0B5A4A4A4A3',   // linha 49
                'Z0A3A5A3A3Z0',   // linha 50
                'Z0A3Z0Z0A3Z0'    // linha 51
              ]
            },
            '1': {
              x: 23, y: 47,
              linhas: [
                'B5A5A4A4A5A4A4',   // linha 47
                'Z0B5A5A5A4A4A4',   // linha 48
                'Z0B5A4A4A4A4A3',   // linha 49
                'Z0Z0A3A5A5A3A3',   // linha 50
                'Z0Z0A3Z0Z0A3Z0'    // linha 51
              ]
            },
            '2': {
              x: 21, y: 47,
              linhas: [
                'B5A5A5A4A4A5A4A4A4',   // linha 47
                'B5A5A5A5A5A4A4A4A4',   // linha 48
                'Z0B5A4A4A4A4A4A4A3',   // linha 49
                'Z0Z0A3A5A5A5A4A3A3',   // linha 50
                'Z0Z0Z0A3Z0A4A4Z0A3'    // linha 51
              ]
            },
            '-2': {
              x: 25, y: 47,
              linhas: [
                'B5A5A4A4',   // linha 47
                'B5A5A4A4',   // linha 48
                'B5A4A4A3',   // linha 49
                'A3A5A3A3',   // linha 50
                'A3Z0Z0A3'    // linha 51
              ]
            },
            '-1': {
              x: 25, y: 47,
              linhas: [
                'B5A5A4A4A4',   // linha 47
                'B5A5A5A4A4',   // linha 48
                'B5A4A4A3Z0',   // linha 49
                'A3A5A3A3Z0',   // linha 50
                'A3Z0Z0A3Z0'    // linha 51
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  legging: {
    nome: 'Legging',
    guia: 'roupas',
    tipo: 'calca',
    etiquetas: ['legging', 'calça', 'academia', 'justa'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Legging', padrao: '#4a4a58', opcoes: ['#4a4a58', '#7a4fb0', '#c2558a', '#2f7a6a', '#8a8f96'] },
      B: { rotulo: 'Barra', padrao: '#c2558a', opcoes: ['#c2558a', '#f2f2f2', '#2b2b33', '#e3b23c'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 3 } },
      quadril: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 42,
              linhas: [
                'Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0',   // linha 42
                'A2A2A2A2A2Z0Z0A2A2A2A2A2',   // linha 43
                'A2B5A6A5A5A4A4A2A4A4A4A2',   // linha 44
                'A2B5A6A5A5A4A2A3A4A4A4A2'    // linha 45
              ]
            },
            '1': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A2A2A2A2A2A2A2Z0Z0A2A2A2A2A2A2A2',   // linha 43
                'Z0A2B5A6A6A5A5A4A4A2A4A4A4A2A2Z0',   // linha 44
                'Z0Z0A2B5A6A5A5A4A2A3A4A4A4A2Z0Z0'    // linha 45
              ]
            },
            '2': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A2A2A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A2A2A2A2A2A2A2Z0Z0A2A2A2A2A2A2A2',   // linha 43
                'Z0A2B5A6A6A5A5A4A4A2A4A4A4A2A2Z0',   // linha 44
                'Z0A2B5A6A6A5A5A4A2A3A4A4A4A2A2Z0',   // linha 45
                'Z0Z0A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 25, y: 43,
              linhas: [
                'A2A2A2A2Z0Z0A2A2A2A2',   // linha 43
                'Z0A2A6A5A4A4A2A4A4A4',   // linha 44
                'Z0A2A6A5A4A2A3A4A4A4'    // linha 45
              ]
            },
            '-1': {
              x: 25, y: 43,
              linhas: [
                'A2A2A2A2Z0Z0A2A2A2A2',   // linha 43
                'A2B5A5A5A4A4A2A4A4A4',   // linha 44
                'A2B5A5A5A4A2A3A4A4A4'    // linha 45
              ]
            }
          }
        } }
      },
      pernaEsq: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 46,
              linhas: [
                'A2A3A4A4A4A2',   // linha 46
                'A2A3A4A4A3A2',   // linha 47
                'A2A3A4A3A2Z0',   // linha 48
                'A2A3A4A3A2Z0',   // linha 49
                'A2A3A4A3A2Z0'    // linha 50
              ]
            },
            '1': {
              x: 30, y: 46,
              linhas: [
                'A2A3A4A4A4A4A2',   // linha 46
                'A2A3A4A4A4A3A2',   // linha 47
                'A2A3A4A4A3A2Z0',   // linha 48
                'A2A3A4A4A3A2Z0',   // linha 49
                'A2A3A4A3A2Z0Z0'    // linha 50
              ]
            },
            '2': {
              x: 30, y: 46,
              linhas: [
                'A2A3A3A4A4A4A4A4A2',   // linha 46
                'A2A3A3A4A4A4A3A3A2',   // linha 47
                'A2A3A3A4A4A4A3A3A2',   // linha 48
                'A2A3A3A4A4A3A3A2Z0',   // linha 49
                'A2A3A3A4A3A3A2Z0Z0'    // linha 50
              ]
            },
            '-2': {
              x: 30, y: 46,
              linhas: [
                'A2A3A4A4A2',   // linha 46
                'Z0A2A3A3A2',   // linha 47
                'Z0A2A3A3A2',   // linha 48
                'Z0A2A3A3A2',   // linha 49
                'Z0A2A3A3A2'    // linha 50
              ]
            },
            '-1': {
              x: 30, y: 46,
              linhas: [
                'A2A3A4A4A2',   // linha 46
                'A2A3A4A3A2',   // linha 47
                'A2A3A4A3A2',   // linha 48
                'Z0A2A3A3A2',   // linha 49
                'Z0A2A3A3A2'    // linha 50
              ]
            }
          }
        } }
      },
      pernaDir: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 46,
              linhas: [
                'A2B4A5A5A5A4',   // linha 46
                'A2B4A5A5A5A4',   // linha 47
                'Z0A2B5A5A5A3',   // linha 48
                'Z0A2B4A5A4Z0',   // linha 49
                'Z0A2B4A5A4Z0'    // linha 50
              ]
            },
            '1': {
              x: 23, y: 46,
              linhas: [
                'A2B4A5A5A5A5A4',   // linha 46
                'A2B4A5A5A5A5A4',   // linha 47
                'Z0A2B5A5A5A5A3',   // linha 48
                'Z0A2B4A5A5A4Z0',   // linha 49
                'Z0Z0A2B4B4A5A4'    // linha 50
              ]
            },
            '2': {
              x: 21, y: 46,
              linhas: [
                'A2B4B4A5A5A5A5A5A4',   // linha 46
                'A2B4B4A5A5A5A5A5A4',   // linha 47
                'A2B5B5B5A5A5A5A5A3',   // linha 48
                'Z0A2B4B4A5A5A4A4Z0',   // linha 49
                'Z0Z0A2B4B4B4A5A5A4'    // linha 50
              ]
            },
            '-2': {
              x: 25, y: 46,
              linhas: [
                'A2B4A5A5A4',   // linha 46
                'A2B4A5A4Z0',   // linha 47
                'A2B5A5A3Z0',   // linha 48
                'A2B4A4Z0Z0',   // linha 49
                'A2B4A5A4Z0'    // linha 50
              ]
            },
            '-1': {
              x: 25, y: 46,
              linhas: [
                'A2B4A5A5A4',   // linha 46
                'A2B4A5A5A4',   // linha 47
                'A2B5A5A5A3',   // linha 48
                'A2B4A4Z0Z0',   // linha 49
                'A2B4A5A4Z0'    // linha 50
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  saiaCurta: {
    nome: 'Saia curta',
    guia: 'roupas',
    tipo: 'saia',
    etiquetas: ['saia', 'curta', 'pregas', 'rodada', 'escolar'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Saia', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#405684', '#e07aa0', '#e3b23c', '#f2f2f2'] },
      B: { rotulo: 'Barra', padrao: '#e8e8e8', opcoes: ['#e8e8e8', '#e3b23c', '#2b2b2b'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 42,
              linhas: [
                'Z0Z0A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'Z0A5A5A5A5A5Z0Z0A3A3A3A3A3Z0',   // linha 43
                'A3A5A4A6A5A3A6A5A5A3A4A3A3A2',   // linha 44
                'B6B5A4A6A5A3A6A5A5A3A4A4A3B3'    // linha 45
              ]
            },
            '1': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A5A5A5A5A5A5A5Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A3A5A4A6A6A5A3A6A5A5A3A4A3A3A3A2',   // linha 44
                'Z0B6B5A4A6A5A3A6A5A5A3A4A4A3B3Z0'    // linha 45
              ]
            },
            '2': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A5A5A5A5A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A5A5A5A5A5A5A5Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A3A5A4A6A6A5A3A6A5A5A3A4A3A3A3A2',   // linha 44
                'B6B5A4A6A6A5A3A6A5A5A3A4A4A3A3B3',   // linha 45
                'Z0A6A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0'    // linha 46
              ]
            },
            '-2': {
              x: 25, y: 43,
              linhas: [
                'A5A5A5A5Z0Z0A3A3A3A3',   // linha 43
                'A3A5A6A3A6A5A5A3A4A3',   // linha 44
                'B6B5A6A3A6A5A5A3A4A4'    // linha 45
              ]
            },
            '-1': {
              x: 24, y: 43,
              linhas: [
                'Z0A5A5A5A5Z0Z0A3A3A3A3Z0',   // linha 43
                'A3A5A4A5A3A6A5A5A3A4A3A2',   // linha 44
                'B6B5A4A5A3A6A5A5A3A4A4B3'    // linha 45
              ]
            }
          }
        } }
      },
      pernaEsq: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 45,
              linhas: [
                'A5A5A3A4A4A3B3A2',   // linha 45
                'A5A5A3B4B3A2A2A2',   // linha 46
                'B5B5B3A2A2A2Z0Z0'    // linha 47
              ]
            },
            '1': {
              x: 30, y: 45,
              linhas: [
                'A5A5A3A3A4A4A3B3A2',   // linha 45
                'A5A5A3A3B4B3A2A2A2',   // linha 46
                'B5B5B3B3A2A2A2Z0Z0'    // linha 47
              ]
            },
            '2': {
              x: 30, y: 45,
              linhas: [
                'A5A3A4A4A4A4A3A3A2',   // linha 45
                'A5A5A5A3A3A4A3A3A2',   // linha 46
                'A5A5A3A3A4A4A3B3A2',   // linha 47
                'A5A5A3A3B4B3A2A2A2',   // linha 48
                'B5B5B5B3B3A2A2A2Z0'    // linha 49
              ]
            },
            '-2': {
              x: 30, y: 45,
              linhas: [
                'A3A4A4A3B3A2',   // linha 45
                'A3B4B3A2A2A2',   // linha 46
                'B3A2A2A2Z0Z0'    // linha 47
              ]
            },
            '-1': {
              x: 30, y: 45,
              linhas: [
                'A5A3A4A4A3B3A2',   // linha 45
                'A5A3B4B3A2A2A2',   // linha 46
                'B5B3A2A2A2Z0Z0'    // linha 47
              ]
            }
          }
        } }
      },
      pernaDir: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 22, y: 45,
              linhas: [
                'A2B6B5A4A6A5A3A6',   // linha 45
                'A3A3A3B5B6B5A3A6',   // linha 46
                'Z0Z0A2A3A3A3B5B6'    // linha 47
              ]
            },
            '1': {
              x: 21, y: 45,
              linhas: [
                'A2B6B5A4A6A5A5A3A6',   // linha 45
                'A3A3A3B5B6B5B5A3A6',   // linha 46
                'Z0Z0A2A3A3A3A3B5B6'    // linha 47
              ]
            },
            '2': {
              x: 21, y: 45,
              linhas: [
                'A5A5A4A6A5A5A5A5A5',   // linha 45
                'A3A5A4A6A5A5A3A3A6',   // linha 46
                'A2B6B5A4A6A5A5A3A6',   // linha 47
                'A3A3A3B5B6B5B5A3A6',   // linha 48
                'Z0A2A3A3A3A3B5B5B6'    // linha 49
              ]
            },
            '-2': {
              x: 24, y: 45,
              linhas: [
                'A2B6B5A4A6A5',   // linha 45
                'A3A3A3B5B6B5',   // linha 46
                'Z0Z0A2A3A3A3'    // linha 47
              ]
            },
            '-1': {
              x: 23, y: 45,
              linhas: [
                'A2B6B5A4A6A5A6',   // linha 45
                'A3A3A3B5B6B5A6',   // linha 46
                'Z0Z0A2A3A3A3B6'    // linha 47
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  saiaLonga: {
    nome: 'Saia longa',
    guia: 'roupas',
    tipo: 'saia',
    etiquetas: ['saia', 'longa', 'festa'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Saia', padrao: '#4f7a3a', opcoes: ['#4f7a3a', '#7a4fb0', '#2b2b2b', '#a8321f', '#c9b48a'] },
      B: { rotulo: 'Barra', padrao: '#e3b23c', opcoes: ['#e3b23c', '#f2f2f2', '#2b2b2b'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 42,
              linhas: [
                'Z0Z0A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'Z0A2A2A2A2A2Z0Z0A3A3A3A3A3Z0',   // linha 43
                'A2A6A5A5A5A4A5A5A4A4A5A4A3A3',   // linha 44
                'A6A6A5A5A4A4A5A5A4A4A5A5A3A3'    // linha 45
              ]
            },
            '1': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A6A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A2A2A2A2A2A2A2Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A2A6A5A5A5A5A4A5A5A4A4A5A4A3A3A3',   // linha 44
                'Z0A6A6A5A5A4A4A5A5A4A4A5A5A3A3Z0'    // linha 45
              ]
            },
            '2': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A6A6A6A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A2A2A2A2A2A2A2Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A2A6A5A5A5A5A4A5A5A4A4A5A4A3A3A3',   // linha 44
                'A6A6A5A5A5A4A4A5A5A4A4A5A5A3A3A3',   // linha 45
                'Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0'    // linha 46
              ]
            },
            '-2': {
              x: 25, y: 43,
              linhas: [
                'A2A2A2A2Z0Z0A3A3A3A3',   // linha 43
                'A2A6A5A4A5A5A4A4A5A4',   // linha 44
                'A6A6A5A4A5A5A4A4A5A5'    // linha 45
              ]
            },
            '-1': {
              x: 24, y: 43,
              linhas: [
                'Z0A2A2A2A2Z0Z0A3A3A3A3Z0',   // linha 43
                'A2A6A5A5A4A5A5A4A4A5A4A3',   // linha 44
                'A6A6A5A4A4A5A5A4A4A5A5A3'    // linha 45
              ]
            }
          }
        } }
      },
      pernaEsq: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 45,
              linhas: [
                'A5A4A4A5A5A3A3A3A2Z0Z0',   // linha 45
                'A5A4A3A4A5A4A3A3A3A2Z0',   // linha 46
                'A5A5A3A4A4A5A3A3B3B3B2',   // linha 47
                'A5A5A3A3A4B5B4B4B2B2Z0',   // linha 48
                'B5B5B4B4B4B2B2B2Z0Z0Z0'    // linha 49
              ]
            },
            '1': {
              x: 30, y: 45,
              linhas: [
                'A5A4A4A5A5A5A3A3A3A2Z0Z0',   // linha 45
                'A5A4A3A4A4A5A4A3A3A3A2Z0',   // linha 46
                'A5A5A3A4A4A4A5A3A3B3B3B2',   // linha 47
                'A5A5A3A3A3A4B5B4B4B2B2Z0',   // linha 48
                'B5B5B4B4B4B4B2B2B2Z0Z0Z0'    // linha 49
              ]
            },
            '2': {
              x: 30, y: 45,
              linhas: [
                'A5A5A5A5A5A5A3A3A2Z0Z0Z0',   // linha 45
                'A5A4A4A5A5A4A3A3A2Z0Z0Z0',   // linha 46
                'A5A4A4A5A5A5A3A3A3A2Z0Z0',   // linha 47
                'A5A4A3A4A4A5A4A3A3A3A2Z0',   // linha 48
                'A5A5A3A4A4A4A5A3A3B3B3B2',   // linha 49
                'A5A5A3A3A3A4B5B4B4B2B2Z0',   // linha 50
                'B5B5B4B4B4B4B2B2B2Z0Z0Z0'    // linha 51
              ]
            },
            '-2': {
              x: 30, y: 45,
              linhas: [
                'A5A5A5A3A3A3A2Z0Z0',   // linha 45
                'A5A4A5A4A3A3A3A2Z0',   // linha 46
                'A5A5A4A5A3A3B3B3B2',   // linha 47
                'A5A3A4B5B4B4B2B2Z0',   // linha 48
                'B4B4B4B2B2B2Z0Z0Z0'    // linha 49
              ]
            },
            '-1': {
              x: 30, y: 45,
              linhas: [
                'A5A4A5A5A3A3A3A2Z0Z0',   // linha 45
                'A5A4A4A5A4A3A3A3A2Z0',   // linha 46
                'A5A5A3A4A5A3A3B3B3B2',   // linha 47
                'A5A5A3A4B5B4B4B2B2Z0',   // linha 48
                'B5B4B4B4B2B2B2Z0Z0Z0'    // linha 49
              ]
            }
          }
        } }
      },
      pernaDir: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 20, y: 45,
              linhas: [
                'Z0Z0A2A6A6A5A5A4A4A5',   // linha 45
                'Z0A2A6A6A5A5A5A4A5A5',   // linha 46
                'B2B6B5A5A5A5A3A4A5A5',   // linha 47
                'Z0B2B6B5B5B5B4B4B5B5',   // linha 48
                'Z0Z0B2B2B2B2B2B2B2B2'    // linha 49
              ]
            },
            '1': {
              x: 19, y: 45,
              linhas: [
                'Z0Z0A2A6A6A5A5A4A4A4A5',   // linha 45
                'Z0A2A6A6A5A5A5A4A4A5A5',   // linha 46
                'B2B6B5A5A5A5A3A3A4A5A5',   // linha 47
                'Z0B2B6B5B5B5B4B4B4B5B5',   // linha 48
                'Z0Z0B2B2B2B2B2B2B2B2B2'    // linha 49
              ]
            },
            '2': {
              x: 19, y: 45,
              linhas: [
                'Z0Z0A2A6A5A5A4A4A4A5A5',   // linha 45
                'Z0Z0A2A6A5A5A5A5A4A5A5',   // linha 46
                'Z0Z0A2A6A6A5A5A4A4A4A5',   // linha 47
                'Z0A2A6A6A5A5A5A4A4A5A5',   // linha 48
                'B2B6B5A5A5A5A3A3A4A5A5',   // linha 49
                'Z0B2B6B5B5B5B4B4B4B5B5',   // linha 50
                'Z0Z0B2B2B2B2B2B2B2B2B2'    // linha 51
              ]
            },
            '-2': {
              x: 22, y: 45,
              linhas: [
                'Z0Z0A2A6A6A5A5A4',   // linha 45
                'Z0A2A6A6A5A5A5A4',   // linha 46
                'B2B6B5A5A5A5A3A5',   // linha 47
                'Z0B2B6B5B5B5B4B4',   // linha 48
                'Z0Z0B2B2B2B2B2B2'    // linha 49
              ]
            },
            '-1': {
              x: 21, y: 45,
              linhas: [
                'Z0Z0A2A6A6A5A5A4A5',   // linha 45
                'Z0A2A6A6A5A5A5A4A5',   // linha 46
                'B2B6B5A5A5A5A3A5A5',   // linha 47
                'Z0B2B6B5B5B5B4B4B5',   // linha 48
                'Z0Z0B2B2B2B2B2B2B2'    // linha 49
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  vestidoSimples: {
    nome: 'Vestido simples',
    guia: 'roupas',
    tipo: 'vestido',
    etiquetas: ['vestido', 'simples', 'verão', 'casual'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Vestido', padrao: '#e3b23c', opcoes: ['#e3b23c', '#e07aa0', '#a8321f', '#2f5fa8', '#4f7a3a', '#2b2b2b', '#f2f2f2'] },
      B: { rotulo: 'Cinto', padrao: '#6b4226', opcoes: ['#6b4226', '#2b2b2b', '#f2f2f2', '#a8321f'] }
    },
    pecas: {
      peito: {
        cobre: 'A', gola: 'redonda',
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A5A3A3Z0Z0Z0Z0Z0Z0A3A3A3A3Z0',   // linha 31
              'A5A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A4A3',   // linha 32
              'A5A5A5A5A5A3A3A3A3A3A4A4A3A3A4',   // linha 33
              'A4A5A5A5A5A5A5A5A5A5A4A4A4A4A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A4A4A4A4A3',   // linha 35
              'A4A5A5A5A5A5A5A5A4A4A4A4A4A4A3',   // linha 36
              'A3A4A4A5A5A5A5A4A4A4A4A4A3A3A2',   // linha 37
              'Z0A3A4A4A4A4A4A4A3A3A3A3A3A3Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A5A3A3Z0Z0Z0Z0Z0Z0Z0A3A3A3A3Z0Z0',   // linha 31
              'A5A5A5A5A3A3Z0Z0Z0Z0Z0A3A4A4A4A3Z0',   // linha 32
              'A5A5A5A5A5A5A3A3A3A3A3A4A4A4A3A3A4',   // linha 33
              'A4A5A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 35
              'A4A5A5A5A5A5A5A5A5A4A4A4A4A4A4A4A3',   // linha 36
              'A3A4A4A4A5A5A5A5A4A4A4A4A4A4A3A3A2',   // linha 37
              'Z0A3A4A4A4A4A4A4A4A3A3A3A3A3A3A3Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A3A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A5A3A3A3Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3Z0',   // linha 31
              'A5A5A5A5A5A3A3Z0Z0Z0Z0Z0A3A4A4A4A4A3',   // linha 32
              'A5A5A5A5A5A5A5A3A3A3A3A3A4A4A4A3A3A4',   // linha 33
              'A4A5A5A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 35
              'A4A5A5A5A5A5A5A5A5A5A4A4A4A4A4A4A4A3',   // linha 36
              'A3A4A4A4A5A5A5A5A5A4A4A4A4A4A4A3A3A2',   // linha 37
              'Z0A3A4A4A4A4A4A4A4A4A3A3A3A3A3A3A3Z0'    // linha 38
            ]
          },
          '-2': {
            x: 24, y: 30,
            linhas: [
              'Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 30
              'Z0A6A5Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 31
              'Z0A5A5A3Z0Z0Z0Z0Z0A3A4Z0',   // linha 32
              'A5A5A5A5A3A3A3A3A3A4A4A4',   // linha 33
              'A4A5A5A5A5A5A5A5A5A4A4A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A4A4A3',   // linha 35
              'A4A5A5A5A5A5A5A4A4A4A4A3',   // linha 36
              'Z0A3A4A5A5A5A4A4A4A4A4A2',   // linha 37
              'Z0Z0A3A4A4A4A4A3A3A3A3A3'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0',   // linha 30
              'A6A5A3Z0Z0Z0Z0Z0Z0A3A3A3Z0',   // linha 31
              'A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A3',   // linha 32
              'A5A5A5A5A3A3A3A3A3A4A4A3A4',   // linha 33
              'A4A5A5A5A5A5A5A5A5A4A4A4A3',   // linha 34
              'A3A5A5A5A5A5A5A5A5A4A4A4A3',   // linha 35
              'A4A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 36
              'A3A4A4A5A5A5A4A4A4A4A4A3A2',   // linha 37
              'Z0A3A4A4A4A4A4A3A3A3A3A3Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A5A3Z0Z0Z0Z0Z0Z0A3A3A3Z0',   // linha 31
                'A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A3',   // linha 32
                'A5A5A5A5A3A3A3A3A3A4A4A3A4',   // linha 33
                'A4A5A5A5A5A5A5A5A5A4A4A4A3',   // linha 34
                'A3A5A5A5A5A5A5A5A5A4A4A4A3',   // linha 35
                'Z0A4A5A5A5A5A5A4A4A4A4A4A3',   // linha 36
                'Z0A3A4A5A5A5A4A4A4A4A4A3A2',   // linha 37
                'Z0Z0A3A4A4A4A4A3A3A3A3Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A5A3Z0Z0Z0Z0Z0Z0A3A3A3Z0Z0Z0',   // linha 31
                'A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A3Z0Z0',   // linha 32
                'A5A5A5A5A3A3A3A3A3A4A4A3A3A4Z0',   // linha 33
                'A4A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 34
                'A3A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 35
                'A4A5A5A5A5A5A5A4A4A4A4A4A4A4A3',   // linha 36
                'A3A4A4A5A5A5A4A4A4A4A4A4A3A3A2',   // linha 37
                'Z0A3A4A4A4A4A4A3A3A3A3A3A3A3Z0',   // linha 38
                'Z0Z0Z0A3A4A4A4A3Z0A3A3A3Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 23, y: 30,
              linhas: [
                'Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'Z0A6A5A3Z0Z0Z0Z0Z0Z0A3A3A3A3Z0Z0',   // linha 31
                'A5A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A4A3Z0',   // linha 32
                'A5A5A5A5A3Z0Z0Z0Z0Z0A3A4A4A4A4A3',   // linha 33
                'A5A5A5A5A5A3A3A3A3A3A4A4A4A3A3A4',   // linha 34
                'A4A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 35
                'A3A5A5A5A5A5A5A5A5A5A4A4A4A4A4A3',   // linha 36
                'A4A5A5A5A5A5A5A5A4A4A4A4A4A4A4A3',   // linha 37
                'Z0A4A5A5A5A5A5A5A4A4A4A4A4A4A4A3',   // linha 38
                'Z0Z0A3A4A5A5A5A4A4A4Z0A4A3A3A2Z0',   // linha 39
                'Z0Z0Z0A3A4A4A4A4Z0Z0Z0A3A3A3Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A3A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 30
                'A6A5Z0Z0Z0Z0Z0Z0A3A3A3',   // linha 31
                'A5A5A3Z0Z0Z0Z0Z0A3A4A3',   // linha 32
                'A5A5A5A3A3A3A3A3A4A4A4',   // linha 33
                'A4A5A5A5A5A5A5A5A4A4A3',   // linha 34
                'A3A5A5A5A5A5A5A5A4A4A3',   // linha 35
                'Z0A4A5A5A5A5A4A4A4A4A3',   // linha 36
                'Z0Z0A3A5A5A4A4A4A4A4Z0',   // linha 37
                'Z0Z0A3A4A4A4A3A3A3Z0Z0'    // linha 38
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0',   // linha 30
                'A6A5Z0Z0Z0Z0Z0Z0A3A3A3Z0',   // linha 31
                'A5A5A3Z0Z0Z0Z0Z0A3A4A3Z0',   // linha 32
                'A5A5A5A3A3A3A3A3A4A4A4Z0',   // linha 33
                'A4A5A5A5A5A5A5A5A4A4A4A3',   // linha 34
                'A3A5A5A5A5A5A5A5A4A4A4A3',   // linha 35
                'A4A5A5A5A5A5A4A4A4A4A4A3',   // linha 36
                'Z0A3A4A5A5A4A4A4A4A4A2Z0',   // linha 37
                'Z0Z0A3A4A4A4A3A3A3Z0Z0Z0'    // linha 38
              ]
            }
          }
        } }
      },
      ombroEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 35, y: 31,
            linhas: [
              'A3A3Z0',   // linha 31
              'Z0Z0A3',   // linha 32
              'Z0Z0A3',   // linha 33
              'Z0Z0A4',   // linha 34
              'Z0Z0A3'    // linha 35
            ]
          },
          '1': {
            x: 35, y: 31,
            linhas: [
              'A3A3Z0Z0',   // linha 31
              'Z0Z0A3Z0',   // linha 32
              'Z0Z0A3A3',   // linha 33
              'Z0Z0A4A4',   // linha 34
              'Z0Z0A3A3'    // linha 35
            ]
          },
          '2': {
            x: 35, y: 31,
            linhas: [
              'A3A3A3Z0',   // linha 31
              'Z0Z0A3A3',   // linha 32
              'Z0Z0A3A3',   // linha 33
              'Z0Z0A4A4',   // linha 34
              'Z0Z0A3A3'    // linha 35
            ]
          },
          '-2': {
            x: 36, y: 33,
            linhas: [
              'A3',   // linha 33
              'A4',   // linha 34
              'A3'    // linha 35
            ]
          },
          '-1': {
            x: 35, y: 31,
            linhas: [
              'A3Z0Z0',   // linha 31
              'Z0A3Z0',   // linha 32
              'Z0Z0A3',   // linha 33
              'Z0Z0A4',   // linha 34
              'Z0Z0A3'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 36, y: 31,
              linhas: [
                'A3Z0',   // linha 31
                'Z0A3',   // linha 32
                'Z0A3',   // linha 33
                'Z0A4',   // linha 34
                'Z0A3'    // linha 35
              ]
            },
            '1': {
              x: 36, y: 31,
              linhas: [
                'A3A3Z0',   // linha 31
                'Z0Z0A3',   // linha 32
                'Z0Z0A3',   // linha 33
                'Z0Z0A4',   // linha 34
                'Z0Z0A3'    // linha 35
              ]
            },
            '2': {
              x: 36, y: 31,
              linhas: [
                'A3A3A3Z0',   // linha 31
                'Z0Z0A3A3',   // linha 32
                'Z0Z0A3A3',   // linha 33
                'Z0Z0A4A4',   // linha 34
                'Z0Z0A3A3'    // linha 35
              ]
            },
            '-2': {
              x: 36, y: 33,
              linhas: [
                'A3',   // linha 33
                'A4',   // linha 34
                'A3'    // linha 35
              ]
            },
            '-1': {
              x: 35, y: 31,
              linhas: [
                'A3Z0',   // linha 31
                'Z0A3',   // linha 32
                'Z0A3',   // linha 33
                'Z0A4',   // linha 34
                'Z0A3'    // linha 35
              ]
            }
          }
        } }
      },
      ombroDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0A5A5',   // linha 31
              'Z0A5A5A6',   // linha 32
              'A5A6A6A5',   // linha 33
              'A6A5A5A5',   // linha 34
              'A3A3A3A5'    // linha 35
            ]
          },
          '1': {
            x: 19, y: 31,
            linhas: [
              'Z0Z0A5A5A5',   // linha 31
              'Z0A5A5A6A6',   // linha 32
              'A5A6A6A6A5',   // linha 33
              'A6A5A5A5A5',   // linha 34
              'A3A3A3A3A5'    // linha 35
            ]
          },
          '2': {
            x: 19, y: 31,
            linhas: [
              'Z0A5A5A5A5',   // linha 31
              'A5A5A5A6A6',   // linha 32
              'A5A6A6A6A5',   // linha 33
              'A6A5A5A5A5',   // linha 34
              'A3A3A3A3A5'    // linha 35
            ]
          },
          '-2': {
            x: 21, y: 32,
            linhas: [
              'Z0A5A6',   // linha 32
              'Z0A5A5',   // linha 33
              'A6A5A5',   // linha 34
              'A3A3A5',   // linha 35
              'A3A3A5'    // linha 36
            ]
          },
          '-1': {
            x: 20, y: 31,
            linhas: [
              'Z0Z0Z0A5',   // linha 31
              'Z0Z0A5A6',   // linha 32
              'Z0A5A6A5',   // linha 33
              'A6A5A5A5',   // linha 34
              'A3A3A3A5'    // linha 35
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 31,
              linhas: [
                'Z0Z0A5',   // linha 31
                'Z0A5A6',   // linha 32
                'A5A6A5',   // linha 33
                'A6A5A5',   // linha 34
                'A3A3A5'    // linha 35
              ]
            },
            '1': {
              x: 20, y: 31,
              linhas: [
                'Z0Z0A5A5',   // linha 31
                'Z0A5A5A6',   // linha 32
                'A5A6A6A5',   // linha 33
                'A6A5A5A5',   // linha 34
                'A3A3A3A5'    // linha 35
              ]
            },
            '2': {
              x: 19, y: 31,
              linhas: [
                'Z0Z0Z0A5A5',   // linha 31
                'Z0A5A5A6A6',   // linha 32
                'A5A6A6A6A5',   // linha 33
                'A6A5A5A5A5',   // linha 34
                'A3A3A3A3A5'    // linha 35
              ]
            },
            '-2': {
              x: 23, y: 32,
              linhas: [
                'A5A6',   // linha 32
                'A5A5',   // linha 33
                'A6A5',   // linha 34
                'A3A5'    // linha 35
              ]
            },
            '-1': {
              x: 23, y: 31,
              linhas: [
                'Z0A5',   // linha 31
                'A5A6',   // linha 32
                'A5A5',   // linha 33
                'A6A5',   // linha 34
                'A3A5'    // linha 35
              ]
            }
          }
        } }
      },
      abdomen: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 39,
            linhas: [
              'B3B4B4B5B5B6B5B5B4B3B3B3',   // linha 39
              'B4B4B5B5B5B5B5B5B4B3B3B3',   // linha 40
              'A5A4A4A4A4A5A5A4A4A4A4A4',   // linha 41
              'A5A4A4A4A4A5A5A4A4A4A3A3',   // linha 42
              'A6A5A5A4A5A5A5A5A4A4A4A4',   // linha 43
              'A6A5A5A4A5A5A5A5A4A4A4A4'    // linha 44
            ]
          },
          '1': {
            x: 22, y: 39,
            linhas: [
              'Z0B3B4B4B4B5B5B6B5B5B4B3B3B3B3Z0',   // linha 39
              'A3A4A4A4A4A5A5A6A5A5A4A3A3A3A3A3',   // linha 40
              'B4B4B4B5B5B5B5B5B5B5B4B3B3B3B3B3',   // linha 41
              'A5A4A4A4A4A4A4A5A5A4A4A4A4A4A4A4',   // linha 42
              'A5A4A4A4A4A4A4A5A5A4A4A4A3A3A3A3',   // linha 43
              'A5A4A4A4A4A4A4A5A5A4A4A4A3A3A3A3',   // linha 44
              'Z0A6A5A5A4A4A5A5A5A5A4A4A4A4A4Z0'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 39,
            linhas: [
              'Z0B3B4B4B4B4B5B5B6B5B5B4B3B3B3B3B3B3',   // linha 39
              'A3A4A4A4A4A4A5A5A6A5A5A4A3A3A3A3A3A3',   // linha 40
              'B4B4B4B4B5B5B5B5B5B5B5B4B3B3B3B3B3B3',   // linha 41
              'A4A4A4A4A5A5A5A5A5A5A5A4A3A3A3A3A3A3',   // linha 42
              'A5A4A4A4A4A4A4A4A5A5A4A4A4A4A4A4A4A4',   // linha 43
              'A5A4A4A4A4A4A4A4A5A5A4A4A4A3A3A3A3A3',   // linha 44
              'Z0A5A4A4A4A4A4A4A5A5A4A4A4A3A3A3A3Z0',   // linha 45
              'Z0Z0A6A5A5A4A4A5A5A5A5A4A4A4A4A4Z0Z0'    // linha 46
            ]
          },
          '-2': {
            x: 25, y: 39,
            linhas: [
              'B3B4B4B5B6B5B5B4B3B3',   // linha 39
              'Z0B4B5B5B5B5B5B4B3Z0',   // linha 40
              'Z0A5A4A4A5A5A4A4A4Z0',   // linha 41
              'Z0A5A4A4A5A5A4A4A4Z0',   // linha 42
              'Z0A6A5A5A5A5A5A4A4Z0',   // linha 43
              'Z0Z0Z0A5A5A5A5A4Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 39,
            linhas: [
              'B3B4B4B5B6B5B5B4B3B3',   // linha 39
              'B4B4B5B5B5B5B5B4B3B3',   // linha 40
              'A5A4A4A4A5A5A4A4A4A4',   // linha 41
              'A5A4A4A4A5A5A4A4A4A3',   // linha 42
              'A6A5A4A5A5A5A5A4A4A4',   // linha 43
              'Z0Z0Z0A5A5A5A5A4A4Z0'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 25, y: 39,
              linhas: [
                'Z0B3B4B5B6B5B5B4B3Z0',   // linha 39
                'Z0Z0B4B5B5B5B5B4B3Z0',   // linha 40
                'Z0A5A4A4A5A5A4A4A4Z0',   // linha 41
                'Z0A5A4A4A5A5A4A4A4A3',   // linha 42
                'A6A5A4A5A5A5A5A4A4A4'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 39,
              linhas: [
                'Z0B3B4B4B5B6B5B5B4B3B3Z0',   // linha 39
                'Z0B4B4B5B5B5B5B5B4B3B3Z0',   // linha 40
                'Z0A5A4A4A4A5A5A4A4A4A4A4',   // linha 41
                'A5A4A4A4A4A5A5A4A4A4A3A3',   // linha 42
                'A6A5A5A4A5A5A5A5A4A4A4A4',   // linha 43
                'Z0A6A5A4A5A5A5A5A4A4A4Z0'    // linha 44
              ]
            },
            '2': {
              x: 23, y: 39,
              linhas: [
                'Z0B3B4B4B5B5B6B5B5B4B3B3B3Z0',   // linha 39
                'A3A4A4A4A5A5A6A5A5A4A3A3A3A3',   // linha 40
                'B4B4B4B5B5B5B5B5B5B4B3B3B3B3',   // linha 41
                'A4A4A4A5A5A5A5A5A5A4A3A3A3A3',   // linha 42
                'A5A4A4A4A4A4A5A5A4A4A4A4A4A4',   // linha 43
                'A5A4A4A4A4A4A5A5A4A4A4A3A3A3',   // linha 44
                'Z0A5A4A4A4A4A5A5A4A4A4A3A3Z0',   // linha 45
                'Z0Z0A6A5A4A5A5A5A5A4A4A4Z0Z0'    // linha 46
              ]
            },
            '-2': {
              x: 27, y: 39,
              linhas: [
                'B3B5B6B5B5B4B3',   // linha 39
                'Z0B5B5B5B5B4Z0',   // linha 40
                'A5A4A5A5A4A4A4',   // linha 41
                'A5A4A5A5A4A4A4',   // linha 42
                'A6A5A5A5A5A4A4'    // linha 43
              ]
            },
            '-1': {
              x: 26, y: 39,
              linhas: [
                'Z0B3B5B6B5B5B4B3Z0',   // linha 39
                'Z0B4B5B5B5B5B4B3Z0',   // linha 40
                'A5A4A4A5A5A4A4A4A4',   // linha 41
                'A5A4A4A5A5A4A4A4A3',   // linha 42
                'A6A5A5A5A5A5A4A4A4'    // linha 43
              ]
            }
          }
        } }
      },
      bracoEsq: {
        cobre: 'A', faixa: { de: 'cima', linhas: 2 }
      },
      bracoDir: {
        cobre: 'A', faixa: { de: 'cima', linhas: 2 },
        niveis: {
          '0': {
            x: 23, y: 36,
            linhas: [
              'A3'    // linha 36
            ]
          },
          '1': {
            x: 23, y: 36,
            linhas: [
              'A3'    // linha 36
            ]
          },
          '2': {
            x: 21, y: 34,
            linhas: [
              'A3'    // linha 34
            ]
          },
          '-2': {
            x: 22, y: 36,
            linhas: [
              'A3'    // linha 36
            ]
          },
          '-1': {
            x: 23, y: 36,
            linhas: [
              'A3'    // linha 36
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 36,
              linhas: [
                'A3'    // linha 36
              ]
            },
            '1': {
              x: 23, y: 36,
              linhas: [
                'A3'    // linha 36
              ]
            },
            '2': {
              x: 23, y: 36,
              linhas: [
                'A3'    // linha 36
              ]
            },
            '-2': {
              x: 24, y: 36,
              linhas: [
                'A3'    // linha 36
              ]
            },
            '-1': {
              x: 24, y: 36,
              linhas: [
                'A3'    // linha 36
              ]
            }
          }
        } }
      },
      quadril: {
        cobre: 'A',
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 42,
              linhas: [
                'Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'Z0A3A3A3A3A3Z0Z0A3A3A3A3A3Z0',   // linha 43
                'A3A6A5A4A5A5A5A4A5A5A3A4A4A2',   // linha 44
                'A6A5A5A4A6A5A5A4A5A5A4A3A4A3'    // linha 45
              ]
            },
            '1': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A3A3A3A3A3A3A3Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A3A6A5A4A4A5A5A5A4A5A5A3A4A4A4A2',   // linha 44
                'Z0A6A5A5A4A6A5A5A4A5A5A4A3A4A3Z0'    // linha 45
              ]
            },
            '2': {
              x: 22, y: 41,
              linhas: [
                'Z0Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
                'Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
                'A3A3A3A3A3A3A3Z0Z0A3A3A3A3A3A3A3',   // linha 43
                'A3A6A5A4A4A5A5A5A4A5A5A3A4A4A4A2',   // linha 44
                'A6A5A5A4A4A6A5A5A4A5A5A4A3A4A4A3',   // linha 45
                'Z0A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A3Z0'    // linha 46
              ]
            },
            '-2': {
              x: 25, y: 43,
              linhas: [
                'A3A3A3A3Z0Z0A3A3A3A3',   // linha 43
                'A3A6A4A5A5A4A5A5A3A4',   // linha 44
                'A6A5A4A5A5A4A5A5A4A3'    // linha 45
              ]
            },
            '-1': {
              x: 24, y: 43,
              linhas: [
                'Z0A3A3A3A3Z0Z0A3A3A3A3Z0',   // linha 43
                'A3A6A5A5A5A5A4A5A5A3A4A2',   // linha 44
                'A6A5A5A6A5A5A4A5A5A4A3A3'    // linha 45
              ]
            }
          }
        } }
      },
      pernaEsq: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 45,
              linhas: [
                'A4A5A5A4A3A4A3A2',   // linha 45
                'A4A4A5A5A3A4A4A2',   // linha 46
                'A4A4A5A5A3A2A2Z0',   // linha 47
                'A3A3A3A3A3Z0Z0Z0'    // linha 48
              ]
            },
            '1': {
              x: 30, y: 45,
              linhas: [
                'A4A5A5A5A4A3A4A3A2',   // linha 45
                'A4A4A5A5A5A3A4A4A2',   // linha 46
                'A4A4A5A5A5A3A2A2Z0',   // linha 47
                'A3A3A3A3A3A3Z0Z0Z0'    // linha 48
              ]
            },
            '2': {
              x: 30, y: 45,
              linhas: [
                'A5A5A4A4A4A4A4A3A2',   // linha 45
                'A4A5A5A5A5A3A4A4A2',   // linha 46
                'A4A5A5A5A4A3A4A3A2',   // linha 47
                'A4A4A5A5A5A3A4A4A2',   // linha 48
                'A4A4A5A5A5A3A2A2Z0',   // linha 49
                'A3A3A3A3A3A3A3Z0Z0'    // linha 50
              ]
            },
            '-2': {
              x: 30, y: 45,
              linhas: [
                'A5A4A3A4A3A2',   // linha 45
                'A5A5A3A4A4A2',   // linha 46
                'A5A5A3A2A2Z0',   // linha 47
                'A3A3A3Z0Z0Z0'    // linha 48
              ]
            },
            '-1': {
              x: 30, y: 45,
              linhas: [
                'A4A5A4A3A4A3A2',   // linha 45
                'A4A5A5A3A4A4A2',   // linha 46
                'A4A5A5A3A2A2Z0',   // linha 47
                'A3A3A3A3Z0Z0Z0'    // linha 48
              ]
            }
          }
        } }
      },
      pernaDir: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 22, y: 45,
              linhas: [
                'A3A6A5A5A4A6A5A5',   // linha 45
                'A3A6A5A4A6A5A5A4',   // linha 46
                'Z0A3A3A4A6A5A5A4',   // linha 47
                'Z0Z0Z0A3A3A3A3A3'    // linha 48
              ]
            },
            '1': {
              x: 21, y: 45,
              linhas: [
                'A3A6A5A5A4A6A6A5A5',   // linha 45
                'A3A6A5A4A6A5A5A5A4',   // linha 46
                'Z0A3A3A4A6A5A5A5A4',   // linha 47
                'Z0Z0Z0A3A3A3A3A3A3'    // linha 48
              ]
            },
            '2': {
              x: 21, y: 45,
              linhas: [
                'A3A6A5A4A5A5A5A5A5',   // linha 45
                'A3A6A5A4A5A5A5A5A5',   // linha 46
                'A3A6A5A5A4A6A6A5A5',   // linha 47
                'A3A6A5A4A6A5A5A5A4',   // linha 48
                'Z0A3A3A4A6A5A5A5A4',   // linha 49
                'Z0Z0A3A3A3A3A3A3A3'    // linha 50
              ]
            },
            '-2': {
              x: 24, y: 45,
              linhas: [
                'A3A6A5A5A4A6',   // linha 45
                'A3A6A5A4A6A5',   // linha 46
                'Z0A3A3A4A6A5',   // linha 47
                'Z0Z0Z0A3A3A3'    // linha 48
              ]
            },
            '-1': {
              x: 23, y: 45,
              linhas: [
                'A3A6A5A5A4A6A5',   // linha 45
                'A3A6A5A4A6A5A4',   // linha 46
                'Z0A3A3A4A6A5A4',   // linha 47
                'Z0Z0Z0A3A3A3A3'    // linha 48
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  sapatoSocial: {
    nome: 'Sapato social',
    guia: 'roupas',
    tipo: 'sapato',
    etiquetas: ['sapato', 'social', 'formal', 'couro'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Sapato', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#3b2a1e', '#6b4226', '#8b1e2d'] },
      B: { rotulo: 'Sola', padrao: '#6b5440', opcoes: ['#6b5440', '#2b2b2b'] }
    },
    pecas: {
      peEsq: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 30, y: 51,
            linhas: [
              'Z0A3Z0Z0A4A3A3Z0',   // linha 51
              'A5A5A2A2A3A3A4A4',   // linha 52
              'A5A5A6A5B2B4B5B5'    // linha 53
            ]
          },
          '1': {
            x: 30, y: 51,
            linhas: [
              'Z0A3Z0Z0A4A3A3Z0Z0',   // linha 51
              'A5A5A2A2A3A3A3A4A4',   // linha 52
              'A5A5A6A5B2B2B4B5B5'    // linha 53
            ]
          },
          '2': {
            x: 30, y: 51,
            linhas: [
              'Z0A3Z0Z0A4A3A3Z0Z0Z0',   // linha 51
              'A5A5A2A2A2A3A3A3A4A4',   // linha 52
              'A5A5A6A6A5B2B4B4B5B5'    // linha 53
            ]
          },
          '-2': {
            x: 31, y: 51,
            linhas: [
              'A3Z0Z0A3A3Z0',   // linha 51
              'A5A5A2A3A4A4',   // linha 52
              'A5A5A5B2B5B5'    // linha 53
            ]
          },
          '-1': {
            x: 30, y: 51,
            linhas: [
              'Z0A3Z0Z0A3A3Z0',   // linha 51
              'A5A5A2A3A3A4A4',   // linha 52
              'A5A5A6B2B4B5B5'    // linha 53
            ]
          }
        }
      },
      peDir: {
        cobre: 'A',
        niveis: {
          '0': {
            x: 24, y: 51,
            linhas: [
              'Z0A2Z0Z0A3Z0',   // linha 51
              'A3A4A4A5A5A3',   // linha 52
              'B3B3B4A4A4A5'    // linha 53
            ]
          },
          '1': {
            x: 23, y: 51,
            linhas: [
              'Z0Z0A2Z0Z0A3Z0',   // linha 51
              'A3A4A4A4A5A5A3',   // linha 52
              'B3B3B4B4A4A4A5'    // linha 53
            ]
          },
          '2': {
            x: 23, y: 51,
            linhas: [
              'Z0Z0A2Z0Z0Z0A3Z0',   // linha 51
              'A3A4A4A4A5A5A5A3',   // linha 52
              'B3B3B3B4A4A4A4A5'    // linha 53
            ]
          },
          '-2': {
            x: 25, y: 51,
            linhas: [
              'A2Z0Z0A3',   // linha 51
              'A3A4A5A3',   // linha 52
              'B3B3A4A5'    // linha 53
            ]
          },
          '-1': {
            x: 24, y: 51,
            linhas: [
              'Z0A2Z0Z0A3',   // linha 51
              'A3A4A4A5A3',   // linha 52
              'B3B3B4A4A5'    // linha 53
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  chinelo: {
    nome: 'Chinelo',
    guia: 'roupas',
    tipo: 'sapato',
    etiquetas: ['chinelo', 'praia', 'verão', 'casa'],
    cores: {
      A: { rotulo: 'Tiras', padrao: '#2f5fa8', opcoes: ['#2f5fa8', '#2b2b2b', '#a8321f', '#4f7a3a', '#e07aa0'] },
      B: { rotulo: 'Sola', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#f2f2f2', '#2f5fa8', '#c9b48a'] }
    },
    pecas: {
      peEsq: {
        niveis: {
          '0': {
            x: 30, y: 51,
            linhas: [
              'Z0Z0Z0Z0Z0A4A3Z0',   // linha 51
              'A2A3A3A4A4A4Z0Z0',   // linha 52
              'B2B3B3B4B5B4B4B3'    // linha 53
            ]
          },
          '1': {
            x: 30, y: 51,
            linhas: [
              'Z0Z0Z0Z0Z0A4A3Z0Z0',   // linha 51
              'A2A3A3A4A4A4A4Z0Z0',   // linha 52
              'B2B3B3B4B5B5B4B4B3'    // linha 53
            ]
          },
          '2': {
            x: 30, y: 51,
            linhas: [
              'Z0Z0Z0Z0Z0A4A3Z0Z0Z0',   // linha 51
              'A2A3A3A3A4A4A4A4Z0Z0',   // linha 52
              'B2B3B3B3B4B5B4B4B4B3'    // linha 53
            ]
          },
          '-2': {
            x: 31, y: 51,
            linhas: [
              'Z0Z0Z0A4A3Z0',   // linha 51
              'A2A3A4A4Z0Z0',   // linha 52
              'B2B3B4B5B4B3'    // linha 53
            ]
          },
          '-1': {
            x: 30, y: 51,
            linhas: [
              'Z0Z0Z0Z0A4A3Z0',   // linha 51
              'A2A3A3A4A4Z0Z0',   // linha 52
              'B2B3B3B5B4B4B3'    // linha 53
            ]
          }
        }
      },
      peDir: {
        niveis: {
          '0': {
            x: 24, y: 51,
            linhas: [
              'Z0A5Z0Z0A5Z0',   // linha 51
              'Z0Z0A4A5A4Z0',   // linha 52
              'B6B5B5B5B5B5'    // linha 53
            ]
          },
          '1': {
            x: 23, y: 51,
            linhas: [
              'Z0Z0A5Z0Z0A5Z0',   // linha 51
              'Z0Z0A4A4A5A4Z0',   // linha 52
              'B6B5B5B5B5B5B5'    // linha 53
            ]
          },
          '2': {
            x: 23, y: 51,
            linhas: [
              'Z0Z0A5Z0Z0Z0A5Z0',   // linha 51
              'Z0Z0Z0A4A5A4A4Z0',   // linha 52
              'B6B5B5B5B5B5B5B5'    // linha 53
            ]
          },
          '-2': {
            x: 25, y: 51,
            linhas: [
              'A5Z0Z0A5',   // linha 51
              'Z0Z0A4Z0',   // linha 52
              'B6B5B5B5'    // linha 53
            ]
          },
          '-1': {
            x: 24, y: 51,
            linhas: [
              'Z0A5Z0Z0A5',   // linha 51
              'Z0Z0A4A4Z0',   // linha 52
              'B6B5B5B5B5'    // linha 53
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  sandalia: {
    nome: 'Sandália',
    guia: 'roupas',
    tipo: 'sapato',
    etiquetas: ['sandália', 'verão', 'tiras'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Tiras', padrao: '#8a5a34', opcoes: ['#8a5a34', '#2b2b2b', '#c9a14a', '#a8321f'] },
      B: { rotulo: 'Sola', padrao: '#5a3d26', opcoes: ['#5a3d26', '#c9b48a', '#2b2b2b'] }
    },
    pecas: {
      peEsq: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 51,
              linhas: [
                'Z0Z0Z0Z0A4A3A3Z0',   // linha 51
                'A2A3Z0A4A4Z0Z0Z0',   // linha 52
                'B2B3B4B5B5B4B4B2'    // linha 53
              ]
            },
            '1': {
              x: 30, y: 51,
              linhas: [
                'Z0Z0Z0Z0A4A3A3Z0Z0',   // linha 51
                'A2A3Z0A4A4A4Z0Z0Z0',   // linha 52
                'B2B3B4B5B5B5B4B4B2'    // linha 53
              ]
            },
            '2': {
              x: 30, y: 51,
              linhas: [
                'Z0Z0Z0Z0A4A3A3Z0Z0Z0',   // linha 51
                'A2A3Z0Z0A4A4Z0Z0Z0Z0',   // linha 52
                'B2B3B4B4B5B5B4B4B4B2'    // linha 53
              ]
            },
            '-2': {
              x: 31, y: 51,
              linhas: [
                'Z0Z0Z0A3A3Z0',   // linha 51
                'A2A3A4A4Z0Z0',   // linha 52
                'B2B3B5B5B4B2'    // linha 53
              ]
            },
            '-1': {
              x: 30, y: 51,
              linhas: [
                'Z0Z0Z0Z0A3A3Z0',   // linha 51
                'A2A3Z0A4Z0Z0Z0',   // linha 52
                'B2B3B4B5B4B4B2'    // linha 53
              ]
            }
          }
        } }
      },
      peDir: {
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 51,
              linhas: [
                'Z0Z0Z0Z0A4Z0',   // linha 51
                'A6A6Z0Z0A4A3',   // linha 52
                'B6B6B5B5B4B3'    // linha 53
              ]
            },
            '1': {
              x: 23, y: 51,
              linhas: [
                'Z0Z0Z0Z0Z0A4Z0',   // linha 51
                'A6A6Z0Z0Z0A4A3',   // linha 52
                'B6B6B5B5B5B4B3'    // linha 53
              ]
            },
            '2': {
              x: 23, y: 51,
              linhas: [
                'Z0Z0Z0Z0Z0Z0A4Z0',   // linha 51
                'A6A6A6Z0Z0A4A4A3',   // linha 52
                'B6B6B6B5B5B4B4B3'    // linha 53
              ]
            },
            '-2': {
              x: 25, y: 51,
              linhas: [
                'Z0Z0Z0A4',   // linha 51
                'A6A6A4A3',   // linha 52
                'B6B6B4B3'    // linha 53
              ]
            },
            '-1': {
              x: 24, y: 51,
              linhas: [
                'Z0Z0Z0Z0A4',   // linha 51
                'A6A6Z0A4A3',   // linha 52
                'B6B6B5B4B3'    // linha 53
              ]
            }
          }
        } }
      }
    }
  },

  meiasAltas: {
    nome: 'Meias altas',
    guia: 'roupas',
    tipo: 'meia',
    etiquetas: ['meia', 'alta', 'listras', 'esporte'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Meia', padrao: '#f2f2f2', opcoes: ['#f2f2f2', '#2b2b2b', '#a8321f', '#e07aa0'] },
      B: { rotulo: 'Listras', padrao: '#a8321f', opcoes: ['#a8321f', '#2f5fa8', '#2b2b2b', '#e3b23c'] }
    },
    pecas: {
      peEsq: { cobre: 'A' },
      peDir: { cobre: 'A' },
      pernaEsq: {
        cobre: 'A', faixa: { de: 'baixo', linhas: 5 },
        niveis: {
          '0': {
            x: 30, y: 47,
            linhas: [
              'B3B4B4B4B4B3',   // linha 47
              'Z0Z0Z0Z0Z0Z0',   // linha 48
              'B2B4B4B4B4B3'    // linha 49
            ]
          },
          '1': {
            x: 30, y: 47,
            linhas: [
              'B3B4B4B4B4B4B3',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'B2B4B4B4B4B3B2'    // linha 49
            ]
          },
          '2': {
            x: 30, y: 47,
            linhas: [
              'B3B4B4B4B4B4B4B3',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'B2B4B4B4B4B4B3Z0'    // linha 49
            ]
          },
          '-2': {
            x: 30, y: 47,
            linhas: [
              'B3B4B4B4B3',   // linha 47
              'Z0Z0Z0Z0Z0',   // linha 48
              'Z0B2B4B4B3'    // linha 49
            ]
          },
          '-1': {
            x: 30, y: 47,
            linhas: [
              'B3B4B4B4B3',   // linha 47
              'Z0Z0Z0Z0Z0',   // linha 48
              'B2B4B4B4B3'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 30, y: 47,
              linhas: [
                'B3B4B4B4B4B3',   // linha 47
                'Z0Z0Z0Z0Z0Z0',   // linha 48
                'B2B4B4B4B3Z0'    // linha 49
              ]
            },
            '1': {
              x: 30, y: 47,
              linhas: [
                'B3B4B4B4B4B4B3',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'B2B4B4B4B4B3Z0'    // linha 49
              ]
            },
            '2': {
              x: 30, y: 47,
              linhas: [
                'B3B4B4B4B4B4B4B4B3',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'B2B4B4B4B4B4B4B2Z0'    // linha 49
              ]
            },
            '-2': {
              x: 31, y: 47,
              linhas: [
                'B3B4B4B3',   // linha 47
                'Z0Z0Z0Z0',   // linha 48
                'B2B4B4B3'    // linha 49
              ]
            },
            '-1': {
              x: 30, y: 47,
              linhas: [
                'B3B4B4B4B3',   // linha 47
                'Z0Z0Z0Z0Z0',   // linha 48
                'Z0B2B4B4B3'    // linha 49
              ]
            }
          }
        } }
      },
      pernaDir: {
        cobre: 'A', faixa: { de: 'baixo', linhas: 5 },
        niveis: {
          '0': {
            x: 24, y: 47,
            linhas: [
              'B4B5B5B5B5B5',   // linha 47
              'Z0Z0Z0Z0Z0Z0',   // linha 48
              'B4B5B5B5B5B4'    // linha 49
            ]
          },
          '1': {
            x: 23, y: 47,
            linhas: [
              'B4B5B5B5B5B5B5',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'B3B4B5B5B5B5B4'    // linha 49
            ]
          },
          '2': {
            x: 22, y: 47,
            linhas: [
              'B3B4B5B5B5B5B5B5',   // linha 47
              'Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
              'Z0B4B5B5B5B5B5B5'    // linha 49
            ]
          },
          '-2': {
            x: 25, y: 47,
            linhas: [
              'B4B5B5B5B4',   // linha 47
              'Z0Z0Z0Z0Z0',   // linha 48
              'B4B5B5B4Z0'    // linha 49
            ]
          },
          '-1': {
            x: 24, y: 47,
            linhas: [
              'B4B5B5B5B5B4',   // linha 47
              'Z0Z0Z0Z0Z0Z0',   // linha 48
              'B4B5B5B5B4Z0'    // linha 49
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 47,
              linhas: [
                'B4B5B5B5B5B5',   // linha 47
                'Z0Z0Z0Z0Z0Z0',   // linha 48
                'Z0B4B5B5B5B4'    // linha 49
              ]
            },
            '1': {
              x: 23, y: 47,
              linhas: [
                'B4B5B5B5B5B5B5',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'Z0B4B5B5B5B5B4'    // linha 49
              ]
            },
            '2': {
              x: 21, y: 47,
              linhas: [
                'B4B5B5B5B5B5B5B5B5',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'Z0B4B5B5B5B5B5B5B5'    // linha 49
              ]
            },
            '-2': {
              x: 25, y: 47,
              linhas: [
                'B4B5B5B4',   // linha 47
                'Z0Z0Z0Z0',   // linha 48
                'B4B5B5B4'    // linha 49
              ]
            },
            '-1': {
              x: 25, y: 47,
              linhas: [
                'B4B5B5B5B4',   // linha 47
                'Z0Z0Z0Z0Z0',   // linha 48
                'B4B5B5B4Z0'    // linha 49
              ]
            }
          }
        } }
      }
    }
  },

  // ================================================================ ACESSÓRIOS
  // formato próprio na faixa dos olhos; a área B é a lente, meio transparente (alfa)
  oculos: {
    nome: 'Óculos',
    guia: 'acessorios',
    tipo: 'oculos',
    etiquetas: ['óculos', 'rosto', 'nerd'],
    cores: {
      A: { rotulo: 'Armação', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#6b5440', '#a8321f', '#c9a14a'] },
      B: { rotulo: 'Lente', padrao: '#9fd3ff', alfa: 0.35, opcoes: ['#9fd3ff', '#2b2b2b', '#c9a14a'] }
    },
    pecas: {
      faixaOlhos: {
        z: 14,
        niveis: {
          '0': {
            x: 25, y: 22,
            linhas: [
              'Z0A2A2A2A2A2A2Z0A2A2A2A2A2A2Z0',   // linha 22
              'A2A2B5B5B5B5A2A2A2B5B5B5B5A2A2',   // linha 23
              'Z0A2B5B5B5B5A2Z0A2B5B5B5B5A2Z0',   // linha 24
              'Z0Z0A2A2A2A2Z0Z0Z0A2A2A2A2Z0Z0'    // linha 25
            ]
          }
        }
      }
    }
  },

  // três camadas presas por âncora no alto da cabeça: servem em todos os tamanhos de testa sem redesenhar.
  // Nasceu de uma imagem do Gemini (23/12), convertida para a grade; o meio do fundo da aba foi completado pelo Claude.
  chapeuAbaLarga: {
    nome: 'Chapéu de aba larga',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['chapéu', 'cabeça', 'sol', 'aba larga', 'faixa'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 18,
    cores: {
      A: { rotulo: 'Chapéu', padrao: '#3fae5a', opcoes: ['#3fae5a', '#c2a36b', '#6b5440', '#2b2b2b', '#8b1e2d', '#2f5fa8'] },
      B: { rotulo: 'Faixa', padrao: '#e8a62c', opcoes: ['#e8a62c', '#e8e8e8', '#2b2b2b', '#a8321f', '#405684'] },
      C: { rotulo: 'Sombra', padrao: '#8a4a3a', alfa: 0.4, opcoes: ['#8a4a3a', '#2b2b2b'] }
    },
    pecas: {
      fundo: {   // o interior da aba, completo, atrás da cabeça
        z: 0.3,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 11, y: 19,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 19
              'A6A5A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A3',   // linha 20
              'A4A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A3A3Z0Z0',   // linha 21
              'Z0Z0A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A3A3Z0Z0Z0Z0',   // linha 22
              'Z0Z0Z0Z0A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'   // linha 24
            ]
          }
        }
      },
      copa: {   // a copa e a faixa
        z: 13.5,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 20, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A3A3Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0A6A6A6A6A5A4A4A4A4A3A3Z0Z0Z0',   // linha 7
              'Z0Z0Z0A6A6A6A5A5A5A5A5A4A4A4A3A3Z0Z0',   // linha 8
              'Z0Z0A6A6A6A5A5A5A5A5A5A4A4A4A3A3Z0Z0',   // linha 9
              'Z0Z0A6A5A5A5A5A5A5A5A5A5A4A4A4A3A3Z0',   // linha 10
              'Z0A6A6A5A5A5A5A5A5A5A5A5A4A4A4A3A3Z0',   // linha 11
              'Z0A6A5A5A5A5A5A5A5A5A5A4A4A4A3A3A3A3',   // linha 12
              'Z0A6A5A5A5A5A5A5A5A5A4A4A4B3B3B3B3B2',   // linha 13
              'Z0A6A5A5A5B6B6B5B5B5B4B4B4B3B3B3B2B2',   // linha 14
              'B5B5B5B6B6B6B5B5B5B5B4B4B4B3Z0Z0Z0Z0',   // linha 15
              'B5B5B5B6B6B6B5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'   // linha 16
            ]
          }
        }
      },
      aba: {   // a aba da frente e a sombra na testa (C, meio transparente)
        z: 13.6,
        pontos: { 1: 'cabeca' },
        prende: { em: 'testa', ponto: 'topo', meu: 'cabeca' },
        niveis: {
          '0': {
            x: 12, y: 15,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 15
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A4A4A4A4A4A4A4A4A4A4A3A3A3A3A3A3Z0',   // linha 16
              'Z0Z0Z0Z0A6A6A6A6A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A4A4A4A4A4A4A4A3A3',   // linha 17
              'Z0A6A6A6A6A6A6A6A6A6A6A6A6A6A5A5A5A5A5A5A5A5A5A5A5A5A5A5A4A3A2A2A2A2A3',   // linha 18
              'A6A6A5A2A2A2A2A2A2A3A4A4A4A4A4A4A4A4A4A4A4A4A4A4A4A4A2A2A2A2A2A2A2A3Z0',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2Z0Z0Z0Z0Z0Z0Z0Z0Z0'   // linha 20
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  boina: {
    nome: 'Boina de pintor',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['boina', 'pintor', 'artista', 'chapéu', 'frança'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 16,
    cores: {
      A: { rotulo: 'Boina', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#405684', '#4f7a3a', '#6b5440', '#e8a62c'] },
      B: { rotulo: 'Pontinha', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#e8a62c', '#e8e8e8'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 13, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0B4B4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0B4B6B6B4Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0Z0Z0B4B5B5B3Z0A3A3A5A5A5A5A5A4A4A4A2A2Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0Z0Z0Z0Z0B4B4B3A3A4A5A5A5A5A5A5A5A4A4A4A3A2Z0Z0',   // linha 9
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A4A4A4A4A5A5A5A5A5A5A4A4A4A3A3A2Z0',   // linha 10
              'Z0Z0Z0Z0Z0Z0A3A5A5A5A5A5A5A5A4A4A4A4A4A4A4A4A4A4A3A3A2',   // linha 11
              'Z0Z0Z0Z0Z0A3A6A6A6A5A5A5A5A5A4A4A4A4A4A4A4A4A4A4A3A3A2',   // linha 12
              'Z0Z0Z0Z0A3A6A6A6A6A5A5A4A4A4A3A4A4A4A4A4A4A4A3A3A3A3A2',   // linha 13
              'Z0Z0Z0A3A6A6A6A6A6A5A4A4A3A2A3A4A4A2A2A2A2A2A3A3A3A3A2',   // linha 14
              'Z0Z0A3A5A6A6A6A6A5A5A4A3A2A2A3A3A3A4A4A4A4A3A3A2A2A2Z0',   // linha 15
              'Z0Z0A3A6A6A6A6A5A5A4A3A2A3A3A4A4A4A4A4A4A4A3A3A3A2Z0Z0',   // linha 16
              'Z0A3A5A6A6A6A5A5A4A4A2A3A3A4A4A2A2A2A2A2A2A2A2A3A2Z0Z0',   // linha 17
              'Z0A3A5A5A5A5A5A4A4A2A3A3A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0Z0',   // linha 18
              'A3A4A5A5A5A5A4A4A2A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'A3A4A4A4A4A4A4A3A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'A3A4A4A4A4A4A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'A3A4A4A4A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 22
              'A3A3A4A4A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 23
              'Z0A2A3A3A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 24
              'Z0Z0A2A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 25
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  lapisNaOrelha: {
    nome: 'Lápis na orelha',
    guia: 'acessorios',
    tipo: 'orelha',
    etiquetas: ['lápis', 'orelha', 'artista', 'desenho', 'escola'],
    cores: {
      A: { rotulo: 'Lápis', padrao: '#e8b02c', opcoes: ['#e8b02c', '#a8321f', '#2f8a4a', '#2b2b2b'] },
      B: { rotulo: 'Borracha', padrao: '#e07aa0', opcoes: ['#e07aa0', '#f2f2f2', '#a8321f'] },
      C: { rotulo: 'Ponta', padrao: '#e6c79a', opcoes: ['#e6c79a', '#b8bcc4'] }
    },
    pecas: {
      orelhas: {
        z: 13.45,
        niveis: {
          '0': {
            x: 18, y: 18,
            linhas: [
              'Z0Z0Z0Z0Z0C5C2',   // linha 18
              'Z0Z0Z0A5A5Z0Z0',   // linha 19
              'Z0A6A5Z0Z0Z0Z0',   // linha 20
              'B5Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          },
          '1': {
            x: 18, y: 18,
            linhas: [
              'Z0Z0Z0Z0Z0C5C2',   // linha 18
              'Z0Z0Z0A5A5Z0Z0',   // linha 19
              'Z0A6A5Z0Z0Z0Z0',   // linha 20
              'B5Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          },
          '2': {
            x: 18, y: 18,
            linhas: [
              'Z0Z0Z0Z0Z0C5C2',   // linha 18
              'Z0Z0Z0A5A5Z0Z0',   // linha 19
              'Z0A6A5Z0Z0Z0Z0',   // linha 20
              'B5Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          },
          '-2': {
            x: 18, y: 18,
            linhas: [
              'Z0Z0Z0Z0Z0C5C2',   // linha 18
              'Z0Z0Z0A5A5Z0Z0',   // linha 19
              'Z0A6A5Z0Z0Z0Z0',   // linha 20
              'B5Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          },
          '-1': {
            x: 18, y: 18,
            linhas: [
              'Z0Z0Z0Z0Z0C5C2',   // linha 18
              'Z0Z0Z0A5A5Z0Z0',   // linha 19
              'Z0A6A5Z0Z0Z0Z0',   // linha 20
              'B5Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 18, y: 18,
              linhas: [
                'Z0Z0Z0Z0Z0C5C2',   // linha 18
                'Z0Z0Z0A5A5Z0Z0',   // linha 19
                'Z0A6A5Z0Z0Z0Z0',   // linha 20
                'B5Z0Z0Z0Z0Z0Z0'    // linha 21
              ]
            },
            '1': {
              x: 18, y: 18,
              linhas: [
                'Z0Z0Z0Z0Z0C5C2',   // linha 18
                'Z0Z0Z0A5A5Z0Z0',   // linha 19
                'Z0A6A5Z0Z0Z0Z0',   // linha 20
                'B5Z0Z0Z0Z0Z0Z0'    // linha 21
              ]
            },
            '2': {
              x: 18, y: 18,
              linhas: [
                'Z0Z0Z0Z0Z0C5C2',   // linha 18
                'Z0Z0Z0A5A5Z0Z0',   // linha 19
                'Z0A6A5Z0Z0Z0Z0',   // linha 20
                'B5Z0Z0Z0Z0Z0Z0'    // linha 21
              ]
            },
            '-2': {
              x: 18, y: 18,
              linhas: [
                'Z0Z0Z0Z0Z0C5C2',   // linha 18
                'Z0Z0Z0A5A5Z0Z0',   // linha 19
                'Z0A6A5Z0Z0Z0Z0',   // linha 20
                'B5Z0Z0Z0Z0Z0Z0'    // linha 21
              ]
            },
            '-1': {
              x: 18, y: 18,
              linhas: [
                'Z0Z0Z0Z0Z0C5C2',   // linha 18
                'Z0Z0Z0A5A5Z0Z0',   // linha 19
                'Z0A6A5Z0Z0Z0Z0',   // linha 20
                'B5Z0Z0Z0Z0Z0Z0'    // linha 21
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  oculosRedondo: {
    nome: 'Óculos redondo',
    guia: 'acessorios',
    tipo: 'oculos',
    etiquetas: ['óculos', 'redondo', 'grau'],
    cores: {
      A: { rotulo: 'Armação', padrao: '#c9a14a', opcoes: ['#c9a14a', '#2b2b2b', '#6b5440', '#a8321f', '#8a8f96'] },
      B: { rotulo: 'Lente', padrao: '#cfe8f7', alfa: 0.3, opcoes: ['#cfe8f7', '#9fd3ff', '#c9a14a'] }
    },
    pecas: {
      faixaOlhos: {
        z: 14,
        niveis: {
          '0': {
            x: 21, y: 20,
            linhas: [
              'A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0A5Z0Z0Z0Z0A6A4Z0Z0Z0Z0Z0A6A4Z0Z0',   // linha 21
              'Z0Z0Z0A5Z0Z0A6B6B4A4Z0Z0Z0A6B6B5A3Z0',   // linha 22
              'Z0Z0Z0Z0A5A6B6B4B5B4A3A4A5B6B4B5B3A3',   // linha 23
              'Z0Z0Z0Z0Z0A4B5B4B4B4A3Z0A4B5B4B5B3A3',   // linha 24
              'Z0Z0Z0Z0Z0Z0A4B4B3A3Z0Z0Z0A4B4B3A3Z0',   // linha 25
              'Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0Z0Z0A3A3Z0Z0'    // linha 26
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  oculosQuadrado: {
    nome: 'Óculos quadrado',
    guia: 'acessorios',
    tipo: 'oculos',
    etiquetas: ['óculos', 'quadrado', 'grau', 'nerd'],
    cores: {
      A: { rotulo: 'Armação', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#6b5440', '#a8321f', '#c9a14a', '#8a8f96'] },
      B: { rotulo: 'Lente', padrao: '#cfe8f7', alfa: 0.3, opcoes: ['#cfe8f7', '#9fd3ff', '#c9a14a'] }
    },
    pecas: {
      faixaOlhos: {
        z: 14,
        niveis: {
          '0': {
            x: 21, y: 20,
            linhas: [
              'A4A4A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0Z0A4A4A5A6A5A5A4A4A4Z0A6A5A5A4A4A4',   // linha 21
              'Z0Z0Z0A3A3A5B6B6B4B5A4A4A4B6B4B5B4A3',   // linha 22
              'Z0Z0Z0Z0Z0A5B6B4B4B5A4A3A4B4B4B5B4A3',   // linha 23
              'Z0Z0Z0Z0Z0A4B5B5B5B4A3Z0A3B5B5B4B3A2',   // linha 24
              'Z0Z0Z0Z0Z0A4A4A3A3A3A3Z0A3A3A3A3A2A2'    // linha 25
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  oculosDeSol: {
    nome: 'Óculos de sol',
    guia: 'acessorios',
    tipo: 'oculos',
    etiquetas: ['óculos', 'sol', 'escuro', 'aviador', 'praia'],
    cores: {
      A: { rotulo: 'Armação', padrao: '#c9a14a', opcoes: ['#c9a14a', '#2b2b2b', '#e8e8e8', '#a8321f'] },
      B: { rotulo: 'Lente', padrao: '#2b2b33', alfa: 0.92, opcoes: ['#2b2b33', '#405684', '#a8321f', '#c9721f', '#4f7a3a'] }
    },
    pecas: {
      faixaOlhos: {
        z: 14,
        niveis: {
          '0': {
            x: 21, y: 20,
            linhas: [
              'A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'Z0A6A6A6Z0A6B6B6B5A6A5A6A4B6B6B4B4Z0',   // linha 21
              'Z0Z0Z0A6A6B6B6B5B5B4B3A6B6B6B5B5B5B4',   // linha 22
              'Z0Z0Z0Z0Z0B6B5B5B4B4B3Z0B4B5B5B5B4B3',   // linha 23
              'Z0Z0Z0Z0Z0B3B5B4B4B3Z0Z0Z0B5B4B4B4B3',   // linha 24
              'Z0Z0Z0Z0Z0Z0B4B4B3Z0Z0Z0Z0Z0B4B3B3Z0',   // linha 25
              'Z0Z0Z0Z0Z0Z0Z0A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 26
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  boneAbaReta: {
    nome: 'Boné de aba reta',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['boné', 'aba reta', 'esporte', 'rua'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 17,
    cores: {
      A: { rotulo: 'Boné', padrao: '#2f5fa8', opcoes: ['#2f5fa8', '#2b2b2b', '#a8321f', '#4f7a3a', '#e8e8e8', '#e3b23c'] },
      B: { rotulo: 'Aba', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#2f5fa8', '#a8321f', '#4f7a3a', '#e8e8e8', '#e3b23c'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A6A6A4A4A4A3A3A3Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0A6A6A5A4A5A5A5A4A3A3A3A2Z0Z0',   // linha 11
              'Z0Z0A6A5A5A4A5A5A5A5A5A4A3A3A3A2Z0',   // linha 12
              'Z0A6A5A5A4A5A5A5A5A5A5A4A4A3A3A2A2',   // linha 13
              'Z0A6A5A5A4A5A5A5A5A5A5A5A4A3A3A3A2',   // linha 14
              'A5A5A5A5A4A5A5A5A5A5A4A4A4A3A3A3A2',   // linha 15
              'A5A5A5A5A4A5A5A5A5A4A4A4A4A3A3A2A2',   // linha 16
              'A4A5A5A5A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 17
              'A4A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      },
      aba: {
        z: 13.6,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 26, y: 17,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0B5B5B5B6B6B6B6B6B6B5B5B5B5B5B4',   // linha 17
              'B4B4B4B3B3B3B3B3B2B2B2B2B2B2B2B2B2Z0'    // linha 18
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  bonePraTras: {
    nome: 'Boné para trás',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['boné', 'virado', 'para trás', 'rua'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 15,
    cores: {
      A: { rotulo: 'Boné', padrao: '#a8321f', opcoes: ['#a8321f', '#4f7a3a', '#e8e8e8', '#e3b23c', '#2f5fa8', '#2b2b2b'] },
      B: { rotulo: 'Aba', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#2f5fa8', '#a8321f', '#4f7a3a', '#e8e8e8', '#e3b23c'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 10,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A6A6A5A4A4A3A2Z0Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0A6A6A5A5A5A5A4A4A4A3A2Z0Z0Z0',   // linha 11
              'Z0Z0A6A6A5A5A5A5A5A5A4A4A3A3A2Z0Z0',   // linha 12
              'Z0A6A6A5A5A5A5A5A5A5A4A4A4A3A3A2Z0',   // linha 13
              'Z0A6A5A5A5A5A5A5A5A5A4A4A4A3A3A2Z0',   // linha 14
              'A6A5A5A5A5A5A5A5A5A4A4A4A4A3A3A3A2',   // linha 15
              'A6A5A5A5A5A5A5A5A5A4A4A4A4A3A3A3A2',   // linha 16
              'A5A5A5A5A5A5A4A4A4A3A3A3A3A3A3A3A2',   // linha 17
              'A5A5A4A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 18
              'A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      },
      aba: {
        z: 13.6,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 14, y: 18,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0B6B6B6',   // linha 18
              'Z0Z0B6B6B5B5B5',   // linha 19
              'Z0B6B5B5B5B4B2',   // linha 20
              'B5B5B5B4B2B2Z0',   // linha 21
              'B3B3B2B2B2B2Z0',   // linha 22
              'Z0B3B3B3B2B2Z0'    // linha 23
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  gorroDeLa: {
    nome: 'Gorro de lã',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['gorro', 'lã', 'touca', 'frio', 'inverno'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 17,
    cores: {
      A: { rotulo: 'Gorro', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#405684', '#4f7a3a', '#8a8f96', '#e3b23c'] },
      B: { rotulo: 'Barra', padrao: '#e8e8e8', opcoes: ['#e8e8e8', '#2b2b2b', '#a8321f', '#405684'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 19, y: 9,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A2A2Z0Z0Z0Z0Z0Z0',   // linha 9
              'Z0Z0Z0Z0Z0A3A3A6A5A5A5A4A4A3A2A2Z0Z0Z0Z0',   // linha 10
              'Z0Z0Z0Z0A3A6A6A5A5A5A5A4A4A4A3A3A2Z0Z0Z0',   // linha 11
              'Z0Z0Z0A3A6A5A5A5A5A5A5A5A4A4A3A3A3A2Z0Z0',   // linha 12
              'Z0Z0A3A6A5A5A5A5A5A5A5A5A4A4A4A3A3A3A2Z0',   // linha 13
              'Z0Z0A3A6A5A5A5B3B3B3B3B3B3B3B3B2B2A3A2Z0',   // linha 14
              'Z0A3A6A6A5B3B3B6B6B4B5B5B4B5B5B4B4B2B2Z0',   // linha 15
              'Z0A3A5B3B3B6B4B5B5B4B5B5B4B5B5B4B5B4B4B2',   // linha 16
              'Z0B3B3B6B4B5B4B5B5B4B5B5B4B5B5B4B5B4B4B2',   // linha 17
              'B3B6B4B5B4B5B4B2B2B2B2B2B2B2B2B2B2B2B4B2',   // linha 18
              'B3B5B4B5B4B2B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B2',   // linha 19
              'B3B5B2B2B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 20
              'B2B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 21
            ]
          }
        }
      },
      pompom: {
        z: 13.55,
        opcional: 'Pompom',
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 5,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0B3B3B3Z0Z0',   // linha 5
              'Z0B3B6B5B4B3Z0',   // linha 6
              'B3B6B5B5B4B4B3',   // linha 7
              'B3B5B5B4B4B4B3'    // linha 8
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  turbante: {
    nome: 'Turbante',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['turbante', 'tecido', 'cultura', 'representatividade'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 16,
    cores: {
      A: { rotulo: 'Turbante', padrao: '#d98a2c', opcoes: ['#d98a2c', '#7a4fb0', '#a8321f', '#2f8a7a', '#e8e8e8', '#2b2b2b', '#c2558a'] },
      B: { rotulo: 'Broche', padrao: '#c9ced8', opcoes: ['#c9ced8', '#e3b23c', '#a8321f', '#2f8a7a'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 17, y: 6,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 6
              'Z0Z0Z0Z0Z0Z0Z0A3A3A6A6A6A6A5A5A4A3A3Z0Z0Z0Z0Z0Z0',   // linha 7
              'Z0Z0Z0Z0Z0A3A3A6A6A5A5A5A5A5A4A3A5A4A3A2Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0Z0A3A6A6A5A5A5A5A3A4A4A3A5A5A4A3A4A2Z0Z0Z0',   // linha 9
              'Z0Z0Z0A3A6A6A5A3A3A3A3A5A4A3A6A5A5A4A3A4A4A2Z0Z0',   // linha 10
              'Z0Z0A3A6A5A3A3A6A6A5A5A4A3A6A6B5A5A4A3A4A4A4A2Z0',   // linha 11
              'Z0A3A4A3A3A6A6A5A5A5A4A3A6A6B5B6B4A3A3A3A4A4A2Z0',   // linha 12
              'Z0A3A3A6A6A5A5A5A5A4A3A6A6A5B5B5B4A3A4A4A3A4A4A2',   // linha 13
              'A3A4A6A6A5A5A5A5A4A3A6A6A5A5A4B4B2A4A3A4A4A3A4A2',   // linha 14
              'A3A5A5A5A5A5A4A3A3A5A5A5A5A4A3B3A3A4A4A3A4A4A2A2',   // linha 15
              'A3A4A4A5A5A3A3A5A5A5A4A4A4A3B4B5B3A3A4A4A3A4A3A2',   // linha 16
              'A3A4A5A5A3A5A5A5A5A4A4A3A3B3B3B3B3B3A3A4A4A3A3A2',   // linha 17
              'A3A4A4A3A5A5A5A4A4A2A2Z0Z0Z0Z0Z0Z0Z0Z0A2A4A3A3A2',   // linha 18
              'A3A4A3A4A4A4A4A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3A2Z0',   // linha 19
              'Z0A2A4A4A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2Z0',   // linha 20
              'Z0A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2Z0Z0',   // linha 21
              'Z0Z0A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 22
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  hijab: {
    nome: 'Hijab',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['hijab', 'véu', 'lenço', 'cultura', 'representatividade'],
    genero: 'feminino',
    cobreCabelo: 63,
    esconde: ['orelhas'],
    cores: {
      A: { rotulo: 'Hijab', padrao: '#5a7fb0', opcoes: ['#5a7fb0', '#c9a7b0', '#2b2b2b', '#e8e0d0', '#7a4a6a', '#2f7a6a'] },
      B: { rotulo: 'Touca e broche', padrao: '#e8e0d0', opcoes: ['#e8e0d0', '#e3b23c', '#2b2b2b', '#c9a7b0'] }
    },
    pecas: {
      fundo: {   // o tecido atrás do rosto: aparece quando o queixo é mais fino
        z: 11.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 25, y: 17,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A2A2A2A2Z0Z0Z0Z0',   // linha 17
              'Z0Z0Z0A2A2A2A2A2A2A2A2Z0Z0',   // linha 18
              'Z0Z0A2A2A2A2A2A2A2A2A2A2Z0',   // linha 19
              'Z0A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 20
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 21
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 22
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 23
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 24
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 25
              'A2A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 26
              'Z0A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 27
              'Z0A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 28
              'Z0Z0A2A2A2A2A2A2A2A2A2Z0Z0',   // linha 29
              'Z0Z0Z0Z0A2A2A2A2A2Z0Z0Z0Z0'    // linha 30
            ]
          }
        }
      },
      frente: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4A4A3A3A3Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0A4A4A6A6A6A5A5A5A4A4A3A3Z0Z0Z0',   // linha 13
              'Z0Z0Z0A4A6A6A6A6A5A5A5A5A5A4A4A4A3Z0Z0',   // linha 14
              'Z0Z0A4A6A6A6A5A5A5A5A3A3A3A3A4A4A4A3Z0',   // linha 15
              'Z0Z0A4A6A6A4A5A5A3A3B5B5B5B4A3A4A4A3Z0',   // linha 16
              'Z0A4A6A6A4A5A5A3B5B5Z0Z0Z0Z0B4A3A4A4A3',   // linha 17
              'Z0A4A6A5A4A5A3B4Z0Z0Z0Z0Z0Z0Z0Z0A3A4A3',   // linha 18
              'A4A5A6A5A4A3B4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 19
              'A4A5A5A5A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 20
              'A4A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 21
              'A4A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 22
              'A3A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 23
              'A3A4A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 24
              'A3A4A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'Z0A3A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 26
              'Z0A3A4A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 27
              'Z0Z0A3A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A2',   // linha 28
              'Z0Z0Z0A3A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 29
              'Z0Z0A4A4A3A4A5A3A3Z0Z0Z0Z0Z0A3A3A3Z0Z0',   // linha 30
              'Z0A4A5A5B6B4A4A4A4A3A3A3A3A3A4A4A3A3Z0',   // linha 31
              'A4A5A5A5B5B4A3A4A4A4A3A3A3A4A4A3A4A3Z0',   // linha 32
              'A4A5A3A3A3A4A5A4A3A4A4A4A4A4A3A4A4A3Z0',   // linha 33
              'A4A3Z0Z0Z0A3A5A5A5A3A3A3A3A3A4A4A3Z0Z0',   // linha 34
              'Z0Z0Z0Z0Z0Z0A3A4A5A5A4A4A4A5A4A3Z0Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0Z0A3A3A4A4A4A4A4A3Z0Z0Z0Z0',   // linha 36
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3Z0Z0Z0Z0Z0'    // linha 37
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  tiara: {
    nome: 'Tiara',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['tiara', 'arco', 'laço', 'cabelo'],
    genero: 'feminino',
    alturaAjustavel: { min: -2, max: 2 },
    cores: {
      A: { rotulo: 'Tiara', padrao: '#d0417a', opcoes: ['#d0417a', '#e8e8e8', '#7a4fb0', '#e3b23c', '#2b2b2b'] },
      B: { rotulo: 'Miolo', padrao: '#f0c0d4', opcoes: ['#f0c0d4', '#e3b23c'] }
    },
    pecas: {
      arco: {
        z: 13.4,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A4A3A3Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0Z0A4A4A6A6A5A5A4A4A3Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0A4A6A6A3A3A3A3A3A2A3A3Z0Z0',   // linha 14
              'Z0Z0Z0Z0A4A6A3A3Z0Z0Z0Z0Z0Z0A2A2A3Z0',   // linha 15
              'Z0A4Z0A4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A2',   // linha 16
              'A4A6A4A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2',   // linha 17
              'A4A5A3B5A3A6A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 18
              'Z0A3A3A3A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 19
              'Z0Z0A3A2A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 20
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  oculosGatinho: {
    nome: 'Óculos gatinho',
    guia: 'acessorios',
    tipo: 'oculos',
    etiquetas: ['óculos', 'gatinho', 'retrô'],
    genero: 'feminino',
    cores: {
      A: { rotulo: 'Armação', padrao: '#c2342f', opcoes: ['#c2342f', '#2b2b2b', '#d0417a', '#7a4fb0', '#e8e8e8'] },
      B: { rotulo: 'Lente', padrao: '#cfe8f7', alfa: 0.3, opcoes: ['#cfe8f7', '#9fd3ff', '#c9a14a'] }
    },
    pecas: {
      faixaOlhos: {
        z: 14,
        niveis: {
          '0': {
            x: 22, y: 19,
            linhas: [
              'Z0Z0Z0A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 19
              'A5A5A4A6A6A6A5Z0Z0Z0Z0Z0Z0Z0A4A4A4A4',   // linha 20
              'Z0Z0Z0A6A5B6B6A5A5Z0Z0Z0A4A4B5B3A4A4',   // linha 21
              'Z0Z0Z0Z0A5B6B6B5B4A5A5A4B6B5B5B3A3Z0',   // linha 22
              'Z0Z0Z0Z0A5B5B5B5B4A5A6A4B5B5B4B3A2Z0',   // linha 23
              'Z0Z0Z0Z0Z0A4B4B4B4A4Z0A3B4B4B3A2Z0Z0',   // linha 24
              'Z0Z0Z0Z0Z0Z0A4A4A2Z0Z0Z0A3A3A2Z0Z0Z0'    // linha 25
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  gravata: {
    nome: 'Gravata',
    guia: 'acessorios',
    tipo: 'gravata',
    etiquetas: ['gravata', 'social', 'formal'],
    camada: 'interna',
    genero: 'masculino',
    passaNaGola: true,   // o colarinho abre um vão para o nó (vaoDaGravata, em GOLAS)
    cores: {
      A: { rotulo: 'Gravata', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#405684', '#4f7a3a', '#7a4fb0', '#e3b23c'] },
      B: { rotulo: 'Detalhe', padrao: '#e3b23c', opcoes: ['#e3b23c', '#f2f2f2', '#2b2b2b'] }
    },
    pecas: {
      no: {   // o nó e a faixa fina do pescoço, que o colarinho cobre
        z: 10.063,   // entre o tecido da camisa (10.06) e o colarinho (10.067); o casaco (10.07) tapa
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        elasticas: { mais: [36], menos: [36, 37] },   // só o meio muda com a altura: o nó fica inteiro
        esticaCom: ['peito'],
        niveis: {
          '0': {
            x: 26, y: 30,
            ancoras: { 1: [32, 30] },
            linhas: [
              'A3Z0Z0Z0Z0Z0Z0Z0A2',   // linha 30
              'Z0A3Z0Z0Z0Z0Z0Z0A2',   // linha 31
              'Z0Z0A3A3Z0Z0Z0A2Z0',   // linha 32
              'Z0Z0Z0Z0A3A5A4A2Z0',   // linha 33
              'Z0Z0Z0Z0Z0A5A3Z0Z0',   // linha 34
              'Z0Z0Z0Z0Z0A3A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0A5A3Z0Z0',   // linha 36
              'Z0Z0Z0Z0Z0A5A3Z0Z0',   // linha 37
              'Z0Z0Z0Z0Z0B5B4B3Z0'    // linha 38
            ]
          }
        }
      },
      ponta: {   // continua de onde o nó acaba, na última linha do peito (38)
        z: 7.067,   // acima da camisa e da calça (até 7.065, com a camisa por dentro) e abaixo do casaco (7.07)
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe', linha: 38 },
        elasticas: { mais: [40], menos: [40, 39] },
        esticaCom: ['abdomen'],
        niveis: {
          '0': {
            x: 30, y: 39,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0A5A4A2',   // linha 39
              'Z0A5A4A2',   // linha 40
              'Z0A5A4A2',   // linha 41
              'Z0B5B4B3',   // linha 42
              'Z0Z0A3Z0'    // linha 43
            ]
          }
        }
      }
    }
  },

  // ---------- Uniforme camuflado do Exército Brasileiro (9º uniforme do Regulamento de Uniformes, 5ª edição, 2025) ----------
  // As manchas ficam em CAMUFLAGENS, no começo deste arquivo: um desenho para a farda e outro para a camiseta.
  camisetaCamuflada: {
    nome: 'Camiseta camuflada',
    guia: 'roupas',
    tipo: 'camiseta',
    etiquetas: ['camiseta', 'militar', 'exército', 'camuflada', 'uniforme', 'farda'],
    camuflagem: 'camiseta',
    cores: {
      A: { rotulo: 'Verde claro', padrao: '#7baf45', opcoes: ['#7baf45', '#5c8334', '#33613d', '#8a8f96'] },
      B: { rotulo: 'Pintas verdes', padrao: '#3e9b3e', opcoes: ['#3e9b3e', '#2a682a', '#5c3d30', '#2b2b2b'] },
      C: { rotulo: 'Pintas amareladas', padrao: '#afaf46', opcoes: ['#afaf46', '#acac67', '#a3a583', '#d8d8c8'] },
      D: { rotulo: 'Gola', padrao: '#2a682a', opcoes: ['#2a682a', '#7baf45', '#33613d', '#2b2b2b'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'redonda' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } },
      bracoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } }
    }
  },

  gandola: {
    nome: 'Gandola camuflada',
    guia: 'roupas',
    tipo: 'casaco',
    etiquetas: ['gandola', 'militar', 'exército', 'camuflada', 'uniforme', 'farda', 'casaco'],
    camada: 'externa',
    camuflagem: 'farda',
    regulamento: 'exercito',
    cores: {
      A: { rotulo: 'Verde', padrao: '#33613d', opcoes: ['#33613d', '#5c8334', '#7baf45', '#8a8f96'] },
      B: { rotulo: 'Marrom', padrao: '#5c3d30', opcoes: ['#5c3d30', '#3b2a1e', '#2b2b2b'] },
      C: { rotulo: 'Cáqui', padrao: '#a3a583', opcoes: ['#a3a583', '#acac67', '#c2a36b', '#d8d8c8'] },
      D: { rotulo: 'Gola', padrao: '#4f8a58', opcoes: ['#4f8a58', '#33613d', '#5c8334', '#8a8f96'] },
      E: { rotulo: 'Tarjetas e velcros', padrao: '#9aa585', opcoes: ['#9aa585', '#7d876a', '#2f3a1e', '#2b2b2b'] },
      F: { rotulo: 'Verde da bandeira', padrao: '#1f9a3e', fixa: true, opcoes: ['#1f9a3e'] },
      G: { rotulo: 'Amarelo da bandeira', padrao: '#f2d21f', fixa: true, opcoes: ['#f2d21f'] },
      H: { rotulo: 'Azul da bandeira', padrao: '#2a4fb0', fixa: true, opcoes: ['#2a4fb0'] }
    },
    pecas: {
      peito: { cobre: 'A', gola: 'colarinho' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 1 }, sexos: { feminino: { faixa: { de: 'cima', linhas: 0 } } } },
      ziper: {   // a aba que cobre o zíper, da gola até a barra
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        elasticas: { mais: [38, 41], menos: [38, 41, 37, 42] },
        esticaCom: ['peito', 'abdomen'],
        niveis: {
          '0': {
            x: 31, y: 34,
            ancoras: { 1: [32, 30] },
            linhas: [
              'A2',   // linha 34
              'A2',   // linha 35
              'A2',   // linha 36
              'E4',   // linha 37 (a insígnia do posto)
              'A2',   // linha 38
              'A2',   // linha 39
              'A2',   // linha 40
              'A2',   // linha 41
              'A2',   // linha 42
              'A2',   // linha 43
              'A2',   // linha 44
              'A2',   // linha 45
              'A2'    // linha 46
            ]
          }
        }
      },
      nome: {   // a tarjeta com o nome, do lado direito do peito, e a tampa do bolso embaixo dela
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'ombroDir', meu: 'encaixe', linha: 35 },
        niveis: {
          '0': {
            x: 25, y: 36,
            ancoras: { 1: [23, 33] },
            linhas: [
              'E6E5E5E5',   // linha 36 (a tarjeta)
              'Z0Z0Z0Z0',   // linha 37
              'A5A2A2A2',   // linha 38 (a tampa do bolso, inclinada para o centro)
              'A2A6A5A5',   // linha 39
              'A5A5A5A4',   // linha 40
              'Z0A3A3A3'    // linha 41 (o fundo do bolso)
            ]
          }
        }
      },
      exercito: {   // a tarjeta "Exército", do lado esquerdo do peito, e a tampa do outro bolso
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'ombroEsq', meu: 'encaixe', linha: 35 },
        niveis: {
          '0': {
            x: 33, y: 36,
            ancoras: { 1: [36, 33] },
            linhas: [
              'E5E5E4',   // linha 36
              'Z0Z0Z0',   // linha 37
              'A2A2A3',   // linha 38
              'A4A4A2',   // linha 39
              'A4A4A3',   // linha 40
              'A2A2Z0'    // linha 41
            ]
          }
        }
      },
      barra: {   // a costura da barra, que separa a gandola da calça
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'abdomen', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 44,
            ancoras: { 1: [32, 45] },
            linhas: [
              'A3A3A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 44
            ]
          }
        }
      },
      punhoDir: {   // a costura dos punhos
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'bracoDir', ponto: 'mao', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 40,
            ancoras: { 1: [21, 41] },
            linhas: [
              'A3A3A3A2'    // linha 40
            ]
          }
        }
      },
      punhoEsq: {   // (o do outro braço)
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'bracoEsq', ponto: 'mao', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 36, y: 40,
            ancoras: { 1: [37, 41] },
            linhas: [
              'A2A2A2'    // linha 40
            ]
          }
        }
      },
      distintivo: {   // o velcro do distintivo da unidade, no braço direito
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'bracoDir', ponto: 'ombro', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 35,
            ancoras: { 1: [21, 35] },
            linhas: [
              'E6E5',   // linha 35
              'E5E5',   // linha 36
              'E5E4'    // linha 37
            ]
          }
        }
      },
      bandeira: {   // a Bandeira Nacional no braço esquerdo (Art. 41). As cores dela não mudam
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'bracoEsq', ponto: 'ombro', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 36, y: 36,
            ancoras: { 1: [37, 35] },
            linhas: [
              'F4G4F4',   // linha 36
              'G4H4G4',   // linha 37
              'F4G4F4'    // linha 38
            ]
          }
        }
      }
    }
  },

  calcaCamuflada: {
    nome: 'Calça camuflada',
    guia: 'roupas',
    tipo: 'calca',
    etiquetas: ['calça', 'militar', 'exército', 'camuflada', 'uniforme', 'farda'],
    camuflagem: 'farda',
    cores: {
      A: { rotulo: 'Verde', padrao: '#33613d', opcoes: ['#33613d', '#5c8334', '#7baf45', '#8a8f96'] },
      B: { rotulo: 'Marrom', padrao: '#5c3d30', opcoes: ['#5c3d30', '#3b2a1e', '#2b2b2b'] },
      C: { rotulo: 'Cáqui', padrao: '#a3a583', opcoes: ['#a3a583', '#acac67', '#c2a36b', '#d8d8c8'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A' },
      pernaDir: { cobre: 'A' },
      bolsos: {   // as tampas dos bolsos tipo cargo, do lado de fora de cada perna
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'pernaDir', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 24, y: 47,
            ancoras: { 1: [32, 46] },
            linhas: [
              'A3A3A3Z0Z0Z0Z0Z0Z0A2A2A2'    // linha 47
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pela figura do regulamento
  coturno: {
    nome: 'Coturno',
    guia: 'roupas',
    tipo: 'bota',
    etiquetas: ['coturno', 'bota', 'militar', 'exército', 'uniforme', 'farda'],
    cores: {
      A: { rotulo: 'Coturno', padrao: '#a88657', opcoes: ['#a88657', '#4a5a32', '#5a3f24', '#2b2b2b'] },
      B: { rotulo: 'Sola', padrao: '#4a3a28', opcoes: ['#4a3a28', '#2b2b2b', '#6b5440'] }
    },
    pecas: {
      pernaEsq: { cobre: 'A', cano: true, faixa: { de: 'baixo', linhas: 3 } },
      pernaDir: { cobre: 'A', cano: true, faixa: { de: 'baixo', linhas: 3 } },
      peEsq: { cobre: 'A' },
      peDir: { cobre: 'A' },
      cadarcos: {   // os cadarços. O pé direito aponta para a tela: o cadarço fica no meio dele. O esquerdo está de lado: fica na frente. O desenho sobe mais do que o cano: o que sobra é cortado
        detalhe: true,
        cano: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'pernaDir', ponto: 'quadril', meu: 'encaixe', linha: 51 },
        niveis: {
          '0': {
            x: 25, y: 43,
            ancoras: { 1: [32, 45] },
            linhas: [
              'A3A6A6A3Z0A2Z0Z0A3A6A5',   // linha 43
              'Z0A3A3Z0Z0A2Z0Z0A4A2A3',   // linha 44
              'A3A6A6A3Z0A2Z0Z0A3A6A5',   // linha 45
              'Z0A3A3Z0Z0A2Z0Z0A4A2A3',   // linha 46
              'A3A6A6A3Z0A2Z0Z0A3A6A5',   // linha 47
              'Z0A3A3Z0Z0A2Z0Z0A4A2A3',   // linha 48
              'A3A6A6A3Z0A2Z0Z0A3A6A5',   // linha 49
              'Z0A3A3Z0Z0A2Z0Z0A4A2A3',   // linha 50
              'A3A6A6A3Z0A2Z0Z0A3A6A5'    // linha 51
            ]
          }
        }
      },
      sola: {   // a sola, da ponta de um pé à ponta do outro
        detalhe: true,
        cano: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'pernaDir', ponto: 'quadril', meu: 'encaixe', linha: 51 },
        niveis: {
          '0': {
            x: 21, y: 53,
            ancoras: { 1: [32, 45] },
            linhas: [
              'B5B5B5B5B5B5B4B4B4B2B4B4B4B4B4B4B3B3B3B3'    // linha 53
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pela figura do regulamento
  gorroMilitar: {
    nome: 'Gorro com pala camuflado',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['gorro', 'pala', 'boné', 'militar', 'exército', 'camuflado', 'uniforme', 'farda'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 17,
    camuflagem: 'farda',
    regulamento: 'exercito',
    cores: {
      A: { rotulo: 'Verde', padrao: '#33613d', opcoes: ['#33613d', '#5c8334', '#7baf45', '#8a8f96'] },
      B: { rotulo: 'Marrom', padrao: '#5c3d30', opcoes: ['#5c3d30', '#3b2a1e', '#2b2b2b'] },
      C: { rotulo: 'Cáqui', padrao: '#a3a583', opcoes: ['#a3a583', '#acac67', '#c2a36b', '#d8d8c8'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 21, y: 8,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0A4A4A4A4A4A4A4A4A4Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0A4A4A4A6A6A6A6A6A6A5A5A5A4A4A4Z0Z0',   // linha 9
              'Z0A4A6A6A6A6A6A6A5A5A5A5A5A5A5A5A5A3Z0',   // linha 10
              'A3A4A6A6A6A6A6A5A5A5A5A5A5A5A5A5A5A3A3',   // linha 11
              'A3A5A3A3A3A6A6A6A5A5A5A5A5A5A3A3A3A3A3',   // linha 12
              'A3A5A5A4A4A3A3A3A3A3A3A3A3A3A4A3A3A3A3',   // linha 13
              'A3A5A5A4A4A4A4A4A4A4A4A4A4A4A4A3A3A3A3',   // linha 14
              'A3A3A3A3A3A4A4A4A4A4A4A4A4A4A3A3A3A3A3',   // linha 15
              'A3A5A5A4A4A3A3A3A3A3A3A3A3A3A4A3A3A3Z0',   // linha 16
              'A3A3A5A4A4A4A4A4A4A4A4A4A4A4A3A3A3Z0Z0',   // linha 17
              'Z0Z0A3A3A3A3A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0'    // linha 18
            ]
          }
        }
      },
      aba: {
        z: 13.6,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 30, y: 16,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0',   // linha 16
              'Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4A3Z0',   // linha 17
              'Z0Z0Z0Z0Z0A5A5A5A5A4A4A4A3',   // linha 18
              'A2A2A6A6A5A5A5A5A5A5A4A4A3',   // linha 19
              'Z0Z0A2A2A6A6A6A5A5A5A3A3Z0',   // linha 20
              'Z0Z0Z0Z0A2A2A2A2A2A2Z0Z0Z0'    // linha 21
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono, pela figura do regulamento (a cor da boina muda com a tropa)
  boinaMilitar: {
    nome: 'Boina militar',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['boina', 'militar', 'exército', 'uniforme', 'farda', 'chapéu'],
    alturaAjustavel: { min: -2, max: 2 },
    cobreCabelo: 17,
    regulamento: 'exercito',
    cores: {
      A: { rotulo: 'Boina', padrao: '#66774a', opcoes: ['#66774a', '#444448', '#8a2a3c', '#b3262e', '#c2a878', '#8a8f96', '#28304f', '#2f4a9c'] },
      B: { rotulo: 'Debrum', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#3b2a1e'] },
      C: { rotulo: 'Borda do distintivo', padrao: '#dfe3e6', fixa: true, opcoes: ['#dfe3e6'] },
      D: { rotulo: 'Centro do distintivo', padrao: '#2f8fd0', fixa: true, opcoes: ['#2f8fd0'] }
    },
    pecas: {
      copa: {
        z: 13.5,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 8,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A6A6A5A5A5A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 8
              'Z0Z0Z0A6A6A6A6A5A5A5A5A4A4A4A4A4A4A3Z0Z0Z0Z0Z0',   // linha 9
              'Z0Z0A6A6A6A6A5A5A5A5A4A4A4A4A4A4A4A4A3A3Z0Z0Z0',   // linha 10
              'Z0A6A6A6A5A5A5A5A4A4A4A4A4A4A4A4A4A4A4A4A3Z0Z0',   // linha 11
              'Z0A5A5A5A5A5A4A4A4A4A4A4A4A4A4A4A4A4A4A4A4A3Z0',   // linha 12
              'A5A5A5A5A4A4A4A4A4A4A4A4A3A3A4A4A4A4A4A4A4A3Z0',   // linha 13
              'A4A4A4A4A4C5A4A4A4A4A4A4A3A3A3A3A4A4A4A4A4A4A3',   // linha 14
              'A4A4A4A4C5D4C5A4A4A4A4A4A4A4A4A3A3A3A3A4A4A4A3',   // linha 15
              'A4A4A3A4C5D4C5A4A4A4A4A4A4A4A3A2A2A2A2A2A3A3A3',   // linha 16
              'Z0A4A4A3A3C5A3A3A3A3A3A3A3A3A2A3A3A3A2A2A2A3Z0',   // linha 17
              'Z0B3B3B3A4A4A4A4A4A4A4A4A4A4A4B2B2B2Z0Z0Z0Z0Z0',   // linha 18
              'Z0Z0Z0Z0B3B3B3B4B4B4B4B3B3B3B2Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 19
            ]
          }
        }
      }
    }
  },

  // ---------- Cintos ----------

  cintoDeCouro: {
    nome: 'Cinto de couro',
    guia: 'acessorios',
    tipo: 'cinto',
    etiquetas: ['cinto', 'couro', 'fivela', 'social'],
    cores: {
      A: { rotulo: 'Cinto', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#2b2b2b', '#8a5a34', '#f2f2f2', '#a8321f'] },
      B: { rotulo: 'Fivela', padrao: '#c8ccd2', opcoes: ['#c8ccd2', '#e3b23c', '#2b2b2b'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cinto: true, z: 7.068 },
      quadril: { cobre: 'A', cinto: true, z: 7.068 },
      pernaEsq: { cobre: 'A', cinto: true, z: 7.068 },   // só no corpo mais largo: a barriga desce até as pernas
      pernaDir: { cobre: 'A', cinto: true, z: 7.068 },
      fivela: {   // uma coluna comprida: o cinto só deixa aparecer o pedaço que cai em cima dele
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'abdomen', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 31, y: 39,
            ancoras: { 1: [32, 45] },
            linhas: [
              'B5B4',   // linha 39
              'B5B4',   // linha 40
              'B5B4',   // linha 41
              'B5B4',   // linha 42
              'B5B4',   // linha 43
              'B5B4',   // linha 44
              'B5B4',   // linha 45
              'B5B4',   // linha 46
              'B5B4',   // linha 47
              'B5B4',   // linha 48
              'B5B4',   // linha 49
              'B5B4'    // linha 50
            ]
          }
        }
      }
    }
  },

  cintoMilitar: {
    nome: 'Cinto militar',
    guia: 'acessorios',
    tipo: 'cinto',
    etiquetas: ['cinto', 'militar', 'exército', 'uniforme', 'farda'],
    cores: {
      A: { rotulo: 'Cinto', padrao: '#7a8a55', opcoes: ['#7a8a55', '#c2a36b', '#f2f2f2'] },
      B: { rotulo: 'Fivela', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#e3b23c', '#c2a36b'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cinto: true, z: 7.068 },
      quadril: { cobre: 'A', cinto: true, z: 7.068 },
      pernaEsq: { cobre: 'A', cinto: true, z: 7.068 },   // só no corpo mais largo: a barriga desce até as pernas
      pernaDir: { cobre: 'A', cinto: true, z: 7.068 },
      fivela: {   // uma coluna comprida: o cinto só deixa aparecer o pedaço que cai em cima dele
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'abdomen', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 30, y: 39,
            ancoras: { 1: [32, 45] },
            linhas: [
              'B5B4B3',   // linha 39
              'B5B4B3',   // linha 40
              'B5B4B3',   // linha 41
              'B5B4B3',   // linha 42
              'B5B4B3',   // linha 43
              'B5B4B3',   // linha 44
              'B5B4B3',   // linha 45
              'B5B4B3',   // linha 46
              'B5B4B3',   // linha 47
              'B5B4B3',   // linha 48
              'B5B4B3',   // linha 49
              'B5B4B3'    // linha 50
            ]
          }
        }
      }
    }
  },

  cintoFivelaGrande: {
    nome: 'Cinto de fivela grande',
    guia: 'acessorios',
    tipo: 'cinto',
    etiquetas: ['cinto', 'fivela', 'caubói', 'rodeio', 'country'],
    cores: {
      A: { rotulo: 'Cinto', padrao: '#6b4226', opcoes: ['#6b4226', '#2b2b2b', '#a8321f'] },
      B: { rotulo: 'Fivela', padrao: '#e3b23c', opcoes: ['#e3b23c', '#c8ccd2'] }
    },
    pecas: {
      abdomen: { cobre: 'A', cinto: true, z: 7.068 },
      quadril: { cobre: 'A', cinto: true, z: 7.068 },
      pernaEsq: { cobre: 'A', cinto: true, z: 7.068 },   // só no corpo mais largo: a barriga desce até as pernas
      pernaDir: { cobre: 'A', cinto: true, z: 7.068 },
      fivela: {   // uma coluna comprida: o cinto só deixa aparecer o pedaço que cai em cima dele
        detalhe: true,
        pontos: { 1: 'encaixe' },
        prende: { em: 'abdomen', ponto: 'quadril', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 30, y: 39,
            ancoras: { 1: [32, 45] },
            linhas: [
              'B5B6B5B4',   // linha 39
              'B5B6B5B4',   // linha 40
              'B5B6B5B4',   // linha 41
              'B5B6B5B4',   // linha 42
              'B5B6B5B4',   // linha 43
              'B5B6B5B4',   // linha 44
              'B5B6B5B4',   // linha 45
              'B5B6B5B4',   // linha 46
              'B5B6B5B4',   // linha 47
              'B5B6B5B4',   // linha 48
              'B5B6B5B4',   // linha 49
              'B5B6B5B4'    // linha 50
            ]
          }
        }
      }
    }
  },

  relogio: {
    nome: 'Relógio de pulso',
    guia: 'acessorios',
    tipo: 'relogio',
    etiquetas: ['relógio', 'pulso', 'hora'],
    cores: {
      A: { rotulo: 'Pulseira', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#6b4226', '#c9a14a', '#a8321f'] },
      B: { rotulo: 'Mostrador', padrao: '#e8f4f8', opcoes: ['#e8f4f8', '#2b2b2b', '#c9a14a', '#7fd0a0'] }
    },
    pecas: {
      pulso: {
        z: 8.2,
        pontos: { 1: 'encaixe' },
        prende: { em: 'maoDir', ponto: 'braco', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 20, y: 40,
            ancoras: { 1: [21, 41] },
            linhas: [
              'A4B6B5A3',   // linha 40
              'A4B5B4A3'    // linha 41
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  mochila: {
    nome: 'Mochila',
    guia: 'acessorios',
    tipo: 'mochila',
    etiquetas: ['mochila', 'escola', 'viagem', 'costas'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Mochila', padrao: '#4f7a3a', opcoes: ['#4f7a3a', '#2b2b2b', '#a8321f', '#2f5fa8', '#e3b23c', '#7a4fb0'] },
      B: { rotulo: 'Zíper', padrao: '#e3b23c', opcoes: ['#e3b23c', '#f2f2f2', '#2b2b2b'] }
    },
    pecas: {
      costas: {
        z: 0.4,
        pontos: { 1: 'encaixe' },
        prende: { em: 'peito', ponto: 'cabeca', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 14, y: 28,
            ancoras: { 1: [32, 30] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0A3A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0Z0Z0Z0A5Z0A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0Z0Z0Z0A3A4A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 30
              'Z0Z0Z0A3A6A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 31
              'Z0Z0Z0A6B4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 32
              'Z0Z0A6B5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 33
              'Z0Z0A6A3A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 34
              'Z0Z0A6B4A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 35
              'Z0Z0A6B6A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 36
              'A3A3A5A5A5A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 37
              'A6A4A5A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 38
              'A3A3B4B4B3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 39
              'A5A4B5A4A3A3Z0Z0Z0A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 40
              'A5A4A5A4A4A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 41
              'A4A4A4A4A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 42
              'A3A4A3A3A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 43
              'Z0A3A3A3A3A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 44
              'Z0Z0Z0A3A2A2A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 45
            ]
          }
        }
      },
      peito: {   // as alças
        z: 10.1,
        niveis: {
          '0': {
            x: 23, y: 30,
            linhas: [
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0A3A5A3Z0',   // linha 31
              'Z0A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0A3A5A4',   // linha 32
              'Z0A6A5A4Z0Z0Z0Z0Z0Z0Z0Z0A4A5A4',   // linha 33
              'Z0Z0A4A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 34
              'Z0Z0B4B5Z0Z0Z0Z0Z0Z0Z0Z0Z0B4B4',   // linha 35
              'Z0Z0A4A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A5',   // linha 36
              'Z0Z0A4A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 37
              'Z0Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0'    // linha 38
            ]
          },
          '1': {
            x: 22, y: 30,
            linhas: [
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A5A3Z0Z0',   // linha 31
              'Z0A4A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0A3A5A4Z0',   // linha 32
              'Z0A6A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0A4A5A5A4',   // linha 33
              'Z0Z0A4A5A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 34
              'Z0Z0B4B5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0B4A4B4',   // linha 35
              'Z0Z0A4A5A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A5',   // linha 36
              'Z0Z0A4A4A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 37
              'Z0Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0'    // linha 38
            ]
          },
          '2': {
            x: 21, y: 29,
            linhas: [
              'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 29
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A5A5A3Z0',   // linha 31
              'Z0A4A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A5A5A4',   // linha 32
              'Z0A6A5A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0A4A5A5A4',   // linha 33
              'Z0Z0A4A4A5A6A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 34
              'Z0Z0B4A4B5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B4A4B4',   // linha 35
              'Z0Z0A4A4A5A6A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A5',   // linha 36
              'Z0Z0A4A4A4A6A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 37
              'Z0Z0A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0'    // linha 38
            ]
          },
          '-2': {
            x: 25, y: 30,
            linhas: [
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 31
              'Z0A4A4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 32
              'A6A5Z0Z0Z0Z0Z0Z0Z0Z0A4',   // linha 33
              'Z0A4A6Z0Z0Z0Z0Z0Z0Z0A4',   // linha 34
              'Z0B4Z0Z0Z0Z0Z0Z0Z0Z0B4',   // linha 35
              'Z0A4A6Z0Z0Z0Z0Z0Z0Z0A5',   // linha 36
              'Z0Z0A4Z0Z0Z0Z0Z0Z0Z0A4',   // linha 37
              'Z0Z0A4Z0Z0Z0Z0Z0Z0Z0A4'    // linha 38
            ]
          },
          '-1': {
            x: 24, y: 30,
            linhas: [
              'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
              'A4A5A4Z0Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 31
              'Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0A5A4',   // linha 32
              'Z0A6A5Z0Z0Z0Z0Z0Z0Z0Z0A5A4',   // linha 33
              'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 34
              'Z0Z0B4Z0Z0Z0Z0Z0Z0Z0Z0B4B4',   // linha 35
              'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0A4A5',   // linha 36
              'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 37
              'Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A4Z0'    // linha 38
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 30,
              linhas: [
                'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A4Z0Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 31
                'Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0A5A4',   // linha 32
                'Z0A6A5Z0Z0Z0Z0Z0Z0Z0Z0A5A4',   // linha 33
                'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 34
                'Z0Z0B4Z0Z0Z0Z0Z0Z0Z0Z0B4B4',   // linha 35
                'Z0Z0Z0A5Z0Z0Z0Z0Z0Z0Z0A4A5',   // linha 36
                'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 37
                'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 38
              ]
            },
            '1': {
              x: 24, y: 30,
              linhas: [
                'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A4Z0Z0Z0Z0Z0Z0Z0A3A3Z0Z0Z0',   // linha 31
                'Z0A4A5Z0Z0Z0Z0Z0Z0Z0Z0A5A4Z0Z0',   // linha 32
                'Z0A6A5Z0Z0Z0Z0Z0Z0Z0Z0A4A5A4Z0',   // linha 33
                'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 34
                'Z0Z0B4Z0Z0Z0Z0Z0Z0Z0Z0Z0B4A4B4',   // linha 35
                'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A5',   // linha 36
                'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 37
                'Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0',   // linha 38
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0Z0Z0'    // linha 39
              ]
            },
            '2': {
              x: 24, y: 30,
              linhas: [
                'Z0A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5A4Z0Z0Z0Z0Z0Z0Z0A3A5A3Z0Z0',   // linha 31
                'A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0A3A5A4Z0',   // linha 32
                'A4A5A4Z0Z0Z0Z0Z0Z0Z0Z0A3A5A5A4',   // linha 33
                'A6A5A4Z0Z0Z0Z0Z0Z0Z0Z0A4A5A5A4',   // linha 34
                'Z0A4A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A4',   // linha 35
                'Z0B4B5Z0Z0Z0Z0Z0Z0Z0Z0Z0B4A4B4',   // linha 36
                'Z0A4A5A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A5',   // linha 37
                'Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0A4A4A5',   // linha 38
                'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A4A4Z0',   // linha 39
                'Z0Z0Z0A4Z0Z0Z0Z0Z0Z0Z0Z0A4Z0Z0'    // linha 40
              ]
            },
            '-2': {
              x: 25, y: 30,
              linhas: [
                'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 31
                'Z0A4A4Z0Z0Z0Z0Z0Z0Z0A4',   // linha 32
                'Z0A6A4Z0Z0Z0Z0Z0Z0Z0A4',   // linha 33
                'Z0Z0A5Z0Z0Z0Z0Z0Z0Z0A4',   // linha 34
                'Z0Z0B5Z0Z0Z0Z0Z0Z0Z0B4',   // linha 35
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A5'    // linha 36
              ]
            },
            '-1': {
              x: 25, y: 30,
              linhas: [
                'A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 30
                'A4A5Z0Z0Z0Z0Z0Z0Z0A3A3Z0',   // linha 31
                'Z0A4A4Z0Z0Z0Z0Z0Z0Z0A4Z0',   // linha 32
                'Z0A6A4Z0Z0Z0Z0Z0Z0Z0A4Z0',   // linha 33
                'Z0Z0A5Z0Z0Z0Z0Z0Z0Z0A4A4',   // linha 34
                'Z0Z0B5Z0Z0Z0Z0Z0Z0Z0B4B4',   // linha 35
                'Z0Z0A5Z0Z0Z0Z0Z0Z0Z0A4A5',   // linha 36
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A4Z0'    // linha 37
              ]
            }
          }
        } }
      },
      ombroDir: {
        z: 10.1,
        niveis: {
          '0': {
            x: 22, y: 31,
            linhas: [
              'A6'    // linha 31
            ]
          },
          '1': {
            x: 21, y: 31,
            linhas: [
              'A6A6'    // linha 31
            ]
          },
          '2': {
            x: 20, y: 31,
            linhas: [
              'A6A6'    // linha 31
            ]
          },
          '-1': {
            x: 23, y: 31,
            linhas: [
              'A6'    // linha 31
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 23, y: 31,
              linhas: [
                'A6'    // linha 31
              ]
            },
            '1': {
              x: 22, y: 31,
              linhas: [
                'A6'    // linha 31
              ]
            },
            '2': {
              x: 22, y: 31,
              linhas: [
                'A6'    // linha 31
              ]
            },
            '-1': {
              x: 24, y: 31,
              linhas: [
                'A6'    // linha 31
              ]
            }
          }
        } }
      },
      ombroEsq: {
        z: 10.1
      }
    }
  },

  // desenho feito com o Gemini do dono
  brincoArgola: {
    nome: 'Brinco de argola',
    guia: 'acessorios',
    tipo: 'brinco',
    etiquetas: ['brinco', 'argola', 'joia'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Brinco', padrao: '#e8b83a', opcoes: ['#e8b83a', '#c4ccd4', '#e07aa0', '#a8321f', '#2b2b2b'] }
    },
    pecas: {
      orelhas: {
        z: 13.35,
        niveis: {
          '0': {
            x: 20, y: 24,
            linhas: [
              'Z0Z0B5Z0Z0',   // linha 24
              'Z0A6B4A4Z0',   // linha 25
              'A6Z0Z0Z0A4',   // linha 26
              'A5Z0Z0Z0A3',   // linha 27
              'A5A5Z0A3A2',   // linha 28
              'Z0A4A3A2Z0'    // linha 29
            ]
          },
          '1': {
            x: 19, y: 24,
            linhas: [
              'Z0Z0B5Z0Z0',   // linha 24
              'Z0A6B4A4Z0',   // linha 25
              'A6Z0Z0Z0A4',   // linha 26
              'A5Z0Z0Z0A3',   // linha 27
              'A5A5Z0A3A2',   // linha 28
              'Z0A4A3A2Z0'    // linha 29
            ]
          },
          '2': {
            x: 19, y: 24,
            linhas: [
              'Z0Z0B5Z0Z0',   // linha 24
              'Z0A6B4A4Z0',   // linha 25
              'A6Z0Z0Z0A4',   // linha 26
              'A5Z0Z0Z0A3',   // linha 27
              'A5A5Z0A3A2',   // linha 28
              'Z0A4A3A2Z0'    // linha 29
            ]
          },
          '-2': {
            x: 21, y: 24,
            linhas: [
              'Z0Z0B5Z0Z0',   // linha 24
              'Z0A6B4A4Z0',   // linha 25
              'A6Z0Z0Z0A4',   // linha 26
              'A5Z0Z0Z0A3',   // linha 27
              'A5A5Z0A3A2',   // linha 28
              'Z0A4A3A2Z0'    // linha 29
            ]
          },
          '-1': {
            x: 21, y: 24,
            linhas: [
              'Z0Z0B5Z0Z0',   // linha 24
              'Z0A6B4A4Z0',   // linha 25
              'A6Z0Z0Z0A4',   // linha 26
              'A5Z0Z0Z0A3',   // linha 27
              'A5A5Z0A3A2',   // linha 28
              'Z0A4A3A2Z0'    // linha 29
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 24,
              linhas: [
                'Z0Z0B5Z0Z0',   // linha 24
                'Z0A6B4A4Z0',   // linha 25
                'A6Z0Z0Z0A4',   // linha 26
                'A5Z0Z0Z0A3',   // linha 27
                'A5A5Z0A3A2',   // linha 28
                'Z0A4A3A2Z0'    // linha 29
              ]
            },
            '1': {
              x: 20, y: 24,
              linhas: [
                'Z0Z0B5Z0Z0',   // linha 24
                'Z0A6B4A4Z0',   // linha 25
                'A6Z0Z0Z0A4',   // linha 26
                'A5Z0Z0Z0A3',   // linha 27
                'A5A5Z0A3A2',   // linha 28
                'Z0A4A3A2Z0'    // linha 29
              ]
            },
            '2': {
              x: 19, y: 24,
              linhas: [
                'Z0Z0B5Z0Z0',   // linha 24
                'Z0A6B4A4Z0',   // linha 25
                'A6Z0Z0Z0A4',   // linha 26
                'A5Z0Z0Z0A3',   // linha 27
                'A5A5Z0A3A2',   // linha 28
                'Z0A4A3A2Z0'    // linha 29
              ]
            },
            '-2': {
              x: 22, y: 24,
              linhas: [
                'Z0Z0B5Z0Z0',   // linha 24
                'Z0A6B4A4Z0',   // linha 25
                'A6Z0Z0Z0A4',   // linha 26
                'A5Z0Z0Z0A3',   // linha 27
                'A5A5Z0A3A2',   // linha 28
                'Z0A4A3A2Z0'    // linha 29
              ]
            },
            '-1': {
              x: 21, y: 24,
              linhas: [
                'Z0Z0B5Z0Z0',   // linha 24
                'Z0A6B4A4Z0',   // linha 25
                'A6Z0Z0Z0A4',   // linha 26
                'A5Z0Z0Z0A3',   // linha 27
                'A5A5Z0A3A2',   // linha 28
                'Z0A4A3A2Z0'    // linha 29
              ]
            }
          }
        } }
      }
    }
  },

  brincoPonto: {
    nome: 'Brinco de ponto',
    guia: 'acessorios',
    tipo: 'brinco',
    etiquetas: ['brinco', 'ponto', 'joia', 'pequeno'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Brinco', padrao: '#e8b83a', opcoes: ['#e8b83a', '#c4ccd4', '#e07aa0', '#a8321f', '#2b2b2b'] }
    },
    pecas: {
      orelhas: {
        z: 13.35,
        niveis: {
          '0': {
            x: 21, y: 24,
            linhas: [
              'A6',   // linha 24
              'A4'    // linha 25
            ]
          },
          '1': {
            x: 21, y: 24,
            linhas: [
              'A6',   // linha 24
              'A4'    // linha 25
            ]
          },
          '2': {
            x: 21, y: 24,
            linhas: [
              'A6',   // linha 24
              'A4'    // linha 25
            ]
          },
          '-2': {
            x: 21, y: 24,
            linhas: [
              'A6',   // linha 24
              'A4'    // linha 25
            ]
          },
          '-1': {
            x: 21, y: 24,
            linhas: [
              'A6',   // linha 24
              'A4'    // linha 25
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 22, y: 24,
              linhas: [
                'A6',   // linha 24
                'A4'    // linha 25
              ]
            },
            '1': {
              x: 21, y: 24,
              linhas: [
                'A6',   // linha 24
                'A4'    // linha 25
              ]
            },
            '2': {
              x: 21, y: 24,
              linhas: [
                'A6',   // linha 24
                'A4'    // linha 25
              ]
            },
            '-2': {
              x: 22, y: 24,
              linhas: [
                'A6',   // linha 24
                'A4'    // linha 25
              ]
            },
            '-1': {
              x: 22, y: 24,
              linhas: [
                'A6',   // linha 24
                'A4'    // linha 25
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  aparelhoAuditivo: {
    nome: 'Aparelho auditivo',
    guia: 'acessorios',
    tipo: 'orelha',
    etiquetas: ['aparelho auditivo', 'surdo', 'acessibilidade', 'representatividade'],
    cores: {
      A: { rotulo: 'Aparelho', padrao: '#5a7fb0', opcoes: ['#5a7fb0', '#c9b48a', '#2b2b2b', '#d0417a', '#4fae5a'] },
      B: { rotulo: 'Tubinho', padrao: '#8a8f96', opcoes: ['#8a8f96', '#c9a14a'] }
    },
    pecas: {
      orelhas: {
        z: 13.35,
        niveis: {
          '0': {
            x: 18, y: 19,
            linhas: [
              'Z0Z0A6A6B5B5Z0',   // linha 19
              'Z0A6A6Z0Z0B5B5',   // linha 20
              'A6A5Z0Z0Z0Z0B5',   // linha 21
              'A5A5Z0Z0Z0Z0B5',   // linha 22
              'A5A5Z0Z0B4B5Z0',   // linha 23
              'A4A4A3Z0Z0B4Z0',   // linha 24
              'A4A4A3A2Z0Z0Z0',   // linha 25
              'Z0A3A3A2Z0Z0Z0'    // linha 26
            ]
          },
          '1': {
            x: 17, y: 19,
            linhas: [
              'Z0Z0A6A6B5B5Z0',   // linha 19
              'Z0A6A6Z0Z0B5B5',   // linha 20
              'A6A5Z0Z0Z0Z0B5',   // linha 21
              'A5A5Z0Z0Z0Z0B5',   // linha 22
              'A5A5Z0Z0B4B5Z0',   // linha 23
              'A4A4A3Z0Z0B4Z0',   // linha 24
              'A4A4A3A2Z0Z0Z0',   // linha 25
              'Z0A3A3A2Z0Z0Z0'    // linha 26
            ]
          },
          '2': {
            x: 17, y: 19,
            linhas: [
              'Z0Z0A6A6B5B5Z0',   // linha 19
              'Z0A6A6Z0Z0B5B5',   // linha 20
              'A6A5Z0Z0Z0Z0B5',   // linha 21
              'A5A5Z0Z0Z0Z0B5',   // linha 22
              'A5A5Z0Z0B4B5Z0',   // linha 23
              'A4A4A3Z0Z0B4Z0',   // linha 24
              'A4A4A3A2Z0Z0Z0',   // linha 25
              'Z0A3A3A2Z0Z0Z0'    // linha 26
            ]
          },
          '-2': {
            x: 19, y: 19,
            linhas: [
              'Z0Z0A6A6B5B5Z0',   // linha 19
              'Z0A6A6Z0Z0B5B5',   // linha 20
              'A6A5Z0Z0Z0Z0B5',   // linha 21
              'A5A5Z0Z0Z0Z0B5',   // linha 22
              'A5A5Z0Z0B4B5Z0',   // linha 23
              'A4A4A3Z0Z0B4Z0',   // linha 24
              'A4A4A3A2Z0Z0Z0',   // linha 25
              'Z0A3A3A2Z0Z0Z0'    // linha 26
            ]
          },
          '-1': {
            x: 19, y: 19,
            linhas: [
              'Z0Z0A6A6B5B5Z0',   // linha 19
              'Z0A6A6Z0Z0B5B5',   // linha 20
              'A6A5Z0Z0Z0Z0B5',   // linha 21
              'A5A5Z0Z0Z0Z0B5',   // linha 22
              'A5A5Z0Z0B4B5Z0',   // linha 23
              'A4A4A3Z0Z0B4Z0',   // linha 24
              'A4A4A3A2Z0Z0Z0',   // linha 25
              'Z0A3A3A2Z0Z0Z0'    // linha 26
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 19, y: 19,
              linhas: [
                'Z0Z0A6A6B5B5Z0',   // linha 19
                'Z0A6A6Z0Z0B5B5',   // linha 20
                'A6A5Z0Z0Z0Z0B5',   // linha 21
                'A5A5Z0Z0Z0Z0B5',   // linha 22
                'A5A5Z0Z0B4B5Z0',   // linha 23
                'A4A4A3Z0Z0B4Z0',   // linha 24
                'A4A4A3A2Z0Z0Z0',   // linha 25
                'Z0A3A3A2Z0Z0Z0'    // linha 26
              ]
            },
            '1': {
              x: 18, y: 19,
              linhas: [
                'Z0Z0A6A6B5B5Z0',   // linha 19
                'Z0A6A6Z0Z0B5B5',   // linha 20
                'A6A5Z0Z0Z0Z0B5',   // linha 21
                'A5A5Z0Z0Z0Z0B5',   // linha 22
                'A5A5Z0Z0B4B5Z0',   // linha 23
                'A4A4A3Z0Z0B4Z0',   // linha 24
                'A4A4A3A2Z0Z0Z0',   // linha 25
                'Z0A3A3A2Z0Z0Z0'    // linha 26
              ]
            },
            '2': {
              x: 17, y: 19,
              linhas: [
                'Z0Z0A6A6B5B5Z0',   // linha 19
                'Z0A6A6Z0Z0B5B5',   // linha 20
                'A6A5Z0Z0Z0Z0B5',   // linha 21
                'A5A5Z0Z0Z0Z0B5',   // linha 22
                'A5A5Z0Z0B4B5Z0',   // linha 23
                'A4A4A3Z0Z0B4Z0',   // linha 24
                'A4A4A3A2Z0Z0Z0',   // linha 25
                'Z0A3A3A2Z0Z0Z0'    // linha 26
              ]
            },
            '-2': {
              x: 20, y: 19,
              linhas: [
                'Z0Z0A6A6B5B5Z0',   // linha 19
                'Z0A6A6Z0Z0B5B5',   // linha 20
                'A6A5Z0Z0Z0Z0B5',   // linha 21
                'A5A5Z0Z0Z0Z0B5',   // linha 22
                'A5A5Z0Z0B4B5Z0',   // linha 23
                'A4A4A3Z0Z0B4Z0',   // linha 24
                'A4A4A3A2Z0Z0Z0',   // linha 25
                'Z0A3A3A2Z0Z0Z0'    // linha 26
              ]
            },
            '-1': {
              x: 19, y: 19,
              linhas: [
                'Z0Z0A6A6B5B5Z0',   // linha 19
                'Z0A6A6Z0Z0B5B5',   // linha 20
                'A6A5Z0Z0Z0Z0B5',   // linha 21
                'A5A5Z0Z0Z0Z0B5',   // linha 22
                'A5A5Z0Z0B4B5Z0',   // linha 23
                'A4A4A3Z0Z0B4Z0',   // linha 24
                'A4A4A3A2Z0Z0Z0',   // linha 25
                'Z0A3A3A2Z0Z0Z0'    // linha 26
              ]
            }
          }
        } }
      }
    }
  },

  // desenho feito com o Gemini do dono
  foneDeOuvido: {
    nome: 'Fone de ouvido',
    guia: 'acessorios',
    tipo: 'fone',
    etiquetas: ['fone', 'headphone', 'música', 'gamer'],
    camada: 'externa',
    alturaAjustavel: { min: -2, max: 2 },
    cores: {
      A: { rotulo: 'Arco', padrao: '#2b2b2b', opcoes: ['#2b2b2b', '#e8e8e8', '#a8321f', '#2f5fa8'] },
      B: { rotulo: 'Conchas', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#2f5fa8', '#e07aa0', '#4fae5a', '#e8e8e8'] }
    },
    pecas: {
      arco: {
        z: 13.7,
        pontos: { 1: 'encaixe' },
        prende: { em: 'testa', ponto: 'topo', meu: 'encaixe' },
        niveis: {
          '0': {
            x: 19, y: 12,
            ancoras: { 1: [30, 14] },
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0A3A3A6A6A5A5A5A5A5A5A3A3Z0Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0A3A6A6A4A4A2A2A2A2A2A2A4A4A3Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0A3A6A5A4A2A2Z0Z0Z0Z0Z0Z0A2A2A4A3Z0Z0Z0',   // linha 15
              'Z0Z0Z0A3A6A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0Z0',   // linha 16
              'Z0Z0A3A5A4A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A2A3Z0Z0',   // linha 17
              'Z0Z0A3A5A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0',   // linha 18
              'Z0Z0A3A5A2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0Z0',   // linha 19
              'Z0A3A5A5A4B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3A3Z0',   // linha 20
              'B2B6B5B5A5A4B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B6B2',   // linha 21
              'B2B6B5B4B5A4B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B5B2',   // linha 22
              'B2B5B5B4B5B4B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B4B2',   // linha 23
              'B2B5B5B4B5B4B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B4B2',   // linha 24
              'B2B5B4B5B5B3B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2B3B2',   // linha 25
              'Z0B2B5B5B3B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3B2Z0',   // linha 26
              'Z0Z0B2B2B2Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B2Z0Z0'    // linha 27
            ]
          }
        }
      }
    }
  },

  // ================================================================ BARBA E DETALHES DO ROSTO
  // desenho feito com o Gemini do dono
  barbaCurta: {
    nome: 'Barba curta',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'cheia', 'curta'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 23, y: 25,
            linhas: [
              'A4A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A5A6Z0Z0Z0A6A5A5A5A4A4Z0Z0A2',   // linha 26
              'A4A4A5A5Z0A6A5A4A4A4A4A4A4A3A3',   // linha 27
              'A3A4A4A5A5A4Z0Z0Z0Z0Z0Z0A3A3A2',   // linha 28
              'Z0A3A4A4A5A4A4A4A4A3A3A3A3A2Z0',   // linha 29
              'Z0Z0A3A3A4A4A4A4A4A3A3A3A2Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2Z0Z0Z0'    // linha 31
            ]
          },
          '1': {
            x: 22, y: 25,
            linhas: [
              'Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'Z0A4A5A6Z0Z0Z0A6A5A5A5A4A4Z0Z0A2',   // linha 26
              'A4A4A4A5A5Z0A6A5A4A4A4A4A4A4A3A3',   // linha 27
              'A4A4A4A4A5A5A4Z0Z0Z0Z0Z0Z0A3A3A3',   // linha 28
              'Z0A4A4A4A4A5A4A4A4A4A3A3A3A3A3Z0',   // linha 29
              'Z0Z0A3A3A3A4A4A4A4A4A3A3A3A3Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2Z0Z0Z0'    // linha 31
            ]
          },
          '2': {
            x: 20, y: 25,
            linhas: [
              'Z0Z0Z0A4A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 25
              'Z0Z0Z0A4A5A6Z0Z0Z0A6A5A5A5A4A4Z0Z0A2A2',   // linha 26
              'A4A4A4A4A4A5A5Z0A6A5A4A4A4A4A4A4A3A3A3',   // linha 27
              'Z0A4A4A4A4A4A5A5A4Z0Z0Z0Z0Z0Z0A3A3A3A3',   // linha 28
              'Z0Z0A4A4A4A4A4A5A4A4A4A4A3A3A3A3A3A3Z0',   // linha 29
              'Z0Z0Z0Z0A3A3A3A4A4A4A4A4A3A3A3A3A3Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3A3A2A2A2Z0Z0Z0Z0'    // linha 31
            ]
          },
          '-2': {
            x: 23, y: 25,
            linhas: [
              'A4A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A5A6Z0Z0Z0A6A5A5A5A4A4Z0A2Z0',   // linha 26
              'Z0A4A5A5Z0A6A5A4A4A4A4A4A4Z0Z0',   // linha 27
              'Z0Z0A4A5A5A4Z0Z0Z0Z0Z0A2Z0Z0Z0',   // linha 28
              'Z0Z0Z0A4A5A4A4A4A4A3A3Z0Z0Z0Z0',   // linha 29
              'Z0Z0Z0A3A4A4A4A4A4A3A3A3Z0Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2Z0Z0Z0'    // linha 31
            ]
          },
          '-1': {
            x: 23, y: 25,
            linhas: [
              'A4A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A5A6Z0Z0Z0A6A5A5A5A4A4Z0Z0A2',   // linha 26
              'Z0A4A5A5Z0A6A5A4A4A4A4A4A4A3Z0',   // linha 27
              'Z0Z0A4A5A5A4Z0Z0Z0Z0Z0A3A3Z0Z0',   // linha 28
              'Z0Z0Z0A4A5A4A4A4A4A3A3A3Z0Z0Z0',   // linha 29
              'Z0Z0Z0A3A4A4A4A4A4A3A3A3Z0Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0A3A3A3A3A2A2A2Z0Z0Z0'    // linha 31
            ]
          }
        }
      },
      faixaOlhos: {
        niveis: {
          '0': {
            x: 23, y: 22,
            linhas: [
              'A5Z0',   // linha 22
              'A5A6',   // linha 23
              'A4A6'    // linha 24
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono; a área B é a mesma cor da barba, meio transparente: a pele aparece por baixo
  barbaPorFazer: {
    nome: 'Por fazer',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'rala', 'curta'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] },
      B: { rotulo: 'Barba', segue: 'A', alfa: 0.35, opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 23, y: 25,
            linhas: [
              'B4B6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3',   // linha 25
              'B4B5B6Z0Z0Z0B6B5B5B5B4B4Z0Z0B2',   // linha 26
              'B4B4B5B5Z0B6B5B4B4B4B4B4B4B3B3',   // linha 27
              'B3B4B4B5B5B4Z0Z0Z0Z0Z0Z0B3B3B2',   // linha 28
              'Z0B3B4B4B5B4B4B4B4B3B3B3B3B2Z0',   // linha 29
              'Z0Z0B3B3B4B4B4B4B4B3B3B3B2Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0B3B3B3B3B2B2B2Z0Z0Z0'    // linha 31
            ]
          },
          '1': {
            x: 22, y: 25,
            linhas: [
              'Z0B4B6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3',   // linha 25
              'Z0B4B5B6Z0Z0Z0B6B5B5B5B4B4Z0Z0B2',   // linha 26
              'B4B4B4B5B5Z0B6B5B4B4B4B4B4B4B3B3',   // linha 27
              'B4B4B4B4B5B5B4Z0Z0Z0Z0Z0Z0B3B3B3',   // linha 28
              'Z0B4B4B4B4B5B4B4B4B4B3B3B3B3B3Z0',   // linha 29
              'Z0Z0B3B3B3B4B4B4B4B4B3B3B3B3Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0Z0B3B3B3B3B2B2B2Z0Z0Z0'    // linha 31
            ]
          },
          '2': {
            x: 20, y: 25,
            linhas: [
              'Z0Z0Z0B4B6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3B3',   // linha 25
              'Z0Z0Z0B4B5B6Z0Z0Z0B6B5B5B5B4B4Z0Z0B2B2',   // linha 26
              'B4B4B4B4B4B5B5Z0B6B5B4B4B4B4B4B4B3B3B3',   // linha 27
              'Z0B4B4B4B4B4B5B5B4Z0Z0Z0Z0Z0Z0B3B3B3B3',   // linha 28
              'Z0Z0B4B4B4B4B4B5B4B4B4B4B3B3B3B3B3B3Z0',   // linha 29
              'Z0Z0Z0Z0B3B3B3B4B4B4B4B4B3B3B3B3B3Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0Z0Z0Z0B3B3B3B3B2B2B2Z0Z0Z0Z0'    // linha 31
            ]
          },
          '-2': {
            x: 23, y: 25,
            linhas: [
              'B4B6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3',   // linha 25
              'B4B5B6Z0Z0Z0B6B5B5B5B4B4Z0B2Z0',   // linha 26
              'Z0B4B5B5Z0B6B5B4B4B4B4B4B4Z0Z0',   // linha 27
              'Z0Z0B4B5B5B4Z0Z0Z0Z0Z0B2Z0Z0Z0',   // linha 28
              'Z0Z0Z0B4B5B4B4B4B4B3B3Z0Z0Z0Z0',   // linha 29
              'Z0Z0Z0B3B4B4B4B4B4B3B3B3Z0Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0B3B3B3B3B2B2B2Z0Z0Z0'    // linha 31
            ]
          },
          '-1': {
            x: 23, y: 25,
            linhas: [
              'B4B6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0B3',   // linha 25
              'B4B5B6Z0Z0Z0B6B5B5B5B4B4Z0Z0B2',   // linha 26
              'Z0B4B5B5Z0B6B5B4B4B4B4B4B4B3Z0',   // linha 27
              'Z0Z0B4B5B5B4Z0Z0Z0Z0Z0B3B3Z0Z0',   // linha 28
              'Z0Z0Z0B4B5B4B4B4B4B3B3B3Z0Z0Z0',   // linha 29
              'Z0Z0Z0B3B4B4B4B4B4B3B3B3Z0Z0Z0',   // linha 30
              'Z0Z0Z0Z0Z0B3B3B3B3B2B2B2Z0Z0Z0'    // linha 31
            ]
          }
        }
      },
      faixaOlhos: {
        niveis: {
          '0': {
            x: 23, y: 22,
            linhas: [
              'B5Z0',   // linha 22
              'B5B6',   // linha 23
              'B4B6'    // linha 24
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  bigode: {
    nome: 'Bigode',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'bigode'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A6A5A5Z0A4A3Z0Z0',   // linha 25
              'Z0A5A6A5A4A4A4A3A3Z0',   // linha 26
              'A5A5A4A4A3A3A2A3A3A2',   // linha 27
              'A4A4A4Z0Z0Z0Z0A2A2A2'    // linha 28
            ]
          },
          '1': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A6A5A5Z0A4A3Z0Z0',   // linha 25
              'Z0A5A6A5A4A4A4A3A3Z0',   // linha 26
              'A5A5A4A4A3A3A2A3A3A2',   // linha 27
              'A4A4A4Z0Z0Z0Z0A2A2A2'    // linha 28
            ]
          },
          '2': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A6A5A5Z0A4A3Z0Z0',   // linha 25
              'Z0A5A6A5A4A4A4A3A3Z0',   // linha 26
              'A5A5A4A4A3A3A2A3A3A2',   // linha 27
              'A4A4A4Z0Z0Z0Z0A2A2A2'    // linha 28
            ]
          },
          '-2': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A6A5A5Z0A4A3Z0',   // linha 25
              'Z0A5A6A5A4A4A4A3A3',   // linha 26
              'A5A5A4A4A3A3A2A3A3',   // linha 27
              'A4A4A4Z0Z0Z0Z0A2Z0'    // linha 28
            ]
          },
          '-1': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A6A5A5Z0A4A3Z0Z0',   // linha 25
              'Z0A5A6A5A4A4A4A3A3Z0',   // linha 26
              'A5A5A4A4A3A3A2A3A3A2',   // linha 27
              'A4A4A4Z0Z0Z0Z0A2A2Z0'    // linha 28
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  cavanhaque: {
    nome: 'Cavanhaque',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'cavanhaque', 'bigode'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 28, y: 26,
            linhas: [
              'Z0A4A4A4A3A3A3Z0',   // linha 26
              'A4A4Z0Z0Z0Z0A3A3',   // linha 27
              'A4Z0Z0Z0Z0Z0Z0A2',   // linha 28
              'A4Z0Z0A4A3Z0Z0A2',   // linha 29
              'A4A4A4A4A3A3A2Z0',   // linha 30
              'Z0A3A3A3A2A2Z0Z0'    // linha 31
            ]
          },
          '1': {
            x: 28, y: 26,
            linhas: [
              'Z0A4A4A4A3A3A3Z0',   // linha 26
              'A4A4Z0Z0Z0Z0A3A3',   // linha 27
              'A4Z0Z0Z0Z0Z0Z0A2',   // linha 28
              'A4Z0Z0A4A3Z0Z0A2',   // linha 29
              'A4A4A4A4A3A3A2Z0',   // linha 30
              'Z0A3A3A3A2A2Z0Z0'    // linha 31
            ]
          },
          '2': {
            x: 28, y: 26,
            linhas: [
              'Z0A4A4A4A3A3A3Z0',   // linha 26
              'A4A4Z0Z0Z0Z0A3A3',   // linha 27
              'A4Z0Z0Z0Z0Z0Z0A2',   // linha 28
              'A4Z0Z0A4A3Z0Z0A2',   // linha 29
              'A4A4A4A4A3A3A2Z0',   // linha 30
              'Z0A3A3A3A2A2Z0Z0'    // linha 31
            ]
          },
          '-2': {
            x: 28, y: 26,
            linhas: [
              'Z0A4A4A4A3A3A3Z0',   // linha 26
              'A4A4Z0Z0Z0Z0A3A3',   // linha 27
              'A4Z0Z0Z0Z0Z0Z0A2',   // linha 28
              'A4Z0Z0A4A3Z0Z0A2',   // linha 29
              'A4A4A4A4A3A3A2Z0',   // linha 30
              'Z0A3A3A3A2A2Z0Z0'    // linha 31
            ]
          },
          '-1': {
            x: 28, y: 26,
            linhas: [
              'Z0A4A4A4A3A3A3Z0',   // linha 26
              'A4A4Z0Z0Z0Z0A3A3',   // linha 27
              'A4Z0Z0Z0Z0Z0Z0A2',   // linha 28
              'A4Z0Z0A4A3Z0Z0A2',   // linha 29
              'A4A4A4A4A3A3A2Z0',   // linha 30
              'Z0A3A3A3A2A2Z0Z0'    // linha 31
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  costeletas: {
    nome: 'Costeletas',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'costeleta', 'suíças'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 23, y: 25,
            linhas: [
              'A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 26
              'A3A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0A4A3',   // linha 27
              'A2A3A3A3A4Z0Z0Z0Z0Z0Z0Z0Z0A3A2',   // linha 28
              'Z0A2A2A3A3Z0Z0Z0Z0Z0Z0Z0A3A2Z0'    // linha 29
            ]
          },
          '1': {
            x: 22, y: 25,
            linhas: [
              'Z0A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'Z0A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 26
              'A3A3A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0A4A3',   // linha 27
              'A3A3A3A3A3A4Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 28
              'Z0A2A2A2A3A3Z0Z0Z0Z0Z0Z0Z0A3A3Z0'    // linha 29
            ]
          },
          '2': {
            x: 20, y: 25,
            linhas: [
              'Z0Z0Z0A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 25
              'Z0Z0Z0A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 26
              'A3A3A3A3A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0A4A3A3',   // linha 27
              'Z0A3A3A3A3A3A3A4Z0Z0Z0Z0Z0Z0Z0Z0A3A3A3',   // linha 28
              'Z0Z0A2A2A2A2A3A3Z0Z0Z0Z0Z0Z0Z0A3A3A3Z0'    // linha 29
            ]
          },
          '-2': {
            x: 23, y: 25,
            linhas: [
              'A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 27
              'Z0Z0A3A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          },
          '-1': {
            x: 23, y: 25,
            linhas: [
              'A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 25
              'A4A4A5A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3',   // linha 26
              'Z0A3A4A4A4Z0Z0Z0Z0Z0Z0Z0Z0A4Z0',   // linha 27
              'Z0Z0A3A3A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 28
              'Z0Z0Z0A3A3Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 29
            ]
          }
        }
      },
      faixaOlhos: {
        niveis: {
          '0': {
            x: 23, y: 22,
            linhas: [
              'A5A6',   // linha 22
              'A5A6',   // linha 23
              'A4A5'    // linha 24
            ]
          }
        }
      }
    }
  },

  // desenho feito com o Gemini do dono
  barbaLenhador: {
    nome: 'Barba de lenhador',
    guia: 'barba',
    tipo: 'barba',
    etiquetas: ['barba', 'longa', 'lenhador', 'cheia'],
    genero: 'masculino',
    cores: {
      A: { rotulo: 'Barba', padrao: '#4a4a4e', opcoes: ['#4a4a4e', '#2b2422', '#6b4226', '#a8672f', '#e0b04a', '#b5472a', '#8a8f96', '#3f6fb0', '#c2558a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 22, y: 25,
            linhas: [
              'Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 25
              'A5A5A5A5Z0Z0Z0A6A6A5A4A4A4Z0Z0A3Z0',   // linha 26
              'A5A5A6A5A5Z0A6A5A5A5A4A4A4A4A3A3A3',   // linha 27
              'A4A5A6A5A5A6A5A4Z0Z0Z0Z0A3A4A4A3A2',   // linha 28
              'A4A5A5A6A5A5A4A5A4A4A4A3A3A3A3A3A2',   // linha 29
              'Z0A4A5A5A6A5A5A5A5A4A4A3A4A3A2A3A2',   // linha 30
              'Z0A4A5A4A5A5A5A4A5A4A4A4A4A3A3A2A2',   // linha 31
              'Z0Z0A4A5A5A4A5A4A5A4A4A4A3A4A3A2Z0',   // linha 32
              'Z0Z0A4A5A4A5A5A4A4A5A4A4A3A4A3A2Z0',   // linha 33
              'Z0Z0Z0A4A4A4A5A5A4A4A4A3A3A3A2A2Z0',   // linha 34
              'Z0Z0Z0Z0A3A3A4A4A4A4A3A3A3A2A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0A4A3A3A3A3A3A2A2Z0Z0Z0'    // linha 36
            ]
          },
          '1': {
            x: 21, y: 25,
            linhas: [
              'Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 25
              'A5A5A5A5A5Z0Z0Z0A6A6A5A4A4A4Z0Z0A3Z0',   // linha 26
              'Z0A5A5A6A5A5Z0A6A5A5A5A4A4A4A4A3A3Z0',   // linha 27
              'Z0A6A6A6A5A5A6A5A4Z0Z0Z0Z0A3A4A4A4Z0',   // linha 28
              'Z0A4A6A6A6A5A5A4A5A4A4A4A3A3A3A3A3A2',   // linha 29
              'Z0Z0A4A6A6A6A5A5A5A5A4A4A3A4A4A2A3A2',   // linha 30
              'Z0Z0A4A5A4A5A5A5A4A5A4A4A4A4A3A3A2A2',   // linha 31
              'Z0Z0Z0A4A5A5A4A5A4A5A4A4A4A3A4A3A2Z0',   // linha 32
              'Z0Z0Z0A4A5A4A5A5A4A4A5A4A4A3A4A3A2Z0',   // linha 33
              'Z0Z0Z0Z0A4A4A4A5A5A4A4A4A3A3A3A2A2Z0',   // linha 34
              'Z0Z0Z0Z0Z0A3A3A4A4A4A4A3A3A3A2A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0Z0A4A3A3A3A3A3A2A2Z0Z0Z0'    // linha 36
            ]
          },
          '2': {
            x: 20, y: 25,
            linhas: [
              'Z0Z0Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3A3',   // linha 25
              'A5A5A5A5A5A5Z0Z0Z0A6A6A5A4A4A4Z0Z0A3A3',   // linha 26
              'A5A5A5A5A6A5A5Z0A6A5A5A5A4A4A4A4A3A3A3',   // linha 27
              'Z0A6A6A6A6A5A5A6A5A4Z0Z0Z0Z0A3A4A4A4A4',   // linha 28
              'Z0Z0A6A6A6A6A5A5A4A5A4A4A4A3A3A3A3A3A2',   // linha 29
              'Z0Z0Z0A4A6A6A6A5A5A5A5A4A4A3A4A4A4A3A2',   // linha 30
              'Z0Z0Z0A4A5A4A5A5A5A4A5A4A4A4A4A3A3A2A2',   // linha 31
              'Z0Z0Z0Z0A4A5A5A4A5A4A5A4A4A4A3A4A3A2Z0',   // linha 32
              'Z0Z0Z0Z0A4A5A4A5A5A4A4A5A4A4A3A4A3A2Z0',   // linha 33
              'Z0Z0Z0Z0Z0A4A4A4A5A5A4A4A4A3A3A3A2A2Z0',   // linha 34
              'Z0Z0Z0Z0Z0Z0A3A3A4A4A4A4A3A3A3A2A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0Z0Z0A4A3A3A3A3A3A2A2Z0Z0Z0'    // linha 36
            ]
          },
          '-2': {
            x: 22, y: 25,
            linhas: [
              'Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 25
              'A5A5A5A5Z0Z0Z0A6A6A5A4A4A4Z0Z0A3Z0',   // linha 26
              'A5A5A6A5A5Z0A6A5A5A5A4A4A4A4A3A3A3',   // linha 27
              'A4A5A6A5A5A6A5A4Z0Z0Z0Z0A3A4A4A3A2',   // linha 28
              'A4A5A5A6A5A5A4A5A4A4A4A3A3A3A3A3A2',   // linha 29
              'Z0A4A5A5A6A5A5A5A5A4A4A3A4A3A2A3A2',   // linha 30
              'Z0A4A5A4A5A5A5A4A5A4A4A4A4A3A3A2A2',   // linha 31
              'Z0Z0A4A5A5A4A5A4A5A4A4A4A3A4A3A2Z0',   // linha 32
              'Z0Z0A4A5A4A5A5A4A4A5A4A4A3A4A3A2Z0',   // linha 33
              'Z0Z0Z0A4A4A4A5A5A4A4A4A3A3A3A2A2Z0',   // linha 34
              'Z0Z0Z0Z0A3A3A4A4A4A4A3A3A3A2A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0A4A3A3A3A3A3A2A2Z0Z0Z0'    // linha 36
            ]
          },
          '-1': {
            x: 22, y: 25,
            linhas: [
              'Z0A5A4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0A3Z0',   // linha 25
              'A5A5A5A5Z0Z0Z0A6A6A5A4A4A4Z0Z0A3Z0',   // linha 26
              'A5A5A6A5A5Z0A6A5A5A5A4A4A4A4A3A3A3',   // linha 27
              'A4A5A6A5A5A6A5A4Z0Z0Z0Z0A3A4A4A3A2',   // linha 28
              'A4A5A5A6A5A5A4A5A4A4A4A3A3A3A3A3A2',   // linha 29
              'Z0A4A5A5A6A5A5A5A5A4A4A3A4A3A2A3A2',   // linha 30
              'Z0A4A5A4A5A5A5A4A5A4A4A4A4A3A3A2A2',   // linha 31
              'Z0Z0A4A5A5A4A5A4A5A4A4A4A3A4A3A2Z0',   // linha 32
              'Z0Z0A4A5A4A5A5A4A4A5A4A4A3A4A3A2Z0',   // linha 33
              'Z0Z0Z0A4A4A4A5A5A4A4A4A3A3A3A2A2Z0',   // linha 34
              'Z0Z0Z0Z0A3A3A4A4A4A4A3A3A3A2A2Z0Z0',   // linha 35
              'Z0Z0Z0Z0Z0Z0A4A3A3A3A3A3A2A2Z0Z0Z0'    // linha 36
            ]
          }
        }
      },
      faixaOlhos: {
        niveis: {
          '0': {
            x: 23, y: 23,
            linhas: [
              'A5A4',   // linha 23
              'A5A4'    // linha 24
            ]
          }
        }
      }
    }
  },

  sardas: {
    nome: 'Sardas',
    guia: 'barba',
    tipo: 'sardas',
    etiquetas: ['sardas', 'maquiagem', 'pele', 'rosto'],
    camada: 'interna',
    cores: {
      A: { rotulo: 'Sardas', padrao: '#a8643c', alfa: 0.6, opcoes: ['#a8643c', '#8a4a2c', '#c98a5a'] }
    },
    pecas: {
      bochecha: {
        niveis: {
          '0': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
              'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
              'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
            ]
          },
          '1': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
              'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
              'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
            ]
          },
          '2': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
              'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
              'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
            ]
          },
          '-2': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
              'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
              'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
            ]
          },
          '-1': {
            x: 27, y: 25,
            linhas: [
              'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
              'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
              'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 27, y: 25,
              linhas: [
                'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
                'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
                'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
              ]
            },
            '1': {
              x: 27, y: 25,
              linhas: [
                'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
                'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
                'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
              ]
            },
            '2': {
              x: 27, y: 25,
              linhas: [
                'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
                'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
                'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
              ]
            },
            '-2': {
              x: 27, y: 25,
              linhas: [
                'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
                'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
                'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
              ]
            },
            '-1': {
              x: 27, y: 25,
              linhas: [
                'Z0Z0A4Z0Z0Z0Z0Z0A4Z0',   // linha 25
                'A4Z0Z0A4Z0Z0Z0Z0Z0A4',   // linha 26
                'Z0A4Z0Z0A4Z0Z0A4Z0Z0'    // linha 27
              ]
            }
          }
        } }
      }
    }
  },

  vitiligo: {
    nome: 'Vitiligo',
    guia: 'barba',
    tipo: 'vitiligo',
    etiquetas: ['vitiligo', 'manchas', 'pele', 'representatividade'],
    cores: {
      A: { rotulo: 'Manchas', padrao: '#f6ddc4', alfa: 0.85, opcoes: ['#f6ddc4', '#fbeee2', '#e8c4a4'] }
    },
    pecas: {
      testa: {
        z: 12.02,
        niveis: {
          '0': {
            x: 24, y: 15,
            linhas: [
              'Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A6A6A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
              'A6A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
            ]
          },
          '1': {
            x: 24, y: 15,
            linhas: [
              'A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A6A5A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
              'A5A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
            ]
          },
          '2': {
            x: 24, y: 15,
            linhas: [
              'A6A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A6A5A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
              'A5A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
            ]
          },
          '-2': {
            x: 24, y: 15,
            linhas: [
              'Z0Z0A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'Z0A6A6Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
              'A6A6A5Z0Z0Z0Z0A5A5A5A5A5Z0',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
            ]
          },
          '-1': {
            x: 24, y: 15,
            linhas: [
              'Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A6A6A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
              'A6A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
              'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 24, y: 15,
              linhas: [
                'Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
                'A6A6A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
                'A6A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
              ]
            },
            '1': {
              x: 24, y: 15,
              linhas: [
                'A6A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
                'A6A5A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
                'A5A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
              ]
            },
            '2': {
              x: 24, y: 15,
              linhas: [
                'A6A6A5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
                'A6A5A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
                'A5A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
              ]
            },
            '-2': {
              x: 24, y: 15,
              linhas: [
                'Z0Z0A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
                'Z0A6A6Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
                'A6A6A5Z0Z0Z0Z0A5A5A5A5A5Z0',   // linha 17
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
              ]
            },
            '-1': {
              x: 24, y: 15,
              linhas: [
                'Z0A6A6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
                'A6A6A5Z0Z0Z0Z0Z0Z0A5A5Z0Z0',   // linha 16
                'A6A5A5Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 17
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 18
                'Z0Z0Z0Z0Z0Z0Z0A5A5A5A5A5A5',   // linha 19
                'Z0Z0Z0Z0Z0Z0Z0Z0Z0A5A5Z0Z0'    // linha 20
              ]
            }
          }
        } }
      },
      faixaOlhos: {
        z: 12.02,
        niveis: {
          '0': {
            x: 26, y: 21,
            linhas: [
              'Z0Z0A5A5Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 21
              'Z0A5A5A5A5Z0Z0Z0Z0Z0Z0A5',   // linha 22
              'A5A5A5A5A5A5Z0Z0Z0Z0A5A5',   // linha 23
              'Z0A5A5A5A5Z0Z0Z0Z0Z0Z0A5'    // linha 24
            ]
          }
        }
      },
      bochecha: {
        z: 12.02,
        niveis: {
          '0': {
            x: 26, y: 25,
            linhas: [
              'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
              'Z0Z0Z0A5A5A5A5A5A5Z0'    // linha 30
            ]
          },
          '1': {
            x: 26, y: 25,
            linhas: [
              'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
              'Z0Z0Z0A5A5A5A5A5A5A5'    // linha 30
            ]
          },
          '2': {
            x: 26, y: 25,
            linhas: [
              'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
              'Z0Z0Z0A5A5A5A5A5A5A5'    // linha 30
            ]
          },
          '-2': {
            x: 26, y: 25,
            linhas: [
              'A5A5A5A5Z0Z0Z0Z0Z0',   // linha 25
              'Z0A5A5Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A5A5A5Z0',   // linha 27
              'Z0Z0Z0A5A5A5A5A5A5',   // linha 28
              'Z0Z0Z0A5A5A5A5A5Z0',   // linha 29
              'Z0Z0Z0A5A5A5A5Z0Z0'    // linha 30
            ]
          },
          '-1': {
            x: 26, y: 25,
            linhas: [
              'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
              'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
              'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
              'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
              'Z0Z0Z0A5A5A5A5A5A5Z0',   // linha 29
              'Z0Z0Z0A5A5A5A5A5Z0Z0'    // linha 30
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 26, y: 25,
              linhas: [
                'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
                'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
                'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
                'Z0Z0Z0A5A5A5A5A5A5Z0'    // linha 30
              ]
            },
            '1': {
              x: 26, y: 25,
              linhas: [
                'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
                'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
                'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
                'Z0Z0Z0A5A5A5A5A5A5A5'    // linha 30
              ]
            },
            '2': {
              x: 26, y: 25,
              linhas: [
                'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
                'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
                'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 29
                'Z0Z0Z0A5A5A5A5A5A5A5'    // linha 30
              ]
            },
            '-2': {
              x: 26, y: 25,
              linhas: [
                'A5A5A5A5Z0Z0Z0Z0Z0',   // linha 25
                'Z0A5A5Z0Z0Z0Z0Z0Z0',   // linha 26
                'Z0Z0Z0Z0Z0A5A5A5Z0',   // linha 27
                'Z0Z0Z0A5A5A5A5A5A5',   // linha 28
                'Z0Z0Z0A5A5A5A5A5Z0',   // linha 29
                'Z0Z0Z0A5A5A5A5Z0Z0'    // linha 30
              ]
            },
            '-1': {
              x: 26, y: 25,
              linhas: [
                'A5A5A5A5Z0Z0Z0Z0Z0Z0',   // linha 25
                'Z0A5A5Z0Z0Z0Z0Z0Z0Z0',   // linha 26
                'Z0Z0Z0Z0Z0A5A5A5Z0Z0',   // linha 27
                'Z0Z0Z0A5A5A5A5A5A5A5',   // linha 28
                'Z0Z0Z0A5A5A5A5A5A5Z0',   // linha 29
                'Z0Z0Z0A5A5A5A5A5Z0Z0'    // linha 30
              ]
            }
          }
        } }
      },
      peito: {
        z: 10.01,
        niveis: {
          '0': {
            x: 26, y: 34,
            linhas: [
              'A5A5A5A5A5',   // linha 34
              'A5A5A5A5A5',   // linha 35
              'A5A5A5A5A5'    // linha 36
            ]
          },
          '1': {
            x: 26, y: 34,
            linhas: [
              'A5A5A5A5A5',   // linha 34
              'A5A5A5A5A5',   // linha 35
              'A5A5A5A5A5'    // linha 36
            ]
          },
          '2': {
            x: 26, y: 34,
            linhas: [
              'A5A5A5A5A5',   // linha 34
              'A5A5A5A5A5',   // linha 35
              'A5A5A5A5A5'    // linha 36
            ]
          },
          '-2': {
            x: 26, y: 34,
            linhas: [
              'A5A5A5A5A5',   // linha 34
              'A5A5A5A5A5',   // linha 35
              'A5A5A5A5A5'    // linha 36
            ]
          },
          '-1': {
            x: 26, y: 34,
            linhas: [
              'A5A5A5A5A5',   // linha 34
              'A5A5A5A5A5',   // linha 35
              'A5A5A5A5A5'    // linha 36
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 26, y: 34,
              linhas: [
                'A6A6A5A5A5',   // linha 34
                'A6A5A5A5A5',   // linha 35
                'A5A5A5A5A5'    // linha 36
              ]
            },
            '1': {
              x: 26, y: 34,
              linhas: [
                'A6A6A5A5A5',   // linha 34
                'A6A6A5A5A5',   // linha 35
                'A6A5A5A5A5'    // linha 36
              ]
            },
            '2': {
              x: 26, y: 34,
              linhas: [
                'A6A6A5A5A5',   // linha 34
                'A6A5A5A5A5',   // linha 35
                'A5A5A5A5A5'    // linha 36
              ]
            },
            '-2': {
              x: 26, y: 34,
              linhas: [
                'A5A6A5A5A5',   // linha 34
                'A5A5A5A5A5',   // linha 35
                'A5A5A5A5A5'    // linha 36
              ]
            },
            '-1': {
              x: 26, y: 34,
              linhas: [
                'A6A6A5A5A5',   // linha 34
                'A6A6A5A5A5',   // linha 35
                'A5A5A5A5A5'    // linha 36
              ]
            }
          }
        } }
      },
      bracoDir: {
        z: 8.01,
        niveis: {
          '0': {
            x: 20, y: 36,
            linhas: [
              'Z0A5Z0',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A5',   // linha 38
              'A5A5A5',   // linha 39
              'Z0A5Z0'    // linha 40
            ]
          },
          '1': {
            x: 20, y: 36,
            linhas: [
              'Z0A5Z0',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A5',   // linha 38
              'A5A5A5',   // linha 39
              'Z0A5Z0'    // linha 40
            ]
          },
          '2': {
            x: 20, y: 36,
            linhas: [
              'Z0A5Z0',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5A5',   // linha 38
              'A5A5A5',   // linha 39
              'Z0A5Z0'    // linha 40
            ]
          },
          '-2': {
            x: 20, y: 36,
            linhas: [
              'Z0A5Z0',   // linha 36
              'A5A5A5',   // linha 37
              'A5A5Z0',   // linha 38
              'A5A5Z0',   // linha 39
              'Z0A5Z0'    // linha 40
            ]
          },
          '-1': {
            x: 20, y: 36,
            linhas: [
              'Z0A5Z0',   // linha 36
              'A5A5A5',   // linha 37
              'Z0A5A5',   // linha 38
              'Z0A5A5',   // linha 39
              'Z0A5Z0'    // linha 40
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 21, y: 36,
              linhas: [
                'A5Z0',   // linha 36
                'A5A5',   // linha 37
                'A5A5',   // linha 38
                'A5A5',   // linha 39
                'A5Z0'    // linha 40
              ]
            },
            '1': {
              x: 20, y: 36,
              linhas: [
                'Z0A5Z0',   // linha 36
                'A5A5A5',   // linha 37
                'A5A5A5',   // linha 38
                'Z0A5A5',   // linha 39
                'Z0A5Z0'    // linha 40
              ]
            },
            '2': {
              x: 20, y: 36,
              linhas: [
                'Z0A5Z0',   // linha 36
                'A5A5A5',   // linha 37
                'A5A5A5',   // linha 38
                'A5A5A5',   // linha 39
                'Z0A5Z0'    // linha 40
              ]
            }
          }
        } }
      },
      maoDir: {
        z: 8.01,
        niveis: {
          '0': {
            x: 20, y: 43,
            linhas: [
              'A5A5A5A5',   // linha 43
              'A5A5A5A5',   // linha 44
              'Z0A5A5A5'    // linha 45
            ]
          },
          '1': {
            x: 20, y: 43,
            linhas: [
              'A5A5A5A5',   // linha 43
              'A5A5A5A5',   // linha 44
              'Z0A5A5A5'    // linha 45
            ]
          },
          '2': {
            x: 20, y: 43,
            linhas: [
              'A5A5A5A5',   // linha 43
              'A5A5A5A5',   // linha 44
              'Z0A5A5A5'    // linha 45
            ]
          },
          '-2': {
            x: 20, y: 43,
            linhas: [
              'A5A5A5A5',   // linha 43
              'A5A5A5A5',   // linha 44
              'Z0A5A5A5'    // linha 45
            ]
          },
          '-1': {
            x: 20, y: 43,
            linhas: [
              'A5A5A5A5',   // linha 43
              'A5A5A5A5',   // linha 44
              'Z0A5A5A5'    // linha 45
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 20, y: 43,
              linhas: [
                'A5A5A5A5',   // linha 43
                'Z0A5A5Z0'    // linha 44
              ]
            },
            '1': {
              x: 20, y: 43,
              linhas: [
                'A5A5A5A5',   // linha 43
                'A5A5A5A5',   // linha 44
                'Z0A5A5A5'    // linha 45
              ]
            },
            '2': {
              x: 20, y: 43,
              linhas: [
                'A5A5A5A5',   // linha 43
                'A5A5A5A5',   // linha 44
                'Z0A5A5A5'    // linha 45
              ]
            },
            '-2': {
              x: 20, y: 43,
              linhas: [
                'A5A5A5A5',   // linha 43
                'A5A5A5A5',   // linha 44
                'Z0A5A5A5'    // linha 45
              ]
            },
            '-1': {
              x: 20, y: 43,
              linhas: [
                'A5A5A5A5',   // linha 43
                'A5A5A5A5',   // linha 44
                'Z0A5A5A5'    // linha 45
              ]
            }
          }
        } }
      },
      maoEsq: {
        z: 6.01,
        niveis: {
          '0': {
            x: 37, y: 42,
            linhas: [
              'Z0A5',   // linha 42
              'A5A5',   // linha 43
              'Z0A5'    // linha 44
            ]
          },
          '1': {
            x: 37, y: 42,
            linhas: [
              'Z0A5',   // linha 42
              'A5A5',   // linha 43
              'Z0A5'    // linha 44
            ]
          },
          '2': {
            x: 37, y: 42,
            linhas: [
              'Z0A5',   // linha 42
              'A5A5',   // linha 43
              'Z0A5'    // linha 44
            ]
          },
          '-2': {
            x: 37, y: 42,
            linhas: [
              'Z0A5',   // linha 42
              'A5A5',   // linha 43
              'Z0A5'    // linha 44
            ]
          },
          '-1': {
            x: 37, y: 42,
            linhas: [
              'Z0A5',   // linha 42
              'A5A5',   // linha 43
              'Z0A5'    // linha 44
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 37, y: 42,
              linhas: [
                'Z0A5',   // linha 42
                'A5A5'    // linha 43
              ]
            },
            '1': {
              x: 37, y: 42,
              linhas: [
                'Z0A5',   // linha 42
                'A5A5',   // linha 43
                'Z0A5'    // linha 44
              ]
            },
            '2': {
              x: 37, y: 42,
              linhas: [
                'Z0A5',   // linha 42
                'A5A5',   // linha 43
                'Z0A5'    // linha 44
              ]
            },
            '-2': {
              x: 37, y: 42,
              linhas: [
                'Z0A5',   // linha 42
                'A5A5',   // linha 43
                'Z0A5'    // linha 44
              ]
            },
            '-1': {
              x: 37, y: 42,
              linhas: [
                'Z0A5',   // linha 42
                'A5A5',   // linha 43
                'Z0A5'    // linha 44
              ]
            }
          }
        } }
      },
      pernaDir: {
        z: 2.01,
        niveis: {
          '0': {
            x: 26, y: 48,
            linhas: [
              'A5A5A5',   // linha 48
              'A5A5A5',   // linha 49
              'A5A5A5'    // linha 50
            ]
          },
          '1': {
            x: 26, y: 48,
            linhas: [
              'A5A5A5',   // linha 48
              'A5A5A5',   // linha 49
              'A5A5A5'    // linha 50
            ]
          },
          '2': {
            x: 26, y: 48,
            linhas: [
              'A5A5A5',   // linha 48
              'A5A5A5',   // linha 49
              'A5A5A5'    // linha 50
            ]
          },
          '-2': {
            x: 26, y: 48,
            linhas: [
              'A5A5A5',   // linha 48
              'A5A5A5',   // linha 49
              'A5A5A5'    // linha 50
            ]
          },
          '-1': {
            x: 26, y: 48,
            linhas: [
              'A5A5A5',   // linha 48
              'A5A5A5',   // linha 49
              'A5A5A5'    // linha 50
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 26, y: 48,
              linhas: [
                'A5A5A5',   // linha 48
                'A5A5A5',   // linha 49
                'A5A5A5'    // linha 50
              ]
            },
            '1': {
              x: 26, y: 48,
              linhas: [
                'A5A5A5',   // linha 48
                'A5A5A5',   // linha 49
                'A5A5A5'    // linha 50
              ]
            },
            '2': {
              x: 26, y: 48,
              linhas: [
                'A5A5A5',   // linha 48
                'A5A5A5',   // linha 49
                'A5A5A5'    // linha 50
              ]
            },
            '-2': {
              x: 26, y: 48,
              linhas: [
                'A5A5A5',   // linha 48
                'A5A5A5',   // linha 49
                'A5A5A5'    // linha 50
              ]
            },
            '-1': {
              x: 26, y: 48,
              linhas: [
                'A5A5A5',   // linha 48
                'A5A5A5',   // linha 49
                'A5A5A5'    // linha 50
              ]
            }
          }
        } }
      },
      pernaEsq: {
        z: 1.01,
        niveis: {
          '0': {
            x: 32, y: 46,
            linhas: [
              'Z0Z0A5Z0',   // linha 46
              'Z0A5A5A5',   // linha 47
              'Z0Z0A5Z0',   // linha 48
              'Z0Z0Z0Z0',   // linha 49
              'Z0A5Z0Z0',   // linha 50
              'A5A5A5Z0'    // linha 51
            ]
          },
          '1': {
            x: 32, y: 46,
            linhas: [
              'Z0Z0A5Z0',   // linha 46
              'Z0A5A5A5',   // linha 47
              'Z0Z0A5Z0',   // linha 48
              'Z0Z0Z0Z0',   // linha 49
              'Z0A5Z0Z0',   // linha 50
              'A5A5A5Z0'    // linha 51
            ]
          },
          '2': {
            x: 32, y: 46,
            linhas: [
              'Z0Z0A5Z0',   // linha 46
              'Z0A5A5A5',   // linha 47
              'Z0Z0A5Z0',   // linha 48
              'Z0Z0Z0Z0',   // linha 49
              'Z0A5Z0Z0',   // linha 50
              'A5A5A5Z0'    // linha 51
            ]
          },
          '-2': {
            x: 32, y: 46,
            linhas: [
              'Z0Z0A5',   // linha 46
              'Z0A5A5',   // linha 47
              'Z0Z0A5',   // linha 48
              'Z0Z0Z0',   // linha 49
              'Z0A5Z0',   // linha 50
              'A5A5A5'    // linha 51
            ]
          },
          '-1': {
            x: 32, y: 46,
            linhas: [
              'Z0Z0A5',   // linha 46
              'Z0A5A5',   // linha 47
              'Z0Z0A5',   // linha 48
              'Z0Z0Z0',   // linha 49
              'Z0A5Z0',   // linha 50
              'A5A5A5'    // linha 51
            ]
          }
        },
        sexos: { feminino: {
          niveis: {
            '0': {
              x: 32, y: 46,
              linhas: [
                'Z0Z0A5Z0',   // linha 46
                'Z0A5A5A5',   // linha 47
                'Z0Z0A5Z0',   // linha 48
                'Z0Z0Z0Z0',   // linha 49
                'Z0A5Z0Z0',   // linha 50
                'A5A5A5Z0'    // linha 51
              ]
            },
            '1': {
              x: 32, y: 46,
              linhas: [
                'Z0Z0A5Z0',   // linha 46
                'Z0A5A5A5',   // linha 47
                'Z0Z0A5Z0',   // linha 48
                'Z0Z0Z0Z0',   // linha 49
                'Z0A5Z0Z0',   // linha 50
                'A5A5A5Z0'    // linha 51
              ]
            },
            '2': {
              x: 32, y: 46,
              linhas: [
                'Z0Z0A5Z0',   // linha 46
                'Z0A5A5A5',   // linha 47
                'Z0Z0A5Z0',   // linha 48
                'Z0Z0Z0Z0',   // linha 49
                'Z0A5Z0Z0',   // linha 50
                'A5A5A5Z0'    // linha 51
              ]
            },
            '-2': {
              x: 32, y: 46,
              linhas: [
                'Z0Z0A5',   // linha 46
                'Z0A5A5',   // linha 47
                'Z0Z0A5',   // linha 48
                'Z0Z0Z0',   // linha 49
                'Z0A5Z0',   // linha 50
                'A5A5A5'    // linha 51
              ]
            },
            '-1': {
              x: 32, y: 46,
              linhas: [
                'Z0Z0A5',   // linha 46
                'Z0A5A5',   // linha 47
                'Z0Z0A5',   // linha 48
                'Z0Z0Z0',   // linha 49
                'Z0A5Z0',   // linha 50
                'A5A5A5'    // linha 51
              ]
            }
          }
        } }
      }
    }
  },

  aparelhoNosDentes: {
    nome: 'Aparelho nos dentes',
    guia: 'barba',
    tipo: 'dentes',
    etiquetas: ['aparelho', 'dentes', 'sorriso'],
    camada: 'externa',
    cores: {
      A: { rotulo: 'Metal', padrao: '#aab4c4', opcoes: ['#aab4c4', '#c9a14a'] },
      B: { rotulo: 'Borrachinhas', padrao: '#3f8fd0', opcoes: ['#3f8fd0', '#e07aa0', '#4fae5a', '#a8321f'] }
    },
    pecas: {
      boca: {   // só aparece com os dentes à mostra: a boca +1 (sorriso aberto)
        z: 13.1,
        niveis: {
          '1': {
            x: 30, y: 28,
            linhas: [
              'A4B3A4B3'    // linha 28
            ]
          }
        }
      }
    }
  }
};
