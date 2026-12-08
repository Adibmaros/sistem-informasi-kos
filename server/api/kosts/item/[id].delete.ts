export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const existing = await prisma.kost.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Kos tidak ditemukan' })

  if (session.user.role !== 'ADMIN' && existing.userId !== session.user.id) {
    throw createError({ statusCode: 403, statusMessage: 'Anda tidak memiliki akses menghapus kos ini' })
  }

  await prisma.kost.delete({ where: { id } })
  return { ok: true }
})
