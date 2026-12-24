// =============================================================================
// DRAW'ANOTHER WORLD — interface.js: TUDO O QUE A PESSOA VÊ E TOCA
// =============================================================================
/*
  \ SERVE PARA: A parte da tela, em 5 blocos, nesta ordem:
  \   1. as LISTAS que montam o painel (ETAPA 2): categorias, cartões, ícones, tons de pele, falas, expressões e perfis;
  \   2. o PAINEL (ETAPA 8): cartões, fileiras de miniaturas, roupas por tipo;
  \   3. EXPORTAR a imagem, o tema e a ligação dos botões e do teclado (ETAPA 10, função ligarInterface);
  \   4. os EFEITOS (ETAPA 9): realce, fundo, câmera, balão de fala, som e pulinho;
  \   5. o TUTORIAL DO DW (a cabeça dele, os passos e a boca que se mexe);
  \ e, no fim, a função iniciarPagina, que liga tudo quando a página abre (ETAPA 12).

  \ ORDEM: é o 4º arquivo carregado pelo index.html, depois de itens.js e antes de motor.js.
  \ Os arquivos .js dividem as mesmas variáveis e funções: o que está num pode ser usado nos outros.
  \ Só o que RODA NA HORA em que o arquivo carrega precisa vir de um arquivo carregado antes; as funções
  \ chamadas depois (por um botão, por exemplo) podem estar em qualquer arquivo. Por isso a página só
  \ começa (função iniciarPagina, no fim do interface.js) quando TODOS os arquivos terminaram de carregar.
*/


// =============================================================================
// ETAPA 2: AS LISTAS QUE MONTAM A INTERFACE
// =============================================================================
/*
  \ IDEIA: a interface é descrita em listas e o script monta a tela sozinho. Para mudar o menu, mude as listas.
*/

const GRUPOS = [
  { id: 'testa',    rotulo: 'Testa',     partes: ['testa'] },
  { id: 'orelhas',  rotulo: 'Orelhas',   partes: ['orelhas'],  estilo: true },
  { id: 'bochecha', rotulo: 'Bochechas', partes: ['bochecha'], estilo: true },
  { id: 'peito',    rotulo: 'Busto',     partes: ['peito'],    estilo: true },
  { id: 'abdomen',  rotulo: 'Abdomen',   partes: ['abdomen'],  estilo: true },
  { id: 'quadril',  rotulo: 'Quadril',   partes: ['quadril'] },
  { id: 'ombros',   rotulo: 'Ombros',    partes: ['ombroEsq', 'ombroDir'], rotulosPartes: ['Ombro esq.', 'Ombro dir.'] },
  { id: 'bracos',   rotulo: 'Braços',    partes: ['bracoEsq', 'bracoDir'], rotulosPartes: ['Braço esq.', 'Braço dir.'] },
  { id: 'pernas',   rotulo: 'Pernas',    partes: ['pernaEsq', 'pernaDir'], rotulosPartes: ['Perna esq.', 'Perna dir.'] },
  { id: 'pes',      rotulo: 'Pés',       partes: ['peEsq', 'peDir'],       rotulosPartes: ['Pé esq.', 'Pé dir.'] },
  { id: 'olhos',    rotulo: 'Olhos',     partes: ['olhoEsq', 'olhoDir'],   rotulosPartes: ['Olho esq.', 'Olho dir.'], opcional: true, sequencia: true },
  { id: 'sobrancelhas', rotulo: 'Sobrancelhas', partes: ['sobrancelhaEsq', 'sobrancelhaDir'], rotulosPartes: ['Sobrancelha esq.', 'Sobrancelha dir.'], opcional: true, sequencia: true },
  { id: 'nariz',    rotulo: 'Nariz',     partes: ['nariz'], opcional: true, sequencia: true },
  { id: 'boca',     rotulo: 'Boca',      partes: ['boca'],  opcional: true, sequencia: true }
];
/*
  \ SERVE PARA: Cada grupo vira UM cartão no painel. Todos os cartões são feitos pela mesma função (criarCartaoGrupo),
  \ então um grupo de uma parte só (Testa) e um grupo de duas (Braços) ganham exatamente os mesmos recursos.
  \   id            : nome interno do grupo (e do cartão).
  \   rotulo        : título do cartão.
  \   partes        : nomes das partes (as mesmas chaves de PARTES).
  \   rotulosPartes : (grupos com 2 partes) o nome de cada lado quando o interruptor 'Separar' está ligado.
  \   opcional      : o grupo pode ficar SEM a parte: as fileiras de formato ganham a opção 'Sem' antes dos níveis.
  \                   Um personagem novo começa SEM as partes opcionais (o rosto começa vazio). Veja partesOcultas.
  \   sequencia     : os desenhos da parte são MODELOS diferentes (Olho 1, Olho 2...), e não tamanhos. A tela numera em sequência
  \                   (1, 2, 3...) e a fileira se chama 'Modelo'. Por dentro, cada modelo continua sendo um nível de 'niveis'
  \                   (o modelo 1 é o menor nível desenhado): para criar um modelo novo, desenhe o próximo nível ('3', '4'...).
  \                   Sem 'sequencia', a parte é de NÍVEL (tamanho): a tela mostra -2 a +2, com o 0 no meio.
  \   estilo        : a parte tem TAMANHO (nível) e ESTILO (desenhos alternativos, ex.: abdômen liso ou sarado).
  \                   Os estilos ficam em 'estilos' dentro da parte, em partes.js. A fileira 'Estilo' aparece quando há algum desenhado.
  \ O cartão descobre sozinho o que mostrar, olhando as PARTES:
  \   - fileira 'Formato'     : se alguma parte tem mais de um nível desenhado.
  \   - fileira 'Comprimento' : se as partes têm 'elasticas' (e não copiam o comprimento de outra, como os ombros).
  \   - linhas de cor         : uma por área de 'cores' das partes (olhos, sobrancelhas, boca). Com 'Separar' ligado, cada lado tem a sua cor.
  \   - nenhum dos dois       : cartão tracejado 'variações em breve'.
  \ As mãos (maoEsq e maoDir) não estão aqui de propósito: saíram da criação, mas continuam no editor.
*/

const SEXOS = [
  { id: 'masculino', rotulo: 'Masculino', curto: 'Ele', icone: ['00011110', '00000110', '00001010', '00010000', '01111000', '10000100', '10000100', '01111000'] },   // o mesmo círculo 6x4 do feminino
  { id: 'feminino',  rotulo: 'Feminino',  curto: 'Ela', icone: ['00111100', '01000010', '01000010', '00111100', '00011000', '01111110', '00011000', '00011000'], barraNoQuadril: true }
];
/*
  \ SERVE PARA: Os corpos-base que o personagem pode ter. O id é a chave usada em 'sexos' dentro das PARTES.
  \ O primeiro (masculino) é o desenho principal de cada parte; os outros são variações guardadas em 'sexos'.
  \ 'curto' é o texto das miniaturas (cabe no botão pequeno) e 'icone' (8x8) é o símbolo do botão Gênero no trilho: ele muda com a escolha.
  \ 'barraNoQuadril' (opcional): a camisa por fora acaba na altura em que o quadril abre, com a barra arredondada (veja linhaDaCalca, em motor.js).
  \ Para criar mais um corpo-base: acrescente aqui e dê 'sexos: { <id>: { ... } }' às partes que mudam.
*/

const CATEGORIAS = [
  { id: 'sexo',       nome: 'Gênero',     desc: 'O corpo-base do personagem: masculino ou feminino.', tipo: 'sexo' },
  { id: 'corpo',      nome: 'Corpo',      desc: 'Altura e proporções: tronco, braços e pernas.', grupos: ['peito', 'ombros', 'bracos', 'abdomen', 'quadril', 'pernas', 'pes'], alturaGeral: true, perfis: true },
  { id: 'cabeca',     nome: 'Cabeça',     desc: 'O formato da cabeça, acima e abaixo dos olhos.', grupos: ['testa', 'orelhas', 'bochecha'] },
  { id: 'rosto',      nome: 'Rosto',      desc: 'Olhos, sobrancelhas, nariz, boca e expressões.', grupos: ['olhos', 'sobrancelhas', 'nariz', 'boca'], expressoes: true },
  { id: 'cabelo',     nome: 'Cabelo',     desc: 'Cortes, volumes e franjas.', tipo: 'itens' },
  { id: 'barba',      nome: 'Barba',      desc: 'Barbas, bigodes e detalhes do rosto, como as sardas.', tipo: 'itens', noFeminino: { nome: 'Maquiagem', desc: 'Sardas, manchas e outros detalhes do rosto.' } },
  { id: 'cor',        nome: 'Cor',        desc: 'O tom de pele, a cor do cabelo e da barba e a opacidade do personagem.', tipo: 'cor' },
  { id: 'roupas',     nome: 'Roupas',     desc: 'Camisetas, calças, sapatos e uniformes.', tipo: 'itens' },
  { id: 'acessorios', nome: 'Acessórios', desc: 'Óculos, chapéus, controles e outros itens.', tipo: 'itens' },
  { id: 'cenario',    nome: 'Cenário',    desc: 'A hora do dia da cena: manhã, meio-dia, tarde ou noite.', tipo: 'cenario' },
  { id: 'animacoes',  nome: 'Animações',  desc: 'Andar, acenar e, quem sabe, um Hadouken.', bloqueado: true }
];
/*
  \ SERVE PARA: Os botões do trilho da esquerda.
  \   grupos      : quais GRUPOS aparecem na categoria, nesta ordem.
  \   alturaGeral : true = o cartão 'Altura' aparece primeiro (só no Corpo).
  \   tipo         : painel especial (sem grupos): 'cor' = os tons de pele, a cor do cabelo, a temperatura e a opacidade; 'sexo' = masculino ou feminino;
  \                  'itens' = os itens de ITENS (itens.js) que têm 'guia' igual ao id da categoria, nos cartões de CARTOES_DE_ITENS;
  \                  é também a lista de guias que o editor oferece ao criar um item novo;
  \                  'cenario' = o horário do dia (HORARIOS), que muda as cores do personagem e do fundo.
  \   expressoes   : a guia ganha o cartão 'Expressões' (receitas prontas de EXPRESSOES) antes dos grupos.
  \   perfis       : a guia ganha o cartão 'Perfis' (portes físicos prontos de PERFIS) no topo.
  \   noFeminino  : (opcional) o nome e a descrição da guia no corpo feminino (veja textosDaCategoria). Ex.: Barba vira Maquiagem.
  \   bloqueado   : ainda não existe (mostra um esboço e o roteiro). Para liberar, tire o 'bloqueado' e dê os grupos.
  \   selo        : etiqueta pequena no botão (ex.: 'prévia').
*/

const ROTEIRO = [
  ['sexo', 'agora'], ['corpo', 'feito'], ['cabeca', 'feito'], ['rosto', 'agora'], ['cabelo', 'agora'],
  ['barba', 'agora'], ['cor', 'agora'], ['roupas', 'agora'], ['acessorios', 'agora'], ['cenario', 'agora'], ['animacoes', 'depois']
];
/* \ SERVE PARA: A ordem das etapas do projeto (feito / agora / depois), mostrada nas categorias bloqueadas. */

const ICONES_CATEGORIAS = {
/* \ SERVE PARA: Os ícones do trilho em pixel art (8x8; 1 = pixel pintado, 0 = vazio). */
  sexo:       SEXOS[0].icone,   // só o começo: atualizarIconeGenero() troca pelo símbolo do corpo-base escolhido
  corpo:      ['00011000', '00011000', '00111100', '01011010', '00011000', '00111100', '00100100', '00100100'],
  cabeca:     ['00111100', '01111110', '01111110', '01111110', '00111100', '00011000', '01111110', '11111111'],
  cor:        ['00011000', '00111100', '01111110', '01111110', '11111011', '11110111', '01111110', '00111100'],
  rosto:      ['01111110', '10000001', '10100101', '10000001', '10100101', '10011001', '10000001', '01111110'],
  cabelo:     ['00111100', '01111110', '11111111', '11100111', '11000011', '10000001', '10000001', '00000000'],
  barba:      ['00000000', '10000001', '10000001', '11000011', '11111111', '01111110', '00111100', '00011000'],
  roupas:     ['01100110', '11111111', '11111111', '01111110', '00111100', '00111100', '00111100', '00111100'],
  acessorios: ['00000000', '00000000', '11111111', '11100111', '11100111', '01000010', '00000000', '00000000'],
  cenario:    ['00000110', '00000110', '00010000', '00111000', '01111100', '11111110', '11111111', '11111111'],
  animacoes:  ['11111111', '10000001', '10110001', '10111001', '10111101', '10111001', '10110001', '11111111']
};

const ICONES_BOTOES = {
/*
  \ SERVE PARA: Os ícones em pixel art de TODOS os botões pequenos (desfazer, som, zoom, tema...). 1 = pixel pintado.
  \ O botão de tema mostra para ONDE vai: no modo diurno aparece a lua (ir para o noturno); no noturno, o sol.
*/
  desfazer: ['001000000', '011000000', '111111100', '011111110', '001000011', '000000011', '000000011', '000001110', '000001100'],
  som:      ['000011100', '000011110', '000010011', '000010001', '000010000', '011110000', '111110000', '111110000', '011100000'],
  semSom:   ['000011100', '000011110', '000010011', '000010000', '000010000', '011110101', '111110010', '111110101', '011100000'],
  menos:    ['00000000', '00000000', '00000000', '11111111', '11111111', '00000000', '00000000', '00000000'],
  mais:     ['00011000', '00011000', '00011000', '11111111', '11111111', '00011000', '00011000', '00011000'],
  centro:   ['000111100', '101000010', '110000001', '111000001', '000000001', '100000001', '010000010', '001111100', '000000000'],
  lua:      ['000111000', '001110000', '011100000', '011100000', '011100000', '011110001', '001111110', '000111100', '000000000'],
  sol:      ['000010000', '010000010', '000111000', '001111100', '101111101', '001111100', '000111000', '010000010', '000010000'],
  recomecar:['000000000', '100010001', '100110011', '101110111', '111111111', '101110111', '100110011', '100010001', '000000000'],
  aleatorio:['111111111', '100000001', '101000101', '100000001', '100010001', '100000001', '101000101', '100000001', '111111111'],
  exportar: ['000010000', '000010000', '000010000', '001111100', '000111000', '000010000', '100000001', '100000001', '111111111'],
  dev:      ['000000000', '000000000', '001000100', '010000010', '100000001', '010000010', '001000100', '000000000', '000000000'],
  girarEsq: ['000010000', '000110000', '001110000', '011111111', '111111111', '011111111', '001110000', '000110000', '000010000'],   // a barra de girar (modo Desenvolvedor)
  // as ferramentas do editor (modo Desenvolvedor)
  pincel:   ['000000110', '000001111', '000011110', '000111100', '001111000', '011110000', '011100000', '110000000', '100000000'],
  selecao:  ['111010111', '100000001', '100000001', '000000000', '100000001', '000000000', '100000001', '100000001', '111010111'],
  ancora:   ['000111000', '000101000', '000111000', '000010000', '011111110', '000010000', '100010001', '010010010', '001111100'],
  elastica: ['000010000', '000111000', '001111100', '000010000', '111111111', '000010000', '001111100', '000111000', '000010000'],
  medidas:  ['111111111', '100000001', '101111101', '100000001', '000000000', '000010000', '010010010', '111111111', '010000010'],
  linhasColunas: ['111111111', '100100101', '100100101', '111111111', '100100101', '100100101', '111111111', '100100101', '111111111'],
  gota:     ['000010000', '000010000', '000111000', '001111100', '011111110', '011111010', '011111010', '001100100', '000111000'],
  borracha: ['000011100', '000111110', '001111111', '011011111', '110001110', '100000100', '110001000', '011010000', '001100000'],
  sombrear: ['001111100', '010001110', '100001111', '100001111', '100001111', '100001111', '100001111', '010001110', '001111100'],
  balde:    ['000100000', '001010000', '010011000', '100001100', '111111110', '011111101', '001111001', '000110001', '000000001'],
  linha:    ['000000011', '000000011', '000000100', '000001000', '000010000', '000100000', '001000000', '110000000', '110000000'],
  retangulo:['000000000', '111111111', '100000001', '100000001', '100000001', '100000001', '100000001', '111111111', '000000000'],
  elipse:   ['000000000', '001111100', '010000010', '100000001', '100000001', '100000001', '010000010', '001111100', '000000000'],
  contagotas:['000000110', '000001111', '000101111', '000011110', '000101000', '001000100', '010001000', '010010000', '101100000'],
  varinha:  ['001000100', '000010000', '001111100', '000010000', '001101100', '000011000', '000001100', '000000110', '000000011'],
  mover:    ['000010000', '000111000', '000010000', '010010010', '111111111', '010010010', '000010000', '000111000', '000010000'],
  espelharH:['000010000', '001000100', '011010110', '111000111', '111010111', '111000111', '011010110', '001000100', '000010000'],
  espelharV:['000111000', '001111100', '011111110', '000000000', '101010101', '000000000', '011111110', '001111100', '000111000'],
  girar90:  ['000010000', '000011000', '011111100', '100011000', '100010000', '100000001', '100000001', '010000010', '001111100'],
  olho:     ['000000000', '000111000', '011000110', '100111001', '101111101', '100111001', '011000110', '000111000', '000000000'],
  alvo:     ['001111100', '010000010', '100111001', '101000101', '101010101', '101000101', '100111001', '010000010', '001111100']
};
ICONES_BOTOES.refazer = ICONES_BOTOES.desfazer.map(linha => linha.split('').reverse().join(''));
ICONES_BOTOES.girarDir = ICONES_BOTOES.girarEsq.map(linha => linha.split('').reverse().join(''));
/* \ O refazer é o desfazer espelhado, e o girarDir é o girarEsq: cada linha de texto é lida de trás para frente. */

const TONS_PELE = [
/*
  \ SERVE PARA: Os 7 tons de pele, do mais claro (1) ao mais escuro (7). Cada tom troca as cores 2 a 6 da PALETA.
  \ A tela numera em sequência (1 a 7), porque o tom é uma escolha de cor e não um tamanho (antes era -3 a +3).
  \   id    : o nome guardado no personagem salvo. Os ids não seguem a ordem dos números (pele0 é o -3, pele6 é o +3) porque
  \           pele1 a pele5 já existiam: trocar os ids faria personagens salvos mudarem de cor.
  \   cores : as 5 cores escritas à mão (2 = contorno mais escuro ... 5 = pele ... 6 = luz).
  \           2 a 6 (antes -2 a +2) foram escolhidos pelo dono (05/12); 1 e 7 (antes -3 e +3) são uma proposta para ele ajustar.
  \   base  : (opcional, no lugar de 'cores') só a cor da pele (a 5); as outras são calculadas (função rampaDoTom), como no tom livre.
*/
  { id: 'pele0', rotulo: '1', cores: ['#8a7a66', '#c4b5a0', '#dcd0bc', '#f2e8d8', '#fdf7ee'] },   // proposta: mais claro que o Edu
  { id: 'pele1', rotulo: '2', cores: ['#7d6b52', '#b6a684', '#d0bd97', '#ead4aa', '#f7e9cb'] },   // cores do Edu, tiradas da tirinha
  { id: 'pele2', rotulo: '3', cores: ['#6a5138', '#a08763', '#b89b73', '#d1b084', '#dcc4a2'] },
  { id: 'pele3', rotulo: '4', cores: ['#53351e', '#846341', '#9b754f', '#b2875d', '#bc9976'] },
  { id: 'pele4', rotulo: '5', cores: ['#391c0b', '#654428', '#795335', '#8e6241', '#997253'] },
  { id: 'pele5', rotulo: '6', cores: ['#31180d', '#442815', '#553420', '#67422c', '#724f38'] },   // café
  { id: 'pele6', rotulo: '7', cores: ['#1e0e07', '#2c180d', '#3a2216', '#4a2e1f', '#553828'] }    // proposta: mais escuro que o café
];

const CORES_MOLDE = ['#2b2b2b', '#555555', '#808080', '#aaaaaa', '#d5d5d5'];
/* \ SERVE PARA: As cores 2 a 6 originais (o personagem cinza). É o 'Molde cinza' da aba Cor. */

const FALAS = {
/*
  \ SERVE PARA: O que o personagem diz quando você mexe nele. Cada tipo de mudança tem a sua lista, e a frase é sorteada
  \ (sem repetir a última, veja reagir). Acrescente frases à vontade: curtas (o balão tem 2 linhas) e na voz do personagem, que é humano.
*/
  inicio:    ['Oi! Vamos me montar?', 'Pronto para criar alguém novo?', 'Começa por onde?', 'Me deixa com a sua cara.',
              'Ainda não tenho rosto... socorro!', 'Uma folha em branco, que emoção!'],
  mais:      ['Opa, gostei!', 'Isso! Mais um pouco?', 'Ficou com mais presença.', 'Agora sim, encorpado!',
              'Tô me sentindo poderoso.', 'Mais é mais!', 'Cabe mais um pouquinho?'],
  menos:     ['Mais enxuto.', 'Leve e prático.', 'Hmm, discreto.', 'Menos é mais, né?', 'Sequinho!', 'Elegância é tudo.'],
  alto:      ['Daqui de cima dá pra ver a TV melhor!', 'Cresci!', 'Cuidado com o batente da porta!', 'O ar aqui em cima é outro.',
              'Agora alcanço a prateleira de cima.'],
  baixo:     ['Cabe no sofá com folga.', 'Baixinho, mas estiloso.', 'Tamanho não é documento!', 'Perto do chão, longe dos problemas.',
              'Agora ninguém me acha no esconde-esconde.'],
  aleatorio: ['Quem é esse?!', 'Surpresa!', 'Gostei desse aí.', 'Visual novo!', 'Eu nem me reconheço!', 'Sorteio do dia!',
              'Esse eu não esperava.', 'Roda a roleta de novo?'],
  cor:       ['Gostei desse tom.', 'Combinou!', 'Pegou um solzinho?', 'Essa cor me caiu bem.', 'Uma cor nova, uma vida nova.'],
  sexo:      ['Novo corpo, novo estilo!', 'Troca feita.', 'Me sinto outra pessoa!', 'Bora ver como fica.'],
  estilo:    ['Estilo novo!', 'Mudei o visual.', 'Assim combina mais comigo.', 'Gostei desse jeito.'],
  perfil:    ['Corpo novo!', 'Que tal esse porte?', 'Andei treinando...', 'Me sinto outra pessoa!', 'Esse é o meu tipo físico.'],
  expressao: ['Fiz essa cara!', 'Como estou?', 'Hmm, combinou.', 'Treinei no espelho.', 'Essa cara diz tudo.',
              'Melhor ângulo, né?'],
  separar:   ['Cada lado com seu estilo.', 'Um pouco de assimetria!', 'Lado A, lado B.', 'Ninguém é perfeitamente simétrico.'],
  unir:      ['Tudo simétrico de novo.', 'Equilíbrio restaurado.', 'Espelhinho!'],
  breve:     ['Isso ainda está sendo desenhado...', 'Calma, em breve!', 'O lápis ainda tá na mão.', 'Volta aqui daqui a pouco!'],
  padrao:    ['De volta ao começo.', 'Tudo zerado!', 'Começar de novo também é bom.', 'Página em branco outra vez.'],
  opacidade: ['Tô sumindo!', 'Dá pra ver através de mim?', 'Modo discreto.', 'Uuuuh...'],
  sem:       ['Assim fica mais limpo.', 'Sumiu!', 'Cadê? Cadê?', 'Ué, cadê aquilo que tava aqui?', 'Menos uma coisa pra lavar.'],
  vestir:    ['Que tal?', 'Ficou bom em mim!', 'Visual novo!', 'Pronto pra sair!', 'Combina com o meu jeito.',
              'Tá na moda isso?', 'Serviu certinho!'],
  dentro:    ['Arrumadinho!', 'Pronto pra entrevista.', 'Camisa no lugar.', 'Do jeito que a vó gosta.'],
  tirar:     ['Mais à vontade.', 'Tirei.', 'Ufa, que alívio.', 'Hora de lavar isso.', 'Ei, tá ventando aqui!'],
  farda:     ['Visual no padrão do quartel!', 'Regulamento é regulamento!', 'Um trato no visual, ordem do comandante!'],
  baixa:     ['Dei baixa! Voltei ao meu visual.', 'À paisana, com o meu visual de volta!'],
  vazio:     ['Nada para desfazer.', 'Não tem mais volta, foi tudo.', 'Já tô no começo!']
};

