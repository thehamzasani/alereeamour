import { NextResponse } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

function createRedis() {
  if (!process.env.UPSTASH_REDIS_REST_URL) return null
  return Redis.fromEnv()
}

function createLimiter(window: number, max: number) {
  const redis = createRedis()
  if (!redis) return null
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, `${window} s`),
    analytics: true,
    prefix: 'alaree-amour',
  })
}

export const authLimiter = createLimiter(900, 5) ?? {
  limit: async () => ({ success: true, limit: 5, remaining: 5, reset: 0 }),
}

export const checkoutLimiter = createLimiter(3600, 3) ?? {
  limit: async () => ({ success: true, limit: 3, remaining: 3, reset: 0 }),
}

export const reviewLimiter = createLimiter(3600, 5) ?? {
  limit: async () => ({ success: true, limit: 5, remaining: 5, reset: 0 }),
}

export const broadcastLimiter = createLimiter(3600, 5) ?? {
  limit: async () => ({ success: true, limit: 5, remaining: 5, reset: 0 }),
}

export function getIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return '127.0.0.1'
}

export function rateLimitResponse(): NextResponse {
  return NextResponse.json(
    { success: false, error: 'Too many requests. Please try again later.' },
    { status: 429 }
  )
}
