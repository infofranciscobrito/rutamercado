import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { collectTrafficRows, type TrafficExport } from "./traffic-export";
import { buildTrafficWorkbook } from "./traffic-export-excel";

describe("Exportación completa del tráfico", () => {
  it("incluye todo el histórico incluso por encima del límite de 1000 registros", async () => {
    const source = Array.from({ length: 1207 }, (_, i) => ({ id: String(i), created_at: "2020-01-01T00:00:00Z" }));
    const offsets: number[] = [];
    const rows = await collectTrafficRows(async (from, to) => {
      offsets.push(from);
      return { rows: source.slice(from, Math.min(to + 1, from + 100)), total: source.length };
    });
    assert.equal(rows.length, 1207);
    assert.deepEqual(rows, source);
    assert.equal(offsets.at(-1), 1200);
  });
  it("rechaza una exportación parcial, conteos cambiantes o filas duplicadas", async () => {
    await assert.rejects(collectTrafficRows(async () => ({ rows: [], total: 2 })));
    await assert.rejects(collectTrafficRows(async (from) => ({ rows: [{ id: String(from) }], total: from ? 3 : 2 })));
    await assert.rejects(collectTrafficRows(async () => ({ rows: [{ id: "a" }, { id: "a" }], total: 2 })));
  });
  it("admite tráfico vacío sin inventar registros", async () => {
    assert.deepEqual(await collectTrafficRows(async () => ({ rows: [], total: 0 })), []);
  });
  it("conserva todos los campos, tráfico interno, desarrollo y externo en un Excel válido", async () => {
    const data: TrafficExport = {
      page_views: [
        { id: "externo", page: "=1+1", referrer: null, user_agent: "Agente", created_at: "2020-01-01T00:00:00Z", campo_nuevo: "original" },
        { id: "interno", page: "/", referrer: "https://rutamercadopr.com/", user_agent: null, created_at: "2026-12-11T12:00:00Z" },
        { id: "desarrollo", page: "/", referrer: "http://localhost:8080/", user_agent: null, created_at: "2026-12-11T12:00:00Z" },
      ],
      market_clicks: [{ id: "clic", market_id: "m", click_type: "click_phone", created_at: "2026-12-11T12:00:00Z", era_destacado: false, traffic_source: null }],
      market_attendance_intentions: [{ id: "intencion", market_id: "m", visitor_id: "000123", intention_type: "interested", created_at: "2026-12-11T12:00:00Z", era_destacado: true, traffic_source: "externo" }],
      markets: [{ id: "m", name: "Mercado", slug: "mercado", view_count: 7 }],
    };
    const blob = await buildTrafficWorkbook(data, "2026-12-11T12:00:00Z");
    assert.ok(blob.size > 0);
    const { default: ExcelJS } = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await blob.arrayBuffer());
    assert.deepEqual(workbook.worksheets.map((sheet) => sheet.name), ["Resumen", "Visitas", "Clics", "Intenciones", "Mercados"]);
    const visits = workbook.getWorksheet("Visitas");
    assert.ok(visits);
    assert.equal(visits.rowCount, 4);
    assert.equal(visits.getCell(2, 2).value, "=1+1");
    assert.equal(visits.getCell(2, 6).value, "original");
    assert.deepEqual([2, 3, 4].map((r) => visits.getCell(r, 7).value), ["externo", "interno", "desarrollo"]);
    assert.equal(workbook.getWorksheet("Clics")?.getCell(2, 7).value, "Mercado");
    assert.equal(workbook.getWorksheet("Intenciones")?.getCell(2, 4).value, "000123");
    workbook.eachSheet((sheet) => sheet.eachRow((row) => row.eachCell((cell) => assert.notEqual(cell.type, ExcelJS.ValueType.Formula))));
  });
});