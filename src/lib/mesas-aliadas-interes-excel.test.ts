import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildInteresWorkbook, collectExportRows, excelValues, EXCEL_COLUMNS, type ExportRespuesta } from "./mesas-aliadas-interes-excel";

const row = (overrides: Partial<ExportRespuesta> = {}): ExportRespuesta => ({
  id: "registro-1", id_respuesta: "respuesta-1", categoria: "mascotas", frecuencia: "2_3",
  ticket: "10_25", descuento: "10", recibir: ["nuevos", "reporte"], interes: "si",
  tipo: "con_contacto", negocio: "Negocio", instagram: "@negocio", email: "negocio@example.com",
  telefono: "0017875551234", consentimiento: true, origen: "email", dispositivo: "movil", is_test: false,
  iniciada_en: "2026-11-30T12:00:00Z", completada_en: "2026-11-30T12:05:00Z",
  created_at: "2026-11-30T12:05:00Z", updated_at: "2026-11-30T12:05:00Z", ...overrides,
});

describe("Excel completo de Mesas Aliadas", () => {
  it("incluye una columna por cada campo guardado y conserva ambas selecciones", () => {
    const source = row();
    assert.deepEqual(EXCEL_COLUMNS.map((c) => c.key).sort(), Object.keys(source).sort());
    const values = excelValues(source);
    assert.equal(Object.keys(values).length, 21);
    assert.equal(values.recibir.split("; ").length, 2);
    assert.equal(values.id_respuesta, "respuesta-1");
    assert.equal(values.telefono, "0017875551234");
    assert.equal(values.origen, "email");
    assert.equal(values.email, "negocio@example.com");
    assert.notEqual(values.categoria, "mascotas");
    assert.notEqual(values.interes, "si");
  });
  it("incluye anónimas y negativas sin fabricar datos de contacto", async () => {
    const source = row({ interes: "no", tipo: "anonima", negocio: null, instagram: null, email: null, telefono: null, consentimiento: false });
    const result = await collectExportRows(async () => ({ rows: [source], total: 1 }), false);
    assert.equal(result.length, 1);
    for (const field of ["negocio", "instagram", "email", "telefono"] as const) assert.equal(excelValues(source)[field], "");
  });
  it("excluye pruebas salvo cuando Mostrar pruebas está activo", async () => {
    const sources = [row(), row({ id: "prueba-1", is_test: true })];
    const fetchPage = async () => ({ rows: sources, total: 2 });
    assert.deepEqual((await collectExportRows(fetchPage, false)).map((r) => r.id), ["registro-1"]);
    assert.equal((await collectExportRows(fetchPage, true)).length, 2);
  });
  it("lee todos los lotes incluso si el servidor limita cada lote a menos de 500", async () => {
    const sources = Array.from({ length: 1003 }, (_, i) => row({ id: String(i) }));
    const offsets: number[] = [];
    const result = await collectExportRows(async (from, to) => {
      offsets.push(from);
      return { rows: sources.slice(from, Math.min(to + 1, from + 100)), total: sources.length };
    }, false);
    assert.equal(result.length, 1003);
    assert.deepEqual(offsets, [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
  });
  it("rechaza lotes incompletos o que cambian durante la lectura", async () => {
    await assert.rejects(collectExportRows(async () => ({ rows: [], total: 1 }), false));
    await assert.rejects(collectExportRows(async (from) => ({ rows: [row({ id: String(from) })], total: from === 0 ? 2 : 3 }), false));
    await assert.rejects(collectExportRows(async () => ({ rows: [row(), row()], total: 2 }), false));
  });
  it("ordena de más reciente a más antigua", async () => {
    const sources = [row({ id: "anterior", created_at: "2026-11-29T12:00:00Z" }), row({ id: "reciente" })];
    const result = await collectExportRows(async () => ({ rows: sources, total: 2 }), false);
    assert.deepEqual(result.map((r) => r.id), ["reciente", "anterior"]);
  });
  it("produce un XLSX válido con todos los campos, teléfono como texto y sin fórmulas inyectadas", async () => {
    const blob = await buildInteresWorkbook([row({ negocio: "=1+1" })]);
    const { default: ExcelJS } = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await blob.arrayBuffer());
    const sheet = workbook.getWorksheet("Respuestas");
    assert.ok(sheet);
    assert.equal(sheet.columnCount, 21);
    assert.equal(sheet.rowCount, 2);
    assert.equal(sheet.getCell(2, 10).value, "=1+1");
    assert.equal(sheet.getCell(2, 13).value, "0017875551234");
    sheet.eachRow((r) => r.eachCell((cell) => assert.notEqual(cell.type, ExcelJS.ValueType.Formula)));
  });
});