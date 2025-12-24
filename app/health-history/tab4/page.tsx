'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import TabNavigation from '@/components/TabNavigation'
import FormField from '@/components/FormField'

export default function Tab4Page() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    functionalGoals: '',
    additionalInfo: '',
  })
  const [showPreVisitReminder, setShowPreVisitReminder] = useState(false)
  const [lastSave, setLastSave] = useState<Date | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }, [router])

  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem('healthHistoryTab4', JSON.stringify(formData))
      setLastSave(new Date())
    }, 30000)

    return () => clearTimeout(timer)
  }, [formData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required field
    const newErrors: Record<string, string> = {}
    if (!formData.functionalGoals.trim()) {
      newErrors.functionalGoals = 'Functional goals are required'
    }
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    sessionStorage.setItem('healthHistoryTab4', JSON.stringify(formData))
    sessionStorage.setItem('tab4Complete', 'true')
    
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }

  const tabs = [
    { id: 'tab1', label: 'About Your Symptoms', status: 'complete' as const },
    { id: 'tab2', label: 'Your Health Background', status: 'complete' as const },
    { id: 'tab3', label: 'Safety Check', status: 'complete' as const },
    { id: 'tab4', label: 'Your Goals', status: 'active' as const },
    ...(hasTriggers ? [{ id: 'tab5', label: 'Specialized Care', status: 'pending' as const }] : [])
  ]

  const progress = hasTriggers ? 80 : 100

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <TabNavigation 
            tabs={tabs} 
            currentTab="tab4" 
            onTabClick={(tabId) => {
              if (tabId === 'tab1') router.push('/health-history/tab1')
              if (tabId === 'tab2') router.push('/health-history/tab2')
              if (tabId === 'tab3') router.push('/health-history/tab3')
              if (tabId === 'tab5') router.push('/health-history/tab5')
            }} 
            progress={progress} 
          />
          
          <h2 className="text-3xl font-bold mb-2">Your Goals</h2>
          <p className="text-lg text-gray-600 mb-8">(~2 min)</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Functional Goals */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Functional Goals</h3>
              <div className="border-t border-cairos-border pt-6">
                <FormField 
                  label="What do you want to be able to do again?" 
                  required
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

            {/* Section 2: Additional Information */}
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

            {/* Section 3: Pre-Visit Reminder */}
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

            {lastSave && (
              <div className="text-sm text-cairos-success mb-4 flex items-center gap-1">
                <span>✓</span>
                <span>Saved {Math.floor((Date.now() - lastSave.getTime()) / 1000)} seconds ago</span>
              </div>
            )}

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/health-history/tab3')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                {hasTriggers ? 'Continue to Specialized Care' : 'Review & Submit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

