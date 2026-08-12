// src/app/api/bookings/route.ts
// Creates a seva booking + Stripe PaymentIntent.
// Accepts sevaId + date — auto-creates a slot if one doesn't exist for that day.

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'

const BookingSchema = z.object({
  sevaId:          z.string(),
  date:            z.string(), // YYYY-MM-DD
  devoteeName:     z.string().min(1),
  email:           z.string().email(),
  phone:           z.string().optional(),
  gotra:           z.string().optional(),
  nakshatra:       z.string().optional(),
  additionalNames: z.string().optional(),
  address:         z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = BookingSchema.parse(body)

    const seva = await prisma.seva.findUnique({
      where: { id: data.sevaId },
      include: { temple: true },
    })

    if (!seva || !seva.isActive) {
      return NextResponse.json({ error: 'Seva not found' }, { status: 404 })
    }

    // Find or create a slot for this seva + date
    const slotDate = new Date(data.date)
    slotDate.setUTCHours(0, 0, 0, 0)

    const slot = await prisma.sevaSlot.upsert({
      where: {
        sevaId_date_startTime: {
          sevaId: data.sevaId,
          date: slotDate,
          startTime: 'Scheduled',
        },
      },
      create: {
        sevaId: data.sevaId,
        date: slotDate,
        startTime: 'Scheduled',
        endTime: 'Scheduled',
        capacity: 99, // temple manages actual capacity offline
      },
      update: {},
      include: { bookings: true },
    })

    // Create pending booking
    const booking = await prisma.sevaBooking.create({
      data: {
        slotId:          slot.id,
        devoteeName:     data.devoteeName,
        email:           data.email,
        phone:           data.phone,
        gotra:           data.gotra,
        nakshatra:       data.nakshatra,
        additionalNames: [data.additionalNames, data.address].filter(Boolean).join(' | ') || null,
        amountPaid:      seva.price,
        status:          'PENDING',
      },
    })

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: seva.price,
      currency: 'usd',
      metadata: {
        type:        'seva_booking',
        id:          booking.id,
        sevaName:    seva.name,
        templeName:  seva.temple.name,
        date:        data.date,
      },
      receipt_email: data.email,
    })

    await prisma.sevaBooking.update({
      where: { id: booking.id },
      data: { stripePaymentIntentId: paymentIntent.id },
    })

    return NextResponse.json({
      bookingId:    booking.id,
      clientSecret: paymentIntent.client_secret,
    })

  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 400 })
    }
    console.error('Booking error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
