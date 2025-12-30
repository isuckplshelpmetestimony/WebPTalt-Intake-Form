'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'

const TREATMENT_OPTIONS = [
  'Physical Therapy',
  'Chiropractic',
  'Massage',
  'Acupuncture',
  'Surgery',
  'Medication',
  'Other',
]

export default function OccupationTreatmentsPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    occupation: '',
    treatments: [] as string[],
    otherTreatment: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }

    const savedData = sessionStorage.getItem('bookingOccupationTreatments')
    if (savedData) {
      setFormData(JSON.parse(savedData))
    }

    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [router])

  const toggleTreatment = (treatment: string) => {
    setFormData(prev => ({
      ...prev,
      treatments: prev.treatments.includes(treatment)
        ? prev.treatments.filter(t => t !== treatment)
        : [...prev.treatments, treatment]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    sessionStorage.setItem('bookingOccupationTreatments', JSON.stringify(formData))
    
    // Navigate based on triggers
    if (hasTriggers) {
      router.push('/booking/specialized-care')
    } else {
      router.push('/booking/consent')
    }
  }

  const totalSteps = hasTriggers ? 14 : 13
  const currentStep = 10

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Occupation & Treatments</h2>
          <p className="text-lg text-gray-600 mb-8">Help us understand your background</p>

          <form onSubmit={handleSubmit}>
            <FormField label="What is your occupation?">
              <input
                type="text"
                value={formData.occupation}
                onChange={(e) => setFormData(prev => ({ ...prev, occupation: e.target.value }))}
                className="input-field"
                placeholder="e.g., Office worker, Construction, Teacher, Retired..."
              />
            </FormField>

            <FormField label="What treatments have you tried for this condition? (select all that apply)">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {TREATMENT_OPTIONS.map(treatment => (
                  <label key={treatment} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={formData.treatments.includes(treatment)}
                      onChange={() => toggleTreatment(treatment)}
                      className="w-5 h-5 rounded border-2 border-cairos-border"
                    />
                    <span className="text-sm">{treatment}</span>
                  </label>
                ))}
              </div>
            </FormField>

            {formData.treatments.includes('Other') && (
              <FormField label="Other treatment">
                <input
                  type="text"
                  value={formData.otherTreatment}
                  onChange={(e) => setFormData(prev => ({ ...prev, otherTreatment: e.target.value }))}
                  className="input-field"
                  placeholder="Please specify..."
                />
              </FormField>
            )}

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/other-screenings')}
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

