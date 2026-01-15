'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import BodyDiagram from '@/components/BodyDiagram'
import QuickSelectButtons from '@/components/QuickSelectButtons'

const PAIN_QUALITIES = [
  'Sharp pain', 'Dull ache', 'Burning', 'Electric shock-like',
  'Numbness/tingling', 'Stiffness', 'Weakness', 'Swelling'
]

const PAIN_TIMING = [
  'Morning (when I wake up)', 'After activity', 'Evening', 
  'During rest', 'Night (wakes me from sleep)', 'No pattern'
]

const AGGRAVATING_FACTORS = [
  'Movement/activity',
  'Reaching overhead',
  'Sitting',
  'Standing',
  'Walking',
  'Running or jogging',
  'Bending forward',
  'Twisting',
  'Lifting or carrying',
  'Household chores',
  'Work activities',
  'Exercise / sports',
  'Lying on affected side',
  'Driving',
  'Going up/down stairs',
  'Other activities (will discuss with therapist)',
]

const EASING_FACTORS = [
  'Rest',
  'Ice',
  'Heat',
  'Movement/stretching',
  'Pain medication',
  'Specific positions',
  'Lying down',
  'Sitting',
  'Standing',
  'Walking',
  'Gentle exercise',
  'Massage',
  'Elevation',
  'Compression',
  'Changing positions',
  'Avoiding certain activities',
  'Other (will discuss with therapist)',
]

const ONSET_DETAILS_OPTIONS = [
  'Started suddenly after an injury or accident',
  'Started gradually over time',
  'Started after a specific activity or movement',
  'Started after surgery',
  'Started after a period of inactivity',
  'Started after starting a new job or activity',
  'Started during or after pregnancy',
  'Started after a fall',
  'Started after lifting something heavy',
  'Started after a sports injury',
  'Other (will discuss with therapist)',
]

