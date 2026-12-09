import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resumen } from "@/data/nuestradata";
import { pct } from "@/lib/formato";
import {
  METRICAS,
  REDES,
  accionPorMes,
  indiceMejorMes,
  repartoSeguidores,
  serieRedes,
} from "@/components/nuestradata/redes-calculos";

const mejor = (...args: Parameters<typeof serieRedes>) => {
  const serie = serieRedes(...args);
  return serie[indiceMejorMes(serie)]?.mes;
};

describe("cálculos de la sección Redes", () => {
  it("el total de visualizaciones de octubre es 82,700", () => {
    const octubre = serieRedes("visualizaciones", "total").find((p) => p.mes === "Oct");
    assert.equal(octubre?.valor, 82700);
  });

  it("Total suma Instagram y Facebook en las demás métricas", () => {
    const octubre = serieRedes("interacciones", "total").find((p) => p.mes === "Oct");
    assert.equal(octubre?.valor, 2700 + 38);
    for (const { id } of METRICAS) {
      const total = serieRedes(id, "total");
      const ig = serieRedes(id, "ig");
      const fb = serieRedes(id, "fb");
      total.forEach((punto, i) => {
        assert.equal(punto.valor, (ig[i]?.valor ?? NaN) + (fb[i]?.valor ?? NaN));
      });
    }
    assert.equal(REDES.length, 3);
  });

  it("marca mayo y diciembre como meses parciales", () => {
    const serie = serieRedes("visualizaciones", "total");
    assert.deepEqual(
      serie.map((p) => p.etiqueta),
      ["May*", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic*"],
    );
    assert.equal(serie[0]?.notaParcial, "Mes parcial (desde el 25)");
    assert.equal(serie[7]?.notaParcial, "Mes parcial (1–7)");
    assert.equal(serie[1]?.notaParcial, null);
  });

  it("el mejor mes cambia según la métrica y la red", () => {
    assert.equal(mejor("visualizaciones", "total"), "Oct");
    assert.equal(mejor("visualizaciones", "fb"), "May");
    assert.equal(mejor("nuevosSeguidores", "ig"), "Jul");
    assert.equal(mejor("interacciones", "fb"), "Jun");
  });

  it("las visitas al perfil suman 8,458 y los clics 1,766", () => {
    const filas = accionPorMes();
    assert.equal(filas.reduce((s, f) => s + f.visitas, 0), 8458);
    assert.equal(filas.reduce((s, f) => s + f.clics, 0), 1766);
    assert.equal(resumen.visitasPerfil, 8458);
    assert.equal(resumen.clicsEnlace, 1766);
  });

  it("los seguidores se reparten 85.7% Instagram y 14.3% Facebook", () => {
    const reparto = repartoSeguidores();
    assert.equal(reparto.total, resumen.seguidoresActuales);
    assert.equal(pct(reparto.ig), "85.7%");
    assert.equal(pct(reparto.fb), "14.3%");
  });
});
