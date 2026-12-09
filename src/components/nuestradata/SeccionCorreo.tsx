import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import { MailOpen, MousePointerClick, Send, Users, type LucideIcon } from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import mrMercadoSenalando from "@/assets/nuestradata/mrmercado-senalando.png.asset.json";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fechaConAnio,
  fechaCorta,
  useBrevo,
  type Campana,
  type DatosBrevo,
  type ListaPublica,
  type ResumenLista,
} from "@/lib/brevo";
import { fechaLarga, num, pct } from "@/lib/formato";
import { CifraAnimada } from "./CifraAnimada";

const VERDE = "var(--color-rm-green)";
const MINT = "var(--color-rm-mint)";
const GOLD = "var(--color-rm-gold)";
const MUTED = "var(--color-rm-muted)";
const DEEP = "var(--color-rm-deep)";
const BLANCO = "var(--color-rm-on-accent)";
const BARRAS = "color-mix(in srgb, var(--color-rm-muted) 25%, transparent)";
const REJILLA = "color-mix(in srgb, var(--color-rm-muted) 8%, transparent)";
const EJE = { fill: MUTED, fontSize: 12 };
const DURACION = 400;
const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rm-green";

const LISTAS: Record<Campana["lista"], { etiqueta: string; color: string; oscuro: string; claro: string }> = {
  suscriptores: { etiqueta: "Suscriptores", color: MINT, oscuro: "bg-rm-mint text-rm-navy", claro: "bg-rm-green text-rm-navy" },
  comerciantes: { etiqueta: "Comerciantes", color: GOLD, oscuro: "bg-rm-gold text-rm-navy", claro: "bg-rm-gold text-rm-navy" },
  ambas: { etiqueta: "Ambas listas", color: BLANCO, oscuro: "bg-white text-rm-navy", claro: "bg-rm-navy text-rm-cream" },
};

const TASAS = [
  { id: "tasaApertura", etiqueta: "Apertura" },
  { id: "tasaClic", etiqueta: "Clic" },
  { id: "clicSobreApertura", etiqueta: "Clic sobre apertura" },
] as const;

type TasaId = (typeof TASAS)[number]["id"];

/** Las cifras animadas cuentan en enteros: las tasas se animan en décimas de punto porcentual. */
const aDecimas = (tasa: number) => Math.round(tasa * 1000);
const formatoTasa = (decimas: number) => pct(decimas / 1000);

