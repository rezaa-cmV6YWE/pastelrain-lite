import { createFileRoute } from '@tanstack/react-router'

import { ChunithmProfile } from '#/components/chunithm-profile'
import { Footer } from '#/components/footer'
import { GlassPanel } from '#/components/glass-panel'
import { MaimaiProfile } from '#/components/maimai-profile'
import { NowPlayingSpotify } from '#/components/now-playing-spotify'
import { Projects } from '#/components/projects'
import { Title } from '#/components/title'
import { WhoAmI } from '#/components/who-am-i'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="m-auto max-w-2xl p-4">
      <Title />
      <GlassPanel className="space-y-8">
        <WhoAmI />
        <Projects />
        <NowPlayingSpotify />
        <MaimaiProfile />
        <ChunithmProfile />
        <Footer />
      </GlassPanel>
    </main>
  )
}
