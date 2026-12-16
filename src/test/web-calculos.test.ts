import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { traficoWeb } from "@/data/nuestradata";
import { decimal, pct } from "@/lib/formato";
import {
  canalesWeb,
  dispositivosWeb,
  fechaWeb,
  mejorDiaWeb,
  paginasWeb,
  periodoWeb,
  resumenWeb,
  textoParticipacion,
} from "@/components/nuestradata/web-calculos";

describe("cálculos del reporte de tráfico web", () => {
  it("los 30 días suman 1,906 visitas y 2,968 páginas vistas", () => {
    assert.equal(traficoWeb.diario.length, 30);
    assert.equal(traficoWeb.diario.reduce((total, dia) => total + dia.visitas, 0), traficoWeb.visitas);
    assert.equal(traficoWeb.diario.reduce((total, dia) => total + dia.paginas, 0), traficoWeb.paginasVistas);
    assert.equal(periodoWeb(), "16 nov – 15 dic 2026");
    assert.equal(fechaWeb("2026-12-05", true), "05 dic 2026");
  });

  it("calcula 1.56 páginas por visita y 81.5% desde Puerto Rico", () => {
    const resumen = resumenWeb();
    assert.equal(decimal(resumen.paginasPorVisita), "1.56");
    assert.equal(resumen.paisPrincipal.nombre, "Puerto Rico");
    assert.equal(pct(resumen.participacionPaisPrincipal), "81.5%");
  });

  it("el mejor día fue 23 nov con 102 visitas", () => {
    assert.equal(mejorDiaWeb().fecha, "2026-11-23");
    assert.equal(mejorDiaWeb().visitas, 102);
  });

  it("los canales suman el total y destacan directo, búsquedas y social", () => {
    const canales = canalesWeb();
    assert.equal(canales.reduce((total, fila) => total + fila.visitas, 0), traficoWeb.visitas);
    assert.equal(pct(canales[0]?.participacion ?? 0), "56.0%");
    assert.equal(pct(canales[1]?.participacion ?? 0), "30.1%");
    assert.equal(pct(canales[2]?.participacion ?? 0), "10.8%");
    assert.equal(canales[0]?.ancho, 1);
  });

  it("el celular representa 66.9% de los 1,874 dispositivos identificados", () => {
    const resumen = resumenWeb();
    const dispositivos = dispositivosWeb();
    assert.equal(resumen.dispositivosIdentificados, 1874);
    assert.equal(resumen.dispositivosSinClasificar, 32);
    assert.equal(pct(dispositivos[0]?.participacion ?? 0), "66.9%");
  });

  it("las páginas conservan sus conteos y escalan las barras contra la primera", () => {
    const paginas = paginasWeb();
    assert.equal(paginas[0]?.nombre, "Inicio");
    assert.equal(paginas[0]?.visitas, 371);
    assert.equal(paginas[0]?.ancho, 1);
    assert.equal(paginas[5]?.ancho, 100 / 371);
  });

  it("los grupos bajo 30 visitas muestran conteos sin porcentaje", () => {
    assert.equal(textoParticipacion(14, 1906), "14");
    assert.equal(textoParticipacion(45, 1906), "45 · 2.4%");
  });
});
