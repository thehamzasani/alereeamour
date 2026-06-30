'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex items-center gap-2">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z"
              fill="url(#rose-gradient)"
            />
            <path
              d="M16 10c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C11.16 18.6 10 20.18 10 22h2c0-1.66 1.34-3 3-3s3 1.34 3 3h2c0-1.82-1.16-3.4-2.78-3.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
              fill="white"
            />
            <defs>
              <linearGradient id="rose-gradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#C2185B" />
                <stop offset="1" stopColor="#880E4F" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-xl font-bold text-foreground">
            Alaree Amour
          </span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Something went wrong
        </h1>
        {process.env.NODE_ENV === 'development' && (
          <pre className="max-w-lg overflow-x-auto rounded-lg bg-muted p-4 text-left text-sm text-muted-foreground">
            {error.message}
          </pre>
        )}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={reset}
            className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border border-brand px-6 text-sm font-medium text-brand transition-colors hover:bg-brand-light"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}
