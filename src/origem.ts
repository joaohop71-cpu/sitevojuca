import { dentroDeApp } from "@/navegador";

/**
 * De onde a pessoa veio.
 *
 * Os links que a marca espalha levam uma etiqueta: vojuca.vercel.app/?de=story,
 * ?de=bio, ?de=whatsapp. Sem etiqueta, vale o que o navegador conta: o app do
 * Instagram se identifica, e o Google e o Facebook aparecem como a página de
 * onde a pessoa saiu. Fica guardado por 30 dias, porque muita gente olha hoje
 * e compra amanhã, e vai junto do pedido para a planilha, na coluna Origem.
 */
const CHAVE = "vojuca:origem";
const VALIDADE = 30 * 24 * 60 * 60 * 1000;

const PELO_ENDERECO: [RegExp, string][] = [
  [/instagram\./, "instagram"],
  [/facebook\.|fb\./, "facebook"],
  [/google\./, "google"],
  [/whatsapp\.|wa\.me/, "whatsapp"],
  [/tiktok\./, "tiktok"],
];

function descobrir(): string | null {
  const q = new URLSearchParams(window.location.search);
  const etiqueta = q.get("de") || q.get("utm_source");
  if (etiqueta) {
    const meio = q.get("utm_medium");
    return (meio ? `${etiqueta} (${meio})` : etiqueta).toLowerCase().slice(0, 40);
  }
  if (dentroDeApp) {
    const ua = navigator.userAgent;
    return /Instagram/i.test(ua) ? "instagram" : /TikTok|musical_ly|Bytedance/i.test(ua) ? "tiktok" : "facebook";
  }
  try {
    const de = new URL(document.referrer).hostname;
    if (de && de !== window.location.hostname) {
      for (const [re, nome] of PELO_ENDERECO) if (re.test(de)) return nome;
      return de.replace(/^www\./, "");
    }
  } catch {
    /* sem página de origem: digitou o endereço ou abriu pelo favorito */
  }
  return null;
}

/** chamada uma vez, quando o site abre */
export function anotarOrigem() {
  const nova = descobrir();
  try {
    if (nova) localStorage.setItem(CHAVE, JSON.stringify({ de: nova, em: Date.now() }));
  } catch {
    /* navegação anônima: a origem só vale nesta visita */
    if (nova) memoria = nova;
  }
  /* tira a etiqueta do endereço: se a pessoa copiar o link e mandar para
     alguém, o pedido dessa outra pessoa não conta como vindo do story */
  const q = new URLSearchParams(window.location.search);
  if (q.has("de")) {
    q.delete("de");
    const resto = q.toString();
    history.replaceState(null, "", window.location.pathname + (resto ? `?${resto}` : "") + window.location.hash);
  }
}

let memoria = "";

/** o que vai na coluna Origem da planilha: "site", ou "site · story" */
export function origemDoPedido() {
  let de = memoria;
  try {
    const cru = localStorage.getItem(CHAVE);
    if (cru) {
      const g = JSON.parse(cru) as { de: string; em: number };
      if (Date.now() - g.em < VALIDADE) de = g.de;
    }
  } catch {
    /* fica o da memória */
  }
  return de ? `site · ${de}` : "site";
}
