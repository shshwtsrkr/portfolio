'use client'

import { useEffect, useRef, useState } from 'react'

/* Admin runtime, kept tiny: anything can call `snackbar('text')`; one host shows it bottom-centre. */

export { snackbar } from '@/lib/toast'

export default function MaterialRuntime() {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    const onToast = (e: Event) => {
      clearTimeout(timer.current)
      setToast({ id: Date.now(), text: (e as CustomEvent<string>).detail })
      timer.current = setTimeout(() => setToast(null), 3200)
    }
    window.addEventListener('md-snackbar', onToast)
    return () => window.removeEventListener('md-snackbar', onToast)
  }, [])

  return (
    <div className="snackbar-host" aria-live="polite">
      {toast && <div key={toast.id} className="snackbar">{toast.text}</div>}
    </div>
  )
}
