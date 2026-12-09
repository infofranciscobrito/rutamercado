export function irASeccion(id: string) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
}

export type PosicionSeccion = { id: string; top: number };

/**
 * Sección activa: la última cuyo inicio ya cruzó la línea de lectura.
 * Si dos empiezan a la misma altura gana la primera; al final de la página gana la última.
 */
export function seccionActiva(
  secciones: readonly PosicionSeccion[],
  linea: number,
  alFinal: boolean,
): string | null {
  const ultima = secciones[secciones.length - 1];
  if (alFinal && ultima) return ultima.id;
  let actual = secciones[0] ?? null;
  for (const seccion of secciones) {
    if (actual && seccion.top <= linea && seccion.top > actual.top + 1) actual = seccion;
  }
  return actual?.id ?? null;
}

/** Línea de lectura: fija bajo la barra y, en el último tramo de la página, baja hasta el borde inferior. */
export function lineaDeLectura(base: number, altoVentana: number, restante: number): number {
  return Math.max(base, altoVentana - restante);
}
