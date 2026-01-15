'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import SignaturePad from '@/components/SignaturePad'
const CANCER_TYPES = [
  'Breast cancer',
  'Lymphoma',
  'Prostate cancer',
  'Lung cancer',
  'Colon cancer',
  'Skin cancer',
  'Ovarian cancer',
  'Pancreatic cancer',
  'Leukemia',
  'Thyroid cancer',
]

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

const LYMPH_NODE_AREAS = [
  'Axillary (armpit)',
  'Inguinal (groin)',
  'Cervical (neck)',
  'Supraclavicular (above collarbone)',
  'Retroperitoneal (abdomen)',
]

const COMPRESSION_GARMENT_TYPES = [
  'Arm sleeve',
  'Leg sleeve',
  'Gauntlet (hand + arm)',
  'Stocking (foot + leg)',
  'Glove',
  'Bandage wrap',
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

export default function SpecializedCarePage() {
  const router = useRouter()
  const [triggers, setTriggers] = useState<{
    lymphedema?: boolean
    pelvicFloor?: boolean
    age65Plus?: boolean
  }>({})
  const [hasTriggers, setHasTriggers] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [consentData, setConsentData] = useState({
    hipaaAcknowledged: false,
    consentToTreat: false,
    voiceRecordingConsent: null as boolean | null,
    financialResponsibility: false,
    signature: '',
  })
  const [formData, setFormData] = useState({
    // Lymphedema module
    selectedCancerTypes: [] as string[],
    otherCancerType: '',
    diagnosedMonth: '',
    diagnosedYear: '',
    treatments: [] as string[],
    lymphNodesRemoved: null as boolean | null,
    selectedLymphNodeAreas: [] as string[],
    otherLymphNodeDetails: '',
    swelling: null as boolean | null,
    swellingLimbs: [] as string[],
    swellingStart: '',
    compressionGarments: null as boolean | null,
    selectedGarmentTypes: [] as string[],
    otherGarmentDetails: '',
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

    // Check triggers
    const savedTriggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setTriggers(savedTriggers)
    setHasTriggers(savedTriggers.lymphedema || savedTriggers.pelvicFloor || savedTriggers.age65Plus)

    const savedData = sessionStorage.getItem('bookingSpecializedCare')
    if (savedData) {
      setFormData(JSON.parse(savedData))
    }

    const savedConsent = sessionStorage.getItem('bookingConsent')
    if (savedConsent) {
      setConsentData(JSON.parse(savedConsent))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    setErrors({})
    sessionStorage.setItem('bookingSpecializedCare', JSON.stringify(formData))
    sessionStorage.setItem('bookingConsent', JSON.stringify(consentData))
    // Step 6 now combines Specialized Care, Consent, and Review
    router.push('/booking/confirmation')
  }

  const toggleModule = (module: keyof typeof expandedModules) => {
    setExpandedModules(prev => ({ ...prev, [module]: !prev[module] }))
  }

  // Calculate total steps: Contact+Insurance (1), Symptoms (2), Health Background+Medical History (3), Safety Check+Goals+Depression (4), Other Screenings+Occupation (5), Specialized Care+Consent+Review (6), Confirmation (7)
  const totalSteps = 7
  const currentStep = 6

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
          <h2 className="text-3xl font-bold mb-2">
            {hasTriggers ? 'Specialized Care & Consent' : 'Consent & Instructions'}
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            {hasTriggers ? '(~8 min)' : '(~2 min)'}
          </p>
          
          {hasTriggers && (
            <div className="mb-4">
              <p className="text-sm text-gray-600 flex items-start gap-2">
                <span>ℹ️</span>
                <span>Based on your responses, these additional questions help us provide specialized care.</span>
              </p>
            </div>
          )}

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
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-3">Select any that apply:</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {CANCER_TYPES.map(cancerType => (
                              <label 
                                key={cancerType}
                                className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.selectedCancerTypes.includes(cancerType)}
                                  onChange={() => {
                                    if (formData.selectedCancerTypes.includes(cancerType)) {
                                      setFormData(prev => ({
                                        ...prev,
                                        selectedCancerTypes: prev.selectedCancerTypes.filter(t => t !== cancerType)
                                      }))
                                    } else {
                                      setFormData(prev => ({
                                        ...prev,
                                        selectedCancerTypes: [...prev.selectedCancerTypes, cancerType]
                                      }))
                                    }
                                  }}
                                  className="w-5 h-5 rounded border-2 border-cairos-border"
                                />
                                <span className="text-sm">{cancerType}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Or type a different type of cancer:</p>
                          <input
                            type="text"
                            value={formData.otherCancerType}
                            onChange={(e) => setFormData(prev => ({ ...prev, otherCancerType: e.target.value }))}
                            className="input-field"
                            placeholder="Enter type of cancer"
                          />
                        </div>
                      </div>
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
                            onChange={() => setFormData(prev => ({ ...prev, lymphNodesRemoved: false, selectedLymphNodeAreas: [], otherLymphNodeDetails: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.lymphNodesRemoved === true && (
                        <div className="mt-3 space-y-4">
                          <div>
                            <p className="text-sm text-gray-600 mb-3">Which area(s)? (select all)</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {LYMPH_NODE_AREAS.map(area => (
                                <label 
                                  key={area}
                                  className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                                >
                                  <input
                                    type="checkbox"
                                    checked={formData.selectedLymphNodeAreas.includes(area)}
                                    onChange={() => {
                                      if (formData.selectedLymphNodeAreas.includes(area)) {
                                        setFormData(prev => ({
                                          ...prev,
                                          selectedLymphNodeAreas: prev.selectedLymphNodeAreas.filter(a => a !== area)
                                        }))
                                      } else {
                                        setFormData(prev => ({
                                          ...prev,
                                          selectedLymphNodeAreas: [...prev.selectedLymphNodeAreas, area]
                                        }))
                                      }
                                    }}
                                    className="w-5 h-5 rounded border-2 border-cairos-border"
                                  />
                                  <span className="text-sm">{area}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 mb-2">Or specify a different area and how many:</p>
                            <input
                              type="text"
                              value={formData.otherLymphNodeDetails}
                              onChange={(e) => setFormData(prev => ({ ...prev, otherLymphNodeDetails: e.target.value }))}
                              className="input-field"
                              placeholder="Enter area and number of nodes"
                            />
                          </div>
                        </div>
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
                            onChange={() => setFormData(prev => ({ ...prev, compressionGarments: false, selectedGarmentTypes: [], otherGarmentDetails: '' }))}
                            className="w-5 h-5"
                          />
                          <span>No</span>
                        </label>
                      </div>
                      {formData.compressionGarments === true && (
                        <div className="mt-3 space-y-4">
                          <div>
                            <p className="text-sm text-gray-600 mb-3">What type(s)? (select all)</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {COMPRESSION_GARMENT_TYPES.map(garment => (
                                <label 
                                  key={garment}
                                  className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                                >
                                  <input
                                    type="checkbox"
                                    checked={formData.selectedGarmentTypes.includes(garment)}
                                    onChange={() => {
                                      if (formData.selectedGarmentTypes.includes(garment)) {
                                        setFormData(prev => ({
                                          ...prev,
                                          selectedGarmentTypes: prev.selectedGarmentTypes.filter(g => g !== garment)
                                        }))
                                      } else {
                                        setFormData(prev => ({
                                          ...prev,
                                          selectedGarmentTypes: [...prev.selectedGarmentTypes, garment]
                                        }))
                                      }
                                    }}
                                    className="w-5 h-5 rounded border-2 border-cairos-border"
                                  />
                                  <span className="text-sm">{garment}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 mb-2">Or specify a different type and size:</p>
                            <input
                              type="text"
                              value={formData.otherGarmentDetails}
                              onChange={(e) => setFormData(prev => ({ ...prev, otherGarmentDetails: e.target.value }))}
                              className="input-field"
                              placeholder="Enter type and size"
                            />
                          </div>
                        </div>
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

            {/* Module C: Medicare Screening - Simplified version with key questions */}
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

                          <FormField label="In the past 12 months, has the electric, gas, oil, or water company threatened to shut off your services?">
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

                          <FormField label="Do you have difficulty getting your medications due to cost or access?">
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
                                <span>Rarely/Never</span>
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

                          <FormField label="Do you have difficulty reading or understanding medical instructions or forms?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="yes"
                                  checked={formData.literacy === 'yes'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Yes</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="literacy"
                                  value="no"
                                  checked={formData.literacy === 'no'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, literacy: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>No</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Are you currently working, looking for work, or unable to work due to health issues?">
                            <div className="flex gap-4">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="working"
                                  checked={formData.workStatus === 'working'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Working</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="looking"
                                  checked={formData.workStatus === 'looking'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Looking for work</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="unable"
                                  checked={formData.workStatus === 'unable'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Unable to work</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="workStatus"
                                  value="retired"
                                  checked={formData.workStatus === 'retired'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, workStatus: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>Retired</span>
                              </label>
                            </div>
                          </FormField>

                          <FormField label="Are you currently providing care for a family member or friend?">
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

                          <FormField label="Do you have difficulty finding or paying for childcare when needed?">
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
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name="childcare"
                                  value="na"
                                  checked={formData.childcare === 'na'}
                                  onChange={(e) => setFormData(prev => ({ ...prev, childcare: e.target.value }))}
                                  className="w-5 h-5"
                                />
                                <span>N/A</span>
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
                          {formData.elderAbuseExpanded ? '▼' : '▶'} Elder Abuse Screening (3 questions)
                        </span>
                      </button>

                      {formData.elderAbuseExpanded && (
                        <div className="space-y-4 pl-4">
                          <FormField label="Has anyone close to you called you names or put you down or made you feel bad about yourself?">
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

                          <FormField label="Has anyone threatened you or made you afraid?">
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

                          <FormField label="Has anyone taken your money or belongings without your permission?">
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
                          {formData.fallRiskExpanded ? '▼' : '▶'} Fall Risk Screening (3 questions)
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

                          <FormField label="Do you worry about falling?">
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

            {/* Consent Section */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Consent & Instructions</h3>
              <p className="text-lg text-gray-600 mb-4">Please review and sign the required consents</p>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {/* HIPAA Notice */}
                <div className="card bg-blue-50 border border-blue-200 p-4">
                  <h4 className="font-semibold mb-2">HIPAA Privacy Notice</h4>
                  <p className="text-sm text-gray-700">
                    We are required by law to maintain the privacy of your health information and to provide you with notice of our legal duties and privacy practices. 
                    By proceeding, you acknowledge that you have received our Notice of Privacy Practices.
                  </p>
                </div>

                {/* Consent to Treat */}
                <FormField label="">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentData.consentToTreat}
                      onChange={(e) => setConsentData(prev => ({ ...prev, consentToTreat: e.target.checked }))}
                      className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                    />
                    <span className="text-base">
                      I consent to physical therapy evaluation and treatment. I understand that I have the right to refuse or discontinue treatment at any time.
                    </span>
                  </label>
                </FormField>

                {/* Voice Recording Consent */}
                <FormField label="Our specialized software helps us better understand your needs and provide the best care possible. May we record our conversation to improve your diagnosis and treatment?">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="voiceRecording"
                        checked={consentData.voiceRecordingConsent === true}
                        onChange={() => setConsentData(prev => ({ ...prev, voiceRecordingConsent: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="voiceRecording"
                        checked={consentData.voiceRecordingConsent === false}
                        onChange={() => setConsentData(prev => ({ ...prev, voiceRecordingConsent: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">This helps us serve you better by ensuring we capture all the details of your condition and concerns.</p>
                </FormField>

                {/* Financial Responsibility */}
                <FormField label="">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentData.financialResponsibility}
                      onChange={(e) => setConsentData(prev => ({ ...prev, financialResponsibility: e.target.checked }))}
                      className="w-5 h-5 mt-1 rounded border-2 border-cairos-border"
                    />
                    <span className="text-base">
                      I understand that I am financially responsible for all charges not covered by my insurance, including copays, deductibles, and any non-covered services.
                    </span>
                  </label>
                </FormField>

                {/* Signature */}
                <FormField label="Digital Signature">
                  <SignaturePad
                    value={consentData.signature}
                    onChange={(signature) => {
                      setConsentData(prev => ({ ...prev, signature }))
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-2">By signing above, you are providing your digital signature</p>
                </FormField>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/other-screenings')}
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

