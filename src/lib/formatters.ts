/**
 * Ben Alla Info - Formatters for Moroccan Dirham & Dates
 */

/**
 * Formats a numeric value into Moroccan Dirhams (DH).
 * Example: 12540 -> "12 540,00 DH"
 */
export function formatCurrency(
  amount: number,
  options?: {
    showDecimals?: boolean;
    compact?: boolean;
    symbol?: string;
  }
): string {
  const { showDecimals = true, compact = false, symbol = "DH" } = options || {};

  if (compact && Math.abs(amount) >= 1000) {
    if (Math.abs(amount) >= 1000000) {
      return `${(amount / 1000000).toFixed(1).replace(".", ",")}M ${symbol}`;
    }
    return `${(amount / 1000).toFixed(1).replace(".", ",")}k ${symbol}`;
  }

  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);

  return `${formatted} ${symbol}`;
}

/**
 * Formats a standard integer or float with French thousands separators.
 * Example: 1284 -> "1 284"
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value);
}

/**
 * Formats a percentage change with optional +/- sign.
 * Example: 18.6 -> "+18,6%"
 */
export function formatPercent(value: number, includeSign = true): string {
  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(value));

  if (!includeSign) {
    return value < 0 ? `-${formatted}%` : `${formatted}%`;
  }
  return value >= 0 ? `+${formatted}%` : `-${formatted}%`;
}

/**
 * Formats a Date object or ISO string in French locale.
 * Example: "lun. 28 janv. 2025" or "Aujourd'hui à 14:28"
 */
export function formatDate(
  dateInput: Date | string,
  style: "short" | "medium" | "full" | "time" | "relative-friendly" = "medium"
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;

  if (isNaN(date.getTime())) {
    return "";
  }

  if (style === "time") {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  if (style === "short") {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  }

  if (style === "full") {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  // default medium
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a Date object or ISO string with date and time in French locale.
 * Example: "28 janv. 2025 à 10:24"
 */
export function formatDateTime(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "";

  const datePart = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return `${datePart} à ${timePart}`;
}
