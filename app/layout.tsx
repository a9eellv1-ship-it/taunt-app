import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CYCLEBOARD — ذكاء غرفة زراعة ROB RUN',
  description: 'رفيق محلي لإدارة غرفة زراعة ROB RUN: الطاولات، دورات النمو، الحصاد، المخزون والاقتصاد. دون حسابات أو مزامنة سحابية.',
  applicationName: 'CYCLEBOARD',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#090f0b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl" className="dark bg-background"><body className="bg-background font-sans antialiased">{children}</body></html>
}
