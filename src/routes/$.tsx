import { createFileRoute, Navigate } from '@tanstack/react-router'

export const Route = createFileRoute('/$')({
  // unknown paths redirect home on the client; keep them out of the index
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
  component: NotFound,
})

function NotFound() {
  return <Navigate to="/" replace />
}