const EXPRESSOES = [
  { id: 'neutra',   rotulo: 'Neutra',   formas: { olhos: 0,  sobrancelhas: 0,  boca: 0 } },
  { id: 'feliz',    rotulo: 'Feliz',    formas: { olhos: 0,  sobrancelhas: 1,  boca: 1 } },
  { id: 'triste',   rotulo: 'Triste',   formas: { olhos: -1, sobrancelhas: 2,  boca: -2 } },
  { id: 'brava',    rotulo: 'Brava',    formas: { olhos: 0,  sobrancelhas: -2, boca: 0 } },
  { id: 'surpresa', rotulo: 'Surpresa', formas: { olhos: 2,  sobrancelhas: 1,  boca: 2 } }
];
/*
  \ SERVE PARA: As expressões prontas do cartão 'Expressões'. Cada uma é uma receita: o nível de FORMATO de cada grupo do rosto
  \ (os dois lados ficam iguais). Para criar outra, acrescente uma linha: serve qualquer grupo de GRUPOS (ex.: nariz: 1).
  \ O cartão marca a expressão quando todas as partes estão exatamente na receita.
*/

const PERFIS = [
  { id: 'seco',         rotulo: 'Seco',         formas: { ombros: -2, bracos: -2, peito: -2, abdomen: -1, quadril: -1, pernas: -2, testa: -2, bochecha: -2 }, estilos: { abdomen: 'mirrado' } },
  { id: 'magro',        rotulo: 'Magro',        formas: { ombros: -1, bracos: -1, peito: -1, abdomen: -1, quadril: -1, pernas: -1, testa: -1, bochecha: -1 }, estilos: { abdomen: 'natural' } },
  { id: 'normal',       rotulo: 'Normal',       formas: { ombros: 0,  bracos: 0,  peito: 0,  abdomen: 0,  quadril: 0,  pernas: 0,  testa: 0,  bochecha: 0  }, estilos: { abdomen: 'natural' } },
  { id: 'sarado',       rotulo: 'Sarado',       formas: { ombros: 1,  bracos: 1,  peito: 1,  abdomen: 0,  quadril: 0,  pernas: 1,  testa: 2,  bochecha: 1  }, estilos: { peito: 'definido', abdomen: 'sarado' } },
  { id: 'gordo',        rotulo: 'Gordo',        formas: { ombros: 1,  bracos: 1,  peito: 2,  abdomen: 2,  quadril: 2,  pernas: 2,  testa: 1,  bochecha: 2  }, estilos: { abdomen: 'natural' } },
  { id: 'curvilinea',   rotulo: 'Curvilínea',   formas: { ombros: 0,  bracos: 0,  peito: 1,  abdomen: 0,  quadril: 1,  pernas: 1 },  sexo: 'feminino' }
];
/*
  \ SERVE PARA: Os PERFIS de corpo (porte físico) do cartão 'Perfis' da guia Corpo. Como as Expressões, cada um é uma receita:
  \   formas  : o nível (tamanho) de cada grupo de GRUPOS (os dois lados ficam iguais);
  \   estilos : o estilo de cada grupo (ex.: abdomen: 'liso'). Estilo que ainda não foi desenhado em partes.js vale como
  \             o natural, então a receita já funciona hoje e fica melhor sozinha quando a Arte desenhar o estilo.
  \             Grupo da receita sem estilo aqui volta para o natural.
  \   sexo    : (opcional) o perfil só aparece nesse corpo-base (a Curvilínea é só do feminino).
  \ O comprimento e a altura geral não mudam: o perfil é o porte, não a altura. Para criar outro, acrescente uma linha.
*/

const NIVEIS = [-2, -1, 0, 1, 2];
/* \ SERVE PARA: Os níveis padrão de uma fileira de miniaturas (altura e comprimento sempre usam estes cinco). */

const FUNDOS = ['tirinha', 'verde', 'transparente'];

const ZOOMS = [0.25, 0.4, 0.5, 0.8, 1, 2, 3, 4, 5, 6];
/*
  \ SERVE PARA: As distâncias da câmera, da mais longe à mais perto. A barra de zoom anda por esta lista, de uma em uma.
  \ Abaixo de 1, use só números em que 64 dividido por ele dá um número par inteiro (0,8 = 80, 0,5 = 128...): é o tamanho
  \ da folha da tela, e assim os pixels do personagem não se perdem. Acima de 1, só números inteiros.
*/

const TELA_CELULAR = window.matchMedia('(max-width: 720px)');
/*
  \ SERVE PARA: Saber se a tela é de celular. TELA_CELULAR.matches é true quando a página tem até 720px de largura.
  \ É o MESMO limite do bloco '@media (max-width: 720px)' do style.css: se mudar um, mude o outro.
  \ No celular o painel fica "focado": só um cartão aberto por vez (veja criarCartao).
*/
/* \ SERVE PARA: Os fundos que existem. O nome é o mesmo usado no HTML (data-fundo) e no CSS. */


// =============================================================================
// ETAPA 8: A INTERFACE
// =============================================================================

// ---------- Atalhos ----------

const $ = id => document.getElementById(id);
/* \ SERVE PARA: Atalho: $('balao') é o mesmo que document.getElementById('balao'). */

const comSinal = n => (n > 0 ? '+' + n : String(n));
/* \ SERVE PARA: Escrever um nível com sinal: 2 -> '+2', -1 -> '-1', 0 -> '0'. */

const sortear = lista => lista[Math.floor(Math.random() * lista.length)];
/* \ SERVE PARA: Escolher um item qualquer de uma lista. */

function criarElemento(tag, propriedades, filhos) {
/*
  \ SERVE PARA: Criar um elemento HTML de uma vez: a etiqueta, as propriedades e o que vai dentro.
  \ Ex.: criarElemento('span', { className: 'selo', textContent: 'em breve' })
  \ COMO FUNCIONA: cria o elemento, copia as propriedades (Object.assign) e põe os filhos dentro, na ordem.
*/
  const elemento = document.createElement(tag);
  Object.assign(elemento, propriedades || {});
  (filhos || []).forEach(filho => elemento.append(filho));
  return elemento;
}

function svgPixels(linhas) {
/* \ SERVE PARA: Transformar uma lista de linhas de '0' e '1' em quadradinhos SVG (um <rect> por pixel pintado). */
  let svg = '';
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      if (linha[x] !== '0') svg += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="currentColor"/>';
    }
  });
  return svg;
}

function porIcone(botao, nomeIcone) {
/*
  \ SERVE PARA: Pôr (ou trocar) o ícone em pixel art de um botão, sem apagar o texto dele.
  \ COMO FUNCIONA: tira o <svg> antigo, se houver, e põe o novo no começo do botão. O <span class="bt-texto">
  \ (quando existe) continua lá: no computador aparecem ícone + texto; no celular o CSS esconde o texto.
  \ É a ÚNICA função que desenha ícones nos botões (desfazer, som, tema, recomeçar...).
*/
  const antigo = botao.querySelector('svg');
  if (antigo) antigo.remove();
  botao.insertAdjacentHTML('afterbegin', iconeSvg(ICONES_BOTOES[nomeIcone]));
}

function iconeSvg(linhas) {
/*
  \ SERVE PARA: Um ícone em pixel art pronto para pôr num botão (<svg> com os quadradinhos).
  \ shape-rendering="crispEdges" deixa as bordas retas; fill="currentColor" usa a cor do texto do botão (troca no modo noturno).
*/
  return '<svg viewBox="0 0 ' + linhas[0].length + ' ' + linhas.length + '" shape-rendering="crispEdges" aria-hidden="true">' + svgPixels(linhas) + '</svg>';
}


// ---------- Miniaturas: o personagem fotografado em cada opção ----------

function guardarEstadoRapido() {
/* \ SERVE PARA: Uma cópia rápida do que as miniaturas mexem (formas, comprimentos, estilos, corpo-base, cores, horário do dia, itens vestidos e por dentro, partes SEM), para desfazer depois de fotografar. */
  return { formas: Object.assign({}, formas), comprimentos: Object.assign({}, comprimentos), estilos: Object.assign({}, estilosEscolhidos), temperatura: forcaDaTemperatura, horario: horarioAtual, sexo: sexoAtual, paleta: PALETA.slice(), itens: [...itensVestidos], porDentro: [...itensPorDentro], alturasDosItens: Object.assign({}, alturasDosItens), golasDosItens: Object.assign({}, golasDosItens), camadasTiradas: [...camadasTiradas], sem: [...partesOcultas], separados: Object.assign({}, ladosSeparados) };
}

function voltarEstadoRapido(copia) {
/* \ SERVE PARA: Voltar a cópia feita por guardarEstadoRapido (sem histórico, sem redesenhar). */
  Object.assign(formas, copia.formas);
  Object.keys(comprimentos).forEach(nome => delete comprimentos[nome]);
  Object.assign(comprimentos, copia.comprimentos);
  Object.keys(estilosEscolhidos).forEach(nome => delete estilosEscolhidos[nome]);
  Object.assign(estilosEscolhidos, copia.estilos);
  forcaDaTemperatura = copia.temperatura;
  horarioAtual = copia.horario;
  sexoAtual = copia.sexo;
  copia.paleta.forEach((cor, i) => { PALETA[i] = cor; });
  itensVestidos.clear();
  copia.itens.forEach(idItem => itensVestidos.add(idItem));
  itensPorDentro.clear();
  copia.porDentro.forEach(idItem => itensPorDentro.add(idItem));
  Object.keys(alturasDosItens).forEach(idItem => delete alturasDosItens[idItem]);
  Object.assign(alturasDosItens, copia.alturasDosItens);
  Object.keys(golasDosItens).forEach(idItem => delete golasDosItens[idItem]);
  Object.assign(golasDosItens, copia.golasDosItens);
  camadasTiradas.clear();
  copia.camadasTiradas.forEach(camada => camadasTiradas.add(camada));
  partesOcultas.clear();
  copia.sem.forEach(nome => partesOcultas.add(nome));
  Object.keys(ladosSeparados).forEach(idGrupo => delete ladosSeparados[idGrupo]);   // a foto de um perfil une os lados: o interruptor 'Separar' do usuário volta
  Object.assign(ladosSeparados, copia.separados);
}

let versaoDosDesenhos = 0;
/* \ SERVE PARA: (0-07-002) Muda ao sair do modo Desenvolvedor: os desenhos podem ter mudado, então as fotos guardadas não valem mais (veja assinaturaDaFoto). */

function assinaturaDaFoto(comCor) {
/*
  \ SERVE PARA: (0-07-002) Um texto com tudo o que muda a foto de uma miniatura. Assinatura igual = foto igual: não precisa fotografar de novo.
  \ Roda depois de 'simular', com o personagem do jeito que vai sair na foto.
  \ As cores (pele, temperatura, horário e cores escolhidas) só entram nas fileiras de cor: as outras fotos são de manequim (vestirManequim).
  \ CUIDADO: se um dia o motor de desenho consultar uma escolha nova do usuário, acrescente ela em guardarEstadoRapido (ou aqui).
*/
  const estado = guardarEstadoRapido();
  delete estado.separados;   // só muda o painel, não o desenho
  if (!comCor) { delete estado.paleta; delete estado.temperatura; delete estado.horario; }
  return JSON.stringify([versaoDosDesenhos, estado, opacidadesEscolhidas, comCor ? coresDasPartes : 0]);
}

function vestirManequim() {
/*
  \ SERVE PARA: Deixar o personagem com as cores de MANEQUIM para uma foto do painel (0-06-013): o molde cinza, sem a
  \ temperatura das sombras, ao meio-dia e, enquanto pintandoManequim estiver ligado, com as roupas na cor padrão do modelo.
  \ Só para fotos: quem chama guarda o estado antes (guardarEstadoRapido) e volta depois (voltarEstadoRapido).
*/
  CORES_MOLDE.forEach((cor, i) => { PALETA[i + 2] = cor; });
  forcaDaTemperatura = 0;
  horarioAtual = 'meiodia';
}

function renderizarFileira(fileira) {
/*
  \ SERVE PARA: Fotografar cada opção de uma fileira de miniaturas, todas com o MESMO recorte (para dar para comparar).
  \ As fotos saem em cinza, como um manequim (vestirManequim), menos nas fileiras de cor (comCor: tom, temperatura e horário),
  \ que existem justamente para mostrar a cor.
  \ DEVOLVE: true se fotografou alguma coisa; false se todas as fotos já estavam certas.
  \ ETAPAS:
  \   1. Guarda o estado de agora. Simula cada opção e compara a assinatura dela com a da última foto (assinaturaDaFoto):
  \      se nenhuma mudou, para aqui (0-07-002: é isso que deixa o clique rápido).
  \   2. Simula cada opção e mede onde as partes da fileira ficam; junta tudo num retângulo só.
  \   3. Transforma esse retângulo num quadrado (com 2 pixels de folga, no mínimo 14x14) centralizado nas partes.
  \   4. Simula de novo cada opção que mudou (ou todas, se o quadrado mudou), veste o manequim (se não for fileira de cor), monta o personagem e copia o quadrado para a miniatura dela.
  \   5. Volta o estado de agora. (A miniatura do título do cartão é outra coisa: veja renderizarIdentificacao.)
*/
  const estadoReal = guardarEstadoRapido();
  const assinaturas = fileira.valores.map(valor => {
    voltarEstadoRapido(estadoReal);
    fileira.simular(valor);
    return assinaturaDaFoto(fileira.comCor);
  });
  const antigas = fileira.assinaturas || [];
  if (assinaturas.every((assinatura, i) => assinatura === antigas[i])) { voltarEstadoRapido(estadoReal); return false; }

  let x1 = 64, y1 = 64, x2 = 0, y2 = 0;
  fileira.valores.forEach(valor => {
    voltarEstadoRapido(estadoReal);
    fileira.simular(valor);
    const caixa = caixaDasPartes(fileira.partesFoco);
    x1 = Math.min(x1, caixa[0]); y1 = Math.min(y1, caixa[1]);
    x2 = Math.max(x2, caixa[2]); y2 = Math.max(y2, caixa[3]);
  });

  const lado = Math.min(64, Math.max(14, Math.max(x2 - x1, y2 - y1) + 4));
  const recorteX = Math.max(0, Math.min(64 - lado, Math.round((x1 + x2 - lado) / 2)));
  const recorteY = Math.max(0, Math.min(64 - lado, Math.round((y1 + y2 - lado) / 2)));
  const recorte = [recorteX, recorteY, lado].join();
  const mesmoRecorte = recorte === fileira.recorte;
  const fotografar = miniatura => {
    miniatura.width = miniatura.height = lado;
    const pincel = miniatura.getContext('2d');
    pincel.imageSmoothingEnabled = false;
    pincel.clearRect(0, 0, lado, lado);
    pincel.drawImage(canvasMontagem, recorteX, recorteY, lado, lado, 0, 0, lado, lado);
  };

  fileira.valores.forEach((valor, i) => {
    if (mesmoRecorte && assinaturas[i] === antigas[i]) return;   // esta foto já está certa
    voltarEstadoRapido(estadoReal);
    fileira.simular(valor);
    if (!fileira.comCor) vestirManequim();
    pintandoManequim = !fileira.comCor;
    montarPersonagem();
    pintandoManequim = false;
    fotografar(fileira.miniaturas[i]);
  });
  voltarEstadoRapido(estadoReal);
  fileira.assinaturas = assinaturas;
  fileira.recorte = recorte;
  return true;
}

function partesDeIdentificacao(lista) {
/*
  \ SERVE PARA: As partes que a miniatura de identificação recorta. Num par (esquerda e direita), fica só o lado DIREITO
  \ do corpo (o que aparece à esquerda da tela): ex.: Braços -> só bracoDir. Vale também para as peças das roupas.
  \ Sem lista (null) = o corpo todo.
*/
  if (!lista) return null;
  return lista.filter(nome => !(/Esq$/.test(nome) && lista.includes(nome.replace(/Esq$/, 'Dir'))));
}

function renderizarIdentificacao(identificacao) {
/*
  \ SERVE PARA: Fotografar a miniatura de identificação do título de um cartão: sempre a ARTE PADRÃO (todas as partes
  \ no nível 0, estilo natural, sem roupa), no gênero de agora e em cinza, como um MANEQUIM (0-06-013): sem o tom de
  \ pele, a temperatura e o horário do dia; as roupas na cor padrão do modelo, não na escolhida. Não muda quando você mexe no personagem: ela
  \ serve para reconhecer o cartão de primeira.
  \ ROSTO: as partes do rosto (olhos, sobrancelhas, nariz, boca) só aparecem se forem do próprio cartão. Assim os
  \ cartões do Corpo, da Cabeça e da Cor mostram o personagem sem rosto, e o cartão Olhos mostra só o olho.
  \ PARTES PEQUENAS: o quadrado mínimo é de 8x8 (e não 14x14, como nas fileiras), para a parte encher a miniatura.
  \ ETAPAS:
  \   1. Se nada que muda a foto mudou (gênero, opacidades e desenhos), não faz nada (economiza tempo) e devolve false. No fim, devolve true.
  \   2. Guarda o estado de agora e monta o personagem padrão em cinza (vestirManequim e pintandoManequim),
  \      escondendo as partes do rosto que não são do cartão;
  \      'preparar' acrescenta o que o cartão pedir (ex.: vestir um modelo).
  \   3. Recorta um quadrado em volta das partes (2 pixels de folga, no mínimo 8x8) e copia para a miniatura.
  \   4. Volta o estado de agora.
*/
  const chave = [versaoDosDesenhos, sexoAtual, JSON.stringify(opacidadesEscolhidas)].join('|');
  if (identificacao.chave === chave) return false;
  identificacao.chave = chave;
  const estadoReal = guardarEstadoRapido();
  vestirManequim();
  partesDoCorpo().forEach(nome => { formas[nome] = limitarNivel(0, nome); });
  Object.keys(comprimentos).forEach(nome => delete comprimentos[nome]);
  Object.keys(estilosEscolhidos).forEach(nome => delete estilosEscolhidos[nome]);   // a arte padrão usa o estilo natural
  partesOcultas.clear();
  const partesDoCartao = identificacao.partes || [];
  partesOpcionais().filter(nome => !partesDoCartao.includes(nome)).forEach(nome => partesOcultas.add(nome));   // o rosto só entra se for do cartão
  itensVestidos.clear();
  itensPorDentro.clear();
  Object.keys(alturasDosItens).forEach(idItem => delete alturasDosItens[idItem]);   // a foto do título mostra a altura e a gola desenhadas
  Object.keys(golasDosItens).forEach(idItem => delete golasDosItens[idItem]);
  camadasTiradas.clear();   // e todas as camadas (o cabelo com a franja)
  if (identificacao.preparar) identificacao.preparar();
  pintandoManequim = true;
  montarPersonagem();
  pintandoManequim = false;
  const [x1, y1, x2, y2] = caixaDasPartes(identificacao.partes || undefined);
  const lado = Math.min(64, Math.max(8, Math.max(x2 - x1, y2 - y1) + 4));
  const recorteX = Math.max(0, Math.min(64 - lado, Math.round((x1 + x2 - lado) / 2)));
  const recorteY = Math.max(0, Math.min(64 - lado, Math.round((y1 + y2 - lado) / 2)));
  identificacao.canvas.width = identificacao.canvas.height = lado;
  const pincel = identificacao.canvas.getContext('2d');
  pincel.imageSmoothingEnabled = false;
  pincel.clearRect(0, 0, lado, lado);
  pincel.drawImage(canvasMontagem, recorteX, recorteY, lado, lado, 0, 0, lado, lado);
  voltarEstadoRapido(estadoReal);
  return true;
}

const TEMPO_DAS_FOTOS = 12;
/* \ SERVE PARA: (0-07-002) Quantos milissegundos seguidos as fotos podem ocupar o navegador. Passou disso, o resto fica para o próximo quadro. */

let pedidoMiniaturas = 0;
function agendarMiniaturas() {
/*
  \ SERVE PARA: Refazer as miniaturas logo depois do próximo quadro do navegador (o personagem muda na tela antes delas).
  \ COMO FUNCIONA: várias mudanças seguidas pedem várias vezes, mas só a primeira agenda; as fotos saem uma vez só.
  \ (0-07-002) Só entram as fileiras que estão À VISTA: as de um cartão fechado, de outra aba ou dos detalhes fechados esperam
  \ até aparecer. E as fotos saem aos poucos (TEMPO_DAS_FOTOS): num celular lento, a página continua respondendo entre uma fileira e outra.
  \ Quando o tempo acaba, a função se agenda de novo; as fileiras já prontas são puladas (renderizarFileira devolve false).
  \ No fim redesenha o quadro, porque as fotos usaram a folha de montagem como rascunho.
*/
  if (pedidoMiniaturas) return;
  pedidoMiniaturas = requestAnimationFrame(() => setTimeout(() => {   // setTimeout: deixa o navegador mostrar o personagem antes das fotos
    pedidoMiniaturas = 0;
    if (editorAberto()) return;   // no modo Desenvolvedor o painel está escondido; ao sair, as fotos são refeitas
    const limite = performance.now() + TEMPO_DAS_FOTOS;
    const passouDoTempo = fotografou => fotografou && performance.now() > limite;   // só conta depois de uma foto: assim sempre anda
    const faltou = identificacoesDoPainel.some(identificacao => passouDoTempo(renderizarIdentificacao(identificacao)))
      || fileirasDeMiniaturas.some(fileira => !fileira.caixa.closest('[hidden]') && passouDoTempo(renderizarFileira(fileira)));
    desenharTudo();
    if (faltou) agendarMiniaturas();
  }, 0));
}


// ---------- Peças do painel ----------

function criarFileira(config) {
/*
  \ SERVE PARA: Uma fileira de miniaturas clicáveis (funciona como botões de rádio: só uma fica escolhida).
  \ RECEBE um objeto com:
  \   rotulo     : o nome da fileira (ex.: 'Formato').
  \   valores    : as opções (padrão: os níveis -2 a +2). rotulos: o texto de cada uma (padrão: o nível com sinal).
  \   lerValor   : função que diz qual opção está escolhida agora.
  \   escolher   : função que muda de verdade (com histórico), ao clicar.
  \   simular    : função que muda só para a foto da miniatura (sem histórico).
  \   partesFoco : as partes que a miniatura recorta (null = o corpo todo).
  \   bloqueado  : (opcional) função que diz se uma opção está proibida agora: o botão dela fica apagado e não funciona.
  \   comCor     : true nas fileiras que mostram COR (tom, temperatura, horário): as fotos não saem em cinza de manequim.
  \ A opção de valor 'sem' (partes que podem faltar, como os olhos) ganha a classe .mini-sem: um visual próprio, para ser notada.
  \ ETAPAS:
  \   1. Monta o cabeçalho (nome + valor atual) e um botão com <canvas> para cada opção.
  \   2. Liga as setas do teclado (trocam a opção, como num grupo de rádio).
  \   3. Registra a fileira para as fotos e um atualizador que marca a opção ativa e rola até ela, se precisar.
  \ DEVOLVE: a caixa da fileira (com .fileira: as fotos, os botões e os nomes dela, que os cartões de itens usam).
*/
  const valores = config.valores || NIVEIS;
  const rotulos = config.rotulos || valores.map(comSinal);
  const textoValor = criarElemento('span', { className: 'seletor-valor' });
  const cabecalho = criarElemento('div', { className: 'seletor-cab' }, [criarElemento('span', { className: 'seletor-nome', textContent: config.rotulo }), textoValor]);
  const fila = criarElemento('div', { className: 'miniaturas' });
  fila.setAttribute('role', 'radiogroup');
  // REGRA DO DONO (23/12): até 7 opções ficam todas na MESMA linha; com 8 ou mais, quebram em linhas de 5 (veja .miniaturas no CSS).
  fila.style.setProperty('--vistas', Math.max(5, Math.min(7, valores.length)));
  fila.classList.toggle('miniaturas-em-linhas', valores.length > 7);
  fila.setAttribute('aria-label', config.rotulo);

  const miniaturas = [], botoes = [];
  valores.forEach((valor, i) => {
    const miniatura = criarElemento('canvas', { width: 16, height: 16 });
    const botao = criarElemento('button', { type: 'button', className: valor === 'sem' ? 'mini mini-sem' : 'mini', onclick: () => config.escolher(valor) },
      [miniatura, criarElemento('span', { className: 'mini-num', textContent: rotulos[i] })]);
    if (String(rotulos[i]).length > 4) botao.classList.add('mini-nome');   // nome comprido (um modelo): letra menor, para caber
    botao.setAttribute('role', 'radio');
    botao.setAttribute('aria-label', config.rotulo + ': ' + rotulos[i]);
    fila.append(botao);
    miniaturas.push(miniatura);
    botoes.push(botao);
  });

  fila.addEventListener('keydown', evento => {
    const passo = (evento.key === 'ArrowRight' || evento.key === 'ArrowUp') ? 1
      : (evento.key === 'ArrowLeft' || evento.key === 'ArrowDown') ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const atual = valores.indexOf(config.lerValor());
    let novo = (atual < 0 ? Math.floor(valores.length / 2) : atual) + passo;
    while (botoes[novo] && (botoes[novo].hidden || botoes[novo].disabled)) novo += passo;   // pula os modelos escondidos pela busca e os proibidos
    if (!botoes[novo]) return;                                   // já está na ponta da fileira
    config.escolher(valores[novo]);
    botoes[novo].focus();
  });

  const caixa = criarElemento('div', { className: 'seletor' }, [cabecalho, fila]);
  const fileira = { miniaturas: miniaturas, botoes: botoes, simular: config.simular, partesFoco: config.partesFoco || null, valores: valores, comCor: !!config.comCor, nomes: rotulos, caixa: caixa };
  fileirasDeMiniaturas.push(fileira);
  caixa.fileira = fileira;

  atualizadoresDoPainel.push(() => {
    const escolhida = valores.indexOf(config.lerValor());
    textoValor.textContent = escolhida < 0 ? '--' : rotulos[escolhida];
    botoes.forEach((botao, i) => {
      const ligado = i === escolhida;
      botao.classList.toggle('ativo', ligado);
      botao.setAttribute('aria-checked', ligado ? 'true' : 'false');
      if (config.bloqueado) botao.disabled = config.bloqueado(valores[i]);
      // Só um botão da fileira recebe o Tab (o escolhido, ou o do meio se nenhum estiver): as setas fazem o resto.
      botao.tabIndex = (ligado || (escolhida < 0 && i === Math.floor(valores.length / 2))) ? 0 : -1;
    });
    if (escolhida >= 0 && fila.scrollWidth > fila.clientWidth) {
      // Fileira que desliza (no celular, com mais de 5 opções): rola de lado até a escolhida ficar à vista (sem mexer na página).
      // A posição do botão é medida em relação à própria fileira (getBoundingClientRect), não à página.
      const botao = botoes[escolhida];
      const esquerda = botao.getBoundingClientRect().left - fila.getBoundingClientRect().left + fila.scrollLeft;
      if (esquerda < fila.scrollLeft) fila.scrollLeft = esquerda - 4;
      else if (esquerda + botao.offsetWidth > fila.scrollLeft + fila.clientWidth) fila.scrollLeft = esquerda + botao.offsetWidth - fila.clientWidth + 8;
    }
  });
  return caixa;
}

