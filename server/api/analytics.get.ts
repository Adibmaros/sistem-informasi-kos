export default defineEventHandler(async () => {
  const kosts = await prisma.kost.findMany({
    where: { status: 'APPROVED' },
    select: {
      kecamatan: true,
      tipe: true,
      hargaMin: true,
      totalKamar: true,
      kamarTersedia: true
    }
  })

  const map = new Map<
    string,
    {
      kecamatan: string
      count: number
      prices: number[]
      totalKamar: number
      kamarTersedia: number
      putra: number
      putri: number
      campur: number
    }
  >()

  let totalHargaSum = 0
  let totalHargaCount = 0
  let totalKamarTersedia = 0

  for (const k of kosts) {
    const key = k.kecamatan?.trim() || 'Lainnya'
    if (!map.has(key)) {
      map.set(key, {
        kecamatan: key,
        count: 0,
        prices: [],
        totalKamar: 0,
        kamarTersedia: 0,
        putra: 0,
        putri: 0,
        campur: 0
      })
    }

    const entry = map.get(key)!
    entry.count++
    entry.totalKamar += k.totalKamar
    entry.kamarTersedia += k.kamarTersedia
    totalKamarTersedia += k.kamarTersedia

    if (k.tipe === 'PUTRA') entry.putra++
    else if (k.tipe === 'PUTRI') entry.putri++
    else entry.campur++

    if (k.hargaMin && k.hargaMin > 0) {
      entry.prices.push(k.hargaMin)
      totalHargaSum += k.hargaMin
      totalHargaCount++
    }
  }

  const byKecamatan = Array.from(map.values())
    .map((e) => {
      const avgHarga = e.prices.length > 0 ? Math.round(e.prices.reduce((a, b) => a + b, 0) / e.prices.length) : 0
      const minHarga = e.prices.length > 0 ? Math.min(...e.prices) : 0
      const maxHarga = e.prices.length > 0 ? Math.max(...e.prices) : 0
      return {
        kecamatan: e.kecamatan,
        count: e.count,
        avgHarga,
        minHarga,
        maxHarga,
        totalKamar: e.totalKamar,
        kamarTersedia: e.kamarTersedia,
        putra: e.putra,
        putri: e.putri,
        campur: e.campur
      }
    })
    .sort((a, b) => b.count - a.count)

  const pricedDistricts = byKecamatan.filter((d) => d.avgHarga > 0)
  const cheapestDistrict =
    pricedDistricts.length > 0
      ? pricedDistricts.reduce((prev, curr) => (curr.avgHarga < prev.avgHarga ? curr : prev))
      : null
  const priciestDistrict =
    pricedDistricts.length > 0
      ? pricedDistricts.reduce((prev, curr) => (curr.avgHarga > prev.avgHarga ? curr : prev))
      : null

  return {
    summary: {
      totalKost: kosts.length,
      avgHargaAll: totalHargaCount > 0 ? Math.round(totalHargaSum / totalHargaCount) : 0,
      totalKamarTersedia,
      cheapestDistrict,
      priciestDistrict
    },
    byKecamatan
  }
})
