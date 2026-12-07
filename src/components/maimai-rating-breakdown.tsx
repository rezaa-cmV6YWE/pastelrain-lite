import { Image } from '@unpic/react'
import { cn } from 'cn'

import { GameProfileStatus } from '#/components/game-profile-status'
import { MaimaiRatingPlate } from '#/components/maimai-rating-plate'
import { MaimaiSongSection } from '#/components/maimai-song-section'
import { SONG_GRID_CLASS } from '#/components/song-grid'
import { useMaimaiQuery } from '#/integrations/performai'
import type { MaimaiProfileExtended } from '#/integrations/performai'

const SKELETON = 'bg-glass-ink/15 motion-safe:animate-pulse'
const SKELETON_CARDS = Array.from({ length: 6 }, (_, index) => index)

function MaimaiProfileHeader({ profile }: { profile: MaimaiProfileExtended }) {
  return (
    <div className="flex items-center gap-4">
      {/* SEGA's host is no CDN unpic knows, so Image passes props through untouched. */}
      {profile.icon && (
        <Image
          src={profile.icon}
          alt=""
          width={96}
          height={96}
          decoding="async"
          className="size-20 shrink-0 rounded-xl border border-white/35 sm:size-24"
        />
      )}
      <div className="min-w-0 space-y-2">
        <p className="text-2xl font-semibold sm:text-3xl">{profile.name ?? 'player'}</p>
        <div className="flex flex-wrap items-center gap-3">
          <p className="sr-only">rating {profile.rating.value}</p>
          <MaimaiRatingPlate
            value={profile.rating.value}
            color={profile.rating.color}
            className="h-14 w-48 shrink-0"
            digitClassName="text-lg"
          />
          {profile.classRank && (
            <Image
              src={profile.classRank}
              alt="class rank"
              layout="fullWidth"
              className="h-9 w-auto"
              loading="lazy"
              decoding="async"
            />
          )}
          {profile.courseRank && (
            <Image
              src={profile.courseRank}
              alt="dan course rank"
              layout="fullWidth"
              className="h-9 w-auto"
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export function MaimaiRatingBreakdown() {
  const { data, isLoading, isError } = useMaimaiQuery()

  const result = data && !data.maintenance ? data.data : null

  if (isLoading) {
    return (
      <output aria-label="loading maimai rating" className="block space-y-8">
        <div className="flex items-center gap-4">
          <div className={cn('size-20 shrink-0 rounded-xl sm:size-24', SKELETON)} />
          <div className="space-y-2">
            <div className={cn('h-7 w-40 rounded', SKELETON)} />
            <div className={cn('h-14 w-48 rounded-xl', SKELETON)} />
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
        game="maimai"
        aspectRatio="1 / 1"
        isLoading={false}
        isError={isError && !data}
        maintenanceReason={data?.maintenance ? data.reason : null}
      />
    )
  }

  return (
    <div className="space-y-8">
      <MaimaiProfileHeader profile={result.profile} />
      <MaimaiSongSection
        title="new songs"
        songs={result.rating.newRatingSongs}
        emptyText="no new songs in my rating yet."
      />
      <MaimaiSongSection
        title="old songs"
        songs={result.rating.oldRatingSongs}
        emptyText="no old songs in my rating yet."
      />
    </div>
  )
}
