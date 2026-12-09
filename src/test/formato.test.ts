import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { compacto, num, pct } from "@/lib/formato";
import { historico, resumen } from "@/data/nuestradata";

describe("formatos de Nuestra data", () => {
  it("presenta los cuatro indicadores de la portada", () => {
    assert.equal(compacto(resumen.visualizaciones), "340.9K");
    assert.equal(compacto(resumen.cuentasAlcanzadas), "93.5K");
    assert.equal(compacto(resumen.interacciones), "9.5K");
    assert.equal(num(resumen.seguidoresActuales), "3,479");
  });

  it("formatea porcentajes con los decimales solicitados", () => {
    assert.equal(pct(resumen.tasaInteraccionIG), "10.8%");
    assert.equal(pct(0.826, 0), "83%");
  });

  it("conserva el total histórico de visualizaciones", () => {
    assert.equal(
      historico.reduce((total, mes) => total + mes.total, 0),
      resumen.visualizaciones,
    );
  });
});
