'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SuccessPage() {
  const router = useRouter()
  const [bookingData, setBookingData] = useState<any>(null)

  useEffect(() => {
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }, [router])

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4">
        <div className="card-white max-w-2xl w-full text-center">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card-white max-w-[700px] w-full">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4 text-cairos-success">✓</div>
          <h1 className="text-4xl font-bold mb-2">Thank You! Your Health History is Complete</h1>
        </div>

        {/* Appointment Details Card */}
        <div className="card-white mb-6 text-left">
          <h3 className="text-xl font-semibold mb-4">Appointment Details</h3>
          <div className="space-y-2 text-base">
            <p><span className="font-medium">Date:</span> Monday, January 6, 2025</p>
            <p><span className="font-medium">Time:</span> 2:00 PM - 3:00 PM</p>
            <p><span className="font-medium">Therapist:</span> Dr. Sarah Chen, PT, DPT</p>
            <p><span className="font-medium">Location:</span> ABC Physical Therapy</p>
            <p><span className="font-medium">Address:</span> 123 Main St, Suite 200, Raleigh, NC</p>
          </div>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <div className="text-sm text-gray-600 space-y-1">
            <p className="flex items-center gap-2">
              <span>📧</span>
              <span>Confirmation sent to: {bookingData.email}</span>
            </p>
          </div>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">What happens next:</h3>
          <ol className="list-decimal list-inside space-y-2 text-base text-gray-700">
            <li>Your therapist will review your information</li>
            <li>We'll send you a reminder 24 hours before</li>
            <li>Bring your ID, insurance card, and medications</li>
          </ol>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <p className="text-base text-gray-600">
            Need to Make Changes? Call us at (919) 555-1234 or reply to the confirmation email.
          </p>
        </div>

        <div className="flex gap-4 mt-8">
          <button className="btn-secondary flex-1">Add to Calendar</button>
          <button className="btn-secondary flex-1">Print Confirmation</button>
        </div>

        <div className="text-center mt-4">
          <button
            onClick={() => router.push('/')}
            className="text-cairos-primary hover:underline"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

