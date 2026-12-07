import type { Metadata, Viewport } from 'next'
import { Nunito, Fraunces } from 'next/font/google'
import './globals.css'

// Body: Nunito (the app's existing face), now self-hosted instead of a render-blocking @import.
const bodyFont = Nunito({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
// Display: Fraunces with the SOFT axis, an ink-like storybook serif used for student headings.
const displayFont = Fraunces({ subsets: ['latin'], axes: ['SOFT'], variable: '--font-display', display: 'swap' })

export const metadata: Metadata = {
  title:       'KeenKids Learn',
  description: 'STEAM learning for Grades 1–4',
  manifest:    '/manifest.json',
}

// Zoom stays enabled: students and teachers must be able to use 200% browser zoom.
export const viewport: Viewport = {
  width:        'device-width',
  initialScale: 1,
  themeColor:   '#0284c7',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}
