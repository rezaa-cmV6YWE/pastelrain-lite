import { MaimaiSongCard } from '#/components/maimai-song-card'
import type { MaimaiRatingSong } from '#/integrations/performai'

export const SONG_GRID_CLASS = 'grid grid-cols-2 gap-3 sm:grid-cols-3'

interface MaimaiSongSectionProps {
  title: string
  songs: Array<MaimaiRatingSong>
  emptyText: string
}

export function MaimaiSongSection({ title, songs, emptyText }: MaimaiSongSectionProps) {
  const count = songs.length
  const ratingSum = songs.reduce((total, song) => total + song.rating, 0)

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="font-pixel text-2xl">{title}</h2>
        {count > 0 && (
          <p className="text-sm text-glass-ink-muted">
            {ratingSum.toLocaleString('en-US')} rating · avg{' '}
            {(ratingSum / count).toLocaleString('en-US', { maximumFractionDigits: 1 })}
          </p>
        )}
      </div>

      {count === 0 ? (
        <p className="text-sm text-glass-ink-muted">{emptyText}</p>
      ) : (
        <ol className={SONG_GRID_CLASS}>
          {songs.map((song) => (
            <li key={`${song.name}-${song.type}-${song.difficulty}`}>
              <MaimaiSongCard song={song} />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
