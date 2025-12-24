'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import TabNavigation from '@/components/TabNavigation'
import FormField from '@/components/FormField'

const CANCER_TREATMENTS = [
  'Surgery',
  'Chemotherapy',
  'Radiation therapy',
  'Immunotherapy',
  'Hormone therapy',
  'Still in treatment'
]

const SWELLING_LIMBS = [
  'Right arm',
  'Left arm',
  'Right leg',
  'Left leg'
]

const PELVIC_FLOOR_SYMPTOMS = [
  'Urinary urgency (sudden strong urge)',
  'Urinary frequency (>8 times/day)',
  'Leaking with cough/sneeze/exercise',
  'Difficulty emptying bladder',
  'Constipation or straining',
  'Pelvic pain or pressure',
  'Pain with intercourse',
  'Feeling of bulge/"something coming down"',
  'None of the above'
]

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const YEARS = Array.from({ length: 80 }, (_, i) => new Date().getFullYear() - i)

export default function Tab5Page() {
  const router = useRouter()
  const [triggers, setTriggers] = useState<{
    lymphedema?: boolean
    pelvicFloor?: boolean
    age65Plus?: boolean
  }>({})
  const [formData, setFormData] = useState({
    // Lymphedema module
    cancerType: '',
    diagnosedMonth: '',
    diagnosedYear: '',
    treatments: [] as string[],
    lymphNodesRemoved: null as boolean | null,
    lymphNodesDetails: '',
    swelling: null as boolean | null,
    swellingLimbs: [] as string[],
    swellingStart: '',
    compressionGarments: null as boolean | null,
    garmentDetails: '',
    priorLymphedemaPT: null as boolean | null,
    infections: null as boolean | null,
    infectionDetails: '',
    
    // Pelvic Floor module
    pelvicSymptoms: [] as string[],
    interestedInPelvicPT: null as string | null,
    
    // Medicare Screening
    sdohExpanded: false,
    elderAbuseExpanded: false,
    fallRiskExpanded: false,
    // SDOH questions
    transportation: '',
    foodSecurity: '',
    housing: '',
    utilities: '',
    medicationsAccess: '',
    loneliness: '',
    safety: '',
    literacy: '',
    workStatus: '',
    caregiving: '',
    childcare: '',
    // Elder abuse
    elderAbuse_q1: '',
    elderAbuse_q2: '',
    elderAbuse_q3: '',
    // Fall risk
    fallRisk_q1: '',
    fallRisk_q2: '',
    fallRisk_q3: '',
  })
  const [lastSave, setLastSave] = useState<Date | null>(null)
  const [expandedModules, setExpandedModules] = useState<{
    lymphedema: boolean
    pelvicFloor: boolean
    medicare: boolean
  }>({
    lymphedema: false,
    pelvicFloor: false,
    medicare: false,
  })

  useEffect(() => {
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }, [router])

  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem('healthHistoryTab5', JSON.stringify(formData))
      setLastSave(new Date())
    }, 30000)

    return () => clearTimeout(timer)
  }, [formData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }

  const toggleModule = (module: keyof typeof expandedModules) => {
    setExpandedModules(prev => ({ ...prev, [module]: !prev[module] }))
  }

  const tabs = [
    { id: 'tab1', label: 'About Your Symptoms', status: 'complete' as const },
    { id: 'tab2', label: 'Your Health Background', status: 'complete' as const },
    { id: 'tab3', label: 'Safety Check', status: 'complete' as const },
    { id: 'tab4', label: 'Your Goals', status: 'complete' as const },
    { id: 'tab5', label: 'Specialized Care', status: 'active' as const },
  ]

  const progress = 100

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <TabNavigation 
            tabs={tabs} 
            currentTab="tab5" 
            onTabClick={(tabId) => {
              if (tabId === 'tab1') router.push('/health-history/tab1')
              if (tabId === 'tab2') router.push('/health-history/tab2')
              if (tabId === 'tab3') router.push('/health-history/tab3')
              if (tabId === 'tab4') router.push('/health-history/tab4')
            }} 
            progress={progress} 
          />
          
          <h2 className="text-3xl font-bold mb-2">Specialized Care</h2>
          <p className="text-lg text-gray-600 mb-8">(~8 min)</p>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 flex items-start gap-2">
              <span>ℹ️</span>
              <span>Based on your responses, these additional questions help us provide specialized care.</span>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Module A: Cancer Treatment History */}
            {triggers.lymphedema && (
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => toggleModule('lymphedema')}
                  className="w-full text-left flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                >
                  <span className="font-semibold text-lg">
                    {expandedModules.lymphedema ? '▼' : '▶'} Cancer Treatment History (4 minutes)
                  </span>
                </button>

                {expandedModules.lymphedema && (
                  <div className="card bg-white border border-cairos-border space-y-6">
                    <FormField label="What type of cancer?" required>
                      <input
                        type="text"
                        value={formData.cancerType}
                        onChange={(e) => setFormData(prev => ({ ...prev, cancerType: e.target.value }))}
                        className="input-field"
                        placeholder="e.g., Breast cancer, Lymphoma"
                      />
                    </FormField>

                    <FormField label="When were you diagnosed?">
                      <div className="grid grid-cols-2 gap-4">
                        <select
                          value={formData.diagnosedMonth}
                          onChange={(e) => setFormData(prev => ({ ...prev, diagnosedMonth: e.target.value }))}
                          className="input-field"
                        >
                          <option value="">Month</option>
                          {MONTHS.map(month => (
                            <option key={month} value={month}>{month}</option>
                          ))}
                        </select>
                        <select
                          value={formData.diagnosedYear}
                          onChange={(e) => setFormData(prev => ({ ...prev, diagnosedYear: e.target.value }))}
                          className="input-field"
                        >
                          <option value="">Year</option>
                          {YEARS.map(year => (
                            <option key={year} value={year.toString()}>{year}</option>
                          ))}
                        </select>
                      </div>
                    </FormField>

                    <FormField label="What treatments have you received? (select all)">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {CANCER_TREATMENTS.map(treatment => (
                          <label key={treatment} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={formData.treatments.includes(treatment)}
                              onChange={() => {
                                const newTreatments = formData.treatments.includes(treatment)
                                  ? formData.treatments.filter(t => t !== treatment)
                                  : [...formData.treatments, treatment]
                                setFormData(prev => ({ ...prev, treatments: newTreatments }))
                              }}
                              className="w-5 h-5 rounded border-2 border-cairos-border"
                            />
                            <span className="text-sm">{treatment}</span>
                          </label>
                        ))}
                      </div>
                    </FormField>

                    <FormField label="Were lymph nodes removed during surgery?">
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="lymphNodesRemoved"
                            checked={formData.lymphNodesRemoved === true}
                            onChange={() => setFormData(prev => ({ ...prev, lymphNodesRemoved: true }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="lymphNodesRemoved"
                            checked={formData.lymphNodesRemoved === false}
                            onChange={() => setFormData(prev => ({ ...prev, lymphNodesRemoved: false, lymphNodesDetails: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.lymphNodesRemoved === true && (
                        <input
                          type="text"
                          value={formData.lymphNodesDetails}
                          onChange={(e) => setFormData(prev => ({ ...prev, lymphNodesDetails: e.target.value }))}
                          className="input-field mt-3"
                          placeholder="Which area and how many?"
                        />
                      )}
                    </FormField>

                    <FormField label="Do you have swelling in any arm or leg?">
                      <div className="flex gap-4 mb-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="swelling"
                            checked={formData.swelling === true}
                            onChange={() => setFormData(prev => ({ ...prev, swelling: true }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="swelling"
                            checked={formData.swelling === false}
                            onChange={() => setFormData(prev => ({ ...prev, swelling: false, swellingLimbs: [], swellingStart: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.swelling === true && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium mb-2">Which limb(s)? (select all)</label>
                            <div className="grid grid-cols-2 gap-3">
                              {SWELLING_LIMBS.map(limb => (
                                <label key={limb} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                                  <input
                                    type="checkbox"
                                    checked={formData.swellingLimbs.includes(limb)}
                                    onChange={() => {
                                      const newLimbs = formData.swellingLimbs.includes(limb)
                                        ? formData.swellingLimbs.filter(l => l !== limb)
                                        : [...formData.swellingLimbs, limb]
                                      setFormData(prev => ({ ...prev, swellingLimbs: newLimbs }))
                                    }}
                                    className="w-5 h-5 rounded border-2 border-cairos-border"
                                  />
                                  <span className="text-sm">{limb}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <input
                            type="text"
                            value={formData.swellingStart}
                            onChange={(e) => setFormData(prev => ({ ...prev, swellingStart: e.target.value }))}
                            className="input-field"
                            placeholder="When did swelling start?"
                          />
                        </div>
                      )}
                    </FormField>

                    <FormField label="Do you wear compression garments?">
                      <div className="flex gap-4 mb-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="compressionGarments"
                            checked={formData.compressionGarments === true}
                            onChange={() => setFormData(prev => ({ ...prev, compressionGarments: true }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="compressionGarments"
                            checked={formData.compressionGarments === false}
                            onChange={() => setFormData(prev => ({ ...prev, compressionGarments: false, garmentDetails: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.compressionGarments === true && (
                        <input
                          type="text"
                          value={formData.garmentDetails}
                          onChange={(e) => setFormData(prev => ({ ...prev, garmentDetails: e.target.value }))}
                          className="input-field mt-3"
                          placeholder="What type and size?"
                        />
                      )}
                    </FormField>

                    <FormField label="Have you had PT for lymphedema before?">
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="priorLymphedemaPT"
                            checked={formData.priorLymphedemaPT === true}
                            onChange={() => setFormData(prev => ({ ...prev, priorLymphedemaPT: true }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="priorLymphedemaPT"
                            checked={formData.priorLymphedemaPT === false}
                            onChange={() => setFormData(prev => ({ ...prev, priorLymphedemaPT: false }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </FormField>

                    <FormField label="Have you had infections in the affected limb?">
                      <div className="flex gap-4 mb-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="infections"
                            checked={formData.infections === true}
                            onChange={() => setFormData(prev => ({ ...prev, infections: true }))}
                            className="w-5 h-5"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="infections"
                            checked={formData.infections === false}
                            onChange={() => setFormData(prev => ({ ...prev, infections: false, infectionDetails: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.infections === true && (
                        <input
                          type="text"
                          value={formData.infectionDetails}
                          onChange={(e) => setFormData(prev => ({ ...prev, infectionDetails: e.target.value }))}
                          className="input-field mt-3"
                          placeholder="How many times and when was the last one?"
                        />
                      )}
                    </FormField>
                  </div>
                )}
              </div>
            )}

            {/* Module B: Pelvic Floor Screening */}
            {triggers.pelvicFloor && (
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => toggleModule('pelvicFloor')}
                  className="w-full text-left flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                >
                  <span className="font-semibold text-lg">
                    {expandedModules.pelvicFloor ? '▼' : '▶'} Pelvic Floor Screening (2 minutes)
                  </span>
                </button>

                {expandedModules.pelvicFloor && (
                  <div className="card bg-white border border-cairos-border space-y-6">
                    <div>
                      <p className="text-base text-gray-700 mb-4">Common with back pain - helps determine if specialized care is needed</p>
                    </div>

                    <FormField label="Do you experience any of these? (select all)">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {PELVIC_FLOOR_SYMPTOMS.map(symptom => (
                          <label key={symptom} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={formData.pelvicSymptoms.includes(symptom)}
                              onChange={() => {
                                const newSymptoms = formData.pelvicSymptoms.includes(symptom)
                                  ? formData.pelvicSymptoms.filter(s => s !== symptom)
                                  : [...formData.pelvicSymptoms, symptom]
                                setFormData(prev => ({ ...prev, pelvicSymptoms: newSymptoms }))
                              }}
                              className="w-5 h-5 rounded border-2 border-cairos-border"
                            />
                            <span className="text-sm">{symptom}</span>
                          </label>
                        ))}
                      </div>
                    </FormField>

                    {formData.pelvicSymptoms.length > 0 && !formData.pelvicSymptoms.includes('None of the above') && (
                      <div className="card bg-yellow-50 border border-yellow-200">
                        <p className="font-semibold mb-2">⚠️ You selected: {formData.pelvicSymptoms[0]}</p>
                        <FormField label="Would you be interested in discussing pelvic floor physical therapy?">
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="interestedInPelvicPT"
                                value="yes"
                                checked={formData.interestedInPelvicPT === 'yes'}
                                onChange={(e) => setFormData(prev => ({ ...prev, interestedInPelvicPT: e.target.value }))}
                                className="w-5 h-5"
                              />
                              <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="interestedInPelvicPT"
                                value="no"
                                checked={formData.interestedInPelvicPT === 'no'}
                                onChange={(e) => setFormData(prev => ({ ...prev, interestedInPelvicPT: e.target.value }))}
                                className="w-5 h-5"
                              />
                              <span>No</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="interestedInPelvicPT"
                                value="not-sure"
                                checked={formData.interestedInPelvicPT === 'not-sure'}
                                onChange={(e) => setFormData(prev => ({ ...prev, interestedInPelvicPT: e.target.value }))}
                                className="w-5 h-5"
                              />
                              <span>Not sure</span>
                            </label>
                          </div>
                        </FormField>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Module C: Medicare Screening */}
            {triggers.age65Plus && (
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => toggleModule('medicare')}
                  className="w-full text-left flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                >
                  <span className="font-semibold text-lg">
                    {expandedModules.medicare ? '▼' : '▶'} Medicare Screening (3 minutes)
                  </span>
                </button>

                {expandedModules.medicare && (
                  <div className="card bg-white border border-cairos-border space-y-6">
                    <div>
                      <p className="text-base text-gray-700 mb-4">Required for Medicare patients (age 65+)</p>
                    </div>

                    {/* SDOH Sub-Accordion */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, sdohExpanded: !prev.sdohExpanded }))}
                        className="w-full text-left flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                      >
                        <span className="font-medium">
                          {formData.sdohExpanded ? '▼' : '▶'} Daily Life & Resources (11 questions)
                        </span>
                      </button>

                      {formData.sdohExpanded && (
                        <div className="space-y-4 pl-4">
                          <p className="text-sm text-gray-600 mb-4">Help us connect you with resources</p>
                          
                          <FormField label="Do you have difficulty getting to doctor's appointments due to lack of transportation?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="transportation"
                                  value="yes"
                                  checked={formData.transportation === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, transportation: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="transportation"
                                  value="no"
                                  checked={formData.transportation === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, transportation: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Within the past 12 months, have you worried that your food would run out before you got money to buy more?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="foodSecurity"
                                  value="yes"
                                  checked={formData.foodSecurity === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, foodSecurity: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="foodSecurity"
                                  value="no"
                                  checked={formData.foodSecurity === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, foodSecurity: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          {/* Additional SDOH questions would follow similar pattern */}
                          <FormField label="Are you afraid of losing your housing?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="housing"
                                  value="yes"
                                  checked={formData.housing === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, housing: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="housing"
                                  value="no"
                                  checked={formData.housing === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, housing: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Within the past 12 months, has the electric, gas, oil, or water company threatened to shut off your services?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="utilities"
                                  value="yes"
                                  checked={formData.utilities === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, utilities: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="utilities"
                                  value="no"
                                  checked={formData.utilities === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, utilities: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="In the past 12 months, have you been unable to get medications when needed because of cost?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="medicationsAccess"
                                  value="yes"
                                  checked={formData.medicationsAccess === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, medicationsAccess: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="medicationsAccess"
                                  value="no"
                                  checked={formData.medicationsAccess === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, medicationsAccess: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="How often do you feel lonely or isolated from others?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="loneliness"
                                  value="often"
                                  checked={formData.loneliness === 'often'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, loneliness: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Often</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="loneliness"
                                  value="sometimes"
                                  checked={formData.loneliness === 'sometimes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, loneliness: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Sometimes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="loneliness"
                                  value="rarely"
                                  checked={formData.loneliness === 'rarely'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, loneliness: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Rarely</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="loneliness"
                                  value="never"
                                  checked={formData.loneliness === 'never'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, loneliness: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Never</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Do you feel safe in your current living situation?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="safety"
                                  value="yes"
                                  checked={formData.safety === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, safety: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="safety"
                                  value="no"
                                  checked={formData.safety === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, safety: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="How often do you need to have someone help you when you read instructions, pamphlets, or other written material from your doctor or pharmacy?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="always"
                                  checked={formData.literacy === 'always'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Always</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="often"
                                  checked={formData.literacy === 'often'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Often</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="sometimes"
                                  checked={formData.literacy === 'sometimes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Sometimes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="never"
                                  checked={formData.literacy === 'never'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Never</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Are you currently working (including part-time, self-employed, or volunteer work)?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="yes"
                                  checked={formData.workStatus === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="no"
                                  checked={formData.workStatus === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Are you a caregiver for a family member or friend?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="caregiving"
                                  value="yes"
                                  checked={formData.caregiving === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, caregiving: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="caregiving"
                                  value="no"
                                  checked={formData.caregiving === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, caregiving: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Do you have children under 18 living with you or in your care?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="childcare"
                                  value="yes"
                                  checked={formData.childcare === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, childcare: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="childcare"
                                  value="no"
                                  checked={formData.childcare === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, childcare: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>
                        </div>
                      )}
                    </div>

                    {/* Elder Abuse Sub-Accordion */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, elderAbuseExpanded: !prev.elderAbuseExpanded }))}
                        className="w-full text-left flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                      >
                        <span className="font-medium">
                          {formData.elderAbuseExpanded ? '▼' : '▶'} Safety Screening (3 questions)
                        </span>
                      </button>

                      {formData.elderAbuseExpanded && (
                        <div className="space-y-4 pl-4">
                          <FormField label="Has anyone made you afraid, touched you in ways that made you feel bad, or hurt you physically?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q1"
                                  value="yes"
                                  checked={formData.elderAbuse_q1 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q1: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q1"
                                  value="no"
                                  checked={formData.elderAbuse_q1 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q1: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Has anyone prevented you from getting food, clothes, medication, glasses, hearing aids, or medical care, or from being with people you wanted to be with?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q2"
                                  value="yes"
                                  checked={formData.elderAbuse_q2 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q2: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q2"
                                  value="no"
                                  checked={formData.elderAbuse_q2 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q2: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Has anyone taken things that belong to you without your OK, such as money, credit cards, checks, or valuables?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q3"
                                  value="yes"
                                  checked={formData.elderAbuse_q3 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q3: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="elderAbuse_q3"
                                  value="no"
                                  checked={formData.elderAbuse_q3 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, elderAbuse_q3: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>
                        </div>
                      )}
                    </div>

                    {/* Fall Risk Sub-Accordion */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, fallRiskExpanded: !prev.fallRiskExpanded }))}
                        className="w-full text-left flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-cairos transition-colors mb-4"
                      >
                        <span className="font-medium">
                          {formData.fallRiskExpanded ? '▼' : '▶'} Fall Risk (3 questions)
                        </span>
                      </button>

                      {formData.fallRiskExpanded && (
                        <div className="space-y-4 pl-4">
                          <FormField label="Have you fallen in the past year?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q1"
                                  value="yes"
                                  checked={formData.fallRisk_q1 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q1: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q1"
                                  value="no"
                                  checked={formData.fallRisk_q1 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q1: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Do you feel unsteady when standing or walking?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q2"
                                  value="yes"
                                  checked={formData.fallRisk_q2 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q2: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q2"
                                  value="no"
                                  checked={formData.fallRisk_q2 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q2: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Are you worried about falling?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q3"
                                  value="yes"
                                  checked={formData.fallRisk_q3 === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q3: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="fallRisk_q3"
                                  value="no"
                                  checked={formData.fallRisk_q3 === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, fallRisk_q3: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {lastSave && (
              <div className="text-sm text-cairos-success mb-4 flex items-center gap-1">
                <span>✓</span>
                <span>Saved {Math.floor((Date.now() - lastSave.getTime()) / 1000)} seconds ago</span>
              </div>
            )}

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/health-history/tab4')}
                className="btn-secondary flex-1"
              >
                ← Back to Goals
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Save & Continue to Final Review
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

