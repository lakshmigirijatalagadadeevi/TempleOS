// Usage: node scripts/set-password.mjs admin@skd.org yourpassword
//
// Sets the passwordHash for an admin record in the database.
// Run this once after creating an admin via Prisma Studio or SQL.

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const email = process.argv[2]
const password = process.argv[3]

if (!email || !password) {
  console.error('Usage: node scripts/set-password.mjs <email> <password>')
  process.exit(1)
}

const prisma = new PrismaClient()

const hash = await bcrypt.hash(password, 12)

const admin = await prisma.admin.update({
  where: { email },
  data: { passwordHash: hash },
})

console.log(`Password set for ${admin.email}`)
await prisma.$disconnect()
