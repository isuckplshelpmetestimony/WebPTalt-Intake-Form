'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import QuickSelectButtons from '@/components/QuickSelectButtons'

export default function GoalsPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    // Functional Activities
    difficultActivities: [] as string[],
    activityStatuses: {} as Record<string, { status: string; isGoal: boolean; level: string }>,
    restrictions: '',
    lastDateWorked: '',
    // Functional Goals
    functionalLimitations: '',
    functionalGoals: '',
    additionalInfo: '',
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
    
    // Navigate to depression screening
    router.push('/booking/depression-screening')
  }

  // Calculate total steps: Contact (1), Insurance (2), Symptoms (3), Health Background (4), Medical History (5), Safety Check (6), Goals (7), Depression Screening (8), Other Screenings (9), Occupation & Treatments (10), Specialized Care (11 if triggers), Review (11/12), Confirmation (12/13)
  const totalSteps = hasTriggers ? 13 : 12
  const currentStep = 7

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">Your Goals</h2>
          <p className="text-lg text-gray-600 mb-8">(~2 min)</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Functional Activities */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Daily Activities</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="Which activities are hard for you right now? (select all that apply)">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {['Walking', 'Stairs', 'Running', 'Sit to stand', 'Sitting', 'Squats', 'Lifting', 'Reaching', 'Other'].map((activity) => (
                      <label key={activity} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={formData.difficultActivities.includes(activity)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                difficultActivities: [...prev.difficultActivities, activity],
                                activityStatuses: {
                                  ...prev.activityStatuses,
                                  [activity]: { status: '', isGoal: false, level: 'current' }
                                }
                              }))
                            } else {
                              setFormData(prev => {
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

                {/* Show status fields for selected activities */}
                {formData.difficultActivities.map((activity) => (
                  <div key={activity} className="card bg-gray-50 p-4 space-y-4">
                    <h4 className="font-semibold">{activity}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField label="Status">
                        <select
                          value={formData.activityStatuses[activity]?.status || ''}
                          onChange={(e) => setFormData(prev => ({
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
                            checked={formData.activityStatuses[activity]?.isGoal || false}
                            onChange={(e) => setFormData(prev => ({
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
                        
                        {formData.activityStatuses[activity]?.isGoal && (
                          <FormField label="Level">
                            <select
                              value={formData.activityStatuses[activity]?.level || 'current'}
                              onChange={(e) => setFormData(prev => ({
                                ...prev,
                                activityStatuses: {
                                  ...prev.activityStatuses,
                                  [activity]: {
                                    ...prev.activityStatuses[activity],
                                    level: e.target.value,
                                    isGoal: true,
                                    status: prev.activityStatuses[activity]?.status || ''
                                  }
                                }
                              }))}
                              className="input-field"
                            >
                              <option value="current">Current</option>
                              <option value="goal">Goal</option>
                            </select>
                          </FormField>
                        )}
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setFormData(prev => {
                        const newStatuses = { ...prev.activityStatuses }
                        delete newStatuses[activity]
                        return {
                          ...prev,
                          difficultActivities: prev.difficultActivities.filter(a => a !== activity),
                          activityStatuses: newStatuses
                        }
                      })}
                      className="text-cairos-alert text-sm hover:underline"
                    >
                      Remove activity
                    </button>
                  </div>
                ))}

                <FormField label="Has your doctor told you to avoid any activities?">
                  <textarea
                    value={formData.restrictions}
                    onChange={(e) => setFormData(prev => ({ ...prev, restrictions: e.target.value }))}
                    placeholder="Enter any restrictions your doctor has given you..."
                    className="input-field min-h-[80px]"
                    maxLength={500}
                  />
                </FormField>

                <FormField label="When did you last work?">
                  <QuickSelectButtons
                    options={[
                      { value: 'today', label: 'Today' },
                      { value: 'this_week', label: 'This week' },
                      { value: 'this_month', label: 'This month' },
                      { value: 'longer_ago', label: 'Longer ago' },
                    ]}
                    selected={formData.lastDateWorked}
                    onChange={(value) => setFormData(prev => ({ ...prev, lastDateWorked: value }))}
                  />
                </FormField>
              </div>
            </div>

            {/* Section 2: Functional Goals */}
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

            {/* Section 3: Additional Information */}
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

            {/* Section 4: Pre-Visit Reminder */}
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

