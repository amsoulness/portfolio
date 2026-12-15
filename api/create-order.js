import { randomUUID } from 'node:crypto'

const MAX_AMOUNT_PAISE = 10_000_000

function sendJson(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  return res.status(status).json(payload)
}

function requestBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > 10_000) return null
    try { return JSON.parse(req.body) } catch { return null }
  }
  return null
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  const contentLength = Number(req.headers?.['content-length'] ?? 0)
  if (contentLength > 10_000) return sendJson(res, 413, { error: 'Request is too large.' })

  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return sendJson(res, 503, { error: 'Razorpay checkout is not configured yet.' })

  const body = requestBody(req)
  if (!body || !Number.isSafeInteger(body.amount) || body.amount < 100 || body.amount > MAX_AMOUNT_PAISE) {
    return sendJson(res, 400, { error: 'Amount must be between ₹1 and ₹100,000.' })
  }
  if (body.currency !== undefined && body.currency !== 'INR') {
    return sendJson(res, 400, { error: 'Only INR payments are supported.' })
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : ''
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 140) : ''
  const orderPayload = {
    amount: body.amount,
    currency: 'INR',
    receipt: `shake_${randomUUID().replaceAll('-', '')}`,
    notes: {
      ...(name ? { supporter_name: name } : {}),
      ...(note ? { supporter_note: note } : {}),
    },
  }

  try {
    const authorization = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authorization}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(orderPayload),
      signal: AbortSignal.timeout(15_000),
    })

    if (response.status === 401) return sendJson(res, 401, { error: 'Razorpay rejected the server credentials. Check the configured API keys.' })
    if (!response.ok) return sendJson(res, 500, { error: 'Razorpay could not create an order. Please try again later.' })

    const order = await response.json()
    if (typeof order.id !== 'string' || order.amount !== body.amount || order.currency !== 'INR') {
      return sendJson(res, 500, { error: 'Razorpay returned an invalid order response.' })
    }

    return sendJson(res, 200, {
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    })
  } catch {
    return sendJson(res, 500, { error: 'Razorpay is temporarily unavailable. Please try again.' })
  }
}
