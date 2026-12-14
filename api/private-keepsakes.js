import { get, put } from '@vercel/blob'
import { hasPrivateSession } from './_private-session.js'

const KEEPSAKES_PATH = 'our-space/keepsakes.json'
const DEFAULT_KEEPSAKES = [
  {
    id: 'k-01',
    date: '13 September 2026',
    heading: 'Where Our Little Space Began',
    description: 'A quiet promise to keep our favorite moments, letters, and gentle days safe together.',
  },
  {
    id: 'k-02',
    date: 'Late Evening Note',
    heading: 'The Comfort of Your Voice',
    description: 'Even after the longest day, hearing from you makes everything feel calm and possible.',
  },
]

function respond(res, status, payload) {
  return res.status(status).json(payload)
}

function validateItems(value) {
  if (!Array.isArray(value) || value.length > 100) return null
  const ids = new Set()
  const items = []
  for (const item of value) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null
    const { id, date, heading, description } = item
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || ids.has(id)) return null
    if (typeof date !== 'string' || date.length > 80) return null
    if (typeof heading !== 'string' || heading.length > 160) return null
    if (typeof description !== 'string' || description.length > 2400) return null
    ids.add(id)
    items.push({ id, date, heading, description })
  }
  return items
}

async function readKeepsakes() {
  const blob = await get(KEEPSAKES_PATH, { access: 'private', useCache: false })
  if (!blob || blob.statusCode !== 200 || !blob.stream) return null
  const raw = await new Response(blob.stream).text()
  const record = JSON.parse(raw)
  const items = validateItems(record?.items)
  if (!items) throw new Error('Stored keepsake data is invalid')
  return { items, revision: blob.blob.etag }
}

function hasSameOrigin(req) {
  const origin = req.headers.origin
  const host = req.headers['x-forwarded-host'] || req.headers.host
  if (typeof origin !== 'string' || typeof host !== 'string') return false
  try {
    return new URL(origin).host.toLowerCase() === host.split(',')[0].trim().toLowerCase()
  } catch {
    return false
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Vary', 'Cookie, Origin')

  if (req.method !== 'GET' && req.method !== 'PUT') {
    res.setHeader('Allow', 'GET, PUT')
    return respond(res, 405, { error: 'Method not allowed.' })
  }

  const sessionSecret = process.env.PRIVATE_PAGE_SESSION_SECRET
  if (!sessionSecret || !hasPrivateSession(req, sessionSecret)) {
    return respond(res, 401, { error: 'Unlock Our Space again to sync this keepsake.' })
  }

  if (req.method === 'GET') {
    try {
      const saved = await readKeepsakes()
      return respond(res, 200, saved || { items: null, revision: null, defaults: DEFAULT_KEEPSAKES })
    } catch {
      return respond(res, 503, { error: 'Could not load the shared keepsake right now.' })
    }
  }

  if (!hasSameOrigin(req)) return respond(res, 403, { error: 'This save request was not from Our Space.' })
  const body = req.body && typeof req.body === 'object' ? req.body : null
  const items = validateItems(body?.items)
  const revision = typeof body?.revision === 'string' ? body.revision : null
  if (!items || JSON.stringify(items).length > 180_000) {
    return respond(res, 400, { error: 'Keepsake entries are invalid or too large.' })
  }

  try {
    const current = await readKeepsakes()
    if (revision) {
      if (!current || current.revision !== revision) {
        return respond(res, 409, { error: 'The keepsake changed in another session. Reload to get the latest version.' })
      }
    } else if (current) {
      return respond(res, 409, { error: 'A shared keepsake already exists. Reload to get the latest version.' })
    }

    const saved = await put(KEEPSAKES_PATH, JSON.stringify({ version: 1, items }), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: Boolean(current),
      contentType: 'application/json; charset=utf-8',
      ...(current ? { ifMatch: current.revision } : {}),
    })
    return respond(res, 200, { items, revision: saved.etag })
  } catch (error) {
    if (error?.name === 'BlobPreconditionFailedError') {
      return respond(res, 409, { error: 'The keepsake changed in another session. Reload to get the latest version.' })
    }
    return respond(res, 503, { error: 'Could not save the shared keepsake right now.' })
  }
}
