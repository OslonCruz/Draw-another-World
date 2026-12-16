// =============================================================================
// DRAW'ANOTHER WORLD — CRIADOR DE PERSONAGEM (script.js)
// =============================================================================
/*
  \ MAPA DO ARQUIVO (cada etapa só usa coisas das etapas de cima ou funções que rodam depois do carregamento):
  \   ETAPA 1  : a paleta de cores e o que o script faz com as PARTES ao começar. Os desenhos ficam em partes.js
  \              (originais) e partes-neutras.js (o neutro, base da luz em 360°); as roupas em itens.js.
  \   ETAPA 2  : as listas que montam a interface (grupos, categorias, ícones, tons de pele, falas).
  \   ETAPA 3  : o estado (o que está escolhido agora) e as folhas de desenho (canvas).
  \   ETAPA 4  : o motor de desenho (como cada parte vira pixels e se pendura nas outras).
  \   ETAPA 5  : as regras de forma, comprimento e altura geral.
  \   ETAPA 6  : as mudanças no personagem (todas passam por um lugar só), histórico e memória do navegador.
  \   ETAPA 7  : a cor da pele.
  \   ETAPA 8  : a interface (trilho de categorias, cartões, fileiras de miniaturas).
  \   ETAPA 9  : os efeitos (realce, balão de fala, som, pulinho), a câmera e o fundo.
  \   ETAPA 10 : exportar o PNG, o tema e a ligação dos botões.
  \   ETAPA 11 : o editor de partes (modo Desenvolvedor).
  \   ETAPA 12 : a inicialização (o que roda quando a página abre).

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
  \ SERVE PARA: Traduzir cada TOM (dígito 0 a 7) das matrizes, sem letra, numa cor da pele. O tom é a posição na lista:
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

const PARTES_ORIGINAIS = JSON.parse(JSON.stringify(PARTES));
const PARTES_NEUTRAS_ORIGINAIS = JSON.parse(JSON.stringify(PARTES_NEUTRAS));   // o mesmo, para o neutro (partes-neutras.js)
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
  { id: 'feminino',  rotulo: 'Feminino',  curto: 'Ela', icone: ['00111100', '01000010', '01000010', '00111100', '00011000', '01111110', '00011000', '00011000'] }
];
/*
  \ SERVE PARA: Os corpos-base que o personagem pode ter. O id é a chave usada em 'sexos' dentro das PARTES.
  \ O primeiro (masculino) é o desenho principal de cada parte; os outros são variações guardadas em 'sexos'.
  \ 'curto' é o texto das miniaturas (cabe no botão pequeno) e 'icone' (8x8) é o símbolo do botão Gênero no trilho: ele muda com a escolha.
  \ Para criar mais um corpo-base: acrescente aqui e dê 'sexos: { <id>: { ... } }' às partes que mudam.
*/

const CATEGORIAS = [
  { id: 'sexo',       nome: 'Gênero',     desc: 'O corpo-base do personagem: masculino ou feminino.', tipo: 'sexo' },
  { id: 'corpo',      nome: 'Corpo',      desc: 'Altura e proporções: tronco, braços e pernas.', grupos: ['peito', 'ombros', 'bracos', 'abdomen', 'quadril', 'pernas', 'pes'], alturaGeral: true, perfis: true },
  { id: 'cabeca',     nome: 'Cabeça',     desc: 'O formato da cabeça, acima e abaixo dos olhos.', grupos: ['testa', 'orelhas', 'bochecha'] },
  { id: 'cor',        nome: 'Cor',        desc: 'O tom de pele e a opacidade do personagem.', tipo: 'cor' },
  { id: 'rosto',      nome: 'Rosto',      desc: 'Olhos, sobrancelhas, nariz, boca e expressões.', grupos: ['olhos', 'sobrancelhas', 'nariz', 'boca'], expressoes: true },
  { id: 'cabelo',     nome: 'Cabelo',     desc: 'Cortes, volumes e franjas.', bloqueado: true },
  { id: 'barba',      nome: 'Barba',      desc: 'Bigodes, cavanhaques e barbas cheias.', bloqueado: true },
  { id: 'roupas',     nome: 'Roupas',     desc: 'Camisetas, calças, sapatos e uniformes.', tipo: 'itens', busca: true },
  { id: 'acessorios', nome: 'Acessórios', desc: 'Óculos, chapéus, controles e outros itens.', tipo: 'itens', busca: true },
  { id: 'cenario',    nome: 'Cenário',    desc: 'A hora do dia da cena: manhã, meio-dia, tarde ou noite.', tipo: 'cenario' },
  { id: 'animacoes',  nome: 'Animações',  desc: 'Andar, acenar e, quem sabe, um Hadouken.', bloqueado: true }
];
/*
  \ SERVE PARA: Os botões do trilho da esquerda.
  \   grupos      : quais GRUPOS aparecem na categoria, nesta ordem.
  \   alturaGeral : true = o cartão 'Altura' aparece primeiro (só no Corpo).
  \   tipo         : painel especial (sem grupos): 'cor' = os tons de pele; 'sexo' = masculino ou feminino;
  \                  'itens' = os itens de ITENS (itens.js) que têm 'guia' igual ao id da categoria, um cartão por item;
  \                  'cenario' = o horário do dia (HORARIOS), que muda as cores do personagem e do fundo.
  \   expressoes   : a guia ganha o cartão 'Expressões' (receitas prontas de EXPRESSOES) antes dos grupos.
  \   perfis       : a guia ganha o cartão 'Perfis' (portes físicos prontos de PERFIS) no topo.
  \   busca        : (roupas e acessórios) a guia tem a caixa de busca e os filtros por etiqueta, por causa da quantidade de itens.
  \                  É também a lista de guias que o editor oferece ao criar um item novo.
  \   bloqueado   : ainda não existe (mostra um esboço e o roteiro). Para liberar, tire o 'bloqueado' e dê os grupos.
  \   selo        : etiqueta pequena no botão (ex.: 'prévia').
*/

const ROTEIRO = [
  ['sexo', 'agora'], ['corpo', 'feito'], ['cabeca', 'feito'], ['cor', 'agora'], ['rosto', 'agora'], ['cabelo', 'depois'],
  ['barba', 'depois'], ['roupas', 'agora'], ['acessorios', 'agora'], ['cenario', 'agora'], ['animacoes', 'depois']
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
  // as ferramentas do editor (coluna da direita da grade, modo Desenvolvedor)
  pincel:   ['000000110', '000001111', '000011110', '000111100', '001111000', '011110000', '011100000', '110000000', '100000000'],
  selecao:  ['111010111', '100000001', '100000001', '000000000', '100000001', '000000000', '100000001', '100000001', '111010111'],
  ancora:   ['000111000', '000101000', '000111000', '000010000', '011111110', '000010000', '100010001', '010010010', '001111100'],
  elastica: ['000010000', '000111000', '001111100', '000010000', '111111111', '000010000', '001111100', '000111000', '000010000'],
  olho:     ['000000000', '000111000', '011000110', '100111001', '101111101', '100111001', '011000110', '000111000', '000000000'],
  alvo:     ['001111100', '010000010', '100111001', '101000101', '101010101', '101000101', '100111001', '010000010', '001111100']
};
ICONES_BOTOES.refazer = ICONES_BOTOES.desfazer.map(linha => linha.split('').reverse().join(''));
/* \ O refazer é o desfazer espelhado: cada linha de texto é lida de trás para frente. */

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
  vazio:     ['Nada para desfazer.', 'Não tem mais volta, foi tudo.', 'Já tô no começo!']
};

const EXPRESSOES = [
  { id: 'neutra',   rotulo: 'Neutra',   formas: { olhos: 0,  sobrancelhas: 0,  boca: 0 } },
  { id: 'feliz',    rotulo: 'Feliz',    formas: { olhos: 0,  sobrancelhas: 1,  boca: 1 } },
  { id: 'triste',   rotulo: 'Triste',   formas: { olhos: -1, sobrancelhas: 2,  boca: -2 } },
  { id: 'brava',    rotulo: 'Brava',    formas: { olhos: 0,  sobrancelhas: -2, boca: -1 } },
  { id: 'surpresa', rotulo: 'Surpresa', formas: { olhos: 2,  sobrancelhas: 1,  boca: 2 } }
];
/*
  \ SERVE PARA: As expressões prontas do cartão 'Expressões'. Cada uma é uma receita: o nível de FORMATO de cada grupo do rosto
  \ (os dois lados ficam iguais). Para criar outra, acrescente uma linha: serve qualquer grupo de GRUPOS (ex.: nariz: 1).
  \ O cartão marca a expressão quando todas as partes estão exatamente na receita.
*/

const PERFIS = [
  { id: 'magro',      rotulo: 'Magro',      formas: { ombros: -1, bracos: -2, peito: -1, abdomen: -2, quadril: -1, pernas: -2 }, estilos: { abdomen: 'liso' } },
  { id: 'normal',     rotulo: 'Normal',     formas: { ombros: 0,  bracos: 0,  peito: 0,  abdomen: 0,  quadril: 0,  pernas: 0 },  estilos: { abdomen: 'liso' } },
  { id: 'sarado',     rotulo: 'Sarado',     formas: { ombros: 1,  bracos: 1,  peito: 1,  abdomen: 0,  quadril: 0,  pernas: 1 },  estilos: { peito: 'definido', abdomen: 'sarado' } },
  { id: 'gordo',      rotulo: 'Gordo',      formas: { ombros: 1,  bracos: 1,  peito: 1,  abdomen: 2,  quadril: 1,  pernas: 1 },  estilos: { abdomen: 'barriga' } },
  { id: 'curvilinea', rotulo: 'Curvilínea', formas: { ombros: 0,  bracos: 0,  peito: 1,  abdomen: 0,  quadril: 1,  pernas: 0 },  sexo: 'feminino' }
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

const TELA_CELULAR = window.matchMedia('(max-width: 720px)');
/*
  \ SERVE PARA: Saber se a tela é de celular. TELA_CELULAR.matches é true quando a página tem até 720px de largura.
  \ É o MESMO limite do bloco '@media (max-width: 720px)' do style.css: se mudar um, mude o outro.
  \ No celular o painel fica "focado": só um cartão aberto por vez (veja criarCartao).
*/
/* \ SERVE PARA: Os fundos que existem. O nome é o mesmo usado no HTML (data-fundo) e no CSS. */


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

const itensPorDentro = new Set();
/*
  \ SERVE PARA: As roupas de cima que estão POR DENTRO da roupa de baixo (a chave "Por dentro da calça" do cartão).
  \ Ex.: Set { 'camisaMangaLonga' }. Com a camisa aqui, o cós da calça é pintado por cima da barra da camisa (veja zDaParte).
*/

const itensVestidos = new Set();
/* \ SERVE PARA: Os ids dos itens (de ITENS) que o personagem está vestindo agora. Ex.: Set { 'calcaJeansEdu', 'tenisEdu' }. */

let sexoAtual = 'masculino';
/* \ SERVE PARA: O corpo-base escolhido na guia Gênero: o id de um item de SEXOS. Muda qual desenho cada parte usa (veja desenhoDoNivel). */

let tomAtual = 'cinza';
/* \ SERVE PARA: O tom de pele escolhido: 'cinza' (molde), um id de TONS_PELE ('pele1'...) ou uma cor '#rrggbb' (tom livre). */


// ---------- A tela (não entra no histórico) ----------

let categoriaAtual = 'corpo';   // a categoria aberta no painel
let fundoAtual = 'tirinha';     // um dos FUNDOS
let horarioAtual = 'meiodia';   // o id de um dos HORARIOS (o horário do dia escolhido no Cenário)
let pintandoNoHorario = false;  // true só enquanto montarPersonagem pinta: aí corDoPixel usa as cores do horário
let somLigado = true;

const camera = { zoom: 1, focoX: 32, focoY: 32 };
/*
  \ SERVE PARA: A câmera do quadro.
  \   zoom         : 1x a 6x (sempre inteiro, para os pixels não deformarem).
  \   focoX, focoY : o ponto do plano 64x64 que fica no MEIO do quadro (começa no centro, 32 e 32).
*/

const arraste = { ativo: false, ultimoX: 0, ultimoY: 0 };
/* \ SERVE PARA: O arraste da câmera com o mouse: se o botão está apertado e onde o mouse estava no último movimento. */

let atualizadoresDoPainel = [];
/* \ SERVE PARA: Uma função por pedaço do painel que precisa se atualizar quando o personagem muda (valores, botões ativos...). */

let fileirasDeMiniaturas = [];
/* \ SERVE PARA: As fileiras de miniaturas visíveis. Cada uma sabe fotografar as suas opções (função renderizarFileira). */

let identificacoesDoPainel = [];
/*
  \ SERVE PARA: As miniaturas de IDENTIFICAÇÃO dos títulos dos cartões (o quadradinho ao lado do nome). Cada uma é
  \ { canvas, partes, preparar, chave } e é fotografada por renderizarIdentificacao.
*/

const cartoesAbertos = new Set(['altura', 'tom', 'sexo', 'expressoes']);
/* \ SERVE PARA: Quais cartões estão com as variações à mostra. Começa com a Altura (Corpo), o Tom (Cor) o Gênero e as Expressões. */

const historico = { passado: [], futuro: [] };
/* \ SERVE PARA: O desfazer e o refazer. Cada item é uma "foto" do personagem em texto (função estadoEmTexto). */

const editor = { painel: null, destaque: null };
/*
  \ SERVE PARA: O estado do editor de partes (modo Desenvolvedor). O resto dos campos é criado em criarEditor.
  \   painel   : a caixa do editor no HTML (ou null se a página não tiver uma).
  \   destaque : o retângulo azul que marca a parte em edição sobre o desenho (ou null).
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
  \ Depois a câmera copia esta folha para a tela. As miniaturas e o PNG exportado também saem daqui.
  \ (A escrita "const { folha: a, pincel: b } = ..." pega os dois campos do objeto e dá nomes novos para eles.)
*/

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
  \        cores : as cores do item (a peça pinta 'A4' com a mesma cor A que o item inteiro).
  \   3. Peça de uma parte que não existe é ignorada (um erro de digitação em itens.js não quebra a página).
*/
  const item = ITENS[idItem];
  item.cores = item.cores || {};
  Object.keys(item.pecas).forEach(nomeParte => {
    if (!PARTES[nomeParte]) return;
    const peca = item.pecas[nomeParte];
    peca.niveis = peca.niveis || {};
    Object.defineProperties(peca, {   // 'enumerable: false' = o campo existe, mas não aparece ao copiar ou escrever o objeto
      item:  { value: idItem, configurable: true },
      veste: { value: nomeParte, configurable: true },
      cores: { value: item.cores, configurable: true }
    });
    PARTES[idDaPeca(idItem, nomeParte)] = peca;
  });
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
  if (!peca.faixa) return todas;
  const quantas = Math.max(0, Math.min(total, peca.faixa.linhas));
  return peca.faixa.de === 'baixo' ? todas.slice(total - quantas) : todas.slice(0, quantas);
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
*/
  if (camadaDoItem(idItem) !== camadaDoItem(outro)) return false;
  return Object.keys(ITENS[idItem].pecas).some(parte => {
    if (!ITENS[outro].pecas[parte] || !PARTES[parte]) return false;
    if (ITENS[idItem].pecas[parte].cos || ITENS[outro].pecas[parte].cos) return false;
    const minhas = linhasCobertas(idDaPeca(idItem, parte));
    const dele = linhasCobertas(idDaPeca(outro, parte));
    return minhas.some(linha => dele.includes(linha));
  });
}

function ehPeca(nome) {
/* \ SERVE PARA: Saber se um nome de PARTES é uma peça de item (true) ou uma parte do corpo (false). */
  return !!(PARTES[nome] && PARTES[nome].veste);
}

function parteGuia(nome) {
/* \ SERVE PARA: A parte do corpo que manda na posição e no nível: para uma peça, a parte que ela veste; para uma parte do corpo, ela mesma. */
  return ehPeca(nome) ? PARTES[nome].veste : nome;
}

function nivelEmUso(nome) {
/* \ SERVE PARA: O nível de forma que a parte (ou a peça) mostra agora. A peça sempre usa o nível da parte que veste. */
  return formas[parteGuia(nome)] || 0;
}

function donoDaCor(nome) {
/* \ SERVE PARA: Onde a cor escolhida fica guardada em coresDasPartes: no ITEM, para as peças (a calça muda inteira); na própria parte, para o corpo. */
  return ehPeca(nome) ? PARTES[nome].item : nome;
}

function partesDoCorpo() {
/* \ SERVE PARA: Os nomes de PARTES que são do corpo (sem as peças dos itens). */
  return Object.keys(PARTES).filter(nome => !ehPeca(nome));
}

function pecasDoItem(idItem) {
/* \ SERVE PARA: Os nomes (em PARTES) das peças de um item. Ex.: 'tenisEdu' -> ['tenisEdu.peEsq', 'tenisEdu.peDir']. */
  return Object.keys(ITENS[idItem].pecas).map(nomeParte => idDaPeca(idItem, nomeParte)).filter(nome => PARTES[nome]);
}

function partesNaTela() {
/*
  \ SERVE PARA: Tudo o que aparece no personagem agora: as partes do corpo e as peças dos itens vestidos,
  \ menos as partes que estão SEM (partesOcultas) e as peças que vestem uma delas.
*/
  return partesDoCorpo().concat(...[...itensVestidos].map(pecasDoItem)).filter(nome => !partesOcultas.has(parteGuia(nome)));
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
  if (parte.z !== undefined) return parte.z;
  if (!ehPeca(nome)) return 0;
  const z = PARTES[parte.veste].z + 0.05 + 0.01 * camadaDoItem(parte.item);
  if (!parte.cos) return z;
  // O cós fica logo ABAIXO das outras peças da mesma camada (a camisa por fora cobre a cintura da calça)
  // ou logo ACIMA delas, quando alguma roupa de cima vestida está por dentro.
  const camada = camadaDoItem(parte.item);
  const temCamisaPorDentro = [...itensPorDentro].some(idItem => itensVestidos.has(idItem) && camadaDoItem(idItem) === camada);
  return z + (temCamisaPorDentro ? 0.004 : -0.004);
}


// ---------- Os desenhos de cada nível ----------

function niveisDoSexo(parte, criar) {
/*
  \ SERVE PARA: A caixa onde ficam os desenhos PRÓPRIOS da parte no corpo-base de agora (sexoAtual).
  \ No masculino é o 'niveis' da parte. Nos outros é 'sexos[<id>].niveis' (criado só se 'criar' for true; senão devolve null).
*/
  if (sexoAtual === SEXOS[0].id) return parte.niveis;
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
  \ As peças dos itens têm a busca delas (desenhoDaPeca). Com o editor na chave "Neutro", o desenho neutro (se existir)
  \ passa na frente do original (veja desenhoNeutro). Fora do Neutro, um ESTILO escolhido (ex.: abdômen liso) passa na
  \ frente, se ele tiver desenho para este nível (veja desenhoDoEstilo).
  \ Nos dois casos, a âncora que o desenho da frente não tiver vem do original.
*/
  if (parte.veste) return desenhoDaPeca(parte, nivel);
  const proprios = niveisDoSexo(parte, false);
  const emprestado = parte.niveis[nivelDeEmprestimo(parte, nivel)];
  const original = (proprios && proprios[nivel] !== undefined) ? proprios[nivel] : emprestado !== undefined ? emprestado : parte.niveis['0'];
  const daFrente = mostrandoNeutro ? desenhoNeutro(parte, nivel) : desenhoDoEstilo(parte, nivel);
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

let mostrandoNeutro = false;
/*
  \ SERVE PARA: Saber se o personagem está sendo desenhado com o NEUTRO (partes-neutras.js) em vez dos desenhos originais.
  \ Só fica ligado enquanto o editor do modo Desenvolvedor está aberto na chave "Neutro" (veja escolherFonteDoEditor).
*/

function nomeDaParte(parte) {
/* \ SERVE PARA: O nome (a chave em PARTES) de um objeto de parte. Ex.: o objeto do peito -> 'peito'. */
  return Object.keys(PARTES).find(nome => PARTES[nome] === parte) || null;
}

function desenhoNeutro(parte, nivel) {
/*
  \ SERVE PARA: O desenho NEUTRO de uma parte num nível (de PARTES_NEUTRAS, arquivo partes-neutras.js), ou null se não houver.
  \ A ordem de busca é a mesma dos originais: o próprio do corpo-base de agora; no feminino sem desenho próprio, o neutro
  \ do nível masculino que o original usa (regra 'usa'). Não herda o nível 0: nível sem neutro mostra o original.
*/
  const neutra = PARTES_NEUTRAS[nomeDaParte(parte)];
  if (!neutra) return null;
  const proprios = niveisDoSexo(neutra, false);
  if (proprios && proprios[nivel] !== undefined) return proprios[nivel];
  if (sexoAtual !== SEXOS[0].id && !temDesenhoProprio(parte, nivel)) {
    const doMasculino = (neutra.niveis || {})[nivelDeEmprestimo(parte, nivel)];
    if (doMasculino !== undefined) return doMasculino;
  }
  return null;
}

function desenhoDaPeca(peca, nivel) {
/*
  \ SERVE PARA: Os DETALHES de uma peça num nível (o que ela desenha por cima da silhueta). A ordem de busca:
  \   1. os detalhes próprios do corpo-base de agora (no masculino, o 'niveis' da peça; no feminino, 'sexos.feminino.niveis');
  \   2. se o corpo, neste nível, está mostrando um desenho do MASCULINO (o feminino ainda não tem o próprio, ou o nível falta),
  \      os detalhes masculinos desse mesmo desenho: eles encaixam, porque o corpo por baixo é o mesmo;
  \   3. senão, nenhum detalhe: um desenho vazio (só '0') do tamanho da parte do corpo naquele nível.
  \      Ele serve de ponto de partida no editor: a grade já abre do tamanho e no lugar certo.
  \ Não existe "herdar o nível 0" aqui: um detalhe do nível 0 não encaixaria num corpo de outro formato.
*/
  const proprios = niveisDoSexo(peca, false);
  if (proprios && proprios[nivel] !== undefined) return proprios[nivel];
  const corpo = PARTES[peca.veste];
  const nivelDoMasculino = nivelDeEmprestimo(corpo, nivel);
  const desenhoMostrado = corpo.niveis[nivelDoMasculino] !== undefined ? nivelDoMasculino : 0;   // o corpo também cai no 0 quando o nível falta
  const corpoMostraOMasculino = sexoAtual === SEXOS[0].id || !temDesenhoProprio(corpo, nivel);
  if (corpoMostraOMasculino && peca.niveis[desenhoMostrado] !== undefined) return peca.niveis[desenhoMostrado];
  const molde = desenhoDoNivel(corpo, nivel);
  return { x: molde.x, y: molde.y, linhas: molde.linhas.map(linha => '0'.repeat(celulasDaLinha(linha).length)) };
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
function celulasDaLinha(linha) {
/*
  \ SERVE PARA: Quebrar uma linha de desenho em pixels. Cada pixel é um tom (0 a 7) com uma LETRA opcional na frente:
  \ '0' vazio, '4' tom 4 da pele, 'A4' tom 4 da área de cor A. Ex.: '1A5A57' = ['1', 'A5', 'A5', '7'].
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
*/
  const parte = PARTES[nome];
  if (!parte || !parte.elasticas) return 0;
  return Math.max(-4, Math.min(4, comprimentos[nome] || 0));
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
*/
  const parte = PARTES[nome];
  if (parte && parte.veste) return mapaDaParte(parte.veste, profundidade);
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
      base = mapaPai.mapY(ancoraPai[1]) - minhaAncora[1] + somaDaquiParaBaixo(minhaAncora[1]);
    }
  }
  return { dx: dx, extras: extras, mapY: y => y + base - somaDaquiParaBaixo(y) };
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

function pintarDesenho(nome, desenho, mapa, letraDaSilhueta) {
/*
  \ SERVE PARA: Pintar UM desenho ({ x, y, linhas }) na folha de montagem, no lugar que o mapa manda.
  \ RECEBE:
  \   nome            : de quem são as cores (a parte, ou a peça: aí as cores são as do item).
  \   desenho, mapa   : o desenho do nível e o mapa da parte (onde ela fica e quais linhas repetem/somem).
  \   letraDaSilhueta : (só para as peças com 'cobre') a letra que entra na frente de cada pixel: o '4' do corpo vira 'A4'.
  \                     Vazio ('') = pinta o desenho como ele é.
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
    const celulas = letraDaSilhueta
      ? celulasDaLinha(linha).map(pixel => (pixel === '0' ? pixel : letraDaSilhueta + pixel.slice(-1)))
      : celulasDaLinha(linha);
    for (let copia = 0; copia < copias; copia++) {
      let inicio = 0;
      while (inicio < celulas.length) {
        const pixel = celulas[inicio];
        let fim = inicio;
        while (fim + 1 < celulas.length && celulas[fim + 1] === pixel) fim++;
        if (pixel !== '0') {
          ctxMontagem.fillStyle = corDoPixel(nome, pixel);
          ctxMontagem.fillRect(desenho.x + mapa.dx + inicio, destino + copia, fim - inicio + 1, 1);
        }
        inicio = fim + 1;
      }
    }
  });
}

function desenharParte(nome) {
/*
  \ SERVE PARA: Pintar UMA parte (ou UMA peça de item) na folha de montagem.
  \ ETAPAS:
  \   1. Pega o nível em uso e o mapa (a peça usa os da parte que veste).
  \   2. Peça com 'cobre': primeiro pinta a SILHUETA, que é o desenho da parte do corpo com a letra da área na frente.
  \      Com 'faixa', só as linhas cobertas (linhasCobertas); as outras viram 0 e a pele aparece.
  \   3. Pinta o desenho do nível: numa parte do corpo é o próprio desenho; numa peça são os detalhes por cima da silhueta.
*/
  const parte = PARTES[nome];
  const nivel = nivelEmUso(nome);
  const mapa = mapaDaParte(nome);
  if (parte.cobre) {
    const corpo = figurinhaDoNivel(PARTES[parte.veste], nivel);
    const cobertas = linhasCobertas(nome);
    const silhueta = cobertas.length === corpo.linhas.length ? corpo
      : { x: corpo.x, y: corpo.y, linhas: corpo.linhas.map((linha, i) => (cobertas.includes(i) ? linha : '0'.repeat(celulasDaLinha(linha).length))) };
    pintarDesenho(nome, silhueta, mapa, parte.cobre);
  }
  pintarDesenho(nome, figurinhaDoNivel(parte, nivel), mapa, '');
}

function desenharPartes(nomes) {
/* \ SERVE PARA: Pintar as partes (sem lista: tudo o que está na tela, com as peças vestidas) em ordem de z: as de z maior ficam por cima. */
  (nomes || partesNaTela())
    .filter(nome => PARTES[nome])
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
    ctxMontagem.fillRect(ancora[0] + mapa.dx, mapa.mapY(ancora[1]), 1, 1);
  }
}

function montarPersonagem() {
/*
  \ SERVE PARA: Deixar na folha de montagem só o personagem, sem marcas do editor (usado pelo quadro, pelas miniaturas e pelo PNG).
  \ O personagem sai com as cores do horário do dia escolhido no Cenário (veja paletaNoHorario).
*/
  ctxMontagem.clearRect(0, 0, 64, 64);
  pintandoNoHorario = true;    // só a montagem usa as cores do horário do dia (a grade do editor mostra as cores desenhadas)
  desenharPartes();
  pintandoNoHorario = false;
}

function editorAberto() {
/* \ SERVE PARA: Saber se o painel do editor (modo Desenvolvedor) está à mostra. */
  return !!(editor.painel && !editor.painel.hidden);
}

function desenharTudo() {
/*
  \ SERVE PARA: Redesenhar o quadro inteiro, sempre do zero, a partir das matrizes.
  \ ETAPAS (a ordem de montagem):
  \   1. Prepara o realce (ele usa a folha de montagem como rascunho, por isso vem antes).
  \   2. Monta o personagem na folha 64x64.
  \   3. Modo Desenvolvedor: pinta o retângulo azul da parte em edição e as âncoras dela.
  \   4. A câmera: leva o ponto (0,0) ao centro, aplica o zoom e recua até o foco.
  \      Conta da câmera: posição na tela = (ponto - foco) x zoom + 32.
  \   5. Pinta o fundo (parede e chão da tirinha, ou verde, nas cores do horário do dia), carimba o personagem e, se houver, o realce por cima.
  \   6. Se o balão de fala está aberto, reposiciona o risquinho (o personagem ou a câmera podem ter mudado).
*/
  ctxTela.clearRect(0, 0, canvasTela.width, canvasTela.height);

  const forcaRealce = prepararRealce();
  montarPersonagem();

  if (editor.destaque) {
    const d = editor.destaque;
    const r = retanguloDaParte(d.nome, d.x, d.y, d.largura, d.altura);
    ctxMontagem.fillStyle = 'rgba(47, 111, 219, 0.30)';   // azul (a cor --azul do CSS) meio transparente
    ctxMontagem.fillRect(r[0], r[1], r[2], r[3]);
  }
  if (editorAberto() && editor.verAncoras) desenharAncoras(editor.seletorParte.value);

  ctxTela.save();                                          // guarda o pincel "limpo" (sem zoom)
  ctxTela.translate(32, 32);
  ctxTela.scale(camera.zoom, camera.zoom);
  ctxTela.translate(-Math.round(camera.focoX), -Math.round(camera.focoY));

  const coresDoFundo = horarioEscolhido().fundos;           // as cores do fundo mudam com o horário do dia
  if (fundoAtual === 'tirinha') {
    ctxTela.fillStyle = coresDoFundo.parede;
    ctxTela.fillRect(-200, -200, 464, 464);
    ctxTela.fillStyle = coresDoFundo.chao;
    ctxTela.fillRect(-200, CHAO_Y, 464, 300);
  } else if (fundoAtual === 'verde') {
    ctxTela.fillStyle = coresDoFundo.verde;
    ctxTela.fillRect(-200, -200, 464, 464);
  }                                                        // 'transparente': não pinta fundo (o CSS mostra o xadrez)

  carimbarPersonagem(ctxTela, { x: 0, y: 0, lado: 64 }, 64);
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
  if (parte.veste) return niveisDaParte(parte.veste);   // a peça tem os mesmos níveis da parte que veste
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
  if (cor && cor.toLowerCase() !== PARTES[nome].cores[letra].padrao.toLowerCase()) (coresDasPartes[dono] = coresDasPartes[dono] || {})[letra] = cor;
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
  const igual = nome => (cor || PARTES[nome].cores[letra].padrao).toLowerCase() === corDaArea(nome, letra).toLowerCase();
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
    const dono = donoDaCor(nome), doCodigo = PARTES[nome].cores[letra].alfa !== undefined ? PARTES[nome].cores[letra].alfa : 1;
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
  \ REGRA: vestir um item tira antes o outro modelo do MESMO TIPO (ex.: outra calça) e os itens da MESMA camada que cobrem
  \ o mesmo lugar (itensSeCobrem). Uma calça nova
  \ tira a calça velha; o tênis (pés) continua; a camiseta por baixo (camada interna) continua debaixo do macacão.
  \ Quem chama: definirItem (o clique) e as miniaturas (para a foto).
*/
  if (!vestir) { itensVestidos.delete(idItem); return; }
  const mesmoTipo = outro => ITENS[idItem].tipo && ITENS[outro].tipo === ITENS[idItem].tipo;
  [...itensVestidos].forEach(outro => { if (outro !== idItem && (mesmoTipo(outro) || itensSeCobrem(idItem, outro))) itensVestidos.delete(outro); });
  itensVestidos.add(idItem);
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
*/
  if (itensVestidos.has(idItem) === vestir) return;
  mudar(vestir ? 'vestir' : 'tirar', 0, () => aplicarItem(idItem, vestir));
  realcar(vestir ? pecasDoItem(idItem) : Object.keys(ITENS[idItem].pecas).filter(nome => PARTES[nome]));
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
  return JSON.stringify({ formas: formas, comprimentos: comprimentos, ladosSeparados: ladosSeparados, estilos: estilosEscolhidos, temperatura: forcaDaTemperatura, tom: tomAtual, sexo: sexoAtual, cores: coresDasPartes, opacidades: opacidadesEscolhidas, opacidade: opacidadeDoPersonagem, itens: [...itensVestidos], porDentro: [...itensPorDentro], sem: [...partesOcultas], ladosDoCorpo: true });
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
  \      e lembra quais roupas de cima estão por dentro.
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
    const areas = PARTES[dono] ? PARTES[dono].cores : ITENS[dono] ? ITENS[dono].cores : null;   // uma parte do corpo ou um item
    Object.keys(areas || {}).forEach(letra => { if (ehCorLivre((foto.cores[dono] || {})[letra])) (coresDasPartes[dono] = coresDasPartes[dono] || {})[letra] = foto.cores[dono][letra]; });
  });
  Object.keys(opacidadesEscolhidas).forEach(dono => { delete opacidadesEscolhidas[dono]; });
  Object.keys(foto.opacidades || {}).forEach(dono => {
    const areas = PARTES[dono] ? PARTES[dono].cores : ITENS[dono] ? ITENS[dono].cores : null;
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
  \ SERVE PARA: Lembrar o personagem, o fundo, o horário do dia e o som neste navegador.
  \ O 'try' existe porque alguns navegadores bloqueiam a memória (aba anônima, por exemplo): aí só não salva.
*/
  try {
    localStorage.setItem('dw-personagem', estadoEmTexto());
    localStorage.setItem('dw-fundo', fundoAtual);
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
    const horario = localStorage.getItem('dw-horario');
    if (HORARIOS.some(h => h.id === horario)) horarioAtual = horario;
    somLigado = localStorage.getItem('dw-som') !== '0';
  } catch (erro) { /* começa do zero */ }
}


// =============================================================================
// ETAPA 7: A COR DA PELE
// =============================================================================

function hexParaHsl(hex) {
/*
  \ SERVE PARA: Converter uma cor '#rrggbb' para HSL: [matiz 0-360, saturação 0-100, luz 0-100].
  \ Em HSL fica fácil criar sombras: é só baixar a luz e mexer um pouco na matiz.
*/
  const numero = parseInt(hex.slice(1), 16);
  const r = (numero >> 16) / 255, g = ((numero >> 8) & 255) / 255, b = (numero & 255) / 255;
  const maior = Math.max(r, g, b), menor = Math.min(r, g, b), luz = (maior + menor) / 2;
  let matiz = 0, saturacao = 0;
  if (maior !== menor) {
    const diferenca = maior - menor;
    saturacao = luz > 0.5 ? diferenca / (2 - maior - menor) : diferenca / (maior + menor);
    matiz = maior === r ? (g - b) / diferenca + (g < b ? 6 : 0) : maior === g ? (b - r) / diferenca + 2 : (r - g) / diferenca + 4;
    matiz *= 60;
  }
  return [matiz, saturacao * 100, luz * 100];
}

function hslParaHex(matiz, saturacao, luz) {
/* \ SERVE PARA: O caminho de volta: HSL para '#rrggbb' (fórmula padrão de conversão). */
  saturacao /= 100; luz /= 100;
  const k = n => (n + matiz / 30) % 12;
  const a = saturacao * Math.min(luz, 1 - luz);
  const canal = n => Math.round(255 * (luz - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return '#' + [canal(0), canal(8), canal(4)].map(v => v.toString(16).padStart(2, '0')).join('');
}

function rampaDoTom(corBase) {
/*
  \ SERVE PARA: Criar as 5 cores da pele (2 a 6) a partir de uma cor só (a 5, a pele).
  \ COMO FUNCIONA: cada passo é [luz, saturação, matiz] somados à cor base: as sombras ficam mais escuras e
  \ levemente frias; a luz (cor 6) fica mais clara e menos saturada.
*/
  const hsl = hexParaHsl(corBase);
  const passos = [[-40, -8, 10], [-27, -5, 6], [-13, -2, 3], [0, 0, 0], [15, -6, -4]];
  return passos.map(p => hslParaHex(
    (hsl[0] + p[2] + 360) % 360,
    Math.max(0, Math.min(100, hsl[1] + p[1])),
    Math.max(4, Math.min(96, hsl[2] + p[0]))
  ));
}

// ---------- Temperatura das sombras (sombra fria, luz quente) ----------

const FORCAS_DA_TEMPERATURA = [0, 1, 2, 3, 4];
/* \ SERVE PARA: As forças que o cartão 'Temperatura das sombras' oferece. 0 = as cores de sempre (sem nenhuma mudança). */

const TEMPERATURA_PADRAO = 0;
/* \ SERVE PARA: A força com que um personagem NOVO começa (e a que o 'Recomeçar' volta). 0 = as cores de sempre. A Arte sugere 2; o dono decide. */

let forcaDaTemperatura = TEMPERATURA_PADRAO;
/*
  \ SERVE PARA: A força (0 a 4) da temperatura das sombras, escolhida pelo usuário para o personagem INTEIRO
  \ (pele, olhos, roupas, itens). Fica salva no personagem. Veja aquecerRampa.
*/

const RECEITA_DA_TEMPERATURA = {
/*
  \ SERVE PARA: A receita da Arte (plano-luz-e-cor.md, aprovada pelo dono em 06/12), para cada um dos 5 tons de uma cor:
  \ [sombra funda (2), sombra (3), meia-sombra (4), cor (5), luz (6)].
  \   giro    : quantos graus a matiz anda, vezes a força (a sombra anda até 22° x força; a cor do meio não anda).
  \   croma   : quanto a cor fica mais viva (sombra) ou mais apagada (luz), elevado à força.
  \   rumo    : para onde a matiz anda: as sombras para o azul-violeta (285°) e a luz para o amarelo quente (80°),
  \             sempre pelo caminho mais curto do círculo das cores.
  \   tinta   : (0-06-013, só nas ROUPAS, itens e olhos) um pouco de cor que a sombra/luz GANHA, vezes a força, na direção
  \             do 'rumo'. Serve para as cores sem cor (branco, cinza, preto) e para as sombras quase pretas: elas não têm
  \             matiz para girar, então sem a tinta ficavam iguais em qualquer força. A cor do meio (5) não ganha nada.
*/
  giro:  [22, 13, 6, 0, 9],
  croma: [1.18, 1.12, 1.05, 1, 0.92],
  rumo:  [285, 285, 285, null, 80],
  tinta: [0.014, 0.012, 0.008, 0, 0.006]
};

const CROMA_SEM_TINTA = 0.06;
/*
  \ SERVE PARA: (0-06-013) A partir de que croma uma cor já é "colorida o bastante" e não recebe mais a tinta.
  \ Entre 0 (cinza) e este valor, a tinta vai diminuindo aos poucos: o cinza recebe a tinta inteira, um azul forte não recebe
  \ nada. Assim as roupas coloridas continuam com a receita aprovada pelo dono, e só as neutras/escuras ganham a tinta.
*/

function aquecerRampa(cincoCores, forca, comTinta) {
/*
  \ SERVE PARA: Aplicar a temperatura das sombras às 5 cores de um tom (as cores 2 a 6, da sombra funda à luz).
  \ RECEBE:
  \   cincoCores : as 5 cores '#rrggbb' (2 a 6).
  \   forca      : de 0 a 4 (forcaDaTemperatura). 0 devolve as cores como estão.
  \   comTinta   : (0-06-013) true nas ÁREAS DE COR (roupas, itens, olhos): as cores neutras também esfriam/esquentam.
  \                false (ou nada) na pele: o molde cinza continua cinza, como antes.
  \ COMO FUNCIONA (em OKLCH, um jeito de medir a cor em que a claridade fica igual para o olho):
  \   1. Cada cor vira [claridade, croma (o quanto é colorida), matiz (o ângulo no círculo das cores)].
  \   2. A matiz anda 'giro x força' graus em direção ao 'rumo' (sem passar dele), e o croma é multiplicado por 'croma ^ força'.
  \      A claridade não muda: a sombra continua tão escura quanto antes, só fica mais fria.
  \   3. Cor sem cor (cinza, croma quase 0) não gira: não tem matiz para girar.
  \   4. Com tinta: soma um pouquinho de cor na direção do 'rumo' (azul-violeta na sombra, amarelo na luz). A quantidade é
  \      'tinta x força', inteira no cinza e diminuindo até zero quando o croma chega a CROMA_SEM_TINTA.
  \      É uma soma de setas no plano das cores (a, b): a seta da cor + a seta da tinta. Por isso funciona até no cinza puro.
*/
  if (!forca) return cincoCores;
  const receita = RECEITA_DA_TEMPERATURA;
  return cincoCores.map((hex, i) => {
    let [claridade, croma, matiz] = hexParaOklch(hex);
    const cromaOriginal = croma;
    if (croma >= 0.015) {   // etapa 2: só gira e aviva quem tem cor
      croma *= Math.pow(receita.croma[i], forca);
      if (receita.rumo[i] !== null) {
        const distancia = ((receita.rumo[i] - matiz + 540) % 360) - 180;   // de -180 a +180: o caminho mais curto até o rumo
        matiz += Math.sign(distancia) * Math.min(Math.abs(distancia), receita.giro[i] * forca);
      }
    }
    if (comTinta && receita.rumo[i] !== null) {   // etapa 4: a tinta das cores neutras e escuras
      const quantidade = receita.tinta[i] * forca * Math.max(0, 1 - cromaOriginal / CROMA_SEM_TINTA);
      if (quantidade > 0) {
        const radianos = Math.PI / 180;
        const a = croma * Math.cos(matiz * radianos) + quantidade * Math.cos(receita.rumo[i] * radianos);
        const b = croma * Math.sin(matiz * radianos) + quantidade * Math.sin(receita.rumo[i] * radianos);
        croma = Math.hypot(a, b);
        matiz = Math.atan2(b, a) / radianos;
      }
    }
    if (croma === cromaOriginal && croma < 0.015) return hex;   // nada mudou: devolve a cor exata (sem erro de arredondamento)
    return oklchParaHex(claridade, croma, matiz);
  });
}

function hexParaOklch(hex) {
/*
  \ SERVE PARA: Transformar '#rrggbb' em [claridade (0 a 1), croma, matiz (0 a 360)] no espaço de cor OKLCH.
  \ COMO FUNCIONA: as contas oficiais do OKLab (Björn Ottosson): tira a "curva" do sRGB, passa para LMS (como o olho vê),
  \ tira a raiz cúbica e chega em L, a, b. Croma e matiz são a distância e o ângulo do ponto (a, b).
*/
  const n = parseInt(hex.slice(1), 16);
  const linear = [n >> 16, (n >> 8) & 255, n & 255].map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  const [r, g, b] = linear;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}

function oklchParaHex(claridade, croma, matiz) {
/*
  \ SERVE PARA: O caminho de volta de hexParaOklch: [claridade, croma, matiz] -> '#rrggbb'.
  \ Se a cor pedida não cabe na tela (cor viva demais), o croma vai diminuindo até caber: a claridade e a matiz ficam.
*/
  const converter = c => {
    const A = c * Math.cos(matiz * Math.PI / 180), B = c * Math.sin(matiz * Math.PI / 180);
    const l = Math.pow(claridade + 0.3963377774 * A + 0.2158037573 * B, 3);
    const m = Math.pow(claridade - 0.1055613458 * A - 0.0638541728 * B, 3);
    const s = Math.pow(claridade - 0.0894841775 * A - 1.2914855480 * B, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  };
  let canais = converter(croma);
  for (let tentativa = 0; tentativa < 30 && canais.some(c => c < -0.0005 || c > 1.0005); tentativa++) canais = converter(croma *= 0.94);
  return '#' + canais.map(c => {
    c = Math.max(0, Math.min(1, c));
    c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return Math.round(c * 255).toString(16).padStart(2, '0');
  }).join('');
}

function definirTemperatura(forca) {
/* \ SERVE PARA: O cartão 'Temperatura das sombras': muda a força (com histórico) e repinta a pele com ela (as outras cores leem a força na hora). */
  if (forca === forcaDaTemperatura) return;
  mudar('cor', 0, () => { forcaDaTemperatura = forca; aplicarTom(tomAtual); });
}

function ehCorLivre(id) {
/* \ SERVE PARA: Saber se o tom é uma cor escrita '#rrggbb' (o tom livre). */
  return /^#[0-9a-f]{6}$/i.test(id);
}

function coresDoTom(id) {
/* \ SERVE PARA: As 5 cores (2 a 6) de um tom: um id de TONS_PELE, uma cor livre '#rrggbb' ou, qualquer outra coisa, o molde cinza. */
  const tom = TONS_PELE.find(t => t.id === id);
  if (tom) return tom.cores || rampaDoTom(tom.base);
  if (ehCorLivre(id)) return rampaDoTom(id);
  return CORES_MOLDE;
}

const rampasDasCores = {};
function areasDaParte(nome) {
/* \ SERVE PARA: As letras de cor que a parte tem (['A'] nos olhos; [] no nariz e no corpo). */
  return Object.keys(PARTES[nome].cores || {});
}

function corDaArea(nome, letra) {
/* \ SERVE PARA: A cor de uma área de uma parte (ou peça): a escolhida pelo usuário ou, sem escolha, o 'padrao' do código. */
  const dono = donoDaCor(nome);
  return (coresDasPartes[dono] && coresDasPartes[dono][letra]) || PARTES[nome].cores[letra].padrao;
}

function paletaDaParte(nome, letra) {
/*
  \ SERVE PARA: As 8 cores (tons 0 a 7) com que um pixel da parte é pintado.
  \ Sem letra (ou letra que a parte não tem): a PALETA da pele. Com letra: 1 e 7 iguais (preto e branco) e 2 a 6 = as 5 tonalidades da
  \ cor da área (rampaDoTom), com a temperatura das sombras e a tinta das neutras (aquecerRampa). As rampas já calculadas ficam em rampasDasCores
  \ (arrastar o seletor de cor gera muitas), uma por cor e força.
*/
  if (!letra || !PARTES[nome].cores || !PARTES[nome].cores[letra]) return PALETA;
  const hex = corDaArea(nome, letra).toLowerCase();
  const chave = hex + '|' + forcaDaTemperatura;   // a mesma cor com outra temperatura das sombras é outra rampa
  if (!rampasDasCores[chave]) rampasDasCores[chave] = [null, PALETA[1]].concat(aquecerRampa(rampaDoTom(hex), forcaDaTemperatura, true), [PALETA[7]]);   // true: as roupas neutras também esfriam (0-06-013)
  return rampasDasCores[chave];
}

function corDoPixel(nome, pixel) {
/*
  \ SERVE PARA: A cor de um pixel como '4' (pele) ou 'A4' (tom 4 da área A) da parte: '#rrggbb' ou, se a área não é opaca, 'rgba(...)'.
  \ A transparência é da ÁREA (todos os tons da letra): é assim que a lente do óculos fica translúcida e o resto do óculos não.
  \ A pele (pixel sem letra) é sempre opaca: o personagem inteiro transparente é feito em outro lugar (carimbarPersonagem).
*/
  const letra = pixel.length > 1 ? pixel[0] : '';
  const paleta = paletaDaParte(nome, letra);
  const cor = (pintandoNoHorario ? paletaNoHorario(paleta) : paleta)[Number(pixel.slice(-1))];   // na montagem, com as cores do horário
  const alfa = letra ? alfaDaArea(nome, letra) : 1;
  if (alfa >= 1) return cor;
  const n = parseInt(cor.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + Math.max(0, alfa) + ')';
}

function alfaDaArea(nome, letra) {
/* \ SERVE PARA: A opacidade de uma área (0 a 1): a escolhida pelo usuário (opacidadesEscolhidas) ou a do código ('alfa'; sem ele = 1). */
  const escolhida = (opacidadesEscolhidas[donoDaCor(nome)] || {})[letra];
  if (escolhida !== undefined) return escolhida;
  const area = PARTES[nome].cores && PARTES[nome].cores[letra];
  return area && area.alfa !== undefined ? area.alfa : 1;
}

function aplicarTom(id) {
/*
  \ SERVE PARA: Trocar as cores 2 a 6 da PALETA pelo tom escolhido.
  \ ETAPAS:
  \   1. Copia as 5 cores do tom para a PALETA, já com a temperatura das sombras (aquecerRampa; força 0 = sem mudança).
  \   2. Guarda qual tom está em uso.
  \   3. Se o editor existe, repinta os botões da paleta e a grade (eles mostram as cores da PALETA).
*/
  aquecerRampa(coresDoTom(id), forcaDaTemperatura).forEach((cor, i) => { PALETA[i + 2] = cor; });   // já com a temperatura das sombras
  tomAtual = (TONS_PELE.some(t => t.id === id) || ehCorLivre(id)) ? id : 'cinza';
  if (editor.botoesPaleta) {
    pintarPaletaDoEditor();
    if (editorAberto()) renderizarGrade();
  }
}

function escolherTom(id, veioDoTomLivre) {
/*
  \ SERVE PARA: Escolher um tom pelo painel. Arrastando o seletor de cor livre, quem cuida do histórico é mudarArrastando.
*/
  if (id === tomAtual) return;
  mudarArrastando('tom', 'cor', () => aplicarTom(id), veioDoTomLivre);
}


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
  return { formas: Object.assign({}, formas), comprimentos: Object.assign({}, comprimentos), estilos: Object.assign({}, estilosEscolhidos), temperatura: forcaDaTemperatura, horario: horarioAtual, sexo: sexoAtual, paleta: PALETA.slice(), itens: [...itensVestidos], porDentro: [...itensPorDentro], sem: [...partesOcultas] };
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
  partesOcultas.clear();
  copia.sem.forEach(nome => partesOcultas.add(nome));
}

function renderizarFileira(fileira) {
/*
  \ SERVE PARA: Fotografar cada opção de uma fileira de miniaturas, todas com o MESMO recorte (para dar para comparar).
  \ ETAPAS:
  \   1. Guarda o estado de agora.
  \   2. Simula cada opção e mede onde as partes da fileira ficam; junta tudo num retângulo só.
  \   3. Transforma esse retângulo num quadrado (com 2 pixels de folga, no mínimo 14x14) centralizado nas partes.
  \   4. Simula cada opção de novo, monta o personagem e copia o quadrado para a miniatura dela.
  \   5. Volta o estado de agora. (A miniatura do título do cartão é outra coisa: veja renderizarIdentificacao.)
*/
  const estadoReal = guardarEstadoRapido();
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
  const fotografar = miniatura => {
    miniatura.width = miniatura.height = lado;
    const pincel = miniatura.getContext('2d');
    pincel.imageSmoothingEnabled = false;
    pincel.clearRect(0, 0, lado, lado);
    pincel.drawImage(canvasMontagem, recorteX, recorteY, lado, lado, 0, 0, lado, lado);
  };

  fileira.valores.forEach((valor, i) => {
    voltarEstadoRapido(estadoReal);
    fileira.simular(valor);
    montarPersonagem();
    fotografar(fileira.miniaturas[i]);
  });
  voltarEstadoRapido(estadoReal);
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
  \ no nível 0, estilo natural, sem roupa), no gênero e nas cores de agora. Não muda quando você mexe no personagem: ela
  \ serve para reconhecer o cartão de primeira.
  \ ROSTO: as partes do rosto (olhos, sobrancelhas, nariz, boca) só aparecem se forem do próprio cartão. Assim os
  \ cartões do Corpo, da Cabeça e da Cor mostram o personagem sem rosto, e o cartão Olhos mostra só o olho.
  \ PARTES PEQUENAS: o quadrado mínimo é de 8x8 (e não 14x14, como nas fileiras), para a parte encher a miniatura.
  \ ETAPAS:
  \   1. Se nada que muda a foto mudou (gênero, tons, temperatura, horário do dia, cores, opacidades, original/neutro), não faz nada (economiza tempo).
  \   2. Guarda o estado de agora e monta o personagem padrão, escondendo as partes do rosto que não são do cartão;
  \      'preparar' acrescenta o que o cartão pedir (ex.: vestir um modelo).
  \   3. Recorta um quadrado em volta das partes (2 pixels de folga, no mínimo 8x8) e copia para a miniatura.
  \   4. Volta o estado de agora.
*/
  const chave = [sexoAtual, PALETA.join(), forcaDaTemperatura, horarioAtual, JSON.stringify(coresDasPartes), JSON.stringify(opacidadesEscolhidas), mostrandoNeutro].join('|');
  if (identificacao.chave === chave) return;
  identificacao.chave = chave;
  const estadoReal = guardarEstadoRapido();
  partesDoCorpo().forEach(nome => { formas[nome] = limitarNivel(0, nome); });
  Object.keys(comprimentos).forEach(nome => delete comprimentos[nome]);
  Object.keys(estilosEscolhidos).forEach(nome => delete estilosEscolhidos[nome]);   // a arte padrão usa o estilo natural
  partesOcultas.clear();
  const partesDoCartao = identificacao.partes || [];
  partesOpcionais().filter(nome => !partesDoCartao.includes(nome)).forEach(nome => partesOcultas.add(nome));   // o rosto só entra se for do cartão
  itensVestidos.clear();
  itensPorDentro.clear();
  if (identificacao.preparar) identificacao.preparar();
  montarPersonagem();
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
}

let pedidoMiniaturas = 0;
function agendarMiniaturas() {
/*
  \ SERVE PARA: Refazer as miniaturas no próximo quadro de animação do navegador.
  \ COMO FUNCIONA: várias mudanças seguidas pedem várias vezes, mas só a primeira agenda; as fotos saem uma vez só.
  \ No fim redesenha o quadro, porque as fotos usaram a folha de montagem como rascunho.
*/
  if (pedidoMiniaturas) return;
  pedidoMiniaturas = requestAnimationFrame(() => {
    pedidoMiniaturas = 0;
    fileirasDeMiniaturas.forEach(renderizarFileira);
    identificacoesDoPainel.forEach(renderizarIdentificacao);
    desenharTudo();
  });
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
  \ A opção de valor 'sem' (partes que podem faltar, como os olhos) ganha a classe .mini-sem: um visual próprio, para ser notada.
  \ ETAPAS:
  \   1. Monta o cabeçalho (nome + valor atual) e um botão com <canvas> para cada opção.
  \   2. Liga as setas do teclado (trocam a opção, como num grupo de rádio).
  \   3. Registra a fileira para as fotos e um atualizador que marca a opção ativa e rola até ela, se precisar.
  \ DEVOLVE: a caixa da fileira (com .fileira para o cartão usar a foto dela no título).
*/
  const valores = config.valores || NIVEIS;
  const rotulos = config.rotulos || valores.map(comSinal);
  const textoValor = criarElemento('span', { className: 'seletor-valor' });
  const cabecalho = criarElemento('div', { className: 'seletor-cab' }, [criarElemento('span', { className: 'seletor-nome', textContent: config.rotulo }), textoValor]);
  const fila = criarElemento('div', { className: 'miniaturas' });
  fila.setAttribute('role', 'radiogroup');
  fila.style.setProperty('--vistas', Math.max(5, Math.min(7, valores.length)));   // até 7 opções, todas ficam à vista (veja .miniaturas no CSS)
  fila.setAttribute('aria-label', config.rotulo);

  const miniaturas = [], botoes = [];
  valores.forEach((valor, i) => {
    const miniatura = criarElemento('canvas', { width: 16, height: 16 });
    const botao = criarElemento('button', { type: 'button', className: valor === 'sem' ? 'mini mini-sem' : 'mini', onclick: () => config.escolher(valor) },
      [miniatura, criarElemento('span', { className: 'mini-num', textContent: rotulos[i] })]);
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
    const novo = Math.max(0, Math.min(valores.length - 1, (atual < 0 ? Math.floor(valores.length / 2) : atual) + passo));
    config.escolher(valores[novo]);
    botoes[novo].focus();
  });

  const caixa = criarElemento('div', { className: 'seletor' }, [cabecalho, fila]);
  const fileira = { miniaturas: miniaturas, simular: config.simular, partesFoco: config.partesFoco || null, valores: valores };
  fileirasDeMiniaturas.push(fileira);
  caixa.fileira = fileira;

  atualizadoresDoPainel.push(() => {
    const escolhida = valores.indexOf(config.lerValor());
    textoValor.textContent = escolhida < 0 ? '--' : rotulos[escolhida];
    botoes.forEach((botao, i) => {
      const ligado = i === escolhida;
      botao.classList.toggle('ativo', ligado);
      botao.setAttribute('aria-checked', ligado ? 'true' : 'false');
      // Só um botão da fileira recebe o Tab (o escolhido, ou o do meio se nenhum estiver): as setas fazem o resto.
      botao.tabIndex = (ligado || (escolhida < 0 && i === Math.floor(valores.length / 2))) ? 0 : -1;
    });
    if (escolhida >= 0 && fila.scrollWidth > fila.clientWidth) {
      // Fileira com mais de 7 opções: rola de lado até a escolhida ficar à vista (sem mexer na página).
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
  \ RECEBE: { id, titulo, partesFoco, montarConteudo(caixa), resumo(), identificacao (opcional) }.
  \   identificacao: { partes, preparar, osDoisLados }. 'osDoisLados: true' mantém os dois lados de um par na foto
  \   (as Expressões mostram o rosto inteiro); sem ele, num par fica só o lado direito do corpo.
  \   Fechado: miniatura de identificação + título + resumo + setinha.
  \   A miniatura do título é FIXA: a arte padrão das partes do cartão (veja renderizarIdentificacao). 'identificacao'
  \   pode trocar as partes e preparar o personagem da foto ({ partes, preparar() }; ex.: o cartão de um tipo de roupa
  \   veste o primeiro modelo).
  \   Aberto : o conteúdo (as fileiras), montado por 'montarConteudo'.
  \ ETAPAS:
  \   1. Monta o cabeçalho (um botão do tamanho da linha toda) e a caixa do conteúdo.
  \   2. Chama montarConteudo e registra a miniatura de identificação do título.
  \   3. Ao clicar, abre ou fecha. Ao ABRIR, as partes do cartão piscam no desenho e toca um bip.
  \      No celular, abrir um cartão fecha os outros e rola a tela até ele (o painel fica focado numa parte só).
  \   4. Registra um atualizador que mantém a classe 'aberto', o aria-expanded e o resumo em dia.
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
  atualizadoresDoPainel.push(() => { mostrarAbertoOuFechado(); resumo.textContent = config.resumo(); });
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

function criarLinhaDeCor(rotulo, nomes, letra) {
/*
  \ SERVE PARA: A linha de cor de uma área (letra) no cartão: amostras (as 'opcoes'), um seletor livre e o botão 'Padrão' (volta à cor do código).
  \ RECEBE: o nome da linha, as partes que ela pinta de uma vez (o grupo unido) ou só uma (um lado) e a letra da área.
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
    criarElemento('div', { className: 'amostras' }, amostras.concat([livre, padrao])),
    criarControleDeOpacidade(nomes, letra)
  ]);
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
  \ SERVE PARA: O cartão "Opacidade" da guia Cor: deixa o personagem INTEIRO transparente (de 10 a 100%), no quadro e no PNG.
  \ A transparência é aplicada uma vez só, sobre o personagem já montado (carimbarPersonagem): não aparecem emendas entre as partes.
*/
  return criarCartao({
    id: 'opacidade',
    titulo: 'Opacidade',
    partesFoco: null,
    montarConteudo: caixa => {
      caixa.append(criarDeslizanteDeOpacidade('Personagem', 10, () => opacidadeDoPersonagem, valor => definirOpacidadeDoPersonagem(valor, true)),
        criarElemento('p', { className: 'dica', textContent: 'Deixa o personagem inteiro transparente, de uma vez. O PNG exportado sai igual.' }));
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
        rotulo: 'Força', partesFoco: null,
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
        rotulo: 'Do mais claro ao mais escuro', partesFoco: null,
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
  \ As partes que ainda não têm desenho feminino próprio mostram o rascunho (regra 'usa') ou o masculino.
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
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Troca o desenho-base do corpo. Altura, formas e cor continuam como estão. O feminino ainda é um rascunho: no modo Desenvolvedor, com o feminino escolhido, cada parte pode ganhar o desenho próprio.' }));
      return fileira;
    },
    resumo: () => SEXOS.find(sexo => sexo.id === sexoAtual).rotulo
  });
}

// ---------- Roupas e Acessórios: o catálogo de itens no painel ----------

const buscasDeItens = {};
/*
  \ SERVE PARA: O que está escrito na caixa de busca de cada guia de itens, enquanto a página está aberta: buscasDeItens.roupas = 'jeans'.
  \ Fica guardado por guia: trocar de guia e voltar mantém a busca.
*/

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
  \ REGRA: cada palavra digitada precisa aparecer no nome ou nas etiquetas do item (sem ligar para maiúsculas e acentos).
  \ As etiquetas não aparecem como botões: elas são as palavras extras que a busca conhece. Busca vazia = todos aparecem.
*/
  const item = ITENS[idItem];
  const texto = textoParaBusca([item.nome].concat(item.etiquetas || []).join(' '));
  return textoParaBusca(busca).split(/\s+/).filter(Boolean).every(palavra => texto.includes(palavra));
}

function criarDetalhesDoModelo(idItem) {
/*
  \ SERVE PARA: O que aparece no cartão do tipo quando ESTE modelo está vestido:
  \   - a chave "Por dentro da calça", nas roupas de cima (ehRoupaDeCima), quando há um cós vestido;
  \   - uma linha de cor (com a opacidade) para cada área do modelo (vale para todas as peças dele);
  \   - os balõezinhos que identificam o modelo: a camada, o gênero e as etiquetas (ex.: 'edu').
  \ DEVOLVE: a caixa com tudo isso (quem chama esconde a caixa quando o modelo não está vestido).
*/
  const item = ITENS[idItem];
  const pecas = pecasDoItem(idItem);
  const caixa = criarElemento('div', { className: 'detalhes-do-modelo' });
  if (ehRoupaDeCima(idItem)) {
    // A chave "Por dentro": só aparece quando há uma roupa de baixo com cós vestida, na mesma camada.
    const chave = criarChave('Por dentro da calça (ou saia)', dentro => definirPorDentro(idItem, dentro));
    caixa.append(chave.rotulo);
    atualizadoresDoPainel.push(() => {
      chave.rotulo.hidden = !(itensVestidos.has(idItem) && temCosVestido(camadaDoItem(idItem)));
      chave.caixa.checked = itensPorDentro.has(idItem);
    });
  }
  if (pecas.length) Object.keys(item.cores).forEach(letra => caixa.append(criarLinhaDeCor('Cor · ' + item.cores[letra].rotulo, [pecas[0]], letra)));
  const camada = CAMADAS[camadaDoItem(idItem)];
  caixa.append(criarElemento('div', { className: 'etiquetas' }, [
    criarElemento('span', { className: 'etiqueta etiqueta-camada', textContent: 'Camada: ' + camada.nome, title: 'Ex.: ' + camada.exemplo }),
    criarElemento('span', { className: 'etiqueta etiqueta-camada', textContent: GENEROS_DE_ITEM[item.genero || 'unissex'] }),
    ...(item.etiquetas || []).map(etiqueta => criarElemento('span', { className: 'etiqueta', textContent: etiqueta }))
  ]));
  return caixa;
}

function escolherModelo(ids, valor) {
/* \ SERVE PARA: O clique numa miniatura do cartão de um tipo: veste o modelo escolhido ('sem' = tira o modelo desse tipo que estiver vestido). */
  if (valor !== 'sem') { definirItem(valor, true); return; }
  const vestido = ids.find(idItem => itensVestidos.has(idItem));
  if (vestido) definirItem(vestido, false);
}

function criarCartaoTipo(tipo, ids) {
/*
  \ SERVE PARA: O cartão de UM TIPO de roupa ou acessório (ex.: "Calça"), com todos os modelos desse tipo dentro.
  \ ETAPAS:
  \   1. A fileira 'Modelo': "Sem" e uma miniatura para cada modelo (o clique veste; vestir um tira o outro do mesmo tipo).
  \   2. Embaixo, os detalhes do modelo vestido (cor, opacidade, "por dentro" e os balõezinhos de identificação).
  \   3. A miniatura do título mostra o primeiro modelo vestido num personagem padrão (identificação fixa: não muda
  \      com o personagem de agora, para o usuário achar o tipo de roupa de primeira).
*/
  const pecasDoTipo = [...new Set(ids.flatMap(pecasDoItem))];
  const vestidoDoTipo = () => ids.find(idItem => itensVestidos.has(idItem)) || null;
  return criarCartao({
    id: 'tipo-' + tipo.id,
    titulo: tipo.nome,
    partesFoco: pecasDoTipo,
    identificacao: { partes: pecasDoItem(ids[0]), preparar: () => aplicarItem(ids[0], true) },
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Modelo', partesFoco: pecasDoTipo,
        valores: ['sem'].concat(ids), rotulos: ['Sem'].concat(ids.map(idItem => ITENS[idItem].nome)),
        lerValor: () => vestidoDoTipo() || 'sem',
        escolher: valor => escolherModelo(ids, valor),
        simular: valor => { ids.forEach(idItem => aplicarItem(idItem, false)); if (valor !== 'sem') aplicarItem(valor, true); }
      });
      caixa.append(fileira);
      const dica = criarElemento('p', { className: 'dica', textContent: 'Escolha um modelo para ver as cores dele.' });
      caixa.append(dica);
      ids.forEach(idItem => {
        const detalhes = criarDetalhesDoModelo(idItem);
        caixa.append(detalhes);
        atualizadoresDoPainel.push(() => { detalhes.hidden = vestidoDoTipo() !== idItem; });
      });
      atualizadoresDoPainel.push(() => { dica.hidden = !!vestidoDoTipo(); });
      return fileira;
    },
    resumo: () => (vestidoDoTipo() ? ITENS[vestidoDoTipo()].nome : 'Sem')
  });
}

function tiposDaGuia(idGuia) {
/*
  \ SERVE PARA: Os tipos de uma guia (TIPOS_DE_ITEM, do itens.js) com os modelos que servem no gênero de agora:
  \ [{ tipo, ids }]. Tipo sem nenhum modelo que sirva não aparece. Item com 'tipo' que não existe na lista entra em "Outros".
*/
  const ids = Object.keys(ITENS).filter(idItem => ITENS[idItem].guia === idGuia && generoPermite(idItem));
  const conhecidos = TIPOS_DE_ITEM.filter(tipo => tipo.guia === idGuia);
  const grupos = conhecidos.map(tipo => ({ tipo: tipo, ids: ids.filter(idItem => ITENS[idItem].tipo === tipo.id) }));
  const soltos = ids.filter(idItem => !conhecidos.some(tipo => tipo.id === ITENS[idItem].tipo));
  if (soltos.length) grupos.push({ tipo: { id: 'outros-' + idGuia, nome: 'Outros', guia: idGuia }, ids: soltos });
  return grupos.filter(grupo => grupo.ids.length);
}

function painelItens(categoria) {
/*
  \ SERVE PARA: As guias Roupas e Acessórios: a caixa de busca e um cartão para cada TIPO (Camiseta, Calça...),
  \ com os modelos daquele tipo dentro (criarCartaoTipo).
  \ ETAPAS:
  \   1. Pega os tipos da guia com os modelos que servem no gênero de agora (tiposDaGuia) e a busca guardada da guia.
  \   2. Monta TODOS os cartões de uma vez; a busca só esconde os que não passam (assim ela não fecha o que você abriu
  \      e o cursor não sai da caixa enquanto você digita). Um cartão passa se o nome do tipo ou algum modelo dele passa.
  \   3. Mostra um aviso quando a guia não tem itens ou quando nada passa na busca.
  \ DEVOLVE: os pedaços do painel, prontos para pôr na caixa.
*/
  const grupos = tiposDaGuia(categoria.id);
  const busca = criarElemento('input', { type: 'search', className: 'busca-itens', value: buscasDeItens[categoria.id] || '',
    placeholder: 'Buscar em ' + categoria.nome.toLowerCase() + '… (ex.: calça, jeans, edu)', ariaLabel: 'Buscar em ' + categoria.nome });
  const cartoes = grupos.map(grupo => ({ grupo: grupo, cartao: criarCartaoTipo(grupo.tipo, grupo.ids) }));
  const aviso = criarElemento('p', { className: 'aviso-itens' });

  const aplicarBusca = () => {
    let visiveis = 0;
    cartoes.forEach(({ grupo, cartao }) => {
      const nomeDoTipo = textoParaBusca(grupo.tipo.nome);
      const palavras = textoParaBusca(busca.value).split(/\s+/).filter(Boolean);
      const aparece = palavras.every(palavra => nomeDoTipo.includes(palavra)) || grupo.ids.some(idItem => itemPassaNaBusca(idItem, busca.value));
      cartao.hidden = !aparece;
      if (aparece) visiveis++;
    });
    aviso.textContent = !grupos.length ? 'Ainda não há itens em ' + categoria.nome.toLowerCase() + '. Eles chegam em breve!'
      : visiveis ? '' : 'Nenhum item com essa busca.';
    aviso.hidden = !aviso.textContent;
  };
  busca.oninput = () => { buscasDeItens[categoria.id] = busca.value; aplicarBusca(); };
  aplicarBusca();

  const pedacos = document.createDocumentFragment();
  pedacos.append(busca, ...cartoes.map(c => c.cartao), aviso,
    criarElemento('p', { className: 'painel-rodape', textContent: 'Dica: cada cartão é um tipo de roupa, com os modelos dentro. Vestir um modelo tira o outro do mesmo tipo e o que estiver na mesma camada e no mesmo lugar.' }));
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

function criarTrilho() {
/* \ SERVE PARA: Montar os botões de categoria (coluna da esquerda), um para cada item de CATEGORIAS. */
  const trilho = $('trilho');
  CATEGORIAS.forEach(categoria => {
    const botao = criarElemento('button', { type: 'button', className: 'trilho-bt' + (categoria.bloqueado ? ' bloqueado' : ''), innerHTML: iconeSvg(ICONES_CATEGORIAS[categoria.id]) });
    botao.dataset.id = categoria.id;
    botao.append(criarElemento('span', { className: 'trilho-nome', textContent: categoria.nome }));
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
  $('tituloCategoria').textContent = categoria.nome;
  $('descCategoria').textContent = categoria.desc;
  renderizarPainel();
  $('btTodas').hidden = !!(categoria.bloqueado || (categoria.tipo && categoria.tipo !== 'itens'));   // cor e gênero só têm um cartão; itens têm vários
  if (peloClique && categoria.bloqueado) falar(sortearFala(FALAS.breve), true);
}

function renderizarPainel() {
/*
  \ SERVE PARA: Montar os cartões da categoria escolhida.
  \ ETAPAS:
  \   1. Esvazia o painel e as listas de atualizadores e fileiras (os cartões antigos vão embora).
  \   2. Monta o painel certo: em breve, cor (tom, temperatura e opacidade), gênero, itens (roupas e acessórios), cenário (horário do dia), ou os cartões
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
  else if (categoria.tipo === 'cor') caixa.append(painelCor(), criarCartaoTemperatura(), criarCartaoOpacidade());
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
/* \ SERVE PARA: Trocar o símbolo do botão Gênero (trilho da esquerda) para o do corpo-base escolhido. */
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

function definirFundo(fundo) {
/* \ SERVE PARA: Trocar o fundo do quadro ('tirinha', 'verde' ou 'transparente'), marcar o botão certo, salvar e redesenhar. */
  fundoAtual = fundo;
  $('quadro').dataset.fundo = fundo;
  document.querySelectorAll('.fundo-bt').forEach(botao => {
    const ligado = botao.dataset.fundo === fundo;
    botao.classList.toggle('ativo', ligado);
    botao.setAttribute('aria-checked', ligado ? 'true' : 'false');
  });
  salvarLocal();
  desenharTudo();
}

// ---------- Horário do dia (Cenário): manhã, meio-dia, tarde e noite ----------
/*
  \ IDEIA (decisões 49 e 63 do painel): o horário do dia é SÓ COR. Nenhum pixel do desenho muda de lugar nem de tom:
  \ cada tom (2 a 7) de cada cor (pele, olhos, roupas, itens) só é trocado por outra cor, e o fundo também muda.
  \ O meio-dia é o horário de sempre: as cores ficam exatamente como foram desenhadas.
  \ As receitas são as do plano de luz e cor da Arte (plano-luz-e-cor.md, "Climas do dia"), com a noite na versão 2.
*/

const HORARIOS = [
  { id: 'manha',   rotulo: 'Manhã',
    receita: { luz: 95, sombra: 270, forca: 1.5, croma: 0.92, claridade: { vezes: 1, mais: 0.03 }, tinta: { matiz: 95, croma: 0.012 } },
    fundos: { parede: '#fff4dc', chao: '#e2d8c2', verde: '#7cc440' } },
  { id: 'meiodia', rotulo: 'Meio-dia',
    receita: null,
    fundos: { parede: '#ffffff', chao: '#dedede', verde: '#6abe30' } },
  { id: 'tarde',   rotulo: 'Tarde',
    receita: { luz: 55, sombra: 310, forca: 3, croma: 1.2, claridade: { vezes: 0.97, mais: 0 }, tinta: { matiz: 45, croma: 0.035 } },
    fundos: { parede: '#ffd7ae', chao: '#d6ab8c', verde: '#8c9c34' } },
  { id: 'noite',   rotulo: 'Noite',
    receita: { luz: 265, sombra: 290, forca: 2.5, croma: 0.6, claridade: { vezes: 0.72, mais: 0.10 }, tinta: { matiz: 290, croma: 0.04 },
               luar: { claridadeMinima: 0.60, matiz: 265, croma: 0.035 }, degrauMinimo: 0.045 },
    fundos: { parede: '#2f3a5c', chao: '#222a44', verde: '#24452f' } }
];
/*
  \ SERVE PARA: Os horários do dia do cartão 'Horário do dia' (guia Cenário), na ordem em que aparecem.
  \   id, rotulo : o nome interno (salvo no navegador) e o texto do botão.
  \   receita    : como as cores do personagem mudam (null = não mudam, as cores de sempre). Tudo em OKLCH (veja hexParaOklch):
  \     luz, sombra : para que matiz (0 a 360) a luz (tom 6) e as sombras (tons 2, 3 e 4) andam. Mesma ideia da
  \                   temperatura das sombras (RECEITA_DA_TEMPERATURA), só que com o alvo do horário. 95 = amarelo claro,
  \                   55 = laranja, 265 = azul do luar, 270 a 310 = azul a violeta.
  \     forca       : o quanto andam (a mesma 'força' do cartão Temperatura: giro e croma de RECEITA_DA_TEMPERATURA x força).
  \     croma       : multiplica o croma (o quanto a cor é colorida) de todos os tons: menos de 1 apaga, mais de 1 aviva.
  \     claridade   : nova claridade = claridade x 'vezes' + 'mais'. Na noite ela é "espremida": o escuro sobe um pouco e o claro desce.
  \     tinta       : um leve banho de cor por cima de tudo (até no cinza e no branco): a matiz da luz do horário e a força dela.
  \     luar        : (só a noite) a luz (tom 6) vira um contorno de luar: claridade mínima, azul frio e com pouca cor.
  \     degrauMinimo: (só a noite) a menor diferença de claridade entre um tom e o próximo, para a pele escura não virar mancha.
  \   fundos     : as cores do fundo nesse horário: a parede e o chão do fundo 'Tirinha' e o 'Fundo verde'. (O transparente não tem cor.)
  \ O preto (tom 1, o contorno) nunca muda. Para criar outro horário (ex.: madrugada), acrescente uma linha aqui.
*/

const paletasNoHorario = {};
/* \ SERVE PARA: As paletas já convertidas para um horário (chave: horário + as 8 cores), para não refazer a conta a cada pixel. */

function horarioEscolhido() {
/* \ SERVE PARA: O item de HORARIOS que está escolhido agora (se o id não existir, o meio-dia). */
  return HORARIOS.find(h => h.id === horarioAtual) || HORARIOS.find(h => h.id === 'meiodia');
}

function paletaNoHorario(paleta) {
/*
  \ SERVE PARA: A paleta de 8 cores (tons 0 a 7) de uma área, com as cores do horário do dia escolhido.
  \ COMO FUNCIONA: no meio-dia (sem receita) devolve a própria paleta. Nos outros horários converte uma vez
  \ (converterPaletaAoHorario) e guarda em paletasNoHorario; as próximas vezes só buscam a guardada.
*/
  const horario = horarioEscolhido();
  if (!horario.receita) return paleta;
  const chave = horario.id + '|' + paleta.join();
  if (!paletasNoHorario[chave]) paletasNoHorario[chave] = converterPaletaAoHorario(paleta, horario.receita);
  return paletasNoHorario[chave];
}

function girarMatiz(matiz, rumo, graus) {
/* \ SERVE PARA: Andar 'graus' com a matiz em direção ao 'rumo', pelo caminho mais curto do círculo, sem passar dele. */
  const distancia = ((rumo - matiz + 540) % 360) - 180;   // de -180 a +180
  return matiz + Math.sign(distancia) * Math.min(Math.abs(distancia), graus);
}

function converterPaletaAoHorario(paleta, receita) {
/*
  \ SERVE PARA: Trocar as cores de uma paleta (tons 0 a 7) pelas do horário, seguindo a 'receita' (veja HORARIOS).
  \ ETAPAS (para cada tom de 2 a 7; o 0 é transparente e o 1, o preto do contorno, não muda):
  \   1. A cor vira [claridade, croma, matiz] em OKLCH.
  \   2. Curva do horário (só nas cores que têm cor; o cinza não gira): as sombras (2, 3, 4) andam para a matiz 'sombra'
  \      e a luz (6) para a matiz 'luz', o quanto manda a 'forca'. O croma muda como na temperatura das sombras.
  \      A cor do meio (5) e o branco (7) não giram.
  \   3. Filtro geral: multiplica o croma e muda a claridade (claridade x vezes + mais).
  \   4. Tinta: soma um pouco da cor do horário (é isso que deixa até o cinza e o branco quentes ou frios).
  \   5. Só na noite: a luz (6) vira o contorno de luar, e cada tom fica pelo menos 'degrauMinimo' mais claro que o anterior.
  \   6. Volta tudo para '#rrggbb' (oklchParaHex).
*/
  const tons = [];   // tons[tom] = [claridade, croma, matiz], só de 2 a 7
  for (let tom = 2; tom <= 7; tom++) {
    let [claridade, croma, matiz] = hexParaOklch(paleta[tom]);
    const degrau = tom - 2;   // 0 a 4 = a posição do tom em RECEITA_DA_TEMPERATURA (o branco, 7, fica de fora)

    if (tom <= 6 && croma >= 0.015) {                                        // etapa 2: a curva
      const rumo = tom <= 4 ? receita.sombra : tom === 6 ? receita.luz : null;
      if (rumo !== null) matiz = girarMatiz(matiz, rumo, RECEITA_DA_TEMPERATURA.giro[degrau] * receita.forca);
      croma *= Math.pow(RECEITA_DA_TEMPERATURA.croma[degrau], receita.forca);
    }

    croma *= receita.croma;                                                  // etapa 3: o filtro geral
    claridade = claridade * receita.claridade.vezes + receita.claridade.mais;

    const radianos = matiz * Math.PI / 180, radianosTinta = receita.tinta.matiz * Math.PI / 180;   // etapa 4: a tinta
    const a = croma * Math.cos(radianos) + receita.tinta.croma * Math.cos(radianosTinta);
    const b = croma * Math.sin(radianos) + receita.tinta.croma * Math.sin(radianosTinta);
    croma = Math.hypot(a, b);
    matiz = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;

    tons[tom] = [claridade, croma, matiz];
  }

  if (receita.luar) {                                                        // etapa 5: o luar e os degraus da noite
    const luz = tons[6];
    tons[6] = [Math.max(luz[0], receita.luar.claridadeMinima), Math.min(luz[1], receita.luar.croma), receita.luar.matiz];
  }
  if (receita.degrauMinimo) {
    for (let tom = 3; tom <= 6; tom++) tons[tom][0] = Math.max(tons[tom][0], tons[tom - 1][0] + receita.degrauMinimo);
  }

  const nova = paleta.slice();                                               // etapa 6: de volta para '#rrggbb'
  for (let tom = 2; tom <= 7; tom++) {
    const [claridade, croma, matiz] = tons[tom];
    nova[tom] = oklchParaHex(Math.max(0, Math.min(0.99, claridade)), croma, matiz);
  }
  return nova;
}

function definirHorario(id) {
/*
  \ SERVE PARA: O cartão 'Horário do dia': trocar o horário, salvar no navegador e redesenhar tudo (quadro e miniaturas).
  \ Como o fundo, o horário é da CENA e não do personagem: não entra no histórico (Ctrl+Z) nem na foto do personagem.
*/
  if (id === horarioAtual) return;
  horarioAtual = id;
  tocarBip(4, 'triangle');
  atualizarTela();
}

function criarCartaoHorario() {
/*
  \ SERVE PARA: O cartão 'Horário do dia' da guia Cenário: uma miniatura do personagem inteiro em cada horário.
  \ O fundo de cada miniatura é a parede (ou o verde) daquele horário, para dar para ver a cena inteira.
  \ ETAPAS:
  \   1. Monta a fileira (simular só troca o horário para a foto; as fotos são tiradas por renderizarFileira).
  \   2. Registra um atualizador que pinta o fundo de cada miniatura com as cores do fundo escolhido agora.
*/
  return criarCartao({
    id: 'horario',
    titulo: 'Horário do dia',
    partesFoco: null,
    montarConteudo: caixa => {
      const fileira = criarFileira({
        rotulo: 'Luz da cena', partesFoco: null,
        valores: HORARIOS.map(h => h.id), rotulos: HORARIOS.map(h => h.rotulo),
        lerValor: () => horarioAtual,
        escolher: definirHorario,
        simular: id => { horarioAtual = id; }
      });
      atualizadoresDoPainel.push(() => fileira.fileira.miniaturas.forEach((miniatura, i) => {
        const fundos = HORARIOS[i].fundos;
        miniatura.style.backgroundColor = fundoAtual === 'verde' ? fundos.verde : fundos.parede;
      }));
      caixa.append(fileira, criarElemento('p', { className: 'dica', textContent: 'Muda só as cores do personagem e do fundo. O meio-dia mostra as cores como foram desenhadas.' }));
      return fileira;
    },
    resumo: () => horarioEscolhido().rotulo
  });
}


// ---------- Câmera: zoom e arraste ----------

function definirZoom(zoom) {
/*
  \ SERVE PARA: A ÚNICA função que muda o zoom (rodinha, barra, botões + e -).
  \ COMO FUNCIONA: arredonda, mantém entre 1x e 6x, atualiza a barra e o texto ('2x') e redesenha.
*/
  camera.zoom = Math.max(1, Math.min(6, Math.round(Number(zoom) || 1)));
  $('barraZoom').value = camera.zoom;
  $('labelZoom').textContent = camera.zoom + 'x';
  desenharTudo();
}

function resetarCamera() {
/* \ SERVE PARA: Voltar a câmera ao começo: foco no centro (32, 32) e zoom 1x (botão de centralizar e duplo clique). */
  camera.focoX = 32;
  camera.focoY = 32;
  definirZoom(1);
}

function comecarArraste(evento) {
/* \ SERVE PARA: Apertou o botão do mouse (ou encostou o dedo) no quadro: começa o arraste e anota onde. */
  arraste.ativo = true;
  arraste.ultimoX = evento.clientX;
  arraste.ultimoY = evento.clientY;
}

function moverArraste(evento) {
/*
  \ SERVE PARA: Mover a câmera enquanto arrasta.
  \ COMO FUNCIONA: o mouse andou N pixels da TELA; dividindo pelo tamanho de um pixel do personagem na tela
  \ (largura do quadro / 64) e pelo zoom, sabemos quantos pixels do PLANO isso vale. A câmera anda ao contrário
  \ do mouse (arrastar para a direita mostra o que está à esquerda).
*/
  if (!arraste.ativo) return;
  const quadro = canvasTela.getBoundingClientRect();
  camera.focoX -= (evento.clientX - arraste.ultimoX) / (quadro.width / 64) / camera.zoom;
  camera.focoY -= (evento.clientY - arraste.ultimoY) / (quadro.height / 64) / camera.zoom;
  arraste.ultimoX = evento.clientX;
  arraste.ultimoY = evento.clientY;
  desenharTudo();
}

function zoomPelaRodinha(evento) {
/* \ SERVE PARA: A rodinha do mouse sobre o quadro: para cima aproxima, para baixo afasta (sem rolar a página). */
  evento.preventDefault();
  definirZoom(camera.zoom + (evento.deltaY < 0 ? 1 : -1));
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
  { alvo: '#trilho',      texto: 'Aqui ficam as categorias: Gênero, Corpo, Cabeça, Cor, Rosto, Roupas... Clique em uma para abrir.',
                          textoCelular: 'Aqui em cima ficam as categorias: Gênero, Corpo, Cabeça, Cor, Rosto, Roupas... Toque em uma para abrir.' },
  { alvo: '#painel',      texto: 'Cada categoria tem os seus cartões. Clique nas miniaturas para mudar o formato e o comprimento de cada parte.',
                          textoCelular: 'Cada categoria tem os seus cartões. Toque nas miniaturas para mudar o formato e o comprimento de cada parte.' },
  { alvo: '#quadro',      texto: 'Este é o seu personagem! Arraste para mover, use a rodinha do mouse para dar zoom e dê dois cliques para centralizar.',
                          textoCelular: 'Este é o seu personagem! Arraste com o dedo para mover e toque duas vezes para centralizar.' },
  { alvo: '.barra-palco', texto: 'Aqui embaixo você muda o zoom e o fundo: tirinha, verde ou transparente.',
                          textoCelular: 'Aqui embaixo você muda o zoom, nos botões de mais e menos, e o fundo: tirinha, verde ou transparente.' },
  { alvo: '#btAleatorio', texto: 'Sem ideia? O Surpreenda-me sorteia um personagem novo para você.',
                          textoCelular: 'Sem ideia? Toque no dado e ele sorteia um personagem novo para você.' },
  { alvo: '#btDesfazer',  texto: 'Errou? Use estas setas para desfazer e refazer. No teclado também dá: Ctrl Z desfaz e Ctrl Y refaz.',
                          textoCelular: 'Errou? Use estas setas para desfazer e refazer.' },
  { alvo: '#btExportar',  texto: 'Quando terminar, exporte o seu personagem em PNG.',
                          textoCelular: 'Quando terminar, toque na setinha de baixar para salvar o seu personagem em PNG.' },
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

function desenharCabecaDoDw(boca) {
/*
  \ SERVE PARA: Desenhar a cabeça do Dw na folha do tutorial (#tutorialCabeca), com a boca pedida
  \ ('fechada', 'pequena', 'meia', 'aberta' ou 'sorriso', veja CABECA_DO_DW).
  \ COMO FUNCIONA: a folha fica do tamanho exato do desenho (1 pixel da folha = 1 pixel do desenho) e o CSS amplia
  \ sem borrar. Cada dígito diferente de 0 vira um quadradinho da cor dele.
*/
  const linhas = CABECA_DO_DW.bocas[boca];
  const folha = $('tutorialCabeca');
  folha.width = linhas[0].length;
  folha.height = linhas.length;
  const pincel = folha.getContext('2d');
  pincel.clearRect(0, 0, folha.width, folha.height);
  linhas.forEach((linha, y) => [...linha].forEach((digito, x) => {
    if (digito === '0') return;
    pincel.fillStyle = CABECA_DO_DW.cores[digito];
    pincel.fillRect(x, y, 1, 1);
  }));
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
  \ ETAPAS:
  \   1. Abre a caixa no modo 'pergunta'
  \      (no meio da tela, com o fundo escurecido).
  \   2. Mostra a pergunta com os botões 'Agora não' e 'Quero ver!'.
*/
  tutorial.passo = -1;
  $('tutorial').classList.add('pergunta');
  $('tutorial').classList.remove('no-topo');
  $('tutorial').hidden = false;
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


// ---------- Som e pulinho ----------

let audio = null;
function tocarBip(tom, onda) {
/*
  \ SERVE PARA: Um 'bip' de videogame, feito na hora pelo navegador (sem arquivo de som).
  \ COMO FUNCIONA: um oscilador (gerador de onda) começa numa nota e sobe um pouquinho em 0,08 s, enquanto o volume
  \ cai até sumir em 0,14 s. 'tom' maior = mais agudo; 'onda' = 'square' (quadrada, mais "8 bits") ou 'triangle' (mais suave).
*/
  if (!somLigado) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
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


// =============================================================================
// ETAPA 10: EXPORTAR, TEMA E LIGAÇÃO DOS BOTÕES
// =============================================================================

const ENQUADRAMENTOS = [
  { id: 'corpo',  rotulo: 'Corpo',        janela: 64, ampliar: 8, arquivo: 'personagem',       dica: 'Corpo inteiro, 64×64, fundo transparente, ampliado 8x sem borrar.' },
  { id: 'rosto2', rotulo: 'Rosto 2x',     janela: 32, ampliar: 8, arquivo: 'personagem-rosto2x', dica: 'Foco no rosto, como o zoom 2x: janela de 32×32 pixels, ampliada 8x. Serve de retrato de diálogo ou ícone.' },
  { id: 'rosto3', rotulo: 'Rosto 3x',     janela: 22, ampliar: 12, arquivo: 'personagem-rosto3x', dica: 'Foco mais fechado, como o zoom 3x: janela de 22×22 pixels, ampliada 12x. Serve de retrato de diálogo ou ícone.' }
];
/*
  \ SERVE PARA: Os enquadramentos da janela de exportação (um botão-aba para cada).
  \   janela : quantos pixels do desenho entram (a janela é um quadrado centrado na cabeça; 64 = a folha toda).
  \   ampliar: quantas vezes a imagem grande é ampliada (sem borrar). Os dois rostos ficam com 256 e 264 pixels.
  \   arquivo: o começo do nome dos arquivos baixados. dica: a frase que aparece na janela.
  \ Para criar mais um enquadramento (ex.: meio corpo), acrescente uma linha aqui: o resto da janela se ajusta sozinho.
*/
let enquadramentoAtual = 'corpo';

function carimbarPersonagem(pincel, janela, tamanho) {
/*
  \ SERVE PARA: Copiar o personagem montado (a folha 64x64) para outro desenho: o quadro da tela ou o PNG exportado.
  \ É AQUI que a opacidade do personagem inteiro entra: ele é copiado, já montado, com essa opacidade, UMA vez só.
  \ Assim não aparecem as emendas entre as partes (o que aconteceria deixando cada parte transparente).
  \ RECEBE: o pincel do desenho de destino, a janela da folha que entra ({ x, y, lado }) e o tamanho em que ela é pintada
  \ (a partir do canto 0,0).
*/
  pincel.save();
  pincel.globalAlpha = opacidadeDoPersonagem;
  pincel.drawImage(canvasMontagem, janela.x, janela.y, janela.lado, janela.lado, 0, 0, tamanho, tamanho);
  pincel.restore();
}

function janelaDoEnquadramento(enquadramento) {
/*
  \ SERVE PARA: O quadrado do desenho que entra na imagem: { x, y, lado }.
  \ COMO FUNCIONA: o rosto é centrado na caixa das partes do grupo Cabeça (muda com os formatos escolhidos e com a altura).
  \ O corpo usa a folha toda. A janela nunca sai da folha de 64x64.
*/
  const lado = enquadramento.janela;
  if (lado >= 64) return { x: 0, y: 0, lado: 64 };
  const cabeca = caixaDasPartes(CATEGORIAS.find(c => c.id === 'cabeca').grupos);
  const centroX = Math.round((cabeca[0] + cabeca[2]) / 2), centroY = Math.round((cabeca[1] + cabeca[3]) / 2);
  const limitar = v => Math.max(0, Math.min(64 - lado, v));
  return { x: limitar(centroX - lado / 2), y: limitar(centroY - lado / 2), lado: lado };
}

function imagensDoEnquadramento(enquadramento) {
/* \ SERVE PARA: As duas imagens (links de dados PNG) do enquadramento: { nativa (tamanho real), grande (ampliada sem borrar) }. */
  const janela = janelaDoEnquadramento(enquadramento);
  const fazer = tamanho => {
    const folha = document.createElement('canvas');
    folha.width = folha.height = tamanho;
    const pincel = folha.getContext('2d');
    pincel.imageSmoothingEnabled = false;
    carimbarPersonagem(pincel, janela, tamanho);
    return folha.toDataURL('image/png');
  };
  return { nativa: fazer(janela.lado), grande: fazer(janela.lado * enquadramento.ampliar) };
}

function mostrarEnquadramento(id) {
/*
  \ SERVE PARA: Trocar a aba da janela de exportação: mostra a imagem, a dica, o nome e o tamanho dos arquivos de baixar.
  \ Usa o personagem montado em exportar(), então precisa que a folha de montagem esteja atual.
*/
  enquadramentoAtual = id;
  const enquadramento = ENQUADRAMENTOS.find(e => e.id === id);
  const imagens = imagensDoEnquadramento(enquadramento);
  const grande = enquadramento.janela * enquadramento.ampliar;
  $('imgExportar').src = imagens.grande;
  $('textoDicaExportar').textContent = enquadramento.dica + ' Fundo transparente. Se o botão não baixar, clique com o botão direito na imagem e escolha “Salvar imagem”.';
  $('linkExportar8').href = imagens.grande;
  $('linkExportar8').download = enquadramento.arquivo + '-' + grande + '.png';
  $('linkExportar8').textContent = 'Baixar ' + grande + '×' + grande;
  $('linkExportar1').href = imagens.nativa;
  $('linkExportar1').download = enquadramento.arquivo + '-' + enquadramento.janela + '.png';
  $('linkExportar1').textContent = 'Baixar ' + enquadramento.janela + '×' + enquadramento.janela;
  $('abasExportar').querySelectorAll('button').forEach(aba => aba.setAttribute('aria-selected', aba.dataset.id === id ? 'true' : 'false'));
}

function exportar() {
/*
  \ SERVE PARA: Gerar o PNG do personagem (fundo transparente) no enquadramento escolhido: corpo, rosto 2x ou rosto 3x.
  \ ETAPAS:
  \   1. Monta só o personagem (sem marcas do editor).
  \   2. Mostra o enquadramento escolhido por último (mostrarEnquadramento faz as imagens).
  \   3. Redesenha o quadro e abre a janela, com o foco no botão Fechar (para o teclado).
*/
  montarPersonagem();
  mostrarEnquadramento(enquadramentoAtual);
  desenharTudo();
  $('modalExportar').hidden = false;
  $('btFecharModal').focus();
  tocarBip(5, 'triangle');
}

function fecharModal() {
/* \ SERVE PARA: Fechar a janela de exportação e devolver o foco ao botão 'Exportar PNG'. */
  $('modalExportar').hidden = true;
  $('btExportar').focus();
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
  \ Não age dentro do editor (ele tem os seus próprios atalhos) nem quando você está digitando num campo.
*/
  if (evento.key === 'Escape' && !$('modalExportar').hidden) { fecharModal(); return; }
  if (evento.key === 'Escape' && !$('tutorial').hidden) { fecharTutorial('visto'); return; }
  const alvo = evento.target;
  if (alvo.closest && alvo.closest('#editor-partes')) return;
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
  \   3. Liga a câmera: arrastar, rodinha, duplo clique, barra e botões de zoom.
  \   4. Liga os botões de fundo, o tema, o teclado e o redimensionar da janela.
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
  ENQUADRAMENTOS.forEach(enq => $('abasExportar').append(criarElemento('button', {
    type: 'button', className: 'aba', role: 'tab', textContent: enq.rotulo, onclick: () => { montarPersonagem(); mostrarEnquadramento(enq.id); desenharTudo(); }
  })));
  $('abasExportar').querySelectorAll('button').forEach((aba, i) => { aba.dataset.id = ENQUADRAMENTOS[i].id; });
  $('botaoDev').onclick = alternarDesenvolvedor;
  $('btTodas').onclick = alternarTodas;
  $('btFecharModal').onclick = fecharModal;
  $('modalExportar').onclick = evento => { if (evento.target.id === 'modalExportar') fecharModal(); };   // clicou fora da caixa

  canvasTela.addEventListener('pointerdown', comecarArraste);
  window.addEventListener('pointermove', moverArraste);
  window.addEventListener('pointerup', () => { arraste.ativo = false; });
  canvasTela.addEventListener('wheel', zoomPelaRodinha, { passive: false });   // passive: false deixa cancelar a rolagem da página
  canvasTela.addEventListener('dblclick', resetarCamera);
  $('barraZoom').oninput = () => definirZoom($('barraZoom').value);
  $('btZoomMenos').onclick = () => definirZoom(camera.zoom - 1);
  $('btZoomMais').onclick = () => definirZoom(camera.zoom + 1);
  $('btCentralizar').onclick = resetarCamera;

  document.querySelectorAll('.fundo-bt').forEach(botao => { botao.onclick = () => definirFundo(botao.dataset.fundo); });
  aplicarTema(temaInicial());
  document.addEventListener('keydown', atalhosDoTeclado);
  window.addEventListener('resize', posicionarBalao);   // a tela mudou de tamanho: o risquinho se ajusta
  window.addEventListener('resize', posicionarFoco);    // ...e a moldura do tutorial acompanha o alvo
  window.addEventListener('scroll', posicionarFoco, true);   // true = ouve também a rolagem dentro das colunas
}


// =============================================================================
// ETAPA 11: EDITOR DE PARTES (MODO DESENVOLVEDOR)
// =============================================================================
/*
  \ Um painel dentro da página (na caixa <div id="editor-partes">) para VER e EDITAR os pixels das partes.
  \ Cada pixel vira uma célula colorida da grade. Dá para:
  \   - PINTAR: escolha um dígito na paleta (0 a 7) e clique ou arraste sobre as células.
  \   - SELECIONAR: clique no número de uma COLUNA (em cima) ou de uma LINHA (à esquerda). Arraste pelos números para
  \     pegar várias; Shift+clique estende. Com a ferramenta 'Selecionar' dá para arrastar um retângulo. O canto (▦) pega tudo.
  \   - Com algo selecionado: Preencher, Apagar (vira 0), Excluir linhas/colunas, Copiar, Recortar, Colar, Inserir.
  \   - Largura e Altura mudam o tamanho da área (acrescentam ou cortam à direita e embaixo).
  \   - ÂNCORA: escolha o número (1 a 9) e clique numa célula. Nível sem âncora própria usa a do nível 0 (aparece tracejada).
  \   - ELÁSTICA: clique numa linha para pôr ou tirar da lista de linhas elásticas escolhida (a ordem dos cliques é a prioridade).
  \   - Teclas: 0 a 7 escolhem a cor (e preenchem a seleção), Delete apaga, Ctrl+Z desfaz, Ctrl+C/X/V copiam e colam.
  \     Botão direito numa célula pega a cor dela.
  \ x e y dizem onde o canto de cima à esquerda da matriz fica no plano 64x64.
  \ O campo 'Código' mostra o texto pronto do nível: é ele que vai para o script.
  \ Tudo que você edita vale na hora, mas só nesta aba: para ficar para sempre, o código precisa ir para PARTES.
*/

function posicaoX() { return Number(editor.campoX.value) || 0; }
function posicaoY() { return Number(editor.campoY.value) || 0; }
/* \ SERVE PARA: Ler os campos x e y do editor como números (campo vazio = 0). */

function categoriaDasFilhas(nome) {
/* \ SERVE PARA: A guia da primeira parte de um GRUPO que se encaixa (prende) na parte 'nome'. Serve para as partes soltas: a faixaOlhos é da guia Rosto. */
  const filha = Object.keys(PARTES).find(outra => PARTES[outra].prende && PARTES[outra].prende.em === nome && grupoDaParte(outra));
  const grupo = filha && grupoDaParte(filha);
  const categoria = grupo && CATEGORIAS.find(c => c.grupos && c.grupos.includes(grupo.id));
  return categoria ? categoria.id : null;
}

function entradasDoEditor() {
/*
  \ SERVE PARA: A lista de tudo o que o editor pode abrir: [{ id, rotulo, guia, etiquetas }].
  \   id       : a chave em PARTES (é o valor do seletor 'Parte').
  \   rotulo   : o nome amigável (o do cartão da interface; 'Braço esq.' quando o grupo tem dois lados).
  \   guia     : a guia da interface a que pertence (Corpo, Cabeça, Rosto, Roupas...), descoberta pelos GRUPOS.
  \              Parte fora de qualquer grupo (a faixaOlhos) fica na guia das partes que se encaixam nela por âncora; sem filhas (as mãos), em 'corpo'.
  \   etiquetas: palavras extras para a busca (opcional: 'etiquetas' dentro da parte). A busca olha o nome, o rótulo, a guia e elas.
  \ As PEÇAS dos itens entram também: rótulo 'Nome do item · Parte que veste' (ex.: 'Calça jeans do Edu · Quadril'),
  \ na guia do item (Roupas ou Acessórios) e com as etiquetas do item.
*/
  const entradaDoCorpo = nome => {
    const grupo = grupoDaParte(nome);
    const categoria = grupo && CATEGORIAS.find(c => c.grupos && c.grupos.includes(grupo.id));
    const lado = grupo && grupo.rotulosPartes ? grupo.rotulosPartes[grupo.partes.indexOf(nome)] : null;
    const categoriaDeFilha = !categoria && categoriaDasFilhas(nome);
    return {
      id: nome,
      rotulo: lado || (grupo ? grupo.rotulo : nome),
      guia: categoria ? categoria.id : (categoriaDeFilha || 'corpo'),
      etiquetas: PARTES[nome].etiquetas || []
    };
  };
  return Object.keys(PARTES).map(nome => {
    if (!ehPeca(nome)) return entradaDoCorpo(nome);
    const item = ITENS[PARTES[nome].item];
    return { id: nome, rotulo: item.nome + ' · ' + entradaDoCorpo(PARTES[nome].veste).rotulo, guia: item.guia, etiquetas: item.etiquetas || [] };
  });
}

function montarFiltroDoEditor() {
/*
  \ SERVE PARA: Fazer os botões de guia do editor, iguais aos do trilho da interface (mesmos nomes, na mesma ordem).
  \ Só entram as guias que têm algo no editor, mais 'Todas'. Cada botão mostra quantas entradas tem.
*/
  const entradas = entradasDoEditor();
  const guias = [{ id: 'todas', nome: 'Todas' }].concat(CATEGORIAS.filter(c => entradas.some(e => e.guia === c.id)));
  editor.faixaGuias.replaceChildren(...guias.map(guia => {
    const total = guia.id === 'todas' ? entradas.length : entradas.filter(e => e.guia === guia.id).length;
    return criarElemento('button', {
      type: 'button', className: 'aba', role: 'tab', textContent: guia.nome + ' ' + total,
      onclick: () => { editor.filtroGuia = guia.id; atualizarListaDoEditor(); }
    });
  }));
  editor.faixaGuias.querySelectorAll('button').forEach((b, i) => { b.dataset.guia = guias[i].id; });
  atualizarListaDoEditor();
}

function opcoesPorGuia(entradas) {
/*
  \ SERVE PARA: Transformar uma lista de entradas do editor (veja entradasDoEditor) em opções de um <select>,
  \ divididas por guia (Corpo, Cabeça, Rosto...), na mesma ordem do trilho.
  \ COMO FUNCIONA: cada guia que tem alguma entrada vira um <optgroup> (o navegador mostra como um título em negrito
  \ com as partes embaixo). Cada parte vira um <option> com o nome amigável e, entre parênteses, a chave em PARTES.
  \ É usada pelos DOIS seletores de parte do editor: 'Parte' (o que editar) e 'Prende em' (do bloco Criar).
  \ DEVOLVE: a lista de <optgroup>, pronta para replaceChildren.
*/
  const opcao = entrada => criarElemento('option', { value: entrada.id, textContent: entrada.rotulo + (entrada.rotulo === entrada.id ? '' : ' (' + entrada.id + ')') });
  return CATEGORIAS
    .filter(categoria => entradas.some(entrada => entrada.guia === categoria.id))
    .map(categoria => criarElemento('optgroup', { label: categoria.nome }, entradas.filter(entrada => entrada.guia === categoria.id).map(opcao)));
}

function atualizarListaDoEditor() {
/*
  \ SERVE PARA: Refazer o seletor 'Parte' com o que passa no filtro de guia e na busca, dividido por guia (um <optgroup> por guia).
  \ A busca ignora maiúsculas e acentos e exige que todas as palavras digitadas apareçam. Se a parte aberta continua na lista,
  \ ela continua aberta; se saiu, o editor abre a primeira da lista (se a lista ficou vazia, não muda nada).
*/
  const palavras = textoParaBusca(editor.campoBusca.value).split(/\s+/).filter(Boolean);
  const guiaPor = Object.fromEntries(CATEGORIAS.map(c => [c.id, c.nome]));
  const lista = entradasDoEditor().filter(e => {
    if (editor.filtroGuia !== 'todas' && e.guia !== editor.filtroGuia) return false;
    const texto = textoParaBusca([e.id, e.rotulo, guiaPor[e.guia]].concat(e.etiquetas).join(' '));
    return palavras.every(p => texto.includes(p));
  });
  const aberta = editor.seletorParte.value;
  editor.seletorParte.replaceChildren(...opcoesPorGuia(lista));   // dividida por guia (Corpo, Cabeça, Rosto...)
  editor.faixaGuias.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.guia === editor.filtroGuia ? 'true' : 'false'));
  editor.textoContagem.textContent = lista.length + (lista.length === 1 ? ' item' : ' itens');
  if (!lista.length) return;
  const manter = lista.some(e => e.id === aberta);
  editor.seletorParte.value = manter ? aberta : lista[0].id;
  if (!manter && editor.seletorNivel && editor.seletorNivel.options.length) { editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value)); carregarMatriz(); }
}

function criarEditor() {
/*
  \ SERVE PARA: Montar o painel do editor (começa escondido; o botão Desenvolvedor mostra).
  \ ETAPAS:
  \   1. Cria os campos (parte, nível, x, y, largura, altura), a paleta de dígitos e os botões de ferramenta (só ícones).
  \   2. Monta o painel em duas partes:
  \      - a parte FIXA (fica grudada no alto do editor ao rolar): guias, busca, parte, nível, a "mesa de desenho"
  \        (paleta em pé | grade | ferramentas em pé) e os avisos;
  \      - os BLOCOS que abrem e fecham, um por assunto: Criar item novo, Posição e tamanho, Cores A–D, Âncoras, Linhas elásticas,
  \        Seleção e ações, Código (função blocoDoEditor).
  \   3. Liga os eventos: trocar parte/nível, mudar x/y/tamanho, mouse na grade e teclado.
  \   4. Abre no nível em que o personagem já está.
*/
  const painel = $('editor-partes');
  if (!painel) return;
  editor.painel = painel;
  painel.hidden = true;
  painel.tabIndex = 0;   // deixa o painel receber as teclas (0 a 7, Delete, Ctrl+Z)

  Object.assign(editor, {
    matriz: [], selecao: null, digito: 1, letra: '', ferramenta: 'pintar', pilhaDesfazer: [], arrasteGrade: null,
    celulas: [], cabecalhosColunas: [], cabecalhosLinhas: [], areaCopiada: null, ancoras: {}, ancoraEscolhida: 1
  });
  /*
    \ matriz          : o desenho em edição (lista de linhas; cada linha é uma lista de pixels em texto: '0', '4' (pele) ou 'A4' (letra + tom)).
    \ selecao         : { linha1, coluna1, linha2, coluna2 } ou null.   digito: a cor escolhida na paleta.
    \ ferramenta      : 'pintar', 'selecionar', 'ancora' ou 'elastica'.
    \ digito e letra  : o pincel: o tom (0 a 7) e a letra da área de cor ('' = pele). O pixel pintado é letra + tom (ver pixelEscolhido).
    \ pilhaDesfazer   : fotos da matriz para o Ctrl+Z do editor.        arrasteGrade: o que o mouse está arrastando.
    \ celulas e cabecalhos: os quadradinhos da grade na tela.           areaCopiada: o que foi copiado (Ctrl+C).
    \ ancoras         : as âncoras do nível em edição.                  ancoraEscolhida: o número (1 a 9) da ferramenta Âncora.
  */

  // 1. campos
  const campoNumero = (valor, extras) => criarElemento('input', Object.assign({ type: 'number', value: valor, className: 'campo-curto' }, extras || {}));
  editor.seletorParte = criarElemento('select');
  editor.campoBusca = criarElemento('input', { type: 'search', placeholder: 'Buscar parte ou item…', className: 'editor-busca', ariaLabel: 'Buscar parte ou item' });
  editor.filtroGuia = 'todas';
  editor.faixaGuias = criarElemento('div', { className: 'abas editor-guias', role: 'tablist', ariaLabel: 'Filtrar por guia' });
  editor.textoContagem = criarElemento('span', { className: 'editor-contagem' });
  montarFiltroDoEditor();
  editor.seletorNivel = criarElemento('select');
  editor.campoX = campoNumero(0);
  editor.campoY = campoNumero(0);
  editor.campoLargura = campoNumero(1, { min: 1, max: 64 });
  editor.campoAltura = campoNumero(1, { min: 1, max: 64 });
  editor.caixaColarSemZero = criarElemento('input', { type: 'checkbox', checked: false });
  editor.destacar = true;     // pinta o retângulo azul da parte em edição no quadro (botão com o olho)
  editor.verAncoras = true;   // mostra as âncoras da parte em edição no quadro (botão com o alvo)

  editor.paleta = criarElemento('div', { className: 'editor-paleta' });
  editor.botoesPaleta = [];
  for (let digito = 0; digito <= 7; digito++) {
    const botao = criarElemento('button', { type: 'button', className: 'paleta-botao', textContent: String(digito), title: digito === 0 ? '0 = transparente' : PALETA[digito] });
    if (digito === 0) botao.classList.add('vazio');
    else { botao.style.backgroundColor = PALETA[digito]; botao.style.color = digito <= 3 ? '#ffffff' : '#000000'; }
    botao.onclick = () => { editor.digito = digito; marcarFerramentas(); };
    editor.paleta.append(botao);
    editor.botoesPaleta.push(botao);
  }
  editor.botoesLetra = ['', 'A', 'B', 'C', 'D'].map(letra => {
    const botaoLetra = criarElemento('button', { type: 'button', className: 'paleta-botao letra-botao', textContent: letra || 'pele',
      title: letra ? 'Letra ' + letra + ': o pixel usa a cor da área ' + letra + ' da parte (ex.: ' + letra + '4)' : 'Sem letra: o pixel usa a cor da pele (ex.: 4)' });
    botaoLetra.onclick = () => { editor.letra = letra; marcarFerramentas(); if (editor.selecao) preencherSelecao(pixelEscolhido()); };
    return botaoLetra;
  });
  editor.paleta.append(...editor.botoesLetra);

  editor.opacidades = {};     // e um campo de opacidade (%) para cada letra: o 'alfa' da área
  editor.coresDeOrigem = {};   // um seletor de cor para cada letra: a cor de ORIGEM (o 'padrao' no código) da área naquela parte
  editor.caixaCoresDeOrigem = criarElemento('div', { className: 'editor-origens' });   // o título fica no bloco 'Cores de origem A–D'
  LETRAS_DE_COR.forEach(letra => {
    const seletor = criarElemento('input', { type: 'color', className: 'cor-livre', value: '#808080' });
    seletor.oninput = () => editarCorDeOrigem(letra, seletor.value);
    const opacidade = criarElemento('input', { type: 'number', min: 0, max: 100, step: 5, value: 100, className: 'campo-curto', title: 'Opacidade da letra ' + letra + ' em % (100 = opaca, 0 = invisível)' });
    opacidade.oninput = () => editarCorDeOrigem(letra, editor.coresDeOrigem[letra].value, Math.max(0, Math.min(100, Number(opacidade.value) || 0)) / 100);
    editor.coresDeOrigem[letra] = seletor;
    editor.opacidades[letra] = opacidade;
    editor.caixaCoresDeOrigem.append(criarElemento('label', { className: 'origem-letra', title: 'Cor de origem e opacidade da letra ' + letra + ' nesta parte' }, [document.createTextNode(letra), seletor, opacidade, document.createTextNode('%')]));
  });

  const botao = (texto, acao, dica) => criarElemento('button', { type: 'button', textContent: texto, title: dica || '', onclick: acao });
  const botaoIcone = (icone, dica, acao) => {
    // Um botão só com ícone (coluna da direita da grade). O nome aparece ao passar o mouse (title) e é lido pelo leitor de tela (aria-label).
    const botaoNovo = criarElemento('button', { type: 'button', className: 'editor-icone', title: dica, innerHTML: iconeSvg(ICONES_BOTOES[icone]), onclick: acao });
    botaoNovo.setAttribute('aria-label', dica.replace(/[.:].*/, ''));
    return botaoNovo;
  };
  editor.botoesFerramenta = {
    pintar: botaoIcone('pincel', 'Pintar: clique ou arraste na grade. Atalhos: 0 a 7 escolhem o tom', () => escolherFerramenta('pintar')),
    selecionar: botaoIcone('selecao', 'Selecionar: arraste para marcar um retângulo (as ações ficam em "Seleção e ações")', () => escolherFerramenta('selecionar')),
    ancora: botaoIcone('ancora', 'Âncora: clique numa célula para pôr a âncora escolhida no bloco "Âncoras"', () => escolherFerramenta('ancora')),
    elastica: botaoIcone('elastica', 'Elástica: clique numa linha para marcar ou desmarcar (repete ou some ao mudar o comprimento)', () => escolherFerramenta('elastica'))
  };
  editor.botoesFonte = {
    // A chave "Original / Neutro": qual desenho o editor abre (partes.js ou partes-neutras.js). Veja escolherFonteDoEditor.
    original: botao('Original', () => escolherFonteDoEditor('original'), 'Os desenhos do partes.js (com a luz pintada)'),
    neutro: botao('Neutro', () => escolherFonteDoEditor('neutro'), 'O personagem neutro do partes-neutras.js (sem a luz pintada; base da luz em 360°)')
  };
  editor.botoesFonte.original.classList.add('ativo');
  editor.seletorEstilo = criarElemento('select', { title: 'Qual estilo da parte o editor abre (Natural = os desenhos de sempre). Só nas partes com tamanho e estilo.', onchange: escolherEstiloDoEditor });
  // as opções são montadas por atualizarSeletorEstilo, a cada parte aberta
  editor.botoesVisao = {
    destacar: botaoIcone('olho', 'Destacar no quadro: o retângulo azul mostra onde fica a parte em edição', () => alternarVisao('destacar')),
    verAncoras: botaoIcone('alvo', 'Ver âncoras no quadro: os pontos coloridos de encaixe da parte', () => alternarVisao('verAncoras'))
  };

  editor.seletorListaElastica = criarElemento('select', { title: 'Em qual lista a linha entra', onchange: marcarElasticas });
  [['linhas', 'linhas (esticar e encolher)'], ['mais', 'mais (só esticar)'], ['menos', 'menos (só encolher)']]
    .forEach(([valor, texto]) => editor.seletorListaElastica.append(criarElemento('option', { value: valor, textContent: texto })));

  editor.seletorAncora = criarElemento('select', { title: 'Número da âncora (1 a 9)' });
  for (let numero = 1; numero <= 9; numero++) editor.seletorAncora.append(criarElemento('option', { value: String(numero) }));
  editor.seletorAncora.onchange = () => { editor.ancoraEscolhida = Number(editor.seletorAncora.value); atualizarSeletorAncora(true); };
  editor.campoNomeAncora = criarElemento('input', { type: 'text', placeholder: 'nome (opcional)', className: 'campo-nome', maxLength: 20, oninput: nomearAncora });

  editor.grade = criarElemento('div', { className: 'editor-grade' });
  editor.textoAncora = criarElemento('div', { className: 'editor-status' });
  editor.textoSelecao = criarElemento('div', { className: 'editor-status' });
  editor.textoStatus = criarElemento('div', { className: 'editor-status' });
  editor.campoCodigo = criarElemento('textarea', { className: 'editor-codigo', readOnly: true, rows: 6, spellcheck: false });
  editor.campoCodigo.setAttribute('wrap', 'off');

  // O lugar para CRIAR um item novo (roupa ou acessório). Os campos ficam em editor.criar; o botão chama criarItemNovo.
  editor.criar = {
    nome: criarElemento('input', { type: 'text', placeholder: 'ex.: Calça jeans', className: 'editor-campo-largo', maxLength: 40 }),
    guia: criarElemento('select', {}, CATEGORIAS.filter(categoria => categoria.busca).map(categoria => criarElemento('option', { value: categoria.id, textContent: categoria.nome }))),
    etiquetas: criarElemento('input', { type: 'text', placeholder: 'separe por vírgula: jeans, casual', className: 'editor-campo-largo' }),
    veste: criarElemento('select', { multiple: true, size: 6, title: 'Ctrl+clique (ou Cmd+clique) para escolher mais de uma parte' }),
    cobre: criarElemento('input', { type: 'checkbox', checked: true }),
    tipo: criarElemento('select', {}),
    genero: criarElemento('select', {}, Object.keys(GENEROS_DE_ITEM).map(id => criarElemento('option', { value: id, textContent: GENEROS_DE_ITEM[id] }))),
    camada: criarElemento('select', {}, CAMADAS.map(camada => criarElemento('option', { value: camada.id, textContent: camada.nome + ' (' + camada.exemplo + ')', selected: camada.id === 'principal' }))),
    faixaDe: criarElemento('select', {}, [['', 'a parte toda'], ['cima', 'só as linhas de cima'], ['baixo', 'só as linhas de baixo']]
      .map(([valor, texto]) => criarElemento('option', { value: valor, textContent: texto }))),
    faixaLinhas: campoNumero(2, { min: 1, max: 64 }),
    largura: campoNumero(16, { min: 1, max: 64 }),
    altura: campoNumero(16, { min: 1, max: 64 }),
    botao: criarElemento('button', { type: 'button', className: 'editor-botao-criar', textContent: 'Criar item', onclick: criarItemNovo,
      title: 'Cria o item, veste no personagem e abre a primeira peça no editor' }),
    aviso: criarElemento('span', { className: 'editor-dica' })
  };
  atualizarListaVeste();
  editor.criar.guia.onchange = atualizarListaDeTipos;
  atualizarListaDeTipos();
  /* \ tipo     : o tipo de roupa (TIPOS_DE_ITEM, do itens.js) da guia escolhida; o item aparece no cartão desse tipo.
     \ guia     : só as guias de itens (as que têm 'busca' em CATEGORIAS: Roupas e Acessórios).
     \ veste    : as partes do CORPO que o item veste (uma peça para cada uma). Dá para escolher várias (a calça veste 3).
     \ camada   : de dentro para fora (CAMADAS). Decide quem tira quem e quem fica por cima na mesma parte.
     \ faixaDe e faixaLinhas: a peça cobre a parte toda, ou só as N linhas de cima ou de baixo (vale para todas as peças do item;
     \            no código dá para mudar peça por peça).
     \ cobre    : ligado = cada peça já nasce com a silhueta da parte na cor A (a skin); depois você desenha os detalhes.
     \            Desligado = a peça nasce vazia, com Largura x Altura, para desenhar um formato próprio (chapéu, saia...).
     \ aviso    : a resposta do botão (o que foi criado, ou o que falta preencher). */

  // 2. a montagem do painel: a parte FIXA (sempre à vista) e os BLOCOS que abrem e fecham
  const rotulo = (texto, campo) => criarElemento('label', { className: 'editor-rotulo' }, [document.createTextNode(texto + ' '), campo]);
  const linha = filhos => criarElemento('div', { className: 'editor-linha' }, filhos);
  const campoTamanho = (texto, campo) => criarElemento('label', { className: 'editor-campo' }, [criarElemento('span', { textContent: texto }), campo]);

  const parteFixa = criarElemento('div', { className: 'editor-fixo' }, [
    criarElemento('h3', { textContent: 'Editor de partes' }),
    editor.faixaGuias,
    linha([editor.campoBusca, editor.textoContagem]),
    criarElemento('div', { className: 'editor-linha editor-linha-parte' }, [rotulo('Parte', editor.seletorParte), editor.seletorNivel,
      criarElemento('div', { className: 'editor-fonte', role: 'group', ariaLabel: 'Desenho original ou neutro' }, [editor.botoesFonte.original, editor.botoesFonte.neutro]),
      editor.seletorEstilo,
      botao('+ Novo', () => abrirBlocoDoEditor('criar'), 'Criar uma roupa ou um acessório novo')]),
    // A "mesa de desenho": a paleta em pé à esquerda, a grade no meio e as ferramentas (só ícones) à direita.
    criarElemento('div', { className: 'editor-mesa' }, [
      editor.paleta,
      criarElemento('div', { className: 'editor-caixa' }, [editor.grade]),
      criarElemento('div', { className: 'editor-ferramentas', role: 'toolbar', ariaLabel: 'Ferramentas do editor' }, [
        editor.botoesFerramenta.pintar, editor.botoesFerramenta.selecionar, editor.botoesFerramenta.ancora, editor.botoesFerramenta.elastica,
        criarElemento('hr'),
        botaoIcone('desfazer', 'Desfazer: volta a última mudança no desenho. Atalho: Ctrl+Z', desfazerEditor),
        criarElemento('hr'),
        editor.botoesVisao.destacar, editor.botoesVisao.verAncoras
      ])
    ]),
    editor.textoSelecao,
    editor.textoStatus
  ]);

  const blocos = criarElemento('div', { className: 'editor-blocos' }, [
    blocoDoEditor('criar', 'Criar item novo', [
      criarElemento('div', { className: 'editor-formulario' }, [
        campoTamanho('Nome', editor.criar.nome), campoTamanho('Guia', editor.criar.guia), campoTamanho('Tipo', editor.criar.tipo),
        campoTamanho('Etiquetas (para a busca)', editor.criar.etiquetas), campoTamanho('Veste (Ctrl+clique: várias)', editor.criar.veste),
        campoTamanho('Largura (sem cobrir)', editor.criar.largura), campoTamanho('Altura (sem cobrir)', editor.criar.altura)
      ]),
      criarElemento('div', { className: 'editor-formulario' }, [
        campoTamanho('Camada', editor.criar.camada), campoTamanho('Gênero da roupa', editor.criar.genero),
        criarElemento('div', { className: 'editor-campo' }, [criarElemento('span', { textContent: 'Cobrir' }),
          criarElemento('div', { className: 'editor-linha' }, [editor.criar.faixaDe, editor.criar.faixaLinhas, criarElemento('span', { className: 'editor-dica', textContent: 'linhas' })])])
      ]),
      linha([rotulo('Cobrir a parte com a cor A (skin)', editor.criar.cobre)]),
      linha([editor.criar.botao, editor.criar.aviso])
    ]),
    blocoDoEditor('posicao', 'Posição e tamanho', [
      criarElemento('div', { className: 'editor-campos' }, [
        campoTamanho('x', editor.campoX), campoTamanho('y', editor.campoY),
        campoTamanho('Largura', editor.campoLargura), campoTamanho('Altura', editor.campoAltura)
      ]),
      linha([botao('Cortar vazio', cortarVazio, 'Tira as linhas e colunas vazias (0) das bordas')])
    ]),
    blocoDoEditor('cores', 'Cores de origem A–D', [
      criarElemento('p', { className: 'editor-dica', textContent: 'A cor e a opacidade (%) que cada letra tem nesta parte, quando o usuário ainda não escolheu outra.' }),
      editor.caixaCoresDeOrigem
    ]),
    blocoDoEditor('ancoras', 'Âncoras', [
      linha([rotulo('Âncora', editor.seletorAncora), editor.campoNomeAncora]),
      linha([botao('Remover âncora', removerAncora, 'Tira a âncora escolhida deste nível (o nível passa a usar a do nível 0)')]),
      editor.textoAncora
    ]),
    blocoDoEditor('elasticas', 'Linhas elásticas', [
      linha([rotulo('Lista', editor.seletorListaElastica), botao('Limpar lista', limparElasticas, 'Tira todas as linhas elásticas da lista escolhida')])
    ]),
    blocoDoEditor('acoes', 'Seleção e ações', [
      linha([
        botao('Preencher', () => preencherSelecao(pixelEscolhido()), 'Pinta a seleção com o pixel escolhido (letra + tom)'),
        botao('Apagar', () => preencherSelecao('0'), 'Põe 0 (transparente) na seleção. Atalho: Delete'),
        botao('Excluir linhas', excluirLinhas, 'Remove da matriz as linhas selecionadas'),
        botao('Excluir colunas', excluirColunas, 'Remove da matriz as colunas selecionadas')
      ]),
      linha([
        botao('Copiar seleção', () => copiarSelecao(false), 'Copia as células selecionadas. Atalho: Ctrl+C'),
        botao('Recortar', () => copiarSelecao(true), 'Copia e apaga (vira 0). Atalho: Ctrl+X'),
        botao('Colar', colarSelecao, 'Cola no canto de cima da seleção (ou em 0,0). Atalho: Ctrl+V'),
        rotulo('Colar sem os 0', editor.caixaColarSemZero)
      ]),
      linha([
        botao('+ Linha acima', () => inserir('linha', true)), botao('+ Linha abaixo', () => inserir('linha', false)),
        botao('+ Coluna à esq.', () => inserir('coluna', true)), botao('+ Coluna à dir.', () => inserir('coluna', false))
      ]),
      linha([botao('Restaurar este nível', restaurarNivel, 'Volta este nível ao desenho que está no script (descarta o que foi pintado aqui)')])
    ]),
    blocoDoEditor('codigo', 'Código', [
      linha([botao('Copiar código', copiarCodigo), criarElemento('span', { className: 'editor-dica', textContent: 'É isto que vai para o script.' })]),
      editor.campoCodigo
    ])
  ]);
  painel.append(parteFixa, blocos);

  // 3. eventos
  editor.seletorParte.onchange = carregarMatriz;
  editor.campoBusca.oninput = atualizarListaDoEditor;
  editor.seletorNivel.onchange = carregarMatriz;
  editor.campoX.oninput = () => { renderizarGrade(); aplicarMatriz(true); };
  editor.campoY.oninput = () => { renderizarGrade(); aplicarMatriz(true); };
  editor.campoLargura.onchange = redimensionar;
  editor.campoAltura.onchange = redimensionar;

  editor.grade.addEventListener('mousedown', aoApertarNaGrade);
  editor.grade.addEventListener('mouseover', aoPassarNaGrade);
  editor.grade.addEventListener('contextmenu', evento => {   // botão direito: pega a cor da célula
    const celula = evento.target.closest('[data-tipo="celula"]');
    if (celula) { evento.preventDefault(); const pixel = editor.matriz[+celula.dataset.linha][+celula.dataset.coluna]; editor.digito = Number(pixel.slice(-1)); editor.letra = pixel.length > 1 ? pixel[0] : ''; marcarFerramentas(); }
  });
  document.addEventListener('mouseup', () => { editor.arrasteGrade = null; });
  painel.addEventListener('keydown', atalhosDoEditor);

  // 4. começa no nível atual da parte
  NIVEIS.forEach(nivel => editor.seletorNivel.append(criarElemento('option', { value: String(nivel) })));
  editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value));
  carregarMatriz();
}

const BLOCO_DA_FERRAMENTA = { ancora: 'ancoras', elastica: 'elasticas' };
/* \ SERVE PARA: As ferramentas que precisam de um bloco aberto: a Âncora usa o número escolhido no bloco 'Âncoras';
   \ a Elástica usa a lista escolhida no bloco 'Linhas elásticas'. Ao escolher a ferramenta, o bloco abre sozinho. */

function blocosAbertosSalvos() {
/* \ SERVE PARA: Quais blocos do editor estavam abertos da última vez (memória do navegador). Sem memória: nenhum. */
  try { return JSON.parse(localStorage.getItem('dw-editor-blocos')) || []; } catch (erro) { return []; }
}

function blocoDoEditor(id, titulo, conteudo) {
/*
  \ SERVE PARA: Um bloco do editor que abre e fecha (Parte e posição, Âncoras, Código...).
  \ COMO FUNCIONA: usa a etiqueta <details> do próprio HTML: o <summary> é o título clicável e o resto aparece
  \ só quando o bloco está aberto. O navegador cuida do abre e fecha; o script só lembra qual bloco ficou
  \ aberto (localStorage), para o editor abrir do mesmo jeito na próxima vez.
  \ ETAPAS:
  \   1. Cria o <details> com o título e o conteúdo; abre se estava aberto da última vez.
  \   2. Ao ABRIR um bloco, fecha os outros (um aberto por vez: o espaço dos blocos é pequeno) e guarda qual ficou aberto.
  \ DEVOLVE: o <details> (o id fica em data-bloco, para a função abrirBlocoDoEditor achar).
*/
  const bloco = criarElemento('details', { className: 'editor-bloco', open: blocosAbertosSalvos()[0] === id },
    [criarElemento('summary', { textContent: titulo })].concat(conteudo));
  bloco.dataset.bloco = id;
  bloco.addEventListener('toggle', () => {
    if (bloco.open) document.querySelectorAll('.editor-bloco[open]').forEach(outro => { if (outro !== bloco) outro.open = false; });
    const abertos = [...document.querySelectorAll('.editor-bloco[open]')].map(b => b.dataset.bloco);
    try { localStorage.setItem('dw-editor-blocos', JSON.stringify(abertos)); } catch (erro) { /* sem memória: tudo bem */ }
  });
  return bloco;
}

function abrirBlocoDoEditor(id) {
/* \ SERVE PARA: Abrir um bloco do editor pelo id e rolar o editor até ele (usado quando uma ferramenta precisa do bloco). */
  const bloco = document.querySelector('.editor-bloco[data-bloco="' + id + '"]');
  if (!bloco) return;
  bloco.open = true;
  bloco.scrollIntoView({ block: 'start', behavior: 'smooth' });   // rola só a área dos blocos (é ela que tem rolagem)
}

function atalhosDoEditor(evento) {
/* \ SERVE PARA: As teclas do editor (só quando o foco está no painel e não num campo de texto). */
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(evento.target.tagName)) return;
  const ctrl = evento.ctrlKey || evento.metaKey, tecla = evento.key.toLowerCase();
  if (ctrl && tecla === 'z') { evento.preventDefault(); desfazerEditor(); }
  else if (ctrl && tecla === 'c') { evento.preventDefault(); copiarSelecao(false); }
  else if (ctrl && tecla === 'x') { evento.preventDefault(); copiarSelecao(true); }
  else if (ctrl && tecla === 'v') { evento.preventDefault(); colarSelecao(); }
  else if (/^[0-7]$/.test(evento.key) && !ctrl) { editor.digito = Number(evento.key); marcarFerramentas(); if (editor.selecao) preencherSelecao(pixelEscolhido()); }
  else if (evento.key === 'Delete' || evento.key === 'Backspace') { evento.preventDefault(); preencherSelecao('0'); }
}

function escolherFerramenta(nome) {
/* \ SERVE PARA: Trocar a ferramenta do editor ('pintar', 'selecionar', 'ancora' ou 'elastica'). Se ela usa um bloco (veja BLOCO_DA_FERRAMENTA), o bloco abre. */
  editor.ferramenta = nome;
  marcarFerramentas();
  if (BLOCO_DA_FERRAMENTA[nome]) abrirBlocoDoEditor(BLOCO_DA_FERRAMENTA[nome]);
}

function marcarFerramentas() {
/* \ SERVE PARA: Acender o dígito escolhido na paleta, o botão da ferramenta ativa e os botões de "ver" que estão ligados. */
  editor.botoesPaleta.forEach((botao, digito) => botao.classList.toggle('ativo', digito === editor.digito));
  editor.botoesLetra.forEach((botao, i) => botao.classList.toggle('ativo', ['', 'A', 'B', 'C', 'D'][i] === editor.letra));
  pintarPaletaDoEditor();
  Object.keys(editor.botoesFerramenta).forEach(nome => {
    editor.botoesFerramenta[nome].classList.toggle('ativo', nome === editor.ferramenta);
    editor.botoesFerramenta[nome].setAttribute('aria-pressed', nome === editor.ferramenta ? 'true' : 'false');
  });
  Object.keys(editor.botoesVisao).forEach(nome => {
    editor.botoesVisao[nome].classList.toggle('ativo', editor[nome]);
    editor.botoesVisao[nome].setAttribute('aria-pressed', editor[nome] ? 'true' : 'false');
  });
}

function alternarVisao(nome) {
/*
  \ SERVE PARA: Os dois botões de "ver" da coluna de ferramentas: 'destacar' (retângulo azul da parte no quadro)
  \ e 'verAncoras' (os pontos de encaixe no quadro). Cada clique liga ou desliga, acende o botão e redesenha.
*/
  editor[nome] = !editor[nome];
  marcarFerramentas();
  aplicarMatriz(false);
}


// ---------- A grade ----------

const LETRAS_DE_COR = ['A', 'B', 'C', 'D'];
/* \ SERVE PARA: As letras de área de cor que o editor oferece. Para ter mais, acrescente aqui e um botão na paleta aparece. */

function atualizarCoresDeOrigem() {
/* \ SERVE PARA: Mostrar nos seletores de origem a cor de cada letra da parte aberta (cinza e apagado = a parte ainda não tem aquela letra). */
  const parte = PARTES[editor.seletorParte.value];
  LETRAS_DE_COR.forEach(letra => {
    const area = parte.cores && parte.cores[letra];
    editor.coresDeOrigem[letra].value = area ? area.padrao : '#808080';
    editor.opacidades[letra].value = area && area.alfa !== undefined ? Math.round(area.alfa * 100) : 100;
    editor.coresDeOrigem[letra].parentElement.classList.toggle('sem-area', !area);
  });
}

function editarCorDeOrigem(letra, hex, alfa) {
/*
  \ SERVE PARA: (Desenvolvedor) Mudar a cor de ORIGEM (e a opacidade, 'alfa') de uma letra na parte aberta: o 'padrao' que fica no código e para o qual o botão 'Padrão' volta.
  \ Letra que a parte ainda não tinha vira uma área nova ('Cor B', com essa cor como única amostra); depois você ajusta o rótulo e as opções no código.
  \ A escolha que o usuário já tinha feito para essa letra é apagada, senão a mudança não apareceria. O código novo aparece no campo de código.
*/
  const nome = editor.seletorParte.value, parte = PARTES[nome];
  const nova = !(parte.cores && parte.cores[letra]);
  parte.cores = parte.cores || {};
  if (nova) parte.cores[letra] = { rotulo: 'Cor ' + letra, padrao: hex, opcoes: [hex] };
  else parte.cores[letra].padrao = hex;
  if (alfa !== undefined) { if (alfa >= 1) delete parte.cores[letra].alfa; else parte.cores[letra].alfa = alfa; }   // 100% = opaca = sem o campo
  esquecerCor(donoDaCor(nome), letra);
  if (alfa !== undefined && opacidadesEscolhidas[donoDaCor(nome)]) delete opacidadesEscolhidas[donoDaCor(nome)][letra];   // senão a opacidade nova não apareceria
  editor.coresDeOrigem[letra].parentElement.classList.remove('sem-area');
  marcarFerramentas();
  renderizarGrade();
  aplicarMatriz(false);
  if (nova) renderizarPainel(); else { atualizarTela(); }
  desenharTudo();
}

function pixelEscolhido() {
/* \ SERVE PARA: O pixel que o pincel pinta: letra + tom ('A4'), só o tom ('4') ou '0' (apagar; o 0 nunca leva letra). */
  return editor.digito === 0 ? '0' : editor.letra + editor.digito;
}

function pintarPaletaDoEditor() {
/* \ SERVE PARA: Mostrar nos botões de tom as cores da letra escolhida (a pele, sem letra; a cor da área, com letra) para a parte aberta. */
  if (!editor.botoesPaleta || !editor.seletorParte.value) return;
  const paleta = paletaDaParte(editor.seletorParte.value, editor.letra);
  editor.botoesPaleta.forEach((botao, digito) => { if (digito > 0) { botao.style.backgroundColor = paleta[digito]; botao.title = (editor.letra || '') + digito + ' = ' + paleta[digito]; } });
}

function pintarCelula(celula, pixel) {
/*
  \ SERVE PARA: Dar a uma célula da grade a cor e o texto do pixel ('4' ou 'A4'; texto claro em cores escuras e vice-versa).
  \ Numa peça com 'cobre', a célula vazia (0) mostra, escurecida, a SILHUETA que vai por baixo (veja pixelDaSilhueta):
  \ assim dá para desenhar os detalhes vendo onde a roupa está. O 0 continua sendo 0 (a silhueta não entra no código).
*/
  const digito = Number(pixel.slice(-1));
  const silhueta = digito === 0 ? pixelDaSilhueta(Number(celula.dataset.linha), Number(celula.dataset.coluna)) : null;
  celula.textContent = pixel;
  celula.classList.toggle('vazio', digito === 0 && !silhueta);
  celula.classList.toggle('silhueta', !!silhueta);
  celula.style.backgroundColor = silhueta ? corDoPixel(editor.seletorParte.value, silhueta) : digito === 0 ? '' : corDoPixel(editor.seletorParte.value, pixel);
  celula.style.color = digito === 0 ? '#777777' : (digito <= 3 ? '#ffffff' : '#000000');
}

function pixelDaSilhueta(linha, coluna) {
/*
  \ SERVE PARA: O pixel da silhueta que fica por baixo de uma célula da grade, quando a peça aberta tem 'cobre'. Ex.: 'A4'.
  \ COMO FUNCIONA: acha o desenho da parte do corpo (no nível do editor) e lê o pixel que cai no mesmo ponto do plano 64x64.
  \ DEVOLVE: o pixel com a letra da área, ou null (a parte não é uma peça com 'cobre', ou ali o corpo está vazio).
*/
  const parte = PARTES[editor.seletorParte.value];
  if (!parte || !parte.cobre) return null;
  const corpo = figurinhaDoNivel(PARTES[parte.veste], Number(editor.seletorNivel.value));
  if (!linhasCobertas(editor.seletorParte.value).includes(posicaoY() + linha - corpo.y)) return null;   // fora da faixa coberta
  const linhaDoCorpo = corpo.linhas[posicaoY() + linha - corpo.y];
  const pixel = linhaDoCorpo !== undefined ? celulasDaLinha(linhaDoCorpo)[posicaoX() + coluna - corpo.x] : undefined;
  return (pixel && pixel !== '0') ? parte.cobre + pixel.slice(-1) : null;
}

function renderizarGrade() {
/*
  \ SERVE PARA: Desenhar a grade inteira a partir da matriz (use quando o tamanho ou a posição mudam).
  \ ETAPAS:
  \   1. Escolhe o tamanho da célula (cabe em ~380px, entre 14 e 26px) e monta as colunas da grade CSS.
  \   2. Cria o canto (▦), os números das colunas (x) e, para cada linha, o número dela (y) e as células.
  \      Cada pedaço guarda em data-tipo o que é ('tudo', 'coluna', 'linha', 'celula') e a sua posição.
  \   3. Atualiza os campos de tamanho e marca âncoras, linhas elásticas e seleção.
*/
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  const x0 = posicaoX(), y0 = posicaoY();
  const tamanho = Math.max(14, Math.min(26, Math.floor(380 / largura)));
  editor.grade.style.setProperty('--cel', tamanho + 'px');
  editor.grade.style.gridTemplateColumns = '30px repeat(' + largura + ', var(--cel))';
  editor.grade.textContent = '';
  editor.celulas = []; editor.cabecalhosColunas = []; editor.cabecalhosLinhas = [];

  const pedaco = (classe, texto, titulo, dados) => {
    const div = criarElemento('div', { className: classe, textContent: texto, title: titulo || '' });
    Object.assign(div.dataset, dados);
    editor.grade.append(div);
    return div;
  };
  pedaco('g-cab g-canto', '▦', 'Selecionar tudo', { tipo: 'tudo' });
  for (let coluna = 0; coluna < largura; coluna++) {
    editor.cabecalhosColunas.push(pedaco('g-cab g-col', String(x0 + coluna), 'Coluna x = ' + (x0 + coluna), { tipo: 'coluna', coluna: coluna }));
  }
  for (let linha = 0; linha < altura; linha++) {
    editor.cabecalhosLinhas.push(pedaco('g-cab g-lin', String(y0 + linha), 'Linha y = ' + (y0 + linha), { tipo: 'linha', linha: linha }));
    const celulasDaLinha = [];
    for (let coluna = 0; coluna < largura; coluna++) {
      const celula = pedaco('g-cel', '', '', { tipo: 'celula', linha: linha, coluna: coluna });
      pintarCelula(celula, editor.matriz[linha][coluna]);
      celulasDaLinha.push(celula);
    }
    editor.celulas.push(celulasDaLinha);
  }
  editor.campoLargura.value = largura;
  editor.campoAltura.value = altura;
  marcarAncoras();
  marcarElasticas();
  marcarSelecao();
}

function limitesDaSelecao() {
/* \ SERVE PARA: A seleção com os cantos em ordem (linha1 <= linha2, coluna1 <= coluna2), ou null se não há seleção. */
  const s = editor.selecao;
  if (!s) return null;
  return { linha1: Math.min(s.linha1, s.linha2), linha2: Math.max(s.linha1, s.linha2), coluna1: Math.min(s.coluna1, s.coluna2), coluna2: Math.max(s.coluna1, s.coluna2) };
}

function marcarSelecao() {
/* \ SERVE PARA: Pintar de amarelo as células e os números dentro da seleção e escrever o resumo dela. */
  const s = limitesDaSelecao();
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  for (let linha = 0; linha < altura; linha++) {
    const linhaDentro = !!s && linha >= s.linha1 && linha <= s.linha2;
    editor.cabecalhosLinhas[linha].classList.toggle('sel', linhaDentro && s.coluna1 === 0 && s.coluna2 === largura - 1);
    for (let coluna = 0; coluna < largura; coluna++) editor.celulas[linha][coluna].classList.toggle('sel', linhaDentro && coluna >= s.coluna1 && coluna <= s.coluna2);
  }
  for (let coluna = 0; coluna < largura; coluna++) {
    editor.cabecalhosColunas[coluna].classList.toggle('sel', !!s && coluna >= s.coluna1 && coluna <= s.coluna2 && s.linha1 === 0 && s.linha2 === altura - 1);
  }
  const x0 = posicaoX(), y0 = posicaoY();
  editor.textoSelecao.textContent = s
    ? 'Seleção: x ' + (x0 + s.coluna1) + ' a ' + (x0 + s.coluna2) + ', y ' + (y0 + s.linha1) + ' a ' + (y0 + s.linha2)
      + ' (' + (s.coluna2 - s.coluna1 + 1) + ' col. x ' + (s.linha2 - s.linha1 + 1) + ' lin.)'
    : 'Sem seleção. Clique no número de uma coluna ou linha para selecionar.';
}

function aoApertarNaGrade(evento) {
/*
  \ SERVE PARA: O clique do mouse na grade. O que acontece depende do que foi clicado e da ferramenta:
  \   célula ou linha + Elástica : marca/desmarca a linha.     célula + Âncora   : põe a âncora ali.
  \   célula + Pintar            : pinta e começa a pintar arrastando.
  \   célula + Selecionar        : começa um retângulo.        número de coluna/linha: seleciona a coluna/linha (Shift estende).
  \   canto (▦)                  : seleciona tudo.
*/
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  evento.preventDefault();
  editor.painel.focus();
  const altura = editor.matriz.length, largura = editor.matriz[0].length, tipo = alvo.dataset.tipo;
  const linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);

  if ((tipo === 'celula' || tipo === 'linha') && editor.ferramenta === 'elastica') {
    alternarElastica(linha);
  } else if (tipo === 'celula' && editor.ferramenta === 'ancora') {
    definirAncora(linha, coluna);
  } else if (tipo === 'celula' && editor.ferramenta === 'pintar') {
    salvarDesfazerEditor();
    editor.selecao = null; marcarSelecao();
    editor.arrasteGrade = 'pintar';
    pintarEm(linha, coluna);
  } else if (tipo === 'celula') {
    editor.arrasteGrade = 'celula';
    editor.selecao = { linha1: linha, coluna1: coluna, linha2: linha, coluna2: coluna };
    marcarSelecao();
  } else if (tipo === 'coluna') {
    editor.arrasteGrade = 'coluna';
    if (evento.shiftKey && editor.selecao) editor.selecao.coluna2 = coluna;
    else editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: coluna, coluna2: coluna };
    marcarSelecao();
  } else if (tipo === 'linha') {
    editor.arrasteGrade = 'linha';
    if (evento.shiftKey && editor.selecao) editor.selecao.linha2 = linha;
    else editor.selecao = { linha1: linha, linha2: linha, coluna1: 0, coluna2: largura - 1 };
    marcarSelecao();
  } else if (tipo === 'tudo') {
    editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: 0, coluna2: largura - 1 };
    marcarSelecao();
  }
}

