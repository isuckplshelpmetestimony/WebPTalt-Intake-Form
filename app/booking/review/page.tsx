'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'

export default function ReviewPage() {
  const router = useRouter()
  const [bookingData, setBookingData] = useState<any>(null)
  const [hasTriggers, setHasTriggers] = useState(false)
  const [consents, setConsents] = useState({
    hipaaAccepted: false,
    recordingConsent: false,
    additionalPaperwork: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [completedSections, setCompletedSections] = useState<string[]>([])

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

    // Check which sections are completed
    const sections = []
    const bookingData = sessionStorage.getItem('bookingData')
    if (bookingData) {
      const data = JSON.parse(bookingData)
      if (data.firstName) sections.push('Contact Information')
      if (data.insuranceCompany) sections.push('Insurance Information')
      if (data.symptoms) sections.push('About Your Symptoms')
    }
    if (sessionStorage.getItem('bookingHealthBackground')) sections.push('Your Health Background')
    if (sessionStorage.getItem('bookingSafetyCheck')) sections.push('Safety Check')
    if (sessionStorage.getItem('bookingGoals')) sections.push('Your Goals')
    if (sessionStorage.getItem('bookingSpecializedCare')) sections.push('Specialized Care')
    setCompletedSections(sections)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate HIPAA consent
    const newErrors: Record<string, string> = {}
    if (!consents.hipaaAccepted) {
      newErrors.hipaaAccepted = 'Please accept HIPAA policy'
    }
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    // Save consents
    sessionStorage.setItem('bookingReview', JSON.stringify(consents))

    // Navigate to confirmation
    router.push('/booking/confirmation')
  }

  const isSubmitDisabled = !consents.hipaaAccepted

  // Calculate total steps: Contact (1), Insurance (2), Symptoms (3), Health Background (4), Medical History (5), Safety Check (6), Goals (7), Depression Screening (8), Other Screenings (9), Occupation & Treatments (10), Specialized Care (11 if triggers), Consent (11/12), Review (12/13), Confirmation (13/14)
  const totalSteps = hasTriggers ? 14 : 13
  const currentStep = hasTriggers ? 13 : 12

  if (!bookingData) return null

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card-white max-w-[700px] w-full">
        <ProgressIndicator current={currentStep} total={totalSteps} />
        
        <div className="text-center mb-6 mt-6">
          <div className="text-6xl mb-4 text-cairos-success">✓</div>
          <h1 className="text-4xl font-bold mb-2">Great work! Your information is complete.</h1>
        </div>

        {/* Progress Summary */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-4">Completed Sections:</h3>
          <ul className="space-y-2">
            {completedSections.map((section, idx) => (
              <li key={idx} className="flex items-center gap-2 text-base">
                <span className="text-cairos-success">✓</span>
                <span>{section}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">📦 What to bring to your appointment:</h3>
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
              <span>Doctor's prescription/referral (if applicable)</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>List of medications (or bring bottles)</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Comfortable, loose-fitting clothing</span>
            </li>
            <li className="flex items-start gap-2">
              <span>☐</span>
              <span>Shorts (for knee/hip/foot treatment)</span>
            </li>
          </ul>
          <p className="mt-4 text-cairos-primary font-medium">🕐 Arrive 10 minutes early</p>
        </div>

        <div className="border-t border-cairos-border pt-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">Required Consents:</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* HIPAA Consent */}
              <div className={`p-4 rounded-cairos border-2 ${errors.hipaaAccepted ? 'border-cairos-alert bg-red-50' : 'border-cairos-border bg-white'}`}>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consents.hipaaAccepted}
                    onChange={(e) => setConsents(prev => ({ ...prev, hipaaAccepted: e.target.checked }))}
                    className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                  />
                  <div className="flex-1">
                    <span className="text-base font-medium">
                      I have read and agree to the HIPAA Privacy Policy
                    </span>
                    {' '}
                    <a href="#" className="text-cairos-primary underline" onClick={(e) => {
                      e.preventDefault()
                      // TODO: Open HIPAA policy modal or link
                      alert('HIPAA Policy would open here')
                    }}>
                      [View Policy]
                    </a>
                    {errors.hipaaAccepted && (
                      <p className="text-sm text-cairos-alert mt-1 flex items-center gap-1">
                        <span>⚠️</span>
                        {errors.hipaaAccepted}
                      </p>
                    )}
                  </div>
                </label>
              </div>

              {/* Optional Consents */}
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer p-4 rounded-cairos border-2 border-cairos-border bg-white">
                  <input
                    type="checkbox"
                    checked={consents.recordingConsent}
                    onChange={(e) => setConsents(prev => ({ ...prev, recordingConsent: e.target.checked }))}
                    className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                  />
                  <span className="text-base">
                    I consent to session recording (audio/video) to improve documentation accuracy. Recordings are confidential and deleted after documentation.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer p-4 rounded-cairos border-2 border-cairos-border bg-white">
                  <input
                    type="checkbox"
                    checked={consents.additionalPaperwork}
                    onChange={(e) => setConsents(prev => ({ ...prev, additionalPaperwork: e.target.checked }))}
                    className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                  />
                  <span className="text-base">
                    I understand I may complete additional paperwork at my appointment
                  </span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/consent')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Continue to Confirmation
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

