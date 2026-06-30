import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export function getSignedUploadParams(
  folder: 'products' | 'reviews' | 'avatars'
): { signature: string; timestamp: number; apiKey: string; cloudName: string; folder: string } {
  const timestamp = Math.round(Date.now() / 1000)
  const uploadFolder = `alareeamour/${folder}`

  const paramsToSign = { timestamp, folder: uploadFolder }
  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET!
  )

  return {
    signature,
    timestamp,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    folder: uploadFolder,
  }
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId)
}

export function getProductImageUploadPreset() {
  return {
    folder: 'alareeamour/products',
    allowedFormats: ['jpg', 'jpeg', 'png', 'webp'] as const,
    maxFileSize: 5_000_000,
  }
}

export function getReviewImageUploadPreset() {
  return {
    folder: 'alareeamour/reviews',
    maxFileSize: 3_000_000,
  }
}

export { cloudinary }
