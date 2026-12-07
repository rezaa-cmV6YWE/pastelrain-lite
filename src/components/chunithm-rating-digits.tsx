import { Image } from '@unpic/react'
import { cn } from 'cn'

interface ChunithmRatingDigitsProps {
  /** SEGA's rating glyph images, in reading order. */
  images: string[]
  loading?: 'lazy' | 'eager'
  /** Lays out the row, gap included. */
  className?: string
  /** Sizes each ~19×26 digit glyph. */
  digitClassName: string
  /** Sizes the 10×10 decimal point, which sits on the baseline. */
  pointClassName: string
}

/**
 * The CHUNITHM rating printed in SEGA's own digit art. Decorative: callers expose the rating to
 * screen readers themselves.
 */
export function ChunithmRatingDigits({
  images,
  loading,
  className,
  digitClassName,
  pointClassName,
}: ChunithmRatingDigitsProps) {
  return (
    <div aria-hidden className={cn('flex items-end', className)}>
      {images.map((src, i) => (
        <Image
          key={i}
          src={src}
          alt=""
          // The decimal point is a 10×10 glyph that sits on the baseline; every other glyph is a
          // ~19×26 digit.
          {...(src.includes('comma')
            ? { width: 10, height: 10, className: pointClassName }
            : { width: 19, height: 26, className: digitClassName })}
          loading={loading}
          decoding="async"
        />
      ))}
    </div>
  )
}
