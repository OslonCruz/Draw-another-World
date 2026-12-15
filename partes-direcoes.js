// =============================================================================
// DRAW'ANOTHER WORLD — MAPA DE DIREÇÕES (partes-direcoes.js)
// =============================================================================
/*
  \ SERVE PARA: Dizer, pixel por pixel, PARA ONDE cada parte do corpo está virada. É o "normal map" pintado à mão
  \ (a técnica do vídeo de referência do dono), usado pela luz em 360°: com a luz vindo de um lado, os planos
  \ virados para ela clareiam e os de costas escurecem, sempre o plano inteiro de uma vez (sem ruído).

  \ AS DIREÇÕES (teclado numérico, um dígito por pixel):
  \     7 8 9        7 = cima-esquerda   8 = cima    9 = cima-direita
  \     4 5 6        4 = esquerda        5 = de frente (virado para a tela)   6 = direita
  \     1 2 3        1 = baixo-esquerda  2 = baixo   3 = baixo-direita
  \   0 = sem pixel (igual ao desenho). Esquerda e direita são da TELA aqui (é para onde a superfície aponta na imagem).

  \ COMO PINTAR: em PLANOS, blocos grandes da mesma direção, nada de degradê. Topo da cabeça e dos ombros 8/7/9,
  \ laterais 4 e 6, queixo e partes de baixo 2/1/3, o resto 5.

  \ FORMATO: igual ao de partes-neutras.js. Cada nível tem o mesmo x, y e tamanho de linhas do desenho NEUTRO.
  \ As regras da parte (z, âncoras, prende...) não se repetem: valem as de PARTES.
        nomeDaParte: {
          niveis: { '0': { x: 23, y: 30, linhas: ['0455556', ...] } },
          sexos: { feminino: { niveis: { '0': { ... } } } }
        }
  \ Parte ou nível SEM mapa: a luz não mexe nele (ele fica com a sombra pintada de sempre).

  \ COMO FOI FEITO: rascunho da Arte (09/12), só masculino nível 0, tirado do teste "Mapa de direcoes - Ele".
  \ O dono corrige e pinta os outros níveis no modo Desenvolvedor (chave "Direções" do editor).
*/
const PARTES_DIRECOES = {
  testa: {
    niveis: {
      '0': {
        x: 21, y: 14,
        linhas: [
          '00000778889990000',   // linha 14
          '00007785558999000',   // linha 15
          '00077555555999900',   // linha 16
          '00775555555599990',   // linha 17
          '07755555555556699',   // linha 18
          '04555555555556666',   // linha 19
          '04555555555556666'    // linha 20
        ]
      }
    }
  },
  faixaOlhos: {
    niveis: {
      '0': {
        x: 25, y: 21,
        linhas: [
          '5555555555556',   // linha 21
          '5555555555556',   // linha 22
          '5555555555556',   // linha 23
          '5555555555556'    // linha 24
        ]
      }
    }
  },
  orelhas: {
    niveis: {
      '0': {
        x: 20, y: 20,
        linhas: [
          '07700',   // linha 20
          '75555',   // linha 21
          '45555',   // linha 22
          '45555',   // linha 23
          '15555'    // linha 24
        ]
      }
    }
  },
  bochecha: {
    niveis: {
      '0': {
        x: 21, y: 25,
        linhas: [
          '44555555555555566',   // linha 25
          '04455555555555566',   // linha 26
          '00145555555555333',   // linha 27
          '00011255555553330',   // linha 28
          '00001122555533300',   // linha 29
          '00000122222222000'    // linha 30
        ]
      }
    }
  },
  peito: {
    niveis: {
      '0': {
        x: 23, y: 30,
        linhas: [
          '044122222223000',   // linha 30
          '778888888888990',   // linha 31
          '778888888888899',   // linha 32
          '455555555555556',   // linha 33
          '455555555555556',   // linha 34
          '455555555555556',   // linha 35
          '455555555555556',   // linha 36
          '452222252222256',   // linha 37
          '045555555555560'   // linha 38
        ]
      }
    }
  },
  ombroDir: {
    niveis: {
      '0': {
        x: 20, y: 31,
        linhas: [
          '0077',   // linha 31
          '0777',   // linha 32
          '4564',   // linha 33
          '4564',   // linha 34
          '0564'   // linha 35
        ]
      }
    }
  },
  ombroEsq: {
    niveis: {
      '0': {
        x: 35, y: 31,
        linhas: [
          '990',   // linha 31
          '999',   // linha 32
          '566',   // linha 33
          '566',   // linha 34
          '560'   // linha 35
        ]
      }
    }
  },
  bracoDir: {
    niveis: {
      '0': {
        x: 20, y: 35,
        linhas: [
          '4564',   // linha 35
          '4564',   // linha 36
          '4564',   // linha 37
          '4560',   // linha 38
          '4560',   // linha 39
          '4550'   // linha 40
        ]
      }
    }
  },
  bracoEsq: {
    niveis: {
      '0': {
        x: 36, y: 35,
        linhas: [
          '566',   // linha 35
          '566',   // linha 36
          '566',   // linha 37
          '646',   // linha 38
          '456',   // linha 39
          '456'   // linha 40
        ]
      }
    }
  },
  maoDir: {
    niveis: {
      '0': {
        x: 20, y: 40,
        linhas: [
          '4556',   // linha 40
          '4556',   // linha 41
          '4556',   // linha 42
          '4556',   // linha 43
          '4556',   // linha 44
          '0220'   // linha 45
        ]
      }
    }
  },
  maoEsq: {
    niveis: {
      '0': {
        x: 35, y: 40,
        linhas: [
          '6456',   // linha 40
          '6456',   // linha 41
          '6456',   // linha 42
          '6456',   // linha 43
          '6456',   // linha 44
          '0220'   // linha 45
        ]
      }
    }
  },
  abdomen: {
    niveis: {
      '0': {
        x: 24, y: 38,
        linhas: [
          '455555555555',   // linha 38
          '455555555556',   // linha 39
          '455555555556',   // linha 40
          '455555555556',   // linha 41
          '455555555556',   // linha 42
          '455555555556',   // linha 43
          '455555555556'   // linha 44
        ]
      }
    }
  },
  quadril: {
    niveis: {
      '0': {
        x: 24, y: 44,
        linhas: [
          '055555555550',   // linha 44
          '455555555556',   // linha 45
          '122222222223'   // linha 46
        ]
      }
    }
  },
  pernaDir: {
    niveis: {
      '0': {
        x: 24, y: 46,
        linhas: [
          '122222',   // linha 46
          '455556',   // linha 47
          '455556',   // linha 48
          '455556',   // linha 49
          '455556',   // linha 50
          '455556'   // linha 51
        ]
      }
    }
  },
  pernaEsq: {
    niveis: {
      '0': {
        x: 30, y: 46,
        linhas: [
          '222223',   // linha 46
          '455556',   // linha 47
          '455556',   // linha 48
          '455556',   // linha 49
          '455556',   // linha 50
          '455556'   // linha 51
        ]
      }
    }
  },
  peDir: {
    niveis: {
      '0': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '788889',   // linha 52
          '455556'   // linha 53
        ]
      }
    }
  },
  peEsq: {
    niveis: {
      '0': {
        x: 30, y: 51,
        linhas: [
          '00000000',   // linha 51
          '78888889',   // linha 52
          '45555556'   // linha 53
        ]
      }
    }
  }
};
