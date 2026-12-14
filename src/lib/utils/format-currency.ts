export const rupees = (n: number | null | undefined) =>
  n === null || n === undefined
    ? "-"
    : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
