/**
 * Estimated affiliate earnings (platforms rarely expose real-time commission APIs).
 *
 * Edit these helpers as your business rules evolve — keep logic in one place
 * so dashboards, CSV exports, and AI agents stay consistent.
 */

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
 * Optional click-based projection (tune assumptions for your funnel).
 * Example: assume 1% of monthly clicks convert to paid orders at `priceNumeric`.
 */
export function estimateFromClicks({
  clicks30d = 0,
  priceNumeric = 0,
  commissionPercent = 0,
  assumedConversionRate = 0.01,
}) {
  const orders = (Number(clicks30d) || 0) * assumedConversionRate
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
