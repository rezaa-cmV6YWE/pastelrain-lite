import { createFileRoute } from '@tanstack/react-router'

import { ChunithmRatingBreakdown } from '#/components/chunithm-rating-breakdown'
import { Footer } from '#/components/footer'
import { GamePageHeader } from '#/components/game-page-header'
import { GlassPanel } from '#/components/glass-panel'

export const Route = createFileRoute('/chunithm')({
  head: () => ({
    meta: [
      { title: 'CHUNITHM · Pastel Rain' },
      { name: 'description', content: "re:'s CHUNITHM rating and the songs that make it up." },
    ],
  }),
  component: ChunithmPage,
})

function ChunithmPage() {
  return (
    <main className="m-auto max-w-2xl p-4 sm:py-10">
      <GlassPanel className="space-y-8">
        <GamePageHeader game="chunithm" />
        <ChunithmRatingBreakdown />
        <Footer avatarCredit={false} />
      </GlassPanel>
    </main>
  )
}
