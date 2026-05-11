/**
 * Estimated affiliate earnings (platforms rarely expose real-time commission APIs).
 *
 * Default conversion (2%) matches `app_settings.affiliate_defaults` until you change it in Admin → Settings.
 */

/** Global default when DB value is unavailable (keep in sync with migration seed). */
export const DEFAULT_CONVERSION_RATE = 0.02

/** Core formula: price × (commission% / 100) × estimated sales count */
export function estimateEarnings({
  priceNumeric = 0,
  commissionPercent = 0,
  estimatedSales = 0,
}) {
  const price = Number(priceNumeric) || 0
  const pct = Number(commissionPercent) || 0
  const sales = Number(estimatedSales) || 0
  return price * (pct / 100) * sales
}

/**
 * Click-based projection: orders ≈ clicks × conversion_rate;
 * commission = orders × price × (commission% / 100).
 */
export function estimateFromClicks({
  clicks = 0,
  priceNumeric = 0,
  commissionPercent = 0,
  conversionRate = DEFAULT_CONVERSION_RATE,
}) {
  const c = Number(clicks) || 0
  const conv = Number(conversionRate) || 0
  const orders = c * conv
  return estimateEarnings({
    priceNumeric,
    commissionPercent,
    estimatedSales: orders,
  })
}

export function formatMoney(value, currency = 'USD') {
  const n = Number(value) || 0
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(n)
  } catch {
    return `$${n.toFixed(0)}`
  }
}
