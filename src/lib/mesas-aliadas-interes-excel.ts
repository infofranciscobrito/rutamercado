import type { Database } from "@/integrations/supabase/types";
import { LABELS } from "./mesas-aliadas-interes-stats";

export type ExportRespuesta = Database["public"]["Tables"]["mesas_aliadas_interes"]["Row"];

export const EXCEL_COLUMNS = [
  { key: "id", header: "ID del registro", width: 38 },
  { key: "id_respuesta", header: "ID de la respuesta", width: 38 },
  { key: "categoria", header: "¿Qué vendes principalmente?", width: 40 },
  { key: "frecuencia", header: "Mercados al mes", width: 22 },
  { key: "ticket", header: "Compra promedio por cliente (USD)", width: 34 },
  { key: "descuento", header: "Descuento que ofrecerías", width: 26 },
  { key: "recibir", header: "¿Qué te gustaría recibir?", width: 65 },
  { key: "interes", header: "Interés en Mesas Aliadas", width: 42 },
  { key: "tipo", header: "Tipo de respuesta", width: 22 },
  { key: "negocio", header: "Nombre del negocio", width: 30 },
  { key: "instagram", header: "Instagram", width: 28 },
  { key: "email", header: "Correo electrónico", width: 38 },
  { key: "telefono", header: "Teléfono", width: 24 },
  { key: "consentimiento", header: "Consentimiento de contacto", width: 28 },
  { key: "origen", header: "Origen", width: 22 },
  { key: "dispositivo", header: "Dispositivo", width: 20 },
  { key: "is_test", header: "Respuesta de prueba", width: 24 },
  { key: "iniciada_en", header: "Inicio (hora de Puerto Rico)", width: 30 },
  { key: "completada_en", header: "Finalización (hora de Puerto Rico)", width: 34 },
  { key: "created_at", header: "Creación (hora de Puerto Rico)", width: 32 },
  { key: "updated_at", header: "Actualización (hora de Puerto Rico)", width: 34 },
] satisfies { key: keyof ExportRespuesta; header: string; width: number }[];

const label = (field: string, value: string) => LABELS[field]?.[value] ?? value;
const dateFormat = new Intl.DateTimeFormat("es-PR", {
  timeZone: "America/Puerto_Rico", day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
});
const formatDate = (value: string | null) => value ? dateFormat.format(new Date(value)) : "";

export function excelValues(row: ExportRespuesta): Record<keyof ExportRespuesta, string> {
  return {
    ...row,
    categoria: label("categoria", row.categoria),
    frecuencia: label("frecuencia", row.frecuencia),
    ticket: label("ticket", row.ticket),
    descuento: label("descuento", row.descuento),
    recibir: row.recibir.map((v) => label("recibir", v)).join("; "),
    interes: label("interes", row.interes),
    tipo: row.tipo === "anonima" ? "Anónima" : row.tipo === "con_contacto" ? "Con contacto" : row.tipo,
    negocio: row.negocio ?? "", instagram: row.instagram ?? "", email: row.email ?? "", telefono: row.telefono ?? "",
    consentimiento: row.consentimiento ? "Sí" : "No",
    dispositivo: row.dispositivo === "movil" ? "Móvil" : row.dispositivo === "escritorio" ? "Escritorio" : row.dispositivo ?? "",
    is_test: row.is_test ? "Sí — PRUEBA" : "No",
    iniciada_en: formatDate(row.iniciada_en), completada_en: formatDate(row.completada_en),
    created_at: formatDate(row.created_at), updated_at: formatDate(row.updated_at),
  };
}

// Each batch must include an exact count, so even a server-side row cap cannot truncate an export.
export async function collectExportRows(
  fetchPage: (from: number, to: number) => Promise<{ rows: ExportRespuesta[]; total: number }>,
  mostrarPruebas: boolean,
) {
  const rows: ExportRespuesta[] = [];
  let expectedTotal: number | undefined;
  while (true) {
    const page = await fetchPage(rows.length, rows.length + 499);
    if (expectedTotal !== undefined && page.total !== expectedTotal) throw new Error("Las respuestas cambiaron. Intenta nuevamente.");
    expectedTotal = page.total;
    rows.push(...page.rows);
    if (rows.length === expectedTotal) break;
    if (page.rows.length === 0 || rows.length > expectedTotal) throw new Error("No se pudieron obtener todas las respuestas.");
  }
  if (new Set(rows.map((r) => r.id)).size !== rows.length) throw new Error("Las respuestas cambiaron. Intenta nuevamente.");
  return rows.filter((r) => mostrarPruebas || !r.is_test)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id.localeCompare(a.id));
}

export async function buildInteresWorkbook(rows: ExportRespuesta[]) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "RutaMercado";
  const sheet = workbook.addWorksheet("Respuestas", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = EXCEL_COLUMNS.map((column) => ({ ...column }));
  rows.forEach((row) => sheet.addRow(excelValues(row)));
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: sheet.rowCount, column: EXCEL_COLUMNS.length } };
  sheet.eachRow((row, index) => {
    row.font = { name: "Arial", size: 11 };
    row.alignment = { vertical: "top", wrapText: true };
    row.eachCell((cell) => { cell.numFmt = "@"; });
    if (index === 1) {
      row.height = 42;
      row.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF18253F" } };
    }
  });
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export async function deliverExcel(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}