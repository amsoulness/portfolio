type RazorpayResult = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

type RazorpayInstance = {
  open: () => void
  on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void
}

type RazorpayOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill: { name?: string }
  theme: { color: string }
  modal: { ondismiss: () => void }
  handler: (response: RazorpayResult) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
  }
}

const CONFIG = {
  payeeName: 'Amsoulness',
  currency: 'INR',
  createOrderEndpoint: '/api/create-order',
  verifyPaymentEndpoint: '/api/verify-payment',
  thankYouMedia: {
    type: '' as '' | 'image' | 'audio' | 'video',
    url: '',
  },
}

const amountInput = document.querySelector<HTMLInputElement>('#amountInput')!
const supporterName = document.querySelector<HTMLInputElement>('#supporterName')!
const supporterNote = document.querySelector<HTMLTextAreaElement>('#supporterNote')!
const payButton = document.querySelector<HTMLButtonElement>('#payRazorpayBtn')!
const statusFeedback = document.querySelector<HTMLParagraphElement>('#statusFeedback')!
const statusPanel = document.querySelector<HTMLElement>('#statusPanel')!
const presetButtons = [...document.querySelectorAll<HTMLButtonElement>('.preset-btn')]

function currentAmount(): number | null {
  const value = Number(amountInput.value)
  if (!Number.isSafeInteger(value) || value < 1 || value > 100_000) return null
  return value
}

function renderThankYouMedia(): void {
  const box = document.querySelector<HTMLElement>('#thankYouMedia')!
  box.replaceChildren()
  const { type, url } = CONFIG.thankYouMedia
  if (!type || !url) return

  let media: HTMLImageElement | HTMLAudioElement | HTMLVideoElement
  if (type === 'image') {
    media = document.createElement('img')
    media.alt = 'Thank you'
  } else if (type === 'audio') {
    media = document.createElement('audio')
    media.controls = true
  } else {
    const video = document.createElement('video')
    video.controls = true
    video.playsInline = true
    media = video
  }
  media.src = url
  box.append(media)
}

function showNotice(kind: 'verified' | 'cancelled', title: string, description: string, paymentId = ''): void {
  const badge = document.querySelector<HTMLElement>('#stateBadge')!
  const titleNode = document.querySelector<HTMLElement>('#stateTitle')!
  const descriptionNode = document.querySelector<HTMLElement>('#stateDesc')!
  const paymentRow = document.querySelector<HTMLElement>('#paymentIdRow')!
  const paymentNode = document.querySelector<HTMLElement>('#verifiedPaymentId')!
  statusPanel.className = `state-box ${kind === 'cancelled' ? 'cancelled' : 'verified'}`
  badge.textContent = kind === 'verified' ? 'Verified by Razorpay' : 'Not completed'
  titleNode.textContent = title
  descriptionNode.textContent = description
  paymentRow.hidden = !paymentId
  paymentNode.textContent = paymentId
  statusPanel.hidden = false
  if (kind === 'verified') renderThankYouMedia()
  else document.querySelector<HTMLElement>('#thankYouMedia')!.replaceChildren()
}

function syncAmountUi(): void {
  const amount = currentAmount()
  const amountBadge = document.querySelector<HTMLElement>('#summaryBadge')!
  const sidebarTotal = document.querySelector<HTMLElement>('#sidebarTotal')!
  const valid = amount !== null
  amountInput.setAttribute('aria-invalid', String(!valid))
  amountInput.setCustomValidity(valid ? '' : 'Enter an amount from ₹1 to ₹100,000.')
  amountBadge.textContent = valid ? `₹${amount}` : 'Check amount'
  sidebarTotal.textContent = valid ? `₹${amount}` : '—'
  payButton.textContent = valid ? `Pay ₹${amount} with Razorpay` : 'Enter a valid amount'
  payButton.disabled = !valid

  const presetMatch = presetButtons.find((button) => button.dataset.amount === String(amount))
  presetButtons.forEach((button) => {
    const active = button === presetMatch
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  })

}