function criarChave(texto, aoMudar) {
/*
  \ SERVE PARA: Um interruptor (como o 'Separar esquerda e direita').
  \ COMO FUNCIONA: por baixo é um checkbox escondido; o trilho com a bolinha é desenhado pelo CSS (.chave-trilho).
  \ DEVOLVE: { rotulo, caixa } (o rótulo vai para a tela; a caixa é o checkbox, para marcar ou desmarcar).
*/
  const caixa = criarElemento('input', { type: 'checkbox', onchange: () => aoMudar(caixa.checked) });
  const rotulo = criarElemento('label', { className: 'chave' }, [caixa, criarElemento('span', { className: 'chave-trilho' }), document.createTextNode(texto)]);
  return { rotulo: rotulo, caixa: caixa };
}

function criarCartao(config) {
/*
  \ SERVE PARA: A "casca" de todo cartão que abre e fecha.
  \ RECEBE: { id, titulo, partesFoco, montarConteudo(caixa), resumo(), identificacao (opcional), inativo() (opcional) }.
  \   identificacao: { partes, preparar, osDoisLados }. 'osDoisLados: true' mantém os dois lados de um par na foto
  \   (as Expressões mostram o rosto inteiro); sem ele, num par fica só o lado direito do corpo.
  \   Fechado: miniatura de identificação + título + resumo + setinha.
  \   A miniatura do título é FIXA: a arte padrão das partes do cartão (veja renderizarIdentificacao). 'identificacao'
  \   pode trocar as partes e preparar o personagem da foto ({ partes, preparar() }; ex.: o cartão de um tipo de roupa
  \   veste o primeiro modelo).
  \   Aberto : o conteúdo (as fileiras), montado por 'montarConteudo'.
  \   inativo: quando devolve true, o cartão continua no lugar, mas ACINZENTADO e sem aceitar cliques no conteúdo
  \   (ex.: "Cor do cabelo" com o personagem careca). O 'resumo' deve dizer o motivo.
  \ ETAPAS:
  \   1. Monta o cabeçalho (um botão do tamanho da linha toda) e a caixa do conteúdo.
  \   2. Chama montarConteudo e registra a miniatura de identificação do título.
  \   3. Ao clicar, abre ou fecha. Ao ABRIR, as partes do cartão piscam no desenho e toca um bip.
  \      No celular, abrir um cartão fecha os outros e rola a tela até ele (o painel fica focado numa parte só).
  \   4. Registra um atualizador que mantém a classe 'aberto', o aria-expanded, o resumo e o acinzentado em dia.
*/
  const miniatura = criarElemento('canvas', { className: 'cartao-mini', width: 16, height: 16 });
  const resumo = criarElemento('span', { className: 'cartao-resumo' });
  const seta = criarElemento('span', { className: 'seta' });   // a setinha (desenhada no CSS)
  seta.setAttribute('aria-hidden', 'true');
  const cabecalho = criarElemento('button', { type: 'button', className: 'cartao-cab' }, [
    miniatura,
    criarElemento('span', { className: 'cartao-textos' }, [criarElemento('span', { className: 'cartao-titulo', textContent: config.titulo }), resumo]),
    seta
  ]);
  const conteudo = criarElemento('div', { className: 'cartao-corpo', id: 'corpo-' + config.id });
  cabecalho.setAttribute('aria-controls', conteudo.id);
  const cartao = criarElemento('article', { className: 'cartao' }, [cabecalho, conteudo]);

  config.montarConteudo(conteudo);
  const identificacao = config.identificacao || { partes: config.partesFoco };
  const partesDaFoto = identificacao.osDoisLados ? identificacao.partes : partesDeIdentificacao(identificacao.partes);
  identificacoesDoPainel.push({ canvas: miniatura, partes: partesDaFoto, preparar: identificacao.preparar || null, chave: '' });

  const mostrarAbertoOuFechado = () => {
    const aberto = cartoesAbertos.has(config.id);
    cartao.classList.toggle('aberto', aberto);
    conteudo.hidden = !aberto;
    cabecalho.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    cabecalho.title = aberto ? 'Esconder as variações' : 'Ver as variações';
  };
  cabecalho.onclick = () => {
    const abrir = !cartoesAbertos.has(config.id);
    if (abrir && TELA_CELULAR.matches) idsDosCartoesQueAbrem().forEach(id => cartoesAbertos.delete(id));   // celular: fecha os outros
    if (abrir) cartoesAbertos.add(config.id); else cartoesAbertos.delete(config.id);
    atualizarTela();   // atualiza TODOS os cartões (no celular, os outros acabaram de fechar)
    if (abrir) {
      realcar(config.partesFoco, true);
      tocarBip(3, 'triangle');
      if (TELA_CELULAR.matches) cartao.scrollIntoView({ block: 'start', behavior: 'smooth' });   // traz o cartão para logo abaixo do quadro
    }
  };
  atualizadoresDoPainel.push(() => {
    mostrarAbertoOuFechado();
    resumo.textContent = config.resumo();
    const inativo = !!config.inativo && config.inativo();
    cartao.classList.toggle('inativo', inativo);
    conteudo.inert = inativo;   // inert = nada ali dentro recebe clique nem teclado
  });
  return cartao;
}

function cartaoEmBreve(titulo) {
/* \ SERVE PARA: Um cartão tracejado, que não abre, para partes que ainda não têm variações. */
  return criarElemento('article', { className: 'cartao cartao-breve' }, [
    criarElemento('div', { className: 'cartao-cab' }, [
      criarElemento('span', { className: 'cartao-textos' }, [criarElemento('span', { className: 'cartao-titulo', textContent: titulo })]),
      criarElemento('span', { className: 'selo', textContent: 'variações em breve' })
    ])
  ]);
}

function criarLinhaDeCor(rotulo, nomes, letra, semOpacidade) {
/*
  \ SERVE PARA: A linha de cor de uma área (letra) no cartão: amostras (as 'opcoes'), um seletor livre e o botão 'Padrão' (volta à cor do código).
  \ RECEBE: o nome da linha, as partes que ela pinta de uma vez (o grupo unido) ou só uma (um lado) e a letra da área.
  \   semOpacidade: true = sem o deslizante embaixo (nos itens de vestir, a opacidade fica nos Detalhes).
*/
  const opcoes = PARTES[nomes[0]].cores[letra].opcoes;
  const amostras = opcoes.map(hex => criarElemento('button', {
    type: 'button', className: 'amostra', title: hex, onclick: () => definirCor(nomes, letra, hex)
  }));
  amostras.forEach((botao, i) => { botao.style.backgroundColor = opcoes[i]; botao.setAttribute('aria-label', 'Cor ' + opcoes[i]); });
  const livre = criarElemento('input', { type: 'color', className: 'cor-livre', title: 'Escolher outra cor' });
  livre.oninput = () => definirCor(nomes, letra, livre.value, true);
  const padrao = criarElemento('button', { type: 'button', className: 'bt bt-pequeno', textContent: 'Padrão', title: 'Volta à cor padrão do código', onclick: () => definirCor(nomes, letra, null) });
  const linha = criarElemento('div', { className: 'cor-linha' }, [
    criarElemento('span', { className: 'seletor-nome', textContent: rotulo }),
    criarElemento('div', { className: 'amostras' }, amostras.concat([livre, padrao]))
  ]);
  if (!semOpacidade) linha.append(criarControleDeOpacidade(nomes, letra));
  atualizadoresDoPainel.push(() => {
    const atual = corDaArea(nomes[0], letra).toLowerCase();
    amostras.forEach((botao, i) => botao.classList.toggle('ativa', opcoes[i].toLowerCase() === atual));
    livre.value = atual;
    padrao.disabled = nomes.every(nome => !(coresDasPartes[donoDaCor(nome)] && coresDasPartes[donoDaCor(nome)][letra]));
  });
  return linha;
}

function criarDeslizanteDeOpacidade(rotulo, minimo, lerValor, aoMudar) {
/*
  \ SERVE PARA: Um deslizante de opacidade (de 'minimo' a 100%, de 5 em 5), com o número ao lado. É o mesmo para as
  \ áreas de cor (criarControleDeOpacidade) e para o personagem inteiro (criarCartaoOpacidade).
  \ RECEBE: o texto da esquerda, o mínimo (%), lerValor() = a opacidade de agora (0 a 1) e aoMudar(valor 0 a 1).
  \ O deslizante se põe no valor de agora a cada atualização do painel (também depois do Desfazer).
*/
  const deslizante = criarElemento('input', { type: 'range', className: 'opacidade-deslizante', min: minimo, max: 100, step: 5, ariaLabel: rotulo });
  const numero = criarElemento('span', { className: 'opacidade-numero' });
  deslizante.oninput = () => { numero.textContent = deslizante.value + '%'; aoMudar(Number(deslizante.value) / 100); };
  atualizadoresDoPainel.push(() => {
    deslizante.value = Math.round(lerValor() * 100);
    numero.textContent = deslizante.value + '%';
  });
  return criarElemento('div', { className: 'opacidade-linha' }, [criarElemento('span', { className: 'opacidade-rotulo', textContent: rotulo }), deslizante, numero]);
}

function criarControleDeOpacidade(nomes, letra) {
/*
  \ SERVE PARA: A linha "Opacidade" debaixo de cada linha de cor (roupas, acessórios, olhos, sobrancelhas, boca...), de 0 a 100%.
  \ Vale para o item inteiro (todas as peças), como a cor. A escolha fica salva no personagem e entra no Desfazer.
*/
  return criarDeslizanteDeOpacidade('Opacidade', 0, () => alfaDaArea(nomes[0], letra), valor => definirOpacidade(nomes, letra, valor, true));
}

function criarCartaoOpacidade() {
/*
  \ SERVE PARA: O cartão "Opacidade" da guia Cor: deixa o personagem INTEIRO transparente (de 10 a 100%), no quadro e na imagem exportada.
  \ A transparência é aplicada uma vez só, sobre o personagem já montado (carimbarPersonagem): não aparecem emendas entre as partes.
*/
  return criarCartao({
    id: 'opacidade',
    titulo: 'Opacidade',
    partesFoco: null,
    montarConteudo: caixa => {
      caixa.append(criarDeslizanteDeOpacidade('Personagem', 10, () => opacidadeDoPersonagem, valor => definirOpacidadeDoPersonagem(valor, true)),
        criarElemento('p', { className: 'dica', textContent: 'Deixa o personagem inteiro transparente, de uma vez. A imagem exportada sai igual.' }));
      return null;
    },
    resumo: () => Math.round(opacidadeDoPersonagem * 100) + '%'
  });
}

function criarCartaoPerfis() {
/*
  \ SERVE PARA: O cartão 'Perfis' da guia Corpo: uma foto do corpo inteiro para cada perfil de PERFIS (Magro, Normal...),
  \ só os que servem no gênero de agora. Um clique muda o porte todo; depois dá para ajustar cada parte no cartão dela.
*/
  const perfis = perfisDoSexo();
  const partes = [...new Set(perfis.flatMap(perfil => Object.keys(perfil.formas)))].flatMap(id => GRUPOS.find(g => g.id === id).partes);
  return criarCartao({
    id: 'perfis',
    titulo: 'Perfis',
    partesFoco: partes,
    identificacao: { partes: partes, osDoisLados: true },   // a foto do título mostra o tronco inteiro (os dois braços)
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Porte físico', partesFoco: null,
        valores: perfis.map(perfil => perfil.id), rotulos: perfis.map(perfil => perfil.rotulo),
        lerValor: perfilAtual,
        escolher: id => definirPerfil(PERFIS.find(perfil => perfil.id === id)),
        simular: id => aplicarPerfil(PERFIS.find(perfil => perfil.id === id))
      });
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Muda ombros, braços, busto, abdômen, quadril e pernas de uma vez. A altura não muda.' }));
      return fileira;
    },
    resumo: () => { const id = perfilAtual(); return id ? PERFIS.find(perfil => perfil.id === id).rotulo : 'Personalizado'; }
  });
}

function criarCartaoExpressoes() {
/* \ SERVE PARA: O cartão 'Expressões' da guia Rosto: uma miniatura do rosto para cada receita de EXPRESSOES. */
  const partes = [...new Set(EXPRESSOES.flatMap(e => Object.keys(e.formas)))].flatMap(id => GRUPOS.find(g => g.id === id).partes);
  const estados = EXPRESSOES.map(() => null);
  return criarCartao({
    id: 'expressoes',
    titulo: 'Expressões',
    partesFoco: partes,
    identificacao: { partes: partes, osDoisLados: true },   // a foto do título mostra o rosto inteiro (os dois olhos)
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Receitas prontas', partesFoco: partes,
        valores: EXPRESSOES.map(e => e.id), rotulos: EXPRESSOES.map(e => e.rotulo),
        lerValor: expressaoAtual,
        escolher: id => definirExpressao(EXPRESSOES.find(e => e.id === id)),
        simular: id => Object.keys(EXPRESSOES.find(e => e.id === id).formas).forEach(idGrupo =>
          GRUPOS.find(g => g.id === idGrupo).partes.forEach(nome => { formas[nome] = limitarNivel(EXPRESSOES.find(e => e.id === id).formas[idGrupo], nome); partesOcultas.delete(nome); }))
      });
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Muda olhos, sobrancelhas e boca de uma vez. Depois dá para ajustar cada um no cartão dele.' }));
      return fileira;
    },
    resumo: () => { const id = expressaoAtual(); return id ? EXPRESSOES.find(e => e.id === id).rotulo : 'Personalizada'; }
  });
}

function fileiraDeFormato(rotulo, nomes, niveis) {
/*
  \ SERVE PARA: A configuração de uma fileira 'Formato' (a do grupo unido ou a de um lado), para criarFileira.
  \ É uma função só para as duas, de propósito. Num grupo com 'opcional', a fileira começa com a opção 'Sem'
  \ (o personagem fica sem a parte); escolher um nível traz a parte de volta.
*/
  const grupo = grupoDaParte(nomes[0]);
  const opcional = !!(grupo && grupo.opcional);
  const valores = (opcional ? ['sem'] : []).concat(niveis);
  return {
    rotulo: rotulo, valores: valores, rotulos: valores.map(valor => (valor === 'sem' ? 'Sem ' + grupo.rotulo.toLowerCase() : textoDoNivel(nomes[0], valor))), partesFoco: nomes,
    lerValor: () => valorDaFileira(nomes),
    escolher: valor => (valor === 'sem' ? definirSem(nomes) : definirForma(nomes, valor)),
    simular: valor => nomes.forEach(nome => {
      if (valor === 'sem') { partesOcultas.add(nome); return; }
      partesOcultas.delete(nome);
      formas[nome] = limitarNivel(valor, nome);
    })
  };
}

function criarCartaoGrupo(grupo) {
/*
  \ SERVE PARA: O cartão de QUALQUER grupo (Testa, Busto, Braços...). É uma função só para todos, de propósito:
  \ o que um cartão ganha, todos ganham.
  \ ETAPAS:
  \   1. Descobre o que o grupo tem: formas para escolher? comprimento próprio? Nada disso = cartão 'em breve'.
  \   2. Grupo com 2 partes e formas: interruptor 'Separar' + uma fileira 'Formato' unida + uma fileira por lado.
  \   3. Grupo com estilos (partes com 'estilos' em partes.js): fileira 'Estilo' (Natural, Liso...), a PRIMEIRA do cartão,
  \      antes do formato (pedido do dono: primeiro o jeito da parte, depois o tamanho).
  \      Grupo com comprimento: fileira 'Comprimento' (as partes que copiam o comprimento piscam junto nas fotos).
  \   4. Registra um atualizador que mostra a fileira unida OU as dos lados, conforme o interruptor.
  \   5. O resumo do título diz o estilo (se não for o natural), o formato (ou os dois lados) e o comprimento.
*/
  const partes = grupo.partes;
  const temForma = partes.some(temFormas);
  const temComprimento = partes.every(temComprimentoProprio);
  const temEstilo = idsDosEstilos(partes[0]).length > 1;   // além do natural, algum estilo desenhado em partes.js
  if (!temForma && !temComprimento && !temEstilo) return cartaoEmBreve(grupo.rotulo);
  const podeSeparar = temForma && partes.length > 1;
  const letras = areasDaParte(partes[0]);   // as áreas de cor do grupo (as partes do grupo têm as mesmas)

  return criarCartao({
    id: grupo.id,
    titulo: grupo.rotulo,
    partesFoco: partes,
    montarConteudo: caixa => {
      let primeira = null, chave = null, fileiraUnida = null, fileirasLados = [], coresUnidas = [], coresLados = [];

      if (temEstilo) {
        const ids = idsDosEstilos(partes[0]);
        const fileiraEstilo = criarFileira({
          rotulo: 'Estilo', partesFoco: partes,
          valores: ids, rotulos: ids.map(id => rotuloDoEstilo(partes[0], id)),
          lerValor: () => estilosEscolhidos[partes[0]] || 'natural',
          escolher: id => definirEstilo(partes, id),
          simular: id => partes.forEach(nome => { if (id === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = id; })
        });
        caixa.append(fileiraEstilo);
        primeira = fileiraEstilo;
      }
      if (podeSeparar) {
        chave = criarChave('Separar esquerda e direita', marcado => alternarSeparacao(grupo, marcado));
        caixa.append(chave.rotulo);
      }
      if (temForma) {
        fileiraUnida = criarFileira(fileiraDeFormato(grupo.sequencia ? 'Modelo' : 'Formato', partes, niveisDoGrupo(partes)));
        caixa.append(fileiraUnida);
        primeira = primeira || fileiraUnida;
      }
      if (podeSeparar) {
        fileirasLados = partes.map((nome, i) => criarFileira(fileiraDeFormato(grupo.rotulosPartes[i], [nome], niveisDaParte(nome))));
        fileirasLados.forEach(fileira => caixa.append(fileira));
      }
      letras.forEach(letra => {   // a cor segue o interruptor 'Separar', como as formas (uma linha por área)
        const nomeDaArea = PARTES[partes[0]].cores[letra].rotulo;
        const unida = criarLinhaDeCor('Cor · ' + nomeDaArea, partes, letra);
        coresUnidas.push(unida);
        caixa.append(unida);
        if (podeSeparar) {
          partes.forEach((nome, i) => {
            const linha = criarLinhaDeCor(nomeDaArea + ' · ' + grupo.rotulosPartes[i], [nome], letra);
            coresLados.push(linha);
            caixa.append(linha);
          });
        }
      });
      if (temComprimento) {
        const fileiraComprimento = criarFileira({
          rotulo: 'Comprimento', partesFoco: comSeguidores(partes),
          lerValor: () => comprimentos[partes[0]] || 0,
          escolher: nivel => definirComprimento(partes, nivel),
          simular: nivel => { partes.forEach(nome => { comprimentos[nome] = nivel; }); sincronizarSeguidores(); }
        });
        caixa.append(fileiraComprimento);
        if (!temForma) caixa.append(criarElemento('p', { className: 'dica', textContent: 'Os formatos de ' + grupo.rotulo.toLowerCase() + ' chegam em breve.' }));
        primeira = primeira || fileiraComprimento;
      }

      if (podeSeparar) {
        atualizadoresDoPainel.push(() => {
          const separado = !!ladosSeparados[grupo.id];
          fileiraUnida.hidden = separado;
          fileirasLados.forEach(fileira => { fileira.hidden = !separado; });
          coresUnidas.forEach(linha => { linha.hidden = separado; });
          coresLados.forEach(linha => { linha.hidden = !separado; });
          chave.caixa.checked = separado;
        });
      }
      return primeira;
    },
    resumo: () => {
      const textos = [];
      if (temEstilo && estilosEscolhidos[partes[0]]) textos.push(rotuloDoEstilo(partes[0], estilosEscolhidos[partes[0]]));
      if (temForma) {
        const textoDaEscolha = nomes => (valorDaFileira(nomes) === 'sem' ? 'sem' : textoDoNivel(nomes[0], formas[nomes[0]]));
        textos.push(podeSeparar && ladosSeparados[grupo.id]
          ? partes.map((nome, i) => grupo.rotulosPartes[i].replace(/ .*/, '').slice(0, 3) + '. ' + textoDaEscolha([nome])).join(' · ')
          : valorDaFileira(partes) === 'sem' ? 'Sem ' + grupo.rotulo.toLowerCase() : (grupo.sequencia ? 'Modelo ' : 'Formato ') + textoDaEscolha(partes));
      }
      if (temComprimento) textos.push((textos.length ? 'comprimento ' : 'Comprimento ') + comSinal(comprimentos[partes[0]] || 0));
      return textos.join(' · ');
    }
  });
}

function criarCartaoAltura() {
/*
  \ SERVE PARA: O cartão da ALTURA GERAL (fotos do corpo inteiro em cada altura).
  \ A dica embaixo explica o '--', que aparece quando algum comprimento do corpo foi ajustado sozinho.
*/
  const cartao = criarCartao({
    id: 'altura',
    titulo: 'Altura',
    partesFoco: comSeguidores(partesDaAlturaGeral()),
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Corpo inteiro', partesFoco: null,
        lerValor: alturaGeralAtual,
        escolher: definirAlturaGeral,
        simular: aplicarAlturaGeral
      });
      const dica = criarElemento('p', { className: 'dica' });
      caixa.append(fileira, dica);
      atualizadoresDoPainel.push(() => {
        dica.textContent = alturaGeralAtual() === null
          ? 'Altura em "--": algum comprimento foi ajustado sozinho. Escolha uma altura para alinhar tudo de novo.'
          : 'Põe o comprimento do corpo todo neste mesmo nível (peito, braços, barriga e pernas). A cabeça não muda. Depois dá para ajustar cada parte no cartão dela.';
      });
      return fileira;
    },
    resumo: () => { const nivel = alturaGeralAtual(); return nivel === null ? 'Ajustada por partes (--)' : 'Nível ' + comSinal(nivel); }
  });
  cartao.classList.add('cartao-destaque');
  return cartao;
}

