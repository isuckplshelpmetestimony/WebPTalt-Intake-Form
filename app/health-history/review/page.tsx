'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ReviewPage() {
  const router = useRouter()
  const [bookingData, setBookingData] = useState<any>(null)
  const [consents, setConsents] = useState({
    hipaaAccepted: false,
    recordingConsent: false,
    additionalPaperwork: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [completedTabs, setCompletedTabs] = useState<string[]>([])

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (saved) {
      setBookingData(JSON.parse(saved))
    }

    // Check which tabs are completed
    const tabs = []
    if (sessionStorage.getItem('tab1Complete')) tabs.push('About Your Symptoms')
    if (sessionStorage.getItem('tab2Complete')) tabs.push('Your Health Background')
    if (sessionStorage.getItem('tab3Complete')) tabs.push('Safety Check')
    if (sessionStorage.getItem('tab4Complete')) tabs.push('Your Goals')
    if (sessionStorage.getItem('tab5Complete')) tabs.push('Specialized Care')
    setCompletedTabs(tabs)
  }, [])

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
    sessionStorage.setItem('healthHistoryReview', JSON.stringify(consents))
    sessionStorage.setItem('healthHistoryComplete', 'true')

    // Redirect to unified booking flow
    router.push('/booking/contact')
  }

  const isSubmitDisabled = !consents.hipaaAccepted

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card-white max-w-[700px] w-full">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4 text-cairos-success">✓</div>
          <h1 className="text-4xl font-bold mb-2">Great work! Your health history is complete.</h1>
        </div>

        {/* Progress Summary */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-4">Completed Sections:</h3>
          <ul className="space-y-2">
            {completedTabs.map((tab, idx) => (
              <li key={idx} className="flex items-center gap-2 text-base">
                <span className="text-cairos-success">✓</span>
                <span>{tab}</span>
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
                onClick={() => router.back()}
                className="btn-secondary flex-1"
              >
                ← Review My Answers
              </button>
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Submit Health History
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

