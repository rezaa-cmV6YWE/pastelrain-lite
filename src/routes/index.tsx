import { createFileRoute, type MetaDescriptor } from '@tanstack/react-router'

import { ChunithmProfile } from '#/components/chunithm-profile'
import { Footer } from '#/components/footer'
import { GlassPanel } from '#/components/glass-panel'
import { MaimaiProfile } from '#/components/maimai-profile'
import { NowPlayingSpotify } from '#/components/now-playing-spotify'
import { Projects } from '#/components/projects'
import { Title } from '#/components/title'
import { WhoAmI } from '#/components/who-am-i'
import { pageHead, site } from '#/seo'

/** Structured data for search engines: this profile page and who it is about. */
const profile: MetaDescriptor = {
  'script:ld+json': {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${site}/`,
    mainEntity: {
      '@type': 'Person',
      name: 'Rezaa',
      alternateName: 're:',
      jobTitle: 'Software engineer',
      url: `${site}/`,
      image: new URL('/avatar.jpg', site).href,
      sameAs: [
        'https://pastelrain.com',
        'https://github.com/rezaa-cmV6YWE',
        'https://steamcommunity.com/id/rrainc/',
        'https://discord.com/users/465403883469012992',
      ],
    },
  },
}

export const Route = createFileRoute('/')({
  head: () => {
    const page = pageHead({
      path: '/',
      title: 're: · Pastel Rain',
      description:
        "hi, i'm re: — a software engineer. what i'm building, what i'm listening to right now, and my live maimai and CHUNITHM ratings.",
    })
    // react-router types `meta` as <meta> props only, but its HeadContent renders
    // router-core's `script:ld+json` entries as an escaped JSON-LD <script>
    return { ...page, meta: [...page.meta, profile as React.JSX.IntrinsicElements['meta']] }
  },
  component: Home,
})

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
