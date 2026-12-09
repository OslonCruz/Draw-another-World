// =============================================================================
// DRAW'ANOTHER WORLD — OS DESENHOS DAS PARTES DO CORPO (partes.js)
// =============================================================================
/*
  \ Este arquivo só guarda DADOS: a lista PARTES, com os desenhos ORIGINAIS de cada parte do corpo e da cabeça
  \ (masculino e, em 'sexos.feminino', o feminino). Quem monta, pinta e liga as partes é o script.js.
  \ Ele é carregado ANTES do itens.js e do script.js (veja o index.html): os dois usam a lista PARTES assim que começam.

  \ POR QUE UM ARQUIVO SÓ PARA OS DESENHOS (decisão 48 do painel do projeto):
  \   a frente Arte trabalha aqui (e no arquivo neutro, partes-neutras.js), e a frente Código no script.js,
  \   sem uma atropelar a outra no GitHub.

  \ 🔒 REGRA DE OURO (decisão 28): nenhum pixel deste arquivo muda sem a autorização do dono do projeto.
  \    Quem quiser mudar um desenho mostra antes (antes x depois, em captura de tela) e só grava com o "sim" dele.

  \ ESQUERDA E DIREITA são sempre do CORPO do personagem (como se você fosse ele), não da imagem:
  \   o braço DIREITO (bracoDir) é o que fica mais à ESQUERDA da tela. Vale para todas as partes em par
  \   (ombros, braços, mãos, pernas, pés, olhos e sobrancelhas).
*/

