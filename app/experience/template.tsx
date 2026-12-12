'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export default function ExperienceTemplate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <div key={pathname} className="min-h-[40vh]">
      {children}
    </div>
  )
}