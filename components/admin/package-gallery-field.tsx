'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/components/language-provider'

type Props = {
  value: string[]
  onChange: (urls: string[]) => void
}

export function PackageGalleryField({ value, onChange }: Props) {
  const { tx } = useLanguage()
  const inputRef = useRef<HTMLInputElement>(null)
  const replaceIndex = useRef<number | null>(null)
  const [uploading, setUploading] = useState(false)

  const upload = async (file: File) => {
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('kind', 'package_cover')
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form })
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || tx('فشل الرفع', 'Upload failed'))
      }
      const index = replaceIndex.current
      if (index == null) onChange([...value, data.url])
      else onChange(value.map((url, i) => (i === index ? data.url! : url)))
      toast.success(tx('تم رفع الصورة', 'Image uploaded'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tx('فشل الرفع', 'Upload failed'))
    } finally {
      setUploading(false)
      replaceIndex.current = null
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <Label>{tx('صور المعرض', 'Gallery images')}</Label>
      <p className="text-xs text-muted-foreground">
        {tx(
          'ارفع صور الباقة أو استبدلها أو احذفها. تظهر في صفحة تفاصيل الباقة.',
          'Upload, replace, or remove package photos. They appear on the package detail page.',
        )}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((url, index) => (
          <div key={`${url}-${index}`} className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="aspect-[16/10] w-full object-cover" />
            <div className="flex gap-1 border-t border-foreground/6 bg-card p-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 flex-1 px-2 text-xs"
                disabled={uploading}
                onClick={() => {
                  replaceIndex.current = index
                  inputRef.current?.click()
                }}
              >
                {tx('استبدال', 'Replace')}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-rose-700"
                disabled={uploading}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                aria-label={tx('حذف الصورة', 'Remove image')}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void upload(file)
        }}
      />
      <Button
        type="button"
        variant="outline"
        className="min-h-10 gap-1.5"
        disabled={uploading || value.length >= 8}
        onClick={() => {
          replaceIndex.current = null
          inputRef.current?.click()
        }}
      >
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        {tx('إضافة صورة للمعرض', 'Add gallery image')}
      </Button>
    </div>
  )
}
