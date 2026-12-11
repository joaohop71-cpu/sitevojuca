import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, TouchEvent } from "react";
import { CAFES, PROMO, TINTA_ROTULO, brl, comDesconto, descontoDe, esgotadoDeVez, estaEsgotado, porQuilo, rotuloDesconto } from "@/dados";
import type { Cafe, Moagem } from "@/dados";
import { ajustar, useCarrinho } from "@/carrinho";
import { Contador, Faixa, Rubrica, Visor } from "./base";
import { explicaFicha } from "@/ficha";
import { voarAtePedido } from "@/voo";
import Bolso from "./Bolso";

/**
 * Os cafés numa prateleira de empório.
 *
 * Os cinco pacotes ficam em pé na tábua, cada um com a etiqueta de preço
 * pendurada na frente; tocar num pacote abre embaixo o rótulo inteiro, preso
 * numa prancheta, ao lado de onde se escolhe a moagem e a quantidade.
 *
 * Tudo o que é desenho (pacote, tábua, mãos-francesas, etiqueta, prancheta)
 * vem do ilustrador, no mesmo traço de gravura dos rótulos. Tudo o que muda
 * (preço, estoque, quantidade) é texto vivo por cima, para mudar sem refazer
 * imagem nenhuma.
 */

const V = "/vitrine";

/** nome cheio: as duas Heranças só se distinguem pelo lote */
function nomeCheio(c: Cafe) {
  return c.lote ? `${c.nome} ${c.lote}` : c.nome;
}

function descricaoArte(c: Cafe) {
  return [c.nome, c.lote, "·", c.qualificacao.join(", "), "·", c.notas.join(", "),
    `· ${c.formato}, ${c.gramas} g`].filter(Boolean).join(" ");
}

/* o verso descrito por extenso: os especiais têm o mesmo guia, e o Minas
   Santa, que vai moído, traz receitas de coador e cafeteira */
const ALT_VERSO = {
  especial:
    "Como aproveitar o melhor do seu café: água entre 92 e 96 °C e o café pesado em balança. Coado no filtro, 20 g de moagem média para 300 ml, em 3 a 4 minutos. Prensa francesa, 30 g de moagem grossa para 450 ml, em 4 minutos. Cafeteira italiana, 20 g de moagem média-fina para 140 ml. Guarde em lugar seco e arejado, longe da luz e do calor, e feche bem o pacote; depois de aberto, consuma em até 40 dias.",
  minassanta:
    "Como aproveitar o melhor do seu café: água entre 92 e 96 °C e o café pesado em balança. Coador tradicional, de Melitta ou de pano, com 8 a 10 g de pó para cada 100 ml. Cafeteira elétrica, na mesma proporção, sem fazer grandes volumes de uma vez para não amargar. Cafeteira italiana, 20 g para 140 ml, em fogo baixo ou médio. Guarde em lugar seco e arejado, longe da luz e do calor, e feche bem o pacote; depois de aberto, consuma em até 40 dias.",
};

/* As artes do rótulo saem de dentro dos PDFs da gráfica, no papel do
   designer, sem a sangria; o papel foi levado para o tom do kraft da
   prancheta. O verso é o de tela que o designer fez, com a letra ampliada e
   sem lote, validade e rodapé, assentado sobre o mesmo papel (tirado de todos
   os rótulos da gráfica, onde nenhum tinha tinta); as duas Heranças têm o
   mesmo verso. Cada arte tem uma versão grande (_g), que só baixa quando
   alguém abre o rótulo de perto. */
const versoDe = (c: Cafe) => (c.banner.startsWith("herancas") ? "herancas" : c.banner);

const MOAGENS: Moagem[] = ["grao", "moido"];
const nomeMoagem = (_c: Cafe, m: Moagem) =>
  m === "grao" ? "em grão" : "moído";

/** o preço da etiqueta: a primeira moagem que ainda tem estoque, já com o desconto */
function etiquetaDe(c: Cafe) {
  const comPreco = MOAGENS.filter((m) => c.preco[m] !== null);
  const m = comPreco.find((x) => !estaEsgotado(c, x)) ?? comPreco[0];
  if (!m) return null;
  return {
    valor: comDesconto(c.preco[m]!, descontoDe(c)),
    moagem: nomeMoagem(c, m),
    esgotado: esgotadoDeVez(c),
  };
}

