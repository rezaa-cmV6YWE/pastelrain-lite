import { Image } from '@unpic/react'
import { cn } from 'cn'
import { motion, useTransform } from 'motion/react'

import { useTilt } from '#/hooks/use-tilt'
import type { MaimaiRatingSong } from '#/integrations/performai'

const SEGA_IMG = 'https://maimaidx-eng.com/maimai-mobile/img'

// SEGA's own difficulty wordmarks, sized to 14px tall from their 32px originals.
const DIFFICULTY_ART: Record<
  MaimaiRatingSong['difficulty'],
  { label: string; width: number; ring: string }
> = {
  basic: { label: 'BASIC', width: 38, ring: 'ring-diff-basic' },
  advanced: { label: 'ADVANCED', width: 66, ring: 'ring-diff-advanced' },
  expert: { label: 'EXPERT', width: 45, ring: 'ring-diff-expert' },
  master: { label: 'MASTER', width: 52, ring: 'ring-diff-master' },
  remaster: { label: 'Re:MASTER', width: 66, ring: 'ring-diff-remaster' },
}

const SONG_TYPE_ART: Record<MaimaiRatingSong['type'], { src: string; label: string }> = {
  dx: { src: `${SEGA_IMG}/music_dx.png`, label: 'DX' },
  std: { src: `${SEGA_IMG}/music_standard.png`, label: 'STD' },
}

const SCORE_RANKS: Array<[minAchievement: number, rank: string]> = [
  [100.5, 'SSS+'],
  [100, 'SSS'],
  [99.5, 'SS+'],
  [99, 'SS'],
  [98, 'S+'],
  [97, 'S'],
  [94, 'AAA'],
  [90, 'AA'],
  [80, 'A'],
  [75, 'BBB'],
  [70, 'BB'],
  [60, 'B'],
  [50, 'C'],
]

// SEGA's host is no CDN unpic knows, so Image passes props through untouched: lazy loading is set by hand.
function ClearBadge({ type, image }: MaimaiRatingSong['combo']) {
  if (!image) return null
  return (
    <Image
      src={image}
      alt={type?.toUpperCase() ?? ''}
      width={25}
      height={28}
      loading="lazy"
      decoding="async"
    />
  )
}

// Hover tilt: the jacket drifts against the pointer and the score details drift with it, so the
// two layers read at different depths.
const JACKET_SHIFT_PX = 8
const CONTENT_SHIFT_PX = 4

export function MaimaiSongCard({ song }: { song: MaimaiRatingSong }) {
  const difficulty = DIFFICULTY_ART[song.difficulty]
  const songType = SONG_TYPE_ART[song.type]
  const scoreRank = SCORE_RANKS.find(([min]) => song.achievement >= min)?.[1] ?? 'D'

  const { pointerX, pointerY, hover, rotateX, rotateY, scale, glare, handlers } = useTilt({
    maxTilt: 10,
    hoverScale: 1.04,
  })
  const jacketX = useTransform(pointerX, [-0.5, 0.5], [JACKET_SHIFT_PX, -JACKET_SHIFT_PX])
  const jacketY = useTransform(pointerY, [-0.5, 0.5], [JACKET_SHIFT_PX, -JACKET_SHIFT_PX])
  const contentX = useTransform(pointerX, [-0.5, 0.5], [-CONTENT_SHIFT_PX, CONTENT_SHIFT_PX])
  const contentY = useTransform(pointerY, [-0.5, 0.5], [-CONTENT_SHIFT_PX, CONTENT_SHIFT_PX])

  return (
    <div {...handlers}>
      <motion.article
        style={{ rotateX, rotateY, scale, transformPerspective: 600 }}
        className={cn(
          'relative aspect-square overflow-hidden rounded-xl bg-slate-800 ring-2 transition-shadow duration-300 hover:z-10 hover:shadow-[0_14px_28px_rgba(15,23,42,0.45)]',
          difficulty.ring,
        )}
      >
        {song.jacket && (
          <motion.div
            aria-hidden
            style={{ x: jacketX, y: jacketY, scale: 1.12 }}
            className="absolute inset-0"
          >
            <Image
              src={song.jacket}
              alt=""
              width={190}
              height={190}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </motion.div>
        )}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-black/60 to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-black/90 via-black/70 to-transparent"
        />
        <motion.div
          aria-hidden
          style={{ background: glare, opacity: hover }}
          className="pointer-events-none absolute inset-0"
        />

        <motion.div
          style={{ x: contentX, y: contentY }}
          className="relative flex h-full flex-col justify-between p-2"
        >
          <div className="flex items-start justify-between gap-1">
            <Image
              src={`${SEGA_IMG}/diff_${song.difficulty}.png`}
              alt={difficulty.label}
              width={difficulty.width}
              height={14}
              loading="lazy"
              decoding="async"
            />
            <Image
              src={songType.src}
              alt={songType.label}
              width={49}
              height={14}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="space-y-0.5">
            <h3 className="line-clamp-1 text-sm font-semibold" title={song.name}>
              {song.name}
            </h3>
            <p className="flex items-baseline gap-1.5">
              <span className="font-pixel text-base leading-none whitespace-nowrap sm:text-xl">
                {song.achievement.toFixed(4)}%
              </span>
              <span className="text-xs font-bold whitespace-nowrap text-glass-amber sm:text-sm">
                {scoreRank}
              </span>
            </p>
            <p className="flex flex-wrap justify-between gap-x-2 text-xs text-glass-ink-muted">
              <span>
                {song.level} · {song.internalLevel.toFixed(1)}
              </span>
              <span>
                rating <span className="font-semibold text-glass-ink">{song.rating}</span>
              </span>
            </p>
            <div className="flex items-center justify-between gap-2 text-xs text-glass-ink-muted">
              <span>DX {song.dxScore.toLocaleString('en-US')}</span>
              <span className="flex gap-0.5">
                <ClearBadge {...song.combo} />
                <ClearBadge {...song.sync} />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.article>
    </div>
  )
}
