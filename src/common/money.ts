const arsFormatter = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

export function formatARS(amount: string | number) {
  return arsFormatter.format(Number(amount));
}
