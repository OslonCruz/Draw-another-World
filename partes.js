// =============================================================================
// DRAW'ANOTHER WORLD — OS DESENHOS DAS PARTES DO CORPO (partes.js)
// =============================================================================
/*
  \ Este arquivo só guarda DADOS: a lista PARTES, com os desenhos ORIGINAIS de cada parte do corpo e da cabeça
  \ (masculino e, em 'sexos.feminino', o feminino). Quem monta, pinta e liga as partes é o motor.js.
  \ Ele é carregado ANTES do itens.js e do código (veja o index.html): os dois usam a lista PARTES assim que começam.

  \ POR QUE UM ARQUIVO SÓ PARA OS DESENHOS (decisão 48 do painel do projeto):
  \   a frente Arte trabalha aqui, e a frente Código nos outros .js,
  \   sem uma atropelar a outra no GitHub.

  \ 🔒 REGRA DE OURO (decisão 28): nenhum pixel deste arquivo muda sem a autorização do dono do projeto.
  \    Quem quiser mudar um desenho mostra antes (antes x depois, em captura de tela) e só grava com o "sim" dele.

  \ ESQUERDA E DIREITA são sempre do CORPO do personagem (como se você fosse ele), não da imagem:
  \   o braço DIREITO (bracoDir) é o que fica mais à ESQUERDA da tela. Vale para todas as partes em par
  \   (ombros, braços, mãos, pernas, pés, olhos e sobrancelhas).
*/

