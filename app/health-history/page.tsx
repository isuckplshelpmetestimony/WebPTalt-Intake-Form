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

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card-white max-w-[700px] w-full">
        <h1 className="text-4xl font-bold mb-2">Welcome back, {bookingData.firstName}!</h1>
        <p className="text-lg text-gray-600 mb-6">
          Complete your health history before your appointment:
        </p>
        
        <div className="card mb-8">
          <p className="font-semibold mb-2">Monday, January 6, 2025 at 2:00 PM</p>
          <p className="text-gray-600">with Dr. Sarah Chen, PT, DPT</p>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">We already know:</h3>
          <div className="card space-y-2">
            <p className="flex items-center gap-2">
              <span className="text-cairos-success">✓</span>
              You have {bookingData.symptoms?.painLocations?.[0] || 'symptoms'} ({bookingData.symptoms?.painIntensity || 0}/10)
            </p>
            <p className="flex items-center gap-2">
              <span className="text-cairos-success">✓</span>
              Started {bookingData.symptoms?.onsetDate || 'recently'}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Please complete 4 quick sections:</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-lg">
              <span className="text-2xl">1️⃣</span>
              <span>About Your Symptoms (~4 min)</span>
            </div>
            <div className="flex items-center gap-3 text-lg">
              <span className="text-2xl">2️⃣</span>
              <span>Your Health Background (~3 min)</span>
            </div>
            <div className="flex items-center gap-3 text-lg">
              <span className="text-2xl">3️⃣</span>
              <span>Safety Check (~2 min)</span>
            </div>
            <div className="flex items-center gap-3 text-lg">
              <span className="text-2xl">4️⃣</span>
              <span>Your Goals (~2 min)</span>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border border-blue-200 mb-8">
          <p className="text-sm flex items-start gap-2">
            <span>ℹ️</span>
            <span>Your progress saves automatically. You can exit and return anytime.</span>
          </p>
        </div>

        <button
          onClick={() => router.push('/health-history/tab1')}
          className="btn-primary"
        >
          Get Started
        </button>
      </div>
    </div>
  )
}

