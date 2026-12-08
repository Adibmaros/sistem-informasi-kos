export default defineEventHandler(async () => {
  const [regionsRaw, facilities] = await Promise.all([
    prisma.kost.findMany({
      where: { status: 'APPROVED' },
      select: {
        provinsi: true,
        kabupatenKota: true,
        kecamatan: true
      },
      distinct: ['provinsi', 'kabupatenKota', 'kecamatan']
    }),
    prisma.facility.findMany({
      orderBy: { name: 'asc' }
    })
  ])

  const kabupatenSet = new Set<string>()
  const kecamatanSet = new Set<string>()

  for (const r of regionsRaw) {
    if (r.kabupatenKota) kabupatenSet.add(r.kabupatenKota)
    if (r.kecamatan) kecamatanSet.add(r.kecamatan)
  }

  return {
    kabupatenKota: Array.from(kabupatenSet).sort(),
    kecamatan: Array.from(kecamatanSet).sort(),
    facilities
  }
})