const valorSemCifrao = (v: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** a etiqueta de kraft, com o preço escrito à mão por cima do desenho */
function Etiqueta({ cafe, mexidas }: { cafe: Cafe; mexidas: number }) {
  const e = etiquetaDe(cafe);
  const ref = useRef<HTMLSpanElement>(null);
  /* balança uma vez a cada toque ou passada no pacote dela */
  useEffect(() => {
    const el = ref.current;
    if (!el || mexidas === 0) return;
    el.classList.remove("vt-balancando");
    void el.offsetWidth;
    el.classList.add("vt-balancando");
  }, [mexidas]);
  return (
    <span ref={ref} className="vt-tag">
      <img src={`${V}/etiqueta.webp`} alt="" width={152} height={360} loading="lazy" decoding="async" />
      <span className="vt-tag-txt">
        {!e ? (
          <em>em breve</em>
        ) : e.esgotado ? (
          <>
            <b className="vt-tag-acabou">Sem</b>
            <em>estoque</em>
          </>
        ) : (
          <>
            <small>R$</small>
            <b className="num">{valorSemCifrao(e.valor)}</b>
            {/* em promoção, o desconto escrito na própria etiqueta, em vermelho */}
            {descontoDe(cafe) > 0 && <em className="vt-tag-off">{Math.round(descontoDe(cafe) * 100)}% off</em>}
            <em>{cafe.gramas} g</em>
            <em>{e.moagem}</em>
          </>
        )}
        <i style={{ background: TINTA_ROTULO[cafe.cor] }} />
      </span>
    </span>
  );
}

/**
 * O rótulo de perto, por cima da página: a folha larga, que se lê rolando, e
 * um toque (ou clique) aproxima mais, bem no ponto tocado; outro toque afasta. Enquanto a versão grande baixa, a pequena,
 * que já está na prancheta, fica de fundo.
 */
function VisorRotulo({
  cafe,
  verso,
  aoVirar,
  aoFechar,
}: {
  cafe: Cafe;
  verso: boolean;
  aoVirar: () => void;
  aoFechar: () => void;
}) {
  const [perto, setPerto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const ponto = useRef<{ x: number; y: number } | null>(null);
  const toque = window.matchMedia("(hover: none)").matches;
  /* depois de aproximar, rola até deixar o ponto tocado no meio */
  useLayoutEffect(() => {
    const c = caixa.current;
    const p = ponto.current;
    if (!c || !p) return;
    c.scrollLeft = p.x * c.scrollWidth - c.clientWidth / 2;
    c.scrollTop = p.y * c.scrollHeight - c.clientHeight / 2;
    ponto.current = null;
  }, [perto]);
  const aproximar = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    /* pelo teclado não há ponto: aproxima no meio */
    ponto.current = e.detail === 0 ? { x: 0.5, y: 0.5 } : { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    setPerto((v) => !v);
  };
  const pequena = verso ? `${V}/verso_${versoDe(cafe)}.jpg` : `${V}/rotulo_${cafe.banner}.jpg`;
  return (
    <Visor rotulo={`${verso ? "Verso" : "Rótulo"} do ${nomeCheio(cafe)}`} aoFechar={aoFechar}>
      <div className="vt-visor">
        <div ref={caixa} className="vt-visor-folha" data-perto={perto}>
          <button type="button" className="vt-visor-zoom" onClick={aproximar} aria-pressed={perto} aria-label={perto ? "Afastar" : "Aproximar"}>
            <img
              key={pequena}
              src={verso ? `${V}/verso_${versoDe(cafe)}_g.jpg` : `${V}/rotulo_${cafe.banner}_g.jpg`}
              alt={verso ? ALT_VERSO[cafe.banner === "minassanta" ? "minassanta" : "especial"] : descricaoArte(cafe)}
              width={1180}
              height={2124}
              style={{ backgroundImage: `url("${pequena}")` }}
            />
          </button>
        </div>
        <div className="vt-visor-pe">
          <span className="vt-visor-nome">{nomeCheio(cafe)}</span>
          <button
            type="button"
            className="vt-visor-virar"
            onClick={() => {
              setPerto(false);
              aoVirar();
            }}
          >
            {verso ? "Ver a frente" : "Ver o verso · como preparar"}
          </button>
        </div>
        <p className="vt-visor-dica">
          {perto ? `${toque ? "Toque" : "Clique"} de novo para afastar` : `${toque ? "Toque" : "Clique"} na folha para aproximar`}
        </p>
      </div>
    </Visor>
  );
}

/** uma moagem: o preço, riscado só onde há desconto, e o contador do pedido */
function LinhaPreco({ cafe, m, qtd }: { cafe: Cafe; m: Moagem; qtd: number }) {
  const valor = cafe.preco[m]!;
  const pct = descontoDe(cafe);
  const promo = pct > 0;
  const esgotado = estaEsgotado(cafe, m);
  const cor = TINTA_ROTULO[cafe.cor];
  const chave = `${cafe.id}-${m}`;
  return (
    <div className="vt-linha-preco">
      <div className="min-w-0">
        <div className="ficha text-[12.5px] uppercase tracking-[0.12em] text-[#6f5b44]">
          {nomeMoagem(cafe, m)} · {cafe.gramas} g
          {/* o risco só existe onde há desconto: riscar um preço que continua
              valendo é anunciar uma promoção que não existe */}
          {promo && !esgotado && <span className="num ml-2 line-through">{brl(valor)}</span>}
        </div>
        <div
          className="num leading-none"
          style={{
            fontFamily: "Fraunces, Georgia, serif",
            fontWeight: 600,
            fontSize: 28,
            marginTop: 4,
            color: esgotado ? "#6f5b44" : cor,
            opacity: esgotado ? 0.55 : 1,
          }}
        >
          {brl(comDesconto(valor, pct))}
          {/* o quilo ao lado: os pacotes têm 300 g e 500 g, e é assim que se compara */}
          <span className="ficha mt-1.5 block whitespace-nowrap text-[13px] min-[900px]:ml-2 min-[900px]:mt-0 min-[900px]:inline-block font-normal tracking-normal text-[#6f5b44]">
            {porQuilo(comDesconto(valor, pct), cafe.gramas)}/kg
          </span>
        </div>
      </div>
      {/* sem estoque, no lugar do contador vai a palavra; o preço fica, mais
          apagado, porque aquela moagem volta */}
      {esgotado ? (
        <span
          className="ficha whitespace-nowrap border px-3 py-2 text-[12px] uppercase tracking-[0.12em]"
          style={{ color: "#8c3a20", borderColor: "rgba(140,58,32,0.45)" }}
        >
          Sem estoque
        </span>
      ) : (
        <Contador
          valor={qtd}
          aoMudar={(d, origem) => {
            if (ajustar(chave, d) && d > 0) voarAtePedido(origem);
          }}
          rotulo={`${nomeCheio(cafe)} ${nomeMoagem(cafe, m)}`}
          cor={cor}
        />
      )}
    </div>
  );
}

/** a ficha técnica do rótulo, em texto: cada linha se explica quando tocada */
function FichaTecnica({ cafe }: { cafe: Cafe }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const f = aberta === null ? null : cafe.fichas[aberta];
  return (
    <div className="mt-6">
      <div className="ficha text-[12.5px] uppercase tracking-[0.14em] text-[#6f5b44]">
        Ficha técnica · toque numa linha para entender
      </div>
      <div className="vt-tecnica mt-2">
        {cafe.fichas.map((x, i) => (
          <button
            key={x.rotulo}
            type="button"
            className="vt-tecnica-linha"
            aria-expanded={aberta === i}
            aria-controls={`${cafe.id}-explica`}
            onClick={() => setAberta((a) => (a === i ? null : i))}
          >
            <span>{x.rotulo}</span>
            <i aria-hidden="true" />
            <b style={{ color: TINTA_ROTULO[cafe.cor] }}>{x.valor}</b>
          </button>
        ))}
      </div>
      {f && (
        <p id={`${cafe.id}-explica`} role="note" className="vt-explica">
          <strong>
            {f.rotulo}: {f.valor}.
          </strong>{" "}
          {explicaFicha(f.rotulo, f.valor)}
          {f.sobre && ` ${f.sobre}`}
        </p>
      )}
    </div>
  );
}

/* a prancheta ensaia o arrasto uma vez só por visita */
let jaEnsaiou = false;

/** o rótulo aberto: preso na prancheta, com a compra ao lado */
function Gaveta({
  cafe,
  anterior,
  proximo,
  indice,
  aoIr,
  aoIrPara,
  detalhes,
  aoDetalhes,
}: {
  cafe: Cafe;
  anterior: Cafe;
  proximo: Cafe;
  indice: number;
  aoIr: (d: number) => void;
  aoIrPara: (i: number) => void;
  /* no celular a descrição e a ficha técnica ficam recolhidas atrás de um botão */
  detalhes: boolean;
  aoDetalhes: () => void;
}) {
  const qtd = useCarrinho();
  const cor = TINTA_ROTULO[cafe.cor];
  const [virado, setVirado] = useState(false);
  /* o verso só baixa na primeira vez que alguém vira */
  const [jaVirou, setJaVirou] = useState(false);
  const [perto, setPerto] = useState(false);
  const toque = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  const virar = () => {
    setJaVirou(true);
    setVirado((v) => !v);
  };

  /* os rótulos dos vizinhos já baixam agora: quando a pessoa passar para o
     lado, a folha entra pronta, sem piscar vazia */
  useEffect(() => {
    for (const c of [anterior, proximo]) {
      const img = new Image();
      img.src = `${V}/rotulo_${c.banner}.jpg`;
    }
  }, [anterior, proximo]);

  /* No celular não há setas sobre a prancheta: na primeira vez que ela
     aparece inteira na tela, ela ensaia o gesto, indo de leve para o lado e
     voltando, com duas setinhas que somem logo. Uma vez por visita. */
  const palco = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = palco.current;
    if (!el || jaEnsaiou || !toque || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || jaEnsaiou) return;
        jaEnsaiou = true;
        obs.disconnect();
        el.classList.add("vt-ensaio");
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [toque]);

  /* arrastar a prancheta para o lado troca de café, como folhear: só conta
     o gesto mais horizontal que vertical, para não brigar com a rolagem */
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const tocou = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    inicio.current = { x: t.clientX, y: t.clientY };
  };
  const soltou = (e: TouchEvent<HTMLDivElement>) => {
    const i = inicio.current;
    inicio.current = null;
    if (!i) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - i.x;
    const dy = t.clientY - i.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) aoIr(dx < 0 ? 1 : -1);
  };

  return (
    <div className="vt-gaveta">
      <button type="button" className="vt-seta vt-seta-esq" onClick={() => aoIr(-1)} aria-label={`Café anterior: ${nomeCheio(anterior)}`} data-print-hide>
        <svg viewBox="0 0 12 32" aria-hidden="true"><path d="M10 2 2 16l8 14" /></svg>
      </button>
      <button type="button" className="vt-seta vt-seta-dir" onClick={() => aoIr(1)} aria-label={`Próximo café: ${nomeCheio(proximo)}`} data-print-hide>
        <svg viewBox="0 0 12 32" aria-hidden="true"><path d="m2 2 8 14-8 14" /></svg>
      </button>
      <div>
        {/* só a folha vira: a tábua e o grampo ficam parados, e o grampo
            continua por cima da folha enquanto ela gira */}
        <div ref={palco} className="vt-palco" onTouchStart={tocou} onTouchEnd={soltou}>
          <span className="vt-ensaio-setas" aria-hidden="true">
            <svg viewBox="0 0 12 32"><path d="M10 2 2 16l8 14" /></svg>
            <svg viewBox="0 0 12 32"><path d="m2 2 8 14-8 14" /></svg>
          </span>
          <div className="vt-prancheta">
            <img className="vt-prancheta-tabua" src={`${V}/prancheta.webp`} alt="" width={760} height={1260} decoding="async" />
            <div className="vt-papel">
              <div className="vt-virador" data-virado={virado}>
                <div className="vt-lado" inert={virado}>
                  <div className="vt-folha">
                    <img
                      src={`${V}/rotulo_${cafe.banner}.jpg`}
                      alt={descricaoArte(cafe)}
                      width={760}
                      height={1368}
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="vt-lado vt-costas" inert={!virado}>
                  <div className="vt-folha">
                    {jaVirou && (
                      <img
                        src={`${V}/verso_${versoDe(cafe)}.jpg`}
                        alt={ALT_VERSO[cafe.banner === "minassanta" ? "minassanta" : "especial"]}
                        width={760}
                        height={1368}
                        decoding="async"
                      />
                    )}
                  </div>
                </div>
              </div>
              {/* a folha inteira abre o rótulo de perto, do lado que estiver virado */}
              <button
                type="button"
                className="vt-ampliar"
                onClick={() => setPerto(true)}
                aria-label={`Ver ${virado ? "o verso" : "o rótulo"} do ${nomeCheio(cafe)} de perto`}
                data-print-hide
              />
            </div>
            <img className="vt-grampo" src={`${V}/grampo.webp`} alt="" width={760} height={1260} decoding="async" />
            {/* o botão do verso mora na própria prancheta, no vão entre o pé
                da folha e a borda da tábua: perto do que ele vira */}
            <button type="button" className="vt-virar" onClick={virar} aria-pressed={virado} data-print-hide>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {virado ? "Ver a frente" : "Ver o verso · como preparar"}
            </button>
          </div>
        </div>
        {/* onde se está entre os cafés: um traço por café, o de agora cheio */}
        <div className="vt-pontos" data-print-hide>
          {CAFES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={nomeCheio(c)}
              aria-current={i === indice || undefined}
              onClick={() => aoIrPara(i)}
              style={{ "--cor": TINTA_ROTULO[c.cor] } as CSSProperties}
            />
          ))}
        </div>
        <p className="vt-aviso" data-print-hide>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {toque ? "Toque para ler de perto · arraste para trocar de café" : "Para ler de perto, clique no rótulo"}
        </p>
        {perto && <VisorRotulo cafe={cafe} verso={virado} aoVirar={virar} aoFechar={() => setPerto(false)} />}
      </div>

      <div className="vt-compra min-w-0">
        <div className="ficha text-[12.5px] font-bold uppercase tracking-[0.16em]" style={{ color: cor }}>
          {cafe.tarja}
        </div>
        {/* o nome como está no rótulo: em caixa alta, na tinta da linha */}
        <h3
          className="mt-1 text-[clamp(28px,3.4vw,36px)] uppercase leading-tight tracking-[0.02em]"
          style={{ color: cor }}
        >
          {cafe.nome}
          {cafe.lote && <span className="ml-2 text-[0.62em] font-medium opacity-80">{cafe.lote}</span>}
        </h3>
        {/* as notas como saem impressas no rótulo: uma linha só, na tinta do
            café, separadas pelo losango do carimbo */}
        <ul className="vt-notas mt-3" style={{ color: cor }} aria-label="Notas de sabor">
          {cafe.notas.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <p className="vt-desc mt-3 max-w-[48ch] text-[16px] leading-relaxed text-[#5c4635]">{cafe.descricao}</p>

        <button
          type="button"
          className="vt-mais-botao"
          aria-expanded={detalhes}
          aria-controls={`${cafe.id}-mais`}
          onClick={aoDetalhes}
          style={{ color: cor }}
        >
          {detalhes ? "Fechar" : "Sobre o café e ficha técnica"}
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 4.5 6 8.5l4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div id={`${cafe.id}-mais`} className="vt-mais" data-aberto={detalhes || undefined}>
          <p className="vt-desc-cel mt-4 text-[16px] leading-relaxed text-[#5c4635]">{cafe.descricao}</p>
          <FichaTecnica cafe={cafe} />
        </div>

        <div className="vt-preco-titulo ficha mt-5 text-[12.5px] uppercase tracking-[0.14em]" style={{ color: cor }}>
          {esgotadoDeVez(cafe)
            ? "Sem estoque no momento"
            : descontoDe(cafe) > 0
            ? `${rotuloDesconto(descontoDe(cafe))} · ${PROMO.prazo}`
            : "Preço de tabela"}
        </div>
        <div className="mt-2 grid gap-3">
          {cafe.preco.grao === null && cafe.preco.moido === null ? (
            <p className="ficha text-[15px] text-[#6b4526]">Lote novo, preço sendo fechado. Pergunte no WhatsApp.</p>
          ) : (
            MOAGENS.filter((m) => cafe.preco[m] !== null).map((m) => (
              <LinhaPreco key={m} cafe={cafe} m={m} qtd={qtd[`${cafe.id}-${m}`] ?? 0} />
            ))
          )}
        </div>

      </div>
    </div>
  );
}