function criarCartoesDeCorUnica() {
/*
  \ SERVE PARA: Os cartões da guia Cor para os tipos com 'corUnica' (TIPOS_DE_ITEM, no itens.js): "Cor do cabelo" e "Cor da barba".
  \ COMO FUNCIONA: a cor é UMA para o tipo inteiro (veja donoDaCor), então vale para qualquer corte e fica guardada mesmo com o
  \ personagem careca: ele já nasce com a cor certa quando o usuário escolher um cabelo.
  \ REGRA DO DONO (23/12): sem nenhum modelo vestido (careca), o cartão não some: fica acinzentado (veja 'inativo' em criarCartao).
  \ Tipo sem nenhum modelo para o gênero de agora não ganha cartão. Assim a barba, só com modelos masculinos,
  \ mostra "Cor da barba" só no masculino, e acinzentada quando o personagem estiver sem barba.
  \ DEVOLVE: a lista de cartões.
*/
  return TIPOS_DE_ITEM.filter(tipo => tipo.corUnica).map(tipo => {
    const ids = Object.keys(ITENS).filter(idItem => ITENS[idItem].tipo === tipo.id && generoPermite(idItem));
    if (!ids.length) return null;
    const vestido = () => ids.find(idItem => itensVestidos.has(idItem));
    const nome = tipo.nome.toLowerCase();
    return criarCartao({
      id: 'cor-' + tipo.id,
      titulo: (tipo.artigo === 'a' ? 'Cor da ' : 'Cor do ') + nome,
      partesFoco: ids.flatMap(pecasDoItem),
      identificacao: { partes: pecasDoItem(ids[0]), preparar: () => aplicarItem(ids[0], true) },
      montarConteudo: caixa => {
        const pecas = pecasDoItem(ids[0]), cores = ITENS[ids[0]].cores;
        caixa.append(criarLinhaDeCor(cores.A.rotulo, [pecas[0]], 'A'));
        caixa.append(criarElemento('p', { className: 'dica', textContent: 'Vale para todos os modelos: trocar de ' + nome + ' mantém a cor.' }));
        return null;
      },
      inativo: () => !vestido(),
      resumo: () => (vestido() ? ITENS[vestido()].nome : 'Sem ' + nome + ': escolha na guia ' + CATEGORIAS.find(categoria => categoria.id === guiaDoTipo(tipo)).nome)
    });
  }).filter(Boolean);
}

function criarCartaoTemperatura() {
/*
  \ SERVE PARA: O cartão 'Temperatura das sombras' da guia Cor: a força (0 a 4) com que as sombras ficam frias
  \ (azuladas) e a luz fica quente (amarelada), no personagem inteiro: pele, olhos, roupas e itens. 0 = as cores de sempre.
  \ As fotos mostram o corpo inteiro em cada força. No molde cinza só as roupas e os olhos mudam (cinza não tem cor para girar).
*/
  return criarCartao({
    id: 'temperatura',
    titulo: 'Temperatura das sombras',
    partesFoco: null,
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Força', partesFoco: null, comCor: true,
        valores: FORCAS_DA_TEMPERATURA, rotulos: FORCAS_DA_TEMPERATURA.map(String),
        lerValor: () => forcaDaTemperatura,
        escolher: definirTemperatura,
        simular: forca => { forcaDaTemperatura = forca; aquecerRampa(coresDoTom(tomAtual), forca).forEach((cor, i) => { PALETA[i + 2] = cor; }); }
      });
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Sombra fria e luz quente, como na pixel art clássica. 0 deixa as cores como foram desenhadas.' }));
      return fileira;
    },
    resumo: () => (forcaDaTemperatura ? 'Força ' + forcaDaTemperatura : 'Desligada')
  });
}

function painelCor() {
/*
  \ SERVE PARA: A aba Cor: os 7 tons de pele (com fotos, como as partes), o botão do molde cinza e o tom livre.
  \ O tom livre é um <input type="color">: você escolhe a pele e as sombras são calculadas (rampaDoTom).
*/
  return criarCartao({
    id: 'tom',
    titulo: 'Tom de pele',
    partesFoco: null,
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Do mais claro ao mais escuro', partesFoco: null, comCor: true,
        valores: TONS_PELE.map(t => t.id), rotulos: TONS_PELE.map(t => t.rotulo),
        lerValor: () => tomAtual,
        escolher: id => escolherTom(id),
        simular: id => aquecerRampa(coresDoTom(id), forcaDaTemperatura).forEach((cor, i) => { PALETA[i + 2] = cor; })
      });
      const botaoMolde = criarElemento('button', { type: 'button', className: 'bt bt-pequeno', textContent: 'Molde cinza',
        title: 'Volta às cores do molde (útil para desenhar no editor)', onclick: () => escolherTom('cinza') });
      const seletorCor = criarElemento('input', { type: 'color', value: ehCorLivre(tomAtual) ? tomAtual : '#ead4aa' });
      seletorCor.oninput = () => escolherTom(seletorCor.value, true);
      const tomLivre = criarElemento('label', { className: 'tom-livre' }, [seletorCor, criarElemento('span', { textContent: 'Tom livre' })]);
      caixa.append(fileira,
        criarElemento('div', { className: 'tom-extras' }, [tomLivre, botaoMolde]),
        criarElemento('p', { className: 'dica', textContent: 'No tom livre você escolhe a cor da pele e as sombras se ajustam sozinhas.' }));
      atualizadoresDoPainel.push(() => { botaoMolde.classList.toggle('ativo', tomAtual === 'cinza'); });
      return fileira;
    },
    resumo: () => {
      const tom = TONS_PELE.find(t => t.id === tomAtual);
      return tom ? 'Tom ' + tom.rotulo : tomAtual === 'cinza' ? 'Molde cinza' : 'Tom livre ' + tomAtual;
    }
  });
}

function painelSexo() {
/*
  \ SERVE PARA: A guia Gênero: o corpo-base, masculino ou feminino (fotos do corpo inteiro, como na altura).
  \ O corpo inteiro tem desenho feminino próprio; a cabeça e os pés são os mesmos nos dois.
*/
  return criarCartao({
    id: 'sexo',
    titulo: 'Corpo-base',
    partesFoco: null,
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Masculino ou feminino', partesFoco: null,
        valores: SEXOS.map(sexo => sexo.id), rotulos: SEXOS.map(sexo => sexo.curto),
        lerValor: () => sexoAtual,
        escolher: definirSexo,
        simular: id => { sexoAtual = id; }
      });
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Troca o desenho-base do corpo. Altura, formas e cor continuam como estão.' }));
      return fileira;
    },
    resumo: () => SEXOS.find(sexo => sexo.id === sexoAtual).rotulo
  });
}

// ---------- Roupas e Acessórios: o catálogo de itens no painel ----------

const buscasDeItens = {};
/*
  \ SERVE PARA: O que está escrito na busca de cada cartão de itens, enquanto a página está aberta: buscasDeItens.baixo = 'jeans'.
  \ Fica guardado por cartão: trocar de guia e voltar mantém a busca.
*/

const lugaresAbertos = {};
/*
  \ SERVE PARA: Qual lugar está à vista em cada cartão de itens (a posição em CAMADAS): lugaresAbertos.cima = 2 (Por cima).
  \ Sem escolha, vale a camada principal. É só a aba aberta no painel: não muda o personagem nem entra no Desfazer.
*/
const detalhesAbertos = new Set();
/* \ SERVE PARA: Os itens com o bloco "Detalhes do item" aberto. Todos começam fechados, para o cartão ficar curto. */

