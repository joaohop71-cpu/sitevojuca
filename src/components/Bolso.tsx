import { BOLSO, brl, zap } from "@/dados";
import { Botao } from "./base";

/**
 * O Vô Juca de bolso: o saquinho de 20 g pendurado num varal, preso por um
 * prendedor de madeira, logo abaixo da prateleira dos pacotes grandes. É a
 * porta de entrada para quem ainda não conhece o café.
 */
export default function Bolso() {
  return (
    <section className="bolso reveal" aria-labelledby="bolso-titulo">
      <div className="bolso-varal" aria-hidden="true" />

      <figure className="bolso-pendurado">
        <span className="bolso-prendedor" aria-hidden="true" />
        <img
          src={BOLSO.imagem}
          alt={`Saquinho de papel kraft do ${BOLSO.nome}: café torrado e moído, ${BOLSO.gramas} g`}
          width={440}
          height={693}
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div className="bolso-texto">
        <p className="bolso-sobre">Novidade · em porção</p>
        <h3 id="bolso-titulo" className="bolso-titulo">
          Vô Juca <em>de bolso</em>
        </h3>
        <p className="bolso-pergunta">Quer provar antes de levar o pacote inteiro?</p>
        <p className="bolso-corpo">
          Uma porção de {BOLSO.gramas} g, fechada no saquinho de papel, que cabe no bolso
          da camisa. Rende {BOLSO.rende}. Serve para conhecer o café sem compromisso,
          levar na viagem ou ir junto de um presente.
        </p>

        <ul className="bolso-fichas">
          <li><b className="num">{BOLSO.gramas} g</b>porção</li>
          <li><b>Moído</b>para coar</li>
          <li><b>2 xícaras</b>de coado</li>
        </ul>

        <div className="bolso-pe">
          {BOLSO.preco != null ? (
            <p className="bolso-preco num">{brl(BOLSO.preco)}</p>
          ) : (
            <p className="bolso-breve">Preço em breve</p>
          )}
          <Botao href={zap(BOLSO.mensagem)} tom="claro" carimbo>
            Quero provar
          </Botao>
        </div>
      </div>
    </section>
  );
}
