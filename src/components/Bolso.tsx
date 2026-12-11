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

function Pendurado({ s, n }: { s: Saquinho; n: number }) {
  const moagem = s.moagem === "grao" ? "em grão" : "moído";
  return (
    <li className="bolso-item">
      <figure className="bolso-pendurado">
        <span className="bolso-prendedor" aria-hidden="true" />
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
