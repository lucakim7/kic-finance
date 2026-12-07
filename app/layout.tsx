import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '루카 법인 재무관리 시스템',
  description: 'KIC 재무관리',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
