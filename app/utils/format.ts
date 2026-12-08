export function formatRupiahShort(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return 'Tanya Harga'
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')}jt`
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}rb`
  }
  return `Rp${amount}`
}

export function formatRupiahFull(amount: number | null | undefined): string {
  if (!amount || amount <= 0) return 'Hubungi Pemilik'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount)
}

export function formatPriceRange(
  min: number | null | undefined,
  max: number | null | undefined,
  catatan?: string | null
): string {
  if (min && max && min !== max) {
    return `${formatRupiahFull(min)} - ${formatRupiahFull(max)}`
  }
  if (min) return formatRupiahFull(min)
  if (catatan) return catatan
  return 'Hubungi Pemilik'
}

export function tipeLabel(tipe: string): string {
  switch (tipe) {
    case 'PUTRA':
      return 'Putra'
    case 'PUTRI':
      return 'Putri'
    default:
      return 'Campur'
  }
}

export function tipeBadgeClass(tipe: string): string {
  switch (tipe) {
    case 'PUTRA':
      return 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20'
    case 'PUTRI':
      return 'bg-pink-50 text-pink-700 ring-1 ring-pink-600/20'
    default:
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
  }
}