/*
  \ AS PARTES DO CORPO. Cada parte é uma "figurinha" escrita com UM TOM POR PIXEL (0 a 7, da PALETA), com uma LETRA opcional na frente (ex.: A4) para usar a cor de uma área escolhida pelo usuário.
  \ Formato de uma parte (só 'z' e 'niveis' são obrigatórios):

        nomeDaParte: {
          z: 10,                      ordem de empilhamento: maior z = desenhado por cima.
          niveis: {                   um desenho para cada nível. O nível '0' é obrigatório.
            '0': {
              x: 23, y: 30,           onde fica o canto de cima à esquerda do desenho no plano 64x64.
              ancoras: { 1: [36, 33] },  (opcional) onde fica cada âncora neste nível. Nível sem a âncora usa a do '0'.
              linhas: ['0433', ...]   o desenho, uma linha de texto por linha de pixels.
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
                        padrao: '#5b86c7',        (ex.: 'A4') usa o tom 4 da cor da área A; o pixel SEM letra (ex.: '4') usa o tom 4 da PELE.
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
          estilos: { liso: {                 (opcional) ESTILOS: desenhos alternativos do MESMO tamanho (ex.: abdômen liso ou sarado).
            rotulo: 'Liso',                    O usuário escolhe o tamanho (nível) e o estilo separados. Cada estilo tem 'niveis'
            niveis: { '0': { x, y, linhas } }, (e, se quiser, 'sexos'), no mesmo formato da parte. Nível que o estilo não desenhou
          } }                                  mostra o desenho natural daquele nível. Só nos grupos com 'estilo' (script.js, GRUPOS).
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
    z: 11.5,
    pontos: { 1: 'peito' },   // onde a cabeça se encaixa no peito (a âncora 'cabeca' do peito)
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    elasticas: { linhas: [20], menos: [20, 19] },          // o comprimento da testa repete (ou tira) a linha 20, na redução '-2' tira a linha 20 depois a 19.
    foraDaAlturaGeral: true,              // a altura do corpo não estica a testa; ela tem o seu próprio 'Comprimento'
    niveis: {
      '-2': {
        x: 21, y: 14,
        linhas: [
          '00000000000000000',   // linha 14
          '00000666644430000',   // linha 15
          '00006655555443000',   // linha 16
          '00066555555544300',   // linha 17
          '00665555555554430',   // linha 18
          '00655555555554430',   // linha 19
          '06555555555554443'    // linha 20
        ]
      },
      '-1': {
        x: 21, y: 14,
        linhas: [
          '00000066644300000',   // linha 14
          '00006665554443000',   // linha 15
          '00066555555444300',   // linha 16
          '00665555555544430',   // linha 17
          '00655555555554430',   // linha 18
          '06655555555554443',   // linha 19
          '06555555555554443'    // linha 20
        ]
      },
      '0': {
        x: 21, y: 14,
        ancoras: { 1: [32, 30] },
        linhas: [
          '00000666644430000',   // linha 14
          '00006665554443000',   // linha 15
          '00066555555444300',   // linha 16
          '00665555555544430',   // linha 17
          '06655555555554443',   // linha 18
          '06555555555554443',   // linha 19
          '06555555555554443'    // linha 20
        ]
      },
      '1': {
        x: 21, y: 14,
        linhas: [
          '00000666644330000',   // linha 14
          '00066655554443300',   // linha 15
          '00665555555444330',   // linha 16
          '06655555555544430',   // linha 17
          '06555555555554443',   // linha 18
          '06555555555554443',   // linha 19
          '06555555555554443'    // linha 20
        ]
      },
      '2': {
        x: 21, y: 14,
        linhas: [
          '00006666644433300',   // linha 14
          '00066555554444330',   // linha 15
          '00665555555444433',   // linha 16
          '06655555555544443',   // linha 17
          '06555555555554443',   // linha 18
          '06555555555554443',   // linha 19
          '06555555555554443'    // linha 20
        ]
      }
    }
  },

  faixaOlhos: {
    // As 4 linhas (21 a 24) onde ficarão os olhos. Desenho único por enquanto (por isso min e max = 0).
    z: 11, min: 0, max: 0,
    pontos: { 1: 'peito', 2: 'olhoDir', 3: 'olhoEsq', 4: 'nariz', 5: 'sobrancelhaDir', 6: 'sobrancelhaEsq' },   // 1 = onde ela se encaixa no peito; 2 a 6 = onde os olhos, o nariz e as sobrancelhas se encaixam nela
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    niveis: {
      '0': {
        x: 25, y: 21,
        ancoras: { 1: [32, 30], 2: [27, 22], 3: [34, 22], 4: [31, 25], 5: [27, 20], 6: [34, 20] },
        linhas: [
          '5444445543333',   // linha 21
          '5444445543333',   // linha 22
          '5444445543333',   // linha 23
          '5544445543343'    // linha 24
        ]
      }
    }
  },

  orelhas: {
    // A orelha, do lado esquerdo da faixa dos olhos (linhas 21 a 24). Os níveis -1 e 0 ainda são iguais.
    z: 12,
    pontos: { 1: 'peito' },   // onde a cabeça se encaixa no peito (a âncora 'cabeca' do peito)
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    niveis: {
      '-2': {
        x: 21, y: 20,
        linhas: [
          '0550',   // linha 20
          '0465',   // linha 21
          '4655',   // linha 22
          '6555',   // linha 23
          '5555'    // linha 24
        ]
      },
      '-1': {
        x: 21, y: 20,
        linhas: [
          '0600',   // linha 20
          '6565',   // linha 21
          '6555',   // linha 22
          '6555',   // linha 23
          '5555'    // linha 24
        ]
      },
      '0': {
        x: 20, y: 20,
        ancoras: { 1: [32, 30] },
        linhas: [
          '06600',   // linha 20
          '65565',   // linha 21
          '65555',   // linha 22
          '65555',   // linha 23
          '55555'    // linha 24
        ]
      },
      '1': {
        x: 19, y: 20,
        linhas: [
          '066600',   // linha 20
          '665565',   // linha 21
          '655555',   // linha 22
          '655555',   // linha 23
          '055555'    // linha 24
        ]
      },
      '2': {
        x: 19, y: 19,
        linhas: [
          '066600',   // linha 19
          '665560',   // linha 20
          '655565',   // linha 21
          '655555',   // linha 22
          '655555',   // linha 23
          '055555'    // linha 24
        ]
      }
    }
  },

  bochecha: {
    // A cabeça abaixo dos olhos (linhas 25 a 30). Magro (-2) a cheio (+2); o queixo fica sempre na linha 30.
    z: 12,
    pontos: { 1: 'boca', 2: 'peito' },   // 'boca': para onde o risquinho do balão de fala aponta. 'peito': onde a cabeça se encaixa no peito
    prende: { em: 'peito', ponto: 'cabeca', meu: 'peito' },
    niveis: {
      '-2': {
        x: 21, y: 25,
        linhas: [
          '45555555555554443',   // linha 25
          '00445555555554430',   // linha 26
          '00034455555554300',   // linha 27
          '00003345555543000',   // linha 28
          '00000333455430000',   // linha 29
          '00000033344300000'    // linha 30
        ]
      },
      '-1': {
        x: 21, y: 25,
        linhas: [
          '45555555555554443',   // linha 25
          '00455555555554443',   // linha 26
          '00045555555554430',   // linha 27
          '00004455555544300',   // linha 28
          '00000345555443000',   // linha 29
          '00000033444330000'    // linha 30
        ]
      },
      '0': {
        x: 21, y: 25,
        ancoras: { 1: [32, 28], 2: [32, 30] },   // boca
        linhas: [
          '45555555555554443',   // linha 25
          '04555555555554443',   // linha 26
          '00455555555554443',   // linha 27
          '00044555555544430',   // linha 28
          '00004455555444300',   // linha 29
          '00000334444433000'    // linha 30
        ]
      },
      '1': {
        x: 20, y: 25,
        linhas: [
          '045555555555554443',   // linha 25
          '045555555555554443',   // linha 26
          '004555555555554443',   // linha 27
          '004555555555544443',   // linha 28
          '000444555555444430',   // linha 29
          '000043344444443300'    // linha 30
        ]
      },
      '2': {
        x: 20, y: 25,
        linhas: [
          '4555555555555544443',   // linha 25
          '4555555555555544443',   // linha 26
          '4555555555555544443',   // linha 27
          '0455555555555444443',   // linha 28
          '0044455555554444330',   // linha 29
          '0000433444444433300'    // linha 30
        ]
      }
    }
  },

  // ---------------------------------------------------------------- TRONCO
  // ---------- O ROSTO (grupo Rosto) ----------
  // As partes do rosto ficam por cima da cabeça (z 13) e se encaixam por ÂNCORAS: olhos, sobrancelhas e nariz na faixaOlhos; a boca na bochecha (âncora 'boca'). Os formatos são níveis, como nas outras partes; o nível 0 é o padrão.
  // Pixel SEM letra (ex.: 4) = tom da pele. Pixel COM letra (ex.: A4) = tom da cor que o usuário escolhe para a área A (íris, pelos, lábios).
  // O nariz não usa letras: é só pele. No olho, o branco (7) e a pupila (1) ficam sem letra.
  olhoDir: {
    // Olho esquerdo (o lado esquerdo da tela). -2 = fechado, 0 = normal, +2 = arregalado.
    z: 13,
    cores: { A: { rotulo: 'Íris', padrao: '#5b86c7', opcoes: ['#5b86c7', '#3f6f3a', '#7a4a21', '#8a8f96', '#c08a2b', '#7a4fb0', '#2b2b2b'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels sem letra seguem a pele
    etiquetas: ['olho', 'olhos', 'rosto', 'íris'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'olhoDir' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'olhoDir', meu: 'faixaOlhos' },
    niveis: {
      '-3': { // fechado
        x: 27, y: 23,
        linhas: [
          '2222'
        ]
      },
      '-2': { // sonolento
        x: 27, y: 22,
        linhas: [
          '2222',
          '7A5A67'
        ]
      },
      '-1': { // normal
        x: 27, y: 22,
        linhas: [
          '2222',
          '7A5A67',
          '7A5A47'
        ]
      },
      '0': { // aberto
        x: 27, y: 22,
        ancoras: { 1: [27, 22] },
        linhas: [
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      },
      '1': { // grande
        x: 27, y: 21,
        linhas: [
          '2222',
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      },
      '2': { // arregalado
        x: 27, y: 21,
        linhas: [
          '2772',
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      }
    }
  },
  olhoEsq: {
    // Olho direito. Mesmos formatos do esquerdo.
    z: 13,
    cores: { A: { rotulo: 'Íris', padrao: '#5b86c7', opcoes: ['#5b86c7', '#3f6f3a', '#7a4a21', '#8a8f96', '#c08a2b', '#7a4fb0', '#2b2b2b'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels sem letra seguem a pele
    etiquetas: ['olho', 'olhos', 'rosto', 'íris'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'olhoEsq' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'olhoEsq', meu: 'faixaOlhos' },
    niveis: {
      '-3': { // fechado
        x: 33, y: 23,
        linhas: [
          '2222'
        ]
      },
      '-2': { // sonolento
        x: 33, y: 22,
        linhas: [
          '2222',
          '7A5A67'
        ]
      },
      '-1': { // normal
        x: 33, y: 22,
        linhas: [
          '2222',
          '7A5A67',
          '7A5A47'
        ]
      },
      '0': { // aberto
        x: 33, y: 22,
        ancoras: { 1: [34, 22] },
        linhas: [
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      },
      '1': { // grande
        x: 33, y: 21,
        linhas: [
          '2222',
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      },
      '2': { // arregalado
        x: 33, y: 21,
        linhas: [
          '2772',
          '7A5A47',
          '7A5A67',
          '7A5A47'
        ]
      }
    }
  },
  sobrancelhaDir: {
    // Sobrancelha esquerda. -2 = brava, 0 = reta, +1 = levantada, +2 = preocupada.
    z: 13,
    cores: { A: { rotulo: 'Pelos', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#111111', '#7a4a21', '#c9a14a', '#a8421f', '#9aa0a6'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels sem letra seguem a pele
    etiquetas: ['sobrancelha', 'sobrancelhas', 'rosto', 'expressão'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'sobrancelhaDir' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'sobrancelhaDir', meu: 'faixaOlhos' },
    niveis: {
      '-2': {
        x: 27, y: 19,
        linhas: [
          'A3A300',
          '0A3A3A3'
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
          '00A3A3',
          'A3A300'
        ]
      }
    }
  },
  sobrancelhaEsq: {
    // Sobrancelha direita (os ângulos são o espelho da esquerda).
    z: 13,
    cores: { A: { rotulo: 'Pelos', padrao: '#3b2a1e', opcoes: ['#3b2a1e', '#111111', '#7a4a21', '#c9a14a', '#a8421f', '#9aa0a6'] } },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels sem letra seguem a pele
    etiquetas: ['sobrancelha', 'sobrancelhas', 'rosto', 'expressão'],
    pontos: { 1: 'faixaOlhos' },   // onde esta parte se encaixa: a âncora 'sobrancelhaEsq' de faixaOlhos (veja o 'pontos' dela)
    prende: { em: 'faixaOlhos', ponto: 'sobrancelhaEsq', meu: 'faixaOlhos' },
    niveis: {
      '-2': {
        x: 33, y: 19,
        linhas: [
          '00A3A3',
          'A3A3A30'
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
          'A3A300',
          '00A3A3'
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
          '3'
        ]
      },
      '-1': {
        x: 32, y: 26,
        linhas: [
          '33'
        ]
      },
      '0': {
        x: 32, y: 25,
        ancoras: { 1: [31, 25] },
        linhas: [
          '45',
          '33'
        ]
      },
      '1': {
        x: 31, y: 25,
        linhas: [
          '460',
          '033'
        ]
      },
      '2': {
        x: 31, y: 24,
        linhas: [
          '060',
          '555',
          '333'
        ]
      }
    }
  },
  boca: {
    // Boca. -2 = triste, -1 = reta, 0 = sorriso, +1 = sorriso aberto, +2 = surpresa.
    z: 13,
    cores: { 
      A: { rotulo: 'Lábios', padrao: '#b5535c', opcoes: ['#b5535c', '#d9778a', '#8a2f3a', '#c97b4a', '#6b3a4a', '#7a5a8a'] },
      B: { rotulo: 'Língua', padrao: '#e36b78', opcoes: ['#e36b78', '#f28b96', '#c24656', '#d67872', '#a83848', '#b8637a'] },
  },   // a área A: os pixels escritos com A (A2 a A6) usam esta cor; pixels sem letra seguem a pele
    etiquetas: ['boca', 'lábios', 'sorriso', 'rosto', 'expressão'],
    pontos: { 1: 'bochecha' },   // onde esta parte se encaixa: a âncora 'boca' de bochecha (veja o 'pontos' dela)
    prende: { em: 'bochecha', ponto: 'boca', meu: 'bochecha' },
    niveis: {
      '-2': { // triste
        x: 30, y: 28,
        linhas: [
          '0A4A40',
          'A400A4'
        ]
      },
      '-1': { // reta
        x: 30, y: 28,
        linhas: [
          'A4A4A4A4'
        ]
      },
      '0': { // sorriso
        x: 30, y: 28,
        ancoras: { 1: [32, 28] },
        linhas: [
          'A400A4',
          '0A4A40'
        ]
      },
      '1': { // sorriso aberto
        x: 29, y: 27,
        linhas: [
          '100001',
          '177771',
          '01B3B310'
        ]
      },
      '2': { // surpresa
        x: 30, y: 27,
        linhas: [
          '0A3A30',
          'A4B3B3A4',
          'A4B3B3A4',
          '0A3A30'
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
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): busto (tronco 1 pixel mais estreito à esquerda: a âncora ombroDir vai para x 24)
        '0': {
          x: 24, y: 30,
          ancoras: { 1: [36, 33], 2: [24, 33], 3: [32, 30], 4: [32, 38] },
          linhas: [
            '433333333330000',   // linha 30
            '654333333433000',   // linha 31
            '555444444444330',   // linha 32
            '555555544444440',   // linha 33
            '556655545544443',   // linha 34
            '566555534544443',   // linha 35
            '545555434444433',   // linha 36
            '443333444333332',   // linha 37
            '044555544443200'    // linha 38
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 24, y: 30,
        ancoras: { 1: [35, 33], 2: [24, 33] },
        linhas: [
          '004333333300',   // linha 30
          '065333333330',   // linha 31
          '055544444430',   // linha 32
          '555555544443',   // linha 33
          '555555554443',   // linha 34
          '455555554443',   // linha 35
          '345555554443',   // linha 36
          '034555534432',   // linha 37
          '004455433432'    // linha 38
        ]
      },
      '-1': {
        x: 24, y: 30,
        ancoras: { 1: [36, 33], 2: [24, 33] },
        linhas: [
          '0433333333000',   // linha 30
          '6543333333330',   // linha 31
          '5554444444433',   // linha 32
          '5555555444443',   // linha 33
          '5555555544443',   // linha 34
          '5555555544443',   // linha 35
          '4555555544443',   // linha 36
          '3455555344432',   // linha 37
          '0444554334320'    // linha 38
        ]
      },
      '0': {
        x: 23, y: 30,
        ancoras: { 1: [36, 33], 2: [23, 33], 3: [32, 30], 4: [32, 38] },
        linhas: [
          '043333333333000',   // linha 30
          '654433333334330',   // linha 31
          '555444444444433',   // linha 32
          '555555554444443',   // linha 33
          '555555555444443',   // linha 34
          '555555555444443',   // linha 35
          '455555555444443',   // linha 36
          '345555553444432',   // linha 37
          '044455543344320'    // linha 38
        ]
      },
      '1': {
        x: 22, y: 30,
        ancoras: { 1: [37, 33], 2: [22, 33] },
        linhas: [
          '04433333333333000',   // linha 30
          '65444333333343300',   // linha 31
          '65554444444444430',   // linha 32
          '55555555544444443',   // linha 33
          '55555555554444443',   // linha 34
          '55555555554444443',   // linha 35
          '45555555554444443',   // linha 36
          '34555555534444432',   // linha 37
          '04445554433344320'    // linha 38
        ]
      },
      '2': {
        x: 21, y: 29,
        ancoras: { 1: [37, 33], 2: [21, 33] },
        linhas: [
          '000333333333330000',   // linha 29
          '044433333333333300',   // linha 30
          '465444333333344330',   // linha 31
          '655554444444444443',   // linha 32
          '555555555544444443',   // linha 33
          '555555555554444443',   // linha 34
          '455555555554444443',   // linha 35
          '455555555534444443',   // linha 36
          '345555555534444442',   // linha 37
          '034455554433344320'    // linha 38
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
      usa: { '-2': -2, '-1': -2, '0': -1, '1': 0, '2': 1 },   // RASCUNHO: os níveis sem desenho feminino ainda emprestam estes níveis do masculino
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): ombro mais estreito e redondo
        '0': {
          x: 21, y: 31,
          ancoras: { 1: [22, 35], 2: [24, 33] },
          linhas: [
            '006',   // linha 31
            '065',   // linha 32
            '655',   // linha 33
            '555',   // linha 34
            '054'    // linha 35
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 21, y: 32,
        linhas: [
          '006',   // linha 32
          '065',   // linha 33
          '655',   // linha 34
          '555',   // linha 35
          '553'    // linha 36
        ]
      },
      '-1': {
        x: 20, y: 31,
        linhas: [
          '0006',   // linha 31
          '0065',   // linha 32
          '0655',   // linha 33
          '6555',   // linha 34
          '0554'    // linha 35
        ]
      },
      '0': {
        x: 20, y: 31,
        ancoras: { 1: [21, 35], 2: [23, 33] },
        linhas: [
          '0066',   // linha 31
          '0655',   // linha 32
          '6555',   // linha 33
          '5555',   // linha 34
          '0554'    // linha 35
        ]
      },
      '1': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          '00666',   // linha 31
          '06555',   // linha 32
          '65555',   // linha 33
          '55555',   // linha 34
          '05555'    // linha 35
        ]
      },
      '2': {
        x: 19, y: 31,
        ancoras: { 1: [20, 35] },
        linhas: [
          '06666',   // linha 31
          '65555',   // linha 32
          '55555',   // linha 33
          '55555',   // linha 34
          '05555'    // linha 35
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
      usa: { '-2': -2, '-1': -2, '0': -1, '1': 0, '2': 1 },   // RASCUNHO: os níveis sem desenho feminino ainda emprestam estes níveis do masculino
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): ombro mais estreito
        '0': {
          x: 35, y: 31,
          ancoras: { 1: [36, 35], 2: [35, 33] },
          linhas: [
            '55',   // linha 31
            '44',   // linha 32
            '44',   // linha 33
            '44',   // linha 34
            '44'    // linha 35
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 35, y: 32,
        linhas: [
          '500',   // linha 32
          '450',   // linha 33
          '430',   // linha 34
          '430'    // linha 35
        ]
      },
      '-1': {
        x: 35, y: 31,
        linhas: [
          '500',   // linha 31
          '450',   // linha 32
          '445',   // linha 33
          '443',   // linha 34
          '440'    // linha 35
        ]
      },
      '0': {
        x: 35, y: 31,
        ancoras: { 1: [36, 35], 2: [35, 33] },
        linhas: [
          '550',   // linha 31
          '445',   // linha 32
          '443',   // linha 33
          '443',   // linha 34
          '440'    // linha 35
        ]
      },
      '1': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          '5500',   // linha 31
          '4450',   // linha 32
          '4445',   // linha 33
          '4443',   // linha 34
          '4440'    // linha 35
        ]
      },
      '2': {
        x: 35, y: 31,
        ancoras: { 1: [37, 35] },
        linhas: [
          '5550',   // linha 31
          '4445',   // linha 32
          '4443',   // linha 33
          '4443',   // linha 34
          '4440'    // linha 35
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
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): braço mais fino (3 pixels), encostado no tronco
        '0': {
          x: 21, y: 35,
          ancoras: { 1: [22, 35], 2: [22, 40] },
          linhas: [
            '554',   // linha 35
            '554',   // linha 36
            '453',   // linha 37
            '554',   // linha 38
            '554',   // linha 39
            '554'    // linha 40
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 20, y: 35,
        ancoras: { 1: [20, 35], 2: [20, 40] },
        linhas: [
          '554',   // linha 35
          '554',   // linha 36
          '453',   // linha 37
          '540',   // linha 38
          '550',   // linha 39
          '550'    // linha 40
        ]
      },
      '-1': {
        x: 20, y: 35,
        linhas: [
          '5554',   // linha 35
          '5554',   // linha 36
          '4553',   // linha 37
          '0540',   // linha 38
          '0550',   // linha 39
          '0550'    // linha 40
        ]
      },
      '0': {
        x: 20, y: 35,
        ancoras: { 1: [21, 35], 2: [21, 40] },
        linhas: [
          '5554',   // linha 35
          '5554',   // linha 36
          '4553',   // linha 37
          '5540',   // linha 38
          '5550',   // linha 39
          '5550'    // linha 40
        ]
      },
      '1': {
        x: 20, y: 35,
        linhas: [
          '5555',   // linha 35
          '4555',   // linha 36
          '4554',   // linha 37
          '5443',   // linha 38
          '5550',   // linha 39
          '5550'    // linha 40
        ]
      },
      '2': {
        x: 19, y: 34,
        linhas: [
          '06500',   // linha 34
          '45555',   // linha 35
          '45555',   // linha 36
          '45554',   // linha 37
          '04443',   // linha 38
          '05550',   // linha 39
          '05550'    // linha 40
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
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): braço mais fino (2 pixels)
        '0': {
          x: 36, y: 35,
          ancoras: { 1: [37, 35], 2: [37, 40] },
          linhas: [
            '43',   // linha 35
            '34',   // linha 36
            '23',   // linha 37
            '34',   // linha 38
            '34',   // linha 39
            '44'    // linha 40
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 36, y: 35,
        linhas: [
          '34',   // linha 35
          '34',   // linha 36
          '33',   // linha 37
          '34',   // linha 38
          '34',   // linha 39
          '34'    // linha 40
        ]
      },
      '-1': {
        x: 36, y: 35,
        linhas: [
          '443',   // linha 35
          '343',   // linha 36
          '230',   // linha 37
          '340',   // linha 38
          '340',   // linha 39
          '440'    // linha 40
        ]
      },
      '0': {
        x: 36, y: 35,
        ancoras: { 1: [37, 35], 2: [37, 40] },
        linhas: [
          '443',   // linha 35
          '343',   // linha 36
          '234',   // linha 37
          '344',   // linha 38
          '344',   // linha 39
          '444'    // linha 40
        ]
      },
      '1': {
        x: 36, y: 35,
        linhas: [
          '443',   // linha 35
          '443',   // linha 36
          '343',   // linha 37
          '234',   // linha 38
          '344',   // linha 39
          '444'    // linha 40
        ]
      },
      '2': {
        x: 36, y: 34,
        linhas: [
          '00300',   // linha 34
          '44430',   // linha 35
          '44430',   // linha 36
          '34430',   // linha 37
          '23300',   // linha 38
          '34400',   // linha 39
          '44400'    // linha 40
        ]
      }
    }
  },

  maoDir: {
    // As mãos não aparecem no painel (saíram da criação), mas ficam no editor para ajustar a posição nas animações.
    z: 8,
    pontos: { 1: 'braco' },
    prende: { em: 'bracoDir', ponto: 'mao', meu: 'braco' },   // a mão segue o braço
    niveis: {
      '0': {
        x: 20, y: 40,
        ancoras: { 1: [21, 40] },
        linhas: [
          '4554',   // linha 40
          '4554',   // linha 41
          '5454',   // linha 42
          '5454',   // linha 43
          '4545',   // linha 44
          '0450'    // linha 45
        ]
      }
    }
  },

  maoEsq: {
    z: 6,
    pontos: { 1: 'braco' },
    prende: { em: 'bracoEsq', ponto: 'mao', meu: 'braco' },
    niveis: {
      '0': {
        x: 35, y: 40,
        ancoras: { 1: [37, 40] },
        linhas: [
          '3443',   // linha 40
          '3443',   // linha 41
          '3434',   // linha 42
          '3434',   // linha 43
          '4343',   // linha 44
          '0430'    // linha 45
        ]
      }
    }
  },

  // ---------------------------------------------------------------- BARRIGA E QUADRIL
  abdomen: {
    z: 8.5,   // a barriga fica à frente dos braços (z 8 e 6) e atrás dos ombros (z 9)
    pontos: { 1: 'peito', 2: 'quadril' },   // 'peito': onde o peito se encaixa. 'quadril': onde o abdômen se encaixa no quadril
    prende: { em: 'quadril', ponto: 'abdomen', meu: 'quadril' },
    elasticas: { mais: [41, 43], menos: [43, 44] },   // só linhas lisas (sem marcas): as marcas da barriga nunca mudam de lugar
    estilos: {   // ESTILOS (0-06-010): desenhos alternativos do MESMO tamanho. Nível sem desenho no estilo mostra o natural (os 'niveis' abaixo)
      liso: {   // barriga sem as marcas do abdômen (rascunho do Claude aprovado pelo dono em 08/12, para refinar)
        rotulo: 'Liso',
        niveis: {
          '-2': {
            x: 25, y: 38,
            linhas: [
              '44555433443',   // linha 38
              '34555554430',   // linha 39
              '03555554300',   // linha 40
              '03555554300',   // linha 41
              '03555554300',   // linha 42
              '03555554300',   // linha 43
              '00055544000'    // linha 44
            ]
          },
          '-1': {
            x: 24, y: 38,
            linhas: [
              '034555433443',   // linha 38
              '034555554430',   // linha 39
              '034555554430',   // linha 40
              '034555554430',   // linha 41
              '034555554430',   // linha 42
              '034555554430',   // linha 43
              '000055544400'    // linha 44
            ]
          },
          '0': {
            x: 24, y: 38,
            linhas: [
              '444555433443',   // linha 38
              '345555554443',   // linha 39
              '345555554443',   // linha 40
              '345555554443',   // linha 41
              '345555554443',   // linha 42
              '345555554443',   // linha 43
              '345555544443'    // linha 44
            ]
          }
        }
      },
      sarado: {   // as marcas do abdômen do nível 0 nas barrigas maiores (rascunho do Claude aprovado pelo dono em 08/12, para refinar)
        rotulo: 'Sarado',
        niveis: {
          '1': {
            x: 22, y: 38,
            linhas: [
              '0444455543334400',   // linha 38
              '0345555555444420',   // linha 39
              '3455554444334432',   // linha 40
              '3455555555444432',   // linha 41
              '3455555444344432',   // linha 42
              '3455555553444432',   // linha 43
              '3445555554444332',   // linha 44
              '0344555554443320'    // linha 45
            ]
          },
          '2': {
            x: 21, y: 38,
            linhas: [
              '004444555433334320',   // linha 38
              '034555555554444432',   // linha 39
              '345555544443344443',   // linha 40
              '345555555554444443',   // linha 41
              '345555554443444443',   // linha 42
              '345555555534444443',   // linha 43
              '344555555544444432',   // linha 44
              '034455555544444320',   // linha 45
              '003444555544433200'    // linha 46
            ]
          }
        }
      }
    },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      usa: { '-2': -2, '-1': -2, '0': -1, '1': 0, '2': 1 },   // RASCUNHO: os níveis sem desenho feminino ainda emprestam estes níveis do masculino
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): cintura marcada, só com o umbigo
        '0': {
          x: 24, y: 38,
          ancoras: { 1: [32, 38], 2: [32, 45] },
          linhas: [
            '345555554443',   // linha 38
            '034555554430',   // linha 39
            '003455554300',   // linha 40
            '003455554300',   // linha 41
            '003455534300',   // linha 42
            '034555554430',   // linha 43
            '345555554443'    // linha 44
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 38,
        linhas: [
          '44555433443',   // linha 38
          '34555554430',   // linha 39
          '03554443300',   // linha 40
          '03555554300',   // linha 41
          '03554443300',   // linha 42
          '03555554300',   // linha 43
          '00055544000'    // linha 44
        ]
      },
      '-1': {
        x: 24, y: 38,
        linhas: [
          '034555433443',   // linha 38
          '034555554430',   // linha 39
          '034544443330',   // linha 40
          '034555554430',   // linha 41
          '034554443430',   // linha 42
          '034555554430',   // linha 43
          '000055544400'    // linha 44
        ]
      },
      '0': {
        x: 24, y: 38,
        ancoras: { 1: [32, 38], 2: [32, 45] },
        linhas: [
          '444555433443',   // linha 38
          '345555554443',   // linha 39
          '345544443343',   // linha 40
          '345555554443',   // linha 41
          '345554443443',   // linha 42
          '345555554443',   // linha 43
          '345555544443'    // linha 44
        ]
      },
      '1': {
        x: 22, y: 38,
        linhas: [
          '0444455543334400',   // linha 38
          '0345555555444420',   // linha 39
          '3455555555444432',   // linha 40
          '3455555555444432',   // linha 41
          '3455555555444432',   // linha 42
          '3455555553444432',   // linha 43
          '3445555554444332',   // linha 44
          '0344555554443320'    // linha 45
        ]
      },
      '2': {
        x: 21, y: 38,
        linhas: [
          '004444555433334320',   // linha 38
          '034555555554444432',   // linha 39
          '345555555554444443',   // linha 40
          '345555555554444443',   // linha 41
          '345555555554444443',   // linha 42
          '345555555534444443',   // linha 43
          '344555555544444432',   // linha 44
          '034455555544444320',   // linha 45
          '003444555544433200'    // linha 46
        ]
      }
    }
  },

  quadril: {
    z: 5,
    pontos: { 1: 'abdomen', 2: 'pernas' },   // 'abdomen': onde o abdômen se encaixa. 'pernas': onde o quadril se encaixa nas pernas
    prende: { em: 'pernaDir', ponto: 'quadril', meu: 'pernas' },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      usa: { '-2': -1, '-1': 0, '0': 1, '1': 2, '2': 2 },   // RASCUNHO: os níveis sem desenho feminino ainda emprestam estes níveis do masculino
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): quadril mais largo, abrindo a partir da cintura
        '0': {
          x: 22, y: 44,
          ancoras: { 1: [32, 45], 2: [32, 46] },
          linhas: [
            '0345555555444430',   // linha 44
            '3455555555444443',   // linha 45
            '3455555555444443'    // linha 46
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 44,
        linhas: [
          '0345554430',   // linha 44
          '3345554432',   // linha 45
          '4555554443'    // linha 46
        ]
      },
      '-1': {
        x: 24, y: 44,
        linhas: [
          '034555544430',   // linha 44
          '334455544332',   // linha 45
          '345555544433'    // linha 46
        ]
      },
      '0': {
        x: 24, y: 44,
        ancoras: { 1: [32, 45], 2: [32, 46] },
        linhas: [
          '034555544430',   // linha 44
          '344555544433',   // linha 45
          '455555544443'    // linha 46
        ]
      },
      '1': {
        x: 23, y: 43,
        linhas: [
          '0340000000320',   // linha 43
          '3445555544432',   // linha 44
          '3455555544432',   // linha 45
          '4455555544443'    // linha 46
        ]
      },
      '2': {
        x: 22, y: 41,
        linhas: [
          '003300000003200',   // linha 41
          '034400000004320',   // linha 42
          '344555555444432',   // linha 43
          '345555555444432',   // linha 44
          '345555555444432',   // linha 45
          '045555555444420'    // linha 46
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
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): coxa mais larga em cima, afinando até o tornozelo
        '0': {
          x: 23, y: 46,
          ancoras: { 1: [32, 46] },
          linhas: [
            '3455553',   // linha 46
            '3455553',   // linha 47
            '0345553',   // linha 48
            '0345553',   // linha 49
            '0034553',   // linha 50
            '0034553'    // linha 51
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 25, y: 46,
        linhas: [
          '45554',   // linha 46
          '45554',   // linha 47
          '45550',   // linha 48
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
          '455550',   // linha 48
          '455540',   // linha 49
          '455540',   // linha 50
          '455540'    // linha 51
        ]
      },
      '0': {
        x: 24, y: 46,
        ancoras: { 1: [32, 46] },
        linhas: [
          '455555',   // linha 46
          '455555',   // linha 47
          '455555',   // linha 48
          '455554',   // linha 49
          '455554',   // linha 50
          '455554'    // linha 51
        ]
      },
      '1': {
        x: 23, y: 46,
        linhas: [
          '3455555',   // linha 46
          '4555555',   // linha 47
          '4555555',   // linha 48
          '3455554',   // linha 49
          '0455554',   // linha 50
          '0455554'    // linha 51
        ]
      },
      '2': {
        x: 22, y: 46,
        linhas: [
          '03455555',   // linha 46
          '34555555',   // linha 47
          '34555555',   // linha 48
          '03455554',   // linha 49
          '04555555',   // linha 50
          '04455554'    // linha 51
        ]
      }
    }
  },

  pernaEsq: {
    z: 1,
    elasticas: { mais: [50, 48], menos: [50, 48] },
    sexos: { feminino: {   // a versão FEMININA da parte (guia Gênero)
      niveis: {   // desenhos PRÓPRIOS do feminino (têm prioridade sobre o usa): coxa mais larga em cima, afinando até o tornozelo
        '0': {
          x: 30, y: 46,
          linhas: [
            '5444443',   // linha 46
            '3444443',   // linha 47
            '3444430',   // linha 48
            '2444300',   // linha 49
            '2444300',   // linha 50
            '2444300'    // linha 51
          ]
        }
      }
    } },
    niveis: {
      '-2': {
        x: 30, y: 46,
        linhas: [
          '544430',   // linha 46
          '344430',   // linha 47
          '034430',   // linha 48
          '024430',   // linha 49
          '024430',   // linha 50
          '024443'    // linha 51
        ]
      },
      '-1': {
        x: 30, y: 46,
        linhas: [
          '544430',   // linha 46
          '344430',   // linha 47
          '344430',   // linha 48
          '244430',   // linha 49
          '244430',   // linha 50
          '244443'    // linha 51
        ]
      },
      '0': {
        x: 30, y: 46,
        linhas: [
          '544443',   // linha 46
          '344443',   // linha 47
          '344443',   // linha 48
          '244443',   // linha 49
          '244443',   // linha 50
          '244443'    // linha 51
        ]
      },
      '1': {
        x: 30, y: 46,
        linhas: [
          '5444432',   // linha 46
          '3444443',   // linha 47
          '3444443',   // linha 48
          '2344432',   // linha 49
          '2444430',   // linha 50
          '2444430'    // linha 51
        ]
      },
      '2': {
        x: 30, y: 46,
        linhas: [
          '54444430',   // linha 46
          '34444443',   // linha 47
          '34444443',   // linha 48
          '23444430',   // linha 49
          '24444430',   // linha 50
          '23444300'    // linha 51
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
          '000000',   // linha 51
          '055550',   // linha 52
          '055450'    // linha 53
        ]
      },
      '-1': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '555550',   // linha 52
          '555450'    // linha 53
        ]
      },
      '0': {
        x: 24, y: 51,
        linhas: [
          '000000',   // linha 51
          '555555',   // linha 52
          '555455'    // linha 53
        ]
      },
      '1': {
        x: 23, y: 51,
        linhas: [
          '0000000',   // linha 51
          '5555555',   // linha 52
          '5555455'    // linha 53
        ]
      }
    }
  },

  peEsq: {
    z: 3,
    niveis: {
      '-2': {
        x: 30, y: 51,
        linhas: [
          '000000',   // linha 51
          '334444',   // linha 52
          '334434'    // linha 53
        ]
      },
      '-1': {
        x: 30, y: 51,
        linhas: [
          '0000000',   // linha 51
          '3344444',   // linha 52
          '3344434'    // linha 53
        ]
      },
      '0': {
        x: 30, y: 51,
        linhas: [
          '00000000',   // linha 51
          '33444444',   // linha 52
          '33444344'    // linha 53
        ]
      },
      '1': {
        x: 30, y: 51,
        linhas: [
          '000000000',   // linha 51
          '334444444',   // linha 52
          '334444344'    // linha 53
        ]
      }
    }
  }
};
