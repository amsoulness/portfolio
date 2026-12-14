import { Readable } from 'node:stream'
import { get } from '@vercel/blob'
import { hasPrivateSession } from './_private-session.js'

const PAGE_PATH = 'our-space/private-page.html'
const MAX_PAGE_BYTES = 5 * 1024 * 1024

async function readPage(stream) {
  const chunks = []
  let size = 0
  for await (const chunk of Readable.fromWeb(stream)) {
    size += chunk.length
    if (size > MAX_PAGE_BYTES) throw new Error('Private page exceeded the response size limit')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

function unavailable(res, statusCode) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.status(statusCode).end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Our Space · AMSOULNESS</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#11130f;color:#f5f0e6;font:16px/1.6 system-ui,sans-serif"><main style="max-width:32rem;padding:2rem"><p>Our Space is unavailable right now.</p><a href="/our-space" style="color:#ead7ab">Return to the lock screen</a></main></body></html>`)
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end()
  }

  const sessionSecret = process.env.PRIVATE_PAGE_SESSION_SECRET
  if (!sessionSecret || !hasPrivateSession(req, sessionSecret)) {
    res.status(303).setHeader('Location', '/our-space')
    return res.end()
  }

  try {
    // The private page can be replaced independently of the app deployment.
    // Bypass Blob's cache so authenticated visitors receive the latest HTML.
    const result = await get(PAGE_PATH, { access: 'private', useCache: false })
    if (!result || result.statusCode !== 200 || !result.stream) return unavailable(res, 404)
    let html = await readPage(result.stream)
    html = html
      .replace('saved permanently in this browser.', 'saved securely in our private space and shared across devices.')
      .replace('SAVED IN BROWSER', 'SYNCING SHARED KEEPSAKE…')
      .replace('if (Array.isArray(parsedKeepsakes) && parsedKeepsakes.length > 0)', 'if (Array.isArray(parsedKeepsakes))')

    if (!html.includes('/our-space-keepsakes.js')) {
      const clientScript = '<script src="/our-space-keepsakes.js" defer></script>'
      html = /<\/body\s*>/i.test(html)
        ? html.replace(/<\/body\s*>/i, `${clientScript}</body>`)
        : `${html}${clientScript}`
    }

    const responseBody = Buffer.from(html)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Content-Length', String(responseBody.byteLength))
    res.status(200)
    res.end(responseBody)
    return
  } catch {
    if (res.headersSent) {
      res.destroy()
      return
    }
    return unavailable(res, 503)
  }
}