function textoParaBusca(texto) {
/*
  \ SERVE PARA: Deixar um texto pronto para comparar numa busca: tudo minúsculo e sem acentos ('Calça' -> 'calca').
  \ COMO FUNCIONA: normalize('NFD') separa a letra do acento ('ç' vira 'c' + o sinal), e o replace apaga os sinais.
  \ É usada pelas DUAS buscas: a do painel (itens) e a do editor (partes e peças).
*/
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function itemPassaNaBusca(idItem, busca) {
/*
  \ SERVE PARA: Saber se um item aparece com a busca de agora.
  \ REGRA: cada palavra digitada precisa aparecer no nome, no tipo (ex.: 'calça'), no gênero (ex.: 'feminino') ou nas
  \ etiquetas do item (sem ligar para maiúsculas e acentos).
  \ As etiquetas não aparecem como botões: elas são as palavras extras que a busca conhece. Busca vazia = todos aparecem.
*/
  const item = ITENS[idItem];
  const tipo = TIPOS_DE_ITEM.find(t => t.id === item.tipo);
  const texto = textoParaBusca([item.nome, tipo ? tipo.nome : '', item.genero || 'unissex'].concat(item.etiquetas || []).join(' '));
  return textoParaBusca(busca).split(/\s+/).filter(Boolean).every(palavra => texto.includes(palavra));
}

function criarOpcoesDoItem(idItem) {
/*
  \ SERVE PARA: O que aparece embaixo dos modelos quando ESTE item está vestido:
  \   - sempre à vista: a cor principal (o ajuste mais usado) e o botão "Detalhes do item";
  \   - o resto, só depois de clicar no botão (criarDetalhesDoItem).
  \ Num tipo com 'corUnica' (o cabelo), a cor principal não aparece aqui: ela tem um cartão próprio na guia Cor (criarCartoesDeCorUnica).
  \ Só aparecem as áreas a mais que o modelo tiver, como o elástico da maria-chiquinha. Uma área que segue outra ('segue') ou que é 'fixa' (as cores da bandeira) não se escolhe.
  \ DEVOLVE: a caixa com tudo isso (quem chama esconde a caixa quando o item não está vestido).
*/
  const item = ITENS[idItem];
  const pecas = pecasDoItem(idItem);
  const tipo = TIPOS_DE_ITEM.find(t => t.id === item.tipo);
  const corUnica = !!(tipo && tipo.corUnica);
  const letras = pecas.length ? Object.keys(item.cores).filter(letra => !item.cores[letra].fixa && (!corUnica || (letra !== 'A' && !item.cores[letra].segue))) : [];
  const caixa = criarElemento('div', { className: 'opcoes-do-item' });
  if (letras.length) caixa.append(criarLinhaDeCor('Cor · ' + item.cores[letras[0]].rotulo, [pecas[0]], letras[0], true));

  const detalhes = criarDetalhesDoItem(idItem, pecas, letras);
  detalhes.id = 'detalhes-' + idItem;
  const seta = criarElemento('span', { className: 'seta' });
  seta.setAttribute('aria-hidden', 'true');
  const botao = criarElemento('button', { type: 'button', className: 'bt bt-detalhes', onclick: () => {
    if (detalhesAbertos.has(idItem)) detalhesAbertos.delete(idItem); else detalhesAbertos.add(idItem);
    atualizarTela();
  } }, [
    criarElemento('span', { className: 'detalhes-textos' }, [
      criarElemento('span', { textContent: 'Detalhes do item' }),
      criarElemento('small', { textContent: resumoDosDetalhes(idItem, pecas, letras) })
    ]), seta]);
  botao.setAttribute('aria-controls', detalhes.id);
  caixa.append(botao, detalhes);
  atualizadoresDoPainel.push(() => {
    const aberto = detalhesAbertos.has(idItem);
    detalhes.hidden = !aberto;
    botao.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  });
  return caixa;
}

function resumoDosDetalhes(idItem, pecas, letras) {
/* \ SERVE PARA: A linha pequena do botão "Detalhes do item", que conta o que há lá dentro. Ex.: 'gola, barra, opacidade'. */
  const item = ITENS[idItem];
  const nomes = [];
  if (temGola(idItem)) nomes.push('gola');
  if (podeIrPorDentro(idItem)) nomes.push('barra');
  if (item.alturaAjustavel) nomes.push('altura');
  pecas.filter(nome => PARTES[nome].opcional).forEach(nome => nomes.push(PARTES[nome].opcional.toLowerCase()));
  if (letras.some((letra, i) => i > 0 && letra !== COR_DA_GOLA)) nomes.push('outras cores');
  if (letras.length) nomes.push('opacidade');
  return nomes.join(', ') || 'etiquetas';
}

function podeIrPorDentro(idItem) {
/* \ SERVE PARA: Saber se o item tem a escolha da barra (para fora ou por dentro da calça): só as roupas de cima da camada das calças. */
  return ehRoupaDeCima(idItem) && CAMADAS[camadaDoItem(idItem)].id === 'principal';
}

function criarDetalhesDoItem(idItem, pecas, letras) {
/*
  \ SERVE PARA: O conteúdo do bloco "Detalhes do item". Só entra o que o item tem:
  \   - "Gola": os tipos de GOLAS, com a cor da gola logo embaixo (a gola só recortada não tem cor);
  \   - "Barra": para fora ou por dentro da calça. Sem calça ou saia vestida, um aviso explica o que falta;
  \   - "Altura", nos itens com 'alturaAjustavel' (ex.: o chapéu mais baixo ou mais alto na cabeça);
  \   - uma fileira Com/Sem para cada camada opcional (ex.: a franja do cabelo);
  \   - as outras cores (ex.: a lente dos óculos);
  \   - a opacidade de cada área;
  \   - os balõezinhos que identificam o modelo: a camada, o gênero e as etiquetas (ex.: 'edu').
*/
  const item = ITENS[idItem];
  const caixa = criarElemento('div', { className: 'detalhes-do-item' });
  if (temGola(idItem)) {
    const fileiraDaGola = criarFileira({
      rotulo: 'Gola', partesFoco: ['peito'],
      valores: Object.keys(GOLAS), rotulos: Object.values(GOLAS).map(gola => gola.nome),
      lerValor: () => golaDoItem(idItem),
      escolher: gola => definirGolaDoItem(idItem, gola),
      simular: gola => { itensVestidos.clear(); aplicarItem(idItem, true); golasDosItens[idItem] = gola; }   // só esta roupa: um casaco por cima taparia a gola
    });
    fileiraDaGola.classList.add('seletor-modelos');   // nomes compridos, como os dos modelos
    caixa.append(fileiraDaGola);
    if (letras.includes(COR_DA_GOLA)) {
      const corDaGola = criarLinhaDeCor('Cor da gola', [pecas[0]], COR_DA_GOLA, true);
      caixa.append(corDaGola);
      atualizadoresDoPainel.push(() => { corDaGola.hidden = !camadaDaGola(idItem); });
    }
  }
  if (podeIrPorDentro(idItem)) {
    const camada = camadaDoItem(idItem);
    const fileiraDaBarra = criarFileira({
      rotulo: 'Barra', partesFoco: ['abdomen', 'quadril'],
      valores: ['fora', 'dentro'], rotulos: ['Para fora', 'Por dentro'],
      lerValor: () => (itensPorDentro.has(idItem) ? 'dentro' : 'fora'),
      escolher: valor => definirPorDentro(idItem, valor === 'dentro'),
      simular: valor => {
        [...itensVestidos].filter(outro => camadaDoItem(outro) > camada).forEach(outro => itensVestidos.delete(outro));   // o casaco taparia a barra
        if (valor === 'dentro') itensPorDentro.add(idItem); else itensPorDentro.delete(idItem);
      }
    });
    fileiraDaBarra.classList.add('seletor-modelos');
    const aviso = criarElemento('p', { className: 'aviso-barra', textContent: 'Barra: vista uma calça ou saia para escolher se esta peça fica para fora ou por dentro.' });
    caixa.append(fileiraDaBarra, aviso);
    atualizadoresDoPainel.push(() => { aviso.hidden = temCosVestido(camada); fileiraDaBarra.hidden = !aviso.hidden; });
  }
  if (item.alturaAjustavel) {
    const { min, max } = item.alturaAjustavel;
    caixa.append(criarFileira({
      rotulo: 'Altura', partesFoco: pecas,
      valores: Array.from({ length: max - min + 1 }, (_, i) => min + i),
      lerValor: () => alturaDoItem(idItem),
      escolher: altura => definirAlturaDoItem(idItem, altura),
      simular: altura => { aplicarItem(idItem, true); alturasDosItens[idItem] = altura; }
    }));
  }
  pecas.filter(nome => PARTES[nome].opcional).forEach(nome => {
    const camada = camadaDaPeca(nome);
    caixa.append(criarFileira({
      rotulo: PARTES[nome].opcional, partesFoco: pecas,
      valores: ['com', 'sem'], rotulos: ['Com', 'Sem'],
      lerValor: () => (camadasTiradas.has(camada) ? 'sem' : 'com'),
      escolher: valor => definirCamadaOpcional(camada, valor === 'com'),
      simular: valor => { aplicarItem(idItem, true); if (valor === 'com') camadasTiradas.delete(camada); else camadasTiradas.add(camada); }
    }));
  });
  letras.slice(1).filter(letra => !(letra === COR_DA_GOLA && temGola(idItem))).forEach(letra => {
    caixa.append(criarLinhaDeCor('Cor · ' + item.cores[letra].rotulo, [pecas[0]], letra, true));
  });
  if (letras.length) caixa.append(criarElemento('span', { className: 'seletor-nome opacidade-titulo', textContent: 'Opacidade' }));
  letras.forEach(letra => {
    const linha = criarDeslizanteDeOpacidade(item.cores[letra].rotulo, 0, () => alfaDaArea(pecas[0], letra), valor => definirOpacidade([pecas[0]], letra, valor, true));
    caixa.append(linha);
    if (letra === COR_DA_GOLA && temGola(idItem)) atualizadoresDoPainel.push(() => { linha.hidden = !camadaDaGola(idItem); });
  });
  const camada = CAMADAS[camadaDoItem(idItem)];
  caixa.append(criarElemento('div', { className: 'etiquetas' }, [
    criarElemento('span', { className: 'etiqueta etiqueta-camada', textContent: 'Camada: ' + camada.nome, title: 'Ex.: ' + camada.exemplo }),
    criarElemento('span', { className: 'etiqueta etiqueta-camada', textContent: GENEROS_DE_ITEM[item.genero || 'unissex'] }),
    ...(item.etiquetas || []).map(etiqueta => criarElemento('span', { className: 'etiqueta', textContent: etiqueta }))
  ]));
  return caixa;
}

function escolherModelo(ids, valor) {
/* \ SERVE PARA: O clique numa miniatura de uma fileira de modelos: veste o escolhido ('sem' = tira o modelo dessa fileira que estiver vestido). */
  if (valor !== 'sem') { definirItem(valor, true); return; }
  const vestido = ids.find(idItem => itensVestidos.has(idItem));
  if (vestido) definirItem(vestido, false);
}

function guiaDoTipo(tipo) {
/* \ SERVE PARA: A guia em que um tipo de TIPOS_DE_ITEM aparece: é a guia dos cartões dele (CARTOES_DE_ITENS). */
  const cartao = CARTOES_DE_ITENS.find(c => tipo.cartoes.includes(c.id));
  return cartao ? cartao.guia : null;
}

function cartoesDaGuia(idGuia) {
/*
  \ SERVE PARA: Os cartões de uma guia (CARTOES_DE_ITENS) com os modelos que servem no gênero de agora: [{ cartao, ids }].
  \ COMO FUNCIONA: no masculino entram os itens masculinos e os unissex; no feminino, os femininos e os unissex (generoPermite).
  \ Os modelos seguem a ordem de TIPOS_DE_ITEM, e um tipo pode estar em mais de um cartão (o macacão). Cartão sem nenhum modelo que sirva não aparece.
  \ Item com 'tipo' que não existe na lista entra num cartão "Outros".
*/
  const ids = Object.keys(ITENS).filter(idItem => ITENS[idItem].guia === idGuia && generoPermite(idItem));
  const doCartao = cartao => TIPOS_DE_ITEM.filter(tipo => tipo.cartoes.includes(cartao.id)).flatMap(tipo => ids.filter(idItem => ITENS[idItem].tipo === tipo.id));
  const grupos = CARTOES_DE_ITENS.filter(cartao => cartao.guia === idGuia).map(cartao => ({ cartao: cartao, ids: doCartao(cartao) }));
  const soltos = ids.filter(idItem => !grupos.some(grupo => grupo.ids.includes(idItem)));
  if (soltos.length) grupos.push({ cartao: { id: 'outros-' + idGuia, nome: 'Outros', guia: idGuia, exemplos: ITENS[soltos[0]].nome.toLowerCase() }, ids: soltos });
  return grupos.filter(grupo => grupo.ids.length);
}

function camadasDoCartao(ids) {
/* \ SERVE PARA: As camadas (posições em CAMADAS) que os modelos de um cartão usam, de dentro para fora. */
  return [...new Set(ids.map(camadaDoItem))].sort((a, b) => a - b);
}

function lugarAberto(cartao, camadas) {
/* \ SERVE PARA: Qual lugar (camada) está à vista no cartão: o escolhido, ou a camada principal, ou a única que houver. */
  const principal = CAMADAS.findIndex(camada => camada.id === 'principal');
  return [lugaresAbertos[cartao.id], principal, camadas[0]].find(camada => camadas.includes(camada));
}

function criarLugaresDoCartao(cartao, ids, camadas) {
/*
  \ SERVE PARA: Os LUGARES de um cartão com mais de uma camada (ex.: Por baixo | Camisa | Por cima), como abas.
  \ POR QUÊ: na mesma camada um modelo tira o outro, mas camadas diferentes se usam juntas (camiseta e casaco; meia e tênis).
  \ Cada aba mostra a foto e o nome do que está vestido ali. O clique só troca o que o cartão mostra: não veste nem tira nada.
  \ O nome de cada aba vem de 'lugares', em CARTOES_DE_ITENS.
*/
  const vestidoEm = camada => ids.find(idItem => camadaDoItem(idItem) === camada && itensVestidos.has(idItem));
  const caixa = criarFileira({
    rotulo: 'Onde você quer mexer?', partesFoco: [...new Set(ids.flatMap(pecasDoItem))], comCor: true,
    valores: camadas, rotulos: camadas.map(camada => (cartao.lugares && cartao.lugares[CAMADAS[camada].id]) || CAMADAS[camada].nome),
    lerValor: () => lugarAberto(cartao, camadas),
    escolher: camada => { lugaresAbertos[cartao.id] = camada; atualizarTela(); },
    simular: camada => { const vestido = vestidoEm(camada); itensVestidos.clear(); itensPorDentro.clear(); if (vestido) itensVestidos.add(vestido); }
  });
  caixa.classList.add('lugares');
  caixa.fileira.botoes.forEach((botao, i) => {
    const nome = criarElemento('small', { className: 'lugar-vestido' });
    botao.append(nome);
    atualizadoresDoPainel.push(() => {
      const vestido = vestidoEm(camadas[i]);
      nome.textContent = vestido ? ITENS[vestido].nome : 'vazio';
      botao.classList.toggle('lugar-vazio', !vestido);
      botao.setAttribute('aria-label', caixa.fileira.nomes[i] + ': ' + nome.textContent);
    });
  });
  return caixa;
}

function criarFileiraDeModelos(ids) {
/*
  \ SERVE PARA: As miniaturas dos modelos de UM lugar (uma camada) do cartão: "Sem" e os modelos. O clique veste.
  \ RECEBE: os modelos daquela camada, na ordem das miniaturas.
*/
  const caixa = criarFileira({
    rotulo: 'Modelo',
    partesFoco: [...new Set(ids.flatMap(pecasDoItem))],
    valores: ['sem'].concat(ids), rotulos: ['Sem'].concat(ids.map(idItem => ITENS[idItem].nome)),
    lerValor: () => ids.find(idItem => itensVestidos.has(idItem)) || 'sem',
    escolher: valor => escolherModelo(ids, valor),
    bloqueado: valor => valor !== 'sem' && proibidoPeloRegulamento(valor),   // a farda não aceita qualquer cabelo ou barba
    simular: valor => { itensVestidos.clear(); itensPorDentro.clear(); if (valor !== 'sem') aplicarItem(valor, true); }   // o modelo sozinho, sem as outras roupas por cima
  });
  caixa.classList.add('seletor-modelos');   // nomes compridos: letra e espaços menores com 7 opções, e no celular quebra em linhas (veja o style.css)
  return caixa;
}

function criarBuscaDoCartao(cartao, lugares) {
/*
  \ SERVE PARA: A caixa de busca DENTRO de um cartão de itens: esconde as miniaturas que não passam (itemPassaNaBusca).
  \ RECEBE: o cartão e os lugares dele: [{ camada, ids, fileira }].
  \ O "Sem" continua sempre à vista. Se o lugar aberto não tem nada com a busca, mas outro tem, o cartão abre esse outro
  \ (ex.: na aba Camisa, buscar 'casaco' leva para Por cima). Se nenhum tem, aparece um aviso.
  \ A busca só esconde: o que está vestido continua vestido, e o cursor não sai da caixa enquanto você digita.
  \ DEVOLVE: { caixa, aviso } (os dois pedaços, para o cartão pôr no lugar certo).
*/
  const caixa = criarElemento('input', { type: 'search', className: 'busca-itens', value: buscasDeItens[cartao.id] || '',
    placeholder: 'Buscar… (ex.: ' + cartao.exemplos + ')', ariaLabel: 'Buscar em ' + cartao.nome });
  const aviso = criarElemento('p', { className: 'aviso-itens', textContent: 'Nenhum item com essa busca.' });
  const temModelo = lugar => lugar.ids.some(idItem => itemPassaNaBusca(idItem, caixa.value));
  const aplicarBusca = () => {
    lugares.forEach(lugar => {
      lugar.fileira.fileira.botoes.slice(1).forEach((botao, i) => { botao.hidden = !itemPassaNaBusca(lugar.ids[i], caixa.value); });   // slice(1): pula o "Sem"
      lugar.fileira.hidden = !temModelo(lugar);
    });
    aviso.hidden = lugares.some(temModelo);
  };
  caixa.oninput = () => {
    buscasDeItens[cartao.id] = caixa.value;
    aplicarBusca();
    const aberto = lugares.find(lugar => lugar.camada === lugarAberto(cartao, lugares.map(l => l.camada)));
    const comModelo = lugares.find(temModelo);
    if (comModelo && !temModelo(aberto)) { lugaresAbertos[cartao.id] = comModelo.camada; atualizarTela(); }
    else agendarMiniaturas();   // a busca pode ter mostrado uma fileira que ainda não tem fotos
  };
  aplicarBusca();
  return { caixa: caixa, aviso: aviso };
}

function criarCartaoDeItens(cartao, ids) {
/*
  \ SERVE PARA: UM cartão de itens (ex.: "Calças e shorts"), com todos os modelos daquele lugar do corpo dentro.
  \ ETAPAS (na ordem em que aparecem, de cima para baixo):
  \   1. Os lugares (criarLugaresDoCartao), quando o cartão tem mais de uma camada. Só UM lugar fica à vista por vez.
  \   2. A busca do cartão (criarBuscaDoCartao). Com um modelo só ela não aparece: não há o que filtrar.
  \   3. Os modelos do lugar aberto (criarFileiraDeModelos): o clique veste.
  \   4. As opções do item vestido ali (criarOpcoesDoItem): a cor e o botão "Detalhes do item".
  \ A miniatura do título mostra o primeiro modelo vestido num personagem padrão (identificação fixa: não muda
  \ com o personagem de agora, para o usuário achar o cartão de primeira).
*/
  const camadas = camadasDoCartao(ids);
  return criarCartao({
    id: 'itens-' + cartao.id,
    titulo: cartao.nome,
    partesFoco: [...new Set(ids.flatMap(pecasDoItem))],
    identificacao: { partes: pecasDoItem(ids[0]), preparar: () => aplicarItem(ids[0], true) },
    montarConteudo: caixa => {
      if (camadas.length > 1) caixa.append(criarLugaresDoCartao(cartao, ids, camadas));
      const lugares = camadas.map(camada => {
        const daCamada = ids.filter(idItem => camadaDoItem(idItem) === camada);
        return { camada: camada, ids: daCamada, fileira: criarFileiraDeModelos(daCamada) };
      });
      if (ids.length > 1) {
        const busca = criarBuscaDoCartao(cartao, lugares);
        caixa.append(busca.caixa, busca.aviso);
      }
      const avisoDaFarda = criarElemento('p', { className: 'aviso-itens' });
      caixa.append(avisoDaFarda);
      atualizadoresDoPainel.push(() => {
        avisoDaFarda.hidden = !ids.some(proibidoPeloRegulamento);
        avisoDaFarda.textContent = avisoDaFarda.hidden ? '' : regulamentoVestido().aviso;
      });
      lugares.forEach(lugar => {
        const secao = criarElemento('div', { className: 'lugar' }, [lugar.fileira]);
        lugar.ids.forEach(idItem => {
          const opcoes = criarOpcoesDoItem(idItem);
          secao.append(opcoes);
          atualizadoresDoPainel.push(() => { opcoes.hidden = !itensVestidos.has(idItem); });
        });
        caixa.append(secao);
        atualizadoresDoPainel.push(() => { secao.hidden = lugar.camada !== lugarAberto(cartao, camadas); });
      });
    },
    resumo: () => ids.filter(idItem => itensVestidos.has(idItem)).map(idItem => ITENS[idItem].nome).join(' · ') || 'Sem'
  });
}

function painelItens(categoria) {
/*
  \ SERVE PARA: As guias Cabelo, Barba, Roupas e Acessórios: um cartão para cada lugar do corpo (cartoesDaGuia e criarCartaoDeItens),
  \ ou um aviso quando a guia ainda não tem itens.
  \ DEVOLVE: os pedaços do painel, prontos para pôr na caixa.
*/
  const grupos = cartoesDaGuia(categoria.id);
  const pedacos = document.createDocumentFragment();
  if (!grupos.length) pedacos.append(criarElemento('p', { className: 'aviso-itens', textContent: 'Ainda não há itens em ' + categoria.nome.toLowerCase() + '. Eles chegam em breve!' }));
  pedacos.append(...grupos.map(grupo => criarCartaoDeItens(grupo.cartao, grupo.ids)),
    criarElemento('p', { className: 'painel-rodape', textContent: 'Dica: vestir um modelo tira o que estiver no mesmo lugar e na mesma camada. O que é de outra camada continua (ex.: o casaco com a camiseta).' }));
  return pedacos;
}

function painelEmBreve(categoria) {
/* \ SERVE PARA: Categoria que ainda não existe: um esboço de como vai ficar e o roteiro do projeto (ROTEIRO). */
  const vagas = criarElemento('div', { className: 'vagas' });
  for (let i = 0; i < 6; i++) vagas.append(criarElemento('div', { className: 'vaga', textContent: '?' }));
  const esboco = criarElemento('article', { className: 'cartao cartao-aviso' }, [
    criarElemento('header', { className: 'cartao-cab' }, [criarElemento('h3', { textContent: 'Em construção' }), criarElemento('span', { className: 'selo', textContent: 'em breve' })]),
    criarElemento('p', { className: 'dica', textContent: 'As variações de ' + categoria.nome.toLowerCase() + ' vão aparecer aqui como miniaturas, no mesmo jeito do Corpo: clicou, vestiu.' }),
    vagas
  ]);


  const estados = { feito: 'pronto', agora: 'em andamento', depois: 'depois' };
  const lista = criarElemento('ol', { className: 'roteiro' });
  ROTEIRO.forEach(([id, estado]) => {
    const nome = CATEGORIAS.find(c => c.id === id).nome;
    lista.append(criarElemento('li', { className: estado + (id === categoria.id ? ' aqui' : '') }, [
      criarElemento('span', { className: 'ponto' }), criarElemento('span', { textContent: nome }), criarElemento('small', { textContent: estados[estado] })
    ]));
  });
  const roteiro = criarElemento('article', { className: 'cartao cartao-aviso' }, [criarElemento('h3', { className: 'roteiro-titulo', textContent: 'Roteiro' }), lista]);

  const pedacos = document.createDocumentFragment();
  pedacos.append(esboco, roteiro);
  return pedacos;
}

function textosDaCategoria(categoria) {
/* \ SERVE PARA: O nome e a descrição de uma guia para o corpo-base de agora: { nome, desc }. No feminino valem os de 'noFeminino', se houver. */
  return sexoAtual === 'feminino' && categoria.noFeminino ? categoria.noFeminino : categoria;
}

function criarTrilho() {
/* \ SERVE PARA: Montar os botões de categoria (coluna da esquerda), um para cada item de CATEGORIAS. */
  const trilho = $('trilho');
  CATEGORIAS.forEach(categoria => {
    const botao = criarElemento('button', { type: 'button', className: 'trilho-bt' + (categoria.bloqueado ? ' bloqueado' : ''), innerHTML: iconeSvg(ICONES_CATEGORIAS[categoria.id]) });
    botao.dataset.id = categoria.id;
    botao.append(criarElemento('span', { className: 'trilho-nome', textContent: textosDaCategoria(categoria).nome }));
    const selo = categoria.bloqueado ? 'em breve' : categoria.selo;
    if (selo) botao.append(criarElemento('span', { className: 'trilho-selo', textContent: selo }));
    botao.onclick = () => abrirCategoria(categoria.id, true);
    trilho.append(botao);
  });
}

function abrirCategoria(id, peloClique) {
/*
  \ SERVE PARA: Trocar a categoria do painel da direita.
  \ ETAPAS: marca o botão do trilho, troca título e descrição, monta os cartões e mostra/esconde o 'Abrir todas'.
  \ Clicar numa categoria bloqueada faz o personagem avisar que ela está sendo desenhada.
*/
  categoriaAtual = id;
  const categoria = CATEGORIAS.find(c => c.id === id);
  document.querySelectorAll('.trilho-bt').forEach(botao => botao.setAttribute('aria-current', botao.dataset.id === id ? 'true' : 'false'));
  $('tituloCategoria').textContent = textosDaCategoria(categoria).nome;
  $('descCategoria').textContent = textosDaCategoria(categoria).desc;
  renderizarPainel();
  $('btTodas').hidden = !!(categoria.bloqueado || (categoria.tipo && categoria.tipo !== 'itens'));   // cor e gênero só têm um cartão; itens têm vários
  if (peloClique && categoria.bloqueado) falar(sortearFala(FALAS.breve), true);
}

function renderizarPainel() {
/*
  \ SERVE PARA: Montar os cartões da categoria escolhida.
  \ ETAPAS:
  \   1. Esvazia o painel e as listas de atualizadores e fileiras (os cartões antigos vão embora).
  \   2. Monta o painel certo: em breve, cor (tom, cor do cabelo, temperatura e opacidade), gênero, itens (roupas e acessórios), cenário (horário do dia), ou os cartões
  \      Perfis, Altura e Expressões (se a guia tiver) + um cartão por grupo.
  \   3. Atualiza tudo (valores, botões ativos, miniaturas).
*/
  const categoria = CATEGORIAS.find(c => c.id === categoriaAtual);
  const caixa = $('menu-partes');
  caixa.textContent = '';
  atualizadoresDoPainel = [];
  fileirasDeMiniaturas = [];
  identificacoesDoPainel = [];

  if (categoria.bloqueado) caixa.append(painelEmBreve(categoria));
  else if (categoria.tipo === 'cor') caixa.append(painelCor(), ...criarCartoesDeCorUnica(), criarCartaoTemperatura(), criarCartaoOpacidade());
  else if (categoria.tipo === 'sexo') caixa.append(painelSexo());
  else if (categoria.tipo === 'itens') caixa.append(painelItens(categoria));
  else if (categoria.tipo === 'cenario') caixa.append(criarCartaoHorario());
  else {
    if (categoria.perfis) caixa.append(criarCartaoPerfis());
    if (categoria.alturaGeral) caixa.append(criarCartaoAltura());
    if (categoria.expressoes) caixa.append(criarCartaoExpressoes());
    categoria.grupos.forEach(id => caixa.append(criarCartaoGrupo(GRUPOS.find(g => g.id === id))));
    caixa.append(criarElemento('p', { className: 'painel-rodape', textContent: 'Dica: use as setas do teclado numa fileira de miniaturas, e Ctrl+Z para desfazer.' }));
  }
  atualizarTela();
}

function idsDosCartoesQueAbrem() {
/* \ SERVE PARA: Os ids dos cartões do painel que abrem e fecham (o conteúdo de cada um tem id 'corpo-<id>'). */
  return [...document.querySelectorAll('#menu-partes .cartao-corpo')].map(conteudo => conteudo.id.replace('corpo-', ''));
}

function alternarTodas() {
/* \ SERVE PARA: O botão 'Abrir todas / Fechar todas': se algum cartão está fechado, abre todos; senão, fecha todos. */
  const ids = idsDosCartoesQueAbrem();
  const abrir = ids.some(id => !cartoesAbertos.has(id));
  ids.forEach(id => { if (abrir) cartoesAbertos.add(id); else cartoesAbertos.delete(id); });
  atualizarTela();
}

function atualizarBotaoTodas() {
/* \ SERVE PARA: Escrever 'Abrir todas' (se algum cartão está fechado) ou 'Fechar todas' (se todos estão abertos). */
  const algumFechado = idsDosCartoesQueAbrem().some(id => !cartoesAbertos.has(id));
  $('btTodas').textContent = algumFechado ? 'Abrir todas' : 'Fechar todas';
}

function atualizarIconeGenero() {
/* \ SERVE PARA: Deixar o trilho da esquerda igual ao corpo-base escolhido: o símbolo do botão Gênero e os nomes que mudam (Barba ou Maquiagem). */
  CATEGORIAS.filter(categoria => categoria.noFeminino).forEach(categoria => {
    const nome = document.querySelector('.trilho-bt[data-id="' + categoria.id + '"] .trilho-nome');
    if (nome) nome.textContent = textosDaCategoria(categoria).nome;
  });
  const botao = document.querySelector('.trilho-bt[data-id="sexo"]');
  if (!botao) return;
  botao.firstElementChild.outerHTML = iconeSvg(SEXOS.find(sexo => sexo.id === sexoAtual).icone);
}

function atualizarTela() {
/*
  \ SERVE PARA: Deixar a tela igual ao estado: roda todos os atualizadores do painel, os botões de desfazer/refazer,
  \ salva no navegador e agenda as miniaturas novas.
*/
  atualizadoresDoPainel.forEach(atualizar => atualizar());
  atualizarIconeGenero();
  atualizarBotaoTodas();
  $('btDesfazer').disabled = !historico.passado.length;
  $('btRefazer').disabled = !historico.futuro.length;
  salvarLocal();
  agendarMiniaturas();
}


// =============================================================================
// ETAPA 10: EXPORTAR, TEMA E LIGAÇÃO DOS BOTÕES
// =============================================================================

const ENQUADRAMENTOS = [
  { id: 'quadro', rotulo: 'Quadro', arquivo: 'personagem' },
  { id: 'corpo',  rotulo: 'Corpo',    zoom: 1, janela: 64, arquivo: 'personagem' },
  { id: 'rosto2', rotulo: 'Rosto',    zoom: 2, janela: 32, arquivo: 'personagem-rosto' },
  { id: 'rosto3', rotulo: 'Expressão', zoom: 3, janela: 22, arquivo: 'personagem-expressao' }
];
/*
  \ SERVE PARA: Os botões 'Centralizar' da janela de exportar.
  \   zoom   : o zoom da imagem (um dos ZOOMS). Sem zoom = copia a câmera, o fundo e o reflexo do quadro.
  \   janela : quantos pixels do desenho aparecem com esse zoom (64 = a folha toda; menos que isso = centrado na cabeça).
  \   arquivo: o começo do nome do arquivo baixado.
  \ Para criar mais um (ex.: meio corpo), acrescente uma linha aqui: o resto da janela se ajusta sozinho.
*/

const TAMANHOS_DA_IMAGEM = [0, 512, 1024, 2048];
/*
  \ SERVE PARA: Os tamanhos de imagem oferecidos, em pixels. 0 = tamanho real (1 pixel do desenho = 1 pixel da imagem).
  \ São tamanhos aproximados: a ampliação é sempre um número inteiro, para nenhum pixel borrar (veja medidaDaImagem).
*/

const FORMATOS_DA_IMAGEM = [
  { id: 'png', rotulo: 'PNG', tipo: 'image/png' },
  { id: 'jpg', rotulo: 'JPG', tipo: 'image/jpeg' }
];
/* \ SERVE PARA: Os formatos do arquivo. O JPG não guarda transparência: com o fundo transparente ele fica desligado. */

const exportacao = { zoom: 1, focoX: 32, focoY: 32, fundo: 'transparente', cor: '#f7e94a', reflexo: false, enquadramento: 'quadro', tamanho: 1024, formato: 'png', pes: null };
/*
  \ SERVE PARA: As escolhas da janela de exportar. zoom, focoX e focoY são a câmera DELA: mexer aqui não muda o quadro.
  \ enquadramento = o botão 'Centralizar' marcado, ou '' quando você moveu a imagem ou mudou o zoom.
*/

function carimbarPersonagem(pincel, folha) {
/*
  \ SERVE PARA: Copiar o personagem montado (uma folha 64x64) para outro desenho: o quadro da tela ou a imagem exportada.
  \ É AQUI que a opacidade do personagem inteiro entra: ele é copiado, já montado, com essa opacidade, UMA vez só.
  \ Assim não aparecem as emendas entre as partes (o que aconteceria deixando cada parte transparente).
*/
  pincel.save();
  pincel.globalAlpha = opacidadeDoPersonagem;
  pincel.drawImage(folha, 0, 0);
  pincel.restore();
}

function focoDoEnquadramento(enquadramento) {
/*
  \ SERVE PARA: O ponto do desenho que fica no meio da imagem: [x, y].
  \ COMO FUNCIONA: o rosto é centrado na caixa das partes do grupo Cabeça (muda com os formatos escolhidos e com a altura),
  \ sem que a janela saia da folha de 64x64. O corpo usa o meio da folha.
*/
  const metade = enquadramento.janela / 2;
  if (metade >= 32) return [32, 32];
  const cabeca = caixaDasPartes(CATEGORIAS.find(c => c.id === 'cabeca').grupos);
  const limitar = v => Math.max(metade, Math.min(64 - metade, v));
  return [limitar(Math.round((cabeca[0] + cabeca[2]) / 2)), limitar(Math.round((cabeca[1] + cabeca[3]) / 2))];
}

function medidaDaImagem(tamanho) {
/*
  \ SERVE PARA: A conta de um tamanho de imagem no zoom de agora: { base, vezes, lado, zoom }.
  \   base  : o lado da folha em que a cena é pintada; vezes: quantas vezes ela é ampliada (número inteiro, sem borrar);
  \   lado  : o tamanho final (base x vezes); zoom: o zoom com que a cena é pintada na base.
  \ No tamanho real (0) de perto, a base é só o pedaço que aparece (ex.: 32x32 no 2x), com o desenho sem ampliar.
  \ O pedaço é arredondado para um número par, para o centro cair entre dois pixels, como no quadro (3x = 22x22).
*/
  const zoom = exportacao.zoom;
  if (!tamanho && zoom > 1) {
    const pedaco = 2 * Math.ceil(32 / zoom);
    return { base: pedaco, vezes: 1, lado: pedaco, zoom: 1 };
  }
  const base = ladoDaFolha(zoom);
  const vezes = Math.max(1, Math.round(tamanho / base));
  return { base: base, vezes: vezes, lado: base * vezes, zoom: zoom };
}

function desenharExportacao() {
/*
  \ SERVE PARA: Desenhar, na janela, a imagem que vai ser baixada (a folha da janela É a imagem, no tamanho final).
  \ ETAPAS:
  \   1. Segura o foco, para o personagem não se perder longe demais da imagem.
  \   2. Pinta a cena numa folha pequena, com as mesmas funções do quadro (apontarCamera e pintarCena).
  \   3. Amplia essa folha para a folha da janela, um número inteiro de vezes e sem suavizar.
*/
  const alcance = 32 + 32 / exportacao.zoom;
  exportacao.focoX = Math.max(32 - alcance, Math.min(32 + alcance, exportacao.focoX));
  exportacao.focoY = Math.max(32 - alcance, Math.min(32 + alcance, exportacao.focoY));

  const medida = medidaDaImagem(exportacao.tamanho);
  const pequena = document.createElement('canvas');
  pequena.width = pequena.height = medida.base;
  const pincel = pequena.getContext('2d');
  pincel.imageSmoothingEnabled = false;
  apontarCamera(pincel, medida.base, { zoom: medida.zoom, focoX: exportacao.focoX, focoY: exportacao.focoY });
  pintarCena(pincel, { fundo: exportacao.fundo, cor: exportacao.cor, reflexo: exportacao.reflexo, personagem: personagemExportado, semMarcas: personagemExportado, pes: exportacao.pes });

  const folha = $('folhaExportar');
  folha.width = folha.height = medida.lado;   // mudar o tamanho também apaga a imagem anterior
  const pincelFinal = folha.getContext('2d');
  pincelFinal.imageSmoothingEnabled = false;
  pincelFinal.drawImage(pequena, 0, 0, medida.lado, medida.lado);
}

function atualizarExportacao() {
/* \ SERVE PARA: Redesenhar a imagem e deixar todos os botões da janela iguais às escolhas (a lista exportacao). */
  desenharExportacao();
  mostrarZoom('barraZoomExportar', 'labelZoomExportar', exportacao.zoom);
  marcarFundo('#opcoesFundo .fundo-bt', exportacao.fundo);
  $('linhaDaCor').hidden = exportacao.fundo !== 'cor';
  $('corExportar').value = exportacao.cor;
  $('amostraDaCor').style.background = exportacao.cor;
  $('reflexoExportar').checked = exportacao.reflexo;

  const marcar = (idCaixa, valor) => $(idCaixa).querySelectorAll('button').forEach(botao => botao.setAttribute('aria-checked', botao.dataset.valor === String(valor) ? 'true' : 'false'));
  marcar('opcoesCentralizar', exportacao.enquadramento);
  marcar('opcoesTamanho', exportacao.tamanho);
  marcar('opcoesFormato', exportacao.formato);
  $('opcoesTamanho').querySelectorAll('button').forEach(botao => {      // os números mudam com o zoom (veja medidaDaImagem)
    const lado = medidaDaImagem(Number(botao.dataset.valor)).lado;
    botao.textContent = lado + '×' + lado;
  });

  const semFundo = exportacao.fundo === 'transparente';
  $('opcoesFormato').querySelector('[data-valor="jpg"]').disabled = semFundo;
  $('textoDicaExportar').textContent = semFundo ? 'O JPG não guarda transparência. Para usar, escolha um fundo.' : '';
}

function mudarExportacao(mudancas) {
/*
  \ SERVE PARA: Mudar uma ou mais escolhas da janela e atualizar tudo. Ex.: mudarExportacao({ fundo: 'verde' }).
  \ Fundo transparente com JPG não existe: nesse caso o formato volta para PNG.
*/
  Object.assign(exportacao, mudancas);
  if (exportacao.fundo === 'transparente') exportacao.formato = 'png';
  atualizarExportacao();
}

function moverExportacao(x, y) {
/* \ SERVE PARA: Andar com o personagem na imagem (setas do teclado): x e y em pixels do desenho. */
  mudarExportacao({ focoX: Math.round(exportacao.focoX) - x, focoY: Math.round(exportacao.focoY) - y, enquadramento: '' });
}

function centralizarExportacao(id) {
/* \ SERVE PARA: Os botões 'Centralizar': aponta a câmera da imagem para o corpo ou o rosto, ou copia o que o quadro mostra. */
  const enquadramento = ENQUADRAMENTOS.find(e => e.id === id);
  if (!enquadramento.zoom) {
    mudarExportacao({ enquadramento: id, zoom: camera.zoom, focoX: camera.focoX, focoY: camera.focoY, fundo: fundoAtual, reflexo: reflexoLigado });
    return;
  }
  const [focoX, focoY] = focoDoEnquadramento(enquadramento);
  mudarExportacao({ enquadramento: id, zoom: enquadramento.zoom, focoX: focoX, focoY: focoY });
}

function prepararArquivo() {
/* \ SERVE PARA: Na hora do clique em Baixar, põe a imagem e o nome do arquivo no link (ex.: personagem-rosto-1024x1024.png). */
  const folha = $('folhaExportar'), link = $('linkExportar');
  const formato = FORMATOS_DA_IMAGEM.find(f => f.id === exportacao.formato);
  const enquadramento = ENQUADRAMENTOS.find(e => e.id === exportacao.enquadramento) || ENQUADRAMENTOS[0];
  link.href = folha.toDataURL(formato.tipo, 1);   // 1 = qualidade máxima (só vale para o JPG)
  link.download = enquadramento.arquivo + '-' + folha.width + 'x' + folha.height + '.' + formato.id;
}

function exportar() {
/*
  \ SERVE PARA: Abrir a janela de exportar, começando com a mesma imagem que o quadro mostra.
  \ ETAPAS:
  \   1. Monta só o personagem (sem marcas do editor), mede os pés e guarda uma cópia dele para a janela.
  \   2. Abre a janela com a câmera, o fundo e o reflexo do quadro. O tamanho e o formato são os últimos que você usou.
  \   3. Redesenha o quadro e põe o foco no botão Fechar (para o teclado).
*/
  montarPersonagem();
  exportacao.pes = medirOsPes();
  pincelExportado.clearRect(0, 0, 64, 64);
  pincelExportado.drawImage(canvasMontagem, 0, 0);
  centralizarExportacao('quadro');
  desenharTudo();
  $('modalExportar').hidden = false;
  $('btFecharModal').focus({ preventScroll: true });
  tocarBip(5, 'triangle');
}

function fecharModal() {
/* \ SERVE PARA: Fechar a janela de exportação e devolver o foco ao botão 'Exportar'. */
  $('modalExportar').hidden = true;
  $('btExportar').focus();
}

function ligarJanelaDeExportar() {
/*
  \ SERVE PARA: Criar os botões da janela de exportar (a partir das listas) e ligar tudo o que há nela.
  \ ETAPAS: 1. os botões de centralizar, tamanho e formato; 2. o fundo e o reflexo; 3. mover e dar zoom na imagem
  \ (arrastar, pinça, rodinha, setas e barra); 4. baixar e fechar.
*/
  const criarOpcoes = (idCaixa, opcoes, escolher) => opcoes.forEach(([valor, rotulo]) => {
    const botao = criarElemento('button', { type: 'button', className: 'aba', textContent: rotulo, onclick: () => escolher(valor) });
    botao.setAttribute('role', 'radio');
    botao.dataset.valor = valor;
    $(idCaixa).append(botao);
  });
  criarOpcoes('opcoesCentralizar', ENQUADRAMENTOS.map(e => [e.id, e.rotulo]), centralizarExportacao);
  criarOpcoes('opcoesTamanho', TAMANHOS_DA_IMAGEM.map(t => [t, '']), tamanho => mudarExportacao({ tamanho: tamanho }));   // o texto é escrito em atualizarExportacao
  criarOpcoes('opcoesFormato', FORMATOS_DA_IMAGEM.map(f => [f.id, f.rotulo]), formato => mudarExportacao({ formato: formato }));

  document.querySelectorAll('#opcoesFundo .fundo-bt').forEach(botao => { botao.onclick = () => mudarExportacao({ fundo: botao.dataset.fundo }); });
  $('corExportar').oninput = () => mudarExportacao({ cor: $('corExportar').value });
  $('reflexoExportar').onchange = () => mudarExportacao({ reflexo: $('reflexoExportar').checked });

  const folha = $('folhaExportar');
  const mudarZoom = zoom => mudarExportacao({ zoom: zoom, enquadramento: '' });
  const setas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  folha.addEventListener('pointerdown', evento => comecarArraste(evento, exportacao, mudarZoom));
  folha.addEventListener('wheel', evento => { evento.preventDefault(); mudarZoom(zoomVizinho(exportacao.zoom, evento.deltaY < 0 ? 1 : -1)); }, { passive: false });
  folha.addEventListener('keydown', evento => { if (setas[evento.key]) { evento.preventDefault(); moverExportacao(...setas[evento.key]); } });
  porIcone($('btExpMenos'), 'menos');
  porIcone($('btExpMais'), 'mais');
  $('btExpMenos').onclick = () => mudarZoom(zoomVizinho(exportacao.zoom, -1));
  $('btExpMais').onclick = () => mudarZoom(zoomVizinho(exportacao.zoom, 1));
  $('barraZoomExportar').max = ZOOMS.length - 1;
  $('barraZoomExportar').oninput = () => mudarZoom(ZOOMS[$('barraZoomExportar').value]);

  $('linkExportar').onclick = prepararArquivo;
  $('btFecharModal').onclick = fecharModal;
  let apertouFora = false;   // só fecha se o clique COMEÇOU fora da caixa: soltar um arraste lá fora não fecha a janela
  $('modalExportar').onpointerdown = evento => { apertouFora = evento.target.id === 'modalExportar'; };
  $('modalExportar').onclick = evento => { if (apertouFora && evento.target.id === 'modalExportar') fecharModal(); };
}

function aplicarTema(tema) {
/*
  \ SERVE PARA: Trocar a página entre diurno ('light') e noturno ('dark').
  \ COMO FUNCIONA: põe data-theme no <html>; o CSS faz o resto (as variáveis com light-dark). O botão mostra para onde vai.
*/
  document.documentElement.dataset.theme = tema;
  const noturno = tema === 'dark';
  const botao = $('btTema');
  porIcone(botao, noturno ? 'sol' : 'lua');
  botao.title = noturno ? 'Mudar para o modo diurno' : 'Mudar para o modo noturno';
  botao.setAttribute('aria-label', botao.title);
  desenharLogos();
  try { localStorage.setItem('dw-tema', tema); } catch (erro) { /* sem memória: tudo bem */ }
}

function temaInicial() {
/* \ SERVE PARA: O tema ao abrir: o que você escolheu antes ou, na primeira visita, o do sistema. */
  try { const tema = localStorage.getItem('dw-tema'); if (tema === 'light' || tema === 'dark') return tema; } catch (erro) { /* segue */ }
  return (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}

function mostrarSom() {
/* \ SERVE PARA: Deixar o botão de som igual ao estado (ícone da nota ou nota com X, texto e aria-pressed). */
  const botao = $('btSom');
  botao.setAttribute('aria-pressed', somLigado ? 'true' : 'false');
  porIcone(botao, somLigado ? 'som' : 'semSom');
  botao.title = somLigado ? 'Som ligado' : 'Som desligado';
}

function alternarSom() {
/* \ SERVE PARA: Ligar ou desligar o som (o bip de confirmação só toca se ficou ligado). */
  somLigado = !somLigado;
  mostrarSom();
  salvarLocal();
  tocarBip(3);
}

function atalhosDoTeclado(evento) {
/*
  \ SERVE PARA: Os atalhos da página: Esc fecha a janela de exportação ou o tutorial; Ctrl+Z desfaz; Ctrl+Y ou Ctrl+Shift+Z refaz.
  \ No modo Desenvolvedor, quem cuida das teclas é o editor (atalhosDoEditor). Não age quando você está digitando num campo.
*/
  if (evento.key === 'Escape' && !$('modalExportar').hidden) { fecharModal(); return; }
  if (evento.key === 'Escape' && !$('tutorial').hidden) { fecharTutorial('visto'); return; }
  if (editorAberto()) { atalhosDoEditor(evento); return; }
  const alvo = evento.target;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(alvo.tagName)) return;
  const ctrl = evento.ctrlKey || evento.metaKey, tecla = evento.key.toLowerCase();
  if (ctrl && tecla === 'z' && !evento.shiftKey) { evento.preventDefault(); desfazerPersonagem(); }
  else if (ctrl && (tecla === 'y' || (tecla === 'z' && evento.shiftKey))) { evento.preventDefault(); refazerPersonagem(); }
}

function ligarInterface() {
/*
  \ SERVE PARA: Ligar TODOS os botões e eventos da página num lugar só (o HTML não tem nenhum onclick).
  \ ETAPAS:
  \   1. Desenha os ícones em pixel art nos botões (os de texto ganham ícone + texto).
  \   2. Liga os botões do topo, do painel e da janela de exportação.
  \   3. Liga a câmera: arrastar, pinça com dois dedos, rodinha, duplo clique, barra e botões de zoom.
  \   4. Liga os botões de fundo, a chave do reflexo, o tema, o teclado e o redimensionar da janela.
*/
  const icones = {
    btDesfazer: 'desfazer', btRefazer: 'refazer', btZoomMenos: 'menos', btZoomMais: 'mais', btCentralizar: 'centro',
    btPadrao: 'recomecar', btAleatorio: 'aleatorio', btExportar: 'exportar', botaoDev: 'dev'
  };
  Object.keys(icones).forEach(id => porIcone($(id), icones[id]));
  mostrarSom();

  $('btDesfazer').onclick = desfazerPersonagem;
  $('btRefazer').onclick = refazerPersonagem;
  $('btSom').onclick = alternarSom;
  $('btTema').onclick = () => { aplicarTema(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); tocarBip(3, 'triangle'); };
  $('btPadrao').onclick = recomecar;
  $('btAleatorio').onclick = surpreender;
  $('btExportar').onclick = exportar;
  $('btTutorial').onclick = perguntarTutorial;
  $('botaoDev').onclick = alternarDesenvolvedor;
  $('btTodas').onclick = alternarTodas;
  ligarJanelaDeExportar();

  canvasTela.addEventListener('pointerdown', evento => comecarArraste(evento, camera, definirZoom));
  window.addEventListener('pointermove', moverArraste);
  window.addEventListener('pointerup', terminarArraste);
  window.addEventListener('pointercancel', terminarArraste);   // o celular interrompeu o toque (ligação, gesto do sistema...)
  canvasTela.addEventListener('wheel', zoomPelaRodinha, { passive: false });   // passive: false deixa cancelar a rolagem da página
  canvasTela.addEventListener('dblclick', resetarCamera);
  $('barraZoom').max = ZOOMS.length - 1;
  $('barraZoom').oninput = () => definirZoom(ZOOMS[$('barraZoom').value]);
  $('btZoomMenos').onclick = () => andarZoom(-1);
  $('btZoomMais').onclick = () => andarZoom(1);
  $('btCentralizar').onclick = resetarCamera;

  document.querySelectorAll('.barra-palco .fundo-bt').forEach(botao => { botao.onclick = () => definirFundo(botao.dataset.fundo); });
  $('chaveReflexo').onchange = () => definirReflexo($('chaveReflexo').checked);
  aplicarTema(temaInicial());
  document.addEventListener('keydown', atalhosDoTeclado);
  window.addEventListener('resize', posicionarBalao);   // a tela mudou de tamanho: o risquinho se ajusta
  window.addEventListener('resize', posicionarFoco);    // ...e a moldura do tutorial acompanha o alvo
  window.addEventListener('scroll', posicionarFoco, true);   // true = ouve também a rolagem dentro das colunas
}


// =============================================================================
// ETAPA 9: EFEITOS (REALCE, BALÃO, SOM, PULINHO), CÂMERA E FUNDO
// =============================================================================

// ---------- Realce: a parte que mudou pisca no desenho ----------

const REALCE_MS = 1100;
/* \ SERVE PARA: Quanto dura o realce de duas piscadas, em milissegundos (o de uma piscada dura um pouco mais da metade). */

let realce = null;            // o realce em andamento: { partes, inicio, vezes } ou null
let ultimoRealce = '';        // quais partes piscaram da última vez (para decidir entre 1 ou 2 piscadas)
let animandoRealce = false;   // se a animação já está rodando

function realcar(partes, duasVezes) {
/*
  \ SERVE PARA: Fazer partes piscarem (contorno verde + brilho). Sem lista = tudo o que está na tela (corpo e peças vestidas).
  \ COMO FUNCIONA:
  \   - Pisca DUAS vezes quando são partes diferentes das últimas (ou ao abrir o cartão delas: duasVezes = true);
  \     pisca UMA vez quando você continua trocando as variações das mesmas partes.
  \   - A animação redesenha o quadro a cada quadro do navegador (requestAnimationFrame) até o realce acabar.
  \     Se ela já está rodando, só troca o realce: não cria uma segunda animação.
*/
  const lista = partes || partesNaTela();
  const chave = lista.slice().sort().join(',');
  const vezes = (duasVezes || chave !== ultimoRealce) ? 2 : 1;
  ultimoRealce = chave;
  realce = { partes: lista, inicio: performance.now(), vezes: vezes };
  if (animandoRealce) return;
  animandoRealce = true;
  const animar = () => {
    desenharTudo();
    if (realce) requestAnimationFrame(animar);
    else { animandoRealce = false; desenharTudo(); }
  };
  requestAnimationFrame(animar);
}

function prepararRealce() {
/*
  \ SERVE PARA: Montar a imagem do realce e dizer a força dele agora (0 a 1). 0 = acabou.
  \ ETAPAS:
  \   1. Calcula quanto do tempo já passou (t de 0 a 1). Passou de 1: o realce acaba.
  \   2. Pinta só as partes realçadas na folha de montagem e copia para a MÁSCARA (a silhueta delas).
  \   3. Contorno: carimba a máscara 1 pixel para cada lado, pinta tudo de verde e recorta a silhueta do meio
  \      (sobra só a borda de fora). 'source-in' pinta só onde já tem desenho; 'destination-out' apaga.
  \   4. Brilho: pinta a própria máscara de verde-claro e põe por cima do contorno.
  \   5. Limpa a folha de montagem (desenharTudo vai montar o personagem de verdade logo depois).
  \   6. A força: uma piscada = acende e apaga; duas = uma onda (cosseno) que vai sumindo.
*/
  if (!realce) return 0;
  const duracao = realce.vezes === 2 ? REALCE_MS : REALCE_MS * 0.55;
  const t = (performance.now() - realce.inicio) / duracao;
  if (t >= 1) { realce = null; return 0; }

  ctxMontagem.clearRect(0, 0, 64, 64);
  desenharPartes(realce.partes);
  ctxMascara.clearRect(0, 0, 64, 64);
  ctxMascara.drawImage(canvasMontagem, 0, 0);

  ctxRealce.clearRect(0, 0, 64, 64);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => ctxRealce.drawImage(canvasMascara, dx, dy));
  ctxRealce.globalCompositeOperation = 'source-in';
  ctxRealce.fillStyle = '#2f9e1f';                       // contorno verde
  ctxRealce.fillRect(0, 0, 64, 64);
  ctxRealce.globalCompositeOperation = 'destination-out';
  ctxRealce.drawImage(canvasMascara, 0, 0);

  ctxMascara.globalCompositeOperation = 'source-in';
  ctxMascara.fillStyle = 'rgba(98, 255, 0, 0.81)';       // brilho verde-claro por dentro
  ctxMascara.fillRect(0, 0, 64, 64);
  ctxMascara.globalCompositeOperation = 'source-over';
  ctxRealce.globalCompositeOperation = 'source-over';
  ctxRealce.drawImage(canvasMascara, 0, 0);

  ctxMontagem.clearRect(0, 0, 64, 64);
  if (realce.vezes === 1) return 1 - t;
  return (1 - t) * (0.65 + 0.35 * Math.cos(t * Math.PI * 4));
}


