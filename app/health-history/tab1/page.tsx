'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import TabNavigation from '@/components/TabNavigation'
import FormField from '@/components/FormField'

const PAIN_QUALITIES = [
  'Sharp pain', 'Dull ache', 'Burning', 'Radiating to other areas',
  'Numbness/tingling', 'Stiffness', 'Weakness', 'Swelling'
]

const PAIN_TIMING = [
  'Morning (when I wake up)', 'After activity', 'Evening', 
  'During rest', 'Night (wakes me from sleep)', 'No pattern'
]

const AGGRAVATING_FACTORS = [
  'Movement/activity', 'Reaching overhead', 'Sitting', 'Bending forward',
  'Standing', 'Lifting', 'Lying on affected side'
]

const EASING_FACTORS = [
  'Rest', 'Ice', 'Heat', 'Movement/stretching', 
  'Pain medication', 'Specific positions'
]

export default function Tab1Page() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    currentIntensity: 5,
    worstIntensity: 8,
    bestIntensity: 2,
    painQualities: [] as string[],
    radiatingLocation: '',
    isRadiating: false,
    painTiming: [] as string[],
    isConstant: false,
    movementEffect: '',
    aggravatingFactors: [] as string[],
    otherAggravating: '',
    easingFactors: [] as string[],
    otherEasing: '',
    activityBeforeOnset: '',
    symptomDuration: '',
  })
  const [showRadiating, setShowRadiating] = useState(false)
  const [lastSave, setLastSave] = useState<Date | null>(null)
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('healthHistoryTab1')
    if (saved) {
      setFormData(JSON.parse(saved))
    }
    
    // Check for triggers to conditionally show Tab 5
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem('healthHistoryTab1', JSON.stringify(formData))
      setLastSave(new Date())
    }, 30000) // Auto-save every 30 seconds

    return () => clearTimeout(timer)
  }, [formData])

  const toggleArrayItem = (array: string[], item: string, setter: (arr: string[]) => void) => {
    setter(array.includes(item) ? array.filter(i => i !== item) : [...array, item])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sessionStorage.setItem('healthHistoryTab1', JSON.stringify(formData))
    sessionStorage.setItem('tab1Complete', 'true')
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }

  const tabs = [
    { id: 'tab1', label: 'About Your Symptoms', status: 'active' as const },
    { id: 'tab2', label: 'Your Health Background', status: 'pending' as const },
    { id: 'tab3', label: 'Safety Check', status: 'pending' as const },
    { id: 'tab4', label: 'Your Goals', status: 'pending' as const },
    ...(hasTriggers ? [{ id: 'tab5', label: 'Specialized Care', status: 'pending' as const }] : [])
  ]

  const progress = hasTriggers ? 20 : 25

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <TabNavigation 
            tabs={tabs} 
            currentTab="tab1" 
            onTabClick={(tabId) => {
              if (tabId === 'tab2') router.push('/health-history/tab2')
              if (tabId === 'tab3') router.push('/health-history/tab3')
              if (tabId === 'tab4') router.push('/health-history/tab4')
              if (tabId === 'tab5') router.push('/health-history/tab5')
            }} 
            progress={progress} 
          />
          
          <h2 className="text-3xl font-bold mb-2">About Your Symptoms</h2>
          <p className="text-lg text-gray-600 mb-8">(~4 min)</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Symptom Intensity */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Symptom Intensity</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="Current symptom level" required>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">No pain</span>
                      <span className="text-sm font-medium text-gray-600">Severe pain</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={formData.currentIntensity}
                      onChange={(e) => setFormData(prev => ({ ...prev, currentIntensity: parseInt(e.target.value) }))}
                      className="w-full h-3 bg-cairos-border rounded-lg appearance-none cursor-pointer accent-cairos-primary"
                    />
                    <p className="text-center mt-2 font-medium">Currently: {formData.currentIntensity}/10</p>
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
                    <p className="text-center mt-2 font-medium">Worst: {formData.worstIntensity}/10</p>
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
                    <p className="text-center mt-2 font-medium">Best: {formData.bestIntensity}/10</p>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section 2: Symptom Description */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Symptom Description</h3>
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

                {formData.painQualities.includes('Radiating to other areas') && (
                  <div className="card bg-yellow-50 border border-yellow-200 mb-4 animate-in slide-in-from-top-2">
                    <p className="font-semibold mb-2">⚠️ You selected: 'Radiating to other areas'</p>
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
                      value={formData.currentIntensity}
                      onChange={(e) => setFormData(prev => ({ ...prev, currentIntensity: parseInt(e.target.value) }))}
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
                    <p className="text-center mt-2 font-medium">Currently: {formData.currentIntensity}/10</p>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section 3: Symptom Behavior */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Symptom Behavior</h3>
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
                        name="constant"
                        checked={formData.isConstant}
                        onChange={() => setFormData(prev => ({ ...prev, isConstant: true }))}
                        className="w-5 h-5"
                      />
                      <span>Constant (always there)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="constant"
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
                        name="movement"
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
                        name="movement"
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
                        name="movement"
                        value="no-effect"
                        checked={formData.movementEffect === 'no-effect'}
                        onChange={(e) => setFormData(prev => ({ ...prev, movementEffect: e.target.value }))}
                        className="w-5 h-5"
                      />
                      <span>No effect</span>
                    </label>
                  </div>
                </FormField>
              </div>
            </div>

            {/* Section 4: What Makes It Worse/Better */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">What Makes It Worse/Better</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="What makes it worse? (select all)">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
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
                  <input
                    type="text"
                    value={formData.otherAggravating}
                    onChange={(e) => setFormData(prev => ({ ...prev, otherAggravating: e.target.value }))}
                    className="input-field"
                    placeholder="Other:"
                  />
                </FormField>

                <FormField label="What makes it better? (select all)">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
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
                  <input
                    type="text"
                    value={formData.otherEasing}
                    onChange={(e) => setFormData(prev => ({ ...prev, otherEasing: e.target.value }))}
                    className="input-field"
                    placeholder="Other:"
                  />
                </FormField>
              </div>
            </div>

            {/* Section 5: Activity Tolerance */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Activity Tolerance</h3>
              <div className="border-t border-cairos-border pt-6">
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
                    <option value="5-15">5-15 minutes</option>
                    <option value="15-30">15-30 minutes</option>
                    <option value="30-60">30-60 minutes</option>
                    <option value="1-2">1-2 hours</option>
                    <option value="2-plus">2+ hours</option>
                  </select>
                </FormField>

                <FormField label="Once symptoms start, how long do they last?">
                  <select
                    value={formData.symptomDuration}
                    onChange={(e) => setFormData(prev => ({ ...prev, symptomDuration: e.target.value }))}
                    className="input-field"
                  >
                    <option value="">Select...</option>
                    <option value="less-15">Less than 15 minutes</option>
                    <option value="15-30">15-30 minutes</option>
                    <option value="30-60">30-60 minutes</option>
                    <option value="1-4">1-4 hours</option>
                    <option value="4-plus">4+ hours</option>
                    <option value="all-day">All day</option>
                  </select>
                </FormField>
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
                onClick={() => router.push('/health-history')}
                className="btn-secondary flex-1"
              >
                ← Back to Tabs
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Save & Continue to Health Background
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

