'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'

const SDOH_QUESTIONS = [
  'Do you have reliable transportation to medical appointments?',
  'Do you have enough food to eat?',
  'Do you have stable housing?',
  'Do you have reliable utilities (electricity, heat, water)?',
  'Can you afford your medications?',
  'Do you feel lonely or isolated?',
  'Do you feel safe in your home?',
  'Do you have trouble reading or understanding medical information?',
  'Are you currently employed?',
  'Do you provide care for another person?',
  'Do you need childcare assistance?',
]

const ELDER_ABUSE_QUESTIONS = [
  'Has anyone forced you to do things you did not want to do?',
  'Has anyone taken things that belong to you without your OK?',
  'Has anyone scolded you, threatened you, or made you feel bad?',
]

const FALLS_QUESTIONS = [
  'Have you fallen in the past year?',
  'Do you worry about falling?',
  'Do you use any assistive devices for walking (cane, walker, etc.)?',
]

export default function OtherScreeningsPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    // Social Drivers of Health (65+ or Medicare)
    sdoh: {} as Record<number, string>,
    // Elder Maltreatment (65+)
    elderAbuse: {} as Record<number, string>,
    // Falls (65+)
    falls: {} as Record<number, string>,
    // BMI
    heightFeet: '',
    heightInches: '',
    heightCm: '',
    weightLbs: '',
    weightKg: '',
    useMetric: false,
    // Bladder Control
    bladderControl: '',
    bladderControlDetails: '',
    // Memory Concerns
    memoryAssessment: '',
    memoryDetails: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)
  const [age65Plus, setAge65Plus] = useState(false)
  const [isMedicare, setIsMedicare] = useState(false)
  const [occupationData, setOccupationData] = useState({
    occupation: '',
    treatments: [] as string[],
    otherTreatment: '',
  })
  
  const OCCUPATION_OPTIONS = [
    'Office / desk work',
    'Healthcare worker',
    'Education (teacher, school staff)',
    'Construction / trades / manual labor',
    'Retail / food service',
    'Driver (delivery, rideshare, truck)',
    'Manufacturing / warehouse',
    'Student',
    'Homemaker / caregiver',
    'Retired',
    'Unemployed / job seeking',
  ]
  
  const TREATMENT_OPTIONS = [
    'Physical Therapy',
    'Chiropractic',
    'Massage',
    'Acupuncture',
    'Surgery',
    'Medication',
    'Other',
  ]

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }

    // Check age from DOB
    const bookingData = JSON.parse(saved)
    if (bookingData.dateOfBirth) {
      const dob = new Date(bookingData.dateOfBirth)
      const today = new Date()
      const age = today.getFullYear() - dob.getFullYear()
      const monthDiff = today.getMonth() - dob.getMonth()
      const dayDiff = today.getDate() - dob.getDate()
      const actualAge = (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) ? age - 1 : age
      setAge65Plus(actualAge >= 65)
    }

    // Check insurance for Medicare
    if (bookingData.insuranceCompany) {
      setIsMedicare(bookingData.insuranceCompany.toLowerCase().includes('medicare'))
    }

    const savedScreenings = sessionStorage.getItem('bookingOtherScreenings')
    if (savedScreenings) {
      setFormData(JSON.parse(savedScreenings))
    }

    const savedOccupation = sessionStorage.getItem('bookingOccupationTreatments')
    if (savedOccupation) {
      setOccupationData(JSON.parse(savedOccupation))
    }

    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    sessionStorage.setItem('bookingOtherScreenings', JSON.stringify(formData))
    sessionStorage.setItem('bookingOccupationTreatments', JSON.stringify(occupationData))
    
    // Always go to specialized-care (which now includes consent)
    router.push('/booking/specialized-care')
  }

  const calculateBMI = () => {
    if (formData.useMetric) {
      const heightM = parseFloat(formData.heightCm) / 100
      const weightKg = parseFloat(formData.weightKg)
      if (heightM > 0 && weightKg > 0) {
        return (weightKg / (heightM * heightM)).toFixed(1)
      }
    } else {
      const heightInches = parseFloat(formData.heightFeet) * 12 + parseFloat(formData.heightInches)
      const weightLbs = parseFloat(formData.weightLbs)
      if (heightInches > 0 && weightLbs > 0) {
        return ((weightLbs / (heightInches * heightInches)) * 703).toFixed(1)
      }
    }
    return null
  }

  const bmi = calculateBMI()

  // Calculate total steps: Contact+Insurance (1), Symptoms (2), Health Background+Medical History (3), Safety Check+Goals+Depression (4), Other Screenings+Occupation (5), Specialized Care+Consent+Review (6), Confirmation (7)
  const totalSteps = 7
  const currentStep = 5

  const toggleTreatment = (treatment: string) => {
    setOccupationData(prev => ({
      ...prev,
      treatments: prev.treatments.includes(treatment)
        ? prev.treatments.filter(t => t !== treatment)
        : [...prev.treatments, treatment]
    }))
  }

  const showSDOH = age65Plus || isMedicare

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">A Few More Health Questions</h2>

          <form onSubmit={handleSubmit}>
            {/* Social Drivers of Health (conditional) */}
            {showSDOH && (
              <div className="mb-8">
                <h3 className="text-2xl font-semibold mb-4">Questions About Your Daily Life</h3>
                <p className="text-gray-600 mb-4">These questions help us understand how we can best support you</p>
                <div className="border-t border-cairos-border pt-6 space-y-6">
                  {SDOH_QUESTIONS.map((question, index) => (
                    <FormField key={index} label={question}>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`sdoh_q${index}`}
                            checked={formData.sdoh[index] === 'yes'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              sdoh: { ...prev.sdoh, [index]: 'yes' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`sdoh_q${index}`}
                            checked={formData.sdoh[index] === 'no'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              sdoh: { ...prev.sdoh, [index]: 'no' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </FormField>
                  ))}
                </div>
              </div>
            )}

            {/* Safety at Home (Elder Maltreatment) - 65+ only */}
            {age65Plus && (
              <div className="mb-8">
                <h3 className="text-2xl font-semibold mb-4">Safety at Home</h3>
                <p className="text-gray-600 mb-4">We want to make sure you feel safe and supported</p>
                <div className="border-t border-cairos-border pt-6 space-y-6">
                  {ELDER_ABUSE_QUESTIONS.map((question, index) => (
                    <FormField key={index} label={question}>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`elderAbuse_q${index}`}
                            checked={formData.elderAbuse[index] === 'yes'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              elderAbuse: { ...prev.elderAbuse, [index]: 'yes' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`elderAbuse_q${index}`}
                            checked={formData.elderAbuse[index] === 'no'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              elderAbuse: { ...prev.elderAbuse, [index]: 'no' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </FormField>
                  ))}
                </div>
              </div>
            )}

            {/* Falls and Balance (65+ only) */}
            {age65Plus && (
              <div className="mb-8">
                <h3 className="text-2xl font-semibold mb-4">Falls and Balance</h3>
                <div className="border-t border-cairos-border pt-6 space-y-6">
                  {FALLS_QUESTIONS.map((question, index) => (
                    <FormField key={index} label={question}>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`falls_q${index}`}
                            checked={formData.falls[index] === 'yes'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              falls: { ...prev.falls, [index]: 'yes' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={`falls_q${index}`}
                            checked={formData.falls[index] === 'no'}
                            onChange={() => setFormData(prev => ({
                              ...prev,
                              falls: { ...prev.falls, [index]: 'no' }
                            }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </FormField>
                  ))}
                </div>
              </div>
            )}

            {/* BMI */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Body Mass Index (BMI)</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.useMetric}
                      onChange={(e) => setFormData(prev => ({ ...prev, useMetric: e.target.checked }))}
                      className="w-5 h-5 rounded border-2 border-cairos-border"
                    />
                    <span>Use metric units (cm/kg)</span>
                  </label>
                </FormField>

                {formData.useMetric ? (
                  <>
                    <FormField label="Height (cm)">
                      <input
                        type="number"
                        value={formData.heightCm}
                        onChange={(e) => setFormData(prev => ({ ...prev, heightCm: e.target.value }))}
                        className="input-field"
                        placeholder="e.g., 170"
                      />
                    </FormField>
                    <FormField label="Weight (kg)">
                      <input
                        type="number"
                        value={formData.weightKg}
                        onChange={(e) => setFormData(prev => ({ ...prev, weightKg: e.target.value }))}
                        className="input-field"
                        placeholder="e.g., 70"
                      />
                    </FormField>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Height (feet)">
                        <input
                          type="number"
                          value={formData.heightFeet}
                          onChange={(e) => setFormData(prev => ({ ...prev, heightFeet: e.target.value }))}
                          className="input-field"
                          placeholder="e.g., 5"
                          min="0"
                          max="8"
                        />
                      </FormField>
                      <FormField label="Height (inches)">
                        <input
                          type="number"
                          value={formData.heightInches}
                          onChange={(e) => setFormData(prev => ({ ...prev, heightInches: e.target.value }))}
                          className="input-field"
                          placeholder="e.g., 10"
                          min="0"
                          max="11"
                        />
                      </FormField>
                    </div>
                    <FormField label="Weight (lbs)">
                      <input
                        type="number"
                        value={formData.weightLbs}
                        onChange={(e) => setFormData(prev => ({ ...prev, weightLbs: e.target.value }))}
                        className="input-field"
                        placeholder="e.g., 150"
                        min="0"
                      />
                    </FormField>
                  </>
                )}

                {bmi && (
                  <div className="card bg-blue-50 border border-blue-200 p-4">
                    <p className="font-semibold">Your BMI: {bmi}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bladder Control */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Bladder Control</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="Do you have trouble controlling your bladder?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="bladderControl"
                        checked={formData.bladderControl === 'yes'}
                        onChange={() => setFormData(prev => ({ ...prev, bladderControl: 'yes' }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="bladderControl"
                        checked={formData.bladderControl === 'no'}
                        onChange={() => setFormData(prev => ({ ...prev, bladderControl: 'no', bladderControlDetails: '' }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                {formData.bladderControl === 'yes' && (
                  <FormField label="Please describe">
                    <textarea
                      value={formData.bladderControlDetails}
                      onChange={(e) => setFormData(prev => ({ ...prev, bladderControlDetails: e.target.value }))}
                      className="input-field min-h-[80px]"
                      placeholder="Describe your bladder control issues..."
                      maxLength={500}
                    />
                  </FormField>
                )}
              </div>
            </div>

            {/* Memory Concerns */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Memory Concerns</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="Have you been assessed for memory problems?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="memoryAssessment"
                        checked={formData.memoryAssessment === 'yes'}
                        onChange={() => setFormData(prev => ({ ...prev, memoryAssessment: 'yes' }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="memoryAssessment"
                        checked={formData.memoryAssessment === 'no'}
                        onChange={() => setFormData(prev => ({ ...prev, memoryAssessment: 'no', memoryDetails: '' }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                {formData.memoryAssessment === 'yes' && (
                  <FormField label="Assessment details">
                    <textarea
                      value={formData.memoryDetails}
                      onChange={(e) => setFormData(prev => ({ ...prev, memoryDetails: e.target.value }))}
                      className="input-field min-h-[80px]"
                      placeholder="Describe memory assessment details..."
                      maxLength={500}
                    />
                  </FormField>
                )}
              </div>
            </div>

            {/* Occupation & Treatments Section */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Occupation & Treatments</h3>
              <p className="text-lg text-gray-600 mb-4">Help us understand your background</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="What is your occupation?">
                  <div className="space-y-2">
                    {OCCUPATION_OPTIONS.map(option => (
                      <label
                        key={option}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="occupation"
                          value={option}
                          checked={occupationData.occupation === option}
                          onChange={(e) => setOccupationData(prev => ({ ...prev, occupation: e.target.value }))}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">{option}</span>
                      </label>
                    ))}
                  </div>
                </FormField>

                <FormField label="What treatments have you tried for this condition? (select all that apply)">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {TREATMENT_OPTIONS.map(treatment => (
                      <label key={treatment} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={occupationData.treatments.includes(treatment)}
                          onChange={() => toggleTreatment(treatment)}
                          className="w-5 h-5 rounded border-2 border-cairos-border"
                        />
                        <span className="text-sm">{treatment}</span>
                      </label>
                    ))}
                  </div>
                </FormField>

                {occupationData.treatments.includes('Other') && (
                  <FormField label="Other treatment">
                    <input
                      type="text"
                      value={occupationData.otherTreatment}
                      onChange={(e) => setOccupationData(prev => ({ ...prev, otherTreatment: e.target.value }))}
                      className="input-field"
                      placeholder="Please specify..."
                    />
                  </FormField>
                )}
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
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