// ---------- Fundo ----------

const SOMBRA_NO_CHAO = 'rgba(0, 0, 0, 0.22)';
/* \ SERVE PARA: A cor da sombra do personagem no chão: preto a 22%. Por ser transparente, escurece o chão em qualquer horário do dia. */

function medirOsPes() {
/*
  \ SERVE PARA: Saber onde a sombra no chão vai: { sola, esquerda, direita }, ou null se a folha está vazia.
  \ COMO FUNCIONA: lê a folha de montagem logo depois de montar o personagem (antes das marcas do editor) e acha a
  \ linha mais baixa que tem pixel (a sola dos pés) e o x mais à esquerda e o mais à direita das 3 últimas linhas.
  \ Assim a sombra acompanha o personagem quando ele fica mais alto, mais baixo, de sapato ou com os pés mais largos.
*/
  const pixels = ctxMontagem.getImageData(0, 0, 64, 64).data;
  const temPixel = (x, y) => pixels[(y * 64 + x) * 4 + 3] > 0;
  let sola = -1;
  for (let y = 63; y >= 0 && sola < 0; y--) for (let x = 0; x < 64; x++) if (temPixel(x, y)) { sola = y; break; }
  if (sola < 0) return null;
  let esquerda = 64, direita = -1;
  for (let y = Math.max(0, sola - 2); y <= sola; y++) for (let x = 0; x < 64; x++) if (temPixel(x, y)) { esquerda = Math.min(esquerda, x); direita = Math.max(direita, x); }
  return { sola: sola, esquerda: esquerda, direita: direita };
}

function pintarSombraNoChao(pincel, pes) {
/*
  \ SERVE PARA: Pintar uma sombrinha embaixo dos pés do personagem, no chão do fundo 'Tirinha' (0-06-013).
  \ Ela é só da cena (o quadro e a imagem exportada): não aparece nas miniaturas, e nenhum pixel do personagem muda.
  \ COMO FUNCIONA: uma "pílula" de 2 linhas, com o pincel que já está com o zoom e a câmera do quadro: a de cima, na
  \ altura da sola, passa 3 pixels de cada lado (fica atrás dos pés, só as pontas aparecem); a de baixo passa 2.
  \ RECEBE: o pincel do quadro e a medida dos pés (medirOsPes). Sem medida, não pinta.
*/
  if (!pes) return;
  pincel.fillStyle = SOMBRA_NO_CHAO;
  pincel.fillRect(pes.esquerda - 3, pes.sola, pes.direita - pes.esquerda + 7, 1);
  pincel.fillRect(pes.esquerda - 2, pes.sola + 1, pes.direita - pes.esquerda + 5, 1);
}

const FORCA_DO_REFLEXO = 0.5;
/* \ SERVE PARA: A opacidade do reflexo no chão: 0 = invisível, 1 = igual ao personagem. */

function pintarReflexo(pincel, folha, pes) {
/*
  \ SERVE PARA: Pintar o reflexo do personagem no chão, como num piso molhado (chave 'Reflexo', em qualquer fundo).
  \ Ele é só da cena (o quadro e a imagem exportada): não aparece nas miniaturas.
  \ COMO FUNCIONA: vira a folha de cabeça para baixo (scale(1, -1)) logo abaixo da sola dos pés, para o reflexo começar
  \ encostado no sapato, e a pinta meio transparente. Se o personagem está com opacidade, o reflexo acompanha.
  \ RECEBE: o pincel, já com a câmera, a folha 64x64 com o personagem e a medida dos pés (medirOsPes). Sem medida, não pinta.
*/
  if (!pes) return;
  pincel.save();
  pincel.globalAlpha = FORCA_DO_REFLEXO * opacidadeDoPersonagem;
  pincel.translate(0, 2 * (pes.sola + 1));
  pincel.scale(1, -1);
  pincel.drawImage(folha, 0, 0);
  pincel.restore();
}

function definirReflexo(ligado) {
/* \ SERVE PARA: Ligar ou desligar o reflexo no chão, deixar a chave na posição certa, salvar e redesenhar. */
  reflexoLigado = ligado;
  $('chaveReflexo').checked = ligado;
  salvarLocal();
  desenharTudo();
}

function marcarFundo(seletor, fundo) {
/* \ SERVE PARA: Deixar marcado só o botão do fundo escolhido (no quadro e na janela de exportar). seletor = quais botões olhar. */
  document.querySelectorAll(seletor).forEach(botao => {
    const ligado = botao.dataset.fundo === fundo;
    botao.classList.toggle('ativo', ligado);
    botao.setAttribute('aria-checked', ligado ? 'true' : 'false');
  });
}

function definirFundo(fundo) {
/* \ SERVE PARA: Trocar o fundo do quadro ('tirinha', 'verde' ou 'transparente'), marcar o botão certo, salvar e redesenhar. */
  fundoAtual = fundo;
  $('quadro').dataset.fundo = fundo;
  marcarFundo('.barra-palco .fundo-bt', fundo);
  salvarLocal();
  desenharTudo();
}


// ---------- Câmera: zoom e arraste ----------

function mostrarZoom(idBarra, idTexto, zoom) {
/* \ SERVE PARA: Pôr a barra e o texto de um zoom no valor certo (a barra do quadro e a da janela de exportar). */
  const texto = String(zoom).replace('.', ',') + 'x';
  $(idBarra).value = ZOOMS.indexOf(zoom);
  $(idBarra).setAttribute('aria-valuetext', texto);   // o leitor de tela diz '0,5x', e não a posição na lista
  $(idTexto).textContent = texto;
}

function zoomVizinho(zoom, passo) {
/* \ SERVE PARA: O próximo degrau da lista ZOOMS: mais perto (passo 1) ou mais longe (passo -1), sem passar das pontas. */
  return ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + passo))];
}

function definirZoom(zoom) {
/*
  \ SERVE PARA: A ÚNICA função que muda o zoom do quadro (rodinha, pinça, barra, botões + e -).
  \ RECEBE: um dos ZOOMS. Atualiza a barra (que guarda a posição na lista) e o texto ('2x', '0,5x') e redesenha.
*/
  camera.zoom = zoom;
  mostrarZoom('barraZoom', 'labelZoom', zoom);
  desenharTudo();
}

function andarZoom(passo) {
/* \ SERVE PARA: Aproximar (1) ou afastar (-1) um degrau da lista ZOOMS, sem passar das pontas. */
  definirZoom(zoomVizinho(camera.zoom, passo));
}

function resetarCamera() {
/* \ SERVE PARA: Voltar a câmera ao começo: foco no centro (32, 32) e zoom 1x (botão de centralizar e duplo clique). */
  camera.focoX = 32;
  camera.focoY = 32;
  definirZoom(1);
}

const dedos = new Map();
/* \ SERVE PARA: Os dedos que estão no quadro (ou na imagem da janela de exportar) agora (o mouse conta como um): o número de cada um e a posição { x, y } na tela. */

let pinca = null;
/*
  \ SERVE PARA: O zoom de pinça em andamento, ou null: { distancia, zoom, planoX, planoY }.
  \   distancia, zoom : a distância entre os dedos e o zoom no começo do gesto.
  \   planoX, planoY  : o ponto do desenho que estava no meio dos dois dedos (ele continua ali enquanto o zoom muda).
*/

function medirDedos() {
/* \ SERVE PARA: A distância entre os dois dedos e o meio deles, medido do centro da folha, em pixels do personagem no 1x. */
  const [a, b] = [...dedos.values()], quadro = arraste.folha.getBoundingClientRect(), tamanhoPixel = quadro.width / 64;
  return {
    distancia: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    meioX: ((a.x + b.x) / 2 - quadro.left) / tamanhoPixel - 32,
    meioY: ((a.y + b.y) / 2 - quadro.top) / tamanhoPixel - 32
  };
}

function comecarArraste(evento, qualCamera, mudarZoom) {
/*
  \ SERVE PARA: Apertou o botão do mouse (ou encostou o dedo) no quadro ou na imagem da janela de exportar: começa o arraste e anota onde.
  \ Com o segundo dedo, o arraste vira pinça. Do terceiro dedo em diante, não faz nada.
  \ RECEBE: o evento, a câmera que vai se mexer (a do quadro ou a da janela) e a função que põe o zoom nela e redesenha.
*/
  if (dedos.size >= 2) return;
  Object.assign(arraste, { folha: evento.currentTarget, camera: qualCamera, mudarZoom: mudarZoom });
  dedos.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
  arraste.ativo = dedos.size === 1;
  arraste.ultimoX = evento.clientX;
  arraste.ultimoY = evento.clientY;
  if (dedos.size === 2) {
    const agora = medirDedos();
    pinca = { distancia: agora.distancia, zoom: qualCamera.zoom, planoX: qualCamera.focoX + agora.meioX / qualCamera.zoom, planoY: qualCamera.focoY + agora.meioY / qualCamera.zoom };
  }
}

function terminarArraste(evento) {
/* \ SERVE PARA: Soltou o mouse ou levantou um dedo. Se ainda sobrou um dedo da pinça, ele continua arrastando dali, sem pulo. */
  if (!dedos.delete(evento.pointerId)) return;
  pinca = null;
  const [resto] = dedos.values();
  arraste.ativo = !!resto;
  if (resto) { arraste.ultimoX = resto.x; arraste.ultimoY = resto.y; }
}

function moverPinca() {
/*
  \ SERVE PARA: O zoom com dois dedos: abrir aproxima, fechar afasta. Mover os dois juntos arrasta o personagem.
  \ COMO FUNCIONA:
  \   1. O zoom desejado é o do começo vezes o quanto os dedos abriram ou fecharam.
  \   2. Usa o mais próximo da lista ZOOMS (comparado pela proporção), para os pixels não deformarem. Só troca se ele
  \      for claramente melhor que o de agora (10%): assim o zoom não treme com os dedos parados entre dois degraus.
  \   3. Move o foco para o mesmo ponto do desenho continuar no meio dos dedos.
*/
  const agora = medirDedos(), desejado = pinca.zoom * agora.distancia / pinca.distancia;
  const longe = zoom => Math.abs(Math.log(zoom / desejado));
  const melhor = ZOOMS.reduce((a, b) => longe(b) < longe(a) ? b : a);
  const zoom = longe(melhor) < longe(arraste.camera.zoom) - 0.1 ? melhor : arraste.camera.zoom;
  arraste.camera.focoX = pinca.planoX - agora.meioX / zoom;
  arraste.camera.focoY = pinca.planoY - agora.meioY / zoom;
  arraste.mudarZoom(zoom);
}

