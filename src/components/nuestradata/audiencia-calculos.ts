import { audiencia } from "@/data/nuestradata";

type RangoEdad = (typeof audiencia.edad)[number];
type Ciudad = (typeof audiencia.ciudades)[number];


export type FilaEdad = {
  rango: string;
  mujeres: number;
  hombres: number;
  total: number;
  destacado: boolean;
};

export type FilaCiudad = {
  posicion: number;
  ciudad: string;
  pct: number;
  /** Ancho de la barra de 0 a 1; la ciudad con más seguidores ocupa 1. */
  ancho: number;
};

/** Cada rango con su total (mujeres + hombres) y si pertenece al grupo destacado. */
export function edadPorRango(datos: readonly RangoEdad[] = audiencia.edad): FilaEdad[] {
  return datos.map((fila) => ({
    rango: fila.rango,
    mujeres: fila.mujeres,
    hombres: fila.hombres,
    total: fila.mujeres + fila.hombres,
    destacado: audiencia.rangosDestacados.includes(fila.rango),
  }));
}

/** Proporción de la audiencia entre 35 y 54 años. */
export function totalRangosDestacados(datos: readonly RangoEdad[] = audiencia.edad): number {
  return edadPorRango(datos)
    .filter((fila) => fila.destacado)
    .reduce((suma, fila) => suma + fila.total, 0);
}

/** Proporción de la audiencia que vive en las cinco ciudades del área metro. */
export function totalAreaMetro(datos: readonly Ciudad[] = audiencia.ciudades): number {
  return datos
    .filter((fila) => audiencia.areaMetro.includes(fila.ciudad))
    .reduce((suma, fila) => suma + fila.pct, 0);
}

export function rankingCiudades(datos: readonly Ciudad[] = audiencia.ciudades): FilaCiudad[] {
  const maximo = Math.max(...datos.map((fila) => fila.pct), 0);
  return datos.map((fila, indice) => ({
    posicion: indice + 1,
    ciudad: fila.ciudad,
    pct: fila.pct,
    ancho: maximo > 0 ? fila.pct / maximo : 0,
  }));
}

/** Edad mínima y máxima que cubren los rangos destacados: ["35-44", "45-54"] -> 35 y 54. */
export function intervaloDestacado(rangos: readonly string[] = audiencia.rangosDestacados): { desde: string; hasta: string } {
  const primero = rangos[0] ?? "";
  const ultimo = rangos[rangos.length - 1] ?? "";
  return { desde: primero.split("-")[0] ?? "", hasta: ultimo.split("-")[1] ?? "" };
}
