// src/lib/email.ts

import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendBookingConfirmation({
  to,
  devoteeName,
  sevaName,
  date,
  startTime,
  confirmationCode,
  amountPaid,
  templeName,
}: {
  to: string
  devoteeName: string
  sevaName: string
  date: string
  startTime: string
  confirmationCode: string
  amountPaid: number
  templeName: string
}) {
  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject: `Seva booking confirmed — ${sevaName} at ${templeName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px;">
        <h2 style="font-size: 20px; font-weight: 500; margin-bottom: 8px;">Booking confirmed</h2>
        <p style="color: #555; margin-bottom: 24px;">Namaste ${devoteeName}, your seva has been booked.</p>

        <div style="background: #f9f9f7; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px;"><strong>${sevaName}</strong></p>
          <p style="margin: 0 0 4px; color: #555;">${date} · ${startTime}</p>
          <p style="margin: 0 0 4px; color: #555;">${templeName}</p>
          <p style="margin: 12px 0 0; font-size: 13px; color: #888;">Confirmation: ${confirmationCode}</p>
        </div>

        <p style="color: #888; font-size: 13px;">
          Amount paid: $${(amountPaid / 100).toFixed(2)}<br/>
          This email serves as your receipt. Please save it for your records.
        </p>
      </div>
    `,
  })
}

export async function sendDonationReceipt({
  to,
  donorName,
  amount,
  category,
  templeName,
  templeAddress,
}: {
  to: string
  donorName: string
  amount: number
  category: string
  templeName: string
  templeAddress?: string | null
}) {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject: `Donation receipt — ${templeName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px;">
        <h2 style="font-size: 20px; font-weight: 500; margin-bottom: 8px;">Thank you for your donation</h2>
        <p style="color: #555; margin-bottom: 24px;">Dear ${donorName}, your contribution has been received.</p>

        <div style="background: #f9f9f7; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px;"><strong>${templeName}</strong></p>
          ${templeAddress ? `<p style="margin: 0 0 8px; color: #555;">${templeAddress}</p>` : ''}
          <p style="margin: 8px 0 4px;">Amount: <strong>$${(amount / 100).toFixed(2)}</strong></p>
          <p style="margin: 0 0 4px; color: #555;">Category: ${category}</p>
          <p style="margin: 0; color: #555;">Date: ${date}</p>
        </div>

        <p style="color: #888; font-size: 13px;">
          No goods or services were provided in exchange for this donation.
          Please retain this email as your tax receipt.
        </p>
      </div>
    `,
  })
}
