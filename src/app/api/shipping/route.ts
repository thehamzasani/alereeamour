import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zone = searchParams.get('zone')

    if (!zone) {
      const rates = await db.shippingRate.findMany({ orderBy: { zone: 'asc' } })
      return NextResponse.json({ success: true, data: rates })
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rate = await db.shippingRate.findUnique({ where: { zone: zone as any } })

    return NextResponse.json({ success: true, data: rate ?? null })
  } catch (error) {
    console.error('Shipping GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch shipping rates' }, { status: 500 })
  }
}
