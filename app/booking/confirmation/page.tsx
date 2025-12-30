'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'

export default function ConfirmationPage() {
  const router = useRouter()
  const [bookingData, setBookingData] = useState<any>(null)
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    // Detect page refresh and clear sessionStorage
    if (typeof window !== 'undefined' && performance.getEntriesByType) {
      try {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
        if (navigation && navigation.type === 'reload') {
          sessionStorage.clear()
          window.location.href = '/'
          return
        }
      } catch (e) {
        // Continue normally
      }
    }

    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }
    setBookingData(JSON.parse(saved))

    // Check for triggers to determine total steps
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  if (!bookingData) return null

  // Calculate total steps: Contact (1), Insurance (2), Symptoms (3), Health Background (4), Medical History (5), Safety Check (6), Goals (7), Depression Screening (8), Other Screenings (9), Occupation & Treatments (10), Specialized Care (11 if triggers), Consent (11/12), Review (12/13), Confirmation (13/14)
  const totalSteps = hasTriggers ? 14 : 13
  const currentStep = totalSteps

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card-white max-w-[700px] w-full text-center">
        <ProgressIndicator current={currentStep} total={totalSteps} />
        <div className="mb-6">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-4xl font-bold mb-2">You're Scheduled!</h1>
          <p className="text-lg text-gray-600">We're looking forward to seeing you</p>
        </div>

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

        <div className="text-sm text-gray-600 mb-6 space-y-1">
          <p>📧 Confirmation email sent to: {bookingData.email}</p>
          <p>📱 SMS reminder sent to: {bookingData.phone}</p>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <h3 className="text-xl font-semibold mb-2">All Set!</h3>
          <p className="text-base text-gray-700">
            Your appointment is confirmed and we have all the information we need. We're looking forward to seeing you!
          </p>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6 text-left">
          <h3 className="text-xl font-semibold mb-4">📦 Please Bring to Your Appointment:</h3>
          <ul className="space-y-2 text-base">
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Photo ID</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Insurance card</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Doctor's prescription/referral (if you have one)</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>List of current medications (or bring bottles)</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Comfortable, loose-fitting clothing</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Shorts or loose pants (for knee/hip/foot treatment)</span>
            </li>
          </ul>
          <p className="mt-4 text-cairos-primary font-medium">🕐 Please arrive 10 minutes early</p>
        </div>

        <div className="flex gap-4 mt-8">
          <button className="btn-secondary flex-1">Add to Calendar</button>
          <button className="btn-secondary flex-1">Print Confirmation</button>
        </div>
      </div>
    </div>
  )
}

