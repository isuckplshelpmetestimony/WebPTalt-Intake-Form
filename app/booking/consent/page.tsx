'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import SignaturePad from '@/components/SignaturePad'

export default function ConsentPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    hipaaAcknowledged: false,
    consentToTreat: false,
    voiceRecordingConsent: null as boolean | null,
    financialResponsibility: false,
    signature: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }

    const savedConsent = sessionStorage.getItem('bookingConsent')
    if (savedConsent) {
      setFormData(JSON.parse(savedConsent))
    }

    // Check for triggers to determine total steps
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    sessionStorage.setItem('bookingConsent', JSON.stringify(formData))
    router.push('/booking/review')
  }

  const totalSteps = hasTriggers ? 14 : 13
  const currentStep = 11

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Consent & Instructions</h2>
          <p className="text-lg text-gray-600 mb-8">Please review and sign the required consents</p>

          <form onSubmit={handleSubmit}>
            {/* Section: Consent & Instructions */}
            <div className="mb-8">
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
                <FormField label="Our specialized software helps us better understand your needs and provide the best care possible. May we record our conversation to improve your diagnosis and treatment?">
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
                  <p className="text-sm text-gray-600 mt-2">This helps us serve you better by ensuring we capture all the details of your condition and concerns.</p>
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
                onClick={() => {
                  const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
                  const hasTriggers = triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus
                  router.push(hasTriggers ? '/booking/specialized-care' : '/booking/occupation-treatments')
                }}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

