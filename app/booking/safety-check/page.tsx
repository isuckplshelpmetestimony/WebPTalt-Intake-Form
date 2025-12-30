'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'

const PHQ2_QUESTIONS = [
  'Little interest or pleasure in doing things?',
  'Feeling down, depressed, or hopeless?'
]

const GAD2_QUESTIONS = [
  'Feeling nervous, anxious, or on edge?',
  'Unable to stop or control worrying?'
]

const PHQ9_QUESTIONS = [
  'Trouble falling or staying asleep, or sleeping too much?',
  'Feeling tired or having little energy?',
  'Poor appetite or overeating?',
  'Feeling bad about yourself, or that you are a failure, or have let yourself or your family down?',
  'Trouble concentrating on things, such as reading the newspaper or watching television?',
  'Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual?',
  'Thoughts that you would be better off dead, or of hurting yourself?'
]

const GAD7_QUESTIONS = [
  'Worrying too much about different things?',
  'Trouble relaxing?',
  'Being so restless that it is hard to sit still?',
  'Becoming easily annoyed or irritable?',
  'Feeling afraid, as if something awful might happen?'
]

const MENTAL_HEALTH_SCALE = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half' },
  { value: 3, label: 'Nearly every day' }
]

const FEAR_BELIEFS_SCALE = [
  { value: 'strongly-disagree', label: 'Strongly disagree' },
  { value: 'disagree', label: 'Disagree' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'agree', label: 'Agree' },
  { value: 'strongly-agree', label: 'Strongly agree' }
]

