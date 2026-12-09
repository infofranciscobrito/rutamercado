import type { MouseEvent } from "react";
import { Eye, Heart, UserPlus, Users, type LucideIcon } from "lucide-react";
import mrMercadoPulgar from "@/assets/nuestradata/mrmercado-pulgar.png.asset.json";
import { periodo, resumen } from "@/data/nuestradata";
import { compacto, fechaLarga, num } from "@/lib/formato";
import { CifraAnimada } from "./CifraAnimada";
import { irASeccion } from "./navegacion";

type Indicador = {
  etiqueta: string;
  valor: number;
  icono: LucideIcon;
  formato: (n: number) => string;
};

const INDICADORES: Indicador[] = [
  { etiqueta: "Visualizaciones", valor: resumen.visualizaciones, icono: Eye, formato: compacto },
  { etiqueta: "Cuentas alcanzadas", valor: resumen.cuentasAlcanzadas, icono: Users, formato: compacto },
  { etiqueta: "Interacciones", valor: resumen.interacciones, icono: Heart, formato: compacto },
  { etiqueta: "Seguidores (IG + FB)", valor: resumen.seguidoresActuales, icono: UserPlus, formato: num },
];

function navegar(event: MouseEvent<HTMLAnchorElement>, id: string) {
  event.preventDefault();
  irASeccion(id);
}

export function HeroNuestraData() {
  return (
    <>
      <section id="inicio" className="nd-hero nd-section scroll-mt-0 overflow-hidden">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-6 py-14 md:px-12 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
          <div className="relative z-10">
            <span className="nd-pill nd-pill-gold">Nuestra data</span>
            <h1 className="mt-7 max-w-2xl font-display text-[42px] leading-[1.04] text-rm-cream md:text-[64px]">
              Los números detrás de la <em className="text-rm-gold">Ruta</em>
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-rm-muted">
              RutaMercado conecta a miles de personas en Puerto Rico con los mercados locales de la isla. Estos son nuestros resultados en Instagram y Facebook desde el {fechaLarga(periodo.desde)}.
            </p>
            <p className="mt-5 text-sm font-medium text-rm-mint">
              Datos de {periodo.fuente} · actualizado al {periodo.actualizado}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#redes"
                onClick={(event) => navegar(event, "redes")}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-rm-green px-7 py-3 text-sm font-bold text-rm-navy transition-colors hover:bg-rm-green-dark focus-visible:outline-rm-green"
              >
                Ver los números
              </a>
              <a
                href="#anunciate"
                onClick={(event) => navegar(event, "anunciate")}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-rm-gold px-7 py-3 text-sm font-bold text-rm-gold transition-colors hover:bg-rm-gold/10 focus-visible:outline-rm-green"
              >
                Quiero anunciarme
              </a>
            </div>
          </div>
          <div className="relative flex h-[280px] items-center justify-center lg:h-[420px]">
            <div aria-hidden="true" className="nd-glow absolute left-1/2 top-1/2 aspect-square w-[125%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <img
              src={mrMercadoPulgar.url}
              alt="MrMercado, la mascota de RutaMercado, con el pulgar arriba"
              width={657}
              height={798}
              className="relative h-full w-full object-contain"
            />
          </div>
        </div>
      </section>

      <section aria-label="Resumen de resultados" className="bg-rm-navy px-6 pb-16 md:px-12 md:pb-20">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {INDICADORES.map(({ etiqueta, valor, icono: Icono, formato }) => (
            <article key={etiqueta} className="nd-card p-3 sm:p-5 md:p-6">
              <Icono aria-hidden="true" className="h-6 w-6 text-rm-mint" strokeWidth={1.8} />
              <p className="mt-5 whitespace-nowrap font-display text-[40px] leading-none text-rm-gold lg:text-[56px]">
                <CifraAnimada valor={valor} formato={formato} />
              </p>
              <p className="mt-3 text-sm leading-snug text-rm-muted">{etiqueta}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
