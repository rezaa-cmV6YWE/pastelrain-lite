import { createFileRoute } from '@tanstack/react-router'

import { Footer } from '#/components/footer'
import { GamePageHeader } from '#/components/game-page-header'
import { GlassPanel } from '#/components/glass-panel'
import { MaimaiRatingBreakdown } from '#/components/maimai-rating-breakdown'
import { pageHead } from '#/seo'

export const Route = createFileRoute('/maimai')({
  head: () =>
    pageHead({
      path: '/maimai',
      title: 'maimai · Pastel Rain',
      description: "re:'s maimai DX rating and the songs that make it up.",
    }),
  component: MaimaiPage,
})

function MaimaiPage() {
  return (
    <main className="m-auto max-w-2xl p-4 sm:py-10">
      <GlassPanel className="space-y-8">
        <GamePageHeader game="maimai" />
        <MaimaiRatingBreakdown />
        <Footer avatarCredit={false} />
      </GlassPanel>
    </main>
  )
}
