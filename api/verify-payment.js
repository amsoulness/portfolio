import { createHmac, timingSafeEqual } from 'node:crypto'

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

  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keySecret) return sendJson(res, 503, { error: 'Payment verification is not configured yet.' })

  const body = requestBody(req)
  const paymentId = body?.razorpay_payment_id
  const orderId = body?.razorpay_order_id
  const signature = body?.razorpay_signature
  if (typeof paymentId !== 'string' || typeof orderId !== 'string' || typeof signature !== 'string' ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId) || !/^order_[A-Za-z0-9]+$/.test(orderId) || !/^[a-f0-9]{64}$/i.test(signature)) {
    return sendJson(res, 400, { error: 'Payment verification details are missing or invalid.' })
  }

  const expected = createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`, 'utf8').digest()
  const received = Buffer.from(signature, 'hex')
  if (received.length !== expected.length || !timingSafeEqual(expected, received)) {
    return sendJson(res, 400, { error: 'Payment signature did not match.' })
  }

  return sendJson(res, 200, { verified: true, payment_id: paymentId, order_id: orderId })
}
