import { useEffect, useState, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import mrMercadoSenalando from "@/assets/nuestradata/mrmercado-senalando.png.asset.json";
import { audiencia } from "@/data/nuestradata";
import { listaConY, num, pct } from "@/lib/formato";
import {
  edadPorRango,
  intervaloDestacado,
  rankingCiudades,
  totalAreaMetro,
  totalRangosDestacados,
  type FilaEdad,
} from "./audiencia-calculos";

const VERDE_OSCURO = "var(--color-rm-green-dark)";
const NAVY = "var(--color-rm-navy)";
const GOLD = "var(--color-rm-gold)";
const DURACION = 400;

const EDADES = edadPorRango();
const CIUDADES = rankingCiudades();
const MAXIMO_EDAD = Math.max(...EDADES.map((fila) => fila.total));
const DESTACADOS = EDADES.filter((fila) => fila.destacado);
const PRIMER_DESTACADO = DESTACADOS[0]?.rango;
const ULTIMO_DESTACADO = DESTACADOS[DESTACADOS.length - 1]?.rango;
const INTERVALO = intervaloDestacado();

const GENERO = [
  { nombre: "Mujeres", valor: audiencia.genero.mujeres, color: VERDE_OSCURO },
  { nombre: "Hombres", valor: audiencia.genero.hombres, color: NAVY },
];

const DATOS_CLAVE = [
  { cifra: pct(audiencia.genero.mujeres, 0), texto: "son mujeres" },
  { cifra: pct(totalRangosDestacados(), 0), texto: `tiene entre ${INTERVALO.desde} y ${INTERVALO.hasta} años` },
  {
    cifra: pct(totalAreaMetro(), 0),
    texto: `vive en el área metro: ${listaConY(audiencia.areaMetro)}`,
  },
];

const FONDO = {
  backgroundColor: "var(--color-rm-cream)",
  backgroundImage:
    "radial-gradient(color-mix(in srgb, var(--color-rm-navy) 6%, transparent) 1.5px, transparent 1.5px)",
  backgroundSize: "36px 36px",
};

const TARJETA = "rounded-[24px] border border-rm-navy/[0.08] bg-white p-5 md:p-8";

function useSinMovimiento() {
  const [sinMovimiento, setSinMovimiento] = useState(false);
  useEffect(() => {
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return sinMovimiento;
}

function Grafico({ etiqueta, className, children }: { etiqueta: string; className: string; children: ReactNode }) {
  const hidratado = useHydrated();
  return (
    <div role="img" aria-label={etiqueta} className={className}>
      {hidratado ? children : null}
    </div>
  );
}

function Leyenda({ conPorcentaje = false }: { conPorcentaje?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-rm-navy">
      {GENERO.map((grupo) => (
        <li key={grupo.nombre} className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: grupo.color }} />
          <span>{grupo.nombre}</span>
          {conPorcentaje ? <span className="font-bold tabular-nums">{pct(grupo.valor)}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function TarjetaGenero() {
  const sinMovimiento = useSinMovimiento();
  return (
    <article className={TARJETA} data-testid="audiencia-genero">
      <h3 className="font-display text-2xl text-rm-navy">Género</h3>
      <div className="relative mx-auto mt-6 h-[240px] w-full max-w-[280px]">
        <Grafico
          etiqueta={`Gráfico de dona: ${pct(audiencia.genero.mujeres)} mujeres y ${pct(audiencia.genero.hombres)} hombres`}
          className="h-full w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={GENERO}
                dataKey="valor"
                nameKey="nombre"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="none"
                isAnimationActive={!sinMovimiento}
                animationDuration={DURACION}
              >
                {GENERO.map((grupo) => (
                  <Cell key={grupo.nombre} fill={grupo.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Grafico>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-rm-navy">
          <p className="font-display text-[40px] leading-none">{pct(audiencia.genero.mujeres)}</p>
          <p className="mt-1 text-sm">mujeres</p>
        </div>
      </div>
      <div className="mt-6 flex justify-center">
        <Leyenda conPorcentaje />
      </div>
    </article>
  );
}

function TarjetaEdad() {
  const sinMovimiento = useSinMovimiento();
  return (
    <article className={`${TARJETA} lg:col-span-2`} data-testid="audiencia-edad">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl text-rm-navy">Edad</h3>
        <Leyenda />
      </div>
      <div className="mt-6">
        <Grafico
          etiqueta={`Gráfico de barras por rango de edad: ${EDADES.map((fila) => `${fila.rango}, ${pct(fila.total)}`).join("; ")}`}
          className="h-[320px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={EDADES} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }} barCategoryGap="28%">
              <XAxis type="number" hide domain={[0, MAXIMO_EDAD]} />
              <YAxis
                type="category"
                dataKey="rango"
                width={52}
                tickLine={false}
                axisLine={false}
                tick={{ fill: NAVY, fontSize: 13, fontWeight: 600 }}
              />
              {PRIMER_DESTACADO && ULTIMO_DESTACADO ? (
                <ReferenceArea y1={PRIMER_DESTACADO} y2={ULTIMO_DESTACADO} fill={GOLD} fillOpacity={0.2} stroke="none" radius={12} />
              ) : null}
              <Tooltip
                cursor={{ fill: NAVY, fillOpacity: 0.05 }}
                content={({ active, payload }) => {
                  const fila = payload?.[0]?.payload as FilaEdad | undefined;
                  if (!active || !fila) return null;
                  return (
                    <div className="rounded-[12px] border border-rm-navy/15 bg-white px-4 py-3 text-sm text-rm-navy shadow-lg">
                      <p className="font-bold">{fila.rango} años</p>
                      <p className="mt-1">
                        Mujeres: <span data-testid="tooltip-mujeres" className="font-bold">{pct(fila.mujeres)}</span>
                      </p>
                      <p>
                        Hombres: <span data-testid="tooltip-hombres" className="font-bold">{pct(fila.hombres)}</span>
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="mujeres" stackId="edad" fill={VERDE_OSCURO} radius={[6, 0, 0, 6]} isAnimationActive={!sinMovimiento} animationDuration={DURACION} />
              <Bar dataKey="hombres" stackId="edad" fill={NAVY} radius={[0, 6, 6, 0]} isAnimationActive={!sinMovimiento} animationDuration={DURACION}>
                <LabelList
                  dataKey="total"
                  position="right"
                  offset={10}
                  fill={NAVY}
                  fontSize={13}
                  fontWeight={700}
                  formatter={(valor: unknown) => (typeof valor === "number" ? pct(valor) : "")}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Grafico>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-rm-navy/70">
        <span aria-hidden="true" className="h-3 w-5 shrink-0 rounded-sm bg-rm-gold/20 ring-1 ring-rm-navy/10" />
        Rangos con más seguidores: {INTERVALO.desde} a {INTERVALO.hasta} años.
      </p>
    </article>
  );
}

function TarjetaCiudades() {
  const [activa, setActiva] = useState<number | null>(null);
  return (
    <article className={TARJETA} data-testid="audiencia-ciudades">
      <h3 className="font-display text-2xl text-rm-navy">Ciudades principales</h3>
      <ol className="mt-6 grid gap-x-12 gap-y-1 lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-5">
        {CIUDADES.map((fila) => {
          const seleccionada = activa === fila.posicion;
          return (
            <li
              key={fila.ciudad}
              tabIndex={0}
              data-testid="ciudad-fila"
              onClick={() => setActiva(fila.posicion)}
              onBlur={() => setActiva((actual) => (actual === fila.posicion ? null : actual))}
              className="group grid grid-cols-[1.25rem_minmax(0,1fr)_3.25rem] items-center gap-x-3 gap-y-1.5 rounded-xl lg:grid-cols-[1.25rem_6.75rem_minmax(0,1fr)_3.25rem] px-2 py-2.5 text-sm text-rm-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rm-green"
            >
              <span className="text-right font-bold tabular-nums text-rm-navy/75">{fila.posicion}</span>
              <span className="min-w-0 truncate font-semibold">{fila.ciudad}</span>
              <span aria-hidden="true" className="col-span-2 col-start-2 row-start-2 block h-2.5 overflow-hidden rounded-full bg-rm-navy/[0.08] lg:col-span-1 lg:col-start-3 lg:row-start-1">
                <span
                  data-testid="ciudad-barra"
                  className={`block h-full rounded-full transition-colors group-hover:bg-rm-green group-focus:bg-rm-green ${
                    seleccionada ? "bg-rm-green" : "bg-rm-green-dark"
                  }`}
                  style={{ width: `${fila.ancho * 100}%` }}
                />
              </span>
              <span className="text-right font-bold tabular-nums lg:col-start-4 lg:row-start-1">{pct(fila.pct)}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex flex-wrap gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-rm-green px-4 py-2 text-sm font-semibold text-rm-navy">
          Puerto Rico <span className="font-bold tabular-nums">{pct(audiencia.paises.puertoRico)}</span>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-rm-navy px-4 py-2 text-sm font-semibold text-rm-cream">
          Estados Unidos <span className="font-bold tabular-nums">{pct(audiencia.paises.estadosUnidos)}</span>
        </span>
      </div>
    </article>
  );
}

export function SeccionAudiencia() {
  return (
    <section id="audiencia" className="nd-section overflow-hidden text-rm-navy" style={FONDO}>
      <div className="mx-auto w-full max-w-[1200px] px-6 py-14 md:px-12 md:py-20">
        <header className="flex items-start justify-between gap-8">
          <div className="min-w-0 max-w-2xl md:pt-6">
            <span className="nd-pill bg-rm-navy text-rm-gold">Nuestra audiencia</span>
            <h2 className="mt-6 font-display text-4xl leading-tight text-rm-navy md:text-5xl">
              ¿Quién nos <em className="text-rm-navy">sigue</em>?
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-rm-navy/80">
              Perfil de los {num(audiencia.seguidores)} seguidores de @rutamercadopr en Instagram, al {audiencia.fecha}.
            </p>
          </div>
          <div className="relative hidden h-[260px] w-[230px] shrink-0 md:block" data-testid="audiencia-mrmercado">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rm-green/20"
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

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {DATOS_CLAVE.map((dato) => (
            <article key={dato.texto} className={TARJETA} data-testid="audiencia-dato-clave">
              <p className="font-display text-[56px] leading-none text-rm-navy">{dato.cifra}</p>
              <p className="mt-3 text-base leading-snug text-rm-navy">{dato.texto}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <TarjetaGenero />
          <TarjetaEdad />
        </div>

        <div className="mt-5">
          <TarjetaCiudades />
        </div>

        <p className="mt-8 text-[13px] text-rm-navy/75">
          Fuente: Meta Business Suite → Insights → Audiencia (Instagram).
        </p>
      </div>
    </section>
  );
}
