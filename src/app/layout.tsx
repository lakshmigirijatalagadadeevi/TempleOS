import type { Metadata } from 'next'
import { Inter, Cormorant_Garamond } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'Sevadesk',
  description: 'Management software for Devalayas (Hindu temples) — donations, seva bookings, and events.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${cormorant.variable} font-sans antialiased bg-warm-50 text-stone-900`}>
        {children}
      </body>
    </html>
  )
}
