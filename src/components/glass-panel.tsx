import { cn } from 'cn'
import type { ReactNode } from 'react'

interface GlassPanelProps {
  className?: string
  children: ReactNode
}

/** The smoked-glass card every page sits on, over the sky and rain. */
export function GlassPanel({ className, children }: GlassPanelProps) {
  return (
    <div
      className={cn(
        'w-full rounded-3xl border border-white/35 bg-glass p-4 text-glass-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_20px_40px_rgba(30,58,95,0.2)] backdrop-blur-md backdrop-brightness-45 backdrop-saturate-150',
        className,
      )}
    >
      {children}
    </div>
  )
}
