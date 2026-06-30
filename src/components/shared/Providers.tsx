'use client'

import { useState, useEffect, useRef } from 'react'
import { SessionProvider, useSession } from 'next-auth/react'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'

function CartMergeHandler({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const prevStatus = useRef(status)

  useEffect(() => {
    if (prevStatus.current === 'unauthenticated' && status === 'authenticated' && session?.user?.id) {
      // Session just became authenticated — trigger guest cart merge
      fetch('/api/cart/merge', { method: 'POST' }).catch(() => {})
    }
    prevStatus.current = status
  }, [status, session])

  return <>{children}</>
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60000,
            retry: 1,
          },
        },
      })
  )

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <CartMergeHandler>{children}</CartMergeHandler>
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  )
}
