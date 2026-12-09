export function num(n: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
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
