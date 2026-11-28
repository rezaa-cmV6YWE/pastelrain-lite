import { Image } from '@unpic/react'
import { cn } from 'cn'

interface MaimaiRatingPlateProps {
  value: number
  /** SEGA's rating plate art (296×86); without it the plate is a plain tinted box. */
  color?: string | null
  loading?: 'lazy' | 'eager'
  /** Sizes the plate; it keeps the art's aspect ratio unless both sides are set. */
  className?: string
  /** Sizes the digits, which sit in the plate's five dark cells. */
  digitClassName?: string
}

/**
 * The maimai rating plate with the rating printed into its digit cells, right-aligned the way
 * SEGA prints it. Decorative: callers expose the rating to screen readers themselves.
 */
export function MaimaiRatingPlate({
  value,
  color,
  loading,
  className,
  digitClassName,
}: MaimaiRatingPlateProps) {
  const digits = String(value).padStart(5, ' ').split('')

  return (
    <div
      aria-hidden
      className={cn('relative aspect-296/86', !color && 'rounded-xl bg-white/10', className)}
    >
      {/* SEGA's host is no CDN unpic knows, so loading hints are passed through as given. */}
      {color && (
        <Image
          src={color}
          alt=""
          width={296}
          height={86}
          loading={loading}
          decoding="async"
          className="size-full"
        />
      )}
      <span className="absolute top-[21%] right-[5.5%] bottom-[22%] left-[42%] grid grid-cols-5">
        {digits.map((digit, position) => (
          <span
            key={position}
            className={cn(
              'flex items-center justify-center font-pixel leading-none text-white',
              digitClassName,
            )}
          >
            {digit}
          </span>
        ))}
      </span>
    </div>
  )
}
