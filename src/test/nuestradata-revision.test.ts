import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { audiencia, periodo, resumen } from "@/data/nuestradata";
import { fechaLarga, listaConY, mesLargo, pct } from "@/lib/formato";
import { mesesCompletos } from "@/components/nuestradata/redes-calculos";
import { intervaloDestacado } from "@/components/nuestradata/audiencia-calculos";
import { lineaDeLectura, seccionActiva } from "@/components/nuestradata/navegacion";

describe("textos derivados del archivo de datos", () => {
  it("las fechas del periodo se leen igual que antes", () => {
    assert.equal(`desde el ${fechaLarga(periodo.desde)}`, "desde el 25 de mayo de 2026");
    assert.equal(
      `del ${fechaLarga(periodo.desde, false)} al ${fechaLarga(periodo.hasta)}`,
      "del 25 de mayo al 7 de diciembre de 2026",
    );
  });

  it("los meses completos van de junio a noviembre", () => {
    const completos = mesesCompletos();
    assert.ok(completos);
    assert.equal(`${mesLargo(completos.desde)} a ${mesLargo(completos.hasta)}`, "junio a noviembre");
  });

  it("los rangos destacados cubren de 35 a 54 años", () => {
    assert.deepEqual(intervaloDestacado(), { desde: "35", hasta: "54" });
  });

  it("el área metro se lista igual que antes", () => {
    assert.equal(listaConY(audiencia.areaMetro), "San Juan, Bayamón, Carolina, Guaynabo y Trujillo Alto");
  });

  it("la línea de referencia de la tasa es 10%", () => {
    assert.equal(pct(resumen.referenciaTasa, 0), "10%");
  });
});

describe("sección activa de la barra", () => {
  const secciones = [
    { id: "inicio", top: -900 },
    { id: "redes", top: 100 },
    { id: "audiencia", top: 600 },
    { id: "web", top: 900 },
    { id: "correo", top: 900 },
  ];

  it("marca la última sección que cruzó la línea", () => {
    assert.equal(seccionActiva(secciones, 150, false), "redes");
    assert.equal(seccionActiva(secciones, 650, false), "audiencia");
  });

  it("entre dos secciones a la misma altura marca la primera", () => {
    assert.equal(seccionActiva(secciones, 950, false), "web");
  });

  it("al final de la página marca la última", () => {
    assert.equal(seccionActiva(secciones, 950, true), "correo");
  });

  it("la línea baja al borde inferior en el último tramo", () => {
    assert.equal(lineaDeLectura(150, 900, 2000), 150);
    assert.equal(lineaDeLectura(150, 900, 300), 600);
    assert.equal(lineaDeLectura(150, 900, 0), 900);
  });
});
