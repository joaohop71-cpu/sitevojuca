export const MARCA = {
  nome: "Vô Juca",
  antiga: "Minassanta",
  descritor: "Cafés Especiais Artesanais",
  fundador: "José Palma Chaves",
  fundadorApelido: "Juca Chaves",
  fundadorNasc: 1887,
  fundadorFalec: 1976,
  bisneto: "João Henrique Pinto",
  bisnetoNasc: 2002,
  anosEntreOsJucas: 115,
  local: "Santa Rita do Sapucaí",
  sitio: "Sítios Dois Coqueiros e JR",
  regiao: "Sul de Minas",
  whatsapp: "5548991513871",
  whatsappVisivel: "(48) 99151-3871",
  email: "cafevojuca@gmail.com",
  instagram: "cafevojuca",
  mapaLat: -22.2098652,
  mapaLng: -45.6187367,
  mapaLink:
    "https://www.google.com/maps/place/S%C3%ADtios+Dois+Coqueiros+e+JR/@-22.2100134,-45.6209657,847m/data=!3m1!1e3!4m6!3m5!1s0x94cba1004ad44a0f:0xbab140c06250648f!8m2!3d-22.2098652!4d-45.6187367!16s%2Fg%2F11n3zp72d7",
  safra: "2026 / 2027",
  tcc: {
    titulo:
      "O papel da commodity café no contexto das exportações atuais do Brasil e a importância da agricultura familiar neste cenário",
    link: "https://repositorio.ufsc.br/bitstream/handle/123456789/274276/Monografia%20-%20Jo%C3%A3o%20Henrique%20Pinto%20-%20V.%20Final%20%281%29.pdf?sequence=1",
  },
};