/**
 * O que acabou, dito pelos dados e não à mão.
 *
 * Quando as duas moagens de um café acabam, ele entra uma vez só, pelo nome:
 * "Café Vô Juca em grão e Café Vô Juca moído" é a mesma notícia dita duas
 * vezes. E a lista se fecha com "e", como se escreve em português, não com o
 * "e" entre todos os itens.
 */
const SEM_ESTOQUE = CAFES.filter((c) => c.esgotado?.length).map((c) =>
  esgotadoDeVez(c)
    ? nomeCheio(c)
    : `${nomeCheio(c)} ${c.esgotado![0] === "grao" ? "em grão" : "moído"}`
);

const emLista = (xs: string[]) =>
  xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`;

export default function Cafes() {
  /* a gaveta já abre no primeiro café, mas nenhum pacote sai da fileira até
     a pessoa escolher: a prateleira começa simétrica */
  /* a prateleira vai do café de todo dia aos microlotes, mas a gaveta abre
     no carro-chefe */
  const [escolhido, setEscolhido] = useState(() => Math.max(0, CAFES.findIndex((c) => c.id === "cafe-vo-juca")));
  /* de que lado o café novo entra: 1 pela direita, -1 pela esquerda, 0 só aparece */
  const [lado, setLado] = useState(0);
  /* aberto ou fechado, vale para todos os cafés enquanto a pessoa folheia */
  const [detalhes, setDetalhes] = useState(false);
  const estante = useRef<HTMLDivElement>(null);
  const [marcado, setMarcado] = useState(false);
  const [mexidas, setMexidas] = useState<number[]>(() => CAFES.map(() => 0));
  const gaveta = useRef<HTMLDivElement>(null);

  const mexe = (i: number) => setMexidas((b) => b.map((n, k) => (k === i ? n + 1 : n)));
  const escolher = (i: number) => {
    setLado(i === escolhido ? 0 : i > escolhido ? 1 : -1);
    setEscolhido(i);
    setMarcado(true);
    mexe(i);
    /* no celular a gaveta fica abaixo da dobra: leva até ela */
    window.requestAnimationFrame(() => {
      const g = gaveta.current;
      if (!g) return;
      const r = g.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6) {
        g.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    });
  };
  const cafe = CAFES[escolhido];
  const n = CAFES.length;

  /* pelas setas ou pelo arrasto: troca o café sem sair da gaveta, e a
     prateleira de cima acompanha, com o pacote certo erguido */
  const ir = (d: number) => irPara((escolhido + d + n) % n, d);
  const irPara = (i: number, d = i > escolhido ? 1 : -1) => {
    if (i === escolhido) return;
    setLado(d);
    setEscolhido(i);
    setMarcado(true);
    mexe(i);
    const e = estante.current;
    const pac = document.getElementById(CAFES[i].id);
    if (e && pac && e.scrollWidth > e.clientWidth) {
      e.scrollTo({ left: pac.offsetLeft - (e.clientWidth - pac.offsetWidth) / 2, behavior: "smooth" });
    }
  };

  return (
    <Faixa id="cafes" className="py-10 sm:py-12">
      <Rubrica>Os cafés</Rubrica>

      <div className="abertura reveal mt-6">
        <h2 className="max-w-[22ch] text-[clamp(30px,4.4vw,52px)]">
          Cinco rótulos, uma lavoura só
        </h2>
        <p className="mt-4 max-w-[58ch] text-[#5c4635]">
          Tudo da mesma lavoura. O que muda é a variedade e a peneira, que separa o
          grão pelo tamanho. Toque num pacote para abrir o rótulo.
        </p>
      </div>

      {/* o selo da promoção vive aqui, junto do preço */}
      <div
        className="reveal mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-5 py-4 text-center"
        style={{ background: "#8c3a20", color: "#f7efe0" }}
      >
        <span
          className="num text-[clamp(28px,4.4vw,40px)] leading-none"
          style={{
            fontFamily: "Fraunces, Georgia, serif",
            fontVariationSettings: '"SOFT" 15, "WONK" 1, "opsz" 48',
            fontWeight: 600,
          }}
        >
          {PROMO.rotulo}
        </span>
        <span className="ficha text-[14.5px] uppercase tracking-[0.14em]">
          nos Heranças, até acabar · já aplicado abaixo
        </span>
      </div>

      {/* o aviso de estoque sai da própria lista de cafés; sem nada esgotado,
          a linha não existe */}
      {SEM_ESTOQUE.length > 0 && (
        <p className="ficha reveal mt-4 text-center text-[14.5px] leading-relaxed text-[#6b4526]">
          Sem estoque no momento: {emLista(SEM_ESTOQUE)}. {SEM_ESTOQUE.length > 1 ? "Voltam" : "Volta"}{" "}
          assim que sair o próximo lote; o resto está disponível.
        </p>
      )}

      {/* ————— a prateleira ————— */}
      <div ref={estante} className="vt-estante">
        <div className="vt-estante-in">
          <div className="vt-fileira" data-escolheu={marcado || undefined}>
            {CAFES.map((c, i) => (
              <button
                key={c.id}
                id={c.id}
                type="button"
                className="vt-pac"
                aria-pressed={marcado && i === escolhido}
                aria-label={`Abrir o rótulo do ${nomeCheio(c)}: ${[c.destaque, c.aviso].filter(Boolean).join(", ").toLowerCase()}`}
                onClick={() => escolher(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") mexe(i);
                }}
                style={{ scrollMarginTop: 96 }}
              >
                {/* a faixa que resume o café, presa em cima do pacote: sobe junto
                    quando ele é escolhido */}
                <span className="vt-faixa" aria-hidden="true">
                  <b style={{ background: TINTA_ROTULO[c.cor] }}>{c.destaque}</b>
                  {c.aviso && <em>{c.aviso}</em>}
                </span>
                <img src={`${V}/pacote_${c.banner}.webp`} alt="" width={360} height={540} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          <div className="vt-prateleira" aria-hidden="true">
            <div className="vt-tabua" />
            <img className="vt-mao vt-m1" src={`${V}/mao0.webp`} alt="" width={171} height={230} loading="lazy" />
            <img className="vt-mao vt-m2" src={`${V}/mao1.webp`} alt="" width={170} height={230} loading="lazy" />
          </div>
          {/* a etiqueta repete o preço que o pacote ao lado já diz no painel;
              para quem usa leitor de tela, é o botão do pacote que conta */}
          <div className="vt-etiquetas" aria-hidden="true">
            {CAFES.map((c, i) => (
              <div key={c.id} className="vt-etq" onClick={() => escolher(i)}>
                <Etiqueta cafe={c} mexidas={mexidas[i]} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ————— o rótulo aberto ————— */}
      <div ref={gaveta} className="vt-gaveta-moldura reveal" style={{ scrollMarginTop: 90 }}>
        <div key={cafe.id} className="vt-troca" data-lado={lado}>
          <Gaveta
            cafe={cafe}
            anterior={CAFES[(escolhido - 1 + n) % n]}
            proximo={CAFES[(escolhido + 1) % n]}
            indice={escolhido}
            aoIr={ir}
            aoIrPara={irPara}
            detalhes={detalhes}
            aoDetalhes={() => setDetalhes((d) => !d)}
          />
        </div>
      </div>

      {/* ————— a porção de 20 g, pendurada no varal ————— */}
      <Bolso />
    </Faixa>
  );
}
