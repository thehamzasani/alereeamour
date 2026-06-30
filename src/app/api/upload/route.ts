import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getSignedUploadParams } from '@/lib/cloudinary'
import type { ApiResponse } from '@/types'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    )
  }

  const body = await request.json()
  const { folder } = body as { folder: 'products' | 'reviews' | 'avatars' }

  if (!['products', 'reviews', 'avatars'].includes(folder)) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Invalid folder' },
      { status: 400 }
    )
  }

  if (folder === 'products' && !session.user.adminRole) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Forbidden' },
      { status: 403 }
    )
  }

  const params = getSignedUploadParams(folder)

  return NextResponse.json({
    success: true,
    data: params,
  })
}
