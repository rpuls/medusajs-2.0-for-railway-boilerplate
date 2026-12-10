// Runs after `await-backend`, before `next build`. On a fresh Railway deploy the
// backend's public domain keeps answering some requests with Railway's own 404
// "Application not found" for a while after its first healthy response.
// `await-backend` returns on that first response, and Next 16 (Turbopack)
// compiles in seconds, so the product pages were prerendered inside that window
// and the first storefront build of every new deploy failed (December 2026,
// Medusa 2.23 and Next 16.5). This waits until the backend has answered every
// check for a whole window. Local backends do not flap, so they are skipped.

const backendUrl = (process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "").replace(/\/$/, "")
const WINDOW_MS = 45_000
const INTERVAL_MS = 1_500
const GIVE_UP_MS = 10 * 60_000

async function main() {
  if (!backendUrl || /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(backendUrl)) {
    return
  }

  const started = Date.now()
  let stableSince = Date.now()
  let failures = 0

  while (Date.now() - stableSince < WINDOW_MS) {
    if (Date.now() - started > GIVE_UP_MS) {
      console.warn(
        `Backend at ${backendUrl} did not answer steadily within ${GIVE_UP_MS / 60_000} minutes; building anyway.`
      )
      return
    }

    let ok = false
    try {
      const res = await fetch(`${backendUrl}/health`, { cache: "no-store" })
      ok = res.status === 200
    } catch {
      ok = false
    }

    if (!ok) {
      failures++
      stableSince = Date.now()
    }

    await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS))
  }

  console.log(
    `Backend at ${backendUrl} answered steadily for ${WINDOW_MS / 1000}s` +
      (failures ? ` (after ${failures} failed checks).` : ".")
  )
}

main()
