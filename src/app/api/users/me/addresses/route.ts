import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { CITY_TO_PROVINCE } from '@/constants'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const addresses = await db.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json({ success: true, data: addresses })
  } catch (error) {
    console.error('Addresses GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch addresses' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { firstName, lastName, phone, line1, line2, city, province } = body

    if (!firstName || !lastName || !phone || !line1 || !city) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const resolvedProvince = province || CITY_TO_PROVINCE[city] || ''

    const existingCount = await db.address.count({ where: { userId: session.user.id } })
    const isDefault = existingCount === 0

    const address = await db.address.create({
      data: {
        userId: session.user.id,
        firstName,
        lastName,
        phone,
        line1,
        line2: line2 || null,
        city,
        province: resolvedProvince,
        isDefault,
      },
    })

    return NextResponse.json({ success: true, data: address }, { status: 201 })
  } catch (error) {
    console.error('Address POST error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create address' }, { status: 500 })
  }
}
