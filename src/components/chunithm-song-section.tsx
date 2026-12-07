import { ChunithmSongCard } from '#/components/chunithm-song-card'
import { SONG_GRID_CLASS } from '#/components/song-grid'
import type { ChunithmRatingSong } from '#/integrations/performai'

interface ChunithmSongSectionProps {
  title: string
  songs: Array<ChunithmRatingSong>
  emptyText: string
}

export function ChunithmSongSection({ title, songs, emptyText }: ChunithmSongSectionProps) {
  const count = songs.length
  // A song's rating needs its chart constant; without one performai-api reports 0, so those songs
  // stay out of the average instead of dragging it down.
  const rated = songs.filter((song) => song.internalLevel != null)
  const unrated = count - rated.length
  // CHUNITHM truncates ratings to hundredths; summing in hundredths avoids float drift.
  const average =
    rated.length > 0
      ? Math.floor(
          rated.reduce((total, song) => total + Math.round(song.rating * 100), 0) / rated.length,
        ) / 100
      : null

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="font-pixel text-2xl">{title}</h2>
        {count > 0 && (
          <p className="text-sm text-glass-ink-muted">
            {count} songs
            {average != null && ` · avg ${average.toFixed(2)}`}
            {unrated > 0 && ` · ${unrated} without a chart constant yet`}
          </p>
        )}
      </div>

      {count === 0 ? (
        <p className="text-sm text-glass-ink-muted">{emptyText}</p>
      ) : (
        <ol className={SONG_GRID_CLASS}>
          {songs.map((song) => (
            <li key={`${song.id}-${song.difficulty}`}>
              <ChunithmSongCard song={song} />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
