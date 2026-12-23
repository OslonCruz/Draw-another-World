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
          guia: 'roupas',                       a guia do painel: 'cabelo', 'roupas' ou 'acessorios'.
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
  \ SERVE PARA: Os CARTÕES das guias Cabelo, Roupas e Acessórios, na ordem em que aparecem no painel. Cada cartão junta os tipos
  \ que vestem o mesmo lugar do corpo (ex.: "Calças e shorts" tem calça, bermuda, short e saia), com uma busca só dele.
  \   id       : o nome usado em 'cartoes' nos tipos (TIPOS_DE_ITEM).    nome : o título do cartão.
  \   guia     : 'cabelo', 'roupas' ou 'acessorios'.
  \   exemplos : as palavras de exemplo que aparecem dentro da caixa de busca.
  \ Cartão sem nenhum modelo para o gênero de agora não aparece. Para criar um cartão novo, acrescente uma linha aqui.
*/
  { id: 'cabelo',   nome: 'Cabelo',           guia: 'cabelo',     exemplos: 'curto, liso, franja' },
  { id: 'cima',     nome: 'Camisas e casacos', guia: 'roupas',     exemplos: 'camiseta, casaco, social' },
  { id: 'baixo',    nome: 'Calças e shorts',  guia: 'roupas',     exemplos: 'calça, macacão, verão' },
  { id: 'calcados', nome: 'Calçados e meias', guia: 'roupas',     exemplos: 'tênis, sapato, social' },
  { id: 'oculos',   nome: 'Óculos',           guia: 'acessorios', exemplos: 'óculos, sol' },
  { id: 'chapeus',  nome: 'Chapéus',          guia: 'acessorios', exemplos: 'chapéu, aba, sol' }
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
  \ Para criar um tipo novo, acrescente uma linha aqui (e use o id dele nos itens).
*/
  { id: 'cabelo',   nome: 'Cabelo',   cartoes: ['cabelo'], corUnica: true },
  { id: 'camiseta', nome: 'Camiseta', cartoes: ['cima'] },
  { id: 'camisa',   nome: 'Camisa',   cartoes: ['cima'] },
  { id: 'blusa',    nome: 'Blusa',    cartoes: ['cima'] },
  { id: 'top',      nome: 'Top',      cartoes: ['cima'] },
  { id: 'calca',    nome: 'Calça',    cartoes: ['baixo'] },
  { id: 'bermuda',  nome: 'Bermuda',  cartoes: ['baixo'] },
  { id: 'short',    nome: 'Short',    cartoes: ['baixo'] },
  { id: 'saia',     nome: 'Saia',     cartoes: ['baixo'] },
  { id: 'macacao',  nome: 'Macacão',  cartoes: ['cima', 'baixo'] },
  { id: 'casaco',   nome: 'Casaco',   cartoes: ['cima'] },
  { id: 'colete',   nome: 'Colete',   cartoes: ['cima'] },
  { id: 'capa',     nome: 'Capa',     cartoes: ['cima'] },
  { id: 'tenis',    nome: 'Tênis',    cartoes: ['calcados'] },
  { id: 'sapato',   nome: 'Sapato',   cartoes: ['calcados'] },
  { id: 'meia',     nome: 'Meia',     cartoes: ['calcados'] },
  { id: 'oculos',   nome: 'Óculos',   cartoes: ['oculos'] },
  { id: 'chapeu',   nome: 'Chapéu',   cartoes: ['chapeus'] }
];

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
              'A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 21
              'A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0',   // linha 23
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
              'A4A4A4A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2A2',   // linha 21
              'Z0A3A4A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 22
              'Z0A3A3A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A2A2A2Z0',   // linha 23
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
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 22
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 23
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 24
              'A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 25
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 26
              'Z0A4A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 27
              'Z0A5A4A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 28
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 29
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 30
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2',   // linha 31
              'Z0A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2'    // linha 32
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
              'Z0Z0A3A4Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2A3A2A2',   // linha 21
              'Z0Z0A3A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0A2A2',   // linha 22
              'Z0Z0Z0A3Z0A3A3A3A3A3A3A3A3A3A2A2A2A2A2A2A2A2Z0Z0A2',   // linha 23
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
  }
};
