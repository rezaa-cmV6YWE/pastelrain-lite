import { createFileRoute, Link } from '@tanstack/react-router'
import { LuArrowLeft } from 'react-icons/lu'

import { Footer } from '#/components/footer'
import { GlassPanel } from '#/components/glass-panel'
import { MaimaiRatingBreakdown } from '#/components/maimai-rating-breakdown'

export const Route = createFileRoute('/maimai')({
  head: () => ({
    meta: [
      { title: 'maimai · Pastel Rain' },
      { name: 'description', content: "re:'s maimai DX rating and the songs that make it up." },
    ],
  }),
  component: MaimaiPage,
})

function MaimaiPage() {
  return (
    <main className="m-auto max-w-2xl p-4 sm:py-10">
      <GlassPanel className="space-y-8">
        <header className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="back to re:"
            className="group inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-white/20 hover:text-glass-teal"
          >
            <LuArrowLeft
              aria-hidden
              size={20}
              className="transition-transform duration-200 ease-out motion-safe:group-hover:-translate-x-0.5"
            />
          </Link>
          <h1 className="font-pixel text-4xl leading-none">maimai</h1>
        </header>
        <MaimaiRatingBreakdown />
        <Footer avatarCredit={false} />
      </GlassPanel>
    </main>
  )
}
