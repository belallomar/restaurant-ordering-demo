const arabicNumber = new Intl.NumberFormat("ar-EG", {
  maximumFractionDigits: 2,
});

/** Prices are stored as integer piastres (1 EGP = 100 piastres). */
export function formatMoney(minorUnits: number): string {
  const amount = minorUnits / 100;
  return `${arabicNumber.format(amount)} ج.م`;
}

export function egpToMinor(egp: number): number {
  return Math.round(egp * 100);
}

export function minorToEgp(minor: number): number {
  return minor / 100;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
