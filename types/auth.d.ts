declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name: string
    role: 'ADMIN' | 'OWNER' | 'USER'
    nim?: string | null
    phone?: string | null
  }
}

export {}
