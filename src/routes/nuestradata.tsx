import { createFileRoute } from "@tanstack/react-router";
import { NuestraDataPage } from "@/components/nuestradata/NuestraDataPage";

const URL = "https://www.rutamercadopr.com/nuestradata";
const IMAGE = "https://rutamercadopr.com/og-image.png";
const TITLE = "Nuestra data | RutaMercado";
const DESCRIPTION =
  "Alcance, audiencia y crecimiento de RutaMercado en redes sociales. Información para anunciantes y aliados.";

export const Route = createFileRoute("/nuestradata")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:image", content: IMAGE },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: IMAGE },
    ],
    links: [
      { rel: "canonical", href: URL },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Serif+Display:ital@0;1&display=swap",
      },
    ],
  }),
  component: NuestraDataPage,
});
