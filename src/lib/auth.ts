import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const email = credentials.email as string
        const password = credentials.password as string

        // Check User table first
        const user = await db.user.findUnique({ where: { email } })
        if (user) {
          if (!user.password) return null // Google-only account
          const isValid = await bcrypt.compare(password, user.password)
          if (!isValid) return null
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            adminRole: null,
          }
        }

        // Check Admin table
        const admin = await db.admin.findUnique({ where: { email } })
        if (admin) {
          if (!admin.isActive) return null
          const isValid = await bcrypt.compare(password, admin.password)
          if (!isValid) return null
          return {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            image: null,
            adminRole: admin.role,
          }
        }

        return null
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.adminRole = (user as Record<string, unknown>).adminRole as string | null ?? null
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id as string
      session.user.adminRole = token.adminRole as string | null
      return session
    },
  },
  events: {
    // Cart merge is handled client-side when useSession() transitions from
    // unauthenticated to authenticated — see Providers.tsx effect.
    signIn: async () => {},
  },
})
