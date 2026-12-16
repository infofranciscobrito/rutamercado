import { audiencia, periodo, resumen, traficoWeb } from "@/data/nuestradata";
import { num, pct } from "@/lib/formato";
import { periodoWeb } from "./web-calculos";

const BENEFICIOS = [
  {
    titulo: "Dale visibilidad a lo tuyo",
    cifra: num(resumen.visualizaciones),
    etiqueta: "visualizaciones en redes",
    texto: "Presenta tu negocio, evento o promoción en una comunidad que sigue el movimiento de los mercados de Puerto Rico.",
    fuente: `${periodo.fuente} · ${periodo.desde} – ${periodo.hasta}`,
    enlace: "#redes",
    accion: "Ver resultados en redes",
  },
  {
    titulo: "Conecta con una audiencia local",
    cifra: pct(audiencia.paises.puertoRico),
    etiqueta: "de la audiencia de Instagram está en Puerto Rico",
    texto: "Si tu negocio está aquí, importa que tu mensaje llegue a una audiencia local. Conoce quién nos sigue antes de elegir cómo anunciarte.",
    fuente: `Audiencia de ${audiencia.red} · ${audiencia.fecha}`,
    enlace: "#audiencia",
    accion: "Conocer la audiencia",
  },
  {
    titulo: "Sé parte de lo que descubren",
    cifra: num(traficoWeb.paginasVistas),
    etiqueta: "páginas vistas en el sitio",
    texto: "RutaMercado reúne mercados y negocios en un mismo lugar. Su tráfico registrado te ayuda a evaluar este espacio para dar a conocer lo que ofreces.",
    fuente: `${traficoWeb.fuente} · ${periodoWeb()}`,
    enlace: "#web",
    accion: "Explorar el tráfico web",
  },
] as const;

export function SeccionesNuestraData() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 md:px-12">
        <section id="anunciate" className="nd-section py-12 font-sans md:py-16">
          <span className="nd-pill nd-pill-green">Tu negocio, más visible</span>
          <h2 className="mt-6 font-display text-4xl leading-tight text-rm-cream md:text-5xl">
            Por qué <em className="text-rm-gold">anunciarte</em>
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-rm-muted">
            Detrás de tu negocio hay esfuerzo, ideas y mucho corazón. En RutaMercado,
            puedes dar a conocer lo que haces y evaluar tu promoción con información clara,
            no con promesas.
          </p>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {BENEFICIOS.map((beneficio) => (
              <article key={beneficio.enlace} className="nd-card flex min-w-0 flex-col p-6 md:p-8">
                <h3 className="font-display text-2xl leading-tight text-rm-cream">{beneficio.titulo}</h3>
                <p className="mt-6 break-words font-display text-5xl leading-none text-rm-gold">{beneficio.cifra}</p>
                <p className="mt-2 text-sm font-bold leading-relaxed text-rm-cream">{beneficio.etiqueta}</p>
                <p className="mt-5 text-base leading-relaxed text-rm-muted">{beneficio.texto}</p>
                <p className="mt-5 text-xs leading-relaxed text-rm-muted">{beneficio.fuente}</p>
                <a
                  href={beneficio.enlace}
                  className="mt-auto self-start rounded-lg pt-6 text-sm font-bold text-rm-cream underline decoration-rm-green underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rm-green"
                >
                  {beneficio.accion} <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-rm-muted">
            Estas cifras describen la actividad registrada de RutaMercado en los períodos
            indicados; no son personas únicas ni garantizan ventas o resultados para un anuncio.
            Consulta las fuentes y los límites de medición en cada sección.
          </p>
        </section>
    </div>
  );
}
