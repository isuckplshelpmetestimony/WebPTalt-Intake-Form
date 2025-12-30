'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import QuickSelectButtons from '@/components/QuickSelectButtons'

interface Surgery {
  id: string
  type: string
  date: string
  outcome: string
  status: string
}


const COMMON_MEDICATIONS: Record<string, string[]> = {
  // Conditions
  'High blood pressure': ['Lisinopril', 'Amlodipine', 'Metoprolol', 'Losartan', 'Hydrochlorothiazide'],
  'Heart disease': ['Aspirin', 'Atorvastatin', 'Metoprolol', 'Clopidogrel', 'Carvedilol'],
  'Diabetes': ['Metformin', 'Glipizide', 'Insulin', 'Glimepiride', 'Pioglitazone'],
  'Blood thinners': ['Warfarin', 'Aspirin', 'Clopidogrel', 'Apixaban', 'Rivaroxaban'],
  'Asthma': ['Albuterol', 'Fluticasone', 'Montelukast', 'Salmeterol', 'Budesonide'],
  'COPD': ['Albuterol', 'Tiotropium', 'Fluticasone', 'Salmeterol', 'Prednisone'],
  'Arthritis': ['Ibuprofen', 'Naproxen', 'Meloxicam', 'Celecoxib', 'Methotrexate'],
  'Osteoporosis': ['Alendronate', 'Calcium', 'Vitamin D', 'Risedronate', 'Zoledronic acid'],
  'Migraines/headaches': ['Sumatriptan', 'Ibuprofen', 'Topiramate', 'Propranolol', 'Amitriptyline'],
  'Stroke history': ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'Lisinopril', 'Metoprolol'],
  'Blood clots (DVT)': ['Warfarin', 'Apixaban', 'Rivaroxaban', 'Enoxaparin', 'Aspirin'],
  // Surgeries
  'Knee Replacement Surgery': ['Aspirin', 'Ibuprofen', 'Oxycodone', 'Acetaminophen', 'Warfarin'],
  'Shoulder Surgery': ['Ibuprofen', 'Acetaminophen', 'Oxycodone', 'Naproxen', 'Aspirin'],
  'Hip Replacement Surgery': ['Aspirin', 'Warfarin', 'Ibuprofen', 'Oxycodone', 'Acetaminophen'],
  'Cardiac Surgery': ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'Metoprolol', 'Lisinopril'],
  'GI Surgery': ['Omeprazole', 'Metoclopramide', 'Ondansetron', 'Acetaminophen', 'Ibuprofen'],
  'Head or Neck Surgery': ['Acetaminophen', 'Ibuprofen', 'Oxycodone', 'Amoxicillin', 'Prednisone'],
  'Lumbar Fusion': ['Oxycodone', 'Acetaminophen', 'Ibuprofen', 'Gabapentin', 'Aspirin'],
  'Spinal Surgery': ['Oxycodone', 'Acetaminophen', 'Ibuprofen', 'Gabapentin', 'Aspirin'],
}

export default function MedicalHistoryPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    surgeries: [] as Surgery[],
    selectedMedications: [] as string[],
    otherMedications: '',
    medicationRoute: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])

  const SURGERY_TYPES = [
    'Knee Replacement Surgery',
    'Shoulder Surgery',
    'Hip Replacement Surgery',
    'Cardiac Surgery',
    'GI Surgery',
    'Head or Neck Surgery',
    'Lumbar Fusion',
    'Spinal Surgery',
    'Other',
  ]

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }

    const savedMedicalHistory = sessionStorage.getItem('bookingMedicalHistory')
    if (savedMedicalHistory) {
      setFormData(JSON.parse(savedMedicalHistory))
    }

    // Get conditions from health-background page
    const healthBackground = sessionStorage.getItem('bookingHealthBackground')
    if (healthBackground) {
      try {
        const data = JSON.parse(healthBackground)
        // Extract conditions, filtering out category_None keys
        const conditions = (data.conditions || []).filter((c: string) => !c.endsWith('_None') && c !== 'None' && c !== 'None of the above')
        setSelectedConditions(conditions)
      } catch (e) {
        console.error('Error parsing health background data:', e)
      }
    }

    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [router])

  // Get suggested medications based on selected conditions and surgeries
  const suggestedMedications = useMemo(() => {
    const suggested: string[] = []
    
    // Add medications based on conditions
    selectedConditions.forEach(condition => {
      const meds = COMMON_MEDICATIONS[condition] || []
      meds.forEach(med => {
        if (!suggested.includes(med)) {
          suggested.push(med)
        }
      })
    })
    
    // Add medications based on surgeries
    formData.surgeries.forEach(surgery => {
      if (surgery.type && surgery.type !== 'Other') {
        const meds = COMMON_MEDICATIONS[surgery.type] || []
        meds.forEach(med => {
          if (!suggested.includes(med)) {
            suggested.push(med)
          }
        })
      }
    })
    
    return suggested
  }, [selectedConditions, formData.surgeries])

  const toggleMedication = (medication: string) => {
    setFormData(prev => ({
      ...prev,
      selectedMedications: prev.selectedMedications.includes(medication)
        ? prev.selectedMedications.filter(m => m !== medication)
        : [...prev.selectedMedications, medication]
    }))
  }

  const addSurgery = () => {
    const newSurgery: Surgery = {
      id: Date.now().toString(),
      type: '',
      date: '',
      outcome: '',
      status: '',
    }
    setFormData(prev => ({
      ...prev,
      surgeries: [...prev.surgeries, newSurgery]
    }))
  }

  const updateSurgery = (id: string, field: keyof Surgery, value: string) => {
    setFormData(prev => ({
      ...prev,
      surgeries: prev.surgeries.map(s => s.id === id ? { ...s, [field]: value } : s)
    }))
  }

  const removeSurgery = (id: string) => {
    setFormData(prev => ({
      ...prev,
      surgeries: prev.surgeries.filter(s => s.id !== id)
    }))
  }


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    sessionStorage.setItem('bookingMedicalHistory', JSON.stringify(formData))
    router.push('/booking/safety-check')
  }

  const totalSteps = hasTriggers ? 13 : 12
  const currentStep = 5

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Surgery & Medications</h2>
          <p className="text-lg text-gray-600 mb-8">Tell us about your surgery history and current medications</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Surgery History */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Surgery History</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {formData.surgeries.map((surgery) => (
                  <div key={surgery.id} className="card bg-gray-50 p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField label="Surgery Type">
                        <select
                          value={surgery.type}
                          onChange={(e) => updateSurgery(surgery.id, 'type', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          {SURGERY_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Date">
                        <QuickSelectButtons
                          options={[
                            { value: 'this_year', label: 'This year' },
                            { value: 'last_year', label: 'Last year' },
                            { value: '2_plus_years', label: '2+ years ago' },
                            { value: 'longer_ago', label: 'Longer ago' },
                          ]}
                          selected={surgery.date}
                          onChange={(value) => updateSurgery(surgery.id, 'date', value)}
                        />
                      </FormField>

                      <FormField label="How did it go?">
                        <select
                          value={surgery.outcome}
                          onChange={(e) => updateSurgery(surgery.id, 'outcome', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          <option value="improved">Improved</option>
                          <option value="discharged">Discharged</option>
                          <option value="no_change">No Change</option>
                          <option value="complications">Complications</option>
                        </select>
                      </FormField>

                      <FormField label="Current Status">
                        <select
                          value={surgery.status}
                          onChange={(e) => updateSurgery(surgery.id, 'status', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          <option value="active">Active</option>
                          <option value="under_md_care">Under MD Care</option>
                          <option value="discharged">Discharged</option>
                        </select>
                      </FormField>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => removeSurgery(surgery.id)}
                      className="text-cairos-alert text-sm hover:underline"
                    >
                      Remove surgery
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSurgery}
                  className="btn-secondary"
                >
                  + Add Surgery
                </button>
              </div>
            </div>

            {/* Section 2: Medication History */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Medication History</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {suggestedMedications.length > 0 && (
                  <FormField label="Select any medications you're currently taking:">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {suggestedMedications.map(medication => (
                        <label 
                          key={medication}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={formData.selectedMedications.includes(medication)}
                            onChange={() => toggleMedication(medication)}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{medication}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                )}

                <FormField label="Any other medications not listed above?">
                  <textarea
                    value={formData.otherMedications}
                    onChange={(e) => setFormData(prev => ({ ...prev, otherMedications: e.target.value }))}
                    placeholder="List any other medications, vitamins, or supplements (name and dosage if known)..."
                    className="input-field min-h-[120px]"
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500 mt-1">Don't worry about exact spelling - we'll review together</p>
                </FormField>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/health-background')}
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

