// src/app/api/stripe/route.ts
// Stripe sends payment events here after checkout.
// This is where we mark bookings CONFIRMED and trigger email receipts.

import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { sendBookingConfirmation, sendDonationReceipt } from '@/lib/email'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object
    const { type, id } = paymentIntent.metadata

    if (type === 'seva_booking') {
      const booking = await prisma.sevaBooking.update({
        where: { id },
        data: { status: 'CONFIRMED' },
        include: {
          slot: {
            include: {
              seva: { include: { temple: true } },
            },
          },
        },
      })

      if (!booking.receiptSent) {
        await sendBookingConfirmation({
          to: booking.email,
          devoteeName: booking.devoteeName,
          sevaName: booking.slot.seva.name,
          date: new Date(booking.slot.date).toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          }),
          startTime: booking.slot.startTime,
          confirmationCode: booking.confirmationCode,
          amountPaid: booking.amountPaid,
          templeName: booking.slot.seva.temple.name,
        })
        await prisma.sevaBooking.update({
          where: { id: booking.id },
          data: { receiptSent: true },
        })
      }
    }

    if (type === 'donation') {
      const donation = await prisma.donation.update({
        where: { id },
        data: { status: 'COMPLETED' },
        include: {
          temple: true,
          category: true,
        },
      })

      if (!donation.receiptSent) {
        await sendDonationReceipt({
          to: donation.email,
          donorName: donation.donorName,
          amount: donation.amount,
          category: donation.category?.name ?? 'General',
          templeName: donation.temple.name,
          templeAddress: donation.temple.address,
        })
        await prisma.donation.update({
          where: { id: donation.id },
          data: { receiptSent: true },
        })
      }
    }
  }

  return NextResponse.json({ received: true })
}
