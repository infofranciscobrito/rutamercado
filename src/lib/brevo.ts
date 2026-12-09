import { useEffect, useState } from "react";
import Papa from "papaparse";
import { listaDeCampana, tipoDeCampana } from "@/data/brevoConfig";

export const RUTA_CSV_BREVO = "/data/brevo-campanas.csv";

export type Campana = {
  id: number;
  /** Nombre interno de Brevo; no se muestra al público. */
  nombre: string;
  asunto: string;
  /** Fecha de envío en hora local de Puerto Rico. */
  fecha: Date;
  enviados: number;
  entregados: number;
  rebotesSuaves: number;
  rebotesDuros: number;
  aperturas: number;
  aperturasMPP: number;
  clics: number;
  bajas: number;
  quejas: number;
  lista: "suscriptores" | "comerciantes" | "ambas";
  tipo: "newsletter" | "especial";
  tasaApertura: number;
  tasaClic: number;
  clicSobreApertura: number;
};

export type ListaPublica = "suscriptores" | "comerciantes";

export type ResumenLista = {
  contactos: number;
  tasaApertura: number;
  tasaClic: number;
  campanas: number;
};

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const dividir = (a: number, b: number) => (b > 0 ? a / b : 0);

function entero(valor: string | undefined): number {
  const n = Number.parseInt((valor ?? "").trim(), 10);
  return Number.isFinite(n) ? n : 0;
}

/** "2026-12-02 07:34:28" -> fecha con esos mismos componentes, sin conversión de zona horaria. */
function leerFecha(valor: string | undefined): Date | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec((valor ?? "").trim());
  if (!partes) return null;
  const [, anio, mes, dia, hora, minuto, segundo] = partes;
  return new Date(Number(anio), Number(mes) - 1, Number(dia), Number(hora), Number(minuto), Number(segundo ?? 0));
}

/** Convierte el CSV de Brevo en campañas ordenadas por fecha ascendente. Solo usa conteos. */
export function parsearCampanas(csv: string): Campana[] {
  const { data } = Papa.parse<Record<string, string | undefined>>(csv.replace(/^\uFEFF/, ""), {
    header: true,
    delimiter: ";",
    skipEmptyLines: true,
  });

  const campanas: Campana[] = [];
  for (const fila of data) {
    const id = Number.parseInt((fila["Campaign ID"] ?? "").trim(), 10);
    const fecha = leerFecha(fila["Sending date"]);
    if (!Number.isFinite(id) || !fecha) continue;
    const nombre = (fila["Campaign Name"] ?? "").trim();
    const entregados = entero(fila["Delivered"]);
    const aperturas = entero(fila["Opens"]);
    const clics = entero(fila["Clicked"]);
    campanas.push({
      id,
      nombre,
      asunto: (fila["Subject"] ?? "").trim(),
      fecha,
      enviados: entero(fila["Sent"]),
      entregados,
      rebotesSuaves: entero(fila["Soft bounces"]),
      rebotesDuros: entero(fila["Hard bounces"]),
      aperturas,
      aperturasMPP: entero(fila["Apple MPP Opens"]),
      clics,
      bajas: entero(fila["Unsubscribed"]),
      quejas: entero(fila["Complaints"]),
      lista: listaDeCampana(id, nombre),
      tipo: tipoDeCampana(id, nombre),
      tasaApertura: dividir(aperturas, entregados),
      tasaClic: dividir(clics, entregados),
      clicSobreApertura: dividir(clics, aperturas),
    });
  }
  return campanas.sort((a, b) => a.fecha.getTime() - b.fecha.getTime() || a.id - b.id);
}

export function totales(campanas: readonly Campana[]) {
  const suma = (campo: (c: Campana) => number) => campanas.reduce((total, c) => total + campo(c), 0);
  const enviados = suma((c) => c.enviados);
  const entregados = suma((c) => c.entregados);
  const aperturas = suma((c) => c.aperturas);
  const aperturasMPP = suma((c) => c.aperturasMPP);
  const clics = suma((c) => c.clics);
  const bajas = suma((c) => c.bajas);
  return {
    enviados,
    entregados,
    aperturas,
    aperturasMPP,
    clics,
    bajas,
    quejas: suma((c) => c.quejas),
    rebotesDuros: suma((c) => c.rebotesDuros),
    rebotesSuaves: suma((c) => c.rebotesSuaves),
    tasaEntrega: dividir(entregados, enviados),
    tasaApertura: dividir(aperturas, entregados),
    tasaClic: dividir(clics, entregados),
    clicSobreApertura: dividir(clics, aperturas),
    tasaBajas: dividir(bajas, entregados),
    aperturaConMPP: dividir(aperturas + aperturasMPP, entregados),
  };
}

