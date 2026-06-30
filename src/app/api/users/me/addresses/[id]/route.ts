import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { CITY_TO_PROVINCE } from '@/constants'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const address = await db.address.findUnique({ where: { id: params.id } })
    if (!address || address.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Address not found' }, { status: 404 })
    }

    const body = await request.json()
    const updateData: Record<string, unknown> = {}

    if (body.firstName !== undefined) updateData.firstName = body.firstName
    if (body.lastName !== undefined) updateData.lastName = body.lastName
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.line1 !== undefined) updateData.line1 = body.line1
    if (body.line2 !== undefined) updateData.line2 = body.line2
    if (body.city !== undefined) {
      updateData.city = body.city
      updateData.province = body.province || CITY_TO_PROVINCE[body.city] || ''
    }
    if (body.province !== undefined && body.city === undefined) {
      updateData.province = body.province
    }
    if (body.isDefault !== undefined) {
      if (body.isDefault) {
        await db.address.updateMany({
          where: { userId: session.user.id, isDefault: true },
          data: { isDefault: false },
        })
      }
      updateData.isDefault = body.isDefault
    }

    const updated = await db.address.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Address PATCH error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update address' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const address = await db.address.findUnique({ where: { id: params.id } })
    if (!address || address.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Address not found' }, { status: 404 })
    }

    const count = await db.address.count({ where: { userId: session.user.id } })
    if (count <= 1) {
      return NextResponse.json({ success: false, error: 'Cannot delete your only address' }, { status: 400 })
    }

    await db.address.delete({ where: { id: params.id } })

    if (address.isDefault) {
      const nextAddress = await db.address.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
      })
      if (nextAddress) {
        await db.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        })
      }
    }

    return NextResponse.json({ success: true, data: { message: 'Address deleted' } })
  } catch (error) {
    console.error('Address DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Failed to delete address' }, { status: 500 })
  }
}
