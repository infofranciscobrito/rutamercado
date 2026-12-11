export const TRAFFIC_TABLES = ["page_views", "market_clicks", "market_attendance_intentions", "markets"] as const;
export type TrafficTable = (typeof TRAFFIC_TABLES)[number];
export type TrafficRow = { id: string; [key: string]: string | number | boolean | null };
export type TrafficExport = Record<TrafficTable, TrafficRow[]>;

/** Verify all batches against an exact count; never silently export partial data. */
export async function collectTrafficRows(fetchPage: (from: number, to: number) => Promise<{ rows: TrafficRow[]; total: number }>) {
  const rows: TrafficRow[] = [];
  let expected: number | undefined;
  while (true) {
    const batch = await fetchPage(rows.length, rows.length + 499);
    if (expected !== undefined && batch.total !== expected) throw new Error("Los registros cambiaron. Intenta nuevamente.");
    expected = batch.total;
    rows.push(...batch.rows);
    if (rows.length === expected) break;
    if (!batch.rows.length || rows.length > expected) throw new Error("No se pudo obtener todo el tráfico.");
  }
  if (new Set(rows.map((row) => row.id)).size !== rows.length) throw new Error("Los registros cambiaron. Intenta nuevamente.");
  return rows;
}