// Small shared currency helper so booking and parcel cards format money
// in exactly the same way.
const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

export function formatRupees(value) {
  const amount = Number(value)

  if (!Number.isFinite(amount)) {
    return '₹0'
  }

  return `₹${rupeeFormatter.format(amount)}`
}