function moverArraste(evento) {
/*
  \ SERVE PARA: Mover a câmera enquanto arrasta (no quadro ou na janela de exportar).
  \ COMO FUNCIONA: o mouse andou N pixels da TELA; dividindo pelo tamanho de um pixel do personagem na tela
  \ (largura do quadro / 64) e pelo zoom, sabemos quantos pixels do PLANO isso vale. A câmera anda ao contrário
  \ do mouse (arrastar para a direita mostra o que está à esquerda).
*/
  const dedo = dedos.get(evento.pointerId);
  if (!dedo) return;
  dedo.x = evento.clientX; dedo.y = evento.clientY;
  if (pinca) { moverPinca(); return; }
  if (!arraste.ativo) return;
  const quadro = arraste.folha.getBoundingClientRect();
  arraste.camera.focoX -= (evento.clientX - arraste.ultimoX) / (quadro.width / 64) / arraste.camera.zoom;
  arraste.camera.focoY -= (evento.clientY - arraste.ultimoY) / (quadro.height / 64) / arraste.camera.zoom;
  arraste.ultimoX = evento.clientX;
  arraste.ultimoY = evento.clientY;
  arraste.mudarZoom(arraste.camera.zoom);
}

function zoomPelaRodinha(evento) {
/* \ SERVE PARA: A rodinha do mouse sobre o quadro: para cima aproxima, para baixo afasta (sem rolar a página). */
  evento.preventDefault();
  andarZoom(evento.deltaY < 0 ? 1 : -1);
}


// ---------- Balão de fala ----------

let timerFala = 0, ultimaFala = 0;
function falar(texto, sempre) {
/*
  \ SERVE PARA: Mostrar o balão de fala por 2,6 segundos.
  \ COMO FUNCIONA: sem 'sempre', o personagem só fala se a última fala foi há mais de 2,4 s (não fala a cada clique).
  \ ETAPAS: escreve o texto, mostra o balão, posiciona (agora dá para medir a largura), reinicia a animação de entrada
  \ e agenda o sumiço (cancelando o sumiço anterior, se houver).
*/
  if (!sempre && Date.now() - ultimaFala < 2400) return;
  ultimaFala = Date.now();
  const balao = $('balao');
  $('balaoTexto').textContent = texto;
  balao.hidden = false;
  posicionarBalao();
  balao.classList.remove('entra');
  void balao.offsetWidth;   // força o navegador a "perceber" a remoção, para a animação recomeçar
  balao.classList.add('entra');
  clearTimeout(timerFala);
  timerFala = setTimeout(() => { balao.hidden = true; $('rabo').setAttribute('hidden', ''); }, 2600);
}

function pontoDaBoca() {
/*
  \ SERVE PARA: Onde a boca está AGORA no plano 64x64 (âncora 'boca' da bochecha, já com os deslocamentos).
  \ +0,5 = o meio do pixel (e não o canto). Sem âncora, usa um ponto aproximado do rosto.
*/
  const numero = idAncora('bochecha', 'boca');
  const ancora = numero ? ancoraDaParte('bochecha', numero, formas.bochecha || 0) : null;
  if (!ancora) return [32, 28];
  const mapa = mapaDaParte('bochecha');
  return [ancora[0] + mapa.dx + 0.5, mapa.mapY(ancora[1]) + 0.5];
}

function posicionarBalao() {
/*
  \ SERVE PARA: Pôr o balão um pouco à direita da boca e desenhar o risquinho até a beirada da cabeça.
  \ ETAPAS:
  \   1. Converte a boca do plano 64x64 para pixels da moldura, com a mesma conta da câmera:
  \        tela = (ponto - foco) x zoom + 32, vezes o tamanho de um pixel do personagem na tela.
  \   2. Põe o balão 30px à direita da boca, sem passar das bordas (pode vazar 18px, como fala saindo do quadro).
  \   3. O risquinho começa na base do balão. Para achar o fim, anda da boca em direção ao balão, pixel por pixel
  \      do desenho, até SAIR do personagem, e avança mais 2,5 pixels: termina na beirada da cabeça, sem riscar o rosto.
  \   4. Se a boca saiu do quadro (zoom ou arraste), o fim fica dentro do quadro, com 8px de folga.
  \   5. Desenha uma curva (Q = curva com um ponto de controle) que desce do balão e vira para quem fala.
*/
  const balao = $('balao'), rabo = $('rabo');
  if (balao.hidden) { rabo.setAttribute('hidden', ''); return; }   // (num <svg>, hidden é um atributo)
  const moldura = balao.parentElement.getBoundingClientRect();
  const quadro = canvasTela.getBoundingClientRect();
  const tamanhoPixel = quadro.width / 64;
  const focoX = Math.round(camera.focoX), focoY = Math.round(camera.focoY);
  const planoParaTela = (x, y) => [
    quadro.left - moldura.left + ((x - focoX) * camera.zoom + 32) * tamanhoPixel,
    quadro.top - moldura.top + ((y - focoY) * camera.zoom + 32) * tamanhoPixel
  ];
  const telaParaPlano = (x, y) => [
    (x - (quadro.left - moldura.left)) / tamanhoPixel / camera.zoom - 32 / camera.zoom + focoX,
    (y - (quadro.top - moldura.top)) / tamanhoPixel / camera.zoom - 32 / camera.zoom + focoY
  ];

  // 1 e 2. a boca na tela e o balão à direita dela
  const boca = pontoDaBoca();
  const [bocaX] = planoParaTela(boca[0], boca[1]);
  const largura = balao.offsetWidth;
  const esquerda = Math.max(-18, Math.min(moldura.width + 18 - largura, bocaX + 30));
  balao.style.left = esquerda + 'px';

  // 3. início (base do balão) e fim (beirada da cabeça) do risquinho
  const inicioX = Math.max(esquerda + 26, Math.min(esquerda + largura - 26, bocaX + 46));
  const inicioY = balao.offsetTop + balao.offsetHeight - 3;
  const alvo = telaParaPlano(inicioX, inicioY);
  const pixels = ctxMontagem.getImageData(0, 0, 64, 64).data;   // 4 números por pixel: vermelho, verde, azul, opacidade
  const temDesenho = (x, y) => {
    x = Math.floor(x); y = Math.floor(y);
    return x >= 0 && y >= 0 && x < 64 && y < 64 && pixels[(y * 64 + x) * 4 + 3] > 0;
  };
  const vx = alvo[0] - boca[0], vy = alvo[1] - boca[1], distancia = Math.hypot(vx, vy) || 1;
  let fim = null;
  for (let passo = 0; passo < distancia; passo += 0.25) {
    if (!temDesenho(boca[0] + vx / distancia * passo, boca[1] + vy / distancia * passo)) { fim = passo + 2.5; break; }
  }
  if (fim === null) fim = Math.max(0, distancia - 3);
  let [fimX, fimY] = planoParaTela(boca[0] + vx / distancia * fim, boca[1] + vy / distancia * fim);

  // 4. sempre dentro do quadro
  fimX = Math.max(quadro.left - moldura.left + 8, Math.min(quadro.right - moldura.left - 8, fimX));
  fimY = Math.max(inicioY + 16, Math.min(quadro.bottom - moldura.top - 8, fimY));

  // 5. a curva
  const controleX = inicioX + (fimX - inicioX) * 0.12, controleY = inicioY + (fimY - inicioY) * 0.9;
  const caminho = 'M' + inicioX.toFixed(1) + ' ' + inicioY.toFixed(1) + ' Q ' + controleX.toFixed(1) + ' ' + controleY.toFixed(1) + ' ' + fimX.toFixed(1) + ' ' + fimY.toFixed(1);
  rabo.setAttribute('width', moldura.width);
  rabo.setAttribute('height', moldura.height);
  rabo.querySelectorAll('path').forEach(path => path.setAttribute('d', caminho));
  rabo.removeAttribute('hidden');
}


// ---------- Som e pulinho ----------

let audio = null;
function liberarSom() {
/*
  \ SERVE PARA: Criar (na primeira vez) a "mesa de som" do navegador (AudioContext) e acordá-la se estiver pausada.
  \ COMO FUNCIONA: se ela foi criada antes do primeiro clique da pessoa, o navegador a deixa pausada ('suspended');
  \ resume() a acorda. Chamada dentro de um clique, isso sempre funciona.
*/
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
}

function tocarBip(tom, onda) {
/*
  \ SERVE PARA: Um 'bip' de videogame, feito na hora pelo navegador (sem arquivo de som).
  \ COMO FUNCIONA: um oscilador (gerador de onda) começa numa nota e sobe um pouquinho em 0,08 s, enquanto o volume
  \ cai até sumir em 0,14 s. 'tom' maior = mais agudo; 'onda' = 'square' (quadrada, mais "8 bits") ou 'triangle' (mais suave).
*/
  if (!somLigado) return;
  try {
    liberarSom();
    const agora = audio.currentTime, oscilador = audio.createOscillator(), volume = audio.createGain();
    oscilador.type = onda || 'square';
    oscilador.frequency.setValueAtTime(330 * Math.pow(2, tom / 6), agora);
    oscilador.frequency.exponentialRampToValueAtTime(330 * Math.pow(2, (tom + 1.5) / 6), agora + 0.08);
    volume.gain.setValueAtTime(0.05, agora);
    volume.gain.exponentialRampToValueAtTime(0.0001, agora + 0.14);
    oscilador.connect(volume).connect(audio.destination);
    oscilador.start(agora);
    oscilador.stop(agora + 0.15);
  } catch (erro) { /* sem som neste navegador */ }
}

function pular() {
/* \ SERVE PARA: O pulinho do personagem: tira e põe de novo a classe 'pulo' (a animação está no CSS). */
  canvasTela.classList.remove('pulo');
  void canvasTela.offsetWidth;   // reinicia a animação
  canvasTela.classList.add('pulo');
}

let ultimaFraseSorteada = '';
/* \ SERVE PARA: A última frase sorteada, para o sorteio não repetir a mesma duas vezes seguidas. */

function sortearFala(lista) {
/* \ SERVE PARA: Sortear uma frase da lista, diferente da última dita (se a lista tiver mais de uma). */
  const opcoes = lista.length > 1 ? lista.filter(frase => frase !== ultimaFraseSorteada) : lista;
  ultimaFraseSorteada = sortear(opcoes);
  return ultimaFraseSorteada;
}

function reagir(tipo, sentido) {
/*
  \ SERVE PARA: A resposta do personagem a cada mudança: pulinho, bip (mais agudo quando cresce) e às vezes uma fala.
  \ COMO FUNCIONA: o 'tipo' escolhe a lista de FALAS (altura -> alto/baixo; forma e comprimento -> mais/menos;
  \ os outros têm lista com o próprio nome). Sorteio e padrão sempre falam; o resto fala em 55% das vezes.
*/
  pular();
  tocarBip(sentido > 0 ? 4 + sentido : sentido < 0 ? 2 + sentido : 3, tipo === 'aleatorio' ? 'triangle' : 'square');
  let lista;
  if (tipo === 'altura') lista = sentido > 0 ? FALAS.alto : FALAS.baixo;
  else if (tipo === 'forma' || tipo === 'comprimento') lista = sentido > 0 ? FALAS.mais : FALAS.menos;
  else lista = FALAS[tipo];
  if (!lista) return;
  const sempre = tipo === 'aleatorio' || tipo === 'padrao';
  if (sempre || Math.random() < 0.55) falar(sortearFala(lista), sempre);
}


// ---------- Tutorial do Dw ----------

const CABECA_DO_DW = {
/*
  \ SERVE PARA: A cabeça do Dw, o ETzinho das tirinhas D'another World, que apresenta o tutorial.
  \ De onde vem: desenhada pelo dono (15/12), copiada pixel a pixel. Não é uma parte do personagem (não entra em PARTES):
  \ é só o apresentador. Cada linha é uma fileira de pixels e cada dígito é uma cor de 'cores'.
  \   cores : 0 = transparente; 1 = olhos (preto); 2 = boca (escuro); 3 = sombra; 4 = contorno; 5 = pele cinza; 6 = brilho do olho.
  \   bocas : a mesma cabeça com 4 bocas e mais o 'sorriso' (com os olhos para cima). Todas têm o mesmo tamanho (17 x 19),
  \           então trocar de uma para outra não pula. Enquanto o Dw fala, a boca alterna entre 'fechada', 'pequena' e 'aberta'
  \           (função animarFalaDoDw); quando termina, fica com a 'meia' ou, na pergunta e na última fala, com o 'sorriso'.
*/
  cores: { 1: '#000000', 2: '#333333', 3: '#595652', 4: '#696a6a', 5: '#847e87', 6: '#ffffff' },
  bocas: {
    fechada: [   // boca fechada (parado, ouvindo)
      '00004444444000000',
      '00445555554300000',
      '04455555555430000',
      '44555555555544000',
      '44555555555554400',
      '44555555555555430',
      '44555555555555430',
      '11555555111555433',
      '16555551116155433',
      '11155511111155433',
      '11155511111155433',
      '11155511111555430',
      '41155511115555430',
      '44555555555554300',
      '44555555555543000',
      '04555555555430000',
      '00555333555400000',
      '00055555554000000',
      '00005555540000000',
    ],
    pequena: [   // boca pouco aberta
      '00004444444000000',
      '00445555554300000',
      '04455555555430000',
      '44555555555544000',
      '44555555555554400',
      '44555555555555430',
      '44555555555555430',
      '11555555111555433',
      '16555551116155433',
      '11155511111155433',
      '11155511111155433',
      '11155511111555430',
      '41155511115555430',
      '44555555555554300',
      '44555555555543000',
      '04555555555430000',
      '00552235555400000',
      '00055555554000000',
      '00005555540000000',
    ],
    meia: [   // boca meio aberta
      '00004444444000000',
      '00445555554300000',
      '04455555555430000',
      '44555555555544000',
      '44555555555554400',
      '44555555555555430',
      '44555555555555430',
      '11555555111555433',
      '16555551116155433',
      '11155511111155433',
      '11155511111155433',
      '11155511111555430',
      '41155511115555430',
      '44555555555554300',
      '44555555555543000',
      '04555555355430000',
      '00552233555400000',
      '00055555554000000',
      '00005555540000000',
    ],
    aberta: [   // boca bem aberta
      '00004444444000000',
      '00445555554300000',
      '04455555555430000',
      '44555555555544000',
      '44555555555554400',
      '44555555555555430',
      '44555555555555430',
      '11555555111555433',
      '16555551116155433',
      '11155511111155433',
      '11155511111155433',
      '11155511111555430',
      '41155511115555430',
      '44555555555554300',
      '44555555555543000',
      '04552235555430000',
      '00552233555400000',
      '00055555554000000',
      '00005555540000000',
    ],
    sorriso: [   // sorriso de lado, olhando para cima (no fim da pergunta e da última fala)
      '00004444444000000',
      '00445555554300000',
      '04455555555430000',
      '44555555555544000',
      '44555555555554400',
      '11555555111555430',
      '11555551111155430',
      '16155511116155433',
      '11155511111155433',
      '11155511111155433',
      '11155511111555433',
      '41155511115555430',
      '44555555555555430',
      '44555555355554300',
      '44553333555543000',
      '04555555555430000',
      '00455555554300000',
      '00045555543000000',
      '00003444430000000',
    ]
  }
};

const PASSOS_DO_TUTORIAL = [
  { alvo: '#trilho',      texto: 'Aqui ficam as categorias: Gênero, Corpo, Cabeça, Rosto, Cabelo, Cor, Roupas... Clique em uma para abrir.',
                          textoCelular: 'Aqui em cima ficam as categorias: Gênero, Corpo, Cabeça, Rosto, Cabelo, Cor, Roupas... Toque em uma para abrir.' },
  { alvo: '#painel',      texto: 'Cada categoria tem os seus cartões. Clique nas miniaturas para mudar o formato e o comprimento de cada parte.',
                          textoCelular: 'Cada categoria tem os seus cartões. Toque nas miniaturas para mudar o formato e o comprimento de cada parte.' },
  { alvo: '#quadro',      texto: 'Este é o seu personagem! Arraste para mover, use a rodinha do mouse para dar zoom e dê dois cliques para centralizar.',
                          textoCelular: 'Este é o seu personagem! Arraste com o dedo para mover, abra ou feche dois dedos para dar zoom e toque duas vezes para centralizar.' },
  { alvo: '.barra-palco', texto: 'Aqui embaixo você aproxima ou afasta o personagem, troca o fundo e liga o reflexo no chão.',
                          textoCelular: 'Aqui embaixo você aproxima ou afasta nos botões de mais e menos, troca o fundo e liga o reflexo no chão.' },
  { alvo: '#btAleatorio', texto: 'Sem ideia? O Surpreenda-me sorteia um personagem novo para você.',
                          textoCelular: 'Sem ideia? Toque no dado e ele sorteia um personagem novo para você.' },
  { alvo: '#btDesfazer',  texto: 'Errou? Use estas setas para desfazer e refazer. No teclado também dá: Ctrl Z desfaz e Ctrl Y refaz.',
                          textoCelular: 'Errou? Use estas setas para desfazer e refazer.' },
  { alvo: '#btExportar',  texto: 'Quando terminar, exporte o seu personagem: dá para escolher o fundo, o tamanho e o que aparece na imagem.',
                          textoCelular: 'Quando terminar, toque na setinha de baixar para salvar o seu personagem com o fundo que quiser.' },
  { alvo: '#btTutorial',  texto: 'É isso! Se quiser me ouvir de novo, é só clicar aqui. Divirta-se!',
                          textoCelular: 'É isso! Se quiser me ouvir de novo, é só tocar aqui. Divirta-se!' }
];
/*
  \ SERVE PARA: O roteiro do tutorial. Cada passo é uma fala do Dw e a parte da tela que ele aponta.
  \   alvo         : o seletor CSS do elemento que fica destacado (ex.: '#btExportar').
  \   texto        : o que o Dw fala no balão, no computador. Curto e na voz dele.
  \   textoCelular : a mesma fala para o celular (tela estreita): lá não há mouse nem teclado, e alguns botões
  \                  mostram só o ícone (o Surpreenda-me vira o dado). Veja textoDoPasso.
  \ Evite parênteses e o sinal + nas falas: na letra em pixel do balão eles ficam confusos.
  \ Passo cujo alvo não está à mostra (ex.: um botão escondido no celular) é pulado sozinho.
  \ Para acrescentar um passo, acrescente uma linha na ordem em que ele deve aparecer.
*/

function textoDoPasso(passo) {
/* \ SERVE PARA: A fala certa do passo para esta tela: a do celular (se existir) quando a tela é estreita, senão a do computador. */
  return (TELA_CELULAR.matches && passo.textoCelular) || passo.texto;
}

const tutorial = { passo: -1, alvoAtual: null, relogioDaBoca: 0 };
/*
  \ SERVE PARA: O estado do tutorial.
  \   passo            : o índice do passo em PASSOS_DO_TUTORIAL que está na tela (-1 = a pergunta inicial).
  \   alvoAtual        : o elemento destacado agora (para tirar o destaque quando o passo muda).
  \   relogioDaBoca    : o relógio que mexe a boca do Dw enquanto ele fala (0 = parado).
*/

function usuarioJaRespondeuTutorial() {
/*
  \ SERVE PARA: Saber se este navegador já respondeu à pergunta do tutorial (sim ou não). Só quem nunca respondeu é
  \ um usuário novo e vê a pergunta ao abrir a página. Sem memória do navegador, conta como já respondido (não insiste).
*/
  try { return localStorage.getItem('dw-tutorial') !== null; } catch (erro) { return true; }
}

function guardarRespostaDoTutorial(resposta) {
/* \ SERVE PARA: Gravar no navegador que a pergunta foi respondida ('visto' ou 'recusado'), para ela não voltar sozinha. */
  try { localStorage.setItem('dw-tutorial', resposta); } catch (erro) { /* sem memória: tudo bem */ }
}

const MONOGRAMA_DW = {
  cores: { 1: '#1b1b1b', 2: '#2d2d2d', 3: '#4a4a4a', 4: '#767676', 5: '#9c9c9c' },
  linhas: [
    '000000000000001111111111100000000000000000000000000000000000000000',
    '000000000011115555555555511110000000000000000000000000000000000000',
    '000000011155553333333333355511100000000000000000000000000000000000',
    '000001155533333333333333333355511000000000000000000000000000000000',
    '000015533333333333333333333333355110000000000111000000000000000000',
    '000015333333333355555555555533333551000000001451000000000000000000',
    '000015333333355511111111111155333335100000001535100000000000000000',
    '000153333355511111111111111111553333510000001535100000000000000000',
    '000153335511111155100000000011115333351000001535100000000000000000',
    '001533551111155535100000000000111533335100000155100000000000000000',
    '015335311100153333510000000000001153333510001535100000000000000000',
    '015351110000143333510000000000000115333510015335100000000000000000',
    '153511100000015333510000000000000011533351014451100000000000000000',
    '154110000000015333510000000000000001533351011111000000000000000000',
    '141100000000015333510000000000000000153335101110000000000000000000',
    '011000000000015333510000000000000000153335100000000000000000000000',
    '000000000000001533351000000000000000153334100000000000000000000000',
    '000000000000001533351000000000000000015333510000000000000000000000',
    '000000000000001533351000000000000000015333510000000000000000000000',
    '000000000000001533351000000000000000015333510000000000000000000000',
    '000000000000001533351000000000000000015332510000000000000000000000',
    '000000000000001533351000000000000000015332510000000000000000000000',
    '000000000000001523351000000000000000015323510000000000000000000000',
    '000000000000001532351000000000000000015222510000000000000000000000',
    '000000000000001523251000000000000000014222510000000000000000000000',
    '000000000000001522241000000000000000142224110000000000000000000000',
    '000000000000001522241000000011111100142224100000000000000000000000',
    '000000000000001522241000011155555101422224100000000000000000000000',
    '000000000000014222241001155533333511422241100000000000111111111111',
    '000000000000014222241001553333333514222411000000000000155555555551',
    '000000000000014222241001111143333351222411000000000000114333333351',
    '000000000000014222241000111115333351224110000000000000001133333511',
    '000000000000142222241000000011533351241100000000000000000011533511',
    '000000000000142222241000000011533335111000000000000000000001535110',
    '000000000001422222241000000111533335110000000000000000000015335100',
    '000000000001444444441000111541153335100000000000000000000015335100',
    '000000000001111111111111554221153335100000000000000000000153351100',
    '000000111111111111111455222221153333510000000000000000000153351000',
    '000000155555555555554222222244115333510000000000000000001533511000',
    '000000114222222222222222224411115333510000000000000000001533510000',
    '000000011422222222222224441111015333351000000111000000001535110000',
    '000000001114222222222441111100001533351000001555100000015335100000',
    '000000000011422222244111110000001533351000001535100000015334100000',
    '000000000001114224411110000000001533351000015333510000153351100000',
    '000000000000111441111000000000000153335100015333510000152241000000',
    '000000000000001111100000000000000152335100153333510001452411000000',
    '000000000000000110000000000000000152324100153333351001522410000000',
    '000000000000000000000000000000000152232511533423251001524110000000',
    '000000000000000000000000000000000014222511524222325115224110000000',
    '000000000000000000000000000000000014222415224142224114224100000000',
    '000000000000000000000000000000000014222243241142222242241100000000',
    '000000000000000000000000000000000001422242241114222422241000000000',
    '000000000000000000000000000000000001422222411014222222411000000000',
    '000000000000000000000000000000000001422222411014222222410000000000',
    '000000000000000000000000000000000000142224110001422224110000000000',
    '000000000000000000000000000000000000142224110001422224100000000000',
    '000000000000000000000000000000000000142224100000142241100000000000',
    '000000000000000000000000000000000000114241100000142241100000000000',
    '000000000000000000000000000000000000014241000000014411000000000000',
    '000000000000000000000000000000000000014411000000014411000000000000',
    '000000000000000000000000000000000000011110000000011110000000000000',
    '000000000000000000000000000000000000001110000000001110000000000000',
  ],
};
/*
  \ SERVE PARA: Guardar o monograma DW (a logo), usado como marca d'água no canto do quadro.
  \ COMO FUNCIONA: igual a CABECA_DO_DW: cada dígito é um pixel, 'cores' diz a cor de cada dígito e 0 = vazio.
  \ Os pixels foram lidos da imagem original (DW-monograma.jpg), sem redesenhar nada: 66 de largura x 62 de altura.
*/

