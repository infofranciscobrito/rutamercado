import { historico, resumen, type Mes } from "@/data/nuestradata";

export const METRICAS = [
  { id: "visualizaciones", etiqueta: "Visualizaciones" },
  { id: "alcance", etiqueta: "Cuentas alcanzadas" },
  { id: "interacciones", etiqueta: "Interacciones" },
  { id: "nuevosSeguidores", etiqueta: "Nuevos seguidores" },
] as const;

export const REDES = [
  { id: "total", etiqueta: "Total" },
  { id: "ig", etiqueta: "Instagram" },
  { id: "fb", etiqueta: "Facebook" },
] as const;

export type MetricaId = (typeof METRICAS)[number]["id"];
export type RedId = (typeof REDES)[number]["id"];

export type PuntoSerie = {
  mes: string;
  etiqueta: string;
  valor: number;
  notaParcial: string | null;
};

/** Total de visualizaciones usa el campo `total`; el resto suma Instagram + Facebook. */
export function valorDe(mes: Mes, metrica: MetricaId, red: RedId): number {
  if (red === "ig") return mes.ig[metrica];
  if (red === "fb") return mes.fb[metrica];
  if (metrica === "visualizaciones") return mes.total;
  return mes.ig[metrica] + mes.fb[metrica];
}

export function etiquetaMes(mes: Mes): string {
  return mes.parcial ? `${mes.mes}*` : mes.mes;
}

export function notaParcial(mes: Mes): string | null {
  return mes.parcial ? `Mes parcial (${mes.parcial})` : null;
}

export function serieRedes(metrica: MetricaId, red: RedId, datos: Mes[] = historico): PuntoSerie[] {
  return datos.map((mes) => ({
    mes: mes.mes,
    etiqueta: etiquetaMes(mes),
    valor: valorDe(mes, metrica, red),
    notaParcial: notaParcial(mes),
  }));
}

/** Índice del mes con el valor más alto; en empate gana el primero. */
export function indiceMejorMes(serie: PuntoSerie[]): number {
  let mejor = 0;
  serie.forEach((punto, indice) => {
    if (punto.valor > (serie[mejor]?.valor ?? -Infinity)) mejor = indice;
  });
  return mejor;
}

export function accionPorMes(datos: Mes[] = historico) {
  return datos.map((mes) => ({
    mes: mes.mes,
    visitas: mes.ig.visitasPerfil + mes.fb.visitas,
    clics: mes.ig.clicsEnlace + mes.fb.clicsEnlace,
  }));
}

export function tasaPorMes(datos: Mes[] = historico) {
  return datos.map((mes) => ({ mes: mes.mes, tasa: mes.ig.tasaInteraccion }));
}

export function repartoSeguidores() {
  const total = resumen.seguidoresIG + resumen.seguidoresFB;
  return {
    total,
    ig: resumen.seguidoresIG / total,
    fb: resumen.seguidoresFB / total,
  };
}

/** Primer y último mes completo (sin marca de parcial) del histórico. */
export function mesesCompletos(datos: Mes[] = historico): { desde: string; hasta: string } | null {
  const completos = datos.filter((mes) => !mes.parcial);
  const primero = completos[0];
  const ultimo = completos[completos.length - 1];
  return primero && ultimo ? { desde: primero.mes, hasta: ultimo.mes } : null;
}
