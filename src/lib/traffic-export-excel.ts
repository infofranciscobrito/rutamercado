import { classifyReferrer } from "./traffic-source";
import type { TrafficExport, TrafficRow, TrafficTable } from "./traffic-export";

const sheets: Record<TrafficTable, string> = {
  page_views: "Visitas", market_clicks: "Clics", market_attendance_intentions: "Intenciones", markets: "Mercados",
};
const fields: Record<TrafficTable, string[]> = {
  page_views: ["id", "page", "referrer", "user_agent", "created_at"],
  market_clicks: ["id", "market_id", "click_type", "created_at", "era_destacado", "traffic_source"],
  market_attendance_intentions: ["id", "market_id", "intention_type", "visitor_id", "created_at", "era_destacado", "traffic_source"],
  markets: ["id", "name", "slug", "view_count"],
};
export async function buildTrafficWorkbook(data: TrafficExport, capturedAt: string) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "RutaMercado";
  const summary = workbook.addWorksheet("Resumen");
  summary.columns = [{ header: "Dato", key: "dato", width: 44 }, { header: "Valor", key: "valor", width: 65 }];
  summary.addRows([
    ["Sitio", "rutamercadopr.com"], ["Exportado hasta (UTC)", capturedAt],
    ["Período", "Todo el histórico registrado"], ["Filtros", "Sin excluir tráfico interno ni de desarrollo"],
    ["Visitas registradas", data.page_views.length], ["Clics registrados", data.market_clicks.length],
    ["Intenciones registradas", data.market_attendance_intentions.length],
    ["Zona horaria de created_at", "UTC (valor original)"],
    ["Alcance", "Datos registrados por RutaMercado; las visitas no guardan el dominio de destino."],
  ]);
  const markets = new Map(data.markets.map((row) => [row.id, row["name"]]));
  for (const table of Object.keys(sheets) as TrafficTable[]) {
    const rows = data[table];
    const keys = [...new Set([...fields[table], ...rows.flatMap((row) => Object.keys(row))])];
    if (table === "page_views") keys.push("clasificacion_origen");
    if (table === "market_clicks" || table === "market_attendance_intentions") keys.push("nombre_mercado");
    const sheet = workbook.addWorksheet(sheets[table], { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.columns = keys.map((key) => ({ header: key, key, width: key === "user_agent" || key === "referrer" ? 60 : 32 }));
    rows.forEach((row) => {
      const values: TrafficRow = { ...row };
      if (table === "page_views") values["clasificacion_origen"] = classifyReferrer(typeof row["referrer"] === "string" ? row["referrer"] : null);
      if (typeof row["market_id"] === "string") values["nombre_mercado"] = markets.get(row["market_id"]) ?? "";
      sheet.addRow(values);
    });
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, sheet.rowCount), column: keys.length } };
  }
  workbook.eachSheet((sheet) => {
    sheet.getRow(1).font = { bold: true };
    sheet.eachRow((row) => { row.alignment = { vertical: "top", wrapText: true }; });
  });
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}