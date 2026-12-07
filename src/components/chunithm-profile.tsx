import { Image } from '@unpic/react'
import { cn } from 'cn'
import { motion, useTransform } from 'motion/react'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import { GameProfileStatus } from '#/components/game-profile-status'
import { useTilt } from '#/hooks/use-tilt'
import { useChunithmProfileQuery } from '#/integrations/performai'
import type { ChunithmTitle } from '#/integrations/performai'

// How long each title stays up when the player has set more than one.
const TITLE_INTERVAL_MS = 3500

// Hover tilt, as on the maimai card: the nameplate drifts against the pointer and the plate's
// bars and boxes drift with it. Nothing is clipped here, since the nameplate's art spills below
// the plate, so the shifts stay small enough to keep every box on the plate.
const NAMEPLATE_SHIFT_PX = 4
const OVERLAY_SHIFT_PX = 3

export function ChunithmProfile() {
  const { data, isLoading, isError } = useChunithmProfileQuery()

  const profile = data && !data.maintenance ? data.data : null

  const { pointerX, pointerY, hover, rotateX, rotateY, scale, glare, handlers } = useTilt({
    maxTilt: 6,
    hoverScale: 1.02,
  })
  const nameplateX = useTransform(pointerX, [-0.5, 0.5], [NAMEPLATE_SHIFT_PX, -NAMEPLATE_SHIFT_PX])
  const nameplateY = useTransform(pointerY, [-0.5, 0.5], [NAMEPLATE_SHIFT_PX, -NAMEPLATE_SHIFT_PX])
  const overlayX = useTransform(pointerX, [-0.5, 0.5], [-OVERLAY_SHIFT_PX, OVERLAY_SHIFT_PX])
  const overlayY = useTransform(pointerY, [-0.5, 0.5], [-OVERLAY_SHIFT_PX, OVERLAY_SHIFT_PX])

  return (
    <section className="space-y-3">
      <h2 className="font-pixel text-2xl">CHUNITHM</h2>

      <GameProfileStatus
        game="CHUNITHM"
        aspectRatio="576 / 228"
        isLoading={isLoading}
        isError={isError && !data}
        maintenanceReason={data?.maintenance ? data.reason : null}
      />

      {profile && (
        <>
          <p className="sr-only">
            CHUNITHM profile: {profile.name ?? 'player'}
            {profile.level != null && `, level ${profile.level}`}, rating {profile.rating.value}
          </p>
          {/* SEGA's own player plate, laid out the way the game draws it on the nameplate's
              576×228 canvas: team bar, title bar, then the Lv/name and rating box beside the
              character. The plate art fills the top 189 rows; the rows below are left to art that
              spills out. Offsets and text sizes are in cqw (percent of the card's width), so the
              card scales as one picture. SEGA's host is no CDN unpic knows, so loading hints are
              set by hand. */}
          <div {...handlers} aria-hidden className="@container relative">
            <motion.div
              style={{ rotateX, rotateY, scale, transformPerspective: 1000 }}
              className="relative transition-[filter] duration-300 hover:drop-shadow-[0_14px_14px_rgb(15_23_42/0.45)]"
            >
              <motion.div style={{ x: nameplateX, y: nameplateY }} className="relative">
                {profile.nameplate ? (
                  <Image
                    src={profile.nameplate}
                    alt=""
                    width={576}
                    height={228}
                    loading="lazy"
                    decoding="async"
                    className="w-full"
                  />
                ) : (
                  <div className="aspect-576/189 w-full rounded-sm bg-glass-ink/15" />
                )}
                {/* The glare stays on the plate; the transparent rows under it are the page. */}
                <motion.div
                  style={{ background: glare, opacity: hover }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[32.8cqw]"
                />
              </motion.div>
              <motion.div style={{ x: overlayX, y: overlayY }} className="absolute inset-0">
                {(profile.team?.emblemUrl || profile.team?.name) && (
                  <div
                    // The emblem is SEGA's 300×42 team bar with the team's shield at its left end;
                    // the shield keeps its shape and the bar stretches to the plate's width.
                    style={
                      profile.team.emblemUrl
                        ? stretchedBar(profile.team.emblemUrl, '0 2% 0 12.7%', '0 0.8cqw 0 5cqw')
                        : undefined
                    }
                    className={cn(
                      'absolute top-[1.4cqw] right-[3.6cqw] left-[20.5cqw] flex h-[5.8cqw] items-center gap-[1.4cqw] pr-[1.6cqw] pl-[6cqw] font-bold whitespace-nowrap text-white [text-shadow:0_0.15cqw_0.35cqw_rgb(0_0_0/0.75)]',
                      !profile.team.emblemUrl && 'rounded-[0.6cqw] bg-neutral-800',
                    )}
                  >
                    <span className="text-[2.6cqw] leading-none text-white/85">TEAM</span>
                    <span className="min-w-0 overflow-hidden text-[3.4cqw] leading-none">
                      {profile.team.name}
                    </span>
                  </div>
                )}

                {profile.titles && profile.titles.length > 0 && (
                  <TitleCycle
                    titles={profile.titles}
                    className="absolute top-[8.6cqw] right-[3.6cqw] left-[22.9cqw] h-[6.4cqw]"
                  />
                )}

                <div className="absolute top-[15.9cqw] left-[23.3cqw] flex h-[14.8cqw] w-[58.2cqw] flex-col overflow-hidden rounded-[0.6cqw] border border-black/25 bg-white/75 font-bold text-black">
                  <div className="flex h-[9.8cqw] items-center gap-[1.8cqw] px-[1.6cqw] whitespace-nowrap">
                    {profile.level != null && (
                      <span className="shrink-0 text-[4.2cqw] leading-none">
                        <span className="text-[2.6cqw]">Lv.</span>
                        {profile.level}
                      </span>
                    )}
                    <span className="min-w-0 overflow-hidden text-[4.6cqw] leading-none">
                      {profile.name}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center gap-[1.4cqw] border-t border-black/20 bg-white/40 px-[1.6cqw]">
                    <span className="text-[2cqw] leading-none text-black/60">RATING</span>
                    <div className="flex items-end gap-[0.3cqw]">
                      {profile.rating.images?.map((src, i) => (
                        <Image
                          key={i}
                          src={src}
                          alt=""
                          // The decimal point is a 10×10 glyph that sits on the baseline; every
                          // other glyph is a ~19×26 digit.
                          {...(src.includes('comma')
                            ? { width: 10, height: 10, className: 'h-[0.8cqw] w-auto' }
                            : { width: 19, height: 26, className: 'h-[2.7cqw] w-auto' })}
                          loading="lazy"
                          decoding="async"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {profile.character?.image && (
                  <div className="absolute top-[15.9cqw] left-[81.9cqw] size-[14.5cqw]">
                    {profile.character.frame && (
                      <Image
                        src={profile.character.frame}
                        alt=""
                        width={98}
                        height={98}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full"
                      />
                    )}
                    {/* CHUNITHM-NET draws the 87px character 6px into its 98px frame. */}
                    <Image
                      src={profile.character.image}
                      alt=""
                      width={128}
                      height={128}
                      loading="lazy"
                      decoding="async"
                      className="absolute top-[6.1%] left-[5.6%] w-[88.8%]"
                    />
                  </div>
                )}
              </motion.div>
            </motion.div>
          </div>
        </>
      )}
    </section>
  )
}

/**
 * Stretches a SEGA bar image to any width without distorting its ends: the left and right
 * slices keep their shape and only the middle stretches.
 */
function stretchedBar(src: string, slice: string, width: string): CSSProperties {
  return {
    borderStyle: 'solid',
    borderWidth: 0,
    borderImage: `url("${src}") ${slice} fill / ${width} stretch`,
  }
}

interface TitleCycleProps {
  titles: ChunithmTitle[]
  className?: string
}

/** The title bar. With several titles set, it cross-fades through them the way the game does. */
function TitleCycle({ titles, className }: TitleCycleProps) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (titles.length < 2) return
    const id = setInterval(() => setActive((i) => (i + 1) % titles.length), TITLE_INTERVAL_MS)
    return () => clearInterval(id)
  }, [titles.length])

  return (
    <div className={className}>
      {titles.map((title, i) => (
        <div
          key={i}
          style={title.typeUrl ? stretchedBar(title.typeUrl, '0 4%', '0 1.6cqw') : undefined}
          className={cn(
            'absolute inset-0 flex items-center justify-center-safe overflow-hidden px-[2cqw] text-[3cqw] font-bold whitespace-nowrap text-black transition-opacity duration-700 ease-out motion-reduce:transition-none',
            !title.typeUrl && 'rounded-[0.6cqw] bg-white/75',
            i === active % titles.length ? 'opacity-100' : 'opacity-0',
          )}
        >
          {title.value}
        </div>
      ))}
    </div>
  )
}
