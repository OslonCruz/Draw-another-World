// =============================================================================
// DRAW'ANOTHER WORLD — AS VISTAS DO PERSONAGEM (vistas.js)
// =============================================================================
/*
  \ Este arquivo só guarda DADOS: as 8 direções do giro (VISTAS) e os desenhos das vistas novas (PARTES_DAS_VISTAS).
  \ Quem gira e pinta é o motor.js (procure "AS VISTAS"). Quem mostra os botões de girar é o editor.js.
  \ Ele é carregado DEPOIS do partes.js e do itens.js e ANTES do código (veja o index.html).

  \ POR QUE UM ARQUIVO SEPARADO: os desenhos aprovados do partes.js não são tocados. Aqui ficam só os das vistas novas.

  \ ⚠️ RASCUNHO: por enquanto só existe o manequim MASCULINO NORMAL (tamanho 0, sem roupa e sem cabelo), e o giro só
  \ aparece no modo Desenvolvedor. Os usuários continuam vendo o personagem como antes.

  \ DE ONDE VEM CADA VISTA:
  \   1 já existe        : Frente direita (os desenhos do partes.js; o personagem de sempre já está meio de lado).
  \   4 são desenhadas   : Costas direita, Perfil direito, Frente reta e Costas retas (aqui embaixo).
  \   3 são do espelho   : Frente esquerda, Costas esquerda e Perfil esquerdo. Ninguém desenha: o motor só vira de lado o
  \                        desenho do outro lado, com a sombra junto.
  \ A LUZ NO GIRO (modo C, decisão do dono, 24/12): nas vistas viradas para a direita a sombra fica de um lado e, nas do espelho,
  \ do outro. A Frente reta e as Costas retas ficam entre elas e têm a luz de CIMA: a sombra cai para baixo, igual dos dois lados.
  \ Assim a troca de lado quase não aparece. Ao retocar as duas vistas retas, mantenha os dois lados do corpo iguais.
*/

const VISTAS = [
  { id: 'frenteDireita', nome: 'Frente direita' },
  { id: 'perfilDireito', nome: 'Perfil direito' },
  { id: 'costasDireita', nome: 'Costas direita' },
  { id: 'costasRetas', nome: 'Costas retas' },
  { id: 'costasEsquerda', nome: 'Costas esquerda', espelhoDe: 'costasDireita' },
  { id: 'perfilEsquerdo', nome: 'Perfil esquerdo', espelhoDe: 'perfilDireito' },
  { id: 'frenteEsquerda', nome: 'Frente esquerda', espelhoDe: 'frenteDireita' },
  { id: 'frenteReta', nome: 'Frente reta' }
];
/*
  \ SERVE PARA: As 8 direções, na ordem do giro (cada clique anda uma, 45 graus). A primeira é a de sempre.
  \   id        : o nome usado no código (e em PARTES_DAS_VISTAS).
  \   nome      : o que aparece na tela.
  \   espelhoDe : a vista é o espelho desta outra (sem desenho próprio).
*/

const EIXO_DO_ESPELHO = 58;
/* \ SERVE PARA: Virar uma coluna do plano 64x64: a coluna x vai para 58 - x. O meio do personagem é a coluna 29, que fica no lugar. */

