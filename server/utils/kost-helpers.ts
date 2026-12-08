export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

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

export function getPlaceholderImage(tipe: string): string {
  switch (tipe) {
    case 'PUTRA':
      return '/images/kost-putra.svg'
    case 'PUTRI':
      return '/images/kost-putri.svg'
    default:
      return '/images/kost-campur.svg'
  }
}