export default function SafetyCheckPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    // Red Flags
    weightLoss: null as boolean | null,
    nightSweats: null as boolean | null,
    bowelBladder: null as boolean | null,
    painWakesSleep: null as boolean | null,
    recentInfection: null as boolean | null,
    fallsBalance: null as boolean | null,
    cancer: null as boolean | null,
    cancerType: '',
    cancerWhen: '',
    steroidUse: null as boolean | null,
    saddleNumbness: null as boolean | null,
    legWeakness: null as boolean | null,
    
    // Mental Health
    phq2_q1: 0,
    phq2_q2: 0,
    phq9Triggered: false,
    phq9Completed: false,
    phq9Declined: false,
    phq9_answers: [0, 0, 0, 0, 0, 0, 0],
    gad2_q1: 0,
    gad2_q2: 0,
    gad7Triggered: false,
    gad7Completed: false,
    gad7Declined: false,
    gad7_answers: [0, 0, 0, 0, 0],
    
    // Fear & Beliefs
    activityHarm: '',
    activitiesWorse: '',
    workCaused: '',
  })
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

    const savedSafety = sessionStorage.getItem('bookingSafetyCheck')
    if (savedSafety) {
      setFormData(JSON.parse(savedSafety))
    }
    
    // Check for triggers to determine if we need specialized care step
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  // Calculate PHQ-2 score
  useEffect(() => {
    const phq2Score = formData.phq2_q1 + formData.phq2_q2
    if (phq2Score >= 3 && !formData.phq9Triggered) {
      setFormData(prev => ({ ...prev, phq9Triggered: true }))
    } else if (phq2Score < 3) {
      setFormData(prev => ({ ...prev, phq9Triggered: false, phq9Completed: false, phq9Declined: false }))
    }
  }, [formData.phq2_q1, formData.phq2_q2])

  // Calculate GAD-2 score
  useEffect(() => {
    const gad2Score = formData.gad2_q1 + formData.gad2_q2
    if (gad2Score >= 3 && !formData.gad7Triggered) {
      setFormData(prev => ({ ...prev, gad7Triggered: true }))
    } else if (gad2Score < 3) {
      setFormData(prev => ({ ...prev, gad7Triggered: false, gad7Completed: false, gad7Declined: false }))
    }
  }, [formData.gad2_q1, formData.gad2_q2])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sessionStorage.setItem('bookingSafetyCheck', JSON.stringify(formData))
    
    // Navigate based on triggers
    if (hasTriggers) {
      router.push('/booking/specialized-care')
    } else {
      router.push('/booking/goals')
    }
  }

  // Calculate total steps: Contact (1), Insurance (2), Symptoms (3), Health Background (4), Medical History (5), Safety Check (6), Goals (7), Depression Screening (8), Other Screenings (9), Occupation & Treatments (10), Specialized Care (11 if triggers), Consent (11/12), Review (12/13), Confirmation (13/14)
  const totalSteps = hasTriggers ? 14 : 13
  const currentStep = 6

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Safety Check</h2>
          <p className="text-lg text-gray-600 mb-8">(~2 min)</p>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 flex items-start gap-2">
              <span>ℹ️</span>
              <span>These questions help us ensure PT is safe for you</span>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section A: Medical Screening (Red Flags) */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Medical Screening</h3>
              <p className="text-base text-gray-600 mb-4">In the past 6 months, have you experienced:</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="1. Unexplained weight loss (>10 lbs)?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="weightLoss"
                        checked={formData.weightLoss === true}
                        onChange={() => setFormData(prev => ({ ...prev, weightLoss: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="weightLoss"
                        checked={formData.weightLoss === false}
                        onChange={() => setFormData(prev => ({ ...prev, weightLoss: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="2. Night sweats or fevers without obvious cause?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="nightSweats"
                        checked={formData.nightSweats === true}
                        onChange={() => setFormData(prev => ({ ...prev, nightSweats: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="nightSweats"
                        checked={formData.nightSweats === false}
                        onChange={() => setFormData(prev => ({ ...prev, nightSweats: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="3. Changes in bowel or bladder control?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="bowelBladder"
                        checked={formData.bowelBladder === true}
                        onChange={() => setFormData(prev => ({ ...prev, bowelBladder: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="bowelBladder"
                        checked={formData.bowelBladder === false}
                        onChange={() => setFormData(prev => ({ ...prev, bowelBladder: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="4. Pain that wakes you from sleep (not rolling over)?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="painWakesSleep"
                        checked={formData.painWakesSleep === true}
                        onChange={() => setFormData(prev => ({ ...prev, painWakesSleep: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="painWakesSleep"
                        checked={formData.painWakesSleep === false}
                        onChange={() => setFormData(prev => ({ ...prev, painWakesSleep: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="5. Recent infection requiring antibiotics?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="recentInfection"
                        checked={formData.recentInfection === true}
                        onChange={() => setFormData(prev => ({ ...prev, recentInfection: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="recentInfection"
                        checked={formData.recentInfection === false}
                        onChange={() => setFormData(prev => ({ ...prev, recentInfection: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="6. Falls or balance problems?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="fallsBalance"
                        checked={formData.fallsBalance === true}
                        onChange={() => setFormData(prev => ({ ...prev, fallsBalance: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="fallsBalance"
                        checked={formData.fallsBalance === false}
                        onChange={() => setFormData(prev => ({ ...prev, fallsBalance: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="7. Cancer diagnosis (current or past)?">
                  <div className="flex gap-4 mb-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="cancer"
                        checked={formData.cancer === true}
                        onChange={() => setFormData(prev => ({ ...prev, cancer: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="cancer"
                        checked={formData.cancer === false}
                        onChange={() => setFormData(prev => ({ ...prev, cancer: false, cancerType: '', cancerWhen: '' }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                  {formData.cancer === true && (
                    <div className="card bg-yellow-50 border border-yellow-200 mt-4 space-y-3">
                      <FormField label="Please briefly describe:">
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={formData.cancerType}
                            onChange={(e) => setFormData(prev => ({ ...prev, cancerType: e.target.value }))}
                            className="input-field"
                            placeholder="Type:"
                          />
                          <input
                            type="text"
                            value={formData.cancerWhen}
                            onChange={(e) => setFormData(prev => ({ ...prev, cancerWhen: e.target.value }))}
                            className="input-field"
                            placeholder="When diagnosed:"
                          />
                        </div>
                      </FormField>
                    </div>
                  )}
                </FormField>

                <FormField label="8. Steroid use (>2 weeks in past year)?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="steroidUse"
                        checked={formData.steroidUse === true}
                        onChange={() => setFormData(prev => ({ ...prev, steroidUse: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="steroidUse"
                        checked={formData.steroidUse === false}
                        onChange={() => setFormData(prev => ({ ...prev, steroidUse: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="9. Numbness in groin/buttocks (&quot;saddle area&quot;)?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="saddleNumbness"
                        checked={formData.saddleNumbness === true}
                        onChange={() => setFormData(prev => ({ ...prev, saddleNumbness: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="saddleNumbness"
                        checked={formData.saddleNumbness === false}
                        onChange={() => setFormData(prev => ({ ...prev, saddleNumbness: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="10. Progressive leg weakness or control loss?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="legWeakness"
                        checked={formData.legWeakness === true}
                        onChange={() => setFormData(prev => ({ ...prev, legWeakness: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="legWeakness"
                        checked={formData.legWeakness === false}
                        onChange={() => setFormData(prev => ({ ...prev, legWeakness: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section B: Mental Health Screening */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">How You're Feeling</h3>
              <p className="text-base text-gray-600 mb-4">Over the past 2 weeks...</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {/* PHQ-2 */}
                <div>
                  <FormField label={PHQ2_QUESTIONS[0]}>
                    <div className="flex flex-wrap gap-4">
                      {MENTAL_HEALTH_SCALE.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="phq2_q1"
                            checked={formData.phq2_q1 === option.value}
                            onChange={() => setFormData(prev => ({ ...prev, phq2_q1: option.value }))}
                            className="w-5 h-5"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>

                  <FormField label={PHQ2_QUESTIONS[1]}>
                    <div className="flex flex-wrap gap-4">
                      {MENTAL_HEALTH_SCALE.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="phq2_q2"
                            checked={formData.phq2_q2 === option.value}
                            onChange={() => setFormData(prev => ({ ...prev, phq2_q2: option.value }))}
                            className="w-5 h-5"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                </div>

                {/* PHQ-9 Expansion */}
                {formData.phq9Triggered && !formData.phq9Completed && !formData.phq9Declined && (
                  <div className="card bg-blue-50 border border-blue-200 animate-in slide-in-from-top-2">
                    <p className="font-semibold mb-2">📋 Based on your responses, a few more questions will help us support your well-being.</p>
                    <p className="text-sm text-gray-600 mb-4">(7 questions, ~2 minutes)</p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, phq9Completed: true }))}
                        className="btn-primary"
                      >
                        Continue Mental Health Screening
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, phq9Declined: true }))}
                        className="btn-secondary"
                      >
                        Skip - I'll discuss with therapist
                      </button>
                    </div>
                  </div>
                )}

                {formData.phq9Completed && (
                  <div className="space-y-4">
                    {PHQ9_QUESTIONS.map((question, idx) => (
                      <FormField key={idx} label={question}>
                        <div className="flex flex-wrap gap-4">
                          {MENTAL_HEALTH_SCALE.map((option) => (
                            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name={`phq9_q${idx + 3}`}
                                checked={formData.phq9_answers[idx] === option.value}
                                onChange={() => {
                                  const newAnswers = [...formData.phq9_answers]
                                  newAnswers[idx] = option.value
                                  setFormData(prev => ({ ...prev, phq9_answers: newAnswers }))
                                }}
                                className="w-5 h-5"
                              />
                              <span className="text-sm">{option.label}</span>
                            </label>
                          ))}
                        </div>
                      </FormField>
                    ))}
                  </div>
                )}

                {/* GAD-2 */}
                <div className="border-t border-cairos-border pt-6">
                  <FormField label={GAD2_QUESTIONS[0]}>
                    <div className="flex flex-wrap gap-4">
                      {MENTAL_HEALTH_SCALE.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="gad2_q1"
                            checked={formData.gad2_q1 === option.value}
                            onChange={() => setFormData(prev => ({ ...prev, gad2_q1: option.value }))}
                            className="w-5 h-5"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>

                  <FormField label={GAD2_QUESTIONS[1]}>
                    <div className="flex flex-wrap gap-4">
                      {MENTAL_HEALTH_SCALE.map((option) => (
                        <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="gad2_q2"
                            checked={formData.gad2_q2 === option.value}
                            onChange={() => setFormData(prev => ({ ...prev, gad2_q2: option.value }))}
                            className="w-5 h-5"
                          />
                          <span className="text-sm">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                </div>

                {/* GAD-7 Expansion */}
                {formData.gad7Triggered && !formData.gad7Completed && !formData.gad7Declined && (
                  <div className="card bg-blue-50 border border-blue-200 animate-in slide-in-from-top-2">
                    <p className="font-semibold mb-2">📋 Based on your responses, a few more questions will help us support your well-being.</p>
                    <p className="text-sm text-gray-600 mb-4">(5 questions, ~2 minutes)</p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, gad7Completed: true }))}
                        className="btn-primary"
                      >
                        Continue Mental Health Screening
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, gad7Declined: true }))}
                        className="btn-secondary"
                      >
                        Skip - I'll discuss with therapist
                      </button>
                    </div>
                  </div>
                )}

                {formData.gad7Completed && (
                  <div className="space-y-4">
                    {GAD7_QUESTIONS.map((question, idx) => (
                      <FormField key={idx} label={question}>
                        <div className="flex flex-wrap gap-4">
                          {MENTAL_HEALTH_SCALE.map((option) => (
                            <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name={`gad7_q${idx + 3}`}
                                checked={formData.gad7_answers[idx] === option.value}
                                onChange={() => {
                                  const newAnswers = [...formData.gad7_answers]
                                  newAnswers[idx] = option.value
                                  setFormData(prev => ({ ...prev, gad7_answers: newAnswers }))
                                }}
                                className="w-5 h-5"
                              />
                              <span className="text-sm">{option.label}</span>
                            </label>
                          ))}
                        </div>
                      </FormField>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Section C: Fear & Beliefs */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Fear & Beliefs</h3>
              <p className="text-base text-gray-600 mb-4">Regarding your current symptoms:</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="1. Physical activity might harm me">
                  <div className="flex flex-wrap gap-4">
                    {FEAR_BELIEFS_SCALE.map((option) => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="activityHarm"
                          checked={formData.activityHarm === option.value}
                          onChange={() => setFormData(prev => ({ ...prev, activityHarm: option.value }))}
                          className="w-5 h-5"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </FormField>

                <FormField label="2. I shouldn't do activities that might make pain worse">
                  <div className="flex flex-wrap gap-4">
                    {FEAR_BELIEFS_SCALE.map((option) => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="activitiesWorse"
                          checked={formData.activitiesWorse === option.value}
                          onChange={() => setFormData(prev => ({ ...prev, activitiesWorse: option.value }))}
                          className="w-5 h-5"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </FormField>

                <FormField label="3. My pain was caused by my work or accident at work">
                  <div className="flex flex-wrap gap-4">
                    {FEAR_BELIEFS_SCALE.map((option) => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="workCaused"
                          checked={formData.workCaused === option.value}
                          onChange={() => setFormData(prev => ({ ...prev, workCaused: option.value }))}
                          className="w-5 h-5"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </FormField>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/medical-history')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                {hasTriggers ? 'Continue to Specialized Care' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