function setFeedback(message: string, isError = false): void {
  statusFeedback.textContent = message
  statusFeedback.classList.toggle('error', isError)
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return await response.json() as Record<string, unknown>
  } catch {
    return {}
  }
}

async function verifyPayment(result: RazorpayResult, amount: number, name: string): Promise<void> {
  setFeedback('Verifying payment…')
  try {
    const response = await fetch(CONFIG.verifyPaymentEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(result),
    })
    const data = await readJson(response)
    if (!response.ok || data.verified !== true) {
      setFeedback(typeof data.error === 'string' ? data.error : 'Payment could not be verified. Please contact support before paying again.', true)
      showNotice('cancelled', 'Payment verification pending', 'We could not verify this payment yet. Please do not pay again until you have checked your Razorpay account or contacted support.')
      return
    }
    setFeedback('')
    showNotice('verified', 'Payment Successful — Thank You!', name ? `Thank you, ${name}. Your ₹${amount} support payment was verified.` : `Your ₹${amount} support payment was verified.`, result.razorpay_payment_id)
  } catch {
    setFeedback('Network error while verifying payment. Please contact support before trying again.', true)
    showNotice('cancelled', 'Payment verification pending', 'The payment response could not be checked. Please contact support and include your Razorpay payment ID before trying again.')
  } finally {
    payButton.disabled = false
  }
}

async function startRazorpay(): Promise<void> {
  const amount = currentAmount()
  if (!amount) {
    amountInput.reportValidity()
    return
  }
  const name = supporterName.value.trim().slice(0, 40)
  const note = supporterNote.value.trim().slice(0, 140)
  if (typeof window.Razorpay !== 'function') {
    setFeedback('Razorpay Checkout could not load. Check your connection and try again.', true)
    return
  }

  payButton.disabled = true
  setFeedback('Preparing secure checkout…')
  try {
    const response = await fetch(CONFIG.createOrderEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ amount: amount * 100, currency: CONFIG.currency, name, note }),
    })
    const order = await readJson(response)
    if (!response.ok || typeof order.order_id !== 'string' || typeof order.key_id !== 'string' || order.amount !== amount * 100 || order.currency !== CONFIG.currency) {
      const message = typeof order.error === 'string' ? order.error : 'Could not create a Razorpay order.'
      throw new Error(message)
    }

    const checkout = new window.Razorpay({
      key: order.key_id,
      amount: order.amount as number,
      currency: CONFIG.currency,
      name: CONFIG.payeeName,
      description: 'Buy Me a Shake — ASLNS',
      order_id: order.order_id,
      prefill: name ? { name } : {},
      theme: { color: '#8faf98' },
      modal: {
        ondismiss: () => {
          payButton.disabled = false
          setFeedback('Checkout closed before payment completed.')
          showNotice('cancelled', 'Payment not completed', 'Checkout was closed before payment completed. You can try again when ready.')
        },
      },
      handler: (result) => { void verifyPayment(result, amount, name) },
    })
    checkout.on('payment.failed', (failure) => {
      payButton.disabled = false
      setFeedback(failure.error?.description || 'Payment failed or was cancelled.', true)
      showNotice('cancelled', 'Payment not completed', 'Razorpay reported that this payment did not complete. You can try again.')
    })
    setFeedback('')
    checkout.open()
  } catch (error) {
    payButton.disabled = false
    setFeedback(error instanceof Error ? error.message : 'Unable to start checkout. Please try again.', true)
  }
}

presetButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.amount !== 'custom') amountInput.value = button.dataset.amount ?? '99'
    syncAmountUi()
    if (button.dataset.amount === 'custom') amountInput.focus()
  })
})

for (const input of [amountInput, supporterName, supporterNote]) input.addEventListener('input', syncAmountUi)
payButton.addEventListener('click', () => { void startRazorpay() })
syncAmountUi()
