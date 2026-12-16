// =============================================================================
// DRAW'ANOTHER WORLD — CATÁLOGO DE ITENS (itens.js): roupas e acessórios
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
          guia: 'roupas',                       a guia do painel: 'roupas' ou 'acessorios'.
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

  \ REGRAS QUE O SCRIPT SEGUE SOZINHO:
  \   - A peça anda junto com a parte que veste: mesmo nível, mesmas linhas elásticas, mesmo encaixe por âncoras.
  \   - Vestir um item só tira os itens da MESMA camada que cobrem o mesmo lugar (mesma parte e mesmas linhas):
  \     uma calça tira a outra; um top no peito e uma calça que sobe 2 linhas no abdômen ficam juntos;
  \     a camiseta 'interna' fica por baixo do macacão 'principal'.
  \   - Na mesma parte do corpo, a camada de fora é pintada por cima da de dentro.
  \   - Trocar o gênero tira as roupas que não servem no gênero novo (dá para desfazer).

  \ OS DESENHOS DESTE CATÁLOGO SÃO RASCUNHO (06/12): a maioria só usa a silhueta ('cobre'); a saia, a capa, o boné, o chapéu
  \ e os óculos têm formato próprio. Os detalhes (botões, bolsos, costuras, cadarços) ficam para o dono lapidar no editor.
  \   - O modo Desenvolvedor abre cada peça no editor (aparece na lista como "Nome do item · Parte") e o bloco 'Código'
  \     mostra o item inteiro pronto para colar aqui.
*/

const TIPOS_DE_ITEM = [
/*
  \ SERVE PARA: Os TIPOS de roupa e acessório, na ordem em que os cartões aparecem no painel. Cada item de ITENS diz o seu
  \ em 'tipo'. O cartão "Calça" mostra todos os modelos de calça (jeans, cintura alta...); os balõezinhos de etiqueta
  \ identificam cada modelo (ex.: 'edu').
  \   id   : o nome usado em 'tipo' nos itens.    nome : o título do cartão.    guia : 'roupas' ou 'acessorios'.
  \ Para criar um tipo novo, acrescente uma linha aqui (e use o id dele nos itens).
*/
  // roupas de cima
  { id: 'camiseta', nome: 'Camiseta', guia: 'roupas' },
  { id: 'camisa',   nome: 'Camisa',   guia: 'roupas' },
  { id: 'blusa',    nome: 'Blusa',    guia: 'roupas' },
  { id: 'top',      nome: 'Top',      guia: 'roupas' },
  // roupas de baixo
  { id: 'calca',    nome: 'Calça',    guia: 'roupas' },
  { id: 'bermuda',  nome: 'Bermuda',  guia: 'roupas' },
  { id: 'short',    nome: 'Short',    guia: 'roupas' },
  { id: 'saia',     nome: 'Saia',     guia: 'roupas' },
  // inteiras e por cima
  { id: 'macacao',  nome: 'Macacão',  guia: 'roupas' },
  { id: 'casaco',   nome: 'Casaco',   guia: 'roupas' },
  { id: 'colete',   nome: 'Colete',   guia: 'roupas' },
  { id: 'capa',     nome: 'Capa',     guia: 'roupas' },
  // pés
  { id: 'meia',     nome: 'Meia',     guia: 'roupas' },
  { id: 'tenis',    nome: 'Tênis',    guia: 'roupas' },
  { id: 'sapato',   nome: 'Sapato',   guia: 'roupas' },
  // acessórios
  { id: 'oculos',   nome: 'Óculos',   guia: 'acessorios' },
  { id: 'bone',     nome: 'Boné',     guia: 'acessorios' },
  { id: 'chapeu',   nome: 'Chapéu',   guia: 'acessorios' }
];

