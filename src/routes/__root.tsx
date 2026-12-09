import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const THEME_BOOT = `try{var t=localStorage.getItem("neondeck-theme");if(t)document.documentElement.dataset.theme=t;var saved=sessionStorage.getItem("neondeck-path");if(saved&&saved.indexOf("/neondeck/")===0){sessionStorage.removeItem("neondeck-path");if(location.pathname+location.search+location.hash!==saved)history.replaceState(null,"",saved);}}catch(e){}`;

const assetBase = import.meta.env.BASE_URL;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "NEONDECK" },
      { name: "description", content: "Night-city programming academy. Start with a full C++20 deck and a live compiler." },
      { name: "theme-color", content: "#07060d" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: `${assetBase}favicon.svg` },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Syne:wght@500;600;700;800&display=swap",
      },
      ...(assetBase === "/"
        ? [{ rel: "manifest", href: "/__grok/manifest.webmanifest" }]
        : []),
      { rel: "apple-touch-icon", href: `${assetBase}__grok/icon-180.png` },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
