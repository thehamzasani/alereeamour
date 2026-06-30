import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const settings = await db.storeSettings.findFirst()
    if (!settings) {
      return NextResponse.json({ success: false, error: 'Settings not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: settings })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 })
  }
}
