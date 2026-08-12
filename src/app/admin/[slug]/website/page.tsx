import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import WebsiteClient from './WebsiteClient'

interface Props { params: { slug: string } }

export default async function AdminWebsitePage({ params }: Props) {
  const temple = await prisma.temple.findUnique({
    where: { slug: params.slug },
    include: { content: true },
  })
  if (!temple) notFound()

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Website</h1>
        <p className="text-sm text-stone-400 mt-0.5">Edit your public-facing temple page</p>
      </div>
      <WebsiteClient content={temple.content} slug={params.slug} />
    </div>
  )
}