/*
  \ AS PARTES DO CORPO. Cada parte é uma "figurinha" escrita com UM TOM POR PIXEL (0 a 7), sempre com uma LETRA na frente:
  \   Z + tom (ex.: Z4) = a cor do CORPO (a pele, da PALETA). A a D + tom (ex.: A4) = a cor de uma área escolhida pelo usuário.
  \   Até o 0 (vazio, transparente) leva letra: 'Z0'. (Desde a 0-06-013; antes, o pixel era o número sozinho, ex.: 4 e 0.
  \   O número sozinho ainda funciona, para desenhos antigos: 4 vale como Z4, e 0 como Z0.)
  \ Formato de uma parte (só 'z' e 'niveis' são obrigatórios):

        nomeDaParte: {
          z: 10,                      ordem de empilhamento: maior z = desenhado por cima.
          niveis: {                   um desenho para cada nível. O nível '0' é obrigatório.
            '0': {
              x: 23, y: 30,           onde fica o canto de cima à esquerda do desenho no plano 64x64.
              ancoras: { 1: [36, 33] },  (opcional) onde fica cada âncora neste nível. Nível sem a âncora usa a do '0'.
              linhas: ['Z0Z4Z3Z3', ...]   o desenho, uma linha de texto por linha de pixels.
            }
          },
          pontos:  { 1: 'ombroEsq' },        (opcional) dá nome às âncoras (de 1 a 9).
          prende:  { em: 'peito', ponto: 'ombroEsq', meu: 'peitoEsq' },
                                             (opcional) pendura a parte num PAI: a âncora 'meu' desta parte fica sempre
                                             em cima da âncora 'ponto' do pai. Se faltar uma das âncoras, a parte não anda.
                                             É a ÚNICA ligação entre partes. Para a parte só subir e descer com o pai (sem
                                             andar para os lados), ponha as duas âncoras no mesmo x e no y da linha de encaixe:
                                             o x igual faz o 'dx' ficar igual ao do pai, e o y leva a parte junto.
          elasticas: { linhas: [37], mais: [43, 41], menos: [41] },
                                             (opcional) as linhas (números de y do plano) que se repetem ou somem quando o
                                             COMPRIMENTO muda. 'linhas' vale para esticar e encolher; 'mais' (só esticar) e
                                             'menos' (só encolher) valem no lugar de 'linhas' quando existem.
                                             A ordem é a prioridade: a primeira da lista é a primeira a repetir (ou sumir).
                                             Uma linha pode repetir várias vezes, mas só pode sumir uma vez.
          comprimentoDe: 'peito',            (opcional) o comprimento desta parte é sempre igual ao da outra (os ombros
                                             crescem junto com o peito). Ela não ganha seletor próprio.
          foraDaAlturaGeral: true,           (opcional) a altura geral não mexe nesta parte; ela só muda pelo próprio
                                             seletor 'Comprimento' (ex.: a testa).
          min: 0, max: 0,                    (opcional) limita os níveis que o editor oferece para a parte.
          cores: { A: { rotulo: 'Íris',      (opcional) ÁREAS DE COR escolhidas pelo usuário. Num desenho, o pixel escrito com LETRA + TOM
                        padrao: '#5b86c7',        (ex.: 'A4') usa o tom 4 da cor da área A; o pixel com Z (ex.: 'Z4') usa o tom 4 da PELE.
                        alfa: 0.5,                (opcional) transparência da área: 1 = opaca (padrão), 0 = invisível. Vale para os pixels com a letra.
                        opcoes: ['#...'] } },     'padrao' é a cor que você deixa no código (o botão "Padrão" volta para ela); 'opcoes' são as
                                                  amostras do painel. Tons 0 a 7 como na pele: 0 = transparente, 1 = preto, 2 a 6 = a cor em
                                                  5 tonalidades (o 5 é a cor pura), 7 = branco. Letras: A a D.
          etiquetas: ['olho', 'rosto'],      (opcional) palavras extras para a busca.
          sexos: { feminino: {               (opcional) a versão da parte para outro corpo-base (a guia Gênero).
            usa: { '0': -1, '1': 0 },          'usa' é um RASCUNHO: no feminino, o nível '0' mostra o desenho do nível -1 do
                                               masculino, e assim por diante (nível que não está na lista usa o mesmo número).
            niveis: { '0': { x, y, linhas } }  'niveis' são desenhos PRÓPRIOS do feminino (têm prioridade sobre 'usa').
          } }                                Sem 'sexos', a parte é igual nos dois. Elásticas e ligações valem para os dois.
          estilos: { mirrado: {                 (opcional) ESTILOS: desenhos alternativos do MESMO tamanho (ex.: abdômen mirrado ou sarado).
            rotulo: 'mirrado',                    O usuário escolhe o tamanho (nível) e o estilo separados. Cada estilo tem 'niveis'
            niveis: { '0': { x, y, linhas } }, (e, se quiser, 'sexos'), no mesmo formato da parte. Nível que o estilo não desenhou
          } }                                  mostra o desenho natural daquele nível. Só nos grupos com 'estilo' (interface.js, GRUPOS).
        }

  \ NÍVEL OU SEQUÊNCIA: nas partes de NÍVEL (corpo, testa...) os níveis são TAMANHOS: -2 a +2, com o 0 no meio.
  \ Nas partes de SEQUÊNCIA (olhos, sobrancelhas, nariz, boca) cada nível é um MODELO diferente, e a tela numera
  \ 1, 2, 3... (o modelo 1 é o menor nível desenhado). Para criar um modelo novo, desenhe o próximo nível ('3', '4'...).

  \ Nas linhas, o comentário "// linha 30" diz em qual y do plano aquela linha cai. Ajuda a mexer à mão.
*/
const PARTES = {

  // ---------------------------------------------------------------- CABEÇA
  testa: {
    // A cabeça acima dos olhos (linhas 14 a 20). -2 = alto da cabeça mais arredondado e estreito; +2 = mais largo e reto.
    z: 12,
    pontos: { 1: 'peito', 2: 'topo' },   // 1: onde a cabeça se encaixa no peito (a âncora 'cabeca' do peito); 2: o alto da cabeça, onde os chapéus se prendem
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    elasticas: { linhas: [20], menos: [20, 19] },          // o comprimento da testa repete (ou tira) a linha 20, na redução '-2' tira a linha 20 depois a 19.
    foraDaAlturaGeral: true,              // a altura do corpo não estica a testa; ela tem o seu próprio 'Comprimento'
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: a nuca 1 pixel mais curta e o alto mais redondo
        '-2': {
          x: 21, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 15
            'Z0Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0Z0',   // linha 16
            'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 17
            'Z0Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 18
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 19
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        },
        '-1': {
          x: 21, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z0Z0Z6Z6Z6Z4Z4Z3Z0Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z0Z6Z6Z6Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 15
            'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 16
            'Z0Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 18
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        },
        '0': {
          x: 21, y: 14,
          ancoras: { 1: [32, 30], 2: [30, 14] },
          linhas: [
            'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z0Z6Z6Z6Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 15
            'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 16
            'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        },
        '1': {
          x: 21, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z3Z3Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z6Z6Z6Z5Z5Z5Z5Z4Z4Z4Z3Z3Z0Z0',   // linha 15
            'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3Z0',   // linha 16
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        },
        '2': {
          x: 21, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z6Z6Z6Z6Z6Z4Z4Z4Z3Z3Z3Z0Z0',   // linha 14
            'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3Z0',   // linha 15
            'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3',   // linha 16
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 17
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
            'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 21, y: 14,
        linhas: [
          'Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 14
          'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 15
          'Z0Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0Z0',   // linha 16
          'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 17
          'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 18
          'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 19
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
        ]
      },
      '-1': {
        x: 21, y: 14,
        linhas: [
          'Z0Z0Z0Z0Z0Z0Z6Z6Z6Z4Z4Z3Z0Z0Z0Z0Z0',   // linha 14
          'Z0Z0Z0Z0Z6Z6Z6Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 15
          'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 16
          'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
          'Z0Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 18
          'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
        ]
      },
      '0': {
        x: 21, y: 14,
        ancoras: { 1: [32, 30], 2: [30, 14] },
        linhas: [
          'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 14
          'Z0Z0Z0Z0Z6Z6Z6Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 15
          'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 16
          'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
          'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
        ]
      },
      '1': {
        x: 21, y: 14,
        linhas: [
          'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z3Z3Z0Z0Z0Z0',   // linha 14
          'Z0Z0Z0Z6Z6Z6Z5Z5Z5Z5Z4Z4Z4Z3Z3Z0Z0',   // linha 15
          'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3Z0',   // linha 16
          'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
        ]
      },
      '2': {
        x: 21, y: 14,
        linhas: [
          'Z0Z0Z0Z0Z6Z6Z6Z6Z6Z4Z4Z4Z3Z3Z3Z0Z0',   // linha 14
          'Z0Z0Z0Z6Z6Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3Z0',   // linha 15
          'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3',   // linha 16
          'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 17
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
          'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
        ]
      }
    }
  },

  faixaOlhos: {
    // As 4 linhas (21 a 24) onde ficarão os olhos. Desenho único por enquanto (por isso min e max = 0).
    z: 12, min: 0, max: 0,
    pontos: { 1: 'peito', 2: 'olhoDir', 3: 'olhoEsq', 4: 'nariz', 5: 'sobrancelhaDir', 6: 'sobrancelhaEsq' },   // 1 = onde ela se encaixa no peito; 2 a 6 = onde os olhos, o nariz e as sobrancelhas se encaixam nela
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    niveis: {
      '0': {
        x: 25, y: 21,
        ancoras: { 1: [32, 30], 2: [27, 22], 3: [34, 22], 4: [31, 25], 5: [27, 20], 6: [34, 20] },
        linhas: [
          'Z5Z4Z4Z4Z4Z4Z5Z5Z4Z3Z3Z3Z3',   // linha 21
          'Z5Z4Z4Z4Z4Z4Z5Z5Z4Z3Z3Z3Z3',   // linha 22
          'Z5Z4Z4Z4Z4Z4Z5Z5Z4Z3Z3Z3Z3',   // linha 23
          'Z5Z5Z4Z4Z4Z4Z5Z5Z4Z3Z3Z4Z3'    // linha 24
        ]
      }
    }
  },

  orelhas: {
    // A orelha, do lado esquerdo da faixa dos olhos (linhas 21 a 24). Os níveis -1 e 0 ainda são iguais.
    z: 12,
    pontos: { 1: 'peito' },   // onde a cabeça se encaixa no peito (a âncora 'cabeca' do peito)
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: orelha menor
        '-2': {
          x: 22, y: 20,
          linhas: [
            'Z0Z0Z0',   // linha 20
            'Z0Z5Z5',   // linha 21
            'Z4Z6Z5',   // linha 22
            'Z6Z5Z5',   // linha 23
            'Z4Z5Z5'    // linha 24
          ]
        },
        '-1': {
          x: 21, y: 20,
          linhas: [
            'Z0Z0Z0Z0',   // linha 20
            'Z0Z6Z5Z5',   // linha 21
            'Z6Z5Z6Z5',   // linha 22
            'Z6Z5Z5Z5',   // linha 23
            'Z0Z5Z5Z5'    // linha 24
          ]
        },
        '0': {
          x: 21, y: 20,
          ancoras: { 1: [32, 30] },
          linhas: [
            'Z0Z6Z0Z0',   // linha 20
            'Z6Z5Z6Z5',   // linha 21
            'Z6Z5Z5Z5',   // linha 22
            'Z6Z5Z5Z5',   // linha 23
            'Z0Z5Z5Z5'    // linha 24
          ]
        },
        '1': {
          x: 20, y: 20,
          linhas: [
            'Z0Z6Z6Z0Z0',   // linha 20
            'Z6Z5Z5Z6Z5',   // linha 21
            'Z6Z5Z5Z5Z5',   // linha 22
            'Z6Z5Z5Z5Z5',   // linha 23
            'Z0Z5Z5Z5Z5'    // linha 24
          ]
        },
        '2': {
          x: 19, y: 20,
          linhas: [
            'Z0Z6Z6Z6Z0Z0',   // linha 20
            'Z6Z6Z5Z5Z6Z5',   // linha 21
            'Z6Z5Z5Z5Z5Z5',   // linha 22
            'Z6Z5Z5Z5Z5Z5',   // linha 23
            'Z0Z0Z5Z5Z5Z5'    // linha 24
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 21, y: 20,
        linhas: [
          'Z0Z5Z5Z0',   // linha 20
          'Z0Z4Z6Z5',   // linha 21
          'Z4Z6Z5Z5',   // linha 22
          'Z6Z5Z5Z5',   // linha 23
          'Z5Z5Z5Z5'    // linha 24
        ]
      },
      '-1': {
        x: 21, y: 20,
        linhas: [
          'Z0Z6Z0Z0',   // linha 20
          'Z6Z5Z6Z5',   // linha 21
          'Z6Z5Z5Z5',   // linha 22
          'Z6Z5Z5Z5',   // linha 23
          'Z5Z5Z5Z5'    // linha 24
        ]
      },
      '0': {
        x: 20, y: 20,
        ancoras: { 1: [32, 30] },
        linhas: [
          'Z0Z6Z6Z0Z0',   // linha 20
          'Z6Z5Z5Z6Z5',   // linha 21
          'Z6Z5Z5Z5Z5',   // linha 22
          'Z6Z5Z5Z5Z5',   // linha 23
          'Z5Z5Z5Z5Z5'    // linha 24
        ]
      },
      '1': {
        x: 19, y: 20,
        linhas: [
          'Z0Z6Z6Z6Z0Z0',   // linha 20
          'Z6Z6Z5Z5Z6Z5',   // linha 21
          'Z6Z5Z5Z5Z5Z5',   // linha 22
          'Z6Z5Z5Z5Z5Z5',   // linha 23
          'Z0Z5Z5Z5Z5Z5'    // linha 24
        ]
      },
      '2': {
        x: 19, y: 19,
        linhas: [
          'Z0Z6Z6Z6Z0Z0',   // linha 19
          'Z6Z6Z5Z5Z6Z0',   // linha 20
          'Z6Z5Z5Z5Z6Z5',   // linha 21
          'Z6Z5Z5Z5Z5Z5',   // linha 22
          'Z6Z5Z5Z5Z5Z5',   // linha 23
          'Z0Z5Z5Z5Z5Z5'    // linha 24
        ]
      }
    }
  },

  bochecha: {
    // A cabeça abaixo dos olhos (linhas 25 a 30). Magro (-2) a cheio (+2); o queixo fica sempre na linha 30.
    z: 12,
    pontos: { 1: 'boca', 2: 'peito' },   // 'boca': para onde o risquinho do balão de fala aponta. 'peito': onde a cabeça se encaixa no peito
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: rosto mais fino embaixo e queixo delicado
        '-2': {
          x: 20, y: 25,
          linhas: [
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
            'Z0Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 26
            'Z0Z0Z0Z0Z0Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 27
            'Z0Z0Z0Z0Z0Z0Z3Z3Z4Z5Z5Z5Z5Z4Z3Z0Z0Z0',   // linha 28
            'Z0Z0Z0Z0Z0Z0Z0Z3Z3Z4Z5Z5Z4Z3Z0Z0Z0Z0',   // linha 29
            'Z0Z0Z0Z0Z0Z0Z0Z0Z3Z3Z4Z4Z3Z0Z0Z0Z0Z0'    // linha 30
          ]
        },
        '-1': {
          x: 20, y: 25,
          linhas: [
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
            'Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
            'Z0Z0Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 27
            'Z0Z0Z0Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 28
            'Z0Z0Z0Z0Z0Z0Z0Z3Z4Z5Z5Z5Z4Z4Z3Z0Z0Z0',   // linha 29
            'Z0Z0Z0Z0Z0Z0Z0Z0Z3Z3Z4Z4Z4Z3Z0Z0Z0Z0'    // linha 30
          ]
        },
        '0': {
          x: 20, y: 25,
          ancoras: { 1: [32, 28], 2: [32, 30] },
          linhas: [
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
            'Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 27
            'Z0Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 28
            'Z0Z0Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 29
            'Z0Z0Z0Z0Z0Z0Z0Z3Z4Z4Z4Z4Z4Z3Z3Z0Z0Z0'    // linha 30
          ]
        },
        '1': {
          x: 20, y: 25,
          linhas: [
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 27
            'Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 28
            'Z0Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 29
            'Z0Z0Z0Z0Z0Z0Z3Z4Z4Z4Z4Z4Z4Z4Z3Z3Z0Z0'    // linha 30
          ]
        },
        '2': {
          x: 20, y: 25,
          linhas: [
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 25
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 27
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 28
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z0',   // linha 29
            'Z0Z0Z0Z0Z3Z3Z4Z4Z4Z4Z4Z4Z4Z4Z3Z3Z3Z0Z0'    // linha 30
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 21, y: 25,
        linhas: [
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
          'Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 26
          'Z0Z0Z0Z3Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3Z0Z0',   // linha 27
          'Z0Z0Z0Z0Z3Z3Z4Z5Z5Z5Z5Z5Z4Z3Z0Z0Z0',   // linha 28
          'Z0Z0Z0Z0Z0Z3Z3Z3Z4Z5Z5Z4Z3Z0Z0Z0Z0',   // linha 29
          'Z0Z0Z0Z0Z0Z0Z3Z3Z3Z4Z4Z3Z0Z0Z0Z0Z0'    // linha 30
        ]
      },
      '-1': {
        x: 21, y: 25,
        linhas: [
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
          'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
          'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 27
          'Z0Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 28
          'Z0Z0Z0Z0Z0Z3Z4Z5Z5Z5Z5Z4Z4Z3Z0Z0Z0',   // linha 29
          'Z0Z0Z0Z0Z0Z0Z3Z3Z4Z4Z4Z3Z3Z0Z0Z0Z0'    // linha 30
        ]
      },
      '0': {
        x: 21, y: 25,
        ancoras: { 1: [32, 28], 2: [32, 30] },   // boca
        linhas: [
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
          'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
          'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 27
          'Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 28
          'Z0Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 29
          'Z0Z0Z0Z0Z0Z3Z3Z4Z4Z4Z4Z4Z3Z3Z0Z0Z0'    // linha 30
        ]
      },
      '1': {
        x: 20, y: 25,
        linhas: [
          'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 25
          'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 26
          'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 27
          'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 28
          'Z0Z0Z0Z4Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z0',   // linha 29
          'Z0Z0Z0Z0Z4Z3Z3Z4Z4Z4Z4Z4Z4Z4Z3Z3Z0Z0'    // linha 30
        ]
      },
      '2': {
        x: 20, y: 25,
        linhas: [
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 25
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 26
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 27
          'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 28
          'Z0Z0Z4Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3Z0',   // linha 29
          'Z0Z0Z0Z0Z4Z3Z3Z4Z4Z4Z4Z4Z4Z4Z3Z3Z3Z0Z0'    // linha 30
        ]
      }
    }
  },

  // ---------------------------------------------------------------- TRONCO
  // ---------- O ROSTO (grupo Rosto) ----------
  // As partes do rosto ficam por cima da cabeça (z 13) e se encaixam por ÂNCORAS: olhos, sobrancelhas e nariz na faixaOlhos; a boca na bochecha (âncora 'boca'). Os formatos são níveis, como nas outras partes; o nível 0 é o padrão.
  // Pixel com Z (ex.: Z4) = tom da pele. Pixel com A (ex.: A4) = tom da cor que o usuário escolhe para a área A (íris, pelos, lábios).
  // O nariz só usa Z: é só pele. No olho, o branco (Z7) e a pupila (Z1) também ficam com Z.
  olhoDir: {
    // Olho esquerdo (o lado esquerdo da tela). -2 = fechado, 0 = normal, +2 = arregalado.
    z: 13,
    cores: { A: { rotulo: 'Íris', padrao: '#5b86c7', opcoes: ['#5b86c7', '#3f6f3a', '#7a4a21', '#8a8f96', '#c08a2b', '#7a4fb0', '#2b2b2b'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels com Z seguem a pele
    etiquetas: ['olho', 'olhos', 'rosto', 'íris'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'olhoDir' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'olhoDir', meu: 'faixaOlhos' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: com cílios, em cima e no canto de fora
        '-3': {
          x: 26, y: 23,
          linhas: [
            'Z0Z1Z1Z1Z1',   // linha 23
            'Z1Z0Z0Z0Z0'    // linha 24
          ]
        },
        '-2': {
          x: 26, y: 22,
          linhas: [
            'Z0Z1Z1Z1Z1',   // linha 22
            'Z1Z7A5A6Z7'    // linha 23
          ]
        },
        '-1': {
          x: 26, y: 22,
          linhas: [
            'Z0Z1Z1Z1Z1',   // linha 22
            'Z1Z7A5A6Z7',   // linha 23
            'Z0Z7A5A4Z7'    // linha 24
          ]
        },
        '0': {
          x: 26, y: 21,
          ancoras: { 1: [27, 22] },
          linhas: [
            'Z0Z1Z1Z1Z0',   // linha 21
            'Z1Z7A5A4Z7',   // linha 22
            'Z0Z7A5A6Z7',   // linha 23
            'Z0Z7A5A4Z7'    // linha 24
          ]
        },
        '1': {
          x: 26, y: 21,
          linhas: [
            'Z0Z1Z1Z1Z1',   // linha 21
            'Z1Z7A5A4Z7',   // linha 22
            'Z0Z7A5A6Z7',   // linha 23
            'Z0Z7A5A4Z7'    // linha 24
          ]
        },
        '2': {
          x: 26, y: 20,
          linhas: [
            'Z0Z0Z1Z1Z0',   // linha 20
            'Z1Z1Z7Z7Z1',   // linha 21
            'Z0Z7A5A4Z7',   // linha 22
            'Z0Z7A5A6Z7',   // linha 23
            'Z0Z7A5A4Z7'    // linha 24
          ]
        }
      }
    } },
    niveis: {
      '-3': { // fechado
        x: 27, y: 23,
        linhas: [
          'Z2Z2Z2Z2'
        ]
      },
      '-2': { // sonolento
        x: 27, y: 22,
        linhas: [
          'Z2Z2Z2Z2',
          'Z7A5A6Z7'
        ]
      },
      '-1': { // normal
        x: 27, y: 22,
        linhas: [
          'Z2Z2Z2Z2',
          'Z7A5A6Z7',
          'Z7A5A4Z7'
        ]
      },
      '0': { // aberto
        x: 27, y: 22,
        ancoras: { 1: [27, 22] },
        linhas: [
          'Z7A5A4Z7',
          'Z7A5A6Z7',
          'Z7A5A4Z7'
        ]
      },
      '1': { // grande
        x: 27, y: 21,
        linhas: [
          'Z2Z2Z2Z2',
          'Z7A5A4Z7',
          'Z7A5A6Z7',
          'Z7A5A4Z7'
        ]
      },
      '2': { // arregalado
        x: 27, y: 21,
        linhas: [
          'Z2Z7Z7Z2',
          'Z7A5A4Z7',
          'Z7A5A6Z7',
          'Z7A5A4Z7'
        ]
      }
    }
  },
  olhoEsq: {
    // Olho esquerdo do personagem (à direita da tela). Mesmos formatos do outro, sem o branco do lado do nariz.
    z: 13,
    cores: { A: { rotulo: 'Íris', padrao: '#5b86c7', opcoes: ['#5b86c7', '#3f6f3a', '#7a4a21', '#8a8f96', '#c08a2b', '#7a4fb0', '#2b2b2b'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels com Z seguem a pele
    etiquetas: ['olho', 'olhos', 'rosto', 'íris'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'olhoEsq' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'olhoEsq', meu: 'faixaOlhos' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: com cílios, em cima e no canto de fora
        '-3': {
          x: 34, y: 23,
          linhas: [
            'Z1Z1Z1Z0',   // linha 23
            'Z0Z0Z0Z1'    // linha 24
          ]
        },
        '-2': {
          x: 33, y: 22,
          linhas: [
            'Z0Z1Z1Z1Z0',   // linha 22
            'Z0A5A6Z7Z1'    // linha 23
          ]
        },
        '-1': {
          x: 33, y: 22,
          linhas: [
            'Z0Z1Z1Z1Z0',   // linha 22
            'Z0A5A6Z7Z1',   // linha 23
            'Z0A5A4Z7Z0'    // linha 24
          ]
        },
        '0': {
          x: 33, y: 21,
          ancoras: { 1: [34, 22] },
          linhas: [
            'Z0Z1Z1Z1Z0',   // linha 21
            'Z0A5A4Z7Z1',   // linha 22
            'Z0A5A6Z7Z0',   // linha 23
            'Z0A5A4Z7Z0'    // linha 24
          ]
        },
        '1': {
          x: 33, y: 21,
          linhas: [
            'Z1Z1Z1Z1Z0',   // linha 21
            'Z0A5A4Z7Z1',   // linha 22
            'Z0A5A6Z7Z0',   // linha 23
            'Z0A5A4Z7Z0'    // linha 24
          ]
        },
        '2': {
          x: 33, y: 20,
          linhas: [
            'Z0Z0Z1Z1Z0',   // linha 20
            'Z0Z1Z7Z7Z1',   // linha 21
            'Z0A5A4Z7Z0',   // linha 22
            'Z0A5A6Z7Z0',   // linha 23
            'Z0A5A4Z7Z0'    // linha 24
          ]
        }
      }
    } },
    niveis: {
      '-3': { // fechado
        x: 33, y: 23,
        linhas: [
          'Z2Z2Z2Z2'
        ]
      },
      '-2': { // sonolento
        x: 33, y: 22,
        linhas: [
          'Z2Z2Z2Z2',
          'Z0A5A6Z7'
        ]
      },
      '-1': { // normal
        x: 33, y: 22,
        linhas: [
          'Z2Z2Z2Z2',
          'Z0A5A6Z7',
          'Z0A5A4Z7'
        ]
      },
      '0': { // aberto
        x: 33, y: 22,
        ancoras: { 1: [34, 22] },
        linhas: [
          'Z0A5A4Z7',
          'Z0A5A6Z7',
          'Z0A5A4Z7'
        ]
      },
      '1': { // grande
        x: 33, y: 21,
        linhas: [
          'Z2Z2Z2Z2',
          'Z0A5A4Z7',
          'Z0A5A6Z7',
          'Z0A5A4Z7'
        ]
      },
      '2': { // arregalado
        x: 33, y: 21,
        linhas: [
          'Z2Z7Z7Z2',
          'Z0A5A4Z7',
          'Z0A5A6Z7',
          'Z0A5A4Z7'
        ]
      }
    }
  },
  sobrancelhaDir: {
    // Sobrancelha esquerda. -2 = brava, 0 = reta, +1 = levantada, +2 = preocupada.
    z: 13,
    cores: { A: { rotulo: 'Pelos', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#111111', '#7a4a21', '#c9a14a', '#a8421f', '#9aa0a6'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels com Z seguem a pele
    etiquetas: ['sobrancelha', 'sobrancelhas', 'rosto', 'expressão'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'sobrancelhaDir' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'sobrancelhaDir', meu: 'faixaOlhos' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: mais fina, mais clara e mais alta, para não encostar nos cílios
        '-2': {
          x: 28, y: 18,
          linhas: [
            'A6Z0Z0',   // linha 18
            'Z0A6A6'    // linha 19
          ]
        },
        '-1': {
          x: 28, y: 20,
          linhas: [
            'A6A6A6'    // linha 20
          ]
        },
        '0': {
          x: 28, y: 19,
          ancoras: { 1: [27, 20] },
          linhas: [
            'A6A6A6'    // linha 19
          ]
        },
        '1': {
          x: 28, y: 18,
          linhas: [
            'A6A6A6'    // linha 18
          ]
        },
        '2': {
          x: 28, y: 18,
          linhas: [
            'Z0A6A6',   // linha 18
            'A6Z0Z0'    // linha 19
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 27, y: 19,
        linhas: [
          'A3A3Z0Z0',
          'Z0A3A3A3'
        ]
      },
      '-1': {
        x: 27, y: 21,
        linhas: [
          'A3A3A3A3'
        ]
      },
      '0': {
        x: 27, y: 20,
        ancoras: { 1: [27, 20] },
        linhas: [
          'A3A3A3A3'
        ]
      },
      '1': {
        x: 27, y: 19,
        linhas: [
          'A3A3A3A3'
        ]
      },
      '2': {
        x: 27, y: 19,
        linhas: [
          'Z0Z0A3A3',
          'A3A3Z0Z0'
        ]
      }
    }
  },
  sobrancelhaEsq: {
    // Sobrancelha direita (os ângulos são o espelho da esquerda).
    z: 13,
    cores: { A: { rotulo: 'Pelos', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#111111', '#7a4a21', '#c9a14a', '#a8421f', '#9aa0a6'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels com Z seguem a pele
    etiquetas: ['sobrancelha', 'sobrancelhas', 'rosto', 'expressão'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'sobrancelhaEsq' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'sobrancelhaEsq', meu: 'faixaOlhos' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: mais fina, mais clara e mais alta, para não encostar nos cílios
        '-2': {
          x: 33, y: 18,
          linhas: [
            'Z0Z0A6',   // linha 18
            'A6A6Z0'    // linha 19
          ]
        },
        '-1': {
          x: 33, y: 20,
          linhas: [
            'A6A6A6'    // linha 20
          ]
        },
        '0': {
          x: 33, y: 19,
          ancoras: { 1: [34, 20] },
          linhas: [
            'A6A6A6'    // linha 19
          ]
        },
        '1': {
          x: 33, y: 18,
          linhas: [
            'A6A6A6'    // linha 18
          ]
        },
        '2': {
          x: 33, y: 18,
          linhas: [
            'A6A6Z0',   // linha 18
            'Z0Z0A6'    // linha 19
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 33, y: 19,
        linhas: [
          'Z0Z0A3A3',
          'A3A3A3Z0'
        ]
      },
      '-1': {
        x: 33, y: 21,
        linhas: [
          'A3A3A3A3'
        ]
      },
      '0': {
        x: 33, y: 20,
        ancoras: { 1: [34, 20] },
        linhas: [
          'A3A3A3A3'
        ]
      },
      '1': {
        x: 33, y: 19,
        linhas: [
          'A3A3A3A3'
        ]
      },
      '2': {
        x: 33, y: 19,
        linhas: [
          'A3A3Z0Z0',
          'Z0Z0A3A3'
        ]
      }
    }
  },
  nariz: {
    // Nariz (usa as cores da pele). -2 = só um ponto, +2 = grande.
    z: 13,
    etiquetas: ['nariz', 'rosto'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'nariz' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'nariz', meu: 'faixaOlhos' },
    niveis: {
      '-2': { // mínimo
        x: 33, y: 26,
        linhas: [
          'Z3'
        ]
      },
      '-1': {
        x: 32, y: 26,
        linhas: [
          'Z3Z3'
        ]
      },
      '0': {
        x: 32, y: 25,
        ancoras: { 1: [31, 25] },
        linhas: [
          'Z4Z5',
          'Z3Z3'
        ]
      },
      '1': {
        x: 31, y: 25,
        linhas: [
          'Z4Z6Z0',
          'Z0Z3Z3'
        ]
      },
      '2': {
        x: 31, y: 24,
        linhas: [
          'Z0Z6Z0',
          'Z5Z5Z5',
          'Z3Z3Z3'
        ]
      }
    }
  },
  boca: {
    // Boca. -2 = triste, -1 = sorriso, 0 = reta (padrão), +1 = sorriso aberto, +2 = surpresa.
    z: 13,
    cores: { 
      A: { rotulo: 'Lábios', padrao: '#b5535c', opcoes: ['#b5535c', '#d9778a', '#8a2f3a', '#c97b4a', '#6b3a4a', '#7a5a8a'] },
      B: { rotulo: 'Língua', padrao: '#e36b78', opcoes: ['#e36b78', '#f28b96', '#c24656', '#d67872', '#a83848', '#b8637a'] },
  },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels com Z seguem a pele
    etiquetas: ['boca', 'lábios', 'sorriso', 'rosto', 'expressão'],
    pontos: { 1: 'bochecha' },   // onde esta parte se encaixa: a âncora 'boca' de bochecha (veja o 'pontos' dela)
    prende: { em: 'bochecha', ponto: 'boca', meu: 'bochecha' },
    niveis: {
      '-2': { // triste
        x: 30, y: 28,
        linhas: [
          'Z0A4A4Z0',
          'A4Z0Z0A4'
        ]
      },
      '-1': { // sorriso
        x: 30, y: 28,
        linhas: [
          'A4Z0Z0A4',
          'Z0A4A4Z0'
        ]
      },
      '0': { // reta (a boca padrão)
        x: 30, y: 28,
        ancoras: { 1: [32, 28] },
        linhas: [
          'A4A4A4A4'
        ]
      },
      '1': { // sorriso aberto
        x: 29, y: 27,
        linhas: [
          'Z1Z0Z0Z0Z0Z1',
          'Z1Z7Z7Z7Z7Z1',
          'Z0Z1B3B3Z1Z0'
        ]
      },
      '2': { // surpresa
        x: 30, y: 27,
        linhas: [
          'Z0A3A3Z0',
          'A4B3B3A4',
          'A4B3B3A4',
          'Z0A3A3Z0'
        ]
      }
    }
  },

  peito: {
    z: 10,
    pontos: { 1: 'ombroEsq', 2: 'ombroDir', 3: 'cabeca', 4: 'abdomen' },   // 'cabeca': onde a cabeça se encaixa. 'abdomen': onde o peito se encaixa no abdômen
    prende: { em: 'abdomen', ponto: 'peito', meu: 'abdomen' },   // a base do peito fica colada no topo do abdômen
    elasticas: { mais: [34], menos: [36, 35] },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: busto; a largura do tronco acompanha o nível
        '-2': {
          x: 25, y: 30,
          ancoras: { 1: [35, 33], 2: [25, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            'Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0',   // linha 30
            'Z5Z4Z3Z3Z3Z3Z3Z3Z4Z3Z3',   // linha 31
            'Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 32
            'Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 33
            'Z5Z5Z6Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 34
            'Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z3',   // linha 35
            'Z0Z4Z5Z5Z5Z4Z4Z4Z4Z3Z3',   // linha 36
            'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z3Z0',   // linha 37
            'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z0Z0'    // linha 38
          ]
        },
        '-1': {
          x: 25, y: 30,
          ancoras: { 1: [35, 33], 2: [25, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            'Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0',   // linha 30
            'Z5Z4Z3Z3Z3Z3Z3Z3Z4Z3Z3Z0',   // linha 31
            'Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 32
            'Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z0',   // linha 33
            'Z5Z6Z6Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 34
            'Z5Z6Z6Z5Z5Z5Z3Z5Z4Z4Z4Z3',   // linha 35
            'Z4Z5Z5Z5Z5Z4Z3Z4Z4Z4Z3Z3',   // linha 36
            'Z0Z4Z4Z4Z4Z4Z3Z3Z3Z3Z2Z0',   // linha 37
            'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z0Z0Z0'    // linha 38
          ]
        },
        '0': {
          x: 24, y: 30,
          ancoras: { 1: [36, 33], 2: [24, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            'Z0Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0',   // linha 30
            'Z6Z5Z4Z3Z3Z3Z3Z3Z3Z4Z3Z3Z0',   // linha 31
            'Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 32
            'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 33
            'Z4Z5Z6Z6Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 34
            'Z4Z6Z6Z5Z5Z5Z5Z3Z5Z4Z4Z4Z3',   // linha 35
            'Z0Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z3',   // linha 36
            'Z0Z4Z4Z5Z5Z5Z4Z4Z3Z4Z4Z3Z2',   // linha 37
            'Z0Z0Z3Z4Z4Z4Z4Z3Z3Z3Z2Z0Z0'    // linha 38
          ]
        },
        '1': {
          x: 24, y: 30,
          ancoras: { 1: [36, 33], 2: [24, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            'Z0Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0Z0',   // linha 30
            'Z6Z5Z4Z3Z3Z3Z3Z3Z3Z4Z3Z3Z0Z0Z0',   // linha 31
            'Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3Z0Z0',   // linha 32
            'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 33
            'Z5Z5Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 34
            'Z5Z6Z6Z6Z5Z5Z5Z5Z5Z3Z5Z5Z4Z4Z3',   // linha 35
            'Z4Z5Z6Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z3',   // linha 36
            'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z4Z3',   // linha 37
            'Z0Z3Z4Z4Z5Z5Z5Z5Z4Z3Z4Z4Z3Z2Z0',   // linha 38
            'Z0Z0Z0Z3Z4Z4Z4Z3Z0Z3Z3Z2Z0Z0Z0'    // linha 39
          ]
        },
        '2': {
          x: 23, y: 30,
          ancoras: { 1: [37, 33], 2: [23, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            'Z0Z0Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0Z0',   // linha 30
            'Z0Z6Z5Z4Z3Z3Z3Z3Z3Z3Z4Z3Z3Z3Z0Z0',   // linha 31
            'Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 32
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 33
            'Z4Z5Z6Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3',   // linha 34
            'Z4Z6Z6Z6Z5Z5Z5Z5Z5Z3Z5Z5Z4Z4Z4Z3',   // linha 35
            'Z4Z6Z6Z5Z5Z5Z5Z5Z5Z3Z5Z4Z4Z4Z4Z3',   // linha 36
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z4Z3',   // linha 37
            'Z0Z4Z5Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z4Z4Z3',   // linha 38
            'Z0Z0Z4Z4Z5Z5Z5Z4Z4Z3Z0Z4Z4Z4Z2Z0',   // linha 39
            'Z0Z0Z0Z3Z4Z4Z4Z3Z0Z0Z0Z3Z3Z2Z0Z0'    // linha 40
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 24, y: 30,
        ancoras: { 1: [35, 33], 2: [24, 33] },
        linhas: [
          'Z0Z0Z4Z3Z3Z3Z3Z3Z3Z3Z0Z0',   // linha 30
          'Z0Z6Z5Z3Z3Z3Z3Z3Z3Z3Z3Z0',   // linha 31
          'Z0Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 32
          'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 33
          'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 34
          'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 35
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 36
          'Z0Z3Z4Z5Z5Z5Z5Z3Z4Z4Z3Z2',   // linha 37
          'Z0Z0Z4Z4Z5Z5Z4Z3Z3Z4Z3Z2'    // linha 38
        ]
      },
      '-1': {
        x: 24, y: 30,
        ancoras: { 1: [36, 33], 2: [24, 33] },
        linhas: [
          'Z0Z4Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0',   // linha 30
          'Z6Z5Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0',   // linha 31
          'Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z3Z3',   // linha 32
          'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 33
          'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 34
          'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 35
          'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 36
          'Z3Z4Z5Z5Z5Z5Z5Z3Z4Z4Z4Z3Z2',   // linha 37
          'Z0Z4Z4Z4Z5Z5Z4Z3Z3Z4Z3Z2Z0'    // linha 38
        ]
      },
      '0': {
        x: 23, y: 30,
        ancoras: { 1: [36, 33], 2: [23, 33], 3: [32, 30], 4: [32, 38] },
        linhas: [
          'Z0Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0',   // linha 30
          'Z6Z5Z4Z4Z3Z3Z3Z3Z3Z3Z3Z4Z3Z3Z0',   // linha 31
          'Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3Z3',   // linha 32
          'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 33
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 34
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 35
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 36
          'Z3Z4Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z3Z2',   // linha 37
          'Z0Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3Z2Z0'    // linha 38
        ]
      },
      '1': {
        x: 22, y: 30,
        ancoras: { 1: [37, 33], 2: [22, 33] },
        linhas: [
          'Z0Z4Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0',   // linha 30
          'Z6Z5Z4Z4Z4Z3Z3Z3Z3Z3Z3Z3Z4Z3Z3Z0Z0',   // linha 31
          'Z6Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 32
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 33
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 34
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 35
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 36
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z4Z3Z2',   // linha 37
          'Z0Z4Z4Z4Z5Z5Z5Z4Z4Z3Z3Z3Z4Z4Z3Z2Z0'    // linha 38
        ]
      },
      '2': {
        x: 21, y: 29,
        ancoras: { 1: [37, 33], 2: [21, 33] },
        linhas: [
          'Z0Z0Z0Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0Z0',   // linha 29
          'Z0Z4Z4Z4Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0',   // linha 30
          'Z4Z6Z5Z4Z4Z4Z3Z3Z3Z3Z3Z3Z3Z4Z4Z3Z3Z0',   // linha 31
          'Z6Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 32
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 33
          'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 34
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 35
          'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z4Z4Z3',   // linha 36
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z4Z4Z2',   // linha 37
          'Z0Z3Z4Z4Z5Z5Z5Z5Z4Z4Z3Z3Z3Z4Z4Z3Z2Z0'    // linha 38
        ]
      }
    }
  },

  ombroDir: {
    // O ombro do lado direito DO PERSONAGEM (que aparece à esquerda da tela).
    z: 9,
    pontos: { 1: 'braco', 2: 'peitoDir' },
    prende: { em: 'peito', ponto: 'ombroDir', meu: 'peitoDir' },
    elasticas: { mais: [34] },   // só 'mais': o ombro estica junto com o peito, mas não encolhe
    comprimentoDe: 'peito',      // o comprimento do ombro é sempre o mesmo do peito
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: ombro mais estreito e redondo
        '-2': {
          x: 23, y: 32,
          ancoras: { 1: [23, 35], 2: [25, 33] },
          linhas: [
            'Z6Z5',   // linha 32
            'Z5Z5',   // linha 33
            'Z5Z5',   // linha 34
            'Z5Z4'    // linha 35
          ]
        },
        '-1': {
          x: 23, y: 31,
          ancoras: { 1: [23, 35], 2: [25, 33] },
          linhas: [
            'Z0Z6',   // linha 31
            'Z6Z5',   // linha 32
            'Z5Z5',   // linha 33
            'Z5Z5',   // linha 34
            'Z5Z4'    // linha 35
          ]
        },
        '0': {
          x: 21, y: 31,
          ancoras: { 1: [21, 35], 2: [24, 33] },
          linhas: [
            'Z0Z0Z6',   // linha 31
            'Z0Z6Z5',   // linha 32
            'Z6Z5Z5',   // linha 33
            'Z5Z5Z5',   // linha 34
            'Z5Z5Z4'    // linha 35
          ]
        },
        '1': {
          x: 20, y: 31,
          ancoras: { 1: [20, 35], 2: [24, 33] },
          linhas: [
            'Z0Z0Z6Z6',   // linha 31
            'Z0Z6Z5Z5',   // linha 32
            'Z6Z5Z5Z5',   // linha 33
            'Z5Z5Z5Z5',   // linha 34
            'Z5Z5Z5Z4'    // linha 35
          ]
        },
        '2': {
          x: 19, y: 31,
          ancoras: { 1: [19, 35], 2: [24, 33] },
          linhas: [
            'Z0Z0Z0Z6Z6',   // linha 31
            'Z0Z6Z6Z5Z5',   // linha 32
            'Z6Z5Z5Z5Z5',   // linha 33
            'Z5Z5Z5Z5Z5',   // linha 34
            'Z5Z5Z5Z5Z4'    // linha 35
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 21, y: 32,
        linhas: [
          'Z0Z6Z6',   // linha 32
          'Z0Z6Z5',   // linha 33
          'Z6Z5Z5',   // linha 34
          'Z5Z5Z5',   // linha 35
          'Z5Z5Z3'    // linha 36
        ]
      },
      '-1': {
        x: 20, y: 31,
        linhas: [
          'Z0Z0Z0Z6',   // linha 31
          'Z0Z0Z6Z5',   // linha 32
          'Z0Z6Z5Z5',   // linha 33
          'Z6Z5Z5Z5',   // linha 34
          'Z4Z5Z5Z4'    // linha 35
        ]
      },
      '0': {
        x: 20, y: 31,
        ancoras: { 1: [21, 35], 2: [23, 33] },
        linhas: [
          'Z0Z0Z6Z6',   // linha 31
          'Z0Z6Z5Z5',   // linha 32
          'Z6Z5Z5Z5',   // linha 33
          'Z5Z5Z5Z5',   // linha 34
          'Z4Z5Z5Z4'    // linha 35
        ]
      },
      '1': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          'Z0Z0Z6Z6Z6',   // linha 31
          'Z0Z6Z5Z5Z5',   // linha 32
          'Z6Z5Z5Z5Z5',   // linha 33
          'Z5Z5Z5Z5Z5',   // linha 34
          'Z5Z5Z5Z5Z5'    // linha 35
        ]
      },
      '2': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          'Z0Z6Z6Z6Z6',   // linha 31
          'Z6Z5Z5Z4Z5',   // linha 32
          'Z5Z5Z4Z5Z5',   // linha 33
          'Z5Z5Z3Z5Z5',   // linha 34
          'Z5Z5Z5Z5Z5'    // linha 35
        ]
      }
    }
  },

  ombroEsq: {
    // O ombro do lado esquerdo DO PERSONAGEM (que aparece à direita da tela, mais na sombra).
    z: 9,
    pontos: { 1: 'braco', 2: 'peitoEsq' },
    prende: { em: 'peito', ponto: 'ombroEsq', meu: 'peitoEsq' },
    elasticas: { mais: [34] },
    comprimentoDe: 'peito',
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: ombro mais estreito e redondo
        '-2': {
          x: 35, y: 32,
          ancoras: { 1: [36, 35], 2: [35, 33] },
          linhas: [
            'Z4Z0',   // linha 32
            'Z4Z3',   // linha 33
            'Z4Z3',   // linha 34
            'Z4Z2'    // linha 35
          ]
        },
        '-1': {
          x: 35, y: 31,
          ancoras: { 1: [36, 35], 2: [35, 33] },
          linhas: [
            'Z4Z0',   // linha 31
            'Z4Z3',   // linha 32
            'Z4Z3',   // linha 33
            'Z4Z3',   // linha 34
            'Z4Z2'    // linha 35
          ]
        },
        '0': {
          x: 36, y: 31,
          ancoras: { 1: [37, 35], 2: [36, 33] },
          linhas: [
            'Z5Z0',   // linha 31
            'Z4Z3',   // linha 32
            'Z4Z3',   // linha 33
            'Z4Z3',   // linha 34
            'Z4Z2'    // linha 35
          ]
        },
        '1': {
          x: 36, y: 31,
          ancoras: { 1: [38, 35], 2: [36, 33] },
          linhas: [
            'Z5Z5Z0',   // linha 31
            'Z4Z4Z3',   // linha 32
            'Z4Z4Z3',   // linha 33
            'Z4Z4Z3',   // linha 34
            'Z4Z3Z2'    // linha 35
          ]
        },
        '2': {
          x: 36, y: 31,
          ancoras: { 1: [39, 35], 2: [36, 33] },
          linhas: [
            'Z5Z5Z4Z0',   // linha 31
            'Z4Z4Z4Z3',   // linha 32
            'Z4Z4Z4Z3',   // linha 33
            'Z4Z4Z4Z3',   // linha 34
            'Z4Z4Z3Z2'    // linha 35
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 35, y: 32,
        linhas: [
          'Z5Z0Z0',   // linha 32
          'Z4Z5Z0',   // linha 33
          'Z4Z3Z0',   // linha 34
          'Z4Z3Z0'    // linha 35
        ]
      },
      '-1': {
        x: 35, y: 31,
        linhas: [
          'Z5Z0Z0',   // linha 31
          'Z4Z5Z0',   // linha 32
          'Z4Z4Z5',   // linha 33
          'Z4Z4Z3',   // linha 34
          'Z4Z4Z2'    // linha 35
        ]
      },
      '0': {
        x: 35, y: 31,
        ancoras: { 1: [36, 35], 2: [35, 33] },
        linhas: [
          'Z5Z5Z0',   // linha 31
          'Z4Z4Z5',   // linha 32
          'Z4Z4Z3',   // linha 33
          'Z4Z4Z3',   // linha 34
          'Z4Z4Z2'    // linha 35
        ]
      },
      '1': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          'Z5Z5Z0Z0',   // linha 31
          'Z4Z4Z5Z0',   // linha 32
          'Z4Z4Z4Z5',   // linha 33
          'Z4Z4Z4Z3',   // linha 34
          'Z4Z4Z4Z3'    // linha 35
        ]
      },
      '2': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          'Z5Z5Z5Z0',   // linha 31
          'Z4Z3Z4Z5',   // linha 32
          'Z4Z4Z2Z3',   // linha 33
          'Z4Z4Z2Z3',   // linha 34
          'Z4Z4Z4Z3'    // linha 35
        ]
      }
    }
  },

  // ---------------------------------------------------------------- BRAÇOS E MÃOS
  bracoDir: {
    z: 8,
    pontos: { 1: 'ombro', 2: 'mao' },
    prende: { em: 'ombroDir', ponto: 'braco', meu: 'ombro' },   // o ponto 'braco' do ombro e o ponto 'ombro' do braço ficam juntos
    elasticas: { linhas: [39, 36] },                              // a mão NÃO estica: só desce junto (pelo ponto 'mao')
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: braço mais fino que o masculino
        '-2': {
          x: 23, y: 35,
          ancoras: { 1: [23, 35], 2: [23, 40] },
          linhas: [
            'Z5Z4',   // linha 35
            'Z5Z4',   // linha 36
            'Z5Z4',   // linha 37
            'Z5Z4',   // linha 38
            'Z5Z4',   // linha 39
            'Z5Z4'    // linha 40
          ]
        },
        '-1': {
          x: 23, y: 35,
          ancoras: { 1: [23, 35], 2: [23, 40] },
          linhas: [
            'Z5Z4',   // linha 35
            'Z5Z4',   // linha 36
            'Z5Z3',   // linha 37
            'Z5Z4',   // linha 38
            'Z5Z4',   // linha 39
            'Z5Z4'    // linha 40
          ]
        },
        '0': {
          x: 21, y: 35,
          ancoras: { 1: [21, 35], 2: [22, 40] },
          linhas: [
            'Z5Z5Z4',   // linha 35
            'Z5Z5Z4',   // linha 36
            'Z5Z5Z3',   // linha 37
            'Z5Z5Z4',   // linha 38
            'Z5Z5Z4',   // linha 39
            'Z5Z5Z4'    // linha 40
          ]
        },
        '1': {
          x: 20, y: 35,
          ancoras: { 1: [20, 35], 2: [21, 40] },
          linhas: [
            'Z5Z5Z5Z4',   // linha 35
            'Z5Z5Z5Z4',   // linha 36
            'Z5Z5Z5Z3',   // linha 37
            'Z5Z5Z5Z4',   // linha 38
            'Z0Z5Z5Z4',   // linha 39
            'Z0Z5Z5Z4'    // linha 40
          ]
        },
        '2': {
          x: 19, y: 35,
          ancoras: { 1: [19, 35], 2: [20, 40] },
          linhas: [
            'Z5Z5Z5Z5Z4',   // linha 35
            'Z5Z5Z5Z5Z4',   // linha 36
            'Z5Z5Z5Z5Z3',   // linha 37
            'Z5Z5Z5Z5Z4',   // linha 38
            'Z0Z5Z5Z5Z4',   // linha 39
            'Z0Z5Z5Z4Z0'    // linha 40
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 20, y: 35,
        ancoras: { 1: [20, 35], 2: [20, 41] },
        linhas: [
          'Z5Z5Z4',   // linha 35
          'Z5Z5Z4',   // linha 36
          'Z4Z5Z3',   // linha 37
          'Z5Z3Z0',   // linha 38
          'Z5Z4Z0',   // linha 39
          'Z5Z4Z0',   // linha 40
          'Z5Z4Z0'    // linha 41
        ]
      },
      '-1': {
        x: 20, y: 35,
        linhas: [
          'Z5Z5Z5Z4',   // linha 35
          'Z5Z5Z5Z4',   // linha 36
          'Z4Z5Z5Z3',   // linha 37
          'Z0Z5Z3Z0',   // linha 38
          'Z0Z5Z4Z0',   // linha 39
          'Z0Z5Z4Z0',   // linha 40
          'Z0Z5Z4Z0'    // linha 41
        ]
      },
      '0': {
        x: 20, y: 35,
        ancoras: { 1: [21, 35], 2: [21, 41] },
        linhas: [
          'Z5Z5Z5Z4',   // linha 35
          'Z5Z5Z5Z4',   // linha 36
          'Z4Z5Z5Z3',   // linha 37
          'Z5Z5Z3Z0',   // linha 38
          'Z5Z5Z4Z0',   // linha 39
          'Z5Z5Z4Z0',   // linha 40
          'Z5Z5Z4Z0'    // linha 41
        ]
      },
      '1': {
        x: 20, y: 35,
        linhas: [
          'Z4Z5Z5Z5Z0',   // linha 35
          'Z4Z5Z5Z5Z0',   // linha 36
          'Z4Z5Z5Z3Z2',   // linha 37
          'Z5Z4Z3Z2Z0',   // linha 38
          'Z5Z5Z4Z2Z0',   // linha 39
          'Z5Z5Z4Z0Z0',   // linha 40
          'Z5Z5Z4Z0Z0'    // linha 41
        ]
      },
      '2': {
        x: 19, y: 33,
        linhas: [
          'Z0Z0Z6Z0Z0Z0',   // linha 33
          'Z0Z6Z5Z0Z0Z0',   // linha 34
          'Z4Z5Z5Z5Z5Z0',   // linha 35
          'Z4Z5Z5Z5Z5Z0',   // linha 36
          'Z3Z5Z5Z4Z3Z2',   // linha 37
          'Z0Z4Z5Z3Z2Z0',   // linha 38
          'Z3Z5Z5Z4Z3Z0',   // linha 39
          'Z4Z5Z5Z5Z4Z0',   // linha 40
          'Z0Z5Z5Z5Z4Z0'    // linha 41
        ]
      }
    }
  },

  bracoEsq: {
    z: 6,
    pontos: { 1: 'ombro', 2: 'mao' },
    prende: { em: 'ombroEsq', ponto: 'braco', meu: 'ombro' },
    elasticas: { linhas: [39, 36] },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: braço mais fino que o masculino
        '-2': {
          x: 35, y: 35,
          ancoras: { 1: [36, 35], 2: [36, 40] },
          linhas: [
            'Z4Z3',   // linha 35
            'Z3Z2',   // linha 36
            'Z2Z2',   // linha 37
            'Z2Z3',   // linha 38
            'Z2Z3',   // linha 39
            'Z2Z3'    // linha 40
          ]
        },
        '-1': {
          x: 35, y: 35,
          ancoras: { 1: [36, 35], 2: [37, 40] },
          linhas: [
            'Z4Z3Z0',   // linha 35
            'Z3Z3Z0',   // linha 36
            'Z2Z2Z0',   // linha 37
            'Z0Z3Z3',   // linha 38
            'Z0Z2Z3',   // linha 39
            'Z0Z2Z3'    // linha 40
          ]
        },
        '0': {
          x: 36, y: 35,
          ancoras: { 1: [37, 35], 2: [37, 40] },
          linhas: [
            'Z4Z3',   // linha 35
            'Z3Z3',   // linha 36
            'Z2Z2',   // linha 37
            'Z2Z3',   // linha 38
            'Z2Z3',   // linha 39
            'Z2Z3'    // linha 40
          ]
        },
        '1': {
          x: 36, y: 35,
          ancoras: { 1: [38, 35], 2: [38, 40] },
          linhas: [
            'Z4Z4Z3',   // linha 35
            'Z4Z4Z3',   // linha 36
            'Z4Z4Z3',   // linha 37
            'Z2Z4Z3',   // linha 38
            'Z0Z2Z2',   // linha 39
            'Z0Z2Z2'    // linha 40
          ]
        },
        '2': {
          x: 36, y: 35,
          ancoras: { 1: [39, 35], 2: [39, 40] },
          linhas: [
            'Z4Z4Z4Z3',   // linha 35
            'Z4Z4Z4Z3',   // linha 36
            'Z4Z4Z4Z3',   // linha 37
            'Z2Z4Z4Z3',   // linha 38
            'Z0Z0Z2Z2',   // linha 39
            'Z0Z0Z2Z2'    // linha 40
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 36, y: 35,
        linhas: [
          'Z3Z4',   // linha 35
          'Z3Z4',   // linha 36
          'Z2Z3',   // linha 37
          'Z2Z3',   // linha 38
          'Z2Z3',   // linha 39
          'Z2Z3'    // linha 40
        ]
      },
      '-1': {
        x: 36, y: 35,
        linhas: [
          'Z3Z4Z3',   // linha 35
          'Z3Z4Z3',   // linha 36
          'Z2Z3Z2',   // linha 37
          'Z2Z3Z0',   // linha 38
          'Z2Z3Z0',   // linha 39
          'Z2Z3Z0'    // linha 40
        ]
      },
      '0': {
        x: 36, y: 35,
        ancoras: { 1: [37, 35], 2: [37, 41] },
        linhas: [
          'Z3Z4Z3',   // linha 35
          'Z3Z4Z2',   // linha 36
          'Z1Z3Z2',   // linha 37
          'Z2Z3Z3',   // linha 38
          'Z2Z3Z3',   // linha 39
          'Z2Z3Z3',   // linha 40
          'Z2Z3Z3'    // linha 41
        ]
      },
      '1': {
        x: 35, y: 35,
        linhas: [
          'Z0Z4Z4Z2',   // linha 35
          'Z0Z4Z3Z2',   // linha 36
          'Z2Z3Z3Z2',   // linha 37
          'Z1Z2Z2Z3',   // linha 38
          'Z1Z2Z3Z2',   // linha 39
          'Z0Z2Z3Z3',   // linha 40
          'Z0Z2Z3Z3'    // linha 41
        ]
      },
      '2': {
        x: 35, y: 33,
        linhas: [
          'Z0Z0Z0Z3Z0Z0',   // linha 33
          'Z0Z0Z0Z3Z0Z0',   // linha 34
          'Z0Z4Z4Z4Z3Z0',   // linha 35
          'Z0Z4Z4Z3Z2Z0',   // linha 36
          'Z1Z1Z3Z3Z2Z0',   // linha 37
          'Z1Z1Z3Z2Z0Z0',   // linha 38
          'Z0Z1Z2Z3Z2Z0',   // linha 39
          'Z0Z1Z2Z3Z2Z0',   // linha 40
          'Z0Z1Z2Z2Z0Z0'    // linha 41
        ]
      }
    }
  },

  maoDir: {
    // As mãos não aparecem no painel (saíram da criação), mas ficam no editor para ajustar a posição nas animações.
    z: 8,
    pontos: { 1: 'braco' },
    prende: { em: 'bracoDir', ponto: 'mao', meu: 'braco' },   // a mão segue o braço
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: mão menor
        '0': {
          x: 20, y: 41,
          ancoras: { 1: [21, 41] },
          linhas: [
            'Z5Z5Z5Z4',   // linha 41
            'Z5Z5Z5Z4',   // linha 42
            'Z5Z5Z5Z4',   // linha 43
            'Z0Z4Z4Z0'    // linha 44
          ]
        }
      }
    } },
    niveis: {
      '0': {
        x: 20, y: 41,
        ancoras: { 1: [21, 41] },
        linhas: [
          'Z5Z5Z5Z3Z0',   // linha 41
          'Z5Z5Z4Z5Z3',   // linha 42
          'Z5Z5Z5Z3Z3',   // linha 43
          'Z4Z5Z5Z4Z3',   // linha 44
          'Z0Z4Z4Z3Z0'    // linha 45
        ]
      }
    }
  },

  maoEsq: {
    z: 6,
    pontos: { 1: 'braco' },
    prende: { em: 'bracoEsq', ponto: 'mao', meu: 'braco' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: mão menor
        '0': {
          x: 36, y: 41,
          ancoras: { 1: [37, 41] },
          linhas: [
            'Z2Z4Z3',   // linha 41
            'Z3Z4Z3',   // linha 42
            'Z2Z4Z3',   // linha 43
            'Z0Z2Z0'    // linha 44
          ]
        }
      }
    } },
    niveis: {
      '0': {
        x: 35, y: 41,
        ancoras: { 1: [37, 41] },
        linhas: [
          'Z0Z2Z2Z3Z0',   // linha 41
          'Z1Z2Z4Z3Z0',   // linha 42
          'Z1Z2Z4Z3Z0',   // linha 43
          'Z1Z2Z3Z3Z0',   // linha 44
          'Z0Z2Z3Z0Z0'    // linha 45
        ]
      }
    }
  },

  // ---------------------------------------------------------------- BARRIGA E QUADRIL
  abdomen: {
    z: 7,   // a barriga fica à frente dos braços (z 8 e 6) e atrás dos ombros (z 9)
    pontos: { 1: 'peito', 2: 'quadril' },   // 'peito': onde o peito se encaixa. 'quadril': onde o abdômen se encaixa no quadril
    prende: { em: 'quadril', ponto: 'abdomen', meu: 'quadril' },
    elasticas: { mais: [41, 43], menos: [43, 44, 42] },   // só linhas lisas (sem marcas): as marcas da barriga nunca mudam de lugar. A 42 só entra no feminino, que não tem a 44
    estilos: {   // ESTILOS (0-06-010): desenhos alternativos do MESMO tamanho. Nível sem desenho no estilo mostra o natural (os 'niveis' abaixo)
      mirrado: {   // barriga de alguém ratidico
        rotulo: 'mirrado',
        sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
          niveis: {   // desenhos PRÓPRIOS do feminino: costelas marcadas na cintura feminina
            '-2': {
              x: 26, y: 38,
              linhas: [
                'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z4Z4Z4Z3Z3Z2Z0',   // linha 39
                'Z0Z0Z4Z5Z5Z4Z2Z0Z0',   // linha 40
                'Z0Z4Z4Z4Z5Z4Z3Z3Z0',   // linha 41
                'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 42
                'Z0Z4Z5Z5Z4Z4Z4Z3Z0'    // linha 43
              ]
            },
            '-1': {
              x: 25, y: 38,
              linhas: [
                'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z0Z4Z4Z4Z4Z3Z3Z2Z0',   // linha 39
                'Z0Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 40
                'Z0Z4Z4Z4Z5Z5Z4Z4Z3Z3',   // linha 41
                'Z0Z4Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 42
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 43
              ]
            },
            '0': {
              x: 25, y: 38,
              linhas: [
                'Z0Z4Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z4Z4Z4Z5Z3Z3Z2Z0',   // linha 39
                'Z0Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 40
                'Z0Z4Z4Z4Z5Z5Z4Z3Z3Z0',   // linha 41
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 42
                'Z4Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 38,
              linhas: [
                'Z0Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z4Z4Z4Z5Z5Z4Z3Z3Z2Z0',   // linha 39
                'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 40
                'Z0Z4Z4Z4Z5Z5Z5Z4Z4Z4Z3Z3',   // linha 41
                'Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 42
                'Z4Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3',   // linha 43
                'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0'    // linha 44
              ]
            },
            '2': {
              x: 22, y: 38,
              linhas: [
                'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 38
                'Z0Z0Z4Z4Z4Z4Z5Z5Z5Z5Z4Z3Z3Z3Z0Z0',   // linha 39
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0',   // linha 40
                'Z0Z4Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2Z0',   // linha 41
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 42
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3Z0',   // linha 44
                'Z0Z0Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2Z0Z0',   // linha 45
                'Z0Z0Z0Z3Z4Z4Z5Z5Z5Z4Z3Z3Z2Z0Z0Z0'    // linha 46
              ]
            }
          }
        } },
        niveis: {
          '-2': {
            x: 25, y: 38,
            linhas: [
              'Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z3Z3Z3Z4Z5Z5Z5Z4Z2Z2Z0',   // linha 39
              'Z0Z3Z4Z5Z5Z4Z4Z3Z2Z0Z0',   // linha 40
              'Z0Z0Z3Z4Z5Z4Z4Z3Z0Z0Z0',   // linha 41
              'Z0Z0Z4Z5Z4Z4Z4Z4Z3Z0Z0',   // linha 42
              'Z0Z3Z4Z5Z4Z4Z3Z4Z3Z0Z0',   // linha 43
              'Z0Z0Z0Z5Z4Z4Z4Z4Z0Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 25, y: 38,
            linhas: [
              'Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z3Z3Z3Z4Z5Z5Z5Z4Z2Z2Z0',   // linha 39
              'Z0Z3Z4Z5Z5Z4Z4Z3Z2Z0Z0',   // linha 40
              'Z0Z3Z3Z4Z5Z4Z4Z3Z2Z0Z0',   // linha 41
              'Z0Z3Z4Z5Z4Z4Z4Z4Z3Z0Z0',   // linha 42
              'Z0Z3Z4Z5Z4Z4Z3Z4Z3Z0Z0',   // linha 43
              'Z0Z0Z0Z5Z4Z4Z4Z4Z0Z0Z0'    // linha 44
            ]
          },
          '0': {
            x: 25, y: 38,
            linhas: [
              'Z3Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z3Z3Z4Z4Z5Z5Z5Z4Z3Z2Z0',   // linha 39
              'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 40
              'Z3Z3Z4Z5Z5Z5Z5Z4Z3Z2Z0',   // linha 41
              'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 42
              'Z3Z4Z5Z5Z5Z5Z3Z4Z4Z3Z0',   // linha 43
              'Z0Z0Z0Z5Z5Z5Z4Z4Z4Z0Z0'    // linha 44
            ]
          },
          '1': {
            x: 23, y: 38,
            linhas: [
              'Z3Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3Z2',   // linha 38
              'Z3Z3Z4Z4Z4Z5Z5Z5Z5Z4Z4Z3Z3Z2',   // linha 39
              'Z0Z3Z4Z5Z5Z4Z4Z4Z4Z3Z3Z4Z3Z0',   // linha 40
              'Z0Z3Z4Z4Z4Z5Z5Z5Z5Z4Z4Z3Z3Z0',   // linha 41
              'Z0Z3Z4Z5Z5Z5Z4Z4Z4Z3Z4Z4Z3Z0',   // linha 42
              'Z0Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
              'Z0Z3Z3Z4Z5Z5Z5Z4Z3Z4Z4Z3Z2Z0',   // linha 44
              'Z0Z0Z0Z3Z4Z0Z0Z0Z0Z0Z3Z2Z0Z0'    // linha 45
            ]
          },
          '2': {
            x: 24, y: 38,
            linhas: [
              'Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z0Z3Z3Z4Z4Z5Z5Z5Z4Z3Z2Z0',   // linha 39
              'Z0Z3Z4Z4Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 40
              'Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z2',   // linha 41
              'Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 42
              'Z4Z4Z5Z5Z5Z5Z5Z3Z4Z4Z4Z3',   // linha 43
              'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2',   // linha 44
              'Z0Z4Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0'    // linha 45
            ]
          }
        }
      },
      sarado: {   // as marcas do abdômen do nível 0 nas barrigas maiores (rascunho do Claude aprovado pelo dono em 08/12, para refinar)
        rotulo: 'Sarado',
        sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
          niveis: {   // desenhos PRÓPRIOS do feminino: gomos marcados na cintura feminina
            '-2': {
              x: 26, y: 38,
              linhas: [
                'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z5Z5Z4Z4Z4Z2Z0',   // linha 39
                'Z0Z0Z4Z4Z4Z3Z2Z0Z0',   // linha 40
                'Z0Z4Z5Z5Z4Z4Z4Z3Z0',   // linha 41
                'Z0Z4Z4Z4Z4Z3Z3Z3Z0',   // linha 42
                'Z0Z4Z5Z5Z4Z4Z4Z3Z0'    // linha 43
              ]
            },
            '-1': {
              x: 25, y: 38,
              linhas: [
                'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z0Z4Z5Z5Z4Z4Z4Z2Z0',   // linha 39
                'Z0Z0Z4Z4Z4Z4Z3Z3Z2Z0',   // linha 40
                'Z0Z4Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 41
                'Z0Z4Z5Z4Z4Z3Z3Z4Z3Z3',   // linha 42
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 43
              ]
            },
            '0': {
              x: 25, y: 38,
              linhas: [
                'Z0Z4Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 39
                'Z0Z0Z4Z4Z4Z4Z3Z3Z2Z0',   // linha 40
                'Z0Z4Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 41
                'Z0Z4Z5Z4Z4Z4Z3Z4Z3Z3',   // linha 42
                'Z4Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 43
              ]
            },
            '1': {
              x: 24, y: 38,
              linhas: [
                'Z0Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 38
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0',   // linha 39
                'Z0Z4Z5Z5Z4Z4Z4Z3Z4Z3Z2Z0',   // linha 40
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3',   // linha 41
                'Z4Z5Z5Z5Z4Z4Z4Z3Z4Z4Z3Z3',   // linha 42
                'Z4Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3',   // linha 43
                'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0'    // linha 44
              ]
            },
            '2': {
              x: 22, y: 38,
              linhas: [
                'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 38
                'Z0Z0Z4Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3Z0Z0',   // linha 39
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z3Z2Z0',   // linha 40
                'Z0Z4Z5Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z4Z2Z0',   // linha 41
                'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z4Z5Z4Z4Z3Z2Z0',   // linha 42
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
                'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3Z0',   // linha 44
                'Z0Z0Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2Z0Z0',   // linha 45
                'Z0Z0Z0Z3Z4Z4Z5Z5Z5Z4Z3Z3Z2Z0Z0Z0'    // linha 46
              ]
            }
          }
        } },
        niveis: {
          '-2': {
            x: 25, y: 38,
            linhas: [
              'Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 39
              'Z0Z3Z5Z5Z4Z4Z4Z3Z3Z0Z0',   // linha 40
              'Z0Z3Z5Z5Z5Z5Z5Z4Z3Z0Z0',   // linha 41
              'Z0Z3Z5Z5Z4Z4Z4Z3Z3Z0Z0',   // linha 42
              'Z0Z3Z5Z5Z5Z5Z3Z4Z3Z0Z0',   // linha 43
              'Z0Z0Z0Z5Z5Z5Z4Z4Z0Z0Z0'    // linha 44
            ]
          },
          '-1': {
            x: 24, y: 38,
            linhas: [
              'Z0Z3Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 39
              'Z0Z3Z4Z5Z4Z4Z4Z4Z3Z3Z3Z0',   // linha 40
              'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 41
              'Z0Z3Z4Z5Z5Z4Z4Z4Z3Z4Z3Z0',   // linha 42
              'Z0Z3Z4Z5Z5Z5Z5Z3Z4Z4Z3Z0',   // linha 43
              'Z0Z0Z0Z0Z5Z5Z5Z4Z4Z4Z0Z0'    // linha 44
            ]
          },
          '0': {
            x: 24, y: 38,
            ancoras: { 1: [32, 38], 2: [32, 45] },
            linhas: [
              'Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
              'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 39
              'Z3Z4Z5Z5Z4Z4Z4Z4Z3Z3Z4Z3',   // linha 40
              'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 41
              'Z3Z4Z5Z5Z5Z4Z4Z4Z3Z4Z4Z3',   // linha 42
              'Z3Z4Z5Z5Z5Z5Z5Z3Z4Z4Z4Z3',   // linha 43
              'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 44
            ]
          },
          '1': {
            x: 23, y: 38,
            linhas: [
              'Z3Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3Z2',   // linha 38
              'Z3Z3Z4Z4Z4Z3Z3Z3Z3Z2Z2Z3Z3Z2',   // linha 39
              'Z0Z3Z4Z5Z5Z4Z4Z4Z4Z3Z3Z4Z3Z0',   // linha 40
              'Z0Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z3Z3Z0',   // linha 41
              'Z0Z3Z4Z5Z5Z5Z4Z4Z4Z3Z4Z4Z3Z0',   // linha 42
              'Z0Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
              'Z0Z3Z3Z4Z5Z5Z5Z4Z3Z4Z4Z3Z2Z0',   // linha 44
              'Z0Z0Z0Z3Z4Z0Z0Z0Z0Z0Z3Z2Z0Z0'    // linha 45
            ]
          },
          '2': {
            x: 23, y: 38,
            linhas: [
              'Z3Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3Z2',   // linha 38
              'Z3Z3Z4Z4Z4Z3Z3Z3Z3Z2Z2Z3Z3Z2',   // linha 39
              'Z3Z3Z4Z5Z5Z5Z4Z4Z4Z3Z3Z4Z2Z2',   // linha 40
              'Z3Z4Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z2Z2',   // linha 41
              'Z0Z3Z4Z3Z5Z5Z4Z4Z4Z3Z4Z2Z2Z0',   // linha 42
              'Z0Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z3Z2Z0',   // linha 43
              'Z0Z3Z3Z4Z4Z5Z5Z4Z3Z4Z3Z3Z2Z0',   // linha 44
              'Z0Z0Z0Z3Z4Z0Z0Z0Z0Z0Z3Z2Z0Z0'    // linha 45
            ]
          }
        }
      }
    },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: cintura marcada, só com o umbigo
        '-2': {
          x: 26, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 44] },
          linhas: [
            'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
            'Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 39
            'Z0Z0Z4Z5Z5Z4Z2Z0Z0',   // linha 40
            'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 41
            'Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 42
            'Z0Z4Z5Z5Z4Z4Z4Z3Z0'    // linha 43
          ]
        },
        '-1': {
          x: 25, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 44] },
          linhas: [
            'Z0Z0Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 38
            'Z0Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 39
            'Z0Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 40
            'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 41
            'Z0Z4Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 42
            'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 43
          ]
        },
        '0': {
          x: 25, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 44] },
          linhas: [
            'Z0Z4Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 38
            'Z0Z4Z5Z5Z5Z5Z4Z4Z2Z0',   // linha 39
            'Z0Z0Z4Z5Z5Z5Z4Z4Z2Z0',   // linha 40
            'Z0Z4Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 41
            'Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 42
            'Z4Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 43
          ]
        },
        '1': {
          x: 24, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 44] },
          linhas: [
            'Z0Z0Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 38
            'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 39
            'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 40
            'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 41
            'Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 42
            'Z4Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3',   // linha 43
            'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0'    // linha 44
          ]
        },
        '2': {
          x: 22, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 44] },
          linhas: [
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 38
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 39
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0',   // linha 40
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0',   // linha 41
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z2Z0',   // linha 42
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z5Z4Z4Z4Z3Z0',   // linha 44
            'Z0Z0Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2Z0Z0',   // linha 45
            'Z0Z0Z0Z3Z4Z4Z5Z5Z5Z4Z3Z3Z2Z0Z0Z0'    // linha 46
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 38,
        linhas: [
          'Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
          'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 39
          'Z0Z3Z5Z5Z5Z5Z5Z4Z3Z0Z0',   // linha 40
          'Z0Z3Z5Z5Z5Z5Z5Z4Z3Z0Z0',   // linha 41
          'Z0Z3Z5Z5Z5Z5Z5Z4Z3Z0Z0',   // linha 42
          'Z0Z3Z5Z5Z5Z5Z3Z4Z3Z0Z0',   // linha 43
          'Z0Z0Z0Z5Z5Z5Z4Z4Z0Z0Z0'    // linha 44
        ]
      },
      '-1': {
        x: 24, y: 38,
        linhas: [
          'Z0Z3Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
          'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 39
          'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 40
          'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 41
          'Z0Z3Z4Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 42
          'Z0Z3Z4Z5Z5Z5Z5Z3Z4Z4Z3Z0',   // linha 43
          'Z0Z0Z0Z0Z5Z5Z5Z4Z4Z4Z0Z0'    // linha 44
        ]
      },
      '0': {
        x: 24, y: 38,
        ancoras: { 1: [32, 38], 2: [32, 45] },
        linhas: [
          'Z4Z4Z4Z5Z5Z5Z4Z3Z3Z4Z4Z3',   // linha 38
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 39
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 40
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 41
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 42
          'Z3Z4Z5Z5Z5Z5Z5Z3Z4Z4Z4Z3',   // linha 43
          'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 44
        ]
      },
      '1': {
        x: 22, y: 38,
        linhas: [
          'Z0Z4Z4Z4Z4Z5Z5Z5Z4Z3Z3Z3Z4Z4Z0Z0',   // linha 38
          'Z0Z3Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0',   // linha 39
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 40
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 41
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 42
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z3Z2',   // linha 43
          'Z3Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3Z2',   // linha 44
          'Z0Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3Z2Z0'    // linha 45
        ]
      },
      '2': {
        x: 21, y: 38,
        linhas: [
          'Z0Z0Z4Z4Z4Z4Z5Z5Z5Z4Z3Z3Z3Z3Z4Z3Z2Z0',   // linha 38
          'Z0Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3Z2',   // linha 39
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 40
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 41
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3',   // linha 42
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z3Z4Z4Z4Z4Z4Z4Z3',   // linha 43
          'Z3Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3Z2',   // linha 44
          'Z0Z3Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z3Z2Z0',   // linha 45
          'Z0Z0Z3Z4Z4Z4Z5Z5Z5Z5Z4Z4Z4Z3Z3Z2Z0Z0'    // linha 46
        ]
      }
    }
  },

  quadril: {
    z: 5,
    pontos: { 1: 'abdomen', 2: 'pernas' },   // 'abdomen': onde o abdômen se encaixa. 'pernas': onde o quadril se encaixa nas pernas
    prende: { em: 'pernaDir', ponto: 'quadril', meu: 'pernas' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: quadril mais largo, abrindo a partir da cintura
        '-2': {
          x: 25, y: 43,
          ancoras: { 1: [32, 44], 2: [32, 45] },
          linhas: [
            'Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 43
            'Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 44
            'Z4Z5Z5Z5Z4Z3Z4Z4Z4Z3'    // linha 45
          ]
        },
        '-1': {
          x: 24, y: 43,
          ancoras: { 1: [32, 44], 2: [32, 45] },
          linhas: [
            'Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
            'Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 44
            'Z4Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z2'    // linha 45
          ]
        },
        '0': {
          x: 23, y: 42,
          ancoras: { 1: [32, 44], 2: [32, 45] },
          linhas: [
            'Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 42
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 43
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 44
            'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z2'    // linha 45
          ]
        },
        '1': {
          x: 22, y: 41,
          ancoras: { 1: [32, 44], 2: [32, 45] },
          linhas: [
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 41
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 42
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3',   // linha 43
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z4Z2',   // linha 44
            'Z0Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z4Z3Z0'    // linha 45
          ]
        },
        '2': {
          x: 21, y: 41,
          ancoras: { 1: [32, 44], 2: [32, 45] },
          linhas: [
            'Z0Z0Z0Z0Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 41
            'Z0Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 42
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z0',   // linha 43
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z4Z0',   // linha 44
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3Z4Z4Z4Z2Z0',   // linha 45
            'Z0Z0Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z4Z0Z0'    // linha 46
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 44,
        linhas: [
          'Z0Z3Z4Z5Z5Z5Z4Z4Z3Z0',   // linha 44
          'Z3Z3Z4Z5Z5Z5Z4Z4Z3Z2',   // linha 45
          'Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 46
        ]
      },
      '-1': {
        x: 24, y: 44,
        linhas: [
          'Z0Z3Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 44
          'Z3Z3Z4Z4Z5Z5Z5Z4Z4Z3Z3Z2',   // linha 45
          'Z3Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3'    // linha 46
        ]
      },
      '0': {
        x: 24, y: 44,
        ancoras: { 1: [32, 45], 2: [32, 46] },
        linhas: [
          'Z0Z3Z4Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 44
          'Z3Z4Z4Z5Z5Z5Z5Z4Z4Z4Z3Z3',   // linha 45
          'Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 46
        ]
      },
      '1': {
        x: 23, y: 43,
        linhas: [
          'Z0Z3Z4Z0Z0Z0Z0Z0Z0Z0Z3Z2Z0',   // linha 43
          'Z3Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2',   // linha 44
          'Z3Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z2',   // linha 45
          'Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3'    // linha 46
        ]
      },
      '2': {
        x: 22, y: 41,
        linhas: [
          'Z0Z0Z3Z3Z0Z0Z0Z0Z0Z0Z0Z3Z2Z0Z0',   // linha 41
          'Z0Z3Z4Z4Z0Z0Z0Z0Z0Z0Z0Z4Z3Z2Z0',   // linha 42
          'Z3Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 43
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 44
          'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z2',   // linha 45
          'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z2Z0'    // linha 46
        ]
      }
    }
  },

  // ---------------------------------------------------------------- PERNAS E PÉS
  pernaDir: {
    pontos: { 1: 'quadril' },   // onde o quadril se encaixa nas pernas
    z: 2,
    elasticas: { mais: [50, 48], menos: [50, 48] },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: coxa mais larga em cima, afinando até o tornozelo
        '-2': {
          x: 25, y: 45,
          ancoras: { 1: [32, 45] },
          linhas: [
            'Z4Z5Z5Z5Z4',   // linha 45
            'Z4Z5Z5Z5Z4',   // linha 46
            'Z4Z5Z5Z4Z0',   // linha 47
            'Z4Z5Z5Z4Z0',   // linha 48
            'Z4Z5Z5Z4Z0',   // linha 49
            'Z4Z5Z5Z4Z0',   // linha 50
            'Z4Z5Z5Z4Z0'    // linha 51
          ]
        },
        '-1': {
          x: 24, y: 45,
          ancoras: { 1: [32, 45] },
          linhas: [
            'Z4Z5Z5Z5Z5Z5',   // linha 45
            'Z0Z4Z5Z5Z5Z5',   // linha 46
            'Z0Z4Z5Z5Z5Z4',   // linha 47
            'Z0Z4Z5Z5Z5Z4',   // linha 48
            'Z0Z4Z5Z5Z4Z0',   // linha 49
            'Z0Z4Z5Z5Z4Z0',   // linha 50
            'Z0Z4Z5Z5Z4Z0'    // linha 51
          ]
        },
        '0': {
          x: 23, y: 45,
          ancoras: { 1: [32, 45] },
          linhas: [
            'Z0Z4Z5Z5Z5Z5Z5',   // linha 45
            'Z0Z4Z5Z5Z5Z5Z5',   // linha 46
            'Z0Z4Z5Z5Z5Z5Z5',   // linha 47
            'Z0Z0Z4Z5Z5Z5Z4',   // linha 48
            'Z0Z0Z4Z5Z5Z5Z4',   // linha 49
            'Z0Z0Z4Z5Z5Z4Z0',   // linha 50
            'Z0Z0Z4Z5Z5Z4Z0'    // linha 51
          ]
        },
        '1': {
          x: 22, y: 45,
          ancoras: { 1: [32, 45] },
          linhas: [
            'Z0Z4Z5Z5Z5Z5Z5Z5',   // linha 45
            'Z0Z4Z5Z5Z5Z5Z5Z5',   // linha 46
            'Z0Z4Z5Z5Z5Z5Z5Z5',   // linha 47
            'Z0Z0Z4Z5Z5Z5Z5Z5',   // linha 48
            'Z0Z0Z4Z5Z5Z5Z5Z4',   // linha 49
            'Z0Z0Z0Z4Z5Z5Z5Z4',   // linha 50
            'Z0Z0Z0Z4Z5Z5Z4Z0'    // linha 51
          ]
        },
        '2': {
          x: 21, y: 45,
          ancoras: { 1: [32, 45] },
          linhas: [
            'Z4Z0Z0Z0Z0Z0Z0Z0Z0',   // linha 45
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 46
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 47
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 48
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5',   // linha 49
            'Z0Z0Z4Z5Z5Z5Z5Z5Z4',   // linha 50
            'Z0Z0Z0Z4Z5Z5Z5Z5Z4'    // linha 51
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 46,
        linhas: [
          'Z4Z5Z5Z5Z4',   // linha 46
          'Z4Z5Z5Z5Z4',   // linha 47
          'Z4Z5Z5Z5Z0',   // linha 48
          'Z4Z5Z5Z4Z0',   // linha 49
          'Z4Z5Z5Z4Z0',   // linha 50
          'Z4Z5Z5Z4Z0'    // linha 51
        ]
      },
      '-1': {
        x: 24, y: 46,
        linhas: [
          'Z4Z5Z5Z5Z5Z4',   // linha 46
          'Z4Z5Z5Z5Z5Z4',   // linha 47
          'Z4Z5Z5Z5Z5Z0',   // linha 48
          'Z4Z5Z5Z5Z4Z0',   // linha 49
          'Z4Z5Z5Z5Z4Z0',   // linha 50
          'Z4Z5Z5Z5Z4Z0'    // linha 51
        ]
      },
      '0': {
        x: 24, y: 46,
        ancoras: { 1: [32, 46] },
        linhas: [
          'Z4Z5Z5Z5Z5Z5',   // linha 46
          'Z4Z5Z5Z5Z5Z5',   // linha 47
          'Z4Z5Z5Z5Z5Z5',   // linha 48
          'Z4Z5Z5Z5Z5Z4',   // linha 49
          'Z4Z5Z5Z5Z5Z4',   // linha 50
          'Z4Z5Z5Z5Z5Z4'    // linha 51
        ]
      },
      '1': {
        x: 23, y: 46,
        linhas: [
          'Z3Z4Z5Z5Z5Z5Z5',   // linha 46
          'Z4Z5Z5Z5Z5Z5Z5',   // linha 47
          'Z4Z5Z5Z5Z5Z5Z5',   // linha 48
          'Z3Z4Z5Z5Z5Z5Z4',   // linha 49
          'Z0Z4Z5Z5Z5Z5Z4',   // linha 50
          'Z0Z4Z5Z5Z5Z5Z4'    // linha 51
        ]
      },
      '2': {
        x: 22, y: 46,
        linhas: [
          'Z0Z3Z4Z5Z5Z5Z5Z5',   // linha 46
          'Z3Z4Z5Z5Z5Z5Z5Z5',   // linha 47
          'Z3Z4Z5Z5Z5Z5Z5Z5',   // linha 48
          'Z0Z3Z4Z5Z5Z5Z5Z4',   // linha 49
          'Z0Z4Z5Z5Z5Z5Z5Z5',   // linha 50
          'Z0Z4Z4Z5Z5Z5Z5Z4'    // linha 51
        ]
      }
    }
  },

  pernaEsq: {
    z: 1,
    elasticas: { mais: [50, 48], menos: [50, 48] },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino: coxa mais larga em cima, afinando até o tornozelo
        '-2': {
          x: 30, y: 45,
          linhas: [
            'Z5Z4Z4Z4Z3',   // linha 45
            'Z3Z4Z4Z4Z3',   // linha 46
            'Z0Z3Z4Z4Z3',   // linha 47
            'Z0Z2Z4Z4Z3',   // linha 48
            'Z0Z2Z4Z4Z3',   // linha 49
            'Z0Z2Z4Z4Z3',   // linha 50
            'Z0Z2Z4Z4Z3'    // linha 51
          ]
        },
        '-1': {
          x: 30, y: 45,
          linhas: [
            'Z5Z4Z4Z4Z4Z3',   // linha 45
            'Z3Z4Z4Z4Z3Z0',   // linha 46
            'Z3Z4Z4Z4Z3Z0',   // linha 47
            'Z2Z4Z4Z4Z3Z0',   // linha 48
            'Z0Z2Z4Z4Z3Z0',   // linha 49
            'Z0Z2Z4Z4Z3Z0',   // linha 50
            'Z0Z2Z4Z4Z3Z0'    // linha 51
          ]
        },
        '0': {
          x: 30, y: 45,
          linhas: [
            'Z4Z4Z4Z4Z4Z3Z0',   // linha 45
            'Z3Z4Z4Z4Z4Z3Z0',   // linha 46
            'Z3Z4Z4Z4Z4Z3Z0',   // linha 47
            'Z2Z4Z4Z4Z3Z0Z0',   // linha 48
            'Z2Z4Z4Z4Z3Z0Z0',   // linha 49
            'Z2Z4Z4Z4Z3Z0Z0',   // linha 50
            'Z2Z4Z4Z4Z3Z0Z0'    // linha 51
          ]
        },
        '1': {
          x: 30, y: 45,
          linhas: [
            'Z4Z4Z4Z4Z4Z4Z3Z0',   // linha 45
            'Z3Z4Z4Z4Z4Z4Z3Z0',   // linha 46
            'Z3Z4Z4Z4Z4Z4Z3Z0',   // linha 47
            'Z2Z4Z4Z4Z4Z3Z0Z0',   // linha 48
            'Z2Z4Z4Z4Z4Z3Z0Z0',   // linha 49
            'Z2Z4Z4Z4Z3Z0Z0Z0',   // linha 50
            'Z2Z4Z4Z4Z3Z0Z0Z0'    // linha 51
          ]
        },
        '2': {
          x: 30, y: 45,
          linhas: [
            'Z0Z0Z0Z0Z0Z0Z0Z0Z3',   // linha 45
            'Z4Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 46
            'Z3Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 47
            'Z3Z4Z4Z4Z4Z4Z4Z4Z3',   // linha 48
            'Z2Z4Z4Z4Z4Z4Z4Z2Z0',   // linha 49
            'Z2Z4Z4Z4Z4Z4Z3Z0Z0',   // linha 50
            'Z2Z4Z4Z4Z4Z3Z0Z0Z0'    // linha 51
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 30, y: 46,
        linhas: [
          'Z5Z4Z4Z4Z3Z0',   // linha 46
          'Z3Z4Z4Z4Z3Z0',   // linha 47
          'Z0Z3Z4Z4Z3Z0',   // linha 48
          'Z0Z2Z4Z4Z3Z0',   // linha 49
          'Z0Z2Z4Z4Z3Z0',   // linha 50
          'Z0Z2Z4Z4Z4Z3'    // linha 51
        ]
      },
      '-1': {
        x: 30, y: 46,
        linhas: [
          'Z5Z4Z4Z4Z3Z0',   // linha 46
          'Z3Z4Z4Z4Z3Z0',   // linha 47
          'Z3Z4Z4Z4Z3Z0',   // linha 48
          'Z2Z4Z4Z4Z3Z0',   // linha 49
          'Z2Z4Z4Z4Z3Z0',   // linha 50
          'Z2Z4Z4Z4Z4Z3'    // linha 51
        ]
      },
      '0': {
        x: 30, y: 46,
        linhas: [
          'Z5Z4Z4Z4Z4Z3',   // linha 46
          'Z3Z4Z4Z4Z4Z3',   // linha 47
          'Z3Z4Z4Z4Z4Z3',   // linha 48
          'Z2Z4Z4Z4Z4Z3',   // linha 49
          'Z2Z4Z4Z4Z4Z3',   // linha 50
          'Z2Z4Z4Z4Z4Z3'    // linha 51
        ]
      },
      '1': {
        x: 30, y: 46,
        linhas: [
          'Z5Z4Z4Z4Z4Z3Z2',   // linha 46
          'Z3Z4Z4Z4Z4Z4Z3',   // linha 47
          'Z3Z4Z4Z4Z4Z4Z3',   // linha 48
          'Z2Z3Z4Z4Z4Z3Z2',   // linha 49
          'Z2Z4Z4Z4Z4Z3Z0',   // linha 50
          'Z2Z4Z4Z4Z4Z3Z0'    // linha 51
        ]
      },
      '2': {
        x: 30, y: 46,
        linhas: [
          'Z5Z4Z4Z4Z4Z4Z3Z0',   // linha 46
          'Z3Z4Z4Z4Z4Z4Z4Z3',   // linha 47
          'Z3Z4Z4Z4Z4Z4Z4Z3',   // linha 48
          'Z2Z3Z4Z4Z4Z4Z3Z0',   // linha 49
          'Z2Z4Z4Z4Z4Z4Z3Z0',   // linha 50
          'Z2Z3Z4Z4Z4Z3Z0Z0'    // linha 51
        ]
      }
    }
  },

  peDir: {
    z: 4,
    niveis: {
      '-2': {
        x: 24, y: 51,
        linhas: [
          'Z0Z4Z0Z0Z4Z0',   // linha 51
          'Z0Z5Z6Z5Z4Z0',   // linha 52
          'Z0Z4Z5Z3Z4Z0'    // linha 53
        ]
      },
      '-1': {
        x: 24, y: 51,
        linhas: [
          'Z0Z4Z0Z0Z4Z0',   // linha 51
          'Z5Z6Z5Z5Z4Z0',   // linha 52
          'Z4Z5Z5Z3Z4Z0'    // linha 53
        ]
      },
      '0': {
        x: 24, y: 51,
        linhas: [
          'Z0Z4Z0Z0Z4Z0',   // linha 51
          'Z5Z6Z5Z5Z5Z4',   // linha 52
          'Z4Z5Z5Z3Z5Z4'    // linha 53
        ]
      },
      '1': {
        x: 23, y: 51,
        linhas: [
          'Z0Z0Z4Z0Z0Z4Z0',   // linha 51
          'Z5Z6Z5Z5Z5Z5Z4',   // linha 52
          'Z4Z5Z5Z5Z3Z5Z4'    // linha 53
        ]
      },
      '2': {
        x: 23, y: 51,
        linhas: [
          'Z0Z0Z4Z0Z0Z4Z4Z0',   // linha 51
          'Z5Z6Z5Z5Z5Z5Z5Z4',   // linha 52
          'Z4Z5Z5Z5Z3Z5Z5Z4'    // linha 53
        ]
      }
    }
  },

  peEsq: {
    z: 3,
    niveis: {
      '-2': {
        x: 31, y: 51,
        linhas: [
          'Z2Z0Z0Z3Z2Z0',   // linha 51
          'Z2Z4Z5Z5Z4Z3',   // linha 52
          'Z2Z4Z4Z4Z2Z3'    // linha 53
        ]
      },
      '-1': {
        x: 30, y: 51,
        linhas: [
          'Z0Z2Z0Z0Z3Z2Z0',   // linha 51
          'Z2Z3Z4Z5Z5Z4Z3',   // linha 52
          'Z2Z3Z4Z4Z4Z2Z3'    // linha 53
        ]
      },
      '0': {
        x: 30, y: 51,
        linhas: [
          'Z0Z2Z0Z0Z3Z2Z2Z0',   // linha 51
          'Z2Z3Z4Z5Z5Z4Z4Z3',   // linha 52
          'Z2Z3Z4Z4Z4Z2Z4Z3'    // linha 53
        ]
      },
      '1': {
        x: 30, y: 51,
        linhas: [
          'Z0Z2Z0Z0Z3Z2Z2Z0Z0',   // linha 51
          'Z2Z3Z4Z4Z5Z5Z4Z4Z3',   // linha 52
          'Z2Z3Z4Z4Z4Z4Z2Z4Z3'    // linha 53
        ]
      },
      '2': {
        x: 30, y: 51,
        linhas: [
          'Z0Z2Z0Z0Z3Z2Z2Z0Z0Z0',   // linha 51
          'Z2Z3Z4Z4Z5Z5Z5Z4Z4Z3',   // linha 52
          'Z2Z3Z4Z4Z4Z4Z4Z2Z4Z3'    // linha 53
        ]
      }
    }
  }
};
