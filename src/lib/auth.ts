// src/lib/auth.ts
// Auth.js v5 (NextAuth) — credentials provider for admin login.
// No OAuth needed in v1 — just email + password per temple admin.

import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const admin = await prisma.admin.findUnique({
          where: { email: credentials.email as string },
          include: { temple: true },
        })

        if (!admin || !admin.passwordHash) return null

        const valid = await bcrypt.compare(credentials.password as string, admin.passwordHash)
        if (!valid) return null

        return {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          templeSlug: admin.temple.slug,
          templeId: admin.templeId,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.templeSlug = (user as any).templeSlug
        token.templeId = (user as any).templeId
      }
      return token
    },
    async session({ session, token }) {
      session.user.templeSlug = token.templeSlug as string
      session.user.templeId = token.templeId as string
      return session
    },
  },
  pages: {
    signIn: '/admin/login',
  },
})
