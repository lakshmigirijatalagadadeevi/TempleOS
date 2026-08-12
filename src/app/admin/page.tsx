import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const session = await auth()
  if (!session?.user?.templeSlug) redirect('/admin/login')
  redirect(`/admin/${session.user.templeSlug}`)
}
