/*
 * Umami, self-hosted at umami.pastelrain.com (cookieless, no consent banner).
 * The tracker and the recorder (session replays and heatmaps) are loaded in
 * production only (`__root.tsx`). The tracker only counts on `domains`, so
 * `pnpm preview` on localhost records nothing; the recorder waits for the
 * tracker's session, so it records nothing there either. Outbound clicks are
 * tracked with `data-umami-event` attributes on the links.
 */
export const umami = {
  src: 'https://umami.pastelrain.com/script.js',
  recorder: 'https://umami.pastelrain.com/recorder.js',
  websiteId: '762690e7-b969-4e85-a51a-57307d9855b8',
  domains: 're.pastelrain.com',
}