function useSinMovimiento() {
  const [sinMovimiento, setSinMovimiento] = useState(false);
  useEffect(() => {
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return sinMovimiento;
}

function PastillaLista({ lista, sobre }: { lista: Campana["lista"]; sobre: "oscuro" | "claro" }) {
  const info = LISTAS[lista];
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${info[sobre]}`}>
      {info.etiqueta}
    </span>
  );
}

function Indicadores({ datos }: { datos: DatosBrevo }) {
  const { totales, alcanceSemanal } = datos;
  const indicadores: Array<{ etiqueta: string; icono: LucideIcon; valor: number; formato: (n: number) => string }> = [
    { etiqueta: "Correos entregados", icono: Send, valor: totales.entregados, formato: num },
    { etiqueta: "Tasa de apertura", icono: MailOpen, valor: aDecimas(totales.tasaApertura), formato: formatoTasa },
    { etiqueta: "Tasa de clic", icono: MousePointerClick, valor: aDecimas(totales.tasaClic), formato: formatoTasa },
    { etiqueta: "Contactos por semana", icono: Users, valor: alcanceSemanal, formato: num },
  ];
  const calidad = [
    `${pct(totales.tasaEntrega)} entregados`,
    `${num(totales.quejas)} quejas de spam`,
    `${pct(totales.tasaBajas, 2)} de bajas`,
  ];
  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {indicadores.map(({ etiqueta, icono: Icono, valor, formato }) => (
          <article key={etiqueta} className="nd-card p-3 sm:p-5 md:p-6" data-testid="correo-kpi">
            <Icono aria-hidden="true" className="h-6 w-6 text-rm-mint" strokeWidth={1.8} />
            <p className="mt-5 whitespace-nowrap font-display text-[40px] leading-none text-rm-gold lg:text-[56px]">
              <CifraAnimada valor={valor} formato={formato} />
            </p>
            <p className="mt-3 text-sm leading-snug text-rm-muted">{etiqueta}</p>
          </article>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Calidad de la lista">
        {calidad.map((texto) => (
          <li
            key={texto}
            data-testid="correo-calidad"
            className="rounded-full border border-rm-mint/40 px-3 py-1.5 text-[13px] font-semibold text-rm-mint"
          >
            {texto}
          </li>
        ))}
      </ul>
    </>
  );
}

function Medidor({ etiqueta, tasa }: { etiqueta: string; tasa: number }) {
  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm">
      <span className="text-rm-muted">{etiqueta}</span>
      <span aria-hidden="true" className="block h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
        <span className="block h-full rounded-full bg-rm-green" style={{ width: `${Math.min(tasa, 1) * 100}%` }} />
      </span>
      <span className="text-right font-bold tabular-nums text-rm-cream">{pct(tasa)}</span>
    </div>
  );
}

const TARJETAS_LISTA: Array<{ id: ListaPublica; titulo: string; pastilla: string; clase: string; texto: string }> = [
  {
    id: "suscriptores",
    titulo: "Suscriptores",
    pastilla: "Visitantes",
    clase: "nd-pill-green",
    texto: "Personas que buscan a qué mercado ir cada semana.",
  },
  {
    id: "comerciantes",
    titulo: "Comerciantes",
    pastilla: "Vendors y negocios",
    clase: "nd-pill-gold",
    texto: "Vendors, artesanos y pequeños negocios que participan en los mercados.",
  },
];

function Listas({ porLista }: { porLista: Record<ListaPublica, ResumenLista> }) {
  const { suscriptores, comerciantes } = porLista;
  const mayor: ListaPublica | null =
    suscriptores.tasaApertura > comerciantes.tasaApertura
      ? "suscriptores"
      : comerciantes.tasaApertura > suscriptores.tasaApertura
        ? "comerciantes"
        : null;
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
      {TARJETAS_LISTA.map((tarjeta) => {
        const lista = porLista[tarjeta.id];
        return (
          <article key={tarjeta.id} className="nd-card p-6 md:p-8" data-testid={`correo-lista-${tarjeta.id}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`nd-pill ${tarjeta.clase}`}>{tarjeta.pastilla}</span>
              {mayor === tarjeta.id ? (
                <span className="rounded-full border border-rm-gold/60 px-2.5 py-1 text-xs font-bold text-rm-gold">
                  Mayor apertura
                </span>
              ) : null}
            </div>
            <h3 className="mt-5 font-sans text-sm font-semibold text-rm-muted">{tarjeta.titulo}</h3>
            <p className="mt-1 font-display text-[40px] leading-none text-rm-gold">{num(lista.contactos)} contactos</p>
            <div className="mt-6 grid gap-3">
              <Medidor etiqueta="Apertura" tasa={lista.tasaApertura} />
              <Medidor etiqueta="Clic" tasa={lista.tasaClic} />
            </div>
            <p className="mt-6 text-sm leading-relaxed text-rm-muted">{tarjeta.texto}</p>
          </article>
        );
      })}
    </div>
  );
}

type PuntoCampana = { id: number; entregados: number; tasa: number; campana: Campana };

function Punto({ cx, cy, campana, radio }: { cx: number; cy: number; campana: Campana; radio: number }) {
  const color = LISTAS[campana.lista].color;
  if (campana.tipo === "especial") {
    const r = radio + 2;
    return (
      <polygon
        data-testid="correo-punto"
        data-forma="rombo"
        data-lista={campana.lista}
        points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
        fill={color}
        stroke={DEEP}
        strokeWidth={2}
      />
    );
  }
  return (
    <circle
      data-testid="correo-punto"
      data-forma="circulo"
      data-lista={campana.lista}
      cx={cx}
      cy={cy}
      r={radio}
      fill={color}
      stroke={DEEP}
      strokeWidth={2}
    />
  );
}

