import { KostStatus, KostType, Prisma } from '@prisma/client'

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

  const [kosts, totalCount] = await Promise.all([
    prisma.kost.findMany({
      where,
      orderBy: [{ isVerified: 'desc' }, { updatedAt: 'desc' }],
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

  return {
    total: totalCount,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / limit))
    },
    data: kosts.map((k) => ({
      ...k,
      primaryImage: k.images[0]?.url || getPlaceholderImage(k.tipe),
      facilities: k.facilities.map((f) => f.facility)
    }))
  }
})