/*
  \ OS DESENHOS DAS VISTAS NOVAS: PARTES_DAS_VISTAS.<vista>.<parte>. O nome da parte é o MESMO do partes.js, e o formato também
  \ (z, niveis, x, y, linhas): as cores e as etiquetas vêm de lá. 'Dir' e 'Esq' são sempre os lados do CORPO: de costas,
  \ o braço direito fica à direita da tela.
  \ PARA RETOCAR: modo Desenvolvedor, gire até a vista, pinte na grade, copie o código do nível e cole aqui, na mesma parte.
*/
const PARTES_DAS_VISTAS = {

  // ---------------------------------------------------------------- COSTAS DIREITA: de costas, na diagonal, virado para a direita da tela
  costasDireita: {
    testa: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z3Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z6Z6Z6Z5Z5Z5Z4Z4Z4Z3Z0Z0Z0',   // linha 15
            'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 16
            'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 17
            'Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 18
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 19
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3'    // linha 20
          ]
        }
      }
    },
    faixaOlhos: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 21,
          linhas: [
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z4Z4Z4Z3',   // linha 21
            'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z4Z4Z4Z3',   // linha 22
            'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z4Z4Z4Z3',   // linha 23
            'Z4Z5Z5Z5Z5Z5Z5Z5Z4Z4Z5Z5Z4Z4Z3Z3'    // linha 24
          ]
        }
      }
    },
    orelhas: {
      z: 12.5,
      niveis: {
        '0': {
          x: 20, y: 21,
          linhas: [
            'Z0Z6Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z3Z4',   // linha 21
            'Z6Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z3Z4',   // linha 22
            'Z6Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z3Z4',   // linha 23
            'Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z3Z3Z4',   // linha 24
            'Z0Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0'    // linha 25
          ]
        }
      }
    },
    bochecha: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 25,
          linhas: [
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z4Z4Z4Z3',   // linha 25
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3',   // linha 26
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z4Z3Z3',   // linha 27
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3Z3Z0',   // linha 28
            'Z0Z0Z0Z4Z4Z4Z4Z4Z4Z4Z3Z3Z3Z3Z0Z0',   // linha 29
            'Z0Z0Z0Z0Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0Z0Z0'    // linha 30
          ]
        }
      }
    },
    peito: {
      z: 10,
      niveis: {
        '0': {
          x: 22, y: 30,
          linhas: [
            'Z0Z0Z5Z5Z3Z3Z3Z3Z3Z3Z3Z3Z3Z0Z0',   // linha 30
            'Z6Z6Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3Z3Z3',   // linha 31
            'Z0Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z0Z0',   // linha 32
            'Z0Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z0Z0',   // linha 33
            'Z0Z0Z5Z5Z5Z4Z5Z5Z5Z5Z4Z4Z4Z0Z0',   // linha 34
            'Z0Z0Z5Z5Z5Z4Z5Z5Z5Z5Z4Z3Z4Z0Z0',   // linha 35
            'Z0Z0Z5Z5Z5Z4Z5Z5Z5Z5Z4Z4Z2Z0Z0',   // linha 36
            'Z0Z0Z5Z5Z5Z4Z5Z5Z5Z5Z4Z4Z2Z0Z0'    // linha 37
          ]
        }
      }
    },
    ombroDir: {
      z: 11.02,
      niveis: {
        '0': {
          x: 35, y: 32,
          linhas: [
            'Z4Z4Z3Z0',   // linha 32
            'Z4Z4Z4Z3',   // linha 33
            'Z4Z4Z4Z3',   // linha 34
            'Z4Z4Z4Z3'    // linha 35
          ]
        }
      }
    },
    ombroEsq: {
      z: 9,
      niveis: {
        '0': {
          x: 20, y: 32,
          linhas: [
            'Z0Z6Z5Z5',   // linha 32
            'Z6Z5Z5Z5',   // linha 33
            'Z6Z5Z5Z5',   // linha 34
            'Z6Z5Z5Z4'    // linha 35
          ]
        }
      }
    },
    bracoDir: {
      z: 11,
      niveis: {
        '0': {
          x: 35, y: 36,
          linhas: [
            'Z4Z4Z4Z3',   // linha 36
            'Z4Z4Z4Z3',   // linha 37
            'Z3Z4Z4Z3',   // linha 38
            'Z3Z4Z4Z3',   // linha 39
            'Z3Z4Z4Z3'    // linha 40
          ]
        }
      }
    },
    bracoEsq: {
      z: 6,
      niveis: {
        '0': {
          x: 20, y: 36,
          linhas: [
            'Z5Z5Z4Z3',   // linha 36
            'Z5Z5Z4Z3',   // linha 37
            'Z5Z4Z3Z0',   // linha 38
            'Z5Z4Z3Z0',   // linha 39
            'Z5Z4Z3Z0'    // linha 40
          ]
        }
      }
    },
    maoDir: {
      z: 11,
      niveis: {
        '0': {
          x: 35, y: 41,
          linhas: [
            'Z3Z4Z4Z3',   // linha 41
            'Z4Z4Z4Z3',   // linha 42
            'Z4Z4Z4Z3',   // linha 43
            'Z4Z4Z4Z3',   // linha 44
            'Z2Z3Z3Z0'    // linha 45
          ]
        }
      }
    },
    maoEsq: {
      z: 6,
      niveis: {
        '0': {
          x: 20, y: 41,
          linhas: [
            'Z5Z4Z3Z0',   // linha 41
            'Z5Z4Z4Z3',   // linha 42
            'Z5Z5Z4Z3',   // linha 43
            'Z4Z5Z5Z3',   // linha 44
            'Z0Z4Z4Z3'    // linha 45
          ]
        }
      }
    },
    abdomen: {
      z: 7,
      niveis: {
        '0': {
          x: 24, y: 38,
          linhas: [
            'Z3Z5Z5Z5Z4Z5Z5Z4Z4Z3Z2',   // linha 38
            'Z3Z5Z5Z5Z4Z5Z5Z4Z4Z3Z0',   // linha 39
            'Z3Z5Z5Z5Z4Z5Z5Z4Z4Z3Z0',   // linha 40
            'Z3Z5Z5Z5Z4Z5Z5Z4Z4Z3Z0',   // linha 41
            'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z2',   // linha 42
            'Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z2'    // linha 43
          ]
        }
      }
    },
    quadril: {
      z: 5,
      niveis: {
        '0': {
          x: 24, y: 44,
          linhas: [
            'Z5Z5Z5Z5Z4Z5Z5Z4Z4Z4Z2',   // linha 44
            'Z5Z5Z5Z5Z4Z5Z5Z4Z4Z4Z4'    // linha 45
          ]
        }
      }
    },
    pernaDir: {
      z: 2,
      niveis: {
        '0': {
          x: 29, y: 46,
          linhas: [
            'Z2Z4Z4Z4Z4Z4Z3',   // linha 46
            'Z2Z4Z4Z4Z4Z4Z3',   // linha 47
            'Z2Z4Z4Z4Z4Z4Z3',   // linha 48
            'Z2Z4Z4Z4Z4Z4Z3',   // linha 49
            'Z2Z4Z4Z4Z4Z4Z3'    // linha 50
          ]
        }
      }
    },
    pernaEsq: {
      z: 1,
      niveis: {
        '0': {
          x: 24, y: 46,
          linhas: [
            'Z4Z5Z4Z4Z3',   // linha 46
            'Z4Z5Z5Z5Z4',   // linha 47
            'Z4Z5Z5Z5Z4',   // linha 48
            'Z4Z5Z5Z5Z4',   // linha 49
            'Z4Z5Z5Z5Z4'    // linha 50
          ]
        }
      }
    },
    peDir: {
      z: 4,
      niveis: {
        '0': {
          x: 29, y: 51,
          linhas: [
            'Z2Z4Z4Z4Z4Z3Z3Z3Z0',   // linha 51
            'Z2Z4Z4Z4Z4Z4Z4Z3Z2',   // linha 52
            'Z2Z3Z3Z3Z3Z3Z3Z2Z2'    // linha 53
          ]
        }
      }
    },
    peEsq: {
      z: 3,
      niveis: {
        '0': {
          x: 24, y: 51,
          linhas: [
            'Z4Z5Z5Z5Z4',   // linha 51
            'Z6Z5Z5Z5Z4',   // linha 52
            'Z4Z4Z4Z4Z3'    // linha 53
          ]
        }
      }
    }
  },

  // ---------------------------------------------------------------- PERFIL DIREITO: de lado, virado para a direita da tela (só aparece o lado direito do corpo)
  perfilDireito: {
    testa: {
      z: 12,
      niveis: {
        '0': {
          x: 21, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z0Z6Z6Z6Z6Z4Z4Z4Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z0Z6Z6Z6Z5Z5Z5Z5Z4Z4Z4Z3Z0Z0',   // linha 15
            'Z0Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 16
            'Z0Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 17
            'Z0Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z3',   // linha 18
            'Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3',   // linha 19
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4'    // linha 20
          ]
        }
      }
    },
    faixaOlhos: {
      z: 12,
      niveis: {
        '0': {
          x: 21, y: 21,
          linhas: [
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 21
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3',   // linha 22
            'Z6Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z4Z3',   // linha 23
            'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z4Z3'    // linha 24
          ]
        }
      }
    },
    orelhas: {
      z: 12.5,
      niveis: {
        '0': {
          x: 26, y: 22,
          linhas: [
            'Z5Z6Z6',   // linha 22
            'Z6Z5Z3',   // linha 23
            'Z6Z5Z3',   // linha 24
            'Z5Z6Z3'    // linha 25
          ]
        }
      }
    },
    bochecha: {
      z: 12,
      niveis: {
        '0': {
          x: 21, y: 25,
          linhas: [
            'Z5Z5Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z5',   // linha 25
            'Z0Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z5Z5',   // linha 26
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4',   // linha 27
            'Z0Z0Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4Z4',   // linha 28
            'Z0Z0Z0Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z0',   // linha 29
            'Z0Z0Z0Z0Z0Z3Z4Z4Z4Z4Z4Z4Z3Z0Z0'    // linha 30
          ]
        }
      }
    },
    olhoDir: {
      z: 13,
      niveis: {
        '0': {
          x: 34, y: 22,
          linhas: [
            'Z7A4',   // linha 22
            'Z7A6',   // linha 23
            'Z7A4'    // linha 24
          ]
        }
      }
    },
    sobrancelhaDir: {
      z: 13,
      niveis: {
        '0': {
          x: 32, y: 20,
          linhas: [
            'A3A3A3A3'    // linha 20
          ]
        }
      }
    },
    nariz: {
      z: 13,
      niveis: {
        '0': {
          x: 36, y: 25,
          linhas: [
            'Z5Z4',   // linha 25
            'Z4Z3',   // linha 26
            'Z4Z0'    // linha 27
          ]
        }
      }
    },
    boca: {
      z: 13,
      niveis: {
        '0': {
          x: 33, y: 28,
          linhas: [
            'A4A4A4'    // linha 28
          ]
        }
      }
    },
    peito: {
      z: 10,
      niveis: {
        '0': {
          x: 24, y: 31,
          linhas: [
            'Z0Z4Z4Z5Z5Z5Z5Z4Z4Z3Z0Z0',   // linha 31
            'Z4Z4Z5Z5Z5Z5Z5Z5Z4Z4Z3Z0',   // linha 32
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3Z0',   // linha 33
            'Z4Z3Z5Z5Z5Z5Z4Z5Z5Z5Z4Z3',   // linha 34
            'Z4Z3Z5Z5Z5Z5Z3Z5Z5Z5Z4Z3',   // linha 35
            'Z4Z3Z5Z5Z5Z5Z4Z5Z5Z5Z4Z3',   // linha 36
            'Z0Z3Z5Z5Z5Z5Z4Z5Z5Z5Z4Z3'    // linha 37
          ]
        }
      }
    },
    ombroDir: {
      z: 11.02,
      niveis: {
        '0': {
          x: 26, y: 32,
          linhas: [
            'Z5Z6Z5Z5',   // linha 32
            'Z6Z5Z5Z5',   // linha 33
            'Z6Z5Z5Z5',   // linha 34
            'Z5Z5Z5Z4'    // linha 35
          ]
        }
      }
    },
    bracoDir: {
      z: 11,
      niveis: {
        '0': {
          x: 26, y: 36,
          linhas: [
            'Z5Z5Z5Z3',   // linha 36
            'Z5Z5Z4Z3',   // linha 37
            'Z5Z5Z4Z3',   // linha 38
            'Z5Z5Z4Z3',   // linha 39
            'Z5Z5Z5Z3',   // linha 40
            'Z5Z5Z5Z4'    // linha 41
          ]
        }
      }
    },
    maoDir: {
      z: 11,
      niveis: {
        '0': {
          x: 26, y: 42,
          linhas: [
            'Z3Z5Z5Z5Z5Z3',   // linha 42
            'Z3Z5Z5Z5Z3Z3',   // linha 43
            'Z3Z5Z5Z5Z3Z0',   // linha 44
            'Z0Z3Z3Z3Z0Z0'    // linha 45
          ]
        }
      }
    },
    abdomen: {
      z: 7,
      niveis: {
        '0': {
          x: 24, y: 38,
          linhas: [
            'Z0Z3Z5Z5Z5Z5Z4Z5Z4Z4Z3',   // linha 38
            'Z0Z3Z5Z5Z5Z5Z4Z5Z5Z4Z3',   // linha 39
            'Z0Z3Z5Z5Z5Z5Z4Z5Z5Z4Z3',   // linha 40
            'Z0Z3Z5Z5Z5Z5Z3Z5Z5Z4Z3',   // linha 41
            'Z0Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3',   // linha 42
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3'    // linha 43
          ]
        }
      }
    },
    quadril: {
      z: 5,
      niveis: {
        '0': {
          x: 24, y: 44,
          linhas: [
            'Z4Z5Z5Z5Z5Z5Z5Z4Z5Z4Z3',   // linha 44
            'Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3Z0',   // linha 45
            'Z4Z5Z5Z5Z5Z5Z5Z4Z3Z3Z0'    // linha 46
          ]
        }
      }
    },
    pernaDir: {
      z: 2,
      niveis: {
        '0': {
          x: 25, y: 47,
          linhas: [
            'Z4Z5Z5Z5Z5Z5Z4Z3Z3',   // linha 47
            'Z4Z5Z5Z5Z5Z4Z3Z3Z0',   // linha 48
            'Z4Z5Z5Z5Z5Z4Z3Z3Z0',   // linha 49
            'Z4Z5Z5Z5Z5Z4Z3Z3Z0'    // linha 50
          ]
        }
      }
    },
    peDir: {
      z: 4,
      niveis: {
        '0': {
          x: 25, y: 51,
          linhas: [
            'Z4Z5Z5Z5Z5Z4Z3Z3Z3Z3Z0',   // linha 51
            'Z4Z5Z5Z5Z5Z5Z5Z4Z3Z4Z3',   // linha 52
            'Z3Z4Z4Z4Z4Z4Z4Z4Z3Z3Z3'    // linha 53
          ]
        }
      }
    }
  },

  // ---------------------------------------------------------------- FRENTE RETA: olhando para quem vê
  frenteReta: {
    testa: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z6Z6Z6Z6Z6Z6Z6Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z0Z0',   // linha 15
            'Z0Z6Z6Z6Z6Z5Z5Z5Z5Z5Z6Z6Z6Z6Z0',   // linha 16
            'Z6Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6Z6Z6',   // linha 17
            'Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6Z6',   // linha 18
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6',   // linha 19
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6'    // linha 20
          ]
        }
      }
    },
    faixaOlhos: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 21,
          linhas: [
            'Z5Z5Z4Z4Z4Z4Z5Z5Z5Z4Z4Z4Z4Z5Z5',   // linha 21
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 22
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 23
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4'    // linha 24
          ]
        }
      }
    },
    orelhas: {
      z: 12.5,
      niveis: {
        '0': {
          x: 20, y: 22,
          linhas: [
            'Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z5',   // linha 22
            'Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z5',   // linha 23
            'Z4Z4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z4',   // linha 24
            'Z0Z4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z0'    // linha 25
          ]
        }
      }
    },
    bochecha: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 25,
          linhas: [
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4',   // linha 25
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4',   // linha 26
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4',   // linha 27
            'Z0Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z0',   // linha 28
            'Z0Z0Z4Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z0Z0',   // linha 29
            'Z0Z0Z0Z3Z4Z4Z4Z4Z4Z4Z4Z3Z0Z0Z0'    // linha 30
          ]
        }
      }
    },
    olhoDir: {
      z: 13,
      niveis: {
        '0': {
          x: 24, y: 22,
          linhas: [
            'Z7A5A4Z7',   // linha 22
            'Z7A5A6Z7',   // linha 23
            'Z7A5A4Z7'    // linha 24
          ]
        }
      }
    },
    olhoEsq: {
      z: 13,
      niveis: {
        '0': {
          x: 31, y: 22,
          linhas: [
            'Z7A5A4Z7',   // linha 22
            'Z7A5A6Z7',   // linha 23
            'Z7A5A4Z7'    // linha 24
          ]
        }
      }
    },
    sobrancelhaDir: {
      z: 13,
      niveis: {
        '0': {
          x: 24, y: 20,
          linhas: [
            'A3A3A3A3'    // linha 20
          ]
        }
      }
    },
    sobrancelhaEsq: {
      z: 13,
      niveis: {
        '0': {
          x: 31, y: 20,
          linhas: [
            'A3A3A3A3'    // linha 20
          ]
        }
      }
    },
    nariz: {
      z: 13,
      niveis: {
        '0': {
          x: 29, y: 25,
          linhas: [
            'Z4',   // linha 25
            'Z3'    // linha 26
          ]
        }
      }
    },
    boca: {
      z: 13,
      niveis: {
        '0': {
          x: 27, y: 28,
          linhas: [
            'A4A4A4A4A4'    // linha 28
          ]
        }
      }
    },
    peito: {
      z: 10,
      niveis: {
        '0': {
          x: 22, y: 31,
          linhas: [
            'Z6Z6Z5Z4Z3Z3Z3Z3Z3Z3Z3Z4Z5Z6Z6',   // linha 31
            'Z0Z5Z5Z5Z4Z4Z4Z4Z4Z4Z4Z5Z5Z5Z0',   // linha 32
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z0',   // linha 33
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z0',   // linha 34
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z0',   // linha 35
            'Z0Z3Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z3Z0',   // linha 36
            'Z0Z3Z4Z5Z5Z5Z5Z4Z5Z5Z5Z5Z4Z3Z0'    // linha 37
          ]
        }
      }
    },
    ombroDir: {
      z: 9,
      niveis: {
        '0': {
          x: 20, y: 32,
          linhas: [
            'Z0Z6Z5',   // linha 32
            'Z6Z5Z5',   // linha 33
            'Z6Z5Z5',   // linha 34
            'Z5Z5Z5'    // linha 35
          ]
        }
      }
    },
    ombroEsq: {
      z: 9,
      niveis: {
        '0': {
          x: 36, y: 32,
          linhas: [
            'Z5Z6Z0',   // linha 32
            'Z5Z5Z6',   // linha 33
            'Z5Z5Z6',   // linha 34
            'Z5Z5Z5'    // linha 35
          ]
        }
      }
    },
    bracoDir: {
      z: 8,
      niveis: {
        '0': {
          x: 19, y: 36,
          linhas: [
            'Z5Z5Z5Z5',   // linha 36
            'Z5Z5Z5Z4',   // linha 37
            'Z5Z5Z4Z3',   // linha 38
            'Z5Z5Z4Z3',   // linha 39
            'Z5Z5Z4Z3'    // linha 40
          ]
        }
      }
    },
    bracoEsq: {
      z: 8,
      niveis: {
        '0': {
          x: 36, y: 36,
          linhas: [
            'Z5Z5Z5Z5',   // linha 36
            'Z4Z5Z5Z5',   // linha 37
            'Z3Z4Z5Z5',   // linha 38
            'Z3Z4Z5Z5',   // linha 39
            'Z3Z4Z5Z5'    // linha 40
          ]
        }
      }
    },
    maoDir: {
      z: 8,
      niveis: {
        '0': {
          x: 19, y: 41,
          linhas: [
            'Z5Z5Z5Z3',   // linha 41
            'Z5Z5Z5Z5',   // linha 42
            'Z5Z5Z3Z5',   // linha 43
            'Z4Z5Z5Z3',   // linha 44
            'Z0Z3Z3Z3'    // linha 45
          ]
        }
      }
    },
    maoEsq: {
      z: 8,
      niveis: {
        '0': {
          x: 36, y: 41,
          linhas: [
            'Z3Z5Z5Z5',   // linha 41
            'Z5Z5Z5Z5',   // linha 42
            'Z5Z3Z5Z5',   // linha 43
            'Z3Z5Z5Z4',   // linha 44
            'Z3Z3Z3Z0'    // linha 45
          ]
        }
      }
    },
    abdomen: {
      z: 7,
      niveis: {
        '0': {
          x: 23, y: 38,
          linhas: [
            'Z0Z3Z4Z4Z4Z4Z5Z4Z4Z4Z4Z3Z0',   // linha 38
            'Z0Z3Z4Z5Z5Z5Z5Z5Z5Z5Z4Z3Z0',   // linha 39
            'Z0Z3Z5Z5Z5Z5Z5Z5Z5Z5Z5Z3Z0',   // linha 40
            'Z0Z3Z5Z5Z5Z5Z5Z5Z5Z5Z5Z3Z0',   // linha 41
            'Z3Z3Z5Z5Z5Z5Z5Z5Z5Z5Z5Z3Z3',   // linha 42
            'Z3Z4Z4Z5Z5Z5Z4Z5Z5Z5Z4Z4Z3'    // linha 43
          ]
        }
      }
    },
    quadril: {
      z: 5,
      niveis: {
        '0': {
          x: 23, y: 44,
          linhas: [
            'Z3Z4Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z3',   // linha 44
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4',   // linha 45
            'Z4Z5Z5Z5Z5Z4Z3Z4Z5Z5Z5Z5Z4'    // linha 46
          ]
        }
      }
    },
    pernaDir: {
      z: 2,
      niveis: {
        '0': {
          x: 23, y: 47,
          linhas: [
            'Z4Z5Z5Z5Z5Z3',   // linha 47
            'Z4Z5Z5Z5Z5Z3',   // linha 48
            'Z4Z5Z5Z5Z5Z3',   // linha 49
            'Z4Z5Z5Z5Z5Z3'    // linha 50
          ]
        }
      }
    },
    pernaEsq: {
      z: 1,
      niveis: {
        '0': {
          x: 30, y: 47,
          linhas: [
            'Z3Z5Z5Z5Z5Z4',   // linha 47
            'Z3Z5Z5Z5Z5Z4',   // linha 48
            'Z3Z5Z5Z5Z5Z4',   // linha 49
            'Z3Z5Z5Z5Z5Z4'    // linha 50
          ]
        }
      }
    },
    peDir: {
      z: 4,
      niveis: {
        '0': {
          x: 22, y: 51,
          linhas: [
            'Z0Z4Z4Z5Z5Z5Z3',   // linha 51
            'Z4Z6Z5Z5Z5Z4Z3',   // linha 52
            'Z4Z4Z4Z4Z4Z4Z3'    // linha 53
          ]
        }
      }
    },
    peEsq: {
      z: 3,
      niveis: {
        '0': {
          x: 30, y: 51,
          linhas: [
            'Z3Z5Z5Z5Z4Z4Z0',   // linha 51
            'Z3Z4Z5Z5Z5Z6Z4',   // linha 52
            'Z3Z4Z4Z4Z4Z4Z4'    // linha 53
          ]
        }
      }
    }
  },

  // ---------------------------------------------------------------- COSTAS RETAS: totalmente de costas
  costasRetas: {
    testa: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 14,
          linhas: [
            'Z0Z0Z0Z0Z6Z6Z6Z6Z6Z6Z6Z0Z0Z0Z0',   // linha 14
            'Z0Z0Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z6Z0Z0',   // linha 15
            'Z0Z6Z6Z6Z6Z5Z5Z5Z5Z5Z6Z6Z6Z6Z0',   // linha 16
            'Z6Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6Z6Z6',   // linha 17
            'Z6Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6Z6',   // linha 18
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6',   // linha 19
            'Z6Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z6'    // linha 20
          ]
        }
      }
    },
    faixaOlhos: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 21,
          linhas: [
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 21
            'Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5',   // linha 22
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4',   // linha 23
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4'    // linha 24
          ]
        }
      }
    },
    orelhas: {
      z: 12.5,
      niveis: {
        '0': {
          x: 20, y: 22,
          linhas: [
            'Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z5',   // linha 22
            'Z5Z5Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z5Z5',   // linha 23
            'Z4Z4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z4',   // linha 24
            'Z0Z4Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z0Z4Z0'    // linha 25
          ]
        }
      }
    },
    bochecha: {
      z: 12,
      niveis: {
        '0': {
          x: 22, y: 25,
          linhas: [
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4',   // linha 25
            'Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4',   // linha 26
            'Z4Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z4',   // linha 27
            'Z0Z4Z4Z4Z4Z5Z5Z5Z5Z5Z4Z4Z4Z4Z0',   // linha 28
            'Z0Z0Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z4Z0Z0',   // linha 29
            'Z0Z0Z0Z3Z3Z4Z4Z4Z4Z4Z3Z3Z0Z0Z0'    // linha 30
          ]
        }
      }
    },
    peito: {
      z: 10,
      niveis: {
        '0': {
          x: 22, y: 31,
          linhas: [
            'Z6Z6Z6Z4Z4Z5Z5Z5Z5Z5Z4Z4Z6Z6Z6',   // linha 31
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z0',   // linha 32
            'Z0Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z0',   // linha 33
            'Z0Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z5Z0',   // linha 34
            'Z0Z5Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z5Z0',   // linha 35
            'Z0Z3Z4Z5Z5Z5Z5Z4Z5Z5Z5Z5Z4Z3Z0',   // linha 36
            'Z0Z3Z4Z5Z5Z5Z5Z4Z5Z5Z5Z5Z4Z3Z0'    // linha 37
          ]
        }
      }
    },
    ombroDir: {
      z: 9,
      niveis: {
        '0': {
          x: 36, y: 32,
          linhas: [
            'Z6Z6Z6Z0',   // linha 32
            'Z5Z5Z6Z6',   // linha 33
            'Z5Z5Z5Z6',   // linha 34
            'Z5Z5Z5Z6'    // linha 35
          ]
        }
      }
    },
    ombroEsq: {
      z: 9,
      niveis: {
        '0': {
          x: 19, y: 32,
          linhas: [
            'Z0Z6Z6Z6',   // linha 32
            'Z6Z6Z5Z5',   // linha 33
            'Z6Z5Z5Z5',   // linha 34
            'Z6Z5Z5Z5'    // linha 35
          ]
        }
      }
    },
    bracoDir: {
      z: 8,
      niveis: {
        '0': {
          x: 36, y: 36,
          linhas: [
            'Z4Z5Z5Z5',   // linha 36
            'Z4Z5Z5Z5',   // linha 37
            'Z3Z4Z5Z5',   // linha 38
            'Z3Z4Z5Z5',   // linha 39
            'Z3Z4Z5Z5'    // linha 40
          ]
        }
      }
    },
    bracoEsq: {
      z: 8,
      niveis: {
        '0': {
          x: 19, y: 36,
          linhas: [
            'Z5Z5Z5Z4',   // linha 36
            'Z5Z5Z5Z4',   // linha 37
            'Z5Z5Z4Z3',   // linha 38
            'Z5Z5Z4Z3',   // linha 39
            'Z5Z5Z4Z3'    // linha 40
          ]
        }
      }
    },
    maoDir: {
      z: 8,
      niveis: {
        '0': {
          x: 36, y: 41,
          linhas: [
            'Z3Z4Z5Z5',   // linha 41
            'Z4Z4Z5Z5',   // linha 42
            'Z4Z4Z5Z5',   // linha 43
            'Z4Z5Z5Z4',   // linha 44
            'Z3Z3Z3Z0'    // linha 45
          ]
        }
      }
    },
    maoEsq: {
      z: 8,
      niveis: {
        '0': {
          x: 19, y: 41,
          linhas: [
            'Z5Z5Z4Z3',   // linha 41
            'Z5Z5Z4Z4',   // linha 42
            'Z5Z5Z4Z4',   // linha 43
            'Z4Z5Z5Z4',   // linha 44
            'Z0Z3Z3Z3'    // linha 45
          ]
        }
      }
    },
    abdomen: {
      z: 7,
      niveis: {
        '0': {
          x: 23, y: 38,
          linhas: [
            'Z0Z3Z4Z5Z5Z5Z4Z5Z5Z5Z4Z3Z0',   // linha 38
            'Z0Z3Z4Z5Z5Z5Z4Z5Z5Z5Z4Z3Z0',   // linha 39
            'Z0Z3Z4Z5Z5Z5Z4Z5Z5Z5Z4Z3Z0',   // linha 40
            'Z0Z3Z4Z5Z5Z5Z4Z5Z5Z5Z4Z3Z0',   // linha 41
            'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3',   // linha 42
            'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3'    // linha 43
          ]
        }
      }
    },
    quadril: {
      z: 5,
      niveis: {
        '0': {
          x: 23, y: 44,
          linhas: [
            'Z3Z4Z5Z5Z5Z5Z5Z5Z5Z5Z5Z4Z3',   // linha 44
            'Z4Z5Z5Z5Z5Z5Z4Z5Z5Z5Z5Z5Z4',   // linha 45
            'Z4Z5Z5Z4Z4Z4Z3Z4Z4Z4Z5Z5Z4'    // linha 46
          ]
        }
      }
    },
    pernaDir: {
      z: 2,
      niveis: {
        '0': {
          x: 30, y: 47,
          linhas: [
            'Z3Z4Z5Z5Z5Z4',   // linha 47
            'Z3Z5Z5Z5Z5Z4',   // linha 48
            'Z3Z5Z5Z5Z5Z4',   // linha 49
            'Z3Z5Z5Z5Z5Z4'    // linha 50
          ]
        }
      }
    },
    pernaEsq: {
      z: 1,
      niveis: {
        '0': {
          x: 23, y: 47,
          linhas: [
            'Z4Z5Z5Z5Z4Z3',   // linha 47
            'Z4Z5Z5Z5Z5Z3',   // linha 48
            'Z4Z5Z5Z5Z5Z3',   // linha 49
            'Z4Z5Z5Z5Z5Z3'    // linha 50
          ]
        }
      }
    },
    peDir: {
      z: 4,
      niveis: {
        '0': {
          x: 30, y: 51,
          linhas: [
            'Z3Z5Z5Z5Z4Z4Z0',   // linha 51
            'Z3Z4Z5Z5Z5Z5Z4',   // linha 52
            'Z3Z4Z4Z4Z4Z4Z4'    // linha 53
          ]
        }
      }
    },
    peEsq: {
      z: 3,
      niveis: {
        '0': {
          x: 22, y: 51,
          linhas: [
            'Z0Z4Z4Z5Z5Z5Z3',   // linha 51
            'Z4Z5Z5Z5Z5Z4Z3',   // linha 52
            'Z4Z4Z4Z4Z4Z4Z3'    // linha 53
          ]
        }
      }
    }
  }
};
