import { useEffect, useRef, useState, type MouseEvent } from "react";
import { irASeccion, lineaDeLectura, seccionActiva } from "./navegacion";

const SECCIONES = [
  { id: "inicio", label: "Resumen" },
  { id: "redes", label: "Redes" },
  { id: "audiencia", label: "Audiencia" },
  { id: "anunciate", label: "Anúnciate" },
  { id: "web", label: "Web" },
  { id: "correo", label: "Correo" },
] as const;

type IdSeccion = (typeof SECCIONES)[number]["id"];

/** Alto del encabezado más la barra fija, con un pequeño margen. */
const LINEA_BASE = 150;

export function NuestraDataNav() {
  const [activa, setActiva] = useState<IdSeccion>("inicio");
  const seleccionManual = useRef<IdSeccion | null>(null);
  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => {
    const elementos = SECCIONES.map(({ id }) => document.getElementById(id)).filter(
      (elemento): elemento is HTMLElement => elemento !== null,
    );
    let frame = 0;

    const calcular = () => {
      frame = 0;
      const restante = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const id = seccionActiva(
        elementos.map((elemento) => ({ id: elemento.id, top: elemento.getBoundingClientRect().top })),
        lineaDeLectura(LINEA_BASE, window.innerHeight, restante),
        restante <= 2,
      );
      if (id) setActiva(id as IdSeccion);
    };

    const alDesplazar = () => {
      if (seleccionManual.current) {
        // Mientras dura el desplazamiento de un clic se conserva la sección elegida.
        window.clearTimeout(temporizador.current);
        temporizador.current = window.setTimeout(() => {
          seleccionManual.current = null;
        }, 200);
        return;
      }
      if (!frame) frame = requestAnimationFrame(calcular);
    };

    calcular();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alDesplazar);
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alDesplazar);
      cancelAnimationFrame(frame);
      window.clearTimeout(temporizador.current);
    };
  }, []);

  const navegar = (event: MouseEvent<HTMLAnchorElement>, id: IdSeccion) => {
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
                  ? "border-rm-green bg-rm-green text-rm-navy"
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