export type Totales = ReturnType<typeof totales>;

function resumenLista(campanas: readonly Campana[], lista: ListaPublica): ResumenLista {
  const propias = campanas.filter((c) => c.lista === lista);
  const reciente = propias.reduce<Campana | null>(
    (ultima, c) => (!ultima || c.fecha.getTime() >= ultima.fecha.getTime() ? c : ultima),
    null,
  );
  const t = totales(propias.filter((c) => c.tipo === "newsletter"));
  return {
    contactos: reciente?.enviados ?? 0,
    tasaApertura: t.tasaApertura,
    tasaClic: t.tasaClic,
    campanas: propias.length,
  };
}

export function porLista(campanas: readonly Campana[]): Record<ListaPublica, ResumenLista> {
  return {
    suscriptores: resumenLista(campanas, "suscriptores"),
    comerciantes: resumenLista(campanas, "comerciantes"),
  };
}

export function alcanceSemanal(campanas: readonly Campana[]): number {
  const listas = porLista(campanas);
  return listas.suscriptores.contactos + listas.comerciantes.contactos;
}

/** "11 nov". */
export function fechaCorta(fecha: Date): string {
  return `${fecha.getDate()} ${MESES_CORTOS[fecha.getMonth()] ?? ""}`;
}

/** "11 nov 2026". */
export function fechaConAnio(fecha: Date): string {
  return `${fechaCorta(fecha)} ${fecha.getFullYear()}`;
}

/** "11 nov – 2 dic 2026"; cadena vacía si no hay campañas. */
export function periodo(campanas: readonly Campana[]): string {
  const tiempos = campanas.map((c) => c.fecha.getTime());
  if (tiempos.length === 0) return "";
  const primera = new Date(Math.min(...tiempos));
  const ultima = new Date(Math.max(...tiempos));
  const inicio = primera.getFullYear() === ultima.getFullYear() ? fechaCorta(primera) : fechaConAnio(primera);
  return `${inicio} – ${fechaConAnio(ultima)}`;
}

function mejorPor(campanas: readonly Campana[], tasa: (c: Campana) => number): Campana | null {
  return campanas.reduce<Campana | null>((mejor, c) => (!mejor || tasa(c) > tasa(mejor) ? c : mejor), null);
}

export const mejorApertura = (campanas: readonly Campana[]) => mejorPor(campanas, (c) => c.tasaApertura);
export const mejorClic = (campanas: readonly Campana[]) => mejorPor(campanas, (c) => c.tasaClic);

export function resumirBrevo(campanas: Campana[]) {
  return {
    campanas,
    totales: totales(campanas),
    porLista: porLista(campanas),
    alcanceSemanal: alcanceSemanal(campanas),
    periodo: periodo(campanas),
    mejorApertura: mejorApertura(campanas),
    mejorClic: mejorClic(campanas),
  };
}

async function cargarCampanas(): Promise<Campana[]> {
  const respuesta = await fetch(RUTA_CSV_BREVO, { cache: "no-cache" });
  if (!respuesta.ok) throw new Error(`CSV de Brevo no disponible (${respuesta.status})`);
  const campanas = parsearCampanas(await respuesta.text());
  if (campanas.length === 0) throw new Error("El CSV de Brevo no contiene campañas");
  return campanas;
}

/** Lee el CSV de Brevo en el navegador y devuelve todas las cifras ya calculadas. */
export function useBrevo() {
  const [estado, setEstado] = useState<{ campanas: Campana[]; cargando: boolean; error: boolean }>({
    campanas: [],
    cargando: true,
    error: false,
  });

  useEffect(() => {
    let vigente = true;
    cargarCampanas()
      .then((campanas) => {
        if (vigente) setEstado({ campanas, cargando: false, error: false });
      })
      .catch((causa: unknown) => {
        console.error("No se pudieron cargar los datos de correo", causa);
        if (vigente) setEstado({ campanas: [], cargando: false, error: true });
      });
    return () => {
      vigente = false;
    };
  }, []);

  return { ...resumirBrevo(estado.campanas), cargando: estado.cargando, error: estado.error };
}

export type DatosBrevo = ReturnType<typeof resumirBrevo>;
