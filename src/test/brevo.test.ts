import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { listaDeCampana, tipoDeCampana } from "../data/brevoConfig";
import { fechaCorta, parsearCampanas, resumirBrevo } from "../lib/brevo";
import { num, pct } from "../lib/formato";

const CSV = readFileSync(new URL("../../public/data/brevo-campanas.csv", import.meta.url), "utf8");
const datos = resumirBrevo(parsearCampanas(CSV));

test("lee las 7 campañas en orden cronológico, del 11 nov al 2 dic", () => {
  assert.equal(datos.campanas.length, 7);
  assert.deepEqual(datos.campanas.map((c) => c.id), [13, 14, 15, 16, 17, 18, 19]);
  assert.equal(datos.periodo, "11 nov – 2 dic 2026");
  assert.equal(fechaCorta(datos.campanas[2]!.fecha), "20 nov");
  assert.equal(datos.campanas[0]!.fecha.getHours(), 7);
});

test("KPIs: 1,398 entregados, 32.1% apertura, 2.4% clic y 331 contactos por semana", () => {
  assert.equal(num(datos.totales.entregados), "1,398");
  assert.equal(pct(datos.totales.tasaApertura), "32.1%");
  assert.equal(pct(datos.totales.tasaClic), "2.4%");
  assert.equal(num(datos.alcanceSemanal), "331");
});

test("calidad de la lista: 99.4% entregados, 0 quejas y 0.14% de bajas", () => {
  assert.equal(pct(datos.totales.tasaEntrega), "99.4%");
  assert.equal(datos.totales.quejas, 0);
  assert.equal(pct(datos.totales.tasaBajas, 2), "0.14%");
});

test("listas: suscriptores 109 · 37.0% · 2.8%; comerciantes 222 · 28.2% · 0.2%", () => {
  const { suscriptores, comerciantes } = datos.porLista;
  assert.equal(suscriptores.contactos, 109);
  assert.equal(pct(suscriptores.tasaApertura), "37.0%");
  assert.equal(pct(suscriptores.tasaClic), "2.8%");
  assert.equal(suscriptores.campanas, 2);
  assert.equal(comerciantes.contactos, 222);
  assert.equal(pct(comerciantes.tasaApertura), "28.2%");
  assert.equal(pct(comerciantes.tasaClic), "0.2%");
  assert.equal(comerciantes.campanas, 3);
});

test("mejor apertura y más clics", () => {
  assert.equal(datos.mejorApertura?.asunto, "🚨Ruta de mercados del 12 al 15 de noviembre");
  assert.equal(pct(datos.mejorApertura?.tasaApertura ?? 0), "37.4%");
  assert.equal(datos.mejorClic?.asunto, "¿Quieres vender más en los mercados?");
  assert.equal(pct(datos.mejorClic?.tasaClic ?? 0), "5.2%");
});

test("Apple MPP: 276 aperturas y 52% con ellas", () => {
  assert.equal(num(datos.totales.aperturasMPP), "276");
  assert.equal(pct(datos.totales.aperturaConMPP, 0), "52%");
});

test("la campaña del 20 nov es la única especial y es de comerciantes", () => {
  const especiales = datos.campanas.filter((c) => c.tipo === "especial");
  assert.deepEqual(especiales.map((c) => c.id), [15]);
  assert.equal(especiales[0]?.lista, "comerciantes");
});

test("campañas nuevas se clasifican por su nombre", () => {
  assert.equal(listaDeCampana(99, "Ruta 12-08-2026_SUB"), "suscriptores");
  assert.equal(listaDeCampana(99, "Ruta 12-08-2026_copy"), "suscriptores");
  assert.equal(listaDeCampana(99, "Ruta 12-08-2026_Negocios"), "comerciantes");
  assert.equal(listaDeCampana(99, "Ruta 12-08-2026"), "ambas");
  assert.equal(tipoDeCampana(99, "Ruta 12-08-2026"), "newsletter");
  assert.equal(tipoDeCampana(99, "Aviso especial"), "especial");
});

test("recalcula las tasas con conteos e ignora los porcentajes de Brevo", () => {
  const alterado = CSV.replace("36.70%", "99.99%");
  assert.notEqual(alterado, CSV);
  assert.deepEqual(resumirBrevo(parsearCampanas(alterado)).totales, datos.totales);
});

test("al quitar una fila del CSV cambian todas las cifras", () => {
  const lineas = CSV.split("\n");
  const sinUltima = resumirBrevo(parsearCampanas([lineas[0], ...lineas.slice(2)].join("\n")));
  assert.equal(sinUltima.campanas.length, 6);
  assert.equal(num(sinUltima.totales.entregados), "1,289");
  assert.notEqual(sinUltima.totales.tasaApertura, datos.totales.tasaApertura);
  assert.equal(sinUltima.alcanceSemanal, 107 + 222);
  assert.equal(sinUltima.periodo, "11 nov – 1 dic 2026");
});

test("acepta BOM y un CSV vacío sin romperse", () => {
  assert.equal(parsearCampanas(`\uFEFF${CSV}`).length, 7);
  const vacio = resumirBrevo(parsearCampanas(""));
  assert.equal(vacio.totales.tasaApertura, 0);
  assert.equal(vacio.periodo, "");
  assert.equal(vacio.mejorApertura, null);
});
