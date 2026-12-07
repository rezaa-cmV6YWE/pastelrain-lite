/** The avatar credit belongs wherever the avatar is shown, so pages without it can drop it. */
export function Footer({ avatarCredit = true }: { avatarCredit?: boolean }) {
  return (
    <footer className="flex flex-col items-start">
      <a
        href="https://pastelrain.com"
        data-umami-event="footer-link"
        data-umami-event-label="pastelrain.com"
        className="rounded-sm font-pixel text-2xl transition hover:text-glass-teal"
      >
        pastelrain.com
      </a>
      <span className="text-sm text-glass-ink-muted">Built with TanStack Start</span>
      <span className="text-sm text-glass-ink-muted">
        Data provided by{' '}
        <a
          href="https://github.com/rezaa-cmV6YWE/performai-api"
          data-umami-event="footer-link"
          data-umami-event-label="performai-api"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 transition hover:text-glass-teal"
        >
          performai-api
        </a>
      </span>
      {avatarCredit && (
        <span className="text-sm text-glass-ink-muted">
          Profile picture by{' '}
          <a
            href="https://www.pixiv.net/en/artworks/138023835"
            data-umami-event="footer-link"
            data-umami-event-label="avatar-credit"
            lang="ja"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 transition hover:text-glass-coral"
          >
            えってる
          </a>
        </span>
      )}
    </footer>
  )
}
