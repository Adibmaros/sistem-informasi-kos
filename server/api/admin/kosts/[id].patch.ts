import { z } from 'zod'
import { KostStatus } from '@prisma/client'

const moderateSchema = z.object({
  status: z.enum(['APPROVED', 'PENDING', 'REJECTED']),
  isVerified: z.boolean().optional()
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'ADMIN') {
    throw createError({ statusCode: 403, statusMessage: 'Akses khusus Admin' })
  }

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const body = await readBody(event)
  const parsed = moderateSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Status moderasi tidak valid' })
  }

  const updated = await prisma.kost.update({
    where: { id },
    data: {
      status: parsed.data.status as KostStatus,
      ...(parsed.data.isVerified !== undefined
        ? { isVerified: parsed.data.isVerified }
        : { isVerified: parsed.data.status === 'APPROVED' })
    }
  })

  return { kost: updated }
})
