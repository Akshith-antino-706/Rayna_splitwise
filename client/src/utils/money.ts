// Money utility functions

/**
 * Round to 2 decimal places to avoid floating point errors
 */
export function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Format number as currency string
 */
export function formatMoney(
  amount: number,
  currency: string = "USD",
  locale: string = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roundTo2(amount));
}

/**
 * Parse string to number, returning null if invalid
 */
export function parseMoneyInput(value: string): number | null {
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return null;
  return roundTo2(parsed);
}

/**
 * Calculate amount left based on status
 */
export function calculateAmountLeft(
  amount: number,
  status: "PAID" | "PENDING" | "PARTIAL",
  paidAmount?: number | null
): number {
  switch (status) {
    case "PAID":
      return 0;
    case "PENDING":
      return roundTo2(amount);
    case "PARTIAL":
      return roundTo2(amount - (paidAmount ?? 0));
    default:
      return roundTo2(amount);
  }
}

/**
 * Sum an array of numbers with proper rounding
 */
export function sumAmounts(amounts: number[]): number {
  return roundTo2(amounts.reduce((acc, amt) => acc + amt, 0));
}
