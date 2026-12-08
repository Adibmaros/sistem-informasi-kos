import { KostStatus, KostType, Prisma } from '@prisma/client'

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const session = await getUserSession(event)

  const q = typeof query.q === 'string' ? query.q.trim() : ''
  const tipe = typeof query.tipe === 'string' && ['PUTRA', 'PUTRI', 'CAMPUR'].includes(query.tipe)
    ? (query.tipe as KostType)
    : undefined
  const kabupatenKota = typeof query.kabupatenKota === 'string' ? query.kabupatenKota.trim() : ''
  const kecamatan = typeof query.kecamatan === 'string' ? query.kecamatan.trim() : ''
  const minHarga = query.minHarga ? Number(query.minHarga) : undefined
  const maxHarga = query.maxHarga ? Number(query.maxHarga) : undefined
  const tersediaOnly = query.tersediaOnly === 'true'
  const mine = query.mine === 'true'
  const statusParam = typeof query.status === 'string' && ['APPROVED', 'PENDING', 'REJECTED'].includes(query.status)
    ? (query.status as KostStatus)
    : undefined
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(250, Math.max(1, Number(query.limit) || 250))
  const skip = (page - 1) * limit
  const sort = typeof query.sort === 'string' ? query.sort : 'recommended'
  const bebasBanjir = query.bebasBanjir === 'true'
  const aksesJalan = typeof query.aksesJalan === 'string' && ['MOBIL', 'MOTOR'].includes(query.aksesJalan)
    ? query.aksesJalan
    : undefined
  const nearLat = query.nearLat !== undefined ? Number(query.nearLat) : undefined
  const nearLng = query.nearLng !== undefined ? Number(query.nearLng) : undefined
  const radiusKm = query.radiusKm !== undefined ? Number(query.radiusKm) : undefined
  const hasGeoPoint =
    nearLat !== undefined &&
    nearLng !== undefined &&
    !Number.isNaN(nearLat) &&
    !Number.isNaN(nearLng)

  const fasilitasRaw = typeof query.fasilitas === 'string' ? query.fasilitas : ''
  const fasilitasSlugs = fasilitasRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  // Bounds format: north,south,east,west
  let boundsFilter: Prisma.KostWhereInput = {}
  if (typeof query.bounds === 'string' && query.bounds.includes(',')) {
    const [north, south, east, west] = query.bounds.split(',').map(Number)
    if (![north, south, east, west].some(Number.isNaN)) {
      boundsFilter = {
        latitude: { gte: south, lte: north },
        longitude: { gte: west, lte: east }
      }
    }
  }

  const where: Prisma.KostWhereInput = {
    ...boundsFilter
  }

  if (mine) {
    if (!session.user) {
      throw createError({ statusCode: 401, statusMessage: 'Silakan login terlebih dahulu' })
    }
    where.userId = session.user.id
    if (statusParam) where.status = statusParam
  } else {
    where.status = KostStatus.APPROVED
  }

  if (q) {
    where.OR = [
      { nama: { contains: q, mode: 'insensitive' } },
      { alamat: { contains: q, mode: 'insensitive' } },
      { kecamatan: { contains: q, mode: 'insensitive' } },
      { kabupatenKota: { contains: q, mode: 'insensitive' } }
    ]
  }

  if (tipe) where.tipe = tipe
  if (kabupatenKota) where.kabupatenKota = kabupatenKota
  if (kecamatan) where.kecamatan = kecamatan
  if (tersediaOnly) where.kamarTersedia = { gt: 0 }
  if (bebasBanjir) where.bebasBanjir = true
  if (aksesJalan) where.aksesJalan = aksesJalan

  if (minHarga !== undefined && !Number.isNaN(minHarga)) {
    where.hargaMin = { gte: minHarga }
  }
  if (maxHarga !== undefined && !Number.isNaN(maxHarga)) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      {
        OR: [{ hargaMin: { lte: maxHarga } }, { hargaMin: null }]
      }
    ]
  }

  if (fasilitasSlugs.length > 0) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      ...fasilitasSlugs.map((slug) => ({
        facilities: {
          some: {
            facility: { slug }
          }
        }
      }))
    ]
  }

  let orderBy: Prisma.KostOrderByWithRelationInput[] = [
    { isVerified: 'desc' },
    { hargaMin: { sort: 'asc', nulls: 'last' } },
    { updatedAt: 'desc' }
  ]

  if (sort === 'cheapest') {
    orderBy = [{ hargaMin: { sort: 'asc', nulls: 'last' } }, { updatedAt: 'desc' }]
  } else if (sort === 'expensive') {
    orderBy = [{ hargaMin: { sort: 'desc', nulls: 'last' } }, { updatedAt: 'desc' }]
  } else if (sort === 'rooms') {
    orderBy = [{ kamarTersedia: 'desc' }, { updatedAt: 'desc' }]
  } else if (sort === 'newest') {
    orderBy = [{ updatedAt: 'desc' }]
  }

  const [kosts, totalCount] = await Promise.all([
    prisma.kost.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        images: {
          orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }],
          take: 1
        },
        facilities: {
          include: { facility: true }
        },
        _count: {
          select: { reviews: true }
        }
      }
    }),
    prisma.kost.count({ where })
  ])

  let mapped = kosts.map((k) => {
    const distanceKm = hasGeoPoint ? haversineKm(nearLat!, nearLng!, k.latitude, k.longitude) : null
    return {
      ...k,
      distanceKm,
      primaryImage: k.images[0]?.url || getPlaceholderImage(k.tipe),
      facilities: k.facilities.map((f) => f.facility)
    }
  })

  if (hasGeoPoint && radiusKm && !Number.isNaN(radiusKm) && radiusKm > 0) {
    mapped = mapped.filter((k) => k.distanceKm !== null && k.distanceKm <= radiusKm)
  }

  if (hasGeoPoint && sort === 'nearest') {
    mapped.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
  }

  const finalTotal = hasGeoPoint && radiusKm ? mapped.length : totalCount

  return {
    total: finalTotal,
    pagination: {
      page,
      limit,
      total: finalTotal,
      totalPages: Math.max(1, Math.ceil(finalTotal / limit))
    },
    data: mapped
  }
})
