import { cn } from 'cn'

import { ChunithmCharacterIcon } from '#/components/chunithm-character-icon'
import { ChunithmRatingDigits } from '#/components/chunithm-rating-digits'
import { ChunithmSongSection } from '#/components/chunithm-song-section'
import { GameProfileStatus } from '#/components/game-profile-status'
import { SONG_GRID_CLASS } from '#/components/song-grid'
import { useChunithmQuery } from '#/integrations/performai'
import type { ChunithmProfileExtended } from '#/integrations/performai'

const SKELETON = 'bg-glass-ink/15 motion-safe:animate-pulse'
const SKELETON_CARDS = Array.from({ length: 6 }, (_, index) => index)

function ChunithmProfileHeader({ profile }: { profile: ChunithmProfileExtended }) {
  return (
    <div className="flex items-center gap-4">
      {profile.character?.image && (
        <ChunithmCharacterIcon
          image={profile.character.image}
          frame={profile.character.frame}
          className="relative size-20 shrink-0 sm:size-24"
        />
      )}
      <div className="min-w-0 space-y-2">
        <p className="text-2xl font-semibold sm:text-3xl">{profile.name ?? 'player'}</p>
        <p className="sr-only">
          {profile.level != null && `level ${profile.level}, `}rating {profile.rating.value}
        </p>
        <div aria-hidden className="flex flex-wrap items-center gap-3">
          {profile.level != null && (
            <span className="font-pixel text-2xl leading-none">
              <span className="text-base">Lv.</span>
              {profile.level}
            </span>
          )}
          {/* The white box mirrors the in-game plate's rating box, so SEGA's digit art keeps its
              intended backdrop on the dark glass. */}
          <div className="flex h-10 items-center gap-2 rounded-lg border border-black/25 bg-white/75 px-3 font-bold text-black">
            <span className="text-xs leading-none text-black/60">RATING</span>
            {profile.rating.images && profile.rating.images.length > 0 ? (
              <ChunithmRatingDigits
                images={profile.rating.images}
                className="gap-0.5"
                digitClassName="h-6 w-auto"
                pointClassName="h-[7px] w-auto"
              />
            ) : (
              <span className="font-pixel text-xl leading-none">
                {profile.rating.value.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ChunithmRatingBreakdown() {
  const { data, isLoading, isError } = useChunithmQuery()

  const result = data && !data.maintenance ? data.data : null

  if (isLoading) {
    return (
      <output aria-label="loading CHUNITHM rating" className="block space-y-8">
        <div className="flex items-center gap-4">
          <div className={cn('size-20 shrink-0 rounded-xl sm:size-24', SKELETON)} />
          <div className="space-y-2">
            <div className={cn('h-7 w-40 rounded', SKELETON)} />
            <div className={cn('h-10 w-44 rounded-lg', SKELETON)} />
          </div>
        </div>
        <div className={SONG_GRID_CLASS}>
          {SKELETON_CARDS.map((index) => (
            <div key={index} className={cn('aspect-square rounded-xl', SKELETON)} />
          ))}
        </div>
      </output>
    )
  }

  if (!result) {
    return (
      <GameProfileStatus
        game="CHUNITHM"
        aspectRatio="1 / 1"
        isLoading={false}
        isError={isError && !data}
        maintenanceReason={data?.maintenance ? data.reason : null}
      />
    )
  }

  return (
    <div className="space-y-8">
      <ChunithmProfileHeader profile={result.profile} />
      <ChunithmSongSection
        title="new songs"
        songs={result.rating.newRatingSongs}
        emptyText="no new songs in my rating yet."
      />
      <ChunithmSongSection
        title="old songs"
        songs={result.rating.oldRatingSongs}
        emptyText="no old songs in my rating yet."
      />
    </div>
  )
}
