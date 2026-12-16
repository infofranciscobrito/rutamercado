import { useEffect, useState, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import { Activity, Eye, FileText, MapPin } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { traficoWeb } from "@/data/nuestradata";
import { compacto, decimal, num, pct } from "@/lib/formato";
import {
  canalesWeb,
  dispositivosWeb,
  diasPeriodoWeb,
  fechaWeb,
  mejorDiaWeb,
  paginasWeb,
  periodoWeb,
  periodoDiarioWeb,
  resumenWeb,
  textoParticipacion,
} from "./web-calculos";

const VERDE = "var(--color-rm-green)";
const NAVY = "var(--color-rm-navy)";
const GOLD = "var(--color-rm-gold)";
const REJILLA = "color-mix(in srgb, var(--color-rm-navy) 10%, transparent)";
const EJE = { fill: NAVY, fillOpacity: 0.65, fontSize: 12 };
const DURACION = 400;
const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rm-green";
const TARJETA = "rounded-[24px] border border-rm-navy/[0.08] bg-white p-5 text-rm-navy md:p-8";
const FONDO = {
  backgroundColor: "var(--color-rm-cream)",
  backgroundImage:
    "radial-gradient(color-mix(in srgb, var(--color-rm-navy) 6%, transparent) 1.5px, transparent 1.5px)",
  backgroundSize: "36px 36px",
};

const RESUMEN = resumenWeb();
const MEJOR_DIA = mejorDiaWeb();
const CANALES = canalesWeb();
const PAGINAS = paginasWeb();
const DISPOSITIVOS = dispositivosWeb();
const COLORES_CANALES: Record<string, string> = {
  directo: "bg-rm-green",
  busqueda: "bg-rm-navy",
  social: "bg-rm-gold",
  referencia: "bg-rm-green-dark",
  ia: "bg-rm-mint",
  anuncios: "bg-rm-deep",
};
const COLORES_DISPOSITIVOS: Record<string, string> = {
  mobile: "bg-rm-green",
  desktop: "bg-rm-navy",
  tablet: "bg-rm-gold",
  unknown: "bg-rm-muted",
};

function useSinMovimiento() {
  const [sinMovimiento, setSinMovimiento] = useState(false);
  useEffect(() => {
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return sinMovimiento;
}

function Grafico({ children }: { children: ReactNode }) {
  const hidratado = useHydrated();
  return (
    <div
      role="img"
      aria-label={`Gráfico diario de visitas y páginas vistas del ${periodoDiarioWeb()}. El día con más visitas de este detalle fue ${fechaWeb(MEJOR_DIA.fecha)}, con ${num(MEJOR_DIA.visitas)}.`}
      className="h-[320px] w-full"
    >
      {hidratado ? children : null}
    </div>
  );
}

function Indicadores() {
  const indicadores = [
    { etiqueta: "Visitas", icono: Activity, valor: num(traficoWeb.visitas), detalle: `${diasPeriodoWeb()} días de historial` },
    { etiqueta: "Páginas vistas", icono: Eye, valor: num(traficoWeb.paginasVistas), detalle: "En todo el sitio" },
    { etiqueta: "Páginas por visita", icono: FileText, valor: decimal(RESUMEN.paginasPorVisita), detalle: "Promedio del periodo" },
    {
      etiqueta: `Desde ${RESUMEN.paisPrincipal.nombre}`,
      icono: MapPin,
      valor: pct(RESUMEN.participacionPaisPrincipal),
      detalle: `${num(RESUMEN.paisPrincipal.visitas)} visitas`,
    },
  ];
  return (
    <div className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
      {indicadores.map(({ etiqueta, icono: Icono, valor, detalle }) => (
        <article key={etiqueta} className={TARJETA} data-testid="web-kpi">
          <Icono aria-hidden="true" className="h-6 w-6 text-rm-green-dark" strokeWidth={1.8} />
          <p className="mt-5 whitespace-nowrap font-display text-[38px] leading-none text-rm-navy sm:text-[44px] lg:text-[56px]">
            {valor}
          </p>
          <p className="mt-3 text-sm font-semibold leading-snug text-rm-navy">{etiqueta}</p>
          <p className="mt-1 text-[13px] leading-snug text-rm-navy/70">{detalle}</p>
        </article>
      ))}
    </div>
  );
}

function ActividadDiaria() {
  const sinMovimiento = useSinMovimiento();
  return (
    <article className={`${TARJETA} mt-5`} data-testid="web-actividad">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-2xl text-rm-navy">Actividad diaria</h3>
          <p className="mt-2 text-sm leading-relaxed text-rm-navy/70">
            Detalle reciente: {periodoDiarioWeb()}. El mejor día de este detalle fue {fechaWeb(MEJOR_DIA.fecha)}: {num(MEJOR_DIA.visitas)} visitas.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-rm-navy" aria-label="Leyenda">
          <li className="flex items-center gap-2"><span className="h-2.5 w-5 rounded-full bg-rm-green" aria-hidden="true" />Visitas</li>
          <li className="flex items-center gap-2"><span className="h-2.5 w-5 rounded-full bg-rm-navy" aria-hidden="true" />Páginas vistas</li>
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-rm-gold" aria-hidden="true" />Mejor día</li>
        </ul>
      </div>
      <div className="mt-6">
        <Grafico>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={traficoWeb.diario} margin={{ top: 28, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={REJILLA} />
              <XAxis
                dataKey="fecha"
                tickFormatter={(fecha: string) => fechaWeb(fecha)}
                tick={EJE}
                tickLine={false}
                axisLine={false}
                interval="equidistantPreserveStart"
                minTickGap={28}
                padding={{ left: 8, right: 8 }}
              />
              <YAxis tick={EJE} tickFormatter={compacto} tickLine={false} axisLine={false} width={42} />
              <Tooltip
                cursor={{ stroke: NAVY, strokeOpacity: 0.2 }}
                content={({ active, payload }) => {
                  const dia = payload?.[0]?.payload as (typeof traficoWeb.diario)[number] | undefined;
                  if (!active || !dia) return null;
                  return (
                    <div className="rounded-[12px] border border-rm-navy/15 bg-white px-4 py-3 text-sm text-rm-navy shadow-lg">
                      <p className="font-bold">{fechaWeb(dia.fecha, true)}</p>
                      <p className="mt-1">Visitas: <span className="font-bold">{num(dia.visitas)}</span></p>
                      <p>Páginas vistas: <span className="font-bold">{num(dia.paginas)}</span></p>
                    </div>
                  );
                }}
              />
              <ReferenceDot
                x={MEJOR_DIA.fecha}
                y={MEJOR_DIA.visitas}
                r={7}
                fill={GOLD}
                stroke={NAVY}
                strokeWidth={2}
                label={{ value: "Mejor día", position: "top", fill: NAVY, fontSize: 12, fontWeight: 700 }}
              />
              <Line
                type="monotone"
                dataKey="paginas"
                stroke={NAVY}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
              />
              <Line
                type="monotone"
                dataKey="visitas"
                stroke={VERDE}
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
              />
            </LineChart>
          </ResponsiveContainer>
        </Grafico>
      </div>
      <Collapsible className="mt-4">
        <CollapsibleTrigger className={`text-sm font-semibold text-rm-navy underline underline-offset-4 ${FOCO}`}>
          Ver tabla de datos
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-3 max-h-80 overflow-auto">
            <table className="w-full text-left text-sm text-rm-navy">
              <caption className="sr-only">Visitas y páginas vistas por día</caption>
              <thead>
                <tr className="border-b border-rm-navy/15">
                  <th scope="col" className="py-2 font-semibold">Fecha</th>
                  <th scope="col" className="py-2 text-right font-semibold">Visitas</th>
                  <th scope="col" className="py-2 text-right font-semibold">Páginas vistas</th>
                </tr>
              </thead>
              <tbody>
                {traficoWeb.diario.map((dia) => (
                  <tr key={dia.fecha} className="border-b border-rm-navy/10">
                    <th scope="row" className="py-2 font-medium">{fechaWeb(dia.fecha, true)}</th>
                    <td className="py-2 text-right tabular-nums">{num(dia.visitas)}</td>
                    <td className="py-2 text-right tabular-nums">{num(dia.paginas)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </article>
  );
}

function Canales() {
  return (
    <article className={TARJETA} data-testid="web-canales">
      <h3 className="font-display text-2xl text-rm-navy">Cómo llegan al sitio</h3>
      <p className="mt-2 text-sm leading-relaxed text-rm-navy/70">Visitas según su canal de llegada · {periodoWeb()}.</p>
      <ol className="mt-6 space-y-5">
        {CANALES.map((fila) => (
          <li key={fila.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 font-semibold">{fila.nombre}</span>
              <span className="shrink-0 text-right font-bold tabular-nums">
                {textoParticipacion(fila.visitas, traficoWeb.visitas)}
              </span>
            </div>
            <span aria-hidden="true" className="mt-2 block h-2.5 overflow-hidden rounded-full bg-rm-navy/[0.08]">
              <span
                className={`block h-full rounded-full ${COLORES_CANALES[fila.id] ?? "bg-rm-navy"}`}
                style={{ width: `${fila.ancho * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-xs leading-relaxed text-rm-navy/75">
        El desglose histórico de la fuente difiere en {num(RESUMEN.diferenciaCanales)} visitas del total; no debe sumarse como un reparto exacto.
      </p>
    </article>
  );
}

function Dispositivos() {
  return (
    <article className={TARJETA} data-testid="web-dispositivos">
      <h3 className="font-display text-2xl text-rm-navy">Dispositivos utilizados</h3>
      <p className="mt-2 text-sm leading-relaxed text-rm-navy/70">
        {num(RESUMEN.dispositivosIdentificados)} visitas con dispositivo identificado.
      </p>
      <ol className="mt-6 space-y-5">
        {DISPOSITIVOS.map((fila) => (
          <li key={fila.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{fila.nombre}</span>
              <span className="shrink-0 text-right font-bold tabular-nums">
                {textoParticipacion(fila.visitas, RESUMEN.dispositivosIdentificados)}
              </span>
            </div>
            <span aria-hidden="true" className="mt-2 block h-2.5 overflow-hidden rounded-full bg-rm-navy/[0.08]">
              <span
                className={`block h-full rounded-full ${COLORES_DISPOSITIVOS[fila.id] ?? "bg-rm-navy"}`}
                style={{ width: `${fila.ancho * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}

function PaginasMasVisitadas() {
  return (
    <article className={`${TARJETA} mt-5`} data-testid="web-paginas">
      <h3 className="font-display text-2xl text-rm-navy">Páginas más visitadas</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-rm-navy/70">
        Visitas que pasaron por cada página. Una misma visita puede incluir varias páginas.
      </p>
      <ol className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {PAGINAS.map((fila, indice) => (
          <li key={fila.ruta}>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-3 text-sm">
              <span className="font-bold tabular-nums text-rm-navy/60">{indice + 1}</span>
              <span className="min-w-0 font-semibold">{fila.nombre}</span>
              <span className="shrink-0 font-bold tabular-nums">{num(fila.visitas)}</span>
            </div>
            <span aria-hidden="true" className="ml-7 mt-2 block h-2.5 overflow-hidden rounded-full bg-rm-navy/[0.08]">
              <span
                className={`block h-full rounded-full ${indice === 0 ? "bg-rm-green" : "bg-rm-navy"}`}
                style={{ width: `${fila.ancho * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function SeccionWeb() {
  return (
    <section id="web" className="nd-section overflow-hidden text-rm-navy" style={FONDO}>
      <div className="mx-auto w-full max-w-[1200px] px-6 py-14 md:px-12 md:py-20">
        <header className="max-w-3xl">
          <span className="nd-pill bg-rm-navy text-rm-gold">Tráfico web</span>
          <h2 className="mt-6 font-display text-4xl leading-tight text-rm-navy md:text-5xl">
            Tráfico de <em className="text-rm-navy">rutamercadopr.com</em>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-rm-navy/80">
            Historial registrado desde {fechaWeb(traficoWeb.periodo.desde, true)}: cómo llegan las visitas y qué páginas visitan.
          </p>
          <p className="mt-3 text-sm font-semibold text-rm-navy/70">
            {periodoWeb()} · Hora de Puerto Rico
          </p>
        </header>
        <Indicadores />
        <aside className={`${TARJETA} mt-5`} aria-label="Períodos de medición">
          <p className="text-sm leading-relaxed text-rm-navy/80">
            La medición cambió el {fechaWeb(traficoWeb.cambioMedicion, true)}. El acumulado incluye ambas etapas; no se deben interpretar diferencias entre ellas como crecimiento o caída del tráfico.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {traficoWeb.etapas.map((etapa) => (
              <div key={etapa.desde}>
                <p className="text-sm font-semibold">{fechaWeb(etapa.desde)} – {fechaWeb(etapa.hasta, true)}</p>
                <p className="mt-1 text-sm">{num(etapa.visitas)} visitas · {num(etapa.paginas)} páginas vistas</p>
              </div>
            ))}
          </div>
        </aside>
        <ActividadDiaria />
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Canales />
          <Dispositivos />
        </div>
        <PaginasMasVisitadas />
        <p className="mt-8 text-[13px] leading-relaxed text-rm-navy/75">
          Fuente: {traficoWeb.fuente}. Datos actualizados al {traficoWeb.actualizado}. El historial comienza en el primer día con registros disponibles; no confirma la fecha de lanzamiento. El acumulado incluye el tráfico registrado en todo el sitio, también en páginas administrativas. Una visita es una sesión de navegador, no una persona única. «Directo / sin referente» significa que no se registró una fuente de referencia. El dispositivo no quedó clasificado en {num(RESUMEN.dispositivosSinClasificar)} visitas adicionales. La gráfica y su tabla muestran únicamente el detalle reciente indicado, no todo el historial. Este reporte es un corte fechado, no una consulta en vivo.
        </p>
      </div>
    </section>
  );
}
