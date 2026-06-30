import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: { id: string; adminRole: string | null } & DefaultSession['user']
  }
  interface JWT {
    id: string
    adminRole: string | null
  }
}