const ITENS = {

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
      peito: { cobre: 'A' },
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
      peito: { cobre: 'A' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 4 } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 4 } }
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
      peito: { cobre: 'A' },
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
      peito: { cobre: 'A' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 2 } }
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
      peito: { cobre: 'A' },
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
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 4 } },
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
      abdomen: { cobre: 'A', cos: true, faixa: { de: 'baixo', linhas: 2 } },
      quadril: { cobre: 'A' },
      pernaEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 3 } },
      pernaDir: { cobre: 'A', faixa: { de: 'cima', linhas: 3 } }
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
            '0': {
              x: 30, y: 46,
              linhas: [
                'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 46
                'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 47
                'A4Z0Z0Z0Z0Z0Z0Z0',   // linha 48
                'A2A2A2A2A2A2Z0Z0'    // linha 49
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
            '0': {
              x: 22, y: 46,
              linhas: [
                'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 46
                'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 47
                'Z0Z0Z0Z0Z0Z0Z0A4',   // linha 48
                'Z0A2A2A2A2A2A2A2'    // linha 49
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
      peito: { cobre: 'A' },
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
      peito: { cobre: 'A' },
      ombroEsq: { cobre: 'A' },
      ombroDir: { cobre: 'A' },
      abdomen: { cobre: 'A' },
      bracoEsq: { cobre: 'A' },
      bracoDir: { cobre: 'A' },
      maoEsq: { cobre: 'A', faixa: { de: 'cima', linhas: 4 } },
      maoDir: { cobre: 'A', faixa: { de: 'cima', linhas: 4 } }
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
      peito: { cobre: 'A' },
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

  bone: {
    nome: 'Boné',
    guia: 'acessorios',
    tipo: 'bone',
    etiquetas: ['boné', 'cabeça', 'esporte', 'casual'],
    cores: {
      A: { rotulo: 'Boné', padrao: '#a8321f', opcoes: ['#a8321f', '#2b2b2b', '#2f5fa8', '#4f7a3a', '#e8e8e8'] }
    },
    pecas: {
      testa: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 3 },
        niveis: {
          '0': {
            x: 21, y: 16,
            linhas: [
              'A3A3A2'    // linha 16
            ]
          },
          '1': {
            x: 20, y: 16,
            linhas: [
              'A3A3A2'    // linha 16
            ]
          },
          '2': {
            x: 20, y: 16,
            linhas: [
              'A3A3A2'    // linha 16
            ]
          },
          '-2': {
            x: 22, y: 16,
            linhas: [
              'A3A3A2'    // linha 16
            ]
          },
          '-1': {
            x: 21, y: 16,
            linhas: [
              'A3A3A2'    // linha 16
            ]
          }
        }
      }
    }
  },

  chapeu: {
    nome: 'Chapéu',
    guia: 'acessorios',
    tipo: 'chapeu',
    etiquetas: ['chapéu', 'cabeça', 'sol'],
    cores: {
      A: { rotulo: 'Chapéu', padrao: '#c2a36b', opcoes: ['#c2a36b', '#2b2b2b', '#6b5440', '#8b1e2d'] }
    },
    pecas: {
      testa: {
        cobre: 'A',
        faixa: { de: 'cima', linhas: 2 },
        niveis: {
          '0': {
            x: 22, y: 12,
            linhas: [
              'Z0Z0Z0Z0Z0A4A4A4A4A4A4Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 16
            ]
          },
          '1': {
            x: 21, y: 12,
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4A4A4Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 16
            ]
          },
          '2': {
            x: 21, y: 12,
            linhas: [
              'Z0Z0Z0Z0Z0A4A4A4A4A4A4A4A4A4Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0A3A3A3A3A3A3A3A3A3A3A3Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 16
            ]
          },
          '-2': {
            x: 23, y: 12,
            linhas: [
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 16
            ]
          },
          '-1': {
            x: 22, y: 12,
            linhas: [
              'Z0Z0Z0Z0Z0Z0A4A4A4A4Z0Z0Z0Z0Z0Z0',   // linha 12
              'Z0Z0Z0Z0Z0A3A3A3A3A3A3Z0Z0Z0Z0Z0',   // linha 13
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
              'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 15
              'A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2A2'    // linha 16
            ]
          }
        }
      }
    }
  }
};
