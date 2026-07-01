import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  const uptime = process.uptime()

  try {
    await db.$queryRaw`SELECT 1`
    return NextResponse.json(
      { status: 'ok', db: 'connected', uptime },
      { status: 200 }
    )
  } catch {
    return NextResponse.json(
      { status: 'degraded', db: 'error', uptime },
      { status: 503 }
    )
  }
}
