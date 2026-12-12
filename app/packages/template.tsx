'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Remounts on path change so stage enter animations replay between flow pages. */
export default function PackagesTemplate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <div key={pathname} className="min-h-[50vh]">
      {children}
    </div>
  )
}
