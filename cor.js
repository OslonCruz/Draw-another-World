// =============================================================================
// DRAW'ANOTHER WORLD — cor.js: A COR: TOM DA PELE, TEMPERATURA E HORÁRIO DO DIA
// =============================================================================
/*
  \ SERVE PARA: Tudo o que muda as CORES sem mudar nenhum pixel de lugar: o tom da pele, a temperatura das sombras
  \ (sombra fria, luz quente) e o horário do dia (manhã, meio-dia, tarde e noite, guia Cenário).

  \ ORDEM: é o 6º arquivo carregado pelo index.html, depois de motor.js e antes de editor.js.
  \ Os arquivos .js dividem as mesmas variáveis e funções: o que está num pode ser usado nos outros.
  \ Só o que RODA NA HORA em que o arquivo carrega precisa vir de um arquivo carregado antes; as funções
  \ chamadas depois (por um botão, por exemplo) podem estar em qualquer arquivo. Por isso a página só
  \ começa (função iniciarPagina, no fim do interface.js) quando TODOS os arquivos terminaram de carregar.
*/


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

const TEMPERATURA_PADRAO = 2;
/* \ SERVE PARA: A força com que um personagem NOVO começa (e a que o 'Recomeçar' volta). O dono escolheu 2 (0-06-013). */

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

let pintandoManequim = false;
/*
  \ SERVE PARA: true só enquanto uma foto do painel é tirada em MANEQUIM (renderizarIdentificacao e renderizarFileira).
  \ Aí as áreas de cor (roupas, itens, olhos) usam a cor 'padrao' do código, e não a escolhida pelo usuário: a miniatura
  \ mostra o modelo como ele é, num corpo cinza. (Roupa cinza num corpo cinza sumiria; por isso a roupa não vira cinza.)
*/

function areasDaParte(nome) {
/* \ SERVE PARA: As letras de cor que a parte tem (['A'] nos olhos; [] no nariz e no corpo). */
  return Object.keys(PARTES[nome].cores || {});
}

function corPadraoDaArea(nome, letra) {
/* \ SERVE PARA: A cor de uma área quando o usuário não escolheu nenhuma: o 'padrao' do código ou, numa área com 'segue' (a gola), a cor de agora da área que ela acompanha. */
  const area = PARTES[nome].cores[letra];
  return area.segue ? corDaArea(nome, area.segue) : area.padrao;
}

function corDaArea(nome, letra) {
/* \ SERVE PARA: A cor de uma área de uma parte (ou peça): a escolhida pelo usuário ou, sem escolha, a padrão (corPadraoDaArea). */
  const dono = donoDaCor(nome);
  return (coresDasPartes[dono] && coresDasPartes[dono][letra]) || corPadraoDaArea(nome, letra);
}

function paletaDaParte(nome, letra) {
/*
  \ SERVE PARA: As 8 cores (tons 0 a 7) com que um pixel da parte é pintado.
  \ Sem letra (ou letra que a parte não tem): a PALETA da pele. Com letra: 1 e 7 iguais (preto e branco) e 2 a 6 = as 5 tonalidades da
  \ cor da área (rampaDoTom), com a temperatura das sombras e a tinta das neutras (aquecerRampa). As rampas já calculadas ficam em rampasDasCores
  \ (arrastar o seletor de cor gera muitas), uma por cor e força. No manequim (pintandoManequim), vale a cor 'padrao' da área.
*/
  if (!letra || !PARTES[nome].cores || !PARTES[nome].cores[letra]) return PALETA;
  const cores = PARTES[nome].cores;
  const hex = (pintandoManequim ? cores[cores[letra].segue || letra].padrao : corDaArea(nome, letra)).toLowerCase();
  const chave = hex + '|' + forcaDaTemperatura;   // a mesma cor com outra temperatura das sombras é outra rampa
  if (!rampasDasCores[chave]) rampasDasCores[chave] = [null, PALETA[1]].concat(aquecerRampa(rampaDoTom(hex), forcaDaTemperatura, true), [PALETA[7]]);   // true: as roupas neutras também esfriam (0-06-013)
  return rampasDasCores[chave];
}

function corDoPixel(nome, pixel) {
/*
  \ SERVE PARA: A cor de um pixel como 'Z4' (pele) ou 'A4' (tom 4 da área A) da parte: '#rrggbb' ou, se a área não é opaca, 'rgba(...)'.
  \ A transparência é da ÁREA (todos os tons da letra): é assim que a lente do óculos fica translúcida e o resto do óculos não.
  \ A pele (pixel com Z) é sempre opaca: o personagem inteiro transparente é feito em outro lugar (carimbarPersonagem).
*/
  const letra = (pixel.length > 1 && pixel[0] !== LETRA_DO_CORPO) ? pixel[0] : '';   // Z (o corpo) = a pele, como sem letra
  const paleta = paletaDaParte(nome, letra);
  const cor = (pintandoNoHorario ? paletaNoHorario(paleta) : paleta)[Number(pixel.slice(-1))];   // na montagem, com as cores do horário
  const alfa = letra ? alfaDaArea(nome, letra) : 1;
  if (alfa >= 1) return cor;
  const n = parseInt(cor.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + Math.max(0, alfa) + ')';
}

function alfaPadraoDaArea(nome, letra) {
/* \ SERVE PARA: A opacidade de uma área quando o usuário não escolheu nenhuma: a do código ('alfa'; sem ele = 1) ou, com 'segue' e sem 'alfa', a da área que ela acompanha. */
  const area = PARTES[nome].cores && PARTES[nome].cores[letra];
  if (area && area.segue && area.alfa === undefined) return alfaDaArea(nome, area.segue);
  return area && area.alfa !== undefined ? area.alfa : 1;
}

function alfaDaArea(nome, letra) {
/* \ SERVE PARA: A opacidade de uma área (0 a 1): a escolhida pelo usuário (opacidadesEscolhidas) ou a padrão (alfaPadraoDaArea). */
  const escolhida = (opacidadesEscolhidas[donoDaCor(nome)] || {})[letra];
  return escolhida !== undefined ? escolhida : alfaPadraoDaArea(nome, letra);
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
        rotulo: 'Luz da cena', partesFoco: null, comCor: true,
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
