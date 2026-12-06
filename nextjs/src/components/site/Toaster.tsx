'use client'

import { useEffect, useRef, useState } from 'react'

/* Snackbar host for the public site: shows whatever snackbar('…') (lib/toast) sends, bottom-centre. */
export default function Toaster() {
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
  return <div className="snackbar-host" aria-live="polite">{toast && <div key={toast.id} className="snackbar">{toast.text}</div>}</div>
}