export default function SymptomsPage() {
  const router = useRouter()
  const [hasTriggers, setHasTriggers] = useState(false)
  const [formData, setFormData] = useState({
    painLocations: [] as string[],
    painIntensity: 5,
    worstIntensity: 5,
    bestIntensity: 5,
    onsetDate: '',
    onsetApproximate: false,
    onsetDetails: [] as string[],
    // Symptom Quality/Description
    painQualities: [] as string[],
    radiatingLocation: '',
    isRadiating: false,
    // Pain Behavior
    painTiming: [] as string[],
    isConstant: false,
    movementEffect: '',
    // SINS Irritability
    activityBeforeOnset: '',
    symptomDuration: '',
    // Aggravating & Easing Factors
    aggravatingFactors: [] as string[],
    easingFactors: [] as string[],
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

    // Restore saved symptom data if available
    const bookingData = JSON.parse(saved)
    if (bookingData.symptoms) {
      const symptomsData = bookingData.symptoms
      setFormData(prev => ({
        ...prev,
        ...symptomsData,
        onsetDetails: Array.isArray(symptomsData.onsetDetails)
          ? symptomsData.onsetDetails
          : symptomsData.onsetDetails
            ? [symptomsData.onsetDetails]
            : [],
      }))
    }

    // Check for existing triggers to determine total steps
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  const toggleBodyPart = (part: string) => {
    setFormData(prev => ({
      ...prev,
      painLocations: prev.painLocations.includes(part)
        ? prev.painLocations.filter(p => p !== part)
        : [...prev.painLocations, part]
    }))
  }

  const toggleArrayItem = (array: string[], item: string, setter: (arr: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item))
    } else {
      setter([...array, item])
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Proof of concept: Allow submission without validation
    // Check for pelvic floor trigger
    const pelvicTriggers = ['Pelvis', 'Groin', 'Lower Back']
    const triggerPelvicFloor = formData.painLocations.some(loc => 
      pelvicTriggers.some(trigger => loc.includes(trigger))
    )

    // Check for age 65+ trigger
    const bookingData = JSON.parse(sessionStorage.getItem('bookingData') || '{}')
    let age65Plus = false
    if (bookingData.dateOfBirth) {
      const dob = new Date(bookingData.dateOfBirth)
      const today = new Date()
      const age = today.getFullYear() - dob.getFullYear()
      const monthDiff = today.getMonth() - dob.getMonth()
      const dayDiff = today.getDate() - dob.getDate()
      const actualAge = (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) ? age - 1 : age
      age65Plus = actualAge >= 65
    }

    // Set triggers for health history
    sessionStorage.setItem('healthHistoryTriggers', JSON.stringify({
      pelvicFloor: triggerPelvicFloor,
      age65Plus: age65Plus
    }))

    sessionStorage.setItem('bookingData', JSON.stringify({
      ...bookingData,
      symptoms: formData,
      triggers: { pelvicFloor: triggerPelvicFloor }
    }))
    router.push('/booking/health-background')
  }

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card max-w-[600px] w-full">
        <ProgressIndicator current={2} total={7} />
        
        <h2 className="text-3xl font-bold mb-2">What Brings You In?</h2>
        <p className="text-lg text-gray-600 mb-8">Help us understand your symptoms</p>

        <form onSubmit={handleSubmit}>
          <FormField 
            label="Where are your symptoms?" 
            required 
            error={errors.painLocations}
          >
            <BodyDiagram
              selectedParts={formData.painLocations}
              onPartClick={toggleBodyPart}
            />
          </FormField>

          <FormField label="How bad is it right now?" required>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">No pain</span>
                <span className="text-sm font-medium text-gray-600">Severe pain</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={formData.painIntensity}
                onChange={(e) => setFormData(prev => ({ ...prev, painIntensity: parseInt(e.target.value) }))}
                className="w-full h-3 bg-cairos-border rounded-lg appearance-none cursor-pointer accent-cairos-primary"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                {[0, 2, 4, 6, 8, 10].map(num => (
                  <span key={num}>{num}</span>
                ))}
              </div>
              <p className="text-center mt-2 font-medium">
                Currently: {formData.painIntensity}/10 {
                  formData.painIntensity <= 3 ? '(Mild)' :
                  formData.painIntensity <= 6 ? '(Moderate)' :
                  formData.painIntensity <= 8 ? '(Moderate-Severe)' : '(Severe)'
                }
              </p>
            </div>
          </FormField>

          <FormField label="Worst in past week">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">No pain</span>
                <span className="text-sm font-medium text-gray-600">Severe pain</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={formData.worstIntensity}
                onChange={(e) => setFormData(prev => ({ ...prev, worstIntensity: parseInt(e.target.value) }))}
                className="w-full h-3 bg-cairos-border rounded-lg appearance-none cursor-pointer accent-cairos-primary"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                {[0, 2, 4, 6, 8, 10].map(num => (
                  <span key={num}>{num}</span>
                ))}
              </div>
              <p className="text-center mt-2 font-medium">
                Worst: {formData.worstIntensity}/10
              </p>
            </div>
          </FormField>

          <FormField label="Best in past week">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">No pain</span>
                <span className="text-sm font-medium text-gray-600">Severe pain</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={formData.bestIntensity}
                onChange={(e) => setFormData(prev => ({ ...prev, bestIntensity: parseInt(e.target.value) }))}
                className="w-full h-3 bg-cairos-border rounded-lg appearance-none cursor-pointer accent-cairos-primary"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                {[0, 2, 4, 6, 8, 10].map(num => (
                  <span key={num}>{num}</span>
                ))}
              </div>
              <p className="text-center mt-2 font-medium">
                Best: {formData.bestIntensity}/10
              </p>
            </div>
          </FormField>

          <FormField 
            label="When did this start?" 
            error={errors.onsetDate}
            helperText="(make your best guess)"
          >
            <QuickSelectButtons
              options={[
                { value: 'today', label: 'Today' },
                { value: 'this_week', label: 'This week' },
                { value: 'this_month', label: 'This month' },
                { value: 'longer_ago', label: 'Longer ago' },
              ]}
              selected={formData.onsetDate}
              onChange={(value) => setFormData(prev => ({ ...prev, onsetDate: value }))}
              className="mb-3"
            />
            <div className="mt-3">
              <p className="text-sm font-medium mb-2">Tell us more about when this started (select all that apply):</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {ONSET_DETAILS_OPTIONS.map(option => (
                  <label 
                    key={option}
                    className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={formData.onsetDetails.includes(option)}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setFormData(prev => ({
                          ...prev,
                          onsetDetails: checked
                            ? [...prev.onsetDetails, option]
                            : prev.onsetDetails.filter(o => o !== option),
                        }))
                      }}
                      className="w-5 h-5 rounded border-2 border-cairos-border"
                    />
                    <span className="text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </FormField>

          {/* Symptom Description/Quality */}
          <div className="mt-8 mb-6">
            <h3 className="text-xl font-semibold mb-4">Symptom Description</h3>
            <div className="border-t border-cairos-border pt-6">
              <FormField label="How would you describe your symptoms? (select all)">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {PAIN_QUALITIES.map(quality => (
                    <label key={quality} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={formData.painQualities.includes(quality)}
                        onChange={() => toggleArrayItem(formData.painQualities, quality, (arr) => 
                          setFormData(prev => ({ ...prev, painQualities: arr }))
                        )}
                        className="w-5 h-5 rounded border-2 border-cairos-border"
                      />
                      <span className="text-sm">{quality}</span>
                    </label>
                  ))}
                </div>
              </FormField>

              <FormField label="Is the symptom...?">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="radiating"
                      checked={!formData.isRadiating}
                      onChange={() => setFormData(prev => ({ ...prev, isRadiating: false }))}
                      className="w-5 h-5"
                    />
                    <span>Localized (stays in one spot)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="radiating"
                      checked={formData.isRadiating}
                      onChange={() => setFormData(prev => ({ ...prev, isRadiating: true }))}
                      className="w-5 h-5"
                    />
                    <span>Radiating (spreads to other areas)</span>
                  </label>
                </div>
                {formData.isRadiating && (
                  <div className="mt-4">
                    <FormField label="Where does the pain spread to?">
                      <input
                        type="text"
                        value={formData.radiatingLocation}
                        onChange={(e) => setFormData(prev => ({ ...prev, radiatingLocation: e.target.value }))}
                        className="input-field"
                        placeholder="e.g., Down my arm into my fingers and hand"
                      />
                    </FormField>
                  </div>
                )}
              </FormField>
            </div>
          </div>

          {/* Pain Behavior */}
          <div className="mt-8 mb-6">
            <h3 className="text-xl font-semibold mb-4">Symptom Behavior</h3>
            <div className="border-t border-cairos-border pt-6 space-y-6">
              <FormField label="When is your symptom worse? (select all)">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PAIN_TIMING.map(timing => (
                    <label key={timing} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={formData.painTiming.includes(timing)}
                        onChange={() => toggleArrayItem(formData.painTiming, timing, (arr) => 
                          setFormData(prev => ({ ...prev, painTiming: arr }))
                        )}
                        className="w-5 h-5 rounded border-2 border-cairos-border"
                      />
                      <span className="text-sm">{timing}</span>
                    </label>
                  ))}
                </div>
              </FormField>

              <FormField label="Is the symptom...?">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isConstant"
                      checked={formData.isConstant}
                      onChange={() => setFormData(prev => ({ ...prev, isConstant: true }))}
                      className="w-5 h-5"
                    />
                    <span>Constant (always there)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isConstant"
                      checked={!formData.isConstant}
                      onChange={() => setFormData(prev => ({ ...prev, isConstant: false }))}
                      className="w-5 h-5"
                    />
                    <span>Intermittent (comes and goes)</span>
                  </label>
                </div>
              </FormField>

              <FormField label="Does movement...?">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="movementEffect"
                      value="better"
                      checked={formData.movementEffect === 'better'}
                      onChange={(e) => setFormData(prev => ({ ...prev, movementEffect: e.target.value }))}
                      className="w-5 h-5"
                    />
                    <span>Make it better</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="movementEffect"
                      value="worse"
                      checked={formData.movementEffect === 'worse'}
                      onChange={(e) => setFormData(prev => ({ ...prev, movementEffect: e.target.value }))}
                      className="w-5 h-5"
                    />
                    <span>Make it worse</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="movementEffect"
                      value="no-effect"
                      checked={formData.movementEffect === 'no-effect'}
                      onChange={(e) => setFormData(prev => ({ ...prev, movementEffect: e.target.value }))}
                      className="w-5 h-5"
                    />
                    <span>No effect</span>
                  </label>
                </div>
              </FormField>

              <FormField label="How bad is it right now?">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">No pain</span>
                    <span className="text-sm font-medium text-gray-600">Severe pain</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.painIntensity}
                    onChange={(e) => setFormData(prev => ({ ...prev, painIntensity: parseInt(e.target.value) }))}
                    className="w-full h-3 bg-cairos-border rounded-lg appearance-none cursor-pointer accent-cairos-primary"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0</span>
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                    <span>4</span>
                    <span>5</span>
                    <span>6</span>
                    <span>7</span>
                    <span>8</span>
                    <span>9</span>
                    <span>10</span>
                  </div>
                  <p className="text-center mt-2 font-medium">Currently: {formData.painIntensity}/10</p>
                </div>
              </FormField>
            </div>
          </div>

          {/* SINS Irritability */}
          <div className="mt-8 mb-6">
            <h3 className="text-xl font-semibold mb-4">Activity Tolerance</h3>
            <div className="border-t border-cairos-border pt-6 space-y-6">
              <p className="text-sm text-gray-600 mb-4 flex items-start gap-2">
                <span>ℹ️</span>
                <span>These questions help us determine treatment intensity</span>
              </p>
              
              <FormField label="How long can you do activities before symptoms start?">
                <select
                  value={formData.activityBeforeOnset}
                  onChange={(e) => setFormData(prev => ({ ...prev, activityBeforeOnset: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Select...</option>
                  <option value="less-5">Less than 5 minutes</option>
                  <option value="5-10">5-10 minutes</option>
                  <option value="10-15">10-15 minutes</option>
                  <option value="15-20">15-20 minutes</option>
                  <option value="20-30">20-30 minutes</option>
                  <option value="30-45">30-45 minutes</option>
                  <option value="45-60">45-60 minutes</option>
                  <option value="1-plus">1 hour or more</option>
                </select>
              </FormField>

              <FormField label="Once symptoms start, how long do they last?">
                <select
                  value={formData.symptomDuration}
                  onChange={(e) => setFormData(prev => ({ ...prev, symptomDuration: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Select...</option>
                  <option value="less-30">Less than 30 minutes</option>
                  <option value="30-60">30 minutes to 1 hour</option>
                  <option value="1-2">1-2 hours</option>
                  <option value="2-4">2-4 hours</option>
                  <option value="4-plus">4 hours or more</option>
                </select>
              </FormField>
            </div>
          </div>

          {/* Aggravating & Easing Factors */}
          <div className="mt-8 mb-6">
            <h3 className="text-xl font-semibold mb-4">What Makes It Worse/Better</h3>
            <div className="border-t border-cairos-border pt-6 space-y-6">
              <FormField label="What makes it worse? (select all)">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {AGGRAVATING_FACTORS.map(factor => (
                    <label key={factor} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={formData.aggravatingFactors.includes(factor)}
                        onChange={() => toggleArrayItem(formData.aggravatingFactors, factor, (arr) => 
                          setFormData(prev => ({ ...prev, aggravatingFactors: arr }))
                        )}
                        className="w-5 h-5 rounded border-2 border-cairos-border"
                      />
                      <span className="text-sm">{factor}</span>
                    </label>
                  ))}
                </div>
              </FormField>

              <FormField label="What makes it better? (select all)">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {EASING_FACTORS.map(factor => (
                    <label key={factor} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={formData.easingFactors.includes(factor)}
                        onChange={() => toggleArrayItem(formData.easingFactors, factor, (arr) => 
                          setFormData(prev => ({ ...prev, easingFactors: arr }))
                        )}
                        className="w-5 h-5 rounded border-2 border-cairos-border"
                      />
                      <span className="text-sm">{factor}</span>
                    </label>
                  ))}
                </div>
              </FormField>
            </div>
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

