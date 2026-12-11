/**
 * O navegador de dentro do Instagram (e do Facebook, do TikTok).
 *
 * Quem vem pelo link do story abre o site dentro do próprio app, num
 * navegador embutido. Ali, link com "abrir em nova aba" e window.open são o
 * ponto fraco: às vezes não fazem nada, às vezes abrem uma folha em branco por
 * cima. Dentro desses apps, o WhatsApp abre na mesma aba, que é o caminho que
 * eles sempre deixam passar; o carrinho fica salvo e está lá na volta.
 */
export const dentroDeApp =
  typeof navigator !== "undefined" &&
  /Instagram|FBAN|FBAV|FB_IAB|FBIOS|musical_ly|TikTok|BytedanceWebview|Line\//i.test(navigator.userAgent);

const ehZap = (url: string) => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url);

/** abre um link externo: numa aba nova no navegador comum, na mesma dentro dos apps */
export function abrirFora(url: string) {
  if (dentroDeApp) window.location.href = url;
  else window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Para todos os links do WhatsApp do site de uma vez: depois que os
 * componentes trataram o clique (a pergunta da entrega, o registro do
 * pedido), se ninguém cancelou, dentro do app o link segue na mesma aba.
 */
export function prepararNavegador() {
  if (!dentroDeApp) return;
  document.documentElement.classList.add("dentro-de-app");
  window.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const a = (e.target as Element | null)?.closest?.("a[target='_blank']") as HTMLAnchorElement | null;
    if (!a || !ehZap(a.href)) return;
    e.preventDefault();
    window.location.href = a.href;
  });
}
