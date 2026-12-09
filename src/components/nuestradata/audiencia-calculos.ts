import { audiencia } from "@/data/nuestradata";

type RangoEdad = (typeof audiencia.edad)[number];
type Ciudad = (typeof audiencia.ciudades)[number];

export const RANGOS_DESTACADOS: readonly string[] = ["35-44", "45-54"];
export const AREA_METRO: readonly string[] = ["San Juan", "Bayamón", "Carolina", "Guaynabo", "Trujillo Alto"];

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
    destacado: RANGOS_DESTACADOS.includes(fila.rango),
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
    .filter((fila) => AREA_METRO.includes(fila.ciudad))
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
