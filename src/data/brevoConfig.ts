import type { Campana } from "@/lib/brevo";

/** Lista de cada campaña ya enviada. Las que no estén aquí se clasifican por su nombre. */
export const listaPorId: Record<number, Campana["lista"]> = {
  13: "ambas",
  14: "ambas",
  15: "comerciantes",
  16: "comerciantes",
  17: "suscriptores",
  18: "comerciantes",
  19: "suscriptores",
};

/** Tipo de cada campaña ya enviada. Las que no estén aquí se clasifican por su nombre. */
export const tipoPorId: Record<number, Campana["tipo"]> = { 15: "especial" };

export function listaDeCampana(id: number, nombre: string): Campana["lista"] {
  const asignada = listaPorId[id];
  if (asignada) return asignada;
  const texto = nombre.toLowerCase();
  if (texto.includes("_sub") || texto.includes("_copy") || texto.includes("suscript")) return "suscriptores";
  if (texto.includes("negocio") || texto.includes("comerciante")) return "comerciantes";
  return "ambas";
}

export function tipoDeCampana(id: number, nombre: string): Campana["tipo"] {
  const asignado = tipoPorId[id];
  if (asignado) return asignado;
  return nombre.trim().startsWith("Ruta") ? "newsletter" : "especial";
}
