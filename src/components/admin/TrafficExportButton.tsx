import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { collectTrafficRows, TRAFFIC_TABLES, type TrafficExport, type TrafficRow } from "@/lib/traffic-export";

export function TrafficExportButton() {
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<{ blob: Blob; filename: string } | null>(null);
  const [error, setError] = useState("");
  async function exportTraffic() {
    if (busy) return;
    setError("");
    try {
      if (ready) {
        const { deliverExcel } = await import("@/lib/mesas-aliadas-interes-excel");
        await deliverExcel(ready.blob, ready.filename);
        return;
      }
      setBusy(true);
      const capturedAt = new Date().toISOString();
      // Generated schema omits page_views; retain the generated session and RLS client.
      const client = supabase as unknown as SupabaseClient;
      const data: TrafficExport = { page_views: [], market_clicks: [], market_attendance_intentions: [], markets: [] };
      for (const table of TRAFFIC_TABLES) {
        data[table] = await collectTrafficRows(async (from, to) => {
          let query = client.from(table).select(table === "markets" ? "id,name,slug,view_count" : "*", { count: "exact" });
          if (table !== "markets") query = query.lte("created_at", capturedAt).order("created_at", { ascending: false });
          const result = await query.order("id", { ascending: false }).range(from, to);
          if (result.error) throw new Error("No se pudo leer el tráfico. Verifica tu acceso de administrador.");
          if (result.count === null) throw new Error("No se pudo verificar el total de registros.");
          return { rows: (result.data ?? []) as unknown as TrafficRow[], total: result.count };
        });
      }
      const { buildTrafficWorkbook } = await import("@/lib/traffic-export-excel");
      const blob = await buildTrafficWorkbook(data, capturedAt);
      setReady({ blob, filename: `rutamercado-trafico-completo-${capturedAt.slice(0, 10)}.xlsx` });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo preparar el Excel. Intenta nuevamente.");
    } finally { setBusy(false); }
  }
  return <div className="flex max-w-full flex-col items-start gap-1">
    <Button variant="outline" disabled={busy} onClick={exportTraffic} className="max-w-full whitespace-normal">
      {busy ? <LoaderCircle className="size-4 shrink-0 animate-spin" /> : <Download className="size-4 shrink-0" />}
      {busy ? "Preparando Excel…" : ready ? "Descargar Excel de tráfico" : "Exportar todo el tráfico"}
    </Button>
    {error && <p role="alert" className="max-w-sm text-sm text-destructive">{error}</p>}
  </div>;
}