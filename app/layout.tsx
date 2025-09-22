import './globals.css'
import type { Metadata } from 'next'
import CosmicBadge from '@/components/CosmicBadge'

export const metadata: Metadata = {
  title: 'AI Health Chatbot Dashboard',
  description: 'Manage AI-driven public health chatbot content and multilingual health information',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const bucketSlug = process.env.COSMIC_BUCKET_SLUG as string

  return (
    <html lang="en">
      <head>
        <script src="/dashboard-console-capture.js" />
      </head>
      <body>
        {children}
        <CosmicBadge bucketSlug={bucketSlug} />
      </body>
    </html>
  )
}