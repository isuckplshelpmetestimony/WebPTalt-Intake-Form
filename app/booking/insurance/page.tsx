'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'

const INSURANCE_OPTIONS = [
  'Medicare',
  'Blue Cross Blue Shield',
  'Aetna',
  'UnitedHealthcare',
  'Cigna',
  'Other',
  "I don't have insurance / I'll pay cash",
]

export default function InsurancePage() {
  const router = useRouter()
  const [hasTriggers, setHasTriggers] = useState(false)
  const [formData, setFormData] = useState({
    insuranceCompany: '',
    memberId: '',
    bringCard: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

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

    // Check for existing triggers to determine total steps
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Proof of concept: Allow submission without validation
    const bookingData = JSON.parse(sessionStorage.getItem('bookingData') || '{}')
    sessionStorage.setItem('bookingData', JSON.stringify({ ...bookingData, insurance: formData }))
    router.push('/booking/symptoms')
  }

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card max-w-[600px] w-full">
        <ProgressIndicator current={2} total={hasTriggers ? 13 : 12} />
        
        <h2 className="text-3xl font-bold mb-2">Insurance Information</h2>
        <p className="text-lg text-gray-600 mb-8">This helps us verify your coverage</p>

        <form onSubmit={handleSubmit}>
          <FormField label="Insurance Company" required error={errors.insuranceCompany}>
            <select
              value={formData.insuranceCompany}
              onChange={(e) => handleChange('insuranceCompany', e.target.value)}
              className={`input-field ${errors.insuranceCompany ? 'input-error' : ''}`}
            >
              <option value="">Select your insurance</option>
              {INSURANCE_OPTIONS.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Member ID" required error={errors.memberId}>
            <input
              type="text"
              value={formData.memberId}
              onChange={(e) => handleChange('memberId', e.target.value)}
              className={`input-field ${errors.memberId ? 'input-error' : ''}`}
              placeholder="Enter your member ID"
            />
          </FormField>

          <div className="mb-6">
            <p className="text-lg font-medium mb-4">Upload Insurance Card (optional)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="border-2 border-dashed border-cairos-border rounded-cairos p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Front of card</p>
                <div className="flex gap-2 justify-center">
                  <button type="button" className="text-sm text-cairos-primary hover:underline">
                    📷 Take Photo
                  </button>
                  <span className="text-gray-400">|</span>
                  <button type="button" className="text-sm text-cairos-primary hover:underline">
                    📁 Upload File
                  </button>
                </div>
              </div>
              <div className="border-2 border-dashed border-cairos-border rounded-cairos p-6 text-center">
                <p className="text-sm text-gray-600 mb-2">Back of card</p>
                <div className="flex gap-2 justify-center">
                  <button type="button" className="text-sm text-cairos-primary hover:underline">
                    📷 Take Photo
                  </button>
                  <span className="text-gray-400">|</span>
                  <button type="button" className="text-sm text-cairos-primary hover:underline">
                    📁 Upload File
                  </button>
                </div>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.bringCard}
                onChange={(e) => handleChange('bringCard', e.target.checked)}
                className="w-5 h-5 rounded border-2 border-cairos-border"
              />
              <span className="text-base">I'll bring my insurance card to the appointment</span>
            </label>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              type="button"
              onClick={() => router.push('/booking/contact')}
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
  )
}

