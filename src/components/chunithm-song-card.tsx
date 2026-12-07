import { Image } from '@unpic/react'
import { cn } from 'cn'
import { motion, useTransform } from 'motion/react'

import { useTilt } from '#/hooks/use-tilt'
import type { ChunithmRatingSong } from '#/integrations/performai'

const SEGA_IMG = 'https://chunithm-net-eng.com/mobile/images'

// CHUNITHM-NET marks a chart's difficulty by its colour, not a wordmark, so the label is text on
// that colour.
const DIFFICULTY_ART: Record<
  ChunithmRatingSong['difficulty'],
  { label: string; badge: string; ring: string }
> = {
  basic: { label: 'BASIC', badge: 'bg-diff-basic text-black', ring: 'ring-diff-basic' },
  advanced: { label: 'ADVANCED', badge: 'bg-diff-advanced text-black', ring: 'ring-diff-advanced' },
  expert: { label: 'EXPERT', badge: 'bg-diff-expert text-black', ring: 'ring-diff-expert' },
  master: { label: 'MASTER', badge: 'bg-diff-master text-black', ring: 'ring-diff-master' },
  ultima: { label: 'ULTIMA', badge: 'bg-black text-diff-ultima', ring: 'ring-diff-ultima' },
}

// Score ranks with the index of CHUNITHM-NET's icon_rank_<n> art for each.
const SCORE_RANKS: Array<[minScore: number, rank: string, icon: number]> = [
  [1_009_000, 'SSS+', 13],
  [1_007_500, 'SSS', 12],
  [1_005_000, 'SS+', 11],
  [1_000_000, 'SS', 10],
  [990_000, 'S+', 9],
  [975_000, 'S', 8],
  [950_000, 'AAA', 7],
  [925_000, 'AA', 6],
  [900_000, 'A', 5],
  [800_000, 'BBB', 4],
  [700_000, 'BB', 3],
  [600_000, 'B', 2],
  [500_000, 'C', 1],
]

// SEGA's host is no CDN unpic knows, so Image passes props through untouched: lazy loading is set
// by hand. The lamp art is 64×18.
function LampBadge({ type, image }: ChunithmRatingSong['combo']) {
  if (!image) return null
  return (
    <Image
      src={image}
      alt={type?.toUpperCase() ?? ''}
      width={50}
      height={14}
      loading="lazy"
      decoding="async"
    />
  )
}

// Hover tilt: the jacket drifts against the pointer and the score details drift with it, so the
// two layers read at different depths.
const JACKET_SHIFT_PX = 8
const CONTENT_SHIFT_PX = 4

export function ChunithmSongCard({ song }: { song: ChunithmRatingSong }) {
  const difficulty = DIFFICULTY_ART[song.difficulty]
  const [, rank, rankIcon] = SCORE_RANKS.find(([min]) => song.score >= min) ?? [0, 'D', 0]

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
          <div className="flex items-start">
            <span
              className={cn(
                'rounded-sm px-1.5 py-0.5 text-[10px] leading-none font-bold tracking-wide',
                difficulty.badge,
              )}
            >
              {difficulty.label}
            </span>
          </div>

          <div className="space-y-0.5">
            <h3 className="line-clamp-1 text-sm font-semibold" title={song.title}>
              {song.title}
            </h3>
            <p className="flex flex-wrap items-center gap-x-1.5">
              <span className="font-pixel text-base leading-none whitespace-nowrap sm:text-xl">
                {song.score.toLocaleString('en-US')}
              </span>
              <Image
                src={`${SEGA_IMG}/icon_rank_${rankIcon}.png`}
                alt={rank}
                width={50}
                height={14}
                loading="lazy"
                decoding="async"
              />
            </p>
            <p className="flex flex-wrap justify-between gap-x-2 text-xs text-glass-ink-muted">
              <span>
                {song.level ?? '?'} ·{' '}
                {song.internalLevel != null ? song.internalLevel.toFixed(1) : '?'}
              </span>
              {/* Without the chart constant the rating can't be worked out; performai-api then
                  reports 0, which is not the song's rating. */}
              <span>
                rating{' '}
                <span className="font-semibold text-glass-ink">
                  {song.internalLevel != null ? song.rating.toFixed(2) : '?'}
                </span>
              </span>
            </p>
            {(song.combo.image || song.chain.image) && (
              <div className="flex gap-0.5">
                <LampBadge {...song.combo} />
                <LampBadge {...song.chain} />
              </div>
            )}
          </div>
        </motion.div>
      </motion.article>
    </div>
  )
}
