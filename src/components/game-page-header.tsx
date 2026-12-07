import { Link, useCanGoBack, useRouter } from '@tanstack/react-router'
import { cn } from 'cn'
import type { MouseEvent } from 'react'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'

const GAMES = {
  maimai: { title: 'maimai', to: '/maimai' },
  chunithm: { title: 'CHUNITHM', to: '/chunithm' },
} as const

type Game = keyof typeof GAMES

const OTHER_GAME: Record<Game, Game> = { maimai: 'chunithm', chunithm: 'maimai' }

const PILL =
  'inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-colors hover:bg-white/20 hover:text-glass-teal'

/**
 * Back to the home page. When home is the previous history entry, a plain click steps back to it
 * so the router restores where it was scrolled; a fresh link to / would open it at the top.
 * Landing here from outside, or opening the link in a new tab, still follows the real href.
 */
function BackHomeLink() {
  const router = useRouter()
  const canGoBack = useCanGoBack()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !canGoBack ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    router.history.back()
  }

  return (
    <Link
      to="/"
      aria-label="back to re:"
      onClick={handleClick}
      className={cn('group size-10', PILL)}
    >
      <LuArrowLeft
        aria-hidden
        size={20}
        className="transition-transform duration-200 ease-out motion-safe:group-hover:-translate-x-0.5"
      />
    </Link>
  )
}

/**
 * Header of a game's rating page: back to home, the game's name, and a switch to the other game.
 * The switch replaces the history entry, so back from either game page still returns home.
 */
export function GamePageHeader({ game }: { game: Game }) {
  const other = GAMES[OTHER_GAME[game]]

  return (
    <header className="flex flex-wrap items-center gap-2 sm:gap-3">
      <BackHomeLink />
      <h1 className="font-pixel text-[1.75rem] leading-none sm:text-4xl">{GAMES[game].title}</h1>
      <Link
        to={other.to}
        replace
        className={cn(
          'group ml-auto gap-1 pr-2 pl-3 font-pixel text-sm sm:pr-2.5 sm:pl-3.5 sm:text-base',
          PILL,
        )}
      >
        <span className="sr-only">see my </span>
        {other.title}
        <span className="sr-only"> rating</span>
        <LuArrowRight
          aria-hidden
          size={18}
          className="transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5"
        />
      </Link>
    </header>
  )
}