function TablaGrafico({ campanas }: { campanas: readonly Campana[] }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <Collapsible className="mt-4" open={abierta} onOpenChange={setAbierta}>
      <CollapsibleTrigger className={`text-sm font-semibold text-rm-mint underline underline-offset-4 hover:text-rm-cream print:hidden ${FOCO}`}>
        Ver tabla de datos
      </CollapsibleTrigger>
      {/* Siempre está en el documento para que salga expandida al imprimir. */}
      <div className={abierta ? "" : "hidden print:block"} data-testid="correo-tabla-grafico">
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm text-rm-muted">
            <caption className="sr-only">Entregados y tasas por campaña</caption>
            <thead>
              <tr className="border-b border-rm-muted/20 text-rm-cream">
                {["Fecha", "Lista", "Entregados", "Apertura", "Clic", "Clic sobre apertura"].map((columna, i) => (
                  <th key={columna} scope="col" className={`py-2 pr-3 font-semibold ${i > 1 ? "text-right" : ""}`}>
                    {columna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campanas.map((campana) => (
                <tr key={campana.id} className="border-b border-rm-muted/10">
                  <th scope="row" className="whitespace-nowrap py-2 pr-3 font-medium text-rm-cream">
                    {fechaCorta(campana.fecha)}
                  </th>
                  <td className="whitespace-nowrap py-2 pr-3">{LISTAS[campana.lista].etiqueta}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{num(campana.entregados)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{pct(campana.tasaApertura)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{pct(campana.tasaClic)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{pct(campana.clicSobreApertura)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Collapsible>
  );
}

function GraficoCampanas({ campanas }: { campanas: readonly Campana[] }) {
  const [tasa, setTasa] = useState<TasaId>("tasaApertura");
  const hidratado = useHydrated();
  const sinMovimiento = useSinMovimiento();
  const nombreTasa = TASAS.find((opcion) => opcion.id === tasa)?.etiqueta ?? "";
  const puntos: PuntoCampana[] = campanas.map((campana) => ({
    id: campana.id,
    entregados: campana.entregados,
    tasa: campana[tasa],
    campana,
  }));
  const porId = new Map(campanas.map((campana) => [campana.id, campana]));

  return (
    <article className="nd-card mt-6 p-5 md:p-8" data-testid="correo-grafico" aria-label="Gráfico de campañas">
      <div role="group" aria-label="Tasa" className="flex flex-wrap gap-2">
        {TASAS.map((opcion) => {
          const seleccionada = opcion.id === tasa;
          return (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={seleccionada}
              onClick={() => setTasa(opcion.id)}
              className={`min-h-10 rounded-full border px-3 py-2 text-[13px] font-semibold transition-colors sm:px-4 sm:text-sm ${FOCO} ${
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

      <div
        role="img"
        aria-label={`Gráfico por campaña: correos entregados en barras y ${nombreTasa.toLowerCase()} en línea`}
        className="mt-6 h-[320px] w-full md:h-[400px]"
      >
        {hidratado ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={puntos} margin={{ top: 16, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={REJILLA} />
              <XAxis
                dataKey="id"
                tickFormatter={(id: number) => {
                  const campana = porId.get(id);
                  return campana ? fechaCorta(campana.fecha) : "";
                }}
                tick={EJE}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={4}
              />
              <YAxis yAxisId="entregados" tickFormatter={num} tick={EJE} tickLine={false} axisLine={false} width={36} />
              <YAxis
                yAxisId="tasa"
                orientation="right"
                tickFormatter={(valor: number) => pct(valor, 0)}
                tick={EJE}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <Tooltip
                cursor={{ fill: MUTED, fillOpacity: 0.06 }}
                content={({ active, payload }) => {
                  const punto = payload?.[0]?.payload as PuntoCampana | undefined;
                  if (!active || !punto) return null;
                  const { campana } = punto;
                  return (
                    <div
                      data-testid="correo-tooltip"
                      className="max-w-[260px] rounded-[12px] border border-rm-green bg-rm-deep px-4 py-3 text-sm shadow-lg"
                    >
                      <p className="font-semibold text-rm-cream">{fechaLarga(fechaConAnio(campana.fecha))}</p>
                      <p className="mt-1 leading-snug text-rm-muted">{campana.asunto}</p>
                      <p className="mt-2">
                        <PastillaLista lista={campana.lista} sobre="oscuro" />
                      </p>
                      <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 text-rm-mint">
                        <dt>Entregados</dt>
                        <dd className="text-right font-bold tabular-nums text-rm-cream">{num(campana.entregados)}</dd>
                        <dt>Apertura</dt>
                        <dd className="text-right font-bold tabular-nums text-rm-cream">{pct(campana.tasaApertura)}</dd>
                        <dt>Clic</dt>
                        <dd className="text-right font-bold tabular-nums text-rm-cream">{pct(campana.tasaClic)}</dd>
                        <dt>Clic sobre apertura</dt>
                        <dd className="text-right font-bold tabular-nums text-rm-cream">{pct(campana.clicSobreApertura)}</dd>
                      </dl>
                      <p className="mt-2 text-xs text-rm-muted">Aperturas de Apple MPP: {num(campana.aperturasMPP)}</p>
                    </div>
                  );
                }}
              />
              <Bar
                yAxisId="entregados"
                dataKey="entregados"
                fill={BARRAS}
                radius={[6, 6, 0, 0]}
                maxBarSize={64}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
              />
              <Line
                yAxisId="tasa"
                type="monotone"
                dataKey="tasa"
                stroke={VERDE}
                strokeWidth={3}
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
                dot={(props: { cx?: number; cy?: number; index?: number; payload?: PuntoCampana }) => {
                  const { cx, cy, index = -1, payload } = props;
                  if (cx === undefined || cy === undefined || !payload) return <g key={`punto-${index}`} />;
                  return <Punto key={`punto-${index}`} cx={cx} cy={cy} campana={payload.campana} radio={6} />;
                }}
                activeDot={(props: { cx?: number; cy?: number; payload?: PuntoCampana }) => {
                  const { cx, cy, payload } = props;
                  if (cx === undefined || cy === undefined || !payload) return <g />;
                  return <Punto cx={cx} cy={cy} campana={payload.campana} radio={8} />;
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : null}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-rm-muted" aria-label="Leyenda">
        {(Object.keys(LISTAS) as Array<Campana["lista"]>).map((lista) => (
          <li key={lista} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: LISTAS[lista].color }} />
            {LISTAS[lista].etiqueta}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rotate-45 bg-rm-muted" />
          Campaña especial
        </li>
      </ul>

      <TablaGrafico campanas={campanas} />
    </article>
  );
}

function Destacada({ titulo, campana, tasa }: { titulo: string; campana: Campana; tasa: number }) {
  return (
    <article className="nd-card p-6 md:p-8" data-testid="correo-destacada">
      <span className="nd-pill border border-rm-muted/25 text-rm-mint">{titulo}</span>
      <p className="mt-5 font-display text-2xl leading-snug text-rm-cream">«{campana.asunto}»</p>
      <p className="mt-4 font-display text-[56px] leading-none text-rm-gold">{pct(tasa)}</p>
      <p className="mt-3 text-sm text-rm-muted">
        {fechaConAnio(campana.fecha)} · {LISTAS[campana.lista].etiqueta}
      </p>
    </article>
  );
}

const COLUMNAS = [
  { id: "fecha", etiqueta: "Fecha", numerica: false, inicial: "desc" },
  { id: "asunto", etiqueta: "Asunto", numerica: false, inicial: "asc" },
  { id: "lista", etiqueta: "Lista", numerica: false, inicial: "asc" },
  { id: "entregados", etiqueta: "Entregados", numerica: true, inicial: "desc" },
  { id: "apertura", etiqueta: "Apertura", numerica: true, inicial: "desc" },
  { id: "clic", etiqueta: "Clic", numerica: true, inicial: "desc" },
] as const;

type ColumnaId = (typeof COLUMNAS)[number]["id"];
type Direccion = "asc" | "desc";

function comparar(a: Campana, b: Campana, columna: ColumnaId): number {
  switch (columna) {
    case "fecha":
      return a.fecha.getTime() - b.fecha.getTime() || a.id - b.id;
    case "asunto":
      return a.asunto.localeCompare(b.asunto, "es");
    case "lista":
      return LISTAS[a.lista].etiqueta.localeCompare(LISTAS[b.lista].etiqueta, "es");
    case "entregados":
      return a.entregados - b.entregados;
    case "apertura":
      return a.tasaApertura - b.tasaApertura;
    case "clic":
      return a.tasaClic - b.tasaClic;
  }
}

function TablaCampanas({ campanas }: { campanas: readonly Campana[] }) {
  const [orden, setOrden] = useState<{ columna: ColumnaId; direccion: Direccion }>({ columna: "fecha", direccion: "desc" });
  const filas = useMemo(() => {
    const signo = orden.direccion === "asc" ? 1 : -1;
    return [...campanas].sort((a, b) => signo * comparar(a, b, orden.columna) || b.fecha.getTime() - a.fecha.getTime());
  }, [campanas, orden]);

  const ordenar = (columna: ColumnaId, inicial: Direccion) =>
    setOrden((actual) =>
      actual.columna === columna
        ? { columna, direccion: actual.direccion === "asc" ? "desc" : "asc" }
        : { columna, direccion: inicial },
    );

  return (
    <article className="mt-6 rounded-[24px] bg-rm-cream p-5 text-rm-navy md:p-8" data-testid="correo-tabla" aria-label="Tabla de campañas">
      <table className="hidden w-full text-left text-sm md:table">
        <caption className="sr-only">Campañas de correo; toca un encabezado para reordenar</caption>
        <thead>
          <tr className="border-b border-rm-navy/20">
            {COLUMNAS.map((columna) => {
              const activa = orden.columna === columna.id;
              return (
                <th
                  key={columna.id}
                  scope="col"
                  aria-sort={activa ? (orden.direccion === "asc" ? "ascending" : "descending") : "none"}
                  className={`py-2 pr-3 ${columna.numerica ? "text-right" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => ordenar(columna.id, columna.inicial)}
                    className={`inline-flex items-center gap-1 rounded font-bold text-rm-navy hover:underline ${FOCO}`}
                  >
                    {columna.etiqueta}
                    <span aria-hidden="true" className={`w-3 text-center ${activa ? "" : "opacity-30"}`}>
                      {activa ? (orden.direccion === "asc" ? "↑" : "↓") : "↕"}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {filas.map((campana) => (
            <tr key={campana.id} className="border-b border-rm-navy/10" data-testid="correo-fila">
              <td className="whitespace-nowrap py-3 pr-3 font-semibold tabular-nums">{fechaConAnio(campana.fecha)}</td>
              <td className="py-3 pr-3">{campana.asunto}</td>
              <td className="py-3 pr-3">
                <PastillaLista lista={campana.lista} sobre="claro" />
              </td>
              <td className="py-3 pr-3 text-right tabular-nums">{num(campana.entregados)}</td>
              <td className="py-3 pr-3 text-right font-bold tabular-nums">{pct(campana.tasaApertura)}</td>
              <td className="py-3 pr-3 text-right font-bold tabular-nums">{pct(campana.tasaClic)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="grid gap-3 md:hidden">
        {filas.map((campana) => (
          <li key={campana.id} className="rounded-2xl border border-rm-navy/[0.08] bg-white p-4" data-testid="correo-tarjeta">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold tabular-nums">{fechaConAnio(campana.fecha)}</span>
              <PastillaLista lista={campana.lista} sobre="claro" />
            </div>
            <p className="mt-2 font-semibold leading-snug">{campana.asunto}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-rm-navy/75">Entregados</dt>
                <dd className="font-bold tabular-nums">{num(campana.entregados)}</dd>
              </div>
              <div>
                <dt className="text-rm-navy/75">Apertura</dt>
                <dd className="font-bold tabular-nums">{pct(campana.tasaApertura)}</dd>
              </div>
              <div>
                <dt className="text-rm-navy/75">Clic</dt>
                <dd className="font-bold tabular-nums">{pct(campana.tasaClic)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Esqueleto() {
  const base = "rounded-[24px] bg-rm-cream/10";
  return (
    <div aria-busy="true" aria-label="Cargando los datos de correo" data-testid="correo-cargando">
      <div className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className={`${base} h-[150px] lg:h-[176px]`} />
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
        <Skeleton className={`${base} h-[280px]`} />
        <Skeleton className={`${base} h-[280px]`} />
      </div>
      <Skeleton className={`${base} mt-6 h-[480px]`} />
    </div>
  );
}

function Contenido({ datos }: { datos: DatosBrevo }) {
  const { campanas, totales, porLista, mejorApertura, mejorClic } = datos;
  return (
    <>
      <Indicadores datos={datos} />
      <Listas porLista={porLista} />
      <GraficoCampanas campanas={campanas} />
      {mejorApertura && mejorClic ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
          <Destacada titulo="Mejor apertura" campana={mejorApertura} tasa={mejorApertura.tasaApertura} />
          <Destacada titulo="Más clics" campana={mejorClic} tasa={mejorClic.tasaClic} />
        </div>
      ) : null}
      <TablaCampanas campanas={campanas} />
      <p className="mt-6 text-[13px] leading-relaxed text-rm-muted" data-testid="correo-nota">
        Fuente: Brevo, exportación de campañas. La tasa de apertura cuenta aperturas únicas rastreables y excluye las{" "}
        {num(totales.aperturasMPP)} aperturas automáticas de Apple Mail (Apple MPP); con ellas sería{" "}
        {pct(totales.aperturaConMPP, 0)}. Clic = clics únicos ÷ correos entregados.
      </p>
    </>
  );
}

function Estado({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="nd-card mt-10 p-6 text-sm text-rm-muted">
      {children}
    </p>
  );
}

export function SeccionCorreo() {
  const datos = useBrevo();
  const listo = !datos.cargando && !datos.error && datos.campanas.length > 0;
  return (
    <section id="correo" className="nd-section nd-hero overflow-hidden">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-12 md:px-12 md:py-16">
        <header className="flex items-start justify-between gap-8">
          <div className="min-w-0 max-w-2xl md:pt-6">
            <span className="nd-pill nd-pill-green">Correo electrónico</span>
            <h2 className="mt-6 font-display text-[34px] leading-tight text-rm-cream md:text-[48px]">
              Directo al <em className="text-rm-gold">buzón</em>
            </h2>
            <p className="mt-4 text-lg text-rm-muted" data-testid="correo-subtitulo">
              {listo
                ? `Nuestro newsletter semanal de mercados · ${num(datos.campanas.length)} campañas · ${datos.periodo}.`
                : "Nuestro newsletter semanal de mercados."}
            </p>
          </div>
          <div className="relative hidden h-[240px] w-[204px] shrink-0 md:block">
            <div
              aria-hidden="true"
              className="nd-glow absolute left-1/2 top-1/2 aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            />
            <img
              src={mrMercadoSenalando.url}
              alt="MrMercado señalando hacia abajo"
              width={908}
              height={1071}
              loading="lazy"
              decoding="async"
              className="relative h-full w-full object-contain"
            />
          </div>
        </header>

        {datos.cargando ? (
          <Esqueleto />
        ) : listo ? (
          <Contenido datos={datos} />
        ) : (
          <Estado>No pudimos cargar los datos de correo.</Estado>
        )}
      </div>
    </section>
  );
}
