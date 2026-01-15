'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import QuickSelectButtons from '@/components/QuickSelectButtons'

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

const PHQ2_QUESTIONS_DEPRESSION = [
  "Over the past 2 weeks, have you had little interest or pleasure in doing things?",
  "Over the past 2 weeks, have you felt down, depressed, or hopeless?",
]

const PHQ9_QUESTIONS_DEPRESSION = [
  "Over the past 2 weeks, how often have you been bothered by little interest or pleasure in doing things?",
  "Over the past 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?",
  "Over the past 2 weeks, how often have you been bothered by trouble falling or staying asleep, or sleeping too much?",
  "Over the past 2 weeks, how often have you been bothered by feeling tired or having little energy?",
  "Over the past 2 weeks, how often have you been bothered by poor appetite or overeating?",
  "Over the past 2 weeks, how often have you been bothered by feeling bad about yourself or that you are a failure or have let yourself or your family down?",
  "Over the past 2 weeks, how often have you been bothered by trouble concentrating on things, such as reading the newspaper or watching television?",
  "Over the past 2 weeks, how often have you been bothered by moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual?",
  "Over the past 2 weeks, how often have you been bothered by thoughts that you would be better off dead, or of hurting yourself?",
]

const RESPONSE_OPTIONS_DEPRESSION = [
  { value: 'not_at_all', label: 'Not at all' },
  { value: 'several_days', label: 'Several days' },
  { value: 'more_than_half', label: 'More than half the days' },
  { value: 'nearly_every_day', label: 'Nearly every day' },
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
  const [goalsData, setGoalsData] = useState({
    // Functional Activities
    difficultActivities: [] as string[],
    activityStatuses: {} as Record<string, { status: string; isGoal: boolean; level: string }>,
    restrictions: [] as string[],
    lastDateWorked: '',
    // Functional Goals
    functionalLimitations: [] as string[],
    functionalGoals: [] as string[],
    additionalInfo: [] as string[],
  })
  const [depressionData, setDepressionData] = useState({
    phq2_q1: '',
    phq2_q2: '',
    phq9: {} as Record<number, string>,
    showPHQ9: false,
    phq9Declined: false,
  })
  const [showPreVisitReminder, setShowPreVisitReminder] = useState(false)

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

    const savedGoals = sessionStorage.getItem('bookingGoals')
    if (savedGoals) {
      const parsed = JSON.parse(savedGoals)
      setGoalsData({
        ...parsed,
        restrictions: Array.isArray(parsed.restrictions)
          ? parsed.restrictions
          : parsed.restrictions
            ? [parsed.restrictions]
            : [],
        functionalLimitations: Array.isArray(parsed.functionalLimitations)
          ? parsed.functionalLimitations
          : parsed.functionalLimitations
            ? [parsed.functionalLimitations]
            : [],
        functionalGoals: Array.isArray(parsed.functionalGoals)
          ? parsed.functionalGoals
          : parsed.functionalGoals
            ? [parsed.functionalGoals]
            : [],
        additionalInfo: Array.isArray(parsed.additionalInfo)
          ? parsed.additionalInfo
          : parsed.additionalInfo
            ? [parsed.additionalInfo]
            : [],
      })
    }

    const savedDepression = sessionStorage.getItem('bookingDepressionScreening')
    if (savedDepression) {
      setDepressionData(JSON.parse(savedDepression))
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

  // Calculate PHQ-2 score for depression screening
  const calculatePHQ2Score = () => {
    const scores: Record<string, number> = {
      'not_at_all': 0,
      'several_days': 1,
      'more_than_half': 2,
      'nearly_every_day': 3,
    }
    const score1 = scores[depressionData.phq2_q1] || 0
    const score2 = scores[depressionData.phq2_q2] || 0
    return score1 + score2
  }

  const phq2Score = calculatePHQ2Score()
  const shouldShowPHQ9Prompt = phq2Score >= 3 && !depressionData.showPHQ9 && !depressionData.phq9Declined
  const shouldShowPHQ9Questions = depressionData.showPHQ9 && !depressionData.phq9Declined

  const RESTRICTION_OPTIONS = [
    'No lifting more than 10 lbs',
    'No lifting more than 20 lbs',
    'No overhead lifting',
    'No bending or twisting at the waist',
    'No impact activities (running/jumping)',
    'No high-intensity exercise',
    'No driving',
    'No work duties involving heavy labor',
    'Use brace/sling when out of the house',
    'Other restrictions (will discuss with therapist)',
  ]

  const FUNCTIONAL_LIMITATION_OPTIONS = [
    "Can't lift groceries or heavy items",
    "Can't walk more than 10 minutes",
    "Can't sleep on my side/back/stomach",
    "Can't reach overhead",
    "Can't bend down or squat",
    "Can't climb stairs",
    "Can't sit for long periods",
    "Can't stand for long periods",
    "Can't drive comfortably",
    "Can't do household chores",
    "Can't exercise or be active",
    "Other limitations (will discuss with therapist)",
  ]

  const FUNCTIONAL_GOAL_OPTIONS = [
    'Play with grandkids',
    'Return to running/jogging',
    'Garden without pain',
    'Get back to work',
    'Sleep comfortably',
    'Walk without pain',
    'Lift groceries easily',
    'Exercise regularly',
    'Climb stairs without difficulty',
    'Drive without pain',
    'Do household chores',
    'Return to sports/activities',
    'Other goals (will discuss with therapist)',
  ]

  const ADDITIONAL_INFO_OPTIONS = [
    'I have questions about my condition',
    'I want to understand my treatment plan',
    'I have concerns about pain management',
    'I need help with home exercises',
    'I have insurance or billing questions',
    'I need accommodations for my visit',
    'I have previous PT experience to share',
    'Other concerns (will discuss with therapist)',
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sessionStorage.setItem('bookingSafetyCheck', JSON.stringify(formData))
    sessionStorage.setItem('bookingGoals', JSON.stringify(goalsData))
    sessionStorage.setItem('bookingDepressionScreening', JSON.stringify(depressionData))
    
    // Navigate based on triggers
    if (hasTriggers) {
      router.push('/booking/specialized-care')
    } else {
      router.push('/booking/other-screenings')
    }
  }

  // Calculate total steps: Contact+Insurance (1), Symptoms (2), Health Background+Medical History (3), Safety Check+Goals+Depression (4), Other Screenings+Occupation (5), Specialized Care+Consent+Review (6), Confirmation (7)
  const totalSteps = 7
  const currentStep = 4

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

            {/* Section D: Goals */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Your Goals</h3>
              <p className="text-lg text-gray-600 mb-4">(~2 min)</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {/* Functional Activities */}
                <div className="mb-6">
                  <h4 className="text-xl font-semibold mb-4">Daily Activities</h4>
                  <FormField label="Which activities are hard for you right now? (select all that apply)">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {['Walking', 'Stairs', 'Running', 'Sit to stand', 'Sitting', 'Squats', 'Lifting', 'Reaching', 'Other'].map((activity) => (
                        <label key={activity} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                          <input
                            type="checkbox"
                            checked={goalsData.difficultActivities.includes(activity)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setGoalsData(prev => ({
                                  ...prev,
                                  difficultActivities: [...prev.difficultActivities, activity],
                                  activityStatuses: {
                                    ...prev.activityStatuses,
                                    [activity]: { status: '', isGoal: false, level: 'current' }
                                  }
                                }))
                              } else {
                                setGoalsData(prev => {
                                  const newStatuses = { ...prev.activityStatuses }
                                  delete newStatuses[activity]
                                  return {
                                    ...prev,
                                    difficultActivities: prev.difficultActivities.filter(a => a !== activity),
                                    activityStatuses: newStatuses
                                  }
                                })
                              }
                            }}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{activity}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>

                  {goalsData.difficultActivities.map((activity) => (
                    <div key={activity} className="card bg-gray-50 p-4 space-y-4 mt-4">
                      <h5 className="font-semibold">{activity}</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Status">
                          <select
                            value={goalsData.activityStatuses[activity]?.status || ''}
                            onChange={(e) => setGoalsData(prev => ({
                              ...prev,
                              activityStatuses: {
                                ...prev.activityStatuses,
                                [activity]: {
                                  ...prev.activityStatuses[activity],
                                  status: e.target.value,
                                  isGoal: prev.activityStatuses[activity]?.isGoal || false,
                                  level: prev.activityStatuses[activity]?.level || 'current'
                                }
                              }
                            }))}
                            className="input-field"
                          >
                            <option value="">Select...</option>
                            <option value="no_problem">No problem</option>
                            <option value="little_difficult">A little difficult</option>
                            <option value="moderately_difficult">Moderately difficult</option>
                            <option value="very_difficult">Very difficult</option>
                            <option value="cant_do">Can't do this</option>
                          </select>
                        </FormField>
                        
                        <div className="space-y-3">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={goalsData.activityStatuses[activity]?.isGoal || false}
                              onChange={(e) => setGoalsData(prev => ({
                                ...prev,
                                activityStatuses: {
                                  ...prev.activityStatuses,
                                  [activity]: {
                                    ...prev.activityStatuses[activity],
                                    isGoal: e.target.checked,
                                    level: e.target.checked ? prev.activityStatuses[activity]?.level || 'current' : 'current',
                                    status: prev.activityStatuses[activity]?.status || ''
                                  }
                                }
                              }))}
                              className="w-5 h-5 rounded border-2 border-cairos-border"
                            />
                            <span className="text-sm">This is a goal for me</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}

                  <FormField label="Has your doctor told you to avoid any activities? (select all that apply)">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {RESTRICTION_OPTIONS.map(option => (
                        <label 
                          key={option}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={goalsData.restrictions.includes(option)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setGoalsData(prev => ({
                                ...prev,
                                restrictions: checked
                                  ? [...prev.restrictions, option]
                                  : prev.restrictions.filter(o => o !== option),
                              }))
                            }}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="When did you last work?">
                    <QuickSelectButtons
                      options={[
                        { value: 'today', label: 'Today' },
                        { value: 'this_week', label: 'This week' },
                        { value: 'this_month', label: 'This month' },
                        { value: 'longer_ago', label: 'Longer ago' },
                      ]}
                      selected={goalsData.lastDateWorked}
                      onChange={(value) => setGoalsData(prev => ({ ...prev, lastDateWorked: value }))}
                    />
                  </FormField>
                </div>

                {/* Functional Goals */}
                <div className="mb-6">
                  <h4 className="text-xl font-semibold mb-4">Functional Goals</h4>
                  <FormField label="What can't you do because of this problem? (select all that apply)">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {FUNCTIONAL_LIMITATION_OPTIONS.map(option => (
                        <label 
                          key={option}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={goalsData.functionalLimitations.includes(option)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setGoalsData(prev => ({
                                ...prev,
                                functionalLimitations: checked
                                  ? [...prev.functionalLimitations, option]
                                  : prev.functionalLimitations.filter(o => o !== option),
                              }))
                            }}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="What do you want to be able to do again? (select all that apply)">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {FUNCTIONAL_GOAL_OPTIONS.map(option => (
                        <label 
                          key={option}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={goalsData.functionalGoals.includes(option)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setGoalsData(prev => ({
                                ...prev,
                                functionalGoals: checked
                                  ? [...prev.functionalGoals, option]
                                  : prev.functionalGoals.filter(o => o !== option),
                              }))
                            }}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                </div>

                {/* Additional Information */}
                <div className="mb-6">
                  <h4 className="text-xl font-semibold mb-4">Additional Information</h4>
                  <FormField label="Anything else we should know? (optional, select all that apply)">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {ADDITIONAL_INFO_OPTIONS.map(option => (
                        <label 
                          key={option}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={goalsData.additionalInfo.includes(option)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setGoalsData(prev => ({
                                ...prev,
                                additionalInfo: checked
                                  ? [...prev.additionalInfo, option]
                                  : prev.additionalInfo.filter(o => o !== option),
                              }))
                            }}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                </div>
              </div>
            </div>

            {/* Section E: Depression Screening */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">How You're Feeling</h3>
              <p className="text-lg text-gray-600 mb-2">Over the past 2 weeks...</p>
              <div className="border-b border-cairos-border pb-4 mb-6"></div>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {/* PHQ-2 Questions */}
                <div className="space-y-6 mb-8">
                  {PHQ2_QUESTIONS_DEPRESSION.map((question, index) => (
                    <FormField key={index} label={question}>
                      <div className="flex flex-wrap gap-4">
                        {RESPONSE_OPTIONS_DEPRESSION.map(option => (
                          <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={`phq2_q${index + 1}`}
                              checked={depressionData[`phq2_q${index + 1}` as keyof typeof depressionData] === option.value}
                              onChange={() => setDepressionData(prev => ({
                                ...prev,
                                [`phq2_q${index + 1}`]: option.value
                              } as any))}
                              className="w-5 h-5"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </FormField>
                  ))}
                </div>

                {/* PHQ-9 Expansion Prompt */}
                {shouldShowPHQ9Prompt && (
                  <div className="mb-8">
                    <div className="card bg-blue-50 border border-blue-200 p-6 mb-6">
                      <h4 className="text-xl font-semibold mb-2">A few more questions will help us support you</h4>
                      <p className="text-gray-700 mb-4">(7 questions, ~2 minutes)</p>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => setDepressionData(prev => ({ ...prev, showPHQ9: true, phq9Declined: false }))}
                          className="btn-primary flex-1"
                        >
                          Continue Mental Health Screening
                        </button>
                        <button
                          type="button"
                          onClick={() => setDepressionData(prev => ({ ...prev, showPHQ9: false, phq9Declined: true }))}
                          className="btn-secondary flex-1"
                        >
                          Skip - I'll discuss with therapist
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* PHQ-9 Questions */}
                {shouldShowPHQ9Questions && (
                  <div className="space-y-6 mb-8">
                    <div className="border-t border-cairos-border pt-6">
                      <h4 className="text-xl font-semibold mb-6">Additional Questions</h4>
                      {PHQ9_QUESTIONS_DEPRESSION.slice(2).map((question, index) => (
                        <FormField key={index} label={question}>
                          <div className="flex flex-wrap gap-4">
                            {RESPONSE_OPTIONS_DEPRESSION.map(option => (
                              <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`phq9_q${index + 3}`}
                                  checked={depressionData.phq9[index + 3] === option.value}
                                  onChange={() => setDepressionData(prev => ({
                                    ...prev,
                                    phq9: {
                                      ...prev.phq9,
                                      [index + 3]: option.value
                                    }
                                  }))}
                                  className="w-5 h-5"
                                />
                                <span>{option.label}</span>
                              </label>
                            ))}
                          </div>
                        </FormField>
                      ))}
                    </div>
                  </div>
                )}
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
                {hasTriggers ? 'Continue to Specialized Care' : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

