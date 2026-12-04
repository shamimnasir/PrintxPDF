/**
 * One-off donations through Stripe Checkout. There is no plan, no entitlement and no customer
 * record: a donation buys nothing, so nothing on the site ever checks whether someone gave.
 */
import { ApiError, clientIp, enforceRateLimit, json, readJsonBody } from './http'
import { stripe, type Param, type StripeCheckoutSession } from './stripe'

/** Whole US dollars. The floor keeps card fees from eating the gift; the ceiling stops typos. */
export const DONATION_MIN = 1
export const DONATION_MAX = 500

/** Accepts a number or numeric string of whole dollars; anything else is a 400, never a guess. */
export function parseAmount(v: unknown): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v
  if (typeof n !== 'number' || !Number.isInteger(n) || n < DONATION_MIN || n > DONATION_MAX) {
    throw new ApiError(400, 'bad_amount', `Choose a whole amount from $${DONATION_MIN} to $${DONATION_MAX}`)
  }
  return n
}

/** The tool slug only labels the gift in the Stripe dashboard; it is never trusted for anything. */
const SLUG = /^[a-z0-9-]{1,48}$/

export function donationParams(site: string, dollars: number, tool?: string): Record<string, Param> {
  const from = typeof tool === 'string' && SLUG.test(tool) ? tool : undefined
  return {
    mode: 'payment',
    submit_type: 'donate',
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: dollars * 100,
          product_data: { name: 'Support PrintxPDF', description: 'A one-off gift that keeps every tool free for everyone.' },
        },
      },
    ],
    success_url: `${site}/donate?thanks=1`,
    cancel_url: from ? `${site}/tools/${from}` : `${site}/donate`,
    billing_address_collection: 'auto',
    metadata: { kind: 'donation', ...(from ? { tool: from } : {}) },
    payment_intent_data: { metadata: { kind: 'donation', ...(from ? { tool: from } : {}) } },
  }
}

export async function donate(req: Request, env: Env, origin: string | null): Promise<Response> {
  await enforceRateLimit(env.RL_BILLING, clientIp(req))
  const body = await readJsonBody<{ amount: number | string; tool: string }>(req)
  const dollars = parseAmount(body.amount)
  const site = origin ?? env.SITE_URL
  const session = await stripe<StripeCheckoutSession>(env, 'POST', '/v1/checkout/sessions', donationParams(site, dollars, body.tool))
  if (!session.url) throw new ApiError(502, 'stripe_error', 'Checkout session has no URL')
  return json({ url: session.url, id: session.id })
}