export function zap(mensagem: string) {
  return `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export type Moagem = "grao" | "moido";

/** Cor da tinta do rótulo, uma por linha de café. */
export type CorRotulo = "vinho" | "verde" | "tinta" | "marrom";

/**
 * A tinta de cada linha, medida na própria arte dos rótulos.
 *
 * Os valores saíram do pixel: o vermelho dos Heranças é #670400 no arquivo, o
 * verde oliva do Vô Juca é #182c00. Como tinta sobre papel eles são quase
 * pretos; como letra na tela, nessa escuridão ninguém enxergaria que há cor
 * ali. Então o que se manteve foi o tom, e a luminosidade subiu até a letra
 * mostrar de que cor ela é sem perder o contraste com o creme da página.
 */
export const TINTA_ROTULO: Record<CorRotulo, string> = {
  verde: "#4a562c",
  vinho: "#761c14",
  marrom: "#6a4224",
  tinta: "#2c2017",
};

export type Cafe = {
  id: string;
  nome: string;
  /** nome-base dos arquivos da vitrine em /public/vitrine (pacote, rótulo e verso) */
  banner: string;
  /**
   * O nome do produto na planilha de controle, que não é o nome do rótulo.
   * Lá os Heranças são "Heranças 2SL" e "Heranças 24/137", sem os espaços que
   * o rótulo usa, e o item é essa palavra mais a moagem. Como é uma chave de
   * busca, ela precisa bater letra por letra: escrever o nome bonito aqui faria
   * o pedido cair na planilha sem preço e sem custo.
   */
  planilha: string;
  /** cultivar impresso sob o nome, quando a linha tem mais de um lote */
  lote?: string;
  /** tarja do canto superior direito do rótulo */
  tarja: string;
  /** a palavra que resume o café, na faixa em cima do pacote da prateleira */
  destaque: string;
  /** uma linha miúda sob a faixa, quando há algo a avisar (o lote anterior) */
  aviso?: string;
  /** linhas de qualificação acima do nome */
  qualificacao: string[];
  /** frase em itálico sob o nome */
  chamada: string;
  notas: string[];
  /**
   * A ficha técnica exatamente como está impressa no rótulo, na ordem de
   * leitura: esquerda e direita, linha a linha. É ela que vira os seis botões
   * sobre a arte, então precisa bater com o que a pessoa vê — já esteve
   * diferente (o Reserva dizia "Seleção" onde a arte diz "Categoria").
   */
  fichas: { rotulo: string; valor: string; /** o que só vale para este café, somado à explicação geral */ sobre?: string }[];
  /** 1 a 5 */
  intensidade: number;
  gramas: number;
  /** como o café é entregue, impresso no pé do rótulo */
  formato: string;
  cor: CorRotulo;
  descricao: string;
  /** null nos dois quando o preço ainda não foi fechado */
  preco: { grao: number | null; moido: number | null };
  /**
   * O desconto deste café, quando não é o da promoção geral (PROMO.pct):
   * o Minas Santa tem o dele. Zero quer dizer preço de tabela.
   */
  desconto?: number;
  /**
   * As moagens que acabaram.
   *
   * O café continua no site, com o rótulo e a ficha: sumir com ele faria
   * quem já conhece achar que a linha saiu de linha. O que muda é que
   * aquela moagem não entra no carrinho enquanto não voltar.
   */
  esgotado?: Moagem[];
};

export const CAFES: Cafe[] = [
  {
    id: "minas-santa",
    planilha: "Minas Santa lote 3",
    nome: "Minas Santa",
    banner: "minassanta",
    tarja: "Para o dia a dia",
    destaque: "Custo-benefício",
    qualificacao: ["Café da nossa lavoura · 100% arábica", "Lote 2611 · Torra média"],
    chamada: "Para o dia a dia, sem abrir mão da qualidade",
    notas: ["Açúcar mascavo", "Encorpado", "Intenso"],
    fichas: [
      { rotulo: "Tipo", valor: "Bica corrida" },
      { rotulo: "Moagem", valor: "Média" },
      { rotulo: "Torra", valor: "Média" },
      { rotulo: "Altitude", valor: "952 m" },
      { rotulo: "Variedade", valor: "Mundo Novo" },
      { rotulo: "Processo", valor: "Natural" },
      { rotulo: "Safra", valor: "2026/2027" },
      { rotulo: "Torrado em", valor: "25/11/2026" },
    ],
    intensidade: 4,
    gramas: 500,
    formato: "Torrado e moído · moagem média",
    cor: "tinta",
    descricao:
      "O café de todo dia para quem se importa com o que bebe. Não tenta ser um especial: entrega corpo, sabor firme e uma doçura que aparece no final, com origem conhecida e preço justo. Para a garrafa térmica da manhã, o cafezinho depois do almoço e a visita que chega sem avisar.",
    preco: { grao: null, moido: 55.0 },
    desconto: 0,
  },
  {
    id: "cafe-vo-juca",
    planilha: "Café Vô Juca lote 2",
    nome: "Café Vô Juca",
    banner: "vojuca",
    tarja: "Seleção especial",
    destaque: "Carro-chefe",
    qualificacao: ["Café especial · 100% arábica", "Lote 2611 · Torra média"],
    chamada: "Para os momentos que pedem algo a mais",
    notas: ["Chocolate ao leite", "Melaço", "Adocicado"],
    fichas: [
      { rotulo: "Pontuação", valor: "81 pts", sobre: "A nota deste lote é a avaliação do próprio produtor." },
      { rotulo: "Peneira", valor: "15 +" },
      { rotulo: "Torra", valor: "Média" },
      { rotulo: "Altitude", valor: "952 m" },
      { rotulo: "Variedade", valor: "Mundo Novo" },
      { rotulo: "Processo", valor: "Natural" },
      { rotulo: "Safra", valor: "2026/2027" },
      { rotulo: "Torrado em", valor: "25/11/2026" },
    ],
    intensidade: 3,
    gramas: 300,
    formato: "Torrado em grãos · também moído",
    cor: "verde",
    descricao:
      "O café da casa. Especial de verdade, com grãos da peneira 15 e uma xícara suave, doce e redonda, mas sem cerimônia: é o café que a gente serve quando quer que o momento seja um pouco melhor. Leva o nome do bisavô, que deu nome à marca.",
    preco: { grao: 47.9, moido: 48.9 },
    desconto: 0,
  },
  {
    id: "reserva-998",
    planilha: "Reserva 998 lote 2",
    nome: "Reserva 998",
    banner: "reserva998",
    tarja: "Edição limitada",
    destaque: "Edição limitada",
    qualificacao: ["Café especial · 100% arábica", "Lote 2611 · Torra média"],
    chamada: "Para pessoas e momentos especiais",
    notas: ["Frutas cítricas e amarelas", "Damasco", "Suave"],
    fichas: [
      { rotulo: "Pontuação", valor: "83,81 pts", sobre: "Esta nota foi dada no VIII Cupping de Cafés Especiais ATeG Café+Forte, uma prova às cegas entre cafés de produtores do programa." },
      { rotulo: "Peneira", valor: "17 +" },
      { rotulo: "Torra", valor: "Média" },
      { rotulo: "Altitude", valor: "952 m" },
      { rotulo: "Variedade", valor: "Mundo Novo" },
      { rotulo: "Processo", valor: "Natural" },
      { rotulo: "Safra", valor: "2026/2027" },
      { rotulo: "Torrado em", valor: "25/11/2026" },
    ],
    intensidade: 2.5,
    gramas: 300,
    formato: "Torrado em grãos · também moído",
    cor: "marrom",
    descricao:
      "O que a lavoura tem de mais bonito: só os grãos da peneira 17 para cima, graúdos e uniformes a ponto de a diferença aparecer quando você abre o pacote. Na boca, um café delicado, com acidez de frutas e final suave. Para quem faz questão dos detalhes, e um presente que diz muito sobre quem dá.",
    /* R$ 194,67 e R$ 198,00 o QUILO; o campo é o preço do pacote, de 300 g */
    preco: { grao: 58.4, moido: 59.4 },
    desconto: 0,
  },
  {
    id: "herancas-2sl",
    planilha: "Heranças 2SL",
    nome: "Heranças",
    lote: "2 SL",
    banner: "herancas_2sl",
    tarja: "Coleção limitada",
    destaque: "Edição limitada",
    aviso: "Lote anterior",
    qualificacao: ["Café especial · Microlote", "100% arábica · Colheita manual"],
    chamada: "Coleção limitada de uma experiência sensorial única",
    notas: ["Mel", "Floral", "Capim-limão"],
    fichas: [
      { rotulo: "Espécie", valor: "100% arábica" },
      { rotulo: "Pontuação SCA", valor: "84 pontos +" },
      { rotulo: "Peneira", valor: "16 +" },
      { rotulo: "Variedade", valor: "Catucaí Amarelo" },
      { rotulo: "Torra", valor: "Média" },
      { rotulo: "Altitude", valor: "998 m" },
    ],
    intensidade: 3,
    gramas: 300,
    formato: "Torrado em grãos",
    cor: "vinho",
    descricao:
      "Notas florais e aroma de mel, com sabor de mel e capim-limão. Corpo licoroso, acidez cítrica e finalização longa e doce. Microlote de Catucaí 2SL colhido à mão.",
    preco: { grao: 49.8, moido: 52.2 },
    esgotado: ["moido"],
  },
  {
    id: "herancas-24-137",
    planilha: "Heranças 24/137",
    nome: "Heranças",
    lote: "24 / 137",
    banner: "herancas_24137",
    tarja: "Coleção limitada",
    destaque: "Edição limitada",
    aviso: "Lote anterior",
    qualificacao: ["Café especial · Microlote", "100% arábica · Colheita manual"],
    chamada: "Coleção limitada de uma experiência sensorial única",
    notas: ["Floral", "Frutas amarelas", "Pêssego em calda"],
    fichas: [
      { rotulo: "Espécie", valor: "100% arábica" },
      { rotulo: "Pontuação SCA", valor: "84 pontos +" },
      { rotulo: "Peneira", valor: "16 +" },
      { rotulo: "Variedade", valor: "Catucaí Amarelo" },
      { rotulo: "Torra", valor: "Média" },
      { rotulo: "Altitude", valor: "998 m" },
    ],
    intensidade: 3,
    gramas: 300,
    formato: "Torrado em grãos",
    cor: "vinho",
    descricao:
      "Notas florais e aroma de frutas cítricas, com sabor de frutas amarelas e pêssego em calda. Corpo encorpado, acidez cítrica e finalização longa e doce. Microlote de Catucaí 24-137.",
    preco: { grao: 49.8, moido: 52.2 },
    esgotado: ["moido"],
  },
];

/** o café acabou naquela moagem? */
export const estaEsgotado = (c: Cafe, m: Moagem) => !!c.esgotado?.includes(m);

/** acabou em todas as moagens que existem para este café */
export const esgotadoDeVez = (c: Cafe) =>
  (["grao", "moido"] as Moagem[])
    .filter((m) => c.preco[m] !== null)
    .every((m) => estaEsgotado(c, m));

/**
 * A história em três capítulos: como a ideia nasceu, de onde vem o apelido e
 * como a empresa funciona hoje. Quem ler só as três frases grandes sai com a
 * história inteira; o resto é para quem quiser.
 */
export const MARCOS = [
  { ano: "1887", titulo: "Nasce o Juca", texto: "Em Santa Rita do Sapucaí." },
  { ano: "Início do séc. XX", titulo: "Planta café", texto: "Junta terra no Sul de Minas." },
  { ano: "1976", titulo: "Morre aos 88", texto: "O café fica. O apelido some." },
  { ano: "2002", titulo: "Nasce o bisneto", texto: "Cento e quinze anos depois." },
  { ano: "Hoje", titulo: "O apelido volta", texto: "Pelos amigos, por acaso." },
];

/** quem faz o quê, hoje */
export const DUPLA = [
  {
    nome: "João Henrique · Juca",
    foto: "joaoHenrique",
    papel: "Daqui para fora",
    texto:
      "Economista de formação e vendedor de café por escolha. Idealizei a marca, desenhei o rótulo, escrevi este site e cuido das vendas. Na infância, meu irmão Pedro já me chamava de Juca. Na adolescência, os amigos adotaram o apelido, sem imaginar que, muito antes de mim, já havia existido outro Juca na família. O nome ficou, atravessando gerações e ganhando uma nova história. Se você mandar mensagem, quem lê sou eu.",
  },
  {
    nome: "Fernandinho",
    foto: "fernandinho",
    papel: "Do pé à torra",
    texto:
      "Farmacêutico de formação, aprendeu café com o pai e ficou na lavoura. Cuida dos nove talhões, conduz a colheita, a secagem e a torra, e assina a classificação: é classificador e degustador de café com certificado. O que chega na sua xícara passou pela mesa dele.",
  },
];

export const ETAPAS = [
  {
    n: "01",
    nome: "Colheita",
    chamada: "Na mão, pé por pé",
    texto:
      "A colheita é manual, sem máquina. Alguém olha cada fruto antes de tirar, e só sai o que está no ponto. É mais lento de propósito: quem manda no calendário é a maturação do talhão, não o contrário.",
    resumo: "Sem colheitadeira. Só mão e olho.",
  },
  {
    n: "02",
    nome: "Secagem",
    chamada: "No terreiro, ao sol",
    texto:
      "Do pé, o café vai direto para o terreiro. Espalhado fino e revirado ao longo do dia, perde umidade devagar e por igual. Secar rápido demais estraga; secar torto deixa metade do lote fora do padrão.",
    resumo: "É aqui que o lote ganha ou perde o padrão.",
  },
  {
    n: "03",
    nome: "Seleção",
    chamada: "Peneira, prova e nota",
    texto:
      "Esta é a etapa que separa café de café especial. Primeiro a peneira, que classifica o grão por tamanho. Depois a prova: o café é torrado em amostra, moído e provado na mesa, gole a gole, para receber nota e perfil. É daí que sai o que vira Heranças e o que vira Minas Santa.",
    resumo: "Quem prova é classificador e degustador com certificado.",
  },
  {
    n: "04",
    nome: "Torra",
    chamada: "Numa máquina do tempo dele",
    texto:
      "Feita à mão, numa torradeira do começo do século 20. Não é a máquina que o Juca usou, mas é da época dele, e funciona do mesmo jeito: sem programa automático, alguém acompanha, escuta e decide a hora de tirar. O padrão da casa é a torra média, que é onde este café abre mais aroma sem perder o corpo.",
    resumo: "Ponto escolhido no olho e no ouvido, não no botão.",
  },
  {
    n: "05",
    nome: "Moagem",
    chamada: "Só na hora de enviar",
    texto:
      "O café só é moído quando o seu pedido está saindo. Grão moído perde aroma em dias, então não faz sentido moer antes e deixar parado na prateleira.",
    resumo: "É por isso que o pó chega mais fresco.",
  },
];

/**
 * A promoção em vigor.
 *
 * Enquanto ela roda, os descontos de primeira compra e de volume saem: dois
 * abatimentos somados viram conta, e conta a pessoa não faz na cabeça. Um
 * número só, grande, em tudo.
 */
export const PROMO = {
  pct: 0.3,
  rotulo: "30% off",
  /* sem data inventada: o que se promete é que acaba, não quando */
  prazo: "por tempo limitado",
  /* desde o lote 2 o desconto ficou só nos Heranças, até acabarem; os
     outros cafés estão a preço cheio */
  chamada: "30% de desconto nos Heranças",
  ressalva: "Vale até acabar o estoque. Os outros cafés estão com preço cheio.",
  /* o nome da linha do desconto no pedido */
  linha: "Desconto nos Heranças",
};

/** o desconto que vale para este café: o dele, ou o da promoção geral */
export function descontoDe(c: { desconto?: number }) {
  return c.desconto ?? PROMO.pct;
}

/** "30% off", "15% off" */
export const rotuloDesconto = (pct: number) => `${Math.round(pct * 100)}% off`;

/**
 * As formas de pagamento, escritas uma vez só.
 *
 * Aparecem no pedido e na assinatura, e é o tipo de frase que, repetida à
 * mão em dois lugares, um dia diverge.
 */
export const PAGAMENTO = {
  frase: "Pix, dinheiro, cartão de crédito ou cripto",
  curto: "Pix, dinheiro, cartão ou cripto",
};

/**
 * O preço já com a promoção aplicada.
 *
 * Em centavos inteiros, e não em reais com vírgula: somar float de dinheiro
 * é como a conta do pedido passou a não fechar com a soma dos itens. Aqui o
 * arredondamento acontece uma vez, num lugar só.
 */
export function centavos(v: number) {
  return Math.round(v * 100);
}

export function comDesconto(v: number, pct: number) {
  if (!pct) return v;
  return Math.round(centavos(v) * (1 - pct)) / 100;
}

/** os links do cabeçalho, na ordem da página */
export const MENU = [
  { href: "#cafes", rotulo: "Cafés" },
  { href: "#precos", rotulo: "Pedido" },
  { href: "#empresas", rotulo: "Assinatura" },
  { href: "#processo", rotulo: "Processo" },
  { href: "#sobre", rotulo: "Sobre nós" },
  { href: "#origem", rotulo: "A terra" },
  { href: "#contato", rotulo: "Contato" },
];


export function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Preço por quilo — os pacotes têm pesos diferentes, então o peso entra na conta. */
export function porQuilo(preco: number, gramas: number) {
  return ((preco * 1000) / gramas).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * O Vô Juca de bolso: amostras de 20 g, uma de cada linha, no saquinho de
 * papel. É café de porção individual, não é drip: não vem filtro. Os preços
 * são do saquinho; não entram na promoção dos Heranças.
 */
export type Saquinho = {
  id: string;
  nome: string;
  moagem: Moagem;
  preco: number;
  frase: string;
  /* a tinta do saquinho, para o nome e o contador */
  cor: string;
  imagem: string;
  /* o item na aba Produtos da planilha */
  planilha: string;
};

export const BOLSO = {
  nome: "Vô Juca de bolso",
  gramas: 20,
  /* 20 g na proporção de coado (1 g para 15 ml) dá uns 300 ml */
  rende: "umas duas xícaras de coado",
  saquinhos: [
    {
      id: "bolso-minas-santa",
      nome: "Minas Santa",
      moagem: "moido",
      preco: 3.4,
      frase: "Para o dia a dia, sem abrir mão da qualidade",
      cor: "#3a2a20",
      imagem: "/vitrine/bolso_minassanta.webp",
      planilha: "Amostra Minas Santa 20 g",
    },
    {
      id: "bolso-vo-juca",
      nome: "Vô Juca",
      moagem: "moido",
      preco: 3.9,
      frase: "Para os momentos que pedem algo a mais",
      cor: "#55702c",
      imagem: "/vitrine/bolso_vojuca.webp",
      planilha: "Amostra Vô Juca 20 g",
    },
    {
      id: "bolso-reserva-998",
      nome: "Reserva 998",
      moagem: "grao",
      preco: 5.9,
      frase: "Para pessoas e momentos especiais",
      cor: "#8a5a2e",
      imagem: "/vitrine/bolso_reserva998.webp",
      planilha: "Amostra Reserva 998 20 g",
    },
  ] as Saquinho[],
};
