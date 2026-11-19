/* Projetos Sync - service worker mínimo (app no celular).
   Só existe para o celular oferecer "Instalar app". NÃO guarda cópia de nada: a página vem sempre
   da internet (o sistema já confere a versão sozinho). Sem internet, mostra um aviso em vez da
   tela de erro do navegador. Pedidos ao Google (Apps Script), imagens e fontes passam direto. */

const SEM_INTERNET = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Projetos Sync</title>
<style>
:root { --bg: #f2f4ef; --surface: #ffffff; --fg: #1b221c; --muted: #5b665c; --line: #d6ddd3; --accent: #2e6a39; --accent-fg: #ffffff; }
@media (prefers-color-scheme: dark) { :root { --bg: #111511; --surface: #1a201b; --fg: #e4e9e2; --muted: #98a399; --line: #2b342c; --accent: #7dbf89; --accent-fg: #0d1a10; color-scheme: dark; } }
body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 16px; box-sizing: border-box;
  background: var(--bg); color: var(--fg); font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
main { max-width: 340px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 22px 20px; display: grid; gap: 12px; }
h1 { margin: 0; font-size: 1.3rem; }
p { margin: 0; color: var(--muted); line-height: 1.45; }
svg { width: 32px; height: 32px; color: var(--muted); }
button { font: inherit; font-weight: 600; border: 0; border-radius: 6px; padding: 10px 16px; background: var(--accent); color: var(--accent-fg); cursor: pointer; }
</style></head>
<body><main>
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l22 22"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/></svg>
<h1>Sem internet</h1>
<p>O Projetos Sync precisa de internet para abrir. Confira o Wi-Fi ou os dados móveis e tente de novo.</p>
<button type="button" onclick="location.reload()">Tentar de novo</button>
</main></body></html>`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (ev) => {
  ev.waitUntil((async () => {
    // pede a página à internet enquanto este arquivo ainda está acordando (não deixa o app mais lento)
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.enable(); } catch (e) {} }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (ev) => {
  if (ev.request.mode !== "navigate") return; // só a abertura da página; o resto o navegador busca normalmente
  ev.respondWith((async () => {
    try {
      const pre = await ev.preloadResponse;
      if (pre) return pre;
      return await fetch(ev.request);
    } catch (e) {
      return new Response(SEM_INTERNET, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
  })());
});
