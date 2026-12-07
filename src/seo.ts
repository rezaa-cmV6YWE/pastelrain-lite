import ogImage from '#/assets/og.jpg?url'

/** The deployed origin; canonical URLs and social cards need absolute URLs. */
export const site = 'https://re.pastelrain.com'
export const image = new URL(ogImage, site).href
export const imageAlt =
  'パステルレイン in bold Japanese type with teal and coral echoes, over pastel rain on a sky-blue background.'

/** Per-page title, description, canonical and their Open Graph / Twitter copies. */
export function pageHead({
  path,
  title,
  description,
}: {
  path: string
  title: string
  description: string
}) {
  const url = new URL(path, site).href
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