const LOGO_DO_SITE = {
  cores: { 1: '#1b1b1b', 2: '#2d2d2d', 3: '#4a4a4a', 4: '#767676', 5: '#9c9c9c', 6: '#ffffff', 7: '#4c9a30', 8: '#6cc24a', 9: '#8fdc70' },
  coresNoEscuro: { 1: '#ecebf3', 2: '#4a4a4a', 3: '#5e5e5e', 4: '#9c9c9c', 5: '#c4c4c4', 6: 'transparent', 7: '#4c9a30', 8: '#6cc24a', 9: '#8fdc70' },
  linhas: [
    '00000000000000111111111110000000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000000001111555555555551111000000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000001115555333333333335551110000000000000000000000000000000000000000000000000000000000000000000000000000',
    '00000115553333333333333333335551100000000000000000000000000000000000000000000000000000000000000000000000000',
    '00001553333333333333333333333335511000000000000000000000000000000000000000000011100000000000000000000000000',
    '00001533333333335555555555553333355100000000000000000000000000000000000000000145100000000000000000000000000',
    '00001533333335551111111111115533333510000000000000000000000000000000000000000153510000000000000000000000000',
    '00015333335551111111111111111155333351000000000000000000000000000000000000000153510000000000000000000000000',
    '00015333551111115510000000001111533335100000000000000000000000000000000000000153510000000000000000000000000',
    '00153355111115553510000000000011153333510000077007770000777700007700000077000015510000000000000000000000000',
    '01533431110015333351000000000000114333351000799779997007999970079970000799700153510000000000000000000000000',
    '01534111000014333351000000000000011533351000079797887079877897079870000798701533510000000000000000000000000',
    '15351110000001533351000000000000001153335100079870787007700788779870000788701444110000000000000000000000000',
    '15411000000001533351000000000000000153335100078870070000777788779870770788701111100000000000000000000000000',
    '13110000000001533351000000000000000015333510078700000077999988707887997887000111000000000000000000000000000',
    '01100000000001533351000000000000000015333510078700000799777788707887887887000500050000000000000000000000000',
    '00000000000000153335100000000000000015333410078700007887000788707887887887005650565000000000000000000000000',
    '00000000000000153335100000000000000001533351078700007887007888707888888887005650565000000000000000000000000',
    '00000000000000153335100000000000000001533351078700007788778888700788778870005650565000000000000000000000000',
    '00000000000000153335100000000000000001533351078700000788887788700788778870005650565000000000000000000000000',
    '00000000000000153335100000000000000001433251007000000077770077000077007700550055505000000000000000000000000',
    '00000000000000153335100000000000000001433251000000000000000000000000000005660000505000000000000000000000000',
    '00000000000000152335100000000000000001532351000000000000000000000000000000555055505000000000000000000000000',
    '00000000000000153235100000000000000001522251000055550000550055500000055550005050505055500000055500055005550',
    '00000000000000152325100000000000000001422241000566665005605566650000566605005050505566050000566650560556665',
    '00000000000000142224100000000000000014222511005665500500505055005005005500505050505000005005655005050505005',
    '00000000000000142224100000001111110013222410056050050050500500505005050050505050500055505056500505050050505',
    '00000000000000142224100001115555510142222410000555550050505500505050500050505050500500505056500505050500050',
    '00000000000001422224100115553333351142223110005500000011111111111156500050505050505000505050055050050500000',
    '00000000000001422224100155333333351422241100050055550015555555555150500050505050505000505050000500050500000',
    '00000000000001422224100111115333335222241100560500050011333333335150500050505050505000505050555000050500000',
    '00000000000001422224100011111533335222411000560500500050113333351150500050505050505000505050500005050500000',
    '00000000000014222224100000001153335224110000500055000050551153351550055505005050505000505050055555050500000',
    '00000000000014222224100000001153333511100000050000550050505153511005000050005005505000505005000050050500000',
    '00000000000142222224100000011153333511000000005555005500551533510000555500000550550000550000555500055500000',
    '00000000000144444444100011144115333510000000000000000000001533510000000000000000000000000000000000000000000',
    '00000000000111111111111155322215333510000000000000000000015335110000000000000000000000000000000000000000000',
    '00000011111111111111145522222215333351000000000000000000015335100000000000000000000000000000500000000000000',
    '00000015555555555555422222224411533351000000000000000000153351100000000000000000500000000005050000000000000',
    '00000011422222222222222222441111533351000000000000000000153351000000000000000005650000000056050000000000000',
    '00000001142222222222222444111101533335100000011100000000153511000000000000000005650000000056050000000000000',
    '00000000111422222222244111110000153335100000155510000001533510000000000000000005650000000056050000000000000',
    '00000000001142222224411111000000143335100000153510000001433310000000000000000005650000000056050000000000000',
    '00000000000111422441111000000000153335100001533351000015335110000000000000000005650000000056050000000000000',
    '00000000000011144111100000000000015333510001433351000015223100000000000000000005650000000056050000000000000',
    '00000000000000111110000000000000014233510015333351000144241100055550005500555005650000055550050000000000000',
    '00000000000000011000000000000000014232410015333335100152241000566605056055666505050000566600050000000000000',
    '00000000000000000000000000000000014223251143342325100152311005605500505056500505050005665500050000000000000',
    '00000000000000000000000000000000001422241142422232411422411005050050505005050505050056050050050000000000000',
    '00000000000000000000000000000000001422241422414222411422410056500050505050005005050056500050050000000000000',
    '00000000000000000000000000000000001422224424114222224224110056500050505050000005050560500050050000000000000',
    '00000000000000000000000000000000000142224224111422242224100050500050505050000005050560500050050000000000000',
    '00000000000000000000000000000000000142222241101422222241100050500050505050000005050500500050050000000000000',
    '00000000000000000000000000000000000142222241101422222241000050500050505050000005050500500050050000000000000',
    '00000000000000000000000000000000000014222411000142222411000050055505005050000005050500055500050000000000000',
    '00000000000000000000000000000000000014222411000142222410000005000050005050000005005050000055005000000000000',
    '00000000000000000000000000000000000014222410000014224110000000555500005550000000550005555500550000000000000',
    '00000000000000000000000000000000000011424110000014224110000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000001424100000001441100000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000001441100000001441100000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000001111000000001111000000000000000000000000000000000000000000000000000000',
    '00000000000000000000000000000000000000111000000000111000000000000000000000000000000000000000000000000000000',
  ]
};
/*
  \ SERVE PARA: Guardar a logo Draw'another World, que aparece na abertura, no fim da página e na janela de exportar.
  \ COMO FUNCIONA: igual ao MONOGRAMA_DW. Os pixels foram lidos da imagem original (Draw-another-World.jpg), sem redesenhar
  \ nada: 107 de largura x 62 de altura.
  \ O "raw" usa o verde dos botões (8 = --verde, do CSS), com um tom mais escuro no contorno (7) e um mais claro no brilho (9).
  \ coresNoEscuro: no tema escuro o contorno preto sumiria no fundo, então ele fica claro. O brilho branco (6) das letras
  \ 'another' e 'orld' não é pintado ali (pedido do dono). O desenho é o mesmo.
*/

function desenharLogos() {
/*
  \ SERVE PARA: Desenhar a logo em todos os lugares do site onde ela aparece (cada <canvas class="logo"> do index.html), com as
  \ cores do tema em uso. Quem chama: aplicarTema, ao abrir a página e a cada troca de tema.
  \ Para pôr a logo em mais um lugar, basta criar outro <canvas class="logo">: o tamanho é a variável --escala, no CSS.
*/
  const cores = document.documentElement.dataset.theme === 'dark' ? LOGO_DO_SITE.coresNoEscuro : LOGO_DO_SITE.cores;
  document.querySelectorAll('canvas.logo').forEach(folha => desenharLinhasDePixels(folha, LOGO_DO_SITE.linhas, cores));
}

const TEMPO_DA_ABERTURA = 1100;
/* \ SERVE PARA: Quantos milésimos de segundo a tela de abertura fica parada antes de sumir (1000 = 1 segundo). */

function encerrarAbertura(depois) {
/*
  \ SERVE PARA: Tirar a tela de abertura (a logo grande) e só então começar as falas ('depois' é o que roda no fim).
  \ ETAPAS:
  \   1. Espera TEMPO_DA_ABERTURA. Um toque, clique ou tecla pula a espera.
  \   2. A classe 'saindo' faz a tela clarear aos poucos (CSS); em seguida ela é apagada da página e 'depois' roda.
*/
  const abertura = $('abertura');
  let saiu = false;
  const sair = () => {
    if (saiu) return;
    saiu = true;
    document.removeEventListener('keydown', sair);
    abertura.classList.add('saindo');
    setTimeout(() => { abertura.remove(); depois(); }, 300);   // 300 = a duração do 'saindo' no CSS
  };
  abertura.addEventListener('pointerdown', sair);
  document.addEventListener('keydown', sair);
  setTimeout(sair, TEMPO_DA_ABERTURA);
}

function porIconeNaAba() {
/*
  \ SERVE PARA: Usar o monograma DW como ícone da aba do navegador (favicon).
  \ COMO FUNCIONA: desenha o monograma no meio de um quadrado cinza-claro (para aparecer também em abas escuras) e entrega
  \ essa imagem para a etiqueta <link id="iconeDaAba"> do index.html.
*/
  const monograma = document.createElement('canvas'), quadrado = document.createElement('canvas');
  desenharLinhasDePixels(monograma, MONOGRAMA_DW.linhas, MONOGRAMA_DW.cores);
  quadrado.width = quadrado.height = 72;
  const pincel = quadrado.getContext('2d');
  pincel.fillStyle = '#e2e2e2';
  pincel.fillRect(0, 0, 72, 72);
  pincel.drawImage(monograma, 3, 5);
  $('iconeDaAba').href = quadrado.toDataURL('image/png');
}

function desenharLinhasDePixels(folha, linhas, cores) {
/*
  \ SERVE PARA: Desenhar numa folha (<canvas>) um desenho guardado como linhas de dígitos (a cabeça do Dw, o monograma e a logo).
  \ COMO FUNCIONA: a folha fica do tamanho exato do desenho (1 pixel da folha = 1 pixel do desenho) e o CSS define o
  \ tamanho na tela. Cada dígito diferente de 0 vira um quadradinho da cor dele.
*/
  folha.width = linhas[0].length;
  folha.height = linhas.length;
  const pincel = folha.getContext('2d');
  linhas.forEach((linha, y) => [...linha].forEach((digito, x) => {
    if (digito === '0') return;
    pincel.fillStyle = cores[digito];
    pincel.fillRect(x, y, 1, 1);
  }));
}

function desenharCabecaDoDw(boca) {
/*
  \ SERVE PARA: Desenhar a cabeça do Dw na folha do tutorial (#tutorialCabeca), com a boca pedida
  \ ('fechada', 'pequena', 'meia', 'aberta' ou 'sorriso', veja CABECA_DO_DW).
*/
  desenharLinhasDePixels($('tutorialCabeca'), CABECA_DO_DW.bocas[boca], CABECA_DO_DW.cores);
}

const SEQUENCIA_DA_FALA = ['pequena', 'aberta', 'fechada', 'aberta', 'pequena', 'fechada'];
/*
  \ SERVE PARA: A ordem em que a boca do Dw se mexe enquanto ele fala (a sequência se repete até a fala acabar).
  \ A boca 'meia' não entra aqui: ela é a cara de quando ele termina de falar (pedido do dono).
*/

const RITMO_DA_FALA = { letra: 35, letrasPorBoca: 3 };
/*
  \ SERVE PARA: A velocidade da fala do Dw.
  \   letra         : milésimos de segundo entre uma letra e a próxima aparecer no balão (35 = umas 28 letras por segundo).
  \   letrasPorBoca : a cada quantas letras a boca muda e toca um 'blip' (como nos jogos antigos).
*/

function animarFalaDoDw(texto, caraNoFim) {
/*
  \ SERVE PARA: Fazer o Dw "falar" uma frase, como num jogo antigo: as letras aparecem uma a uma no balão, a boca mexe
  \ e cada sílaba faz um 'blip'.
  \ COMO FUNCIONA: o texto inteiro já fica no balão desde o começo, mas a parte ainda não falada fica invisível
  \ (#tutorialFalta). Assim o balão nasce do tamanho certo e não fica crescendo. A cada RITMO_DA_FALA.letra uma letra
  \ passa para a parte visível (#tutorialDito); a cada RITMO_DA_FALA.letrasPorBoca letras, a boca muda e toca o blip
  \ (só se a letra não for espaço, e só com o som ligado). No fim, ele fica com a 'caraNoFim' (sem ela, a boca 'meia').
  \ Uma fala nova cancela a anterior. Quem pediu ao sistema "reduzir movimento" vê o texto inteiro de uma vez, sem animação.
*/
  const fimDaFala = caraNoFim || 'meia';
  const dito = $('tutorialDito'), falta = $('tutorialFalta');
  clearInterval(tutorial.relogioDaBoca);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dito.textContent = texto; falta.textContent = '';
    desenharCabecaDoDw(fimDaFala);
    return;
  }
  let letras = 0, quadro = 0;
  dito.textContent = ''; falta.textContent = texto;
  desenharCabecaDoDw('fechada');
  tutorial.relogioDaBoca = setInterval(() => {
    letras++;
    dito.textContent = texto.slice(0, letras);
    falta.textContent = texto.slice(letras);
    if (letras >= texto.length) { clearInterval(tutorial.relogioDaBoca); desenharCabecaDoDw(fimDaFala); return; }
    if (letras % RITMO_DA_FALA.letrasPorBoca === 0 && texto[letras - 1] !== ' ') {
      desenharCabecaDoDw(SEQUENCIA_DA_FALA[quadro % SEQUENCIA_DA_FALA.length]);
      tocarBip(-6 + (quadro * 5) % 4, 'square');   // um blip grave, variando um pouco o tom para parecer fala
      quadro++;
    }
  }, RITMO_DA_FALA.letra);
}

function botaoDoTutorial(texto, acao, verde) {
/* \ SERVE PARA: Criar um botão do balão do tutorial (verde = o botão principal, o de seguir em frente). */
  return criarElemento('button', { type: 'button', className: 'bt bt-pequeno' + (verde ? ' bt-verde' : ''), textContent: texto, onclick: acao });
}

function mostrarFalaDoDw(texto, contagem, botoes, caraNoFim) {
/*
  \ SERVE PARA: Escrever uma fala no balão do Dw, com a contagem de passos (ex.: '2 de 8') e os botões embaixo.
  \ ETAPAS: entrega o texto inteiro ao leitor de tela, troca a contagem e os botões, reinicia a animação de entrada do balão (o mesmo 'boing' da fala
  \ do personagem) e faz o Dw falar letra por letra (animarFalaDoDw), terminando com a 'caraNoFim'.
*/
  $('tutorialLeitor').textContent = texto;   // o texto inteiro, de uma vez, para o leitor de tela
  $('tutorialPasso').textContent = contagem;
  $('tutorialAcoes').replaceChildren(...botoes);
  const balao = document.querySelector('.tutorial-balao');
  balao.classList.remove('entra');
  void balao.offsetWidth;   // força o navegador a "perceber" a remoção, para a animação recomeçar
  balao.classList.add('entra');
  animarFalaDoDw(texto, caraNoFim);
  botoes[botoes.length - 1].focus({ focusVisible: false });   // o teclado já cai no botão principal, sem o contorno amarelo aparecer
}

function perguntarTutorial() {
/*
  \ SERVE PARA: Abrir o Dw com a pergunta inicial: o usuário quer ver o tutorial ou não?
  \ COMO FUNCIONA: o navegador não deixa nenhuma página tocar som antes do primeiro clique ou toque da pessoa
  \ (regra de todos os navegadores, para ninguém levar susto). Por isso, se a pessoa ainda não clicou em nada
  \ (navigator.userActivation.hasBeenActive é falso) e o som está ligado, o Dw primeiro chama a atenção com um "Psiu!"
  \ e o botão 'Ouvir o Dw'. Esse clique libera o som (liberarSom), e aí ele faz a pergunta já com os blips.
  \ Pelo botão '?' do topo a pessoa já clicou, então a pergunta vem direto.
  \ ETAPAS:
  \   1. Abre a caixa no modo 'pergunta' (no meio da tela, com o fundo escurecido).
  \   2. Sem clique ainda e com som: mostra o "Psiu!" com 'Agora não' e 'Ouvir o Dw'.
  \   3. Senão: mostra a pergunta com os botões 'Agora não' e 'Quero ver!' (fazerPerguntaDoTutorial).
*/
  tutorial.passo = -1;
  $('tutorial').classList.add('pergunta');
  $('tutorial').classList.remove('no-topo');
  $('tutorial').hidden = false;
  const jaClicou = !navigator.userActivation || navigator.userActivation.hasBeenActive;   // navegador sem essa informação: segue direto
  if (somLigado && !jaClicou) {
    mostrarFalaDoDw('Psiu! Aqui! Posso falar com você?', '', [
      botaoDoTutorial('Agora não', () => fecharTutorial('recusado')),
      botaoDoTutorial('Ouvir o Dw', () => { liberarSom(); fazerPerguntaDoTutorial(); }, true)
    ], 'sorriso');
    return;
  }
  fazerPerguntaDoTutorial();
}

function fazerPerguntaDoTutorial() {
/* \ SERVE PARA: A pergunta do Dw ("quer que eu te mostre...?"), com os botões 'Agora não' e 'Quero ver!'. */
  mostrarFalaDoDw('Oi! Eu sou o Dw, das tirinhas D\'another World. Quer que eu te mostre como montar o seu personagem?', '', [
    botaoDoTutorial('Agora não', () => fecharTutorial('recusado')),
    botaoDoTutorial('Quero ver!', () => irParaPasso(0, 1), true)
  ], 'sorriso');
}

function alvoVisivel(seletor) {
/* \ SERVE PARA: O elemento do seletor, se ele estiver à mostra na tela (escondido ou inexistente = null). */
  const elemento = document.querySelector(seletor);
  return elemento && elemento.getClientRects().length > 0 ? elemento : null;
}

function irParaPasso(indice, sentido) {
/*
  \ SERVE PARA: Mostrar um passo do tutorial: a fala do Dw e o destaque na parte da tela de que ele fala.
  \ COMO FUNCIONA: se o alvo do passo não está à mostra, segue no mesmo sentido (1 = para frente, -1 = para trás) até achar um.
  \ ETAPAS:
  \   1. Acha o passo com o alvo à mostra (passou do fim = fecha o tutorial).
  \   2. Guarda o novo alvo, rola a página até ele e põe o foco (a moldura que escurece o resto) em volta dele.
  \   3. Põe a caixa do Dw longe do alvo: alvo na metade de baixo da tela = caixa no topo; senão, embaixo.
  \   4. Escreve a fala com os botões Pular, Voltar e Próximo (no último passo, 'Concluir', e o Dw termina sorrindo).
*/
  while (indice >= 0 && indice < PASSOS_DO_TUTORIAL.length && !alvoVisivel(PASSOS_DO_TUTORIAL[indice].alvo)) indice += sentido;
  if (indice >= PASSOS_DO_TUTORIAL.length) { fecharTutorial('visto'); return; }
  if (indice < 0) { irParaPasso(0, 1); return; }
  tutorial.passo = indice;
  const passo = PASSOS_DO_TUTORIAL[indice];

  tutorial.alvoAtual = alvoVisivel(passo.alvo);
  tutorial.alvoAtual.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  posicionarFoco();

  const caixa = $('tutorial');
  caixa.classList.remove('pergunta');
  const retangulo = tutorial.alvoAtual.getBoundingClientRect();
  caixa.classList.toggle('no-topo', retangulo.top + retangulo.height / 2 > window.innerHeight / 2);

  const ultimo = indice === PASSOS_DO_TUTORIAL.length - 1;
  const botoes = [botaoDoTutorial('Pular', () => fecharTutorial('visto'))];
  if (indice > 0) botoes.push(botaoDoTutorial('Voltar', () => irParaPasso(indice - 1, -1)));
  botoes.push(botaoDoTutorial(ultimo ? 'Concluir' : 'Próximo', () => irParaPasso(indice + 1, 1), true));
  mostrarFalaDoDw(textoDoPasso(passo), (indice + 1) + ' de ' + PASSOS_DO_TUTORIAL.length, botoes, ultimo ? 'sorriso' : 'meia');
  tocarBip(3, 'triangle');
}

function posicionarFoco() {
/*
  \ SERVE PARA: Pôr a moldura de foco (#tutorialFoco) em volta da parte da tela de que o Dw está falando.
  \ COMO FUNCIONA: a moldura é uma caixa presa à tela, com borda verde e uma sombra enorme e escura que cobre todo o resto,
  \ então só o alvo fica claro. Mede onde o alvo está agora (getBoundingClientRect) e copia para a moldura, com 6px de folga.
  \ É chamada a cada passo e sempre que a página rola ou muda de tamanho (o alvo pode ter andado). Sem alvo, a moldura some.
*/
  const foco = $('tutorialFoco');
  if (!tutorial.alvoAtual) { foco.hidden = true; return; }
  const retangulo = tutorial.alvoAtual.getBoundingClientRect(), folga = 6;
  foco.hidden = false;
  foco.style.left = (retangulo.left - folga) + 'px';
  foco.style.top = (retangulo.top - folga) + 'px';
  foco.style.width = (retangulo.width + folga * 2) + 'px';
  foco.style.height = (retangulo.height + folga * 2) + 'px';
}

function fecharTutorial(resposta) {
/*
  \ SERVE PARA: Fechar o tutorial (por 'Agora não', 'Pular', 'Concluir' ou Esc) e lembrar a resposta no navegador.
  \ ETAPAS: tira o foco, para a boca, esconde a caixa, grava a resposta e devolve o foco ao botão '?' do topo.
*/
  clearInterval(tutorial.relogioDaBoca);
  tutorial.relogioDaBoca = 0;
  tutorial.alvoAtual = null;
  posicionarFoco();
  tutorial.passo = -1;
  $('tutorial').hidden = true;
  guardarRespostaDoTutorial(resposta);
  $('btTutorial').focus();
}


// =============================================================================
// ETAPA 12: INICIALIZAÇÃO (O QUE RODA QUANDO A PÁGINA ABRE)
// =============================================================================

function iniciarPagina() {
/*
  \ SERVE PARA: Ligar tudo na ordem certa quando a página abre.
  \ COMO FUNCIONA: Ela fica aqui, mas usa coisas de TODOS os arquivos (o motor, a cor e o editor vêm depois deste).
  \ Por isso ela não roda na hora: a última linha deste arquivo pede ao navegador para chamá-la no evento
  \ DOMContentLoaded, que só acontece quando a página e todos os <script> terminaram de carregar.
  \ ETAPAS: subir para o topo, medir o cabeçalho e o palco, recuperar o personagem salvo, montar o painel e o editor,
  \ fazer o primeiro desenho e, meio segundo depois, o Dw (ou o personagem) dá oi.
*/
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  /* \ A página sempre abre no topo (o navegador não tenta voltar para onde você tinha rolado). */

  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--topo', document.querySelector('.topo').offsetHeight + 'px');
  }).observe(document.querySelector('.topo'));
  /* \ Mede o cabeçalho sempre que o tamanho dele muda e guarda na variável CSS --topo (as colunas grudam logo abaixo dele). */

  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--palco', document.querySelector('.palco').offsetHeight + 'px');
  }).observe(document.querySelector('.palco'));
  /* \ Mede o palco (quadro + barra de zoom) e guarda em --palco. No celular o palco gruda no topo: o CSS usa essa
     \ medida para que um cartão rolado até o topo pare logo ABAIXO do quadro, e não escondido atrás dele. */

  carregarLocal();          // 1. recupera o último personagem, o fundo e o som deste navegador
  criarTrilho();            // 2. monta os botões de categoria
  ligarInterface();         // 3. liga botões, câmera, teclado e tema
  criarEditor();            // 4. constrói o editor (escondido até apertar 'Desenvolvedor')
  $('chaveReflexo').checked = reflexoLigado;
  definirFundo(fundoAtual); // 5. aplica o fundo e o reflexo salvos
  abrirCategoria('corpo');  // 6. monta os cartões do Corpo
  desenharTudo();           // 7. primeiro desenho (não precisa esperar imagem: as partes estão no partes.js)
  desenharLinhasDePixels($('marcaDagua'), MONOGRAMA_DW.linhas, MONOGRAMA_DW.cores);   // 8. a marca d'água DW no canto do quadro (só uma vez: ela não muda)
  porIconeNaAba();          // 9. o monograma na aba do navegador

  encerrarAbertura(() => {  // 10. a tela de abertura sai e alguém fala
    if (usuarioJaRespondeuTutorial()) falar(sortearFala(FALAS.inicio), true);
    else perguntarTutorial();
  });
  /* \ Usuário novo (nunca respondeu à pergunta do tutorial): o Dw aparece e pergunta se ele quer ver o tutorial.
     \ Quem já respondeu vê só a fala de boas-vindas do personagem (o oi vem quando a tela de abertura sai). */
}

document.addEventListener('DOMContentLoaded', iniciarPagina);
/* \ Chama iniciarPagina quando todos os arquivos .js terminaram de carregar (veja a explicação dentro dela). */
