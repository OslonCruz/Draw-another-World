// =============================================================================
// DRAW'ANOTHER WORLD — PARTES NEUTRAS (partes-neutras.js)
// =============================================================================
/*
  \ SERVE PARA: O "personagem neutro": o mesmo corpo das PARTES (partes.js), mas SEM a luz pintada.
  \ É a base do futuro motor de luz em 360° (plano em claude/plano-luz-e-cor.md). Por enquanto o motor NÃO usa
  \ este arquivo para desenhar.

  \ COMO FOI FEITO (rascunho automático da Arte, 06/12, a partir da 0-06-007; as PARTES da 0-06-008 são iguais):
  \   - Luz que saiu: o lado esquerdo claro e o direito escuro. Em cada linha da parte, os tons ficaram iguais dos
  \     dois lados: borda 3, depois 4, o meio 5 (partes com menos de 8 pixels na linha: borda 4 e meio 5).
  \   - Estrutura que ficou: o tom 2 (vão entre as pernas, dobras fundas), o umbigo, as marcas do abdômen e do busto,
  \     a separação dos braços e a sombra do queixo no pescoço (linhas 30 e 31 do peito). Cada marca ficou com a mesma
  \     diferença de tom que tinha no desenho original.
  \   - faixaOlhos: feita à mão (olheiras dos dois lados e a ponte do nariz clara).
  \   - Olhos, sobrancelhas, nariz e boca NÃO entram: são áreas de cor com letra, sem luz pintada.
  \   - O dono lapida os pixels depois, direto neste arquivo.

  \ FORMATO: igual ao das PARTES. Cada parte tem os mesmos nomes de nível, x, y e âncoras do desenho original.
  \ As REGRAS da parte (z, prende, pontos, elasticas, comprimentoDe, foraDaAlturaGeral, min, max, cores) NÃO
  \ se repetem aqui: valem as de PARTES. Assim, mudar uma regra num lugar só basta.

        nomeDaParte: {
          niveis: {
            '0': { x: 23, y: 30, ancoras: { 1: [36, 33] }, linhas: ['0433', ...] }   mesmo x, y e âncoras de PARTES
          },
          sexos: { feminino: { niveis: { '0': { ... } } } }   só os níveis femininos que já têm desenho próprio
        }
*/
const PARTES_NEUTRAS = {
  testa: {
    niveis: {
      '-2': {
        x: 21, y: 14,
        linhas: [
          '00000000000000000',   // linha 14
          '00000345555430000',   // linha 15
          '00003455555543000',   // linha 16
          '00034555555554300',   // linha 17
          '00345555555555430',   // linha 18
          '00345555555555430',   // linha 19
          '03455555555555543'    // linha 20
        ]
      },
      '-1': {
        x: 21, y: 14,
        linhas: [
          '00000045555400000',   // linha 14
          '00003455555543000',   // linha 15
          '00034555555554300',   // linha 16
          '00345555555555430',   // linha 17
          '00345555555555430',   // linha 18
          '03455555555555543',   // linha 19
          '03455555555555543'    // linha 20
        ]
      },
      '0': {
        x: 21, y: 14,
        ancoras: { 1: [32, 30] },
        linhas: [
          '00000345555430000',   // linha 14
          '00003455555543000',   // linha 15
          '00034555555554300',   // linha 16
          '00345555555555430',   // linha 17
          '03455555555555543',   // linha 18
          '03455555555555543',   // linha 19
          '03455555555555543'    // linha 20
        ]
      },
      '1': {
        x: 21, y: 14,
        linhas: [
          '00000345555430000',   // linha 14
          '00034555555554300',   // linha 15
          '00345555555555430',   // linha 16
          '03455555555555430',   // linha 17
          '03455555555555543',   // linha 18
          '03455555555555543',   // linha 19
          '03455555555555543'    // linha 20
        ]
      },
      '2': {
        x: 21, y: 14,
        linhas: [
          '00003455555554300',   // linha 14
          '00034555555555430',   // linha 15
          '00345555555555543',   // linha 16
          '03455555555555543',   // linha 17
          '03455555555555543',   // linha 18
          '03455555555555543',   // linha 19
          '03455555555555543'    // linha 20
        ]
      }
    }
  },
  faixaOlhos: {
    niveis: {
      '0': {
        x: 25, y: 21,
        ancoras: { 1: [32, 30], 2: [27, 22], 3: [34, 22], 4: [31, 25], 5: [27, 20], 6: [34, 20] },
        linhas: [
          '5444445544444',   // linha 21
          '5444445544444',   // linha 22
          '5444445544444',   // linha 23
          '5544445544445'    // linha 24
        ]
      }
    }
  },
  orelhas: {
    niveis: {
      '-2': {
        x: 21, y: 20,
        linhas: [
          '0440',   // linha 20
          '0354',   // linha 21
          '4554',   // linha 22
          '4554',   // linha 23
          '4554'    // linha 24
        ]
      },
      '-1': {
        x: 21, y: 20,
        linhas: [
          '0400',   // linha 20
          '4454',   // linha 21
          '4554',   // linha 22
          '4554',   // linha 23
          '4554'    // linha 24
        ]
      },
      '0': {
        x: 20, y: 20,
        ancoras: { 1: [32, 30] },
        linhas: [
          '04400',   // linha 20
          '45554',   // linha 21
          '45554',   // linha 22
          '45554',   // linha 23
          '45554'    // linha 24
        ]
      },
      '1': {
        x: 19, y: 20,
        linhas: [
          '045400',   // linha 20
          '455554',   // linha 21
          '455554',   // linha 22
          '455554',   // linha 23
          '045554'    // linha 24
        ]
      },
      '2': {
        x: 19, y: 19,
        linhas: [
          '045400',   // linha 19
          '455540',   // linha 20
          '455554',   // linha 21
          '455554',   // linha 22
          '455554',   // linha 23
          '045554'    // linha 24
        ]
      }
    }
  },
  bochecha: {
    niveis: {
      '-2': {
        x: 21, y: 25,
        linhas: [
          '34555555555555543',   // linha 25
          '00345555555555430',   // linha 26
          '00034555555554300',   // linha 27
          '00003455555543000',   // linha 28
          '00000345555430000',   // linha 29
          '00000045555400000'    // linha 30
        ]
      },
      '-1': {
        x: 21, y: 25,
        linhas: [
          '34555555555555543',   // linha 25
          '00345555555555543',   // linha 26
          '00034555555555430',   // linha 27
          '00003455555554300',   // linha 28
          '00000345555543000',   // linha 29
          '00000045555540000'    // linha 30
        ]
      },
      '0': {
        x: 21, y: 25,
        ancoras: { 1: [32, 28], 2: [32, 30] },
        linhas: [
          '34555555555555543',   // linha 25
          '03455555555555543',   // linha 26
          '00345555555555543',   // linha 27
          '00034555555555430',   // linha 28
          '00003455555554300',   // linha 29
          '00000345555543000'    // linha 30
        ]
      },
      '1': {
        x: 20, y: 25,
        linhas: [
          '034555555555555543',   // linha 25
          '034555555555555543',   // linha 26
          '003455555555555543',   // linha 27
          '003455555555555543',   // linha 28
          '000345555555555430',   // linha 29
          '000034555555554300'    // linha 30
        ]
      },
      '2': {
        x: 20, y: 25,
        linhas: [
          '3455555555555555543',   // linha 25
          '3455555555555555543',   // linha 26
          '3455555555555555543',   // linha 27
          '0345555555555555543',   // linha 28
          '0034555555555555430',   // linha 29
          '0000345555555554300'    // linha 30
        ]
      }
    }
  },
  peito: {
    niveis: {
      '-2': {
        x: 24, y: 30,
        ancoras: { 1: [35, 33], 2: [24, 33] },
        linhas: [
          '003333333300',   // linha 30
          '034333333330',   // linha 31
          '034555555430',   // linha 32
          '345555555543',   // linha 33
          '345555555543',   // linha 34
          '345555555543',   // linha 35
          '345555555543',   // linha 36
          '034555545542',   // linha 37
          '003455555542'    // linha 38
        ]
      },
      '-1': {
        x: 24, y: 30,
        ancoras: { 1: [36, 33], 2: [24, 33] },
        linhas: [
          '0333333333000',   // linha 30
          '3453333333330',   // linha 31
          '3455555555543',   // linha 32
          '3455555555543',   // linha 33
          '3455555555543',   // linha 34
          '3455555555543',   // linha 35
          '3455555555543',   // linha 36
          '3455555455542',   // linha 37
          '0345555555420'    // linha 38
        ]
      },
      '0': {
        x: 23, y: 30,
        ancoras: { 1: [36, 33], 2: [23, 33], 3: [32, 30], 4: [32, 38] },
        linhas: [
          '033333333333000',   // linha 30
          '345533333335330',   // linha 31
          '345555555555543',   // linha 32
          '345555555555543',   // linha 33
          '345555555555543',   // linha 34
          '345555555555543',   // linha 35
          '345555555555543',   // linha 36
          '345555554555542',   // linha 37
          '034555555555420'    // linha 38
        ]
      },
      '1': {
        x: 22, y: 30,
        ancoras: { 1: [37, 33], 2: [22, 33] },
        linhas: [
          '03433333333333000',   // linha 30
          '34555333333353300',   // linha 31
          '34555555555555430',   // linha 32
          '34555555555555543',   // linha 33
          '34555555555555543',   // linha 34
          '34555555555555543',   // linha 35
          '34555555555555543',   // linha 36
          '34555555545555542',   // linha 37
          '03455555555555420'    // linha 38
        ]
      },
      '2': {
        x: 21, y: 29,
        ancoras: { 1: [37, 33], 2: [21, 33] },
        linhas: [
          '000333333333330000',   // linha 29
          '034533333333333300',   // linha 30
          '345555333333355330',   // linha 31
          '345555555555555543',   // linha 32
          '345555555555555543',   // linha 33
          '345555555555555543',   // linha 34
          '345555555555555543',   // linha 35
          '345555555545555543',   // linha 36
          '345555555545555542',   // linha 37
          '034555555555555420'    // linha 38
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 24, y: 30,
        ancoras: { 1: [36, 33], 2: [24, 33], 3: [32, 30], 4: [32, 38] },
        linhas: [
          '333333333330000',   // linha 30
          '345333333533000',   // linha 31
          '345555555555430',   // linha 32
          '345555555555430',   // linha 33
          '345555545555543',   // linha 34
          '345555545555543',   // linha 35
          '335555545555543',   // linha 36
          '344333555445542',   // linha 37
          '034555555554200'    // linha 38
        ]
      }
    } } }
  },
  ombroDir: {
    niveis: {
      '-2': {
        x: 21, y: 32,
        linhas: [
          '004',   // linha 32
          '044',   // linha 33
          '454',   // linha 34
          '454',   // linha 35
          '454'    // linha 36
        ]
      },
      '-1': {
        x: 20, y: 31,
        linhas: [
          '0004',   // linha 31
          '0044',   // linha 32
          '0454',   // linha 33
          '4554',   // linha 34
          '0454'    // linha 35
        ]
      },
      '0': {
        x: 20, y: 31,
        ancoras: { 1: [21, 35], 2: [23, 33] },
        linhas: [
          '0044',   // linha 31
          '0454',   // linha 32
          '4554',   // linha 33
          '4554',   // linha 34
          '0454'    // linha 35
        ]
      },
      '1': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          '00454',   // linha 31
          '04554',   // linha 32
          '45554',   // linha 33
          '45554',   // linha 34
          '04554'    // linha 35
        ]
      },
      '2': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          '04554',   // linha 31
          '45554',   // linha 32
          '45554',   // linha 33
          '45554',   // linha 34
          '04554'    // linha 35
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 21, y: 31,
        ancoras: { 1: [22, 35], 2: [24, 33] },
        linhas: [
          '004',   // linha 31
          '044',   // linha 32
          '454',   // linha 33
          '454',   // linha 34
          '044'    // linha 35
        ]
      }
    } } }
  },
  ombroEsq: {
    niveis: {
      '-2': {
        x: 35, y: 32,
        linhas: [
          '400',   // linha 32
          '440',   // linha 33
          '440',   // linha 34
          '440'    // linha 35
        ]
      },
      '-1': {
        x: 35, y: 31,
        linhas: [
          '400',   // linha 31
          '440',   // linha 32
          '454',   // linha 33
          '454',   // linha 34
          '440'    // linha 35
        ]
      },
      '0': {
        x: 35, y: 31,
        ancoras: { 1: [36, 35], 2: [35, 33] },
        linhas: [
          '440',   // linha 31
          '454',   // linha 32
          '454',   // linha 33
          '454',   // linha 34
          '440'    // linha 35
        ]
      },
      '1': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          '4400',   // linha 31
          '4540',   // linha 32
          '4554',   // linha 33
          '4554',   // linha 34
          '4540'    // linha 35
        ]
      },
      '2': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          '4540',   // linha 31
          '4554',   // linha 32
          '4554',   // linha 33
          '4554',   // linha 34
          '4540'    // linha 35
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 35, y: 31,
        ancoras: { 1: [36, 35], 2: [35, 33] },
        linhas: [
          '44',   // linha 31
          '44',   // linha 32
          '44',   // linha 33
          '44',   // linha 34
          '44'    // linha 35
        ]
      }
    } } }
  },
  bracoDir: {
    niveis: {
      '-2': {
        x: 20, y: 35,
        ancoras: { 1: [20, 35], 2: [20, 40] },
        linhas: [
          '454',   // linha 35
          '454',   // linha 36
          '354',   // linha 37
          '430',   // linha 38
          '440',   // linha 39
          '440'    // linha 40
        ]
      },
      '-1': {
        x: 20, y: 35,
        linhas: [
          '4554',   // linha 35
          '4554',   // linha 36
          '4554',   // linha 37
          '0430',   // linha 38
          '0440',   // linha 39
          '0440'    // linha 40
        ]
      },
      '0': {
        x: 20, y: 35,
        ancoras: { 1: [21, 35], 2: [21, 40] },
        linhas: [
          '4554',   // linha 35
          '4554',   // linha 36
          '3554',   // linha 37
          '4530',   // linha 38
          '4540',   // linha 39
          '4540'    // linha 40
        ]
      },
      '1': {
        x: 20, y: 35,
        linhas: [
          '4554',   // linha 35
          '4554',   // linha 36
          '4554',   // linha 37
          '4444',   // linha 38
          '4540',   // linha 39
          '4540'    // linha 40
        ]
      },
      '2': {
        x: 19, y: 34,
        linhas: [
          '04400',   // linha 34
          '45554',   // linha 35
          '45554',   // linha 36
          '45554',   // linha 37
          '03444',   // linha 38
          '04540',   // linha 39
          '04540'    // linha 40
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 21, y: 35,
        ancoras: { 1: [22, 35], 2: [22, 40] },
        linhas: [
          '454',   // linha 35
          '454',   // linha 36
          '353',   // linha 37
          '454',   // linha 38
          '454',   // linha 39
          '454'    // linha 40
        ]
      }
    } } }
  },
  bracoEsq: {
    niveis: {
      '-2': {
        x: 36, y: 35,
        linhas: [
          '44',   // linha 35
          '44',   // linha 36
          '43',   // linha 37
          '44',   // linha 38
          '44',   // linha 39
          '44'    // linha 40
        ]
      },
      '-1': {
        x: 36, y: 35,
        linhas: [
          '454',   // linha 35
          '454',   // linha 36
          '230',   // linha 37
          '440',   // linha 38
          '440',   // linha 39
          '440'    // linha 40
        ]
      },
      '0': {
        x: 36, y: 35,
        ancoras: { 1: [37, 35], 2: [37, 40] },
        linhas: [
          '454',   // linha 35
          '454',   // linha 36
          '244',   // linha 37
          '454',   // linha 38
          '454',   // linha 39
          '454'    // linha 40
        ]
      },
      '1': {
        x: 36, y: 35,
        linhas: [
          '454',   // linha 35
          '454',   // linha 36
          '454',   // linha 37
          '244',   // linha 38
          '454',   // linha 39
          '454'    // linha 40
        ]
      },
      '2': {
        x: 36, y: 34,
        linhas: [
          '00400',   // linha 34
          '45540',   // linha 35
          '45540',   // linha 36
          '45540',   // linha 37
          '24300',   // linha 38
          '45400',   // linha 39
          '45400'    // linha 40
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 36, y: 35,
        ancoras: { 1: [37, 35], 2: [37, 40] },
        linhas: [
          '44',   // linha 35
          '44',   // linha 36
          '23',   // linha 37
          '44',   // linha 38
          '44',   // linha 39
          '44'    // linha 40
        ]
      }
    } } }
  },
  maoDir: {
    niveis: {
      '0': {
        x: 20, y: 40,
        ancoras: { 1: [21, 40] },
        linhas: [
          '4554',   // linha 40
          '4554',   // linha 41
          '4454',   // linha 42
          '4454',   // linha 43
          '4544',   // linha 44
          '0440'    // linha 45
        ]
      }
    }
  },
  maoEsq: {
    niveis: {
      '0': {
        x: 35, y: 40,
        ancoras: { 1: [37, 40] },
        linhas: [
          '4554',   // linha 40
          '4554',   // linha 41
          '4544',   // linha 42
          '4544',   // linha 43
          '4454',   // linha 44
          '0440'    // linha 45
        ]
      }
    }
  },
  abdomen: {
    niveis: {
      '-2': {
        x: 25, y: 38,
        linhas: [
          '34555555543',   // linha 38
          '34555555430',   // linha 39
          '03454443300',   // linha 40
          '03455554300',   // linha 41
          '03454443300',   // linha 42
          '03455554300',   // linha 43
          '00045554000'    // linha 44
        ]
      },
      '-1': {
        x: 24, y: 38,
        linhas: [
          '034555555543',   // linha 38
          '034555555430',   // linha 39
          '034544444330',   // linha 40
          '034555555430',   // linha 41
          '034554444430',   // linha 42
          '034555555430',   // linha 43
          '000045555400'    // linha 44
        ]
      },
      '0': {
        x: 24, y: 38,
        ancoras: { 1: [32, 38], 2: [32, 45] },
        linhas: [
          '345555555543',   // linha 38
          '345555555543',   // linha 39
          '345544444443',   // linha 40
          '345555555543',   // linha 41
          '345554444543',   // linha 42
          '345555555543',   // linha 43
          '345555555543'    // linha 44
        ]
      },
      '1': {
        x: 22, y: 38,
        linhas: [
          '0345555555554300',   // linha 38
          '0245555555555420',   // linha 39
          '3455555555555542',   // linha 40
          '3455555555555542',   // linha 41
          '3455555555555542',   // linha 42
          '3455555554555542',   // linha 43
          '3455555555555542',   // linha 44
          '0345555555555420'    // linha 45
        ]
      },
      '2': {
        x: 21, y: 38,
        linhas: [
          '003455555555555420',   // linha 38
          '034555555555555542',   // linha 39
          '345555555555555543',   // linha 40
          '345555555555555543',   // linha 41
          '345555555555555543',   // linha 42
          '345555555545555543',   // linha 43
          '345555555555555542',   // linha 44
          '034555555555555420',   // linha 45
          '003455555555554200'    // linha 46
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 24, y: 38,
        ancoras: { 1: [32, 38], 2: [32, 45] },
        linhas: [
          '345555555543',   // linha 38
          '034555555430',   // linha 39
          '003455554300',   // linha 40
          '003455554300',   // linha 41
          '003455534300',   // linha 42
          '034555555430',   // linha 43
          '345555555543'    // linha 44
        ]
      }
    } } }
  },
  quadril: {
    niveis: {
      '-2': {
        x: 25, y: 44,
        linhas: [
          '0345555430',   // linha 44
          '3455555542',   // linha 45
          '3455555543'    // linha 46
        ]
      },
      '-1': {
        x: 24, y: 44,
        linhas: [
          '034555555430',   // linha 44
          '345455555442',   // linha 45
          '345555555543'    // linha 46
        ]
      },
      '0': {
        x: 24, y: 44,
        ancoras: { 1: [32, 45], 2: [32, 46] },
        linhas: [
          '034555555430',   // linha 44
          '345555555543',   // linha 45
          '345555555543'    // linha 46
        ]
      },
      '1': {
        x: 23, y: 43,
        linhas: [
          '0340000000420',   // linha 43
          '3455555555542',   // linha 44
          '3455555555542',   // linha 45
          '3455555555543'    // linha 46
        ]
      },
      '2': {
        x: 22, y: 41,
        linhas: [
          '003400000004200',   // linha 41
          '034500000005420',   // linha 42
          '345555555555542',   // linha 43
          '345555555555542',   // linha 44
          '345555555555542',   // linha 45
          '034555555555420'    // linha 46
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 22, y: 44,
        ancoras: { 1: [32, 45], 2: [32, 46] },
        linhas: [
          '0345555555555430',   // linha 44
          '3455555555555543',   // linha 45
          '3455555555555543'    // linha 46
        ]
      }
    } } }
  },
  pernaDir: {
    niveis: {
      '-2': {
        x: 25, y: 46,
        linhas: [
          '45554',   // linha 46
          '45554',   // linha 47
          '45540',   // linha 48
          '45540',   // linha 49
          '45540',   // linha 50
          '45540'    // linha 51
        ]
      },
      '-1': {
        x: 24, y: 46,
        linhas: [
          '455554',   // linha 46
          '455554',   // linha 47
          '455540',   // linha 48
          '455540',   // linha 49
          '455540',   // linha 50
          '455540'    // linha 51
        ]
      },
      '0': {
        x: 24, y: 46,
        ancoras: { 1: [32, 46] },
        linhas: [
          '455554',   // linha 46
          '455554',   // linha 47
          '455554',   // linha 48
          '455554',   // linha 49
          '455554',   // linha 50
          '455554'    // linha 51
        ]
      },
      '1': {
        x: 23, y: 46,
        linhas: [
          '4555554',   // linha 46
          '4555554',   // linha 47
          '4555554',   // linha 48
          '4555554',   // linha 49
          '0455554',   // linha 50
          '0455554'    // linha 51
        ]
      },
      '2': {
        x: 22, y: 46,
        linhas: [
          '04555554',   // linha 46
          '34555543',   // linha 47
          '34555543',   // linha 48
          '03455553',   // linha 49
          '04555554',   // linha 50
          '04555554'    // linha 51
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 23, y: 46,
        ancoras: { 1: [32, 46] },
        linhas: [
          '4555554',   // linha 46
          '4555554',   // linha 47
          '0455554',   // linha 48
          '0455554',   // linha 49
          '0045554',   // linha 50
          '0045554'    // linha 51
        ]
      }
    } } }
  },
  pernaEsq: {
    niveis: {
      '-2': {
        x: 30, y: 46,
        linhas: [
          '455540',   // linha 46
          '455540',   // linha 47
          '045540',   // linha 48
          '025540',   // linha 49
          '025540',   // linha 50
          '025554'    // linha 51
        ]
      },
      '-1': {
        x: 30, y: 46,
        linhas: [
          '455540',   // linha 46
          '455540',   // linha 47
          '455540',   // linha 48
          '255540',   // linha 49
          '255540',   // linha 50
          '255554'    // linha 51
        ]
      },
      '0': {
        x: 30, y: 46,
        linhas: [
          '455554',   // linha 46
          '455554',   // linha 47
          '455554',   // linha 48
          '255554',   // linha 49
          '255554',   // linha 50
          '255554'    // linha 51
        ]
      },
      '1': {
        x: 30, y: 46,
        linhas: [
          '4555552',   // linha 46
          '4555554',   // linha 47
          '4555554',   // linha 48
          '2455552',   // linha 49
          '2555540',   // linha 50
          '2555540'    // linha 51
        ]
      },
      '2': {
        x: 30, y: 46,
        linhas: [
          '45555540',   // linha 46
          '34555543',   // linha 47
          '34555543',   // linha 48
          '24555540',   // linha 49
          '25555540',   // linha 50
          '25555400'    // linha 51
        ]
      }
    },
    sexos: { feminino: { niveis: {
      '0': {
        x: 30, y: 46,
        linhas: [
          '4555554',   // linha 46
          '4555554',   // linha 47
          '4555540',   // linha 48
          '2555400',   // linha 49
          '2555400',   // linha 50
          '2555400'    // linha 51
        ]
      }
    } } }
  },
  peDir: {
    niveis: {
      '-2': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '045540',   // linha 52
          '045440'    // linha 53
        ]
      },
      '-1': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '455540',   // linha 52
          '455440'    // linha 53
        ]
      },
      '0': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '455554',   // linha 52
          '455454'    // linha 53
        ]
      },
      '1': {
        x: 23, y: 51,
        linhas: [
          '0000000',   // linha 51
          '4555554',   // linha 52
          '4555454'    // linha 53
        ]
      }
    }
  },
  peEsq: {
    niveis: {
      '-2': {
        x: 30, y: 51,
        linhas: [
          '000000',   // linha 51
          '455554',   // linha 52
          '455544'    // linha 53
        ]
      },
      '-1': {
        x: 30, y: 51,
        linhas: [
          '0000000',   // linha 51
          '4555554',   // linha 52
          '4555544'    // linha 53
        ]
      },
      '0': {
        x: 30, y: 51,
        linhas: [
          '00000000',   // linha 51
          '34555543',   // linha 52
          '34555443'    // linha 53
        ]
      },
      '1': {
        x: 30, y: 51,
        linhas: [
          '000000000',   // linha 51
          '345555543',   // linha 52
          '345555443'    // linha 53
        ]
      }
    }
  },
};
