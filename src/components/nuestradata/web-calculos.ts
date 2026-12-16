import { traficoWeb } from "@/data/nuestradata";
import { num, pct } from "@/lib/formato";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MINIMO_PARA_PORCENTAJE = 30;

export function fechaWeb(fecha: string, conAnio = false): string {
  const [anio = "", mes = "", dia = ""] = fecha.split("-");
  const nombreMes = MESES[Number(mes) - 1] ?? mes;
  return `${dia} ${nombreMes}${conAnio ? ` ${anio}` : ""}`;
}

export function periodoWeb(): string {
  return `${fechaWeb(traficoWeb.periodo.desde)} – ${fechaWeb(traficoWeb.periodo.hasta, true)}`;
}

export function periodoDiarioWeb(): string {
  return `${fechaWeb(traficoWeb.periodoDiario.desde)} – ${fechaWeb(traficoWeb.periodoDiario.hasta, true)}`;
}

export function diasPeriodoWeb(): number {
  return (Date.parse(traficoWeb.periodo.hasta) - Date.parse(traficoWeb.periodo.desde)) / 86400000 + 1;
}

export function mejorDiaWeb() {
  return traficoWeb.diario.reduce((mejor, dia) => (dia.visitas > mejor.visitas ? dia : mejor));
}

export function resumenWeb() {
  const paisPrincipal = traficoWeb.paises.reduce((principal, pais) =>
    pais.visitas > principal.visitas ? pais : principal,
  );
  const dispositivosIdentificados = traficoWeb.dispositivos.reduce((total, fila) => total + fila.visitas, 0);
  return {
    paginasPorVisita: traficoWeb.paginasVistas / traficoWeb.visitas,
    paisPrincipal,
    participacionPaisPrincipal: paisPrincipal.visitas / traficoWeb.visitas,
    dispositivosIdentificados,
    dispositivosSinClasificar: traficoWeb.visitas - dispositivosIdentificados,
    diferenciaCanales: Math.abs(traficoWeb.canales.reduce((total, fila) => total + fila.visitas, 0) - traficoWeb.visitas),
  };
}

export function canalesWeb() {
  const maximo = Math.max(...traficoWeb.canales.map((fila) => fila.visitas), 1);
  return traficoWeb.canales.map((fila) => ({
    ...fila,
    participacion: fila.visitas / traficoWeb.visitas,
    ancho: fila.visitas / maximo,
  }));
}

export function paginasWeb() {
  const maximo = Math.max(...traficoWeb.paginas.map((fila) => fila.visitas), 1);
  return traficoWeb.paginas.map((fila) => ({ ...fila, ancho: fila.visitas / maximo }));
}

export function dispositivosWeb() {
  const { dispositivosIdentificados } = resumenWeb();
  const maximo = Math.max(...traficoWeb.dispositivos.map((fila) => fila.visitas), 1);
  return traficoWeb.dispositivos.map((fila) => ({
    ...fila,
    participacion: fila.visitas / dispositivosIdentificados,
    ancho: fila.visitas / maximo,
  }));
}

/** Los grupos pequeños muestran su conteo sin convertirlo en una proporción engañosamente precisa. */
export function textoParticipacion(visitas: number, total: number): string {
  if (visitas < MINIMO_PARA_PORCENTAJE || total <= 0) return num(visitas);
  return `${num(visitas)} · ${pct(visitas / total)}`;
}
