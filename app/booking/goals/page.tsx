'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import SignaturePad from '@/components/SignaturePad'

export default function GoalsPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    functionalLimitations: '',
    functionalGoals: '',
    additionalInfo: '',
    // Consent & Instructions
    hipaaAcknowledged: false,
    consentToTreat: false,
    voiceRecordingConsent: null as boolean | null,
    financialResponsibility: false,
    signature: '',
  })
  const [showPreVisitReminder, setShowPreVisitReminder] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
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

    const savedGoals = sessionStorage.getItem('bookingGoals')
    if (savedGoals) {
      setFormData(JSON.parse(savedGoals))
    }

    // Check for triggers to determine navigation
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    setErrors({})
    sessionStorage.setItem('bookingGoals', JSON.stringify(formData))
    
    // Navigate based on triggers
    if (hasTriggers) {
      router.push('/booking/specialized-care')
    } else {
      router.push('/booking/review')
    }
  }

  // Calculate total steps: Contact (1), Insurance (2), Symptoms (3), Health Background (4), Safety Check (5), Goals (6), Review (7), Confirmation (8)
  // + 1 if specialized care needed (becomes step 7, pushes Review to 8, Confirmation to 9)
  const totalSteps = hasTriggers ? 9 : 8
  const currentStep = 6

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Your Goals</h2>
          <p className="text-lg text-gray-600 mb-8">(~2 min)</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Functional Goals */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Functional Goals</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField 
                  label="What can't you do because of this problem?" 
                  error={errors.functionalLimitations}
                >
                  <textarea
                    value={formData.functionalLimitations}
                    onChange={(e) => setFormData(prev => ({ ...prev, functionalLimitations: e.target.value }))}
                    placeholder="Example: Can't lift groceries, can't walk more than 10 minutes, can't sleep on my side, can't reach overhead..."
                    className={`input-field min-h-[120px] ${errors.functionalLimitations ? 'input-error' : ''}`}
                    maxLength={500}
                  />
                  <div className="flex justify-end mt-1">
                    <p className="text-xs text-gray-500">{formData.functionalLimitations.length}/500</p>
                  </div>
                </FormField>

                <FormField 
                  label="What do you want to be able to do again?" 
                  error={errors.functionalGoals}
                >
                  <textarea
                    value={formData.functionalGoals}
                    onChange={(e) => setFormData(prev => ({ ...prev, functionalGoals: e.target.value }))}
                    placeholder="Example: Play with grandkids, return to running, garden without pain, get back to work..."
                    className={`input-field min-h-[120px] ${errors.functionalGoals ? 'input-error' : ''}`}
                    maxLength={500}
                  />
                  <div className="flex justify-end mt-1">
                    <p className="text-xs text-gray-500">{formData.functionalGoals.length}/500</p>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section 2: Additional Information */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Additional Information</h3>
              <div className="border-t border-cairos-border pt-6">
                <FormField 
                  label={
                    <span>
                      Anything else we should know? <span className="text-gray-400 font-normal">(optional)</span>
                    </span>
                  }
                >
                  <textarea
                    value={formData.additionalInfo}
                    onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                    placeholder="Other concerns, questions, or information that would help us prepare"
                    className="input-field min-h-[120px]"
                    maxLength={500}
                  />
                  <div className="flex justify-end mt-1">
                    <p className="text-xs text-gray-500">{formData.additionalInfo.length}/500</p>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section 3: Pre-Visit Reminder */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Pre-Visit Reminder</h3>
              <div className="border-t border-cairos-border pt-6">
                <button
                  type="button"
                  onClick={() => setShowPreVisitReminder(!showPreVisitReminder)}
                  className="w-full text-left flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors"
                >
                  <span className="font-medium">
                    {showPreVisitReminder ? '▼' : '▶'} What to bring to your appointment (click to expand)
                  </span>
                </button>
                
                {showPreVisitReminder && (
                  <div className="card bg-gray-50 mt-4 space-y-3">
                    <ul className="space-y-2 text-base">
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Photo ID</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Insurance card</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Doctor's prescription/referral (if applicable)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>List of medications (or bring bottles)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Comfortable, loose-fitting clothing</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span>✓</span>
                        <span>Shorts (for knee/hip/foot treatment)</span>
                      </li>
                    </ul>
                    <p className="mt-4 text-cairos-primary font-medium">🕐 Please arrive 10 minutes early</p>
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: Consent & Instructions */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Consent & Instructions</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {/* HIPAA Notice */}
                <div className="card bg-blue-50 border border-blue-200 p-4">
                  <h4 className="font-semibold mb-2">HIPAA Privacy Notice</h4>
                  <p className="text-sm text-gray-700">
                    We are required by law to maintain the privacy of your health information and to provide you with notice of our legal duties and privacy practices. 
                    By proceeding, you acknowledge that you have received our Notice of Privacy Practices.
                  </p>
                </div>

                {/* Consent to Treat */}
                <FormField label="">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.consentToTreat}
                      onChange={(e) => setFormData(prev => ({ ...prev, consentToTreat: e.target.checked }))}
                      className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                    />
                    <span className="text-base">
                      I consent to physical therapy evaluation and treatment. I understand that I have the right to refuse or discontinue treatment at any time.
                    </span>
                  </label>
                </FormField>

                {/* Voice Recording Consent */}
                <FormField label="Our software may record our conversation to improve documentation. Is that okay?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="voiceRecording"
                        checked={formData.voiceRecordingConsent === true}
                        onChange={() => setFormData(prev => ({ ...prev, voiceRecordingConsent: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="voiceRecording"
                        checked={formData.voiceRecordingConsent === false}
                        onChange={() => setFormData(prev => ({ ...prev, voiceRecordingConsent: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                {/* Financial Responsibility */}
                <FormField label="">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.financialResponsibility}
                      onChange={(e) => setFormData(prev => ({ ...prev, financialResponsibility: e.target.checked }))}
                      className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                    />
                    <span className="text-base">
                      I understand that I am financially responsible for all charges not covered by my insurance, including copays, deductibles, and any non-covered services.
                    </span>
                  </label>
                </FormField>

                {/* Signature */}
                <FormField label="Digital Signature">
                  <SignaturePad
                    value={formData.signature}
                    onChange={(signature) => {
                      setFormData(prev => ({ ...prev, signature }))
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-2">By signing above, you are providing your digital signature</p>
                </FormField>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/safety-check')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                {hasTriggers ? 'Continue to Specialized Care' : 'Schedule Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