function aoPassarNaGrade(evento) {
/* \ SERVE PARA: O mouse passando com o botão apertado: continua pintando ou estende a seleção. */
  if (!editor.arrasteGrade) return;
  const alvo = evento.target.closest('[data-tipo]');
  if (!alvo) return;
  const tipo = alvo.dataset.tipo, linha = Number(alvo.dataset.linha), coluna = Number(alvo.dataset.coluna);
  if (editor.arrasteGrade === 'pintar' && tipo === 'celula') pintarEm(linha, coluna);
  else if (editor.arrasteGrade === 'celula' && tipo === 'celula') { editor.selecao.linha2 = linha; editor.selecao.coluna2 = coluna; marcarSelecao(); }
  else if (editor.arrasteGrade === 'coluna' && tipo === 'coluna') { editor.selecao.coluna2 = coluna; marcarSelecao(); }
  else if (editor.arrasteGrade === 'linha' && tipo === 'linha') { editor.selecao.linha2 = linha; marcarSelecao(); }
}

function pintarEm(linha, coluna) {
/* \ SERVE PARA: Pintar um pixel com o dígito escolhido e atualizar só a célula (mais rápido que refazer a grade). */
  const pixel = pixelEscolhido();
  if (editor.matriz[linha][coluna] === pixel) return;
  editor.matriz[linha][coluna] = pixel;
  pintarCelula(editor.celulas[linha][coluna], pixel);
  aplicarMatriz(true);
}


