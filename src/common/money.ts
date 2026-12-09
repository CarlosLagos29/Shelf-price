const arsFormatter = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

export function formatARS(amount: string | number) {
  return arsFormatter.format(Number(amount));
}

export function toCents(amount: string) {
  const [integer, decimals = ""] = amount.split(".");
  return Number(integer) * 100 + Number(decimals.padEnd(2, "0").slice(0, 2));
}

export function centsToAmount(cents: number) {
  return `${Math.trunc(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}
