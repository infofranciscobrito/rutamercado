import { useEffect, useId, useState, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { historico, periodo, resumen } from "@/data/nuestradata";
import { compacto, fechaLarga, mesLargo, num, pct } from "@/lib/formato";
import {
  METRICAS,
  REDES,
  accionPorMes,
  indiceMejorMes,
  mesesCompletos,
  repartoSeguidores,
  serieRedes,
  tasaPorMes,
  type MetricaId,
  type PuntoSerie,
  type RedId,
} from "./redes-calculos";

const VERDE = "var(--color-rm-green)";
const MINT = "var(--color-rm-mint)";
const GOLD = "var(--color-rm-gold)";
const MUTED = "var(--color-rm-muted)";
const REJILLA = "color-mix(in srgb, var(--color-rm-muted) 8%, transparent)";
const EJE = { fill: MUTED, fontSize: 12 };
const DURACION = 400;

const TASAS = tasaPorMes();
const ACCIONES = accionPorMes();
const REPARTO = repartoSeguidores();
const COMPLETOS = mesesCompletos();

const mesDe = (nombre: string) => historico.find((mes) => mes.mes === nombre);
const JUNIO = mesDe("Jun");
const OCTUBRE = mesDe("Oct");
const MAYO = mesDe("May");
const DICIEMBRE = mesDe("Dic");

const CRECIMIENTO =
  JUNIO && OCTUBRE && MAYO && DICIEMBRE && COMPLETOS
    ? [
        {
          cifra: `×${(OCTUBRE.ig.visualizaciones / JUNIO.ig.visualizaciones).toFixed(1)}`,
          texto: `Visualizaciones de Instagram: de ${compacto(JUNIO.ig.visualizaciones)} en junio a ${compacto(OCTUBRE.ig.visualizaciones)} en octubre.`,
        },
        {
          cifra: pct(DICIEMBRE.ig.tasaInteraccion),
          texto: `Tasa de interacción en Instagram en diciembre (era ${pct(MAYO.ig.tasaInteraccion)} en mayo).`,
        },
        {
          cifra: compacto(resumen.promedioMensualVisualizaciones),
          texto: `Visualizaciones promedio al mes (${mesLargo(COMPLETOS.desde)} a ${mesLargo(COMPLETOS.hasta)}).`,
        },
      ]
    : [];

function useSinMovimiento() {
  const [sinMovimiento, setSinMovimiento] = useState(false);
  useEffect(() => {
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return sinMovimiento;
}

function Pastillas<T extends string>({
  nombre,
  opciones,
  activa,
  onChange,
  enRejilla = false,
}: {
  nombre: string;
  opciones: ReadonlyArray<{ id: T; etiqueta: string }>;
  activa: T;
  onChange: (id: T) => void;
  enRejilla?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={nombre}
      className={enRejilla ? "grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" : "flex flex-wrap gap-2"}
    >
      {opciones.map((opcion) => {
        const seleccionada = opcion.id === activa;
        return (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={seleccionada}
            onClick={() => onChange(opcion.id)}
            className={`min-h-10 rounded-full border px-3 py-2 text-[13px] font-semibold sm:px-4 sm:text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rm-green ${
              seleccionada
                ? "border-rm-green bg-rm-green text-rm-navy"
                : "border-rm-muted/25 text-rm-muted hover:border-rm-green hover:text-rm-cream"
            }`}
          >
            {opcion.etiqueta}
          </button>
        );
      })}
    </div>
  );
}

function Grafico({
  etiqueta,
  alto,
  children,
}: {
  etiqueta: string;
  alto: string;
  children: ReactNode;
}) {
  const hidratado = useHydrated();
  return (
    <div role="img" aria-label={etiqueta} className={`w-full ${alto}`}>
      {hidratado ? children : null}
    </div>
  );
}

function TablaDatos({
  titulo,
  columnas,
  filas,
}: {
  titulo: string;
  columnas: string[];
  filas: string[][];
}) {
  return (
    <Collapsible className="mt-4">
      <CollapsibleTrigger className="text-sm font-semibold text-rm-mint underline underline-offset-4 hover:text-rm-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rm-green">
        Ver tabla de datos
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm text-rm-muted">
            <caption className="sr-only">{titulo}</caption>
            <thead>
              <tr className="border-b border-rm-muted/20 text-rm-cream">
                {columnas.map((columna, i) => (
                  <th key={columna} scope="col" className={`py-2 font-semibold ${i > 0 ? "text-right" : ""}`}>
                    {columna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila[0]} className="border-b border-rm-muted/10">
                  {fila.map((celda, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="py-2 font-medium text-rm-cream">
                        {celda}
                      </th>
                    ) : (
                      <td key={i} className="py-2 text-right tabular-nums">
                        {celda}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function CajaTooltip({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="rounded-[12px] border border-rm-green bg-rm-deep px-4 py-3 text-sm shadow-lg">
      <p className="font-semibold text-rm-cream">{titulo}</p>
      {children}
    </div>
  );
}

function GraficoPrincipal() {
  const [metrica, setMetrica] = useState<MetricaId>("visualizaciones");
  const [red, setRed] = useState<RedId>("total");
  const sinMovimiento = useSinMovimiento();
  const degradado = `nd-redes-${useId().replace(/:/g, "")}`;

  const serie = serieRedes(metrica, red);
  const mejor = indiceMejorMes(serie);
  const ultimo = serie.length - 1;
  const nombreMetrica = METRICAS.find((m) => m.id === metrica)?.etiqueta ?? "";
  const nombreRed = REDES.find((r) => r.id === red)?.etiqueta ?? "";
  const titulo = `${nombreMetrica} · ${nombreRed}`;

  return (
    <article className="nd-card mt-10 p-5 md:p-8">
      <div className="flex flex-col gap-4">
        <Pastillas nombre="Métrica" opciones={METRICAS} activa={metrica} onChange={setMetrica} enRejilla />
        <Pastillas nombre="Red" opciones={REDES} activa={red} onChange={setRed} />
      </div>

      <div className="mt-6">
        <Grafico etiqueta={`Gráfico de área: ${titulo} por mes`} alto="h-[300px] md:h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={serie} margin={{ top: 34, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={degradado} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={VERDE} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={VERDE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={REJILLA} />
              <XAxis
                dataKey="etiqueta"
                tick={EJE}
                tickLine={false}
                axisLine={false}
                padding={{ left: 18, right: 18 }}
                interval={0}
              />
              <YAxis tickFormatter={compacto} tick={EJE} tickLine={false} axisLine={false} width={46} />
              <Tooltip
                cursor={{ stroke: MUTED, strokeOpacity: 0.3 }}
                content={({ active, payload }) => {
                  const punto = payload?.[0]?.payload as PuntoSerie | undefined;
                  if (!active || !punto) return null;
                  return (
                    <CajaTooltip titulo={punto.mes}>
                      <p className="mt-1 text-rm-mint">
                        <span data-testid="tooltip-valor" className="text-base font-bold text-rm-cream">
                          {num(punto.valor)}
                        </span>{" "}
                        {nombreMetrica.toLowerCase()}
                      </p>
                      {punto.notaParcial ? <p className="mt-1 text-xs text-rm-gold">{punto.notaParcial}</p> : null}
                    </CajaTooltip>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="valor"
                stroke={VERDE}
                strokeWidth={3}
                fill={`url(#${degradado})`}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
                activeDot={{ r: 7, fill: VERDE, stroke: "var(--color-rm-deep)", strokeWidth: 2 }}
                dot={(props: { cx?: number; cy?: number; index?: number }) => {
                  const { cx, cy, index = -1 } = props;
                  if (cx === undefined || cy === undefined) return <g key={`punto-${index}`} />;
                  if (index !== mejor) {
                    return <circle key={`punto-${index}`} cx={cx} cy={cy} r={5} fill={VERDE} />;
                  }
                  return (
                    <g key={`punto-${index}`} data-testid="mejor-mes" data-mes={serie[index]?.mes}>
                      <circle cx={cx} cy={cy} r={9} fill={GOLD} stroke="var(--color-rm-deep)" strokeWidth={2} />
                      <text
                        x={cx}
                        y={cy - 16}
                        textAnchor={index === 0 ? "start" : index === ultimo ? "end" : "middle"}
                        dx={index === 0 ? -9 : index === ultimo ? 9 : 0}
                        fill={GOLD}
                        fontSize={12}
                        fontWeight={700}
                      >
                        Mejor mes
                      </text>
                    </g>
                  );
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Grafico>
      </div>

      <p className="mt-3 text-[13px] text-rm-muted">* Mes parcial.</p>
      <TablaDatos
        titulo={`${titulo} por mes`}
        columnas={["Mes", titulo]}
        filas={serie.map((punto) => [punto.etiqueta, num(punto.valor)])}
      />
    </article>
  );
}

function GraficoTasa() {
  const sinMovimiento = useSinMovimiento();
  return (
    <article className="nd-card p-5 md:p-8">
      <h3 className="font-display text-2xl text-rm-cream">Tasa de interacción en Instagram</h3>
      <div className="mt-6">
        <Grafico etiqueta="Gráfico de línea: tasa de interacción en Instagram por mes" alto="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={TASAS} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={REJILLA} />
              <XAxis dataKey="mes" tick={EJE} tickLine={false} axisLine={false} padding={{ left: 12, right: 12 }} interval={0} />
              <YAxis
                domain={[0, 0.15]}
                ticks={[0, 0.05, 0.1, 0.15]}
                tickFormatter={(valor: number) => pct(valor, 0)}
                tick={EJE}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <Tooltip
                cursor={{ stroke: MUTED, strokeOpacity: 0.3 }}
                content={({ active, payload }) => {
                  const punto = payload?.[0]?.payload as (typeof TASAS)[number] | undefined;
                  if (!active || !punto) return null;
                  return (
                    <CajaTooltip titulo={punto.mes}>
                      <p className="mt-1 text-base font-bold text-rm-gold">{pct(punto.tasa)}</p>
                    </CajaTooltip>
                  );
                }}
              />
              <ReferenceLine
                y={resumen.referenciaTasa}
                stroke={MINT}
                strokeDasharray="5 5"
                label={{ value: pct(resumen.referenciaTasa, 0), position: "insideBottomRight", fill: MINT, fontSize: 12, fontWeight: 700 }}
              />
              <Line
                type="monotone"
                dataKey="tasa"
                stroke={GOLD}
                strokeWidth={3}
                dot={{ r: 4, fill: GOLD, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: GOLD }}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
              />
            </LineChart>
          </ResponsiveContainer>
        </Grafico>
      </div>
      <p className="mt-3 text-[13px] text-rm-muted">
        Interacciones ÷ cuentas alcanzadas. Promedio del periodo: {pct(resumen.tasaInteraccionIG)}.
      </p>
      <TablaDatos
        titulo="Tasa de interacción en Instagram por mes"
        columnas={["Mes", "Tasa de interacción"]}
        filas={TASAS.map((fila) => [fila.mes, pct(fila.tasa)])}
      />
    </article>
  );
}

function GraficoAccion() {
  const sinMovimiento = useSinMovimiento();
  return (
    <article className="nd-card p-5 md:p-8">
      <h3 className="font-display text-2xl text-rm-cream">Visitas al perfil y clics al enlace</h3>
      <div className="mt-6">
        <Grafico etiqueta="Gráfico de barras: visitas al perfil y clics al enlace por mes" alto="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ACCIONES} margin={{ top: 12, right: 8, bottom: 0, left: 0 }} barGap={2}>
              <CartesianGrid vertical={false} stroke={REJILLA} />
              <XAxis dataKey="mes" tick={EJE} tickLine={false} axisLine={false} interval={0} />
              <YAxis tickFormatter={compacto} tick={EJE} tickLine={false} axisLine={false} width={40} />
              <Tooltip
                cursor={{ fill: MUTED, fillOpacity: 0.06 }}
                content={({ active, payload }) => {
                  const punto = payload?.[0]?.payload as (typeof ACCIONES)[number] | undefined;
                  if (!active || !punto) return null;
                  return (
                    <CajaTooltip titulo={punto.mes}>
                      <p className="mt-1 text-rm-muted">
                        <span className="font-bold text-rm-cream">{num(punto.visitas)}</span> visitas al perfil
                      </p>
                      <p className="text-rm-muted">
                        <span className="font-bold text-rm-cream">{num(punto.clics)}</span> clics al enlace
                      </p>
                    </CajaTooltip>
                  );
                }}
              />
              <Bar dataKey="visitas" fill={VERDE} radius={[6, 6, 0, 0]} isAnimationActive={!sinMovimiento} animationDuration={DURACION} />
              <Bar dataKey="clics" fill={MINT} radius={[6, 6, 0, 0]} isAnimationActive={!sinMovimiento} animationDuration={DURACION} />
            </BarChart>
          </ResponsiveContainer>
        </Grafico>
      </div>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-rm-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-rm-green" /> Visitas al perfil
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-rm-mint" /> Clics al enlace
        </li>
      </ul>
      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <dd className="font-display text-4xl leading-none text-rm-gold">{num(resumen.visitasPerfil)}</dd>
          <dt className="mt-2 text-sm text-rm-muted">visitas al perfil</dt>
        </div>
        <div>
          <dd className="font-display text-4xl leading-none text-rm-gold">{num(resumen.clicsEnlace)}</dd>
          <dt className="mt-2 text-sm text-rm-muted">clics al enlace</dt>
        </div>
      </dl>
      <TablaDatos
        titulo="Visitas al perfil y clics al enlace por mes"
        columnas={["Mes", "Visitas al perfil", "Clics al enlace"]}
        filas={ACCIONES.map((fila) => [fila.mes, num(fila.visitas), num(fila.clics)])}
      />
    </article>
  );
}

function SeguidoresPorRed() {
  return (
    <article className="mt-6 rounded-[24px] bg-rm-cream p-6 text-rm-navy md:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12">
        <p className="font-display text-[44px] leading-none md:text-[56px]">
          {num(resumen.seguidoresActuales)} <span className="whitespace-nowrap">seguidores</span>
        </p>
        <div className="min-w-0">
          <div
            role="img"
            aria-label={`Instagram ${pct(REPARTO.ig)}, Facebook ${pct(REPARTO.fb)} de los seguidores`}
            className="flex h-6 w-full overflow-hidden rounded-full"
          >
            <div className="bg-rm-green-dark" style={{ width: `${REPARTO.ig * 100}%` }} />
            <div className="bg-rm-navy" style={{ width: `${REPARTO.fb * 100}%` }} />
          </div>
          <div className="mt-3 flex justify-between gap-4 text-sm">
            <p>
              <span className="flex items-center gap-2 font-semibold">
                <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-rm-green-dark" />
                Instagram
              </span>
              {num(resumen.seguidoresIG)} · {pct(REPARTO.ig)}
            </p>
            <p className="text-right">
              <span className="flex items-center justify-end gap-2 font-semibold">
                <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-rm-navy" />
                Facebook
              </span>
              {num(resumen.seguidoresFB)} · {pct(REPARTO.fb)}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-8 flex items-center gap-2 border-t border-rm-navy/15 pt-5 text-base font-semibold">
        <TrendingUp aria-hidden="true" className="h-5 w-5 shrink-0" />
        +{num(resumen.nuevosSeguidores)} nuevos seguidores en el periodo
      </p>
    </article>
  );
}

export function SeccionRedes() {
  return (
    <section id="redes" className="nd-section mx-auto w-full max-w-[1200px] px-6 py-12 md:px-12 md:py-16">
      <span className="nd-pill nd-pill-green">Redes sociales</span>
      <h2 className="mt-6 font-display text-[34px] leading-tight text-rm-cream md:text-[48px]">
        Crecemos <em className="text-rm-gold">mes a mes</em>
      </h2>
      <p className="mt-4 text-lg text-rm-muted">Instagram y Facebook, del {fechaLarga(periodo.desde, false)} al {fechaLarga(periodo.hasta)}.</p>

      <GraficoPrincipal />

      <div className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
        {CRECIMIENTO.map(({ cifra, texto }) => (
          <article key={cifra} className="nd-card p-6">
            <p className="font-display text-[48px] leading-none text-rm-gold">{cifra}</p>
            <p className="mt-4 text-sm leading-relaxed text-rm-muted">{texto}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GraficoTasa />
        <GraficoAccion />
      </div>

      <SeguidoresPorRed />
    </section>
  );
}