// ---------- Linhas elásticas ----------

function alternarElastica(linha) {
/*
  \ SERVE PARA: Ferramenta 'Elástica': põe ou tira a linha clicada da lista escolhida (linhas, mais ou menos).
  \ COMO FUNCIONA: o número guardado é o y do plano (y da matriz + linha). Lista vazia é apagada; 'elasticas' vazio também.
*/
  if (avisarPecaSemElastica()) return;
  const parte = PARTES[editor.seletorParte.value], lista = editor.seletorListaElastica.value;
  const y = posicaoY() + linha;
  if (!parte.elasticas) parte.elasticas = {};
  const linhas = parte.elasticas[lista] || (parte.elasticas[lista] = []);
  if (linhas.includes(y)) parte.elasticas[lista] = linhas.filter(outra => outra !== y);
  else linhas.push(y);
  if (!parte.elasticas[lista].length) delete parte.elasticas[lista];
  if (!Object.keys(parte.elasticas).length) delete parte.elasticas;
  marcarElasticas();
  aplicarMatriz(false);
}

function limparElasticas() {
/* \ SERVE PARA: Esvaziar a lista de linhas elásticas escolhida da parte em edição. */
  if (avisarPecaSemElastica()) return;
  const parte = PARTES[editor.seletorParte.value];
  if (parte.elasticas) {
    delete parte.elasticas[editor.seletorListaElastica.value];
    if (!Object.keys(parte.elasticas).length) delete parte.elasticas;
  }
  marcarElasticas();
  aplicarMatriz(false);
}

function avisarPecaSemElastica() {
/*
  \ SERVE PARA: Impedir que uma peça de item ganhe linhas elásticas próprias: ela estica com as da parte que veste.
  \ DEVOLVE: true (e escreve o aviso) se a parte aberta é uma peça; false se é uma parte do corpo.
*/
  const nome = editor.seletorParte.value;
  if (!ehPeca(nome)) return false;
  editor.textoStatus.textContent = 'Peças não têm linhas elásticas próprias: esticam com as da parte que vestem ("' + PARTES[nome].veste + '"). Mude lá.';
  return true;
}

function marcarElasticas() {
/*
  \ SERVE PARA: Pintar de azul o número das linhas elásticas da lista escolhida, com a posição delas na lista (↕1,2...).
  \ Numa peça de item mostra as da parte que ela veste (são essas que esticam a peça).
*/
  const parte = PARTES[parteGuia(editor.seletorParte.value)];
  const lista = (parte.elasticas && parte.elasticas[editor.seletorListaElastica.value]) || [];
  const y0 = posicaoY();
  editor.cabecalhosLinhas.forEach((cabecalho, linha) => {
    const posicoes = [];
    lista.forEach((y, i) => { if (y === y0 + linha) posicoes.push(i + 1); });
    cabecalho.classList.toggle('elastica', posicoes.length > 0);
    cabecalho.textContent = String(y0 + linha) + (posicoes.length ? '↕' + posicoes.join(',') : '');
  });
}


// ---------- Âncoras ----------

function ancoraHerdada(numero) {
/* \ SERVE PARA: A âncora do nível 0 da parte em edição (a que os outros níveis usam quando não têm a sua), ou null. */
  const desenho0 = figurinhaDoNivel(PARTES[editor.seletorParte.value], 0);
  return (desenho0.ancoras && desenho0.ancoras[numero]) || null;
}

function marcarAncoras() {
/* \ SERVE PARA: Mostrar as âncoras na grade: número colorido na célula; contorno tracejado = herdada do nível 0. */
  const x0 = posicaoX(), y0 = posicaoY();
  const nivelZero = Number(editor.seletorNivel.value) === 0;
  editor.celulas.forEach(linha => linha.forEach(celula => {
    celula.removeAttribute('data-a');
    celula.classList.remove('ancora', 'herdada');
    celula.style.removeProperty('--ac');
  }));
  for (let numero = 1; numero <= 9; numero++) {
    let ancora = editor.ancoras[numero], herdada = false;
    if (!ancora && !nivelZero) { ancora = ancoraHerdada(numero); herdada = true; }
    if (!ancora) continue;
    const linha = ancora[1] - y0, coluna = ancora[0] - x0;
    if (linha < 0 || coluna < 0 || linha >= editor.matriz.length || coluna >= editor.matriz[0].length) continue;   // fora da grade
    const celula = editor.celulas[linha][coluna];
    celula.dataset.a = (celula.dataset.a ? celula.dataset.a + ',' : '') + numero;
    celula.classList.add(herdada ? 'herdada' : 'ancora');
    celula.style.setProperty('--ac', CORES_ANCORA[numero - 1]);
  }
}

function atualizarSeletorAncora(atualizarNome) {
/* \ SERVE PARA: Escrever no seletor o estado de cada âncora (própria ✓, herdada, vazia), o nome e a linha de informação. */
  const nomes = PARTES[editor.seletorParte.value].pontos || {};
  const nivelZero = Number(editor.seletorNivel.value) === 0;
  for (let numero = 1; numero <= 9; numero++) {
    const opcao = editor.seletorAncora.options[numero - 1];
    const propria = !!editor.ancoras[numero], herdada = !propria && !nivelZero && !!ancoraHerdada(numero);
    opcao.textContent = numero + (nomes[numero] ? ' · ' + nomes[numero] : '') + (propria ? ' ✓' : herdada ? ' (herdada)' : ' (vazia)');
    opcao.style.backgroundColor = CORES_ANCORA[numero - 1];
    opcao.style.color = '#000000';
  }
  const numero = editor.ancoraEscolhida;
  editor.seletorAncora.value = String(numero);
  if (atualizarNome) editor.campoNomeAncora.value = nomes[numero] || '';
  const ancora = editor.ancoras[numero] || (!nivelZero ? ancoraHerdada(numero) : null);
  editor.textoAncora.textContent = ancora
    ? 'Âncora ' + numero + (nomes[numero] ? ' "' + nomes[numero] + '"' : '') + ' em x ' + ancora[0] + ', y ' + ancora[1] + (editor.ancoras[numero] ? ' (deste nível).' : ' (herdada do nível 0).')
    : 'Âncora ' + numero + ' ainda não existe: escolha a ferramenta Âncora e clique numa célula.';
}

function definirAncora(linha, coluna) {
/* \ SERVE PARA: Pôr a âncora escolhida na célula clicada, neste nível (guardada em coordenadas do plano). */
  salvarDesfazerEditor();
  editor.ancoras[editor.ancoraEscolhida] = [posicaoX() + coluna, posicaoY() + linha];
  marcarAncoras();
  atualizarSeletorAncora(false);
  aplicarMatriz(true);
}

function removerAncora() {
/* \ SERVE PARA: Tirar a âncora escolhida DESTE nível (no nível 0 ela some de vez; nos outros, volta a valer a do 0). */
  if (!editor.ancoras[editor.ancoraEscolhida]) { editor.textoStatus.textContent = 'A âncora ' + editor.ancoraEscolhida + ' não tem posição própria neste nível.'; return; }
  salvarDesfazerEditor();
  delete editor.ancoras[editor.ancoraEscolhida];
  marcarAncoras();
  atualizarSeletorAncora(false);
  aplicarMatriz(true);
}

function nomearAncora() {
/* \ SERVE PARA: Guardar o nome (opcional) da âncora escolhida. O nome vale para a parte toda, em todos os níveis. */
  const parte = PARTES[editor.seletorParte.value];
  parte.pontos = parte.pontos || {};
  const nome = editor.campoNomeAncora.value.trim();
  if (nome) parte.pontos[editor.ancoraEscolhida] = nome; else delete parte.pontos[editor.ancoraEscolhida];
  atualizarSeletorAncora(false);
  aplicarMatriz(false);
}


// ---------- Desfazer do editor e operações na matriz ----------

function fotoDoEditor() {
/* \ SERVE PARA: Uma foto da matriz, da posição e das âncoras (em texto), para o desfazer do editor. */
  return JSON.stringify({ x: posicaoX(), y: posicaoY(), matriz: editor.matriz, ancoras: editor.ancoras });
}

function salvarDesfazerEditor() {
/* \ SERVE PARA: Guardar a foto de agora na pilha do Ctrl+Z do editor (no máximo 100). */
  editor.pilhaDesfazer.push(fotoDoEditor());
  if (editor.pilhaDesfazer.length > 100) editor.pilhaDesfazer.shift();
}

function desfazerEditor() {
/* \ SERVE PARA: Voltar a matriz para a última foto guardada (o Ctrl+Z do editor é separado do Ctrl+Z do personagem). */
  const anterior = editor.pilhaDesfazer.pop();
  if (!anterior) { editor.textoStatus.textContent = 'Nada para desfazer.'; return; }
  const foto = JSON.parse(anterior);
  editor.campoX.value = foto.x;
  editor.campoY.value = foto.y;
  editor.matriz = foto.matriz;
  editor.ancoras = foto.ancoras || {};
  editor.selecao = null;
  atualizarSeletorAncora(false);
  renderizarGrade();
  aplicarMatriz(true);
}

function operar(mudanca) {
/* \ SERVE PARA: Rodar uma mudança na estrutura da matriz: guarda o desfazer, muda, refaz a grade, grava e redesenha. */
  salvarDesfazerEditor();
  mudanca();
  renderizarGrade();
  aplicarMatriz(true);
}

function exigirSelecao(aviso) {
/* \ SERVE PARA: Devolver a seleção, ou escrever o aviso e devolver null quando não há nada selecionado. */
  const s = limitesDaSelecao();
  if (!s) editor.textoStatus.textContent = aviso;
  return s;
}

function preencherSelecao(digito) {
/* \ SERVE PARA: Pintar toda a seleção com o dígito (0 apaga). */
  const s = exigirSelecao('Selecione algo primeiro (clique no número de uma coluna ou linha).');
  if (!s) return;
  operar(() => {
    for (let linha = s.linha1; linha <= s.linha2; linha++) for (let coluna = s.coluna1; coluna <= s.coluna2; coluna++) editor.matriz[linha][coluna] = digito;
  });
}

function copiarSelecao(recortar) {
/* \ SERVE PARA: Copiar as células selecionadas (vale entre partes e níveis). Recortar = copiar e depois apagar (vira 0). */
  const s = exigirSelecao('Selecione algo para copiar (clique no número de uma coluna ou linha, ou arraste com "Selecionar").');
  if (!s) return;
  editor.areaCopiada = editor.matriz.slice(s.linha1, s.linha2 + 1).map(linha => linha.slice(s.coluna1, s.coluna2 + 1));
  const tamanho = editor.areaCopiada[0].length + ' col. x ' + editor.areaCopiada.length + ' lin.';
  if (recortar) preencherSelecao('0');
  editor.textoStatus.textContent = (recortar ? 'Recortado: ' : 'Copiado: ') + tamanho + '. Selecione o destino e use Colar (Ctrl+V).';
}

function colarSelecao() {
/*
  \ SERVE PARA: Colar a área copiada com o canto de cima à esquerda na seleção (ou em 0,0 sem seleção).
  \ Se não couber, a matriz cresce para a direita e para baixo (até 64). Com 'Colar sem os 0', o 0 não apaga nada.
*/
  const copia = editor.areaCopiada;
  if (!copia) { editor.textoStatus.textContent = 'Nada copiado ainda: selecione e use Copiar seleção.'; return; }
  const s = limitesDaSelecao();
  const linha0 = s ? s.linha1 : 0, coluna0 = s ? s.coluna1 : 0;
  const pularZeros = editor.caixaColarSemZero.checked;
  operar(() => {
    const novaAltura = Math.min(64, Math.max(editor.matriz.length, linha0 + copia.length));
    const novaLargura = Math.min(64, Math.max(editor.matriz[0].length, coluna0 + copia[0].length));
    while (editor.matriz.length < novaAltura) editor.matriz.push(new Array(editor.matriz[0].length).fill('0'));
    editor.matriz.forEach(linha => { while (linha.length < novaLargura) linha.push('0'); });
    copia.forEach((linhaCopiada, i) => linhaCopiada.forEach((digito, j) => {
      const linha = linha0 + i, coluna = coluna0 + j;
      if (linha < novaAltura && coluna < novaLargura && !(pularZeros && digito === '0')) editor.matriz[linha][coluna] = digito;
    }));
    editor.selecao = { linha1: linha0, coluna1: coluna0, linha2: Math.min(novaAltura - 1, linha0 + copia.length - 1), coluna2: Math.min(novaLargura - 1, coluna0 + copia[0].length - 1) };
  });
  editor.textoStatus.textContent = 'Colado em x ' + (posicaoX() + coluna0) + ', y ' + (posicaoY() + linha0) + '.';
}

function excluirLinhas() {
/* \ SERVE PARA: Remover as linhas selecionadas. Se saírem as de cima, y desce junto: o resto do desenho NÃO se mexe. */
  const s = exigirSelecao('Selecione as linhas (clique no número delas).');
  if (!s) return;
  const quantas = s.linha2 - s.linha1 + 1;
  if (quantas >= editor.matriz.length) { editor.textoStatus.textContent = 'Não dá para excluir todas as linhas.'; return; }
  operar(() => {
    editor.matriz.splice(s.linha1, quantas);
    if (s.linha1 === 0) editor.campoY.value = posicaoY() + quantas;
    editor.selecao = null;
  });
}

function excluirColunas() {
/* \ SERVE PARA: Remover as colunas selecionadas. Se saírem as da esquerda, x anda junto: o resto do desenho NÃO se mexe. */
  const s = exigirSelecao('Selecione as colunas (clique no número delas).');
  if (!s) return;
  const quantas = s.coluna2 - s.coluna1 + 1;
  if (quantas >= editor.matriz[0].length) { editor.textoStatus.textContent = 'Não dá para excluir todas as colunas.'; return; }
  operar(() => {
    editor.matriz.forEach(linha => linha.splice(s.coluna1, quantas));
    if (s.coluna1 === 0) editor.campoX.value = posicaoX() + quantas;
    editor.selecao = null;
  });
}

function inserir(tipo, antes) {
/*
  \ SERVE PARA: Inserir linhas ou colunas vazias (0) antes ou depois da seleção (sem seleção: 1, no começo ou no fim).
  \ Inserir no começo recua x ou y: o desenho que já existia fica no mesmo lugar do plano.
*/
  const s = limitesDaSelecao();
  const altura = editor.matriz.length, largura = editor.matriz[0].length;
  operar(() => {
    if (tipo === 'linha') {
      const quantas = s ? s.linha2 - s.linha1 + 1 : 1;
      const posicao = antes ? (s ? s.linha1 : 0) : (s ? s.linha2 + 1 : altura);
      for (let i = 0; i < quantas; i++) editor.matriz.splice(posicao, 0, new Array(largura).fill('0'));
      if (posicao === 0) editor.campoY.value = posicaoY() - quantas;
      editor.selecao = { linha1: posicao, linha2: posicao + quantas - 1, coluna1: 0, coluna2: largura - 1 };
    } else {
      const quantas = s ? s.coluna2 - s.coluna1 + 1 : 1;
      const posicao = antes ? (s ? s.coluna1 : 0) : (s ? s.coluna2 + 1 : largura);
      editor.matriz.forEach(linha => linha.splice(posicao, 0, ...new Array(quantas).fill('0')));
      if (posicao === 0) editor.campoX.value = posicaoX() - quantas;
      editor.selecao = { linha1: 0, linha2: altura - 1, coluna1: posicao, coluna2: posicao + quantas - 1 };
    }
  });
}

function redimensionar() {
/* \ SERVE PARA: Mudar a Largura/Altura da matriz: acrescenta zeros ou corta à direita e embaixo (de 1 a 64). */
  const novaLargura = Math.max(1, Math.min(64, Math.round(Number(editor.campoLargura.value) || 1)));
  const novaAltura = Math.max(1, Math.min(64, Math.round(Number(editor.campoAltura.value) || 1)));
  operar(() => {
    editor.matriz.length = Math.min(editor.matriz.length, novaAltura);
    while (editor.matriz.length < novaAltura) editor.matriz.push([]);
    editor.matriz.forEach(linha => { linha.length = Math.min(linha.length, novaLargura); while (linha.length < novaLargura) linha.push('0'); });
    editor.selecao = null;
  });
}

function cortarVazio() {
/* \ SERVE PARA: Tirar as linhas e colunas só de zeros das bordas (x e y se ajustam: o desenho não se mexe). */
  let linha1 = Infinity, linha2 = -1, coluna1 = Infinity, coluna2 = -1;
  editor.matriz.forEach((linha, l) => linha.forEach((digito, c) => {
    if (digito !== '0') { linha1 = Math.min(linha1, l); linha2 = Math.max(linha2, l); coluna1 = Math.min(coluna1, c); coluna2 = Math.max(coluna2, c); }
  }));
  if (linha2 < 0) { editor.textoStatus.textContent = 'A matriz só tem zeros: nada para cortar.'; return; }
  operar(() => {
    editor.matriz = editor.matriz.slice(linha1, linha2 + 1).map(linha => linha.slice(coluna1, coluna2 + 1));
    editor.campoX.value = posicaoX() + coluna1;
    editor.campoY.value = posicaoY() + linha1;
    editor.selecao = null;
  });
}


// ---------- Parte, nível, código e ligação com o personagem ----------

function atualizarOpcoesNivel() {
/*
  \ SERVE PARA: Montar o seletor de nível do editor para a parte escolhida.
  \   - parte de NÍVEL (tamanho): os níveis permitidos, de 'min' a 'max' (padrão -2 a +2), escritos 'Nível -2' ... 'Nível +2';
  \   - parte de SEQUÊNCIA (grupo com 'sequencia', ex.: olhos): os modelos desenhados, 'Modelo 1', 'Modelo 2'... (com o nível
  \     de dentro entre parênteses, que é a chave em partes.js), e no fim 'Modelo novo': o próximo nível livre, para desenhar outro modelo.
  \ ETAPAS: 1. monta a lista [nível, texto]; 2. refaz as opções, mantendo o nível que estava escolhido (ou o 0).
*/
  const nome = editor.seletorParte.value;
  const parte = PARTES[nome];
  const grupo = grupoDaParte(nome);
  let opcoes;
  if (grupo && grupo.sequencia) {
    const modelos = niveisDoGrupo(grupo.partes);
    const proximo = modelos[modelos.length - 1] + 1;
    opcoes = modelos.map((nivel, i) => [nivel, 'Modelo ' + (i + 1) + ' (nível ' + comSinal(nivel) + ')'])
      .concat([[proximo, 'Modelo novo (nível ' + comSinal(proximo) + ')']]);
  } else {
    const menor = parte.min !== undefined ? parte.min : -2, maior = parte.max !== undefined ? parte.max : 2;
    opcoes = [];
    for (let nivel = menor; nivel <= maior; nivel++) opcoes.push([nivel, 'Nível ' + comSinal(nivel)]);
  }
  const atual = Number(editor.seletorNivel.value);
  const escolhido = opcoes.some(([nivel]) => nivel === atual) ? atual : 0;
  editor.seletorNivel.textContent = '';
  opcoes.forEach(([nivel, texto]) => editor.seletorNivel.append(criarElemento('option', { value: String(nivel), textContent: texto, selected: nivel === escolhido })));
}

function carregarMatriz() {
/*
  \ SERVE PARA: Mostrar no editor a parte e o nível escolhidos e levar o personagem para esse nível.
  \ ETAPAS:
  \   1. Ajusta as opções de nível e lê o desenho (nível sem desenho mostra o do 0, para servir de ponto de partida).
  \   2. Copia o desenho para a matriz (texto -> pixels) e as âncoras (só se o nível existe de verdade, próprio ou emprestado do masculino).
  \   3. Zera a seleção e o desfazer, refaz a grade e põe o personagem nesse nível (sem entrar no histórico).
  \      Numa peça de item, quem muda de nível é a parte que ela veste, e o item é vestido (para aparecer no quadro).
  \      Uma parte que estava SEM (opção 'Sem' do painel) volta a aparecer.
*/
  acertarChaveDaFonte();
  atualizarOpcoesNivel();
  const nome = editor.seletorParte.value, nivel = Number(editor.seletorNivel.value);
  const desenho = figurinhaDoNivel(PARTES[nome], nivel);   // no Neutro, desenhoDoNivel já devolve o neutro (se houver)
  editor.campoX.value = desenho.x;
  editor.campoY.value = desenho.y;
  editor.matriz = desenho.linhas.map(linha => celulasDaLinha(linha).slice());
  const nivelExiste = mostrandoNeutro ? !!desenhoNeutro(PARTES[nome], nivel)
    : estiloEmEdicao(nome) ? !!desenhoDoEstilo(PARTES[nome], nivel)
    : temDesenhoProprio(PARTES[nome], String(nivel)) || (sexoAtual !== SEXOS[0].id && PARTES[nome].niveis[nivelDeEmprestimo(PARTES[nome], nivel)] !== undefined);
  editor.ancoras = (nivelExiste && desenho.ancoras) ? JSON.parse(JSON.stringify(desenho.ancoras)) : {};
  editor.sexoCarregado = sexoAtual;
  atualizarSeletorAncora(true);
  editor.selecao = null;
  editor.pilhaDesfazer = [];
  marcarFerramentas();
  atualizarCoresDeOrigem();
  renderizarGrade();

  if (ehPeca(nome) && !itensVestidos.has(PARTES[nome].item)) aplicarItem(PARTES[nome].item, true);
  partesOcultas.delete(parteGuia(nome));   // a parte que está SEM volta a aparecer, para dar para ver o que se desenha
  formas[parteGuia(nome)] = nivel;
  atualizarTela();
  aplicarMatriz(false);
}

function fonteDoEditor(nome) {
/*
  \ SERVE PARA: Onde o editor GRAVA o desenho da parte aberta: na própria parte (PARTES, chave "Original") ou no neutro
  \ (PARTES_NEUTRAS, chave "Neutro"). No neutro, a parte que ainda não existe lá é criada vazia na hora.
*/
  if (ehPeca(nome)) return PARTES[nome];
  if (mostrandoNeutro) return PARTES_NEUTRAS[nome] || (PARTES_NEUTRAS[nome] = { niveis: {} });
  return estiloEmEdicao(nome) || PARTES[nome];
}

function estiloEmEdicao(nome) {
/*
  \ SERVE PARA: O objeto do ESTILO que o editor está pintando (ex.: PARTES.abdomen.estilos.liso), ou null quando é o Natural.
  \ O estilo em edição é o que o personagem está usando naquela parte (estilosEscolhidos): assim o quadro mostra o que se pinta.
*/
  const id = estilosEscolhidos[nome];
  return (id && PARTES[nome].estilos && PARTES[nome].estilos[id]) || null;
}

function atualizarSeletorEstilo() {
/*
  \ SERVE PARA: Montar o seletor de estilo do editor para a parte aberta: 'Natural', os estilos dela e '+ Estilo novo'.
  \ Só aparece nas partes de grupos com 'estilo' (tamanho e estilo) e fora do Neutro.
*/
  const nome = editor.seletorParte.value;
  const grupo = grupoDaParte(nome);
  editor.seletorEstilo.hidden = !(grupo && grupo.estilo) || mostrandoNeutro;
  if (editor.seletorEstilo.hidden) return;
  editor.seletorEstilo.textContent = '';
  idsDosEstilos(nome).forEach(id => editor.seletorEstilo.append(criarElemento('option', { value: id, textContent: 'Estilo: ' + rotuloDoEstilo(nome, id) })));
  editor.seletorEstilo.append(criarElemento('option', { value: '+novo', textContent: '+ Estilo novo...' }));
  editor.seletorEstilo.value = estilosEscolhidos[nome] || 'natural';
}

function escolherEstiloDoEditor() {
/*
  \ SERVE PARA: Trocar o estilo que o editor abre. O personagem passa a usar esse estilo na parte (para o quadro mostrar).
  \ '+ Estilo novo...' pergunta o nome (ex.: 'Sarado'), cria o estilo vazio em PARTES.<parte>.estilos e abre ele:
  \ nível sem desenho no estilo mostra o natural, como ponto de partida; o que você gravar vai para o estilo.
*/
  const nome = editor.seletorParte.value;
  let id = editor.seletorEstilo.value;
  if (id === '+novo') {
    const rotulo = (window.prompt('Nome do estilo novo (ex.: Sarado):') || '').trim();
    id = rotulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');   // 'Barriga grande' -> 'barrigagrande'
    if (!id || id === 'natural') { atualizarSeletorEstilo(); return; }
    PARTES[nome].estilos = PARTES[nome].estilos || {};
    PARTES[nome].estilos[id] = PARTES[nome].estilos[id] || { rotulo: rotulo, niveis: {} };
  }
  if (id === 'natural') delete estilosEscolhidos[nome]; else estilosEscolhidos[nome] = id;
  carregarMatriz();
  atualizarTela();
}

function escolherFonteDoEditor(fonte) {
/*
  \ SERVE PARA: A chave "Original / Neutro" do editor. No Neutro, o quadro e a grade mostram o personagem neutro
  \ (partes-neutras.js), e o que você pinta vai para ele. Peças de roupa não têm neutro: a chave fica no Original.
*/
  mostrandoNeutro = fonte === 'neutro';
  carregarMatriz();
}

function acertarChaveDaFonte() {
/* \ SERVE PARA: Manter a chave "Original / Neutro" coerente: peça de roupa (ou editor fechado) volta para o Original, e o botão aceso acompanha. */
  const nome = editor.seletorParte.value;
  if (ehPeca(nome) || editor.painel.hidden) mostrandoNeutro = false;
  editor.botoesFonte.original.classList.toggle('ativo', !mostrandoNeutro);
  editor.botoesFonte.neutro.classList.toggle('ativo', mostrandoNeutro);
  editor.botoesFonte.neutro.disabled = ehPeca(nome);
  atualizarSeletorEstilo();
}

function restaurarNivel() {
/* \ SERVE PARA: Voltar o nível em edição ao desenho de quando a página abriu (PARTES_ORIGINAIS, ou PARTES_NEUTRAS_ORIGINAIS no Neutro; num estilo, o do estilo), no corpo-base de agora. Nível que não existia é apagado. */
  const nome = editor.seletorParte.value, nivel = editor.seletorNivel.value;
  const copias = mostrandoNeutro ? PARTES_NEUTRAS_ORIGINAIS : PARTES_ORIGINAIS, fonte = fonteDoEditor(nome);
  const idEstilo = !mostrandoNeutro && estiloEmEdicao(nome) ? estilosEscolhidos[nome] : null;
  const copia = copias[nome] && (idEstilo ? (copias[nome].estilos || {})[idEstilo] : copias[nome]);   // no estilo, o original do estilo
  const originais = copia ? niveisDoSexo(copia, false) : null;   // um item (ou estilo) criado agora no editor não tem original
  const original = originais && originais[nivel];
  if (original) niveisDoSexo(fonte, true)[nivel] = JSON.parse(JSON.stringify(original));
  else if (niveisDoSexo(fonte, false)) delete niveisDoSexo(fonte, false)[nivel];
  carregarMatriz();
  editor.textoStatus.textContent = original ? 'Nível restaurado ao desenho do script.' : 'Este nível não existe no script: foi apagado (vale o rascunho ou o nível 0).';
}

function copiarCodigo() {
/* \ SERVE PARA: Copiar o texto do campo 'Código' para a área de transferência do computador. */
  const texto = editor.campoCodigo.value;
  const avisar = () => { editor.textoStatus.textContent = 'Código copiado.'; };
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(avisar, () => { editor.campoCodigo.select(); document.execCommand('copy'); avisar(); });
  else { editor.campoCodigo.select(); document.execCommand('copy'); avisar(); }
}

function codigoDasRegras(parte) {
/* \ SERVE PARA: As linhas de comentário do código que lembram as regras da parte (elas ficam FORA dos níveis, em PARTES). */
  let texto = '';
  const pontos = parte.pontos || {};
  if (Object.keys(pontos).length) texto += '// pontos: { ' + Object.keys(pontos).map(n => n + ": '" + pontos[n] + "'").join(', ') + ' }\n';
  if (parte.prende) texto += "// prende: { em: '" + parte.prende.em + "', ponto: '" + parte.prende.ponto + "', meu: '" + parte.prende.meu + "' }\n";
  if (parte.elasticas) {
    const listas = ['linhas', 'mais', 'menos'].filter(lista => parte.elasticas[lista] && parte.elasticas[lista].length);
    texto += '// elasticas: { ' + listas.map(lista => lista + ': [' + parte.elasticas[lista].join(', ') + ']').join(', ') + ' }\n';
  }
  if (parte.cores) texto += '// cores: { ' + Object.keys(parte.cores).map(l => l + ": { rotulo: '" + parte.cores[l].rotulo + "', padrao: '" + parte.cores[l].padrao + "'" + (parte.cores[l].alfa !== undefined ? ', alfa: ' + parte.cores[l].alfa : '') + ", opcoes: [" + parte.cores[l].opcoes.map(o => "'" + o + "'").join(', ') + '] }').join(', ') + ' }\n';
  const emprestimo = sexoAtual !== SEXOS[0].id && parte.sexos && parte.sexos[sexoAtual] && parte.sexos[sexoAtual].usa;
  if (emprestimo) texto += '// sexos.' + sexoAtual + '.usa: { ' + Object.keys(emprestimo).map(n => "'" + n + "': " + emprestimo[n]).join(', ') + ' }\n';
  return texto ? '// regras da parte (ficam fora dos níveis):\n' + texto : '';
}

function aplicarMatriz(gravar) {
/*
  \ SERVE PARA: Atualizar o código, o texto de status e o desenho. Com gravar = true, guarda a matriz no nível em PARTES.
  \ ETAPAS:
  \   1. Transforma a matriz em linhas de texto (pixels -> '4' ou 'A4').
  \   2. Se for para gravar, troca o desenho do nível em PARTES (em PARTES_NEUTRAS na chave Neutro, ou no estilo aberto; veja fonteDoEditor),
  \      com as âncoras, se houver, no corpo-base de agora.
  \   3. Escreve o código pronto: as regras da parte (em comentário) e o nível, linha por linha, com o y de cada linha.
  \   4. Escreve o status: tamanho, área ocupada e, se a parte está presa a outra, quanto ela está deslocada no desenho.
  \   5. Atualiza o retângulo azul, redesenha e, se gravou, refaz as miniaturas do painel.
*/
  const nome = editor.seletorParte.value, nivel = editor.seletorNivel.value, parte = PARTES[nome];
  const x = posicaoX(), y = posicaoY();
  const linhas = editor.matriz.map(linha => linha.join('')), largura = editor.matriz[0].length;
  const temAncoras = Object.keys(editor.ancoras).length > 0;

  const desenhoNovo = { x: x, y: y, linhas: linhas };
  if (temAncoras) desenhoNovo.ancoras = JSON.parse(JSON.stringify(editor.ancoras));
  if (gravar) {
    const vazio = linhas.every(linha => /^0*$/.test(linha)) && !temAncoras;
    if (parte.veste && vazio) delete niveisDoSexo(parte, true)[nivel];   // peça sem nenhum detalhe neste nível: não guarda um desenho só de 0
    else niveisDoSexo(fonteDoEditor(nome), true)[nivel] = desenhoNovo;   // no Neutro, grava no partes-neutras.js
  }

  let codigo;
  if (parte.veste) codigo = '// O ITEM INTEIRO: cole dentro de ITENS, no arquivo itens.js (no lugar do item antigo, se ele já estiver lá)\n' + codigoDoItem(parte.item);
  else if (mostrandoNeutro) {
    codigo = '// NEUTRO: cole este nível em partes-neutras.js, dentro de PARTES_NEUTRAS.' + nome
      + (sexoAtual !== SEXOS[0].id ? '.sexos.' + sexoAtual + '.niveis' : '.niveis') + '\n' + codigoDoNivel(nivel, desenhoNovo, '');
  }
  else if (estiloEmEdicao(nome)) {
    const idEstilo = estilosEscolhidos[nome];
    codigo = '// ESTILO "' + rotuloDoEstilo(nome, idEstilo) + '": cole este nível em partes.js, dentro da parte ' + nome + ':\n'
      + '//   estilos: { ' + idEstilo + ": { rotulo: " + textoEntreAspas(rotuloDoEstilo(nome, idEstilo)) + ', '
      + (sexoAtual !== SEXOS[0].id ? 'sexos: { ' + sexoAtual + ': { niveis: { ... } } }' : 'niveis: { ... }') + ' } }\n'
      + codigoDoNivel(nivel, desenhoNovo, '');
  }
  else {
    codigo = codigoDasRegras(parte);
    if (sexoAtual !== SEXOS[0].id) codigo += '// versão ' + sexoAtual + ': cole este nível dentro de  sexos: { ' + sexoAtual + ': { niveis: { ... } } }  da parte\n';
    codigo += codigoDoNivel(nivel, desenhoNovo, '');
  }
  editor.campoCodigo.value = codigo;
  editor.campoCodigo.rows = codigo.split('\n').length + 1;

  const deslocamento = deslocamentoDaParte(nome);
  const presa = parte.veste
    ? ' Peça do item "' + ITENS[parte.item].nome + '": veste "' + parte.veste + '" e segue o nível, o comprimento, o gênero e a posição dela.'
      + (parte.cobre ? ' A silhueta (cor ' + parte.cobre + ') aparece escurecida nas células 0; pinte por cima os detalhes.' : '')
    : parte.prende
    ? ' Prende em "' + parte.prende.em + '" (ponto ' + parte.prende.ponto + ') pelo ponto ' + parte.prende.meu
      + ((deslocamento[0] || deslocamento[1]) ? '; no desenho está deslocada (' + deslocamento[0] + ', ' + deslocamento[1] + ').' : '.')
    : '';
  editor.textoStatus.textContent = nome + (estiloEmEdicao(nome) && !mostrandoNeutro ? ' (estilo ' + rotuloDoEstilo(nome, estilosEscolhidos[nome]) + ')' : '') + (sexoAtual !== SEXOS[0].id ? ' (' + sexoAtual + (temDesenhoProprio(parte, nivel) ? '' : ', ainda rascunho') + ')' : '') + ', nível ' + nivel + ': ' + largura + ' colunas x ' + linhas.length + ' linhas, '
    + 'ocupa x ' + x + ' a ' + (x + largura - 1) + ' e y ' + y + ' a ' + (y + linhas.length - 1) + '.' + presa;

  editor.destaque = (editor.destacar && editorAberto()) ? { nome: nome, x: x, y: y, largura: largura, altura: linhas.length } : null;
  desenharTudo();
  if (gravar) agendarMiniaturas();
}

function textoEntreAspas(texto) {
/* \ SERVE PARA: Escrever um texto como no código: entre aspas simples, com uma barra antes das aspas que estiverem dentro (ex.: Edu's -> 'Edu\'s'). */
  return "'" + String(texto).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

function codigoDoNivel(nivel, desenho, recuo) {
/*
  \ SERVE PARA: O texto de UM nível, pronto para o script: a chave, x e y, as âncoras (se houver) e as linhas, cada uma com o y dela.
  \ É usado nas partes do corpo (bloco Código) e em cada nível das peças (codigoDoItem). 'recuo' são os espaços na frente de cada linha.
*/
  const ancoras = desenho.ancoras || {};
  let codigo = recuo + "'" + nivel + "': {\n" + recuo + '  x: ' + desenho.x + ', y: ' + desenho.y + ',\n';
  if (Object.keys(ancoras).length) codigo += recuo + '  ancoras: { ' + Object.keys(ancoras).map(n => n + ': [' + ancoras[n][0] + ', ' + ancoras[n][1] + ']').join(', ') + ' },\n';
  codigo += recuo + '  linhas: [\n';
  desenho.linhas.forEach((linha, i) => { codigo += recuo + "    '" + linha + "'" + (i < desenho.linhas.length - 1 ? ',' : ' ') + '   // linha ' + (desenho.y + i) + '\n'; });
  return codigo + recuo + '  ]\n' + recuo + '}';
}

function codigoDoItem(idItem) {
/*
  \ SERVE PARA: O código de um item INTEIRO, no formato de itens.js (o editor mostra isso no bloco 'Código' quando a parte aberta é uma peça).
  \ ETAPAS:
  \   1. Escreve nome, guia, etiquetas, a camada (só se não for a 'principal'), o gênero (só se não for unissex) e as cores (com 'alfa' só quando a área é transparente).
  \   2. Para cada peça: 'cobre', 'cos', 'faixa' e 'z' (se tiver), os níveis de detalhes em ordem (-2 a +2) e os detalhes próprios de cada corpo-base em 'sexos'.
  \      Peça só com a silhueta vira uma linha só: quadril: { cobre: 'A' }.
  \ Só entram os campos do item: o que o script anota sozinho (item, veste) fica de fora.
*/
  const item = ITENS[idItem];
  const lista = valores => '[' + valores.map(textoEntreAspas).join(', ') + ']';
  const niveisEmOrdem = niveis => Object.keys(niveis).sort((a, b) => Number(a) - Number(b));
  const blocoDeNiveis = (niveis, recuo) => recuo + 'niveis: {\n'
    + niveisEmOrdem(niveis).map(nivel => codigoDoNivel(nivel, niveis[nivel], recuo + '  ')).join(',\n') + '\n' + recuo + '}';

  const cores = Object.keys(item.cores).map(letra => {
    const area = item.cores[letra];
    return letra + ': { rotulo: ' + textoEntreAspas(area.rotulo) + ', padrao: ' + textoEntreAspas(area.padrao)
      + (area.alfa !== undefined ? ', alfa: ' + area.alfa : '') + ', opcoes: ' + lista(area.opcoes) + ' }';
  });

  const pecas = Object.keys(item.pecas).map(nomeParte => {
    const peca = item.pecas[nomeParte];
    const campos = [];
    if (peca.cobre) campos.push('cobre: ' + textoEntreAspas(peca.cobre));
    if (peca.cos) campos.push('cos: true');
    if (peca.faixa) campos.push('faixa: { de: ' + textoEntreAspas(peca.faixa.de) + ', linhas: ' + peca.faixa.linhas + ' }');
    if (peca.z !== undefined) campos.push('z: ' + peca.z);
    const temNiveis = Object.keys(peca.niveis || {}).length > 0;
    const sexos = Object.keys(peca.sexos || {}).filter(id => peca.sexos[id].niveis && Object.keys(peca.sexos[id].niveis).length);
    if (!temNiveis && !sexos.length) return '      ' + nomeParte + ': { ' + campos.join(', ') + ' }';
    const linhas = campos.map(campo => '        ' + campo);
    if (temNiveis) linhas.push(blocoDeNiveis(peca.niveis, '        '));
    if (sexos.length) linhas.push('        sexos: {\n' + sexos.map(id => '          ' + id + ': {\n' + blocoDeNiveis(peca.sexos[id].niveis, '            ') + '\n          }').join(',\n') + '\n        }');
    return '      ' + nomeParte + ': {\n' + linhas.join(',\n') + '\n      }';
  });

  return '  ' + idItem + ': {\n'
    + '    nome: ' + textoEntreAspas(item.nome) + ',\n'
    + '    guia: ' + textoEntreAspas(item.guia) + ',\n'
    + (item.tipo ? '    tipo: ' + textoEntreAspas(item.tipo) + ',\n' : '')
    + '    etiquetas: ' + lista(item.etiquetas || []) + ',\n'
    + (item.camada && item.camada !== 'principal' ? '    camada: ' + textoEntreAspas(item.camada) + ',\n' : '')
    + (item.genero && item.genero !== 'unissex' ? '    genero: ' + textoEntreAspas(item.genero) + ',\n' : '')
    + '    cores: { ' + cores.join(', ') + ' },\n'
    + '    pecas: {\n' + pecas.join(',\n') + '\n    }\n'
    + '  },';
}

function atualizarListaVeste() {
/*
  \ SERVE PARA: Montar a lista 'Veste' do bloco Criar item novo: só as partes do CORPO (uma peça não veste outra peça),
  \ divididas por guia como o seletor 'Parte' (função opcoesPorGuia).
*/
  editor.criar.veste.replaceChildren(...opcoesPorGuia(entradasDoEditor().filter(entrada => !ehPeca(entrada.id))));
}

function atualizarListaDeTipos() {
/* \ SERVE PARA: A lista 'Tipo' do bloco Criar item novo: os tipos (TIPOS_DE_ITEM) da guia escolhida em 'Guia'. */
  editor.criar.tipo.replaceChildren(...TIPOS_DE_ITEM.filter(tipo => tipo.guia === editor.criar.guia.value)
    .map(tipo => criarElemento('option', { value: tipo.id, textContent: tipo.nome })));
}

function idLivreParaItem(nome) {
/*
  \ SERVE PARA: Criar o id (a chave em ITENS) a partir do nome do item: 'Calça jeans' -> 'calcaJeans'.
  \ COMO FUNCIONA: tira os acentos, junta as palavras com a primeira letra maiúscula (menos a primeira palavra) e, se o id
  \ já existe, acrescenta um número (calcaJeans2, calcaJeans3...). Id que começaria com número ganha 'item' na frente.
*/
  const palavras = textoParaBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  let base = palavras.map((palavra, i) => (i ? palavra[0].toUpperCase() + palavra.slice(1) : palavra)).join('') || 'item';
  if (/^[0-9]/.test(base)) base = 'item' + base;
  let id = base, numero = 2;
  while (ITENS[id]) id = base + numero++;
  return id;
}

function criarItemNovo() {
/*
  \ SERVE PARA: O botão 'Criar item' do bloco Criar item novo.
  \ ETAPAS:
  \   1. Confere os campos: precisa de um nome e de pelo menos uma parte em 'Veste'.
  \   2. Monta o item: id tirado do nome, a guia, as etiquetas (separadas por vírgula, em minúsculas) e uma área de cor A.
  \      Cada parte escolhida vira uma peça: com 'cobre' ligado, a peça já tem a silhueta na cor A; desligado, ganha um
  \      nível 0 vazio de Largura x Altura, no canto da parte (para desenhar um formato próprio).
  \   3. Põe o item em ITENS e as peças em PARTES (registrarPecasDoItem), e veste no personagem (com histórico).
  \   4. Refaz as listas do editor e do painel e abre a primeira peça no editor, pronta para desenhar.
  \ O item vale nesta aba. Para ficar para sempre, copie o código do bloco 'Código' para itens.js.
*/
  const campos = editor.criar;
  const nome = campos.nome.value.trim();
  const partes = [...campos.veste.selectedOptions].map(opcao => opcao.value);
  if (!nome) { campos.aviso.textContent = 'Dê um nome ao item.'; campos.nome.focus(); return; }
  if (!partes.length) { campos.aviso.textContent = 'Escolha pelo menos uma parte em "Veste".'; campos.veste.focus(); return; }

  const idItem = idLivreParaItem(nome);
  const largura = Math.max(1, Math.min(64, Number(campos.largura.value) || 16));
  const altura = Math.max(1, Math.min(64, Number(campos.altura.value) || 16));
  const pecas = {};
  partes.forEach(nomeParte => {
    if (campos.cobre.checked) {
      pecas[nomeParte] = { cobre: 'A' };
      if (campos.faixaDe.value) pecas[nomeParte].faixa = { de: campos.faixaDe.value, linhas: Math.max(1, Number(campos.faixaLinhas.value) || 1) };
      return;
    }
    const canto = PARTES[nomeParte].niveis['0'];
    pecas[nomeParte] = { niveis: { '0': { x: canto.x, y: canto.y, linhas: Array.from({ length: altura }, () => '0'.repeat(largura)) } } };
  });
  ITENS[idItem] = {
    nome: nome,
    guia: campos.guia.value,
    tipo: campos.tipo.value,
    etiquetas: campos.etiquetas.value.split(',').map(etiqueta => etiqueta.trim().toLowerCase()).filter(Boolean),
    camada: campos.camada.value,
    genero: campos.genero.value,
    cores: { A: { rotulo: 'Cor principal', padrao: '#5a6fb0', opcoes: ['#5a6fb0'] } },
    pecas: pecas
  };
  registrarPecasDoItem(idItem);
  mudar('vestir', 0, () => aplicarItem(idItem, true));
  if (CATEGORIAS.find(c => c.id === categoriaAtual).tipo === 'itens') renderizarPainel();   // o cartão novo aparece na hora

  editor.filtroGuia = 'todas';
  editor.campoBusca.value = '';
  montarFiltroDoEditor();
  editor.seletorParte.value = pecasDoItem(idItem)[0];
  editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value));
  carregarMatriz();
  campos.nome.value = '';
  campos.aviso.textContent = 'Criado: ' + idItem + '. Desenhe as peças e copie o código (bloco Código) para itens.js.';
}

function sincronizarEditor() {
/*
  \ SERVE PARA: Se a parte aberta no editor mudou de nível ou de corpo-base pelo painel (ou pelo desfazer), o editor passa a mostrar o desenho novo.
  \ Uma peça de item muda junto com a parte que veste (nivelEmUso).
*/
  if (!editorAberto()) return;
  const nome = editor.seletorParte.value;
  if (String(nivelEmUso(nome)) !== editor.seletorNivel.value || editor.sexoCarregado !== sexoAtual) {
    editor.seletorNivel.value = String(nivelEmUso(nome));
    carregarMatriz();
  }
}

function alternarDesenvolvedor() {
/*
  \ SERVE PARA: O botão 'Desenvolvedor': mostra ou esconde o editor.
  \ COMO FUNCIONA: põe a classe 'dev' no <main> (o CSS abre a coluna do editor) e, ao abrir, carrega o nível atual da parte.
*/
  if (!editor.painel) return;
  const ligar = editor.painel.hidden;
  editor.painel.hidden = !ligar;
  $('app').classList.toggle('dev', ligar);
  $('botaoDev').setAttribute('aria-pressed', ligar ? 'true' : 'false');
  if (ligar) { editor.seletorNivel.value = String(nivelEmUso(editor.seletorParte.value)); carregarMatriz(); }
  else acertarChaveDaFonte();   // fechar o editor volta o quadro para os desenhos originais
  aplicarMatriz(false);   // liga ou desliga o retângulo azul e redesenha
}


// =============================================================================
// ETAPA 12: INICIALIZAÇÃO (O QUE RODA QUANDO A PÁGINA ABRE)
// =============================================================================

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
definirFundo(fundoAtual); // 5. aplica o fundo salvo
abrirCategoria('corpo');  // 6. monta os cartões do Corpo
desenharTudo();           // 7. primeiro desenho (não precisa esperar imagem: as partes estão neste arquivo)

if (usuarioJaRespondeuTutorial()) setTimeout(() => falar(sortearFala(FALAS.inicio), true), 500);
else setTimeout(perguntarTutorial, 500);
/* \ Usuário novo (nunca respondeu à pergunta do tutorial): o Dw aparece e pergunta se ele quer ver o tutorial.
   \ Quem já respondeu vê só a fala de boas-vindas do personagem (o oi vem meio segundo depois de abrir). */