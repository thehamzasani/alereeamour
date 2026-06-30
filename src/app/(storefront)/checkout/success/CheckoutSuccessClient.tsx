'use client'

import { useEffect } from 'react'

export default function CheckoutSuccessClient() {
  useEffect(() => {
    const cleared = sessionStorage.getItem('cartCleared')
    if (!cleared) {
      fetch('/api/cart', { method: 'DELETE' }).catch(() => {})
      sessionStorage.setItem('cartCleared', 'true')
    }
  }, [])

  return (
    <style jsx>{`
      @keyframes checkmarkPop {
        0% { transform: scale(0); opacity: 0; }
        50% { transform: scale(1.2); }
        100% { transform: scale(1); opacity: 1; }
      }
    `}</style>
  )
}
