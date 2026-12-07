import { Image } from '@unpic/react'

interface ChunithmCharacterIconProps {
  image: string
  frame?: string | null
  loading?: 'lazy' | 'eager'
  /** Must position (relative or absolute) and size the box; the art fills it. */
  className: string
}

/**
 * The player's character in its frame, as CHUNITHM-NET draws it. Decorative. SEGA's host is no
 * CDN unpic knows, so loading hints are passed through as given.
 */
export function ChunithmCharacterIcon({
  image,
  frame,
  loading,
  className,
}: ChunithmCharacterIconProps) {
  return (
    <div aria-hidden className={className}>
      {frame && (
        <Image
          src={frame}
          alt=""
          width={98}
          height={98}
          loading={loading}
          decoding="async"
          className="absolute inset-0 size-full"
        />
      )}
      {/* CHUNITHM-NET draws the 87px character 6px into its 98px frame. */}
      <Image
        src={image}
        alt=""
        width={128}
        height={128}
        loading={loading}
        decoding="async"
        className="absolute top-[6.1%] left-[5.6%] w-[88.8%]"
      />
    </div>
  )
}
