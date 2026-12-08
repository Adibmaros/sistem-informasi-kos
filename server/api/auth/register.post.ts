import { z } from 'zod'
import { Role } from '@prisma/client'

const registerSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  name: z.string().min(2, 'Nama minimal 2 karakter').max(100),
  nim: z.string().max(30).optional().nullable(),
  phone: z.string().max(25).optional().nullable(),
  role: z.enum(['USER', 'OWNER']).optional().default('USER')
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Data registrasi tidak valid'
    })
  }

  const email = parsed.data.email.toLowerCase().trim()
  const existing = await prisma.user.findUnique({ where: { email } })

  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Email sudah terdaftar'
    })
  }

  // First registered user becomes ADMIN automatically for easy initial setup
  const userCount = await prisma.user.count()
  const assignedRole: Role = userCount === 0 ? Role.ADMIN : (parsed.data.role as Role)

  const passwordHash = await hashPassword(parsed.data.password)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: parsed.data.name.trim(),
      nim: parsed.data.nim?.trim() || null,
      phone: parsed.data.phone?.trim() || null,
      role: assignedRole
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      nim: true,
      phone: true
    }
  })

  await setUserSession(event, { user })

  return { user }
})
