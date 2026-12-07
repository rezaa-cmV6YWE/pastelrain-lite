import { TanStackDevtools } from '@tanstack/react-devtools'
import type { QueryClient } from '@tanstack/react-query'
import {
  ClientOnly,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

import { umami } from '#/analytics'
import { RainBackground } from '#/components/rain-background'

import appCss from '#/styles.css?url'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Pastel Rain',
      },
      {
        name: 'description',
        content: "hi, i'm re: — a software engineer.",
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      // `public/`; the .ico is for browsers without SVG icons (sizes keeps others on the SVG)
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
    // Umami (`#/analytics`): the tracker and the replay/heatmap recorder, production only
    scripts: import.meta.env.DEV
      ? []
      : [
          {
            src: umami.src,
            defer: true,
            'data-website-id': umami.websiteId,
            'data-domains': umami.domains,
          },
          { src: umami.recorder, defer: true, 'data-website-id': umami.websiteId },
        ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans wrap-anywhere antialiased selection:bg-[rgba(56,189,248,0.28)]">
        <ClientOnly fallback={null}>
          <RainBackground />
        </ClientOnly>
        <div className="relative z-10">{children}</div>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
