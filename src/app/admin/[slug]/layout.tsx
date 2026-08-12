import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import AdminSidebar from '@/components/AdminSidebar'

interface Props {
  children: React.ReactNode
  params: { slug: string }
}

export default async function AdminSlugLayout({ children, params }: Props) {
  const session = await auth()
  if (!session || session.user?.templeSlug !== params.slug) {
    redirect('/admin/login')
  }

  const temple = await prisma.temple.findUnique({
    where: { slug: params.slug },
    select: { name: true, slug: true },
  })
  if (!temple) notFound()

  return (
    <div className="flex min-h-screen bg-stone-50">
      <AdminSidebar slug={temple.slug} templeName={temple.name} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
