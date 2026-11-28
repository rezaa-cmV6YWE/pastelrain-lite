import { Link } from '@tanstack/react-router'
import { Image } from '@unpic/react'
import { motion, useTransform } from 'motion/react'

import { GameProfileStatus } from '#/components/game-profile-status'
import { MaimaiRatingPlate } from '#/components/maimai-rating-plate'
import { useTilt } from '#/hooks/use-tilt'
import { useMaimaiProfileQuery } from '#/integrations/performai'

// Hover tilt: the frame art drifts against the pointer and the nameplate drifts with it. The
// banner is wide, so it leans less than a song card and the frame only zooms in while it moves,
// keeping its edges covered without cropping it at rest.
const FRAME_SHIFT_PX = 8
const PLATE_SHIFT_PX = 4

export function MaimaiProfile() {
  const { data, isLoading, isError } = useMaimaiProfileQuery()

  const profile = data && !data.maintenance ? data.data : null

  const { pointerX, pointerY, hover, rotateX, rotateY, scale, glare, handlers } = useTilt({
    maxTilt: 6,
    hoverScale: 1.02,
  })
  const frameX = useTransform(pointerX, [-0.5, 0.5], [FRAME_SHIFT_PX, -FRAME_SHIFT_PX])
  const frameY = useTransform(pointerY, [-0.5, 0.5], [FRAME_SHIFT_PX, -FRAME_SHIFT_PX])
  // 8% zoom overhangs ~10px vertically on a 606×253 banner, more than the 8px shift.
  const frameScale = useTransform(hover, [0, 1], [1, 1.08])
  const plateX = useTransform(pointerX, [-0.5, 0.5], [-PLATE_SHIFT_PX, PLATE_SHIFT_PX])
  const plateY = useTransform(pointerY, [-0.5, 0.5], [-PLATE_SHIFT_PX, PLATE_SHIFT_PX])

  return (
    <section className="space-y-3">
      <h2 className="font-pixel text-2xl">maimai</h2>

      <GameProfileStatus
        game="maimai"
        aspectRatio="396 / 165"
        isLoading={isLoading}
        isError={isError && !data}
        maintenanceReason={data?.maintenance ? data.reason : null}
      />

      {profile && (
        <>
          <p className="sr-only">
            maimai profile: {profile.name ?? 'player'}, rating {profile.rating.value}
          </p>
          {/* SEGA's own profile art, layered the way the game's site draws it. Every offset and
              text size is in cqw (percent of the banner's width), tuned at a 606px banner, so the
              whole thing scales as one picture. SEGA's host is no CDN unpic knows, so lazy
              loading is set by hand. */}
          <Link {...handlers} to="/maimai" aria-hidden tabIndex={-1} className="@container block">
            <motion.div
              style={{ rotateX, rotateY, scale, transformPerspective: 1000 }}
              className="relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_14px_28px_rgba(15,23,42,0.45)]"
            >
              <motion.div style={{ x: frameX, y: frameY, scale: frameScale }}>
                {profile.frame ? (
                  <Image
                    src={profile.frame}
                    alt=""
                    width={396}
                    height={165}
                    loading="lazy"
                    decoding="async"
                    className="w-full"
                  />
                ) : (
                  <div className="aspect-396/165 w-full rounded-sm bg-glass-ink/15" />
                )}
              </motion.div>
              <motion.div
                style={{ background: glare, opacity: hover }}
                className="pointer-events-none absolute inset-0"
              />
              <motion.div
                style={{ x: plateX, y: plateY }}
                className="absolute top-[2.64cqw] left-[2.64cqw] w-2/3"
              >
                {profile.nameplate && (
                  <Image
                    src={profile.nameplate}
                    alt=""
                    width={396}
                    height={63}
                    loading="lazy"
                    decoding="async"
                    className="w-full"
                  />
                )}
                {profile.icon && (
                  <Image
                    src={profile.icon}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="absolute top-[0.66cqw] left-[0.66cqw] aspect-square w-[9.24cqw]"
                  />
                )}
                <div className="absolute top-[0.66cqw] left-[15%] w-[20%]">
                  <MaimaiRatingPlate
                    value={profile.rating.value}
                    color={profile.rating.color}
                    loading="lazy"
                    className="w-full"
                    digitClassName="text-[1.65cqw]"
                  />
                  {profile.classRank && (
                    <Image
                      src={profile.classRank}
                      alt=""
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="absolute -top-[1.32cqw] left-full w-[70%]"
                    />
                  )}
                </div>
                <div className="absolute top-[42%] left-[15%] flex max-w-[35%] items-center justify-between rounded border bg-white">
                  <span className="text-[1.98cqw] leading-[1.333] whitespace-nowrap text-black">
                    {profile.name}
                  </span>
                  {profile.courseRank && (
                    <div className="w-1/4">
                      <Image
                        src={profile.courseRank}
                        alt=""
                        width={396}
                        height={63}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}
                </div>
                <div className="absolute bottom-[0.66cqw] left-[15%] w-[35%]">
                  {profile.title.typeUrl && (
                    <Image
                      src={profile.title.typeUrl}
                      alt=""
                      width={396}
                      height={63}
                      loading="lazy"
                      decoding="async"
                      className="absolute bottom-0 left-0"
                    />
                  )}
                  <div className="relative w-full translate-y-[-20%] text-center text-[1.32cqw] whitespace-nowrap text-black">
                    {profile.title.value}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </Link>
          <Link
            to="/maimai"
            className="inline-block rounded-sm text-sm font-medium underline underline-offset-2 transition hover:text-glass-teal"
          >
            see my rating songs
          </Link>
        </>
      )}
    </section>
  )
}
