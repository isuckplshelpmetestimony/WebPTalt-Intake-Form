'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'

const PHQ2_QUESTIONS = [
  "Over the past 2 weeks, have you had little interest or pleasure in doing things?",
  "Over the past 2 weeks, have you felt down, depressed, or hopeless?",
]

const PHQ9_QUESTIONS = [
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

const RESPONSE_OPTIONS = [
  { value: 'not_at_all', label: 'Not at all' },
  { value: 'several_days', label: 'Several days' },
  { value: 'more_than_half', label: 'More than half the days' },
  { value: 'nearly_every_day', label: 'Nearly every day' },
]

export default function DepressionScreeningPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    phq2_q1: '',
    phq2_q2: '',
    phq9: {} as Record<number, string>,
    showPHQ9: false,
    phq9Declined: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('bookingData')
    if (!saved) {
      router.push('/booking/contact')
      return
    }

    const savedScreening = sessionStorage.getItem('bookingDepressionScreening')
    if (savedScreening) {
      setFormData(JSON.parse(savedScreening))
    }

    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [router])

  // Calculate PHQ-2 score and determine if we should show PHQ-9 expansion prompt
  const calculatePHQ2Score = () => {
    const scores: Record<string, number> = {
      'not_at_all': 0,
      'several_days': 1,
      'more_than_half': 2,
      'nearly_every_day': 3,
    }
    const score1 = scores[formData.phq2_q1] || 0
    const score2 = scores[formData.phq2_q2] || 0
    return score1 + score2
  }

  const phq2Score = calculatePHQ2Score()
  const shouldShowPHQ9Prompt = phq2Score >= 3 && !formData.showPHQ9 && !formData.phq9Declined
  const shouldShowPHQ9Questions = formData.showPHQ9 && !formData.phq9Declined

  const handlePHQ9Continue = () => {
    setFormData(prev => ({ ...prev, showPHQ9: true, phq9Declined: false }))
  }

  const handlePHQ9Skip = () => {
    setFormData(prev => ({ ...prev, showPHQ9: false, phq9Declined: true }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    sessionStorage.setItem('bookingDepressionScreening', JSON.stringify(formData))
    router.push('/booking/other-screenings')
  }

  const totalSteps = hasTriggers ? 13 : 12
  const currentStep = 8

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">How You're Feeling</h2>
          <p className="text-lg text-gray-600 mb-2">Over the past 2 weeks...</p>
          <div className="border-b border-cairos-border pb-4 mb-8"></div>

          <form onSubmit={handleSubmit}>
            {/* PHQ-2 Questions */}
            <div className="space-y-6 mb-8">
              {PHQ2_QUESTIONS.map((question, index) => (
                <FormField key={index} label={question}>
                  <div className="flex flex-wrap gap-4">
                    {RESPONSE_OPTIONS.map(option => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name={`phq2_q${index + 1}`}
                          checked={formData[`phq2_q${index + 1}` as keyof typeof formData] === option.value}
                          onChange={() => setFormData(prev => ({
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

            {/* PHQ-9 Expansion Prompt (conditional) */}
            {shouldShowPHQ9Prompt && (
              <div className="mb-8">
                <div className="card bg-blue-50 border border-blue-200 p-6 mb-6">
                  <h3 className="text-xl font-semibold mb-2">A few more questions will help us support you</h3>
                  <p className="text-gray-700 mb-4">(7 questions, ~2 minutes)</p>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={handlePHQ9Continue}
                      className="btn-primary flex-1"
                    >
                      Continue Mental Health Screening
                    </button>
                    <button
                      type="button"
                      onClick={handlePHQ9Skip}
                      className="btn-secondary flex-1"
                    >
                      Skip - I'll discuss with therapist
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PHQ-9 Questions (if expanded) */}
            {shouldShowPHQ9Questions && (
              <div className="space-y-6 mb-8">
                <div className="border-t border-cairos-border pt-6">
                  <h3 className="text-xl font-semibold mb-6">Additional Questions</h3>
                  {PHQ9_QUESTIONS.slice(2).map((question, index) => (
                    <FormField key={index} label={question}>
                      <div className="flex flex-wrap gap-4">
                        {RESPONSE_OPTIONS.map(option => (
                          <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={`phq9_q${index + 3}`}
                              checked={formData.phq9[index + 3] === option.value}
                              onChange={() => setFormData(prev => ({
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

