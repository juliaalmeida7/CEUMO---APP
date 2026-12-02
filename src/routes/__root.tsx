import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SessionProvider } from "@/components/ceumo-session";
import { CeumoShell } from "@/components/ceumo-shell";
import { Button } from "@/components/ui/button";
import { Compass, CloudOff } from "lucide-react";

function NotFoundComponent() {
  return (
    <CeumoShell>
      <div className="empty-state">
        <Compass size={34} strokeWidth={1.4} />
        <span className="eyebrow">ERRO 404</span>
        <h1 className="page-heading mt-2">Página não encontrada</h1>
        <p>O endereço que você abriu não existe ou mudou de lugar.</p>
        <Button asChild className="mt-4">
          <Link to="/">Voltar ao início</Link>
        </Button>
      </div>
    </CeumoShell>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="app-shell">
      <main className="page-body">
        <div className="empty-state">
          <CloudOff size={34} strokeWidth={1.4} />
          <h1 className="page-heading">Esta página não carregou</h1>
          <p>Algo deu errado do nosso lado. Tente novamente ou volte ao início.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button
              onClick={() => {
                void router.invalidate();
                reset();
              }}
            >
              Tentar novamente
            </Button>
            <Button asChild variant="outline">
              <a href="/">Voltar ao início</a>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CEUMO · Nossa casa" },
      { name: "description", content: "Fé, acolhimento e comunidade no CEUMO." },
      { name: "author", content: "CEUMO" },
      { name: "theme-color", content: "#4a0408" },
      { property: "og:title", content: "CEUMO · Nossa casa" },
      { property: "og:description", content: "Fé, acolhimento e comunidade no CEUMO." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Young+Serif&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SessionProvider>
        <Outlet />
      </SessionProvider>
    </QueryClientProvider>
  );
}
