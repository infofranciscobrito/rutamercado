export function num(n: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(n);
}

export function decimal(n: number, dec = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(n);
}

export function compacto(n: number): string {
  const absolute = Math.abs(n);
  const divisor = absolute >= 1_000_000 ? 1_000_000 : absolute >= 1_000 ? 1_000 : 1;
  const suffix = divisor === 1_000_000 ? "M" : divisor === 1_000 ? "K" : "";
  const value = n / divisor;

  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: divisor === 1 ? 0 : 1,
  }).format(value)}${suffix}`;
}

export function pct(x: number, dec = 1): string {
  return `${(x * 100).toFixed(dec)}%`;
}

const MESES: Record<string, string> = {
  ene: "enero",
  feb: "febrero",
  mar: "marzo",
  abr: "abril",
  may: "mayo",
  jun: "junio",
  jul: "julio",
  ago: "agosto",
  sep: "septiembre",
  oct: "octubre",
  nov: "noviembre",
  dic: "diciembre",
};

/** "Jun" -> "junio". Devuelve la abreviatura tal cual si no la reconoce. */
export function mesLargo(abreviatura: string): string {
  return MESES[abreviatura.toLowerCase()] ?? abreviatura;
}

/** "25 may 2026" -> "25 de mayo de 2026"; sin año: "25 de mayo". */
export function fechaLarga(fecha: string, conAnio = true): string {
  const [dia = "", mes = "", anio = ""] = fecha.split(" ");
  const base = `${dia} de ${mesLargo(mes)}`;
  return conAnio && anio ? `${base} de ${anio}` : base;
}

/** ["a", "b", "c"] -> "a, b y c". */
export function listaConY(elementos: readonly string[]): string {
  if (elementos.length <= 1) return elementos[0] ?? "";
  return `${elementos.slice(0, -1).join(", ")} y ${elementos[elementos.length - 1] ?? ""}`;
}
