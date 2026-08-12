'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

async function assertAdmin(slug: string) {
  const session = await auth()
  if (session?.user?.templeSlug !== slug) redirect('/admin/login')
  const temple = await prisma.temple.findUnique({ where: { slug } })
  if (!temple) redirect('/admin/login')
  return temple
}

// ─── SEVAS ───

export async function createSeva(slug: string, formData: FormData) {
  const temple = await assertAdmin(slug)
  await prisma.seva.create({
    data: {
      templeId: temple.id,
      name: formData.get('name') as string,
      description: (formData.get('description') as string) || null,
      price: Math.round(parseFloat(formData.get('price') as string) * 100),
      durationMin: parseInt(formData.get('durationMin') as string),
    },
  })
  revalidatePath(`/admin/${slug}/sevas`)
}

export async function toggleSevaActive(slug: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.seva.update({
    where: { id: formData.get('id') as string },
    data: { isActive: formData.get('isActive') === 'true' },
  })
  revalidatePath(`/admin/${slug}/sevas`)
}

export async function deleteSeva(slug: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.seva.delete({ where: { id: formData.get('id') as string } })
  revalidatePath(`/admin/${slug}/sevas`)
}

export async function updateSeva(slug: string, id: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.seva.update({
    where: { id },
    data: {
      name:        formData.get('name') as string,
      description: (formData.get('description') as string) || null,
      price:       Math.round(parseFloat(formData.get('price') as string) * 100),
      durationMin: parseInt(formData.get('durationMin') as string),
    },
  })
  revalidatePath(`/admin/${slug}/sevas`)
}

// ─── EVENTS ───

export async function createEvent(slug: string, formData: FormData) {
  const temple = await assertAdmin(slug)
  const isPaid = formData.get('isPaid') === 'on'
  const priceStr = formData.get('price') as string
  await prisma.event.create({
    data: {
      templeId: temple.id,
      title: formData.get('title') as string,
      description: (formData.get('description') as string) || null,
      startDate: new Date(formData.get('startDate') as string),
      location: (formData.get('location') as string) || null,
      isPaid,
      price: isPaid && priceStr ? Math.round(parseFloat(priceStr) * 100) : null,
      isPublished: false,
    },
  })
  revalidatePath(`/admin/${slug}/events`)
}

export async function toggleEventPublished(slug: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.event.update({
    where: { id: formData.get('id') as string },
    data: { isPublished: formData.get('isPublished') === 'true' },
  })
  revalidatePath(`/admin/${slug}/events`)
}

export async function deleteEvent(slug: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.event.delete({ where: { id: formData.get('id') as string } })
  revalidatePath(`/admin/${slug}/events`)
}

// ─── DONATION CATEGORIES ───

export async function createCategory(slug: string, formData: FormData) {
  const temple = await assertAdmin(slug)
  const name = formData.get('name') as string
  await prisma.donationCategory.create({
    data: { templeId: temple.id, name },
  })
  revalidatePath(`/admin/${slug}/donations`)
}

export async function deleteCategory(slug: string, formData: FormData) {
  await assertAdmin(slug)
  await prisma.donationCategory.delete({ where: { id: formData.get('id') as string } })
  revalidatePath(`/admin/${slug}/donations`)
}

// ─── WEBSITE ───

export async function upsertTempleContent(slug: string, formData: FormData) {
  const temple = await assertAdmin(slug)
  const data = {
    tagline:            (formData.get('tagline') as string)            || null,
    aboutText:          (formData.get('aboutText') as string)          || null,
    weekdayHours:       (formData.get('weekdayHours') as string)       || null,
    weekendHours:       (formData.get('weekendHours') as string)       || null,
    festivalNote:       (formData.get('festivalNote') as string)       || null,
    contactPhone:       (formData.get('contactPhone') as string)       || null,
    contactEmail:       (formData.get('contactEmail') as string)       || null,
    contactAddress:     (formData.get('contactAddress') as string)     || null,
    announcementText:   (formData.get('announcementText') as string)   || null,
    announcementActive: formData.get('announcementActive') === 'on',
  }
  await prisma.templeContent.upsert({
    where:  { templeId: temple.id },
    create: { templeId: temple.id, ...data },
    update: data,
  })
  revalidatePath(`/admin/${slug}/website`)
  revalidatePath(`/${slug}`)
}
