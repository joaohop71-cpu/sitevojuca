import { useId } from "react";
import type { MouseEvent } from "react";
import { BOLSO, brl, centavos } from "@/dados";
import type { Saquinho } from "@/dados";
import { ajustar, useCarrinho } from "@/carrinho";
import { voarAtePedido } from "@/voo";
import { Botao, Contador } from "./base";

/**
 * O Vô Juca de bolso: os três saquinhos de 20 g pendurados num varal, cada um
 * preso por um prendedor de madeira e com a etiqueta de preço logo abaixo.
 * É a porta de entrada para quem ainda não conhece o café. São amostras de
 * porção individual: só o café, sem filtro.
 */
const TRES = BOLSO.saquinhos.reduce((s, q) => s + centavos(q.preco), 0) / 100;

/**
 * O prendedor de roupa, visto de lado: as duas pernas de madeira que se
 * fecham embaixo na boca do saquinho, o furo do eixo e a mola de arame
 * enrolada por fora. Desenhado em SVG para ficar nítido em qualquer tela.
 */
function Prendedor() {
  const id = useId().replace(/:/g, "");
  const m = `m${id}`;
  const a = `a${id}`;
  return (
    <svg className="bolso-prendedor" viewBox="0 0 18 56" width="18" height="56" aria-hidden="true">
      <defs>
        <linearGradient id={m} x1="0" x2="1">
          <stop offset="0" stopColor="#a8773f" />
          <stop offset="0.3" stopColor="#e2b882" />
          <stop offset="1" stopColor="#94642f" />
        </linearGradient>
        <linearGradient id={a} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f1ea" />
          <stop offset="1" stopColor="#7d786f" />
        </linearGradient>
      </defs>
      {/* sombra no saquinho */}
      <path d="M3 4 L16 3 L13 57 L6 57 Z" fill="rgba(20,12,6,0.25)" />
      {/* as duas pernas: abertas em cima, encostadas no eixo, o furo de
          pendurar e a boca fechada mordendo o papel */}
      <path
        d="M1.6 2 Q1.6 0.8 2.8 0.8 L7.6 0.8 L8.4 20 L9 24.5 L8.6 34 Q6.8 39 8.6 44 L9 55 L5.6 55 Q4.4 55 4.2 53.8 L2.8 30 L2.6 27.5 Q3.4 24.5 2.6 21.5 L1.6 19 Z"
        fill={`url(#${m})`}
        stroke="#6b4420"
        strokeWidth="0.35"
      />
      <path
        d="M16.4 2 Q16.4 0.8 15.2 0.8 L10.4 0.8 L9.6 20 L9 24.5 L9.4 34 Q11.2 39 9.4 44 L9 55 L12.4 55 Q13.6 55 13.8 53.8 L15.2 30 L15.4 27.5 Q14.6 24.5 15.4 21.5 L16.4 19 Z"
        fill={`url(#${m})`}
        stroke="#6b4420"
        strokeWidth="0.35"
      />
      {/* veio da madeira */}
      <path d="M3.6 3 L4.2 18 M5.8 2.5 L6.6 19 M12.2 2.5 L11.4 19 M14.4 3 L13.8 18 M4.4 31 L5.6 52 M13.6 31 L12.4 52" stroke="#7a4f24" strokeWidth="0.3" opacity="0.4" />
      {/* a mola: a volta do arame no eixo e os braços apoiados por fora */}
      <path d="M6.6 22.6 L2.4 8.6 Q2.2 7.4 3.4 7.2 M11.4 22.6 L15.6 8.6 Q15.8 7.4 14.6 7.2" stroke="#55514a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M6.6 22.6 L2.4 8.6 Q2.2 7.4 3.4 7.2 M11.4 22.6 L15.6 8.6 Q15.8 7.4 14.6 7.2" stroke={`url(#${a})`} strokeWidth="0.7" strokeLinecap="round" fill="none" />
      <circle cx="9" cy="24.5" r="3.3" fill="none" stroke="#55514a" strokeWidth="1.6" />
      <circle cx="9" cy="24.5" r="3.3" fill="none" stroke={`url(#${a})`} strokeWidth="1" />
      <circle cx="9" cy="24.5" r="1.4" fill="#3d2712" />
    </svg>
  );
}

function Pendurado({ s, n }: { s: Saquinho; n: number }) {
  const moagem = s.moagem === "grao" ? "em grão" : "moído";
  return (
    <li className="bolso-item">
      <figure className="bolso-pendurado">
        <Prendedor />
        <img
          src={s.imagem}
          alt={`Saquinho kraft do ${s.nome}: ${s.frase.toLowerCase()}, café ${moagem}, ${BOLSO.gramas} g`}
          width={440}
          height={695}
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="bolso-etq">
        <b className="bolso-etq-nome" style={{ color: s.cor }}>{s.nome}</b>
        <span className="bolso-etq-tipo">
          {moagem} · {BOLSO.gramas} g
        </span>
        {s.moagem === "grao" && <span className="bolso-etq-aviso">precisa de moedor</span>}
        <span className="bolso-etq-pe">
          <span className="bolso-etq-preco num">{brl(s.preco)}</span>
          <Contador
            valor={n}
            aoMudar={(d, origem) => {
              if (ajustar(s.id, d) && d > 0) voarAtePedido(origem);
            }}
            rotulo={`${s.nome} de bolso, ${moagem}`}
            cor={s.cor}
          />
        </span>
      </div>
    </li>
  );
}

export default function Bolso() {
  const qtd = useCarrinho();
  const levarOsTres = (e: MouseEvent<HTMLElement>) => {
    let foi = false;
    for (const s of BOLSO.saquinhos) foi = ajustar(s.id, 1) || foi;
    if (foi) voarAtePedido(e.currentTarget);
  };

  return (
    <section className="bolso reveal" aria-labelledby="bolso-titulo">
      <div className="bolso-texto">
        <p className="bolso-sobre">Novidade · amostras de {BOLSO.gramas} g</p>
        <h3 id="bolso-titulo" className="bolso-titulo">
          Vô Juca <em>de bolso</em>
        </h3>
        <p className="bolso-pergunta">Quer provar antes de levar o pacote inteiro?</p>
        <p className="bolso-corpo">
          Uma porção individual de cada café, no saquinho de papel que cabe no bolso da
          camisa. Dá para conhecer as três linhas sem compromisso, levar na viagem ou
          mandar junto de um presente.
        </p>
        <ul className="bolso-fichas">
          <li><b className="num">{BOLSO.gramas} g</b>por saquinho</li>
          <li><b>2 xícaras</b>de coado</li>
          <li><b>Sem filtro</b>use o seu coador</li>
        </ul>
      </div>

      {/* o varal: no celular ele corre de lado, como a prateleira */}
      <div className="bolso-varal-faixa">
        <ul className="bolso-varal">
          {BOLSO.saquinhos.map((s) => (
            <Pendurado key={s.id} s={s} n={qtd[s.id] ?? 0} />
          ))}
        </ul>
      </div>

      <div className="bolso-pe">
        <p className="bolso-nota">
          Não é drip: vem só o café, sem filtro. Passe no seu coador, na prensa ou na
          cafeteira.
        </p>
        <Botao onClick={levarOsTres} tom="claro" carimbo largo>
          Levar os três · {brl(TRES)}
        </Botao>
      </div>
    </section>
  );
}
