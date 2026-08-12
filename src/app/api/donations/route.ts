// src/app/api/donations/route.ts
// Creates a donation record + Stripe PaymentIntent.

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'

const DonationSchema = z.object({
  templeSlug: z.string(),
  categoryId: z.string().optional(),
  amount: z.number().min(100), // minimum $1.00 in cents
  donorName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = DonationSchema.parse(body)

    const temple = await prisma.temple.findUnique({
      where: { slug: data.templeSlug },
    })

    if (!temple) {
      return NextResponse.json({ error: 'Temple not found' }, { status: 404 })
    }

    // Create pending donation
    const donation = await prisma.donation.create({
      data: {
        templeId: temple.id,
        categoryId: data.categoryId ?? null,
        amount: data.amount,
        donorName: data.donorName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        status: 'PENDING',
      },
      include: { category: true },
    })

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: data.amount,
      currency: 'usd',
      metadata: {
        type: 'donation',
        id: donation.id,
        templeName: temple.name,
        category: donation.category?.name ?? 'General',
      },
      receipt_email: data.email,
    })

    await prisma.donation.update({
      where: { id: donation.id },
      data: { stripePaymentIntentId: paymentIntent.id },
    })

    return NextResponse.json({
      donationId: donation.id,
      clientSecret: paymentIntent.client_secret,
    })

  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 400 })
    }
    console.error('Donation error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
