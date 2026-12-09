import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { audiencia } from "@/data/nuestradata";
import { pct } from "@/lib/formato";
import {
  edadPorRango,
  rankingCiudades,
  totalAreaMetro,
  totalRangosDestacados,
} from "@/components/nuestradata/audiencia-calculos";

describe("cálculos de la sección Audiencia", () => {
  it("los tres datos clave dan 83%, 58% y 62%", () => {
    assert.equal(pct(audiencia.genero.mujeres, 0), "83%");
    assert.equal(pct(totalRangosDestacados(), 0), "58%");
    assert.equal(pct(totalAreaMetro(), 0), "62%");
  });

  it("entre 35 y 54 años suma 0.583 y el área metro 0.622", () => {
    assert.equal(totalRangosDestacados().toFixed(3), "0.583");
    assert.equal(totalAreaMetro().toFixed(3), "0.622");
  });

  it("el total de cada rango de edad coincide con las cifras publicadas", () => {
    assert.deepEqual(
      edadPorRango().map((fila) => [fila.rango, pct(fila.total)]),
      [
        ["18-24", "2.2%"],
        ["25-34", "18.1%"],
        ["35-44", "27.5%"],
        ["45-54", "30.8%"],
        ["55-64", "15.6%"],
        ["65+", "5.8%"],
      ],
    );
  });

  it("solo 35-44 y 45-54 quedan resaltados", () => {
    assert.deepEqual(
      edadPorRango().filter((fila) => fila.destacado).map((fila) => fila.rango),
      ["35-44", "45-54"],
    );
  });

  it("San Juan ocupa el ancho completo y las demás ciudades son proporcionales", () => {
    const ranking = rankingCiudades();
    assert.equal(ranking.length, 9);
    assert.equal(ranking[0]?.ciudad, "San Juan");
    assert.equal(ranking[0]?.ancho, 1);
    assert.equal(ranking[1]?.ancho, 0.114 / 0.339);
    assert.deepEqual(ranking.map((fila) => fila.posicion), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("el género se muestra como 82.6% mujeres y 17.4% hombres", () => {
    assert.equal(pct(audiencia.genero.mujeres), "82.6%");
    assert.equal(pct(audiencia.genero.hombres), "17.4%");
  });
});
