'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HealthHistoryPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }, [router])

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4">
      <div className="card-white max-w-2xl w-full text-center">
        <p className="text-lg">Redirecting to booking flow...</p>
      </div>
    </div>
  )
}
