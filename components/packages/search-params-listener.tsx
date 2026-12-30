'use client'

import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

function Listener({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams()
  const query = params.toString()
  useEffect(() => {
    onChange(new URLSearchParams(query))
  }, [query, onChange])
  return null
}

/** Reads the query string without opting the surrounding static page out of prerendering. */
export function SearchParamsListener(props: { onChange: (params: URLSearchParams) => void }) {
  return (
    <Suspense fallback={null}>
      <Listener {...props} />
    </Suspense>
  )
}
