import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { traficoWeb } from "@/data/nuestradata";
import { decimal, pct } from "@/lib/formato";
import {
  canalesWeb,
  dispositivosWeb,
  diasPeriodoWeb,
  periodoDiarioWeb,
  fechaWeb,
  mejorDiaWeb,
  paginasWeb,
  periodoWeb,
  resumenWeb,
  textoParticipacion,
} from "@/components/nuestradata/web-calculos";

describe("cálculos del reporte de tráfico web", () => {
  it("separa el acumulado histórico del detalle reciente de 30 días", () => {
    assert.equal(traficoWeb.diario.length, 30);
    assert.equal(traficoWeb.diario.reduce((total, dia) => total + dia.visitas, 0), 1906);
    assert.equal(traficoWeb.diario.reduce((total, dia) => total + dia.paginas, 0), 2968);
    assert.equal(periodoWeb(), "24 may – 15 dic 2026");
    assert.equal(periodoDiarioWeb(), "16 nov – 15 dic 2026");
    assert.equal(diasPeriodoWeb(), 206);
    assert.equal(traficoWeb.visitas, 6497);
    assert.equal(traficoWeb.paginasVistas, 13491);
    assert.equal(fechaWeb("2026-12-05", true), "05 dic 2026");
  });

  it("calcula 2.08 páginas por visita y 80.0% desde Puerto Rico", () => {
    const resumen = resumenWeb();
    assert.equal(decimal(resumen.paginasPorVisita), "2.08");
    assert.equal(resumen.paisPrincipal.nombre, "Puerto Rico");
    assert.equal(pct(resumen.participacionPaisPrincipal), "80.0%");
  });

  it("el mejor día fue 23 nov con 102 visitas", () => {
    assert.equal(mejorDiaWeb().fecha, "2026-11-23");
    assert.equal(mejorDiaWeb().visitas, 102);
  });

  it("conserva los canales medidos y declara su discrepancia con el acumulado", () => {
    const canales = canalesWeb();
    assert.equal(canales.reduce((total, fila) => total + fila.visitas, 0), 6505);
    assert.equal(resumenWeb().diferenciaCanales, 8);
    assert.equal(canales.find((fila) => fila.id === "anuncios")?.visitas, 345);
    assert.equal(canales.find((fila) => fila.id === "ia")?.visitas, 54);
    assert.equal(pct(canales[0]?.participacion ?? 0), "47.5%");
    assert.equal(pct(canales[1]?.participacion ?? 0), "22.5%");
    assert.equal(pct(canales[2]?.participacion ?? 0), "21.5%");
    assert.equal(canales[0]?.ancho, 1);
  });

  it("el celular representa 68.9% de los 6,422 dispositivos identificados", () => {
    const resumen = resumenWeb();
    const dispositivos = dispositivosWeb();
    assert.equal(resumen.dispositivosIdentificados, 6422);
    assert.equal(resumen.dispositivosSinClasificar, 75);
    assert.equal(pct(dispositivos[0]?.participacion ?? 0), "68.9%");
  });

  it("las páginas conservan sus conteos y escalan las barras contra la primera", () => {
    const paginas = paginasWeb();
    assert.equal(paginas[0]?.nombre, "Inicio");
    assert.equal(paginas[0]?.visitas, 1982);
    assert.equal(paginas[0]?.ancho, 1);
    assert.equal(paginas[5]?.ancho, 207 / 1982);
  });

  it("las etapas medidas cuadran con el historial sin comparar métodos distintos", () => {
    assert.equal(traficoWeb.etapas.reduce((total, etapa) => total + etapa.visitas, 0), traficoWeb.visitas);
    assert.equal(traficoWeb.etapas.reduce((total, etapa) => total + etapa.paginas, 0), traficoWeb.paginasVistas);
    assert.equal(traficoWeb.cambioMedicion, "2026-10-26");
    assert.equal(traficoWeb.etapas[0]?.hasta, "2026-10-25");
    assert.equal(traficoWeb.etapas[1]?.desde, traficoWeb.cambioMedicion);
    assert.equal(traficoWeb.etapas[0]?.desde, traficoWeb.periodo.desde);
    assert.equal(traficoWeb.etapas[1]?.hasta, traficoWeb.periodo.hasta);
  });

  it("los grupos bajo 30 visitas muestran conteos sin porcentaje", () => {
    assert.equal(textoParticipacion(14, 1906), "14");
    assert.equal(textoParticipacion(45, 1906), "45 · 2.4%");
  });
});
