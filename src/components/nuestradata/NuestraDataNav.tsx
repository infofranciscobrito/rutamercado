import { useEffect, useRef, useState, type MouseEvent } from "react";
import { irASeccion } from "./navegacion";

const SECCIONES = [
  { id: "inicio", label: "Resumen" },
  { id: "redes", label: "Redes" },
  { id: "audiencia", label: "Audiencia" },
  { id: "anunciate", label: "Anúnciate" },
  { id: "web", label: "Web" },
  { id: "correo", label: "Correo" },
] as const;

export function NuestraDataNav() {
  const [activa, setActiva] = useState<(typeof SECCIONES)[number]["id"]>("inicio");
  const seleccionManual = useRef<(typeof SECCIONES)[number]["id"] | null>(null);
  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => {
    const elementos = SECCIONES.map(({ id }) => document.getElementById(id)).filter(
      (elemento): elemento is HTMLElement => elemento !== null,
    );
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        if (seleccionManual.current) {
          setActiva(seleccionManual.current);
          return;
        }
        const visible = elementos
          .filter((elemento) => (ratios.get(elemento.id) ?? 0) > 0)
          .sort((a, b) => (ratios.get(b.id) ?? 0) - (ratios.get(a.id) ?? 0))[0];
        if (visible) {
          setActiva(visible.id as (typeof SECCIONES)[number]["id"]);
        }
      },
      { rootMargin: "-140px 0px -45% 0px", threshold: [0, 0.1, 0.25, 0.5] },
    );

    for (const elemento of elementos) observer.observe(elemento);
    return () => {
      observer.disconnect();
      window.clearTimeout(temporizador.current);
    };
  }, []);

  const navegar = (event: MouseEvent<HTMLAnchorElement>, id: (typeof SECCIONES)[number]["id"]) => {
    event.preventDefault();
    seleccionManual.current = id;
    setActiva(id);
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => {
      seleccionManual.current = null;
    }, 1000);
    irASeccion(id);
  };

  return (
    <nav
      aria-label="Secciones de Nuestra data"
      className="sticky top-16 z-40 border-y border-rm-muted/10 bg-rm-navy/90 backdrop-blur-md"
    >
      <div className="rm-no-scrollbar mx-auto flex max-w-[1200px] gap-2 overflow-x-auto px-6 py-3 md:justify-center md:px-12">
        {SECCIONES.map((seccion) => {
          const seleccionada = activa === seccion.id;
          return (
            <a
              key={seccion.id}
              href={`#${seccion.id}`}
              aria-current={seleccionada ? "location" : undefined}
              onClick={(event) => navegar(event, seccion.id)}
              data-section-link={seccion.id}
              className={`nd-pill border transition-colors ${
                seleccionada
                  ? "border-rm-green bg-rm-green text-rm-on-accent"
                  : "border-rm-muted/15 bg-transparent text-rm-muted hover:border-rm-green/50 hover:text-rm-cream"
              }`}
            >
              {seccion.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
