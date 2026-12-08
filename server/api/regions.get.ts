interface RegionsPayload {
  kabupatenKota: string[]
  kecamatan: string[]
  facilities: Array<{ id: string; name: string; slug: string; icon: string }>
}

let cachedRegions: RegionsPayload | null = null
let cacheExpiresAt = 0

export default defineEventHandler(async () => {
  const now = Date.now()
  if (cachedRegions && now < cacheExpiresAt) {
    return cachedRegions
  }

  try {
    const regionsRaw = await prisma.kost.findMany({
      where: { status: 'APPROVED' },
      select: {
        provinsi: true,
        kabupatenKota: true,
        kecamatan: true
      },
      distinct: ['provinsi', 'kabupatenKota', 'kecamatan']
    })

    const facilities = await prisma.facility.findMany({
      orderBy: { name: 'asc' }
    })

    const kabupatenSet = new Set<string>()
    const kecamatanSet = new Set<string>()

    for (const r of regionsRaw) {
      if (r.kabupatenKota) kabupatenSet.add(r.kabupatenKota)
      if (r.kecamatan) kecamatanSet.add(r.kecamatan)
    }

    cachedRegions = {
      kabupatenKota: Array.from(kabupatenSet).sort(),
      kecamatan: Array.from(kecamatanSet).sort(),
      facilities
    }
    cacheExpiresAt = now + 60_000

    return cachedRegions
  } catch (err) {
    console.warn('[api/regions] Transient DB error, returning fallback:', (err as Error)?.message)
    if (cachedRegions) return cachedRegions
    return {
      kabupatenKota: [],
      kecamatan: [],
      facilities: []
    }
  }
})
