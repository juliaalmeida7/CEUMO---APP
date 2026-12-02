export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Esta página não carregou · CEUMO</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.6 "Figtree", system-ui, -apple-system, sans-serif; background: #f6f2ec; color: #2b0d10; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; background: #fffdfa; border: 1px solid #eadfd6; border-radius: 16px; }
      .mark { width: 42px; height: 42px; margin: 0 auto 1rem; border-radius: 50%; display: grid; place-items: center; background: #4a0408; color: #b8b200; border: 1px solid #b8b200; font: 23px Georgia, serif; }
      h1 { font: 400 1.5rem Georgia, serif; margin: 0 0 0.5rem; }
      p { color: #6f5a57; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.65rem 1.1rem; border-radius: 12px; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #4a0408; color: #fff; }
      .secondary { background: #fff; color: #2b0d10; border-color: #eadfd6; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="mark">C</div>
      <h1>Esta página não carregou</h1>
      <p>Algo deu errado do nosso lado. Tente novamente ou volte ao início.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Tentar novamente</button>
        <a class="secondary" href="/">Voltar ao início</a>
      </div>
    </div>
  </body>
</html>`;
}
