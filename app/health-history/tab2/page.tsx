'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import TabNavigation from '@/components/TabNavigation'
import FormField from '@/components/FormField'

const MEDICAL_CONDITIONS = {
  cardiovascular: ['High blood pressure', 'Heart disease', 'Pacemaker', 'Blood clots (DVT)', 'Blood thinners'],
  musculoskeletal: ['Arthritis', 'Osteoporosis', 'Previous fractures'],
  metabolic: ['Diabetes'],
  respiratory: ['Asthma', 'COPD'],
  neurological: ['Stroke history', 'Migraines/headaches'],
  lymphatic: ['Lymphedema', 'Lymph node removal/surgery', 'Other lymphatic conditions'],
  other: ['Cancer (current/past)', 'Autoimmune disease', 'None of the above'],
}

const CATEGORY_QUESTIONS = {
  cardiovascular: {
    title: "Heart & Circulation Details",
    questions: [
      {
        id: 'bp_controlled',
        label: 'Is your blood pressure well-controlled?',
        type: 'radio',
        options: ['Yes', 'No', 'Not sure']
      },
      {
        id: 'exercise_restrictions',
        label: 'Do you have any exercise restrictions from your doctor?',
        type: 'radio',
        options: ['Yes', 'No', 'Not sure']
      },
      {
        id: 'pacemaker_details',
        label: 'If you have a pacemaker, when was it placed?',
        type: 'text',
        conditional: 'Pacemaker'
      }
    ]
  },
  metabolic: {
    title: "Diabetes Details",
    questions: [
      {
        id: 'diabetes_type',
        label: 'Type of diabetes?',
        type: 'radio',
        options: ['Type 1', 'Type 2', 'Gestational', 'Pre-diabetes', 'Not sure']
      },
      {
        id: 'blood_sugar_controlled',
        label: 'Is your blood sugar well-controlled?',
        type: 'radio',
        options: ['Yes', 'No', 'Not sure']
      },
      {
        id: 'diabetes_complications',
        label: 'Any diabetes-related complications? (select all)',
        type: 'checkbox',
        options: ['Nerve damage (neuropathy)', 'Vision problems', 'Kidney problems', 'Foot problems', 'None']
      }
    ]
  },
  respiratory: {
    title: "Breathing & Respiratory Details",
    questions: [
      {
        id: 'breathing_difficulty',
        label: 'Do you experience shortness of breath with daily activities?',
        type: 'radio',
        options: ['Yes, often', 'Sometimes', 'Rarely', 'Never']
      },
      {
        id: 'inhaler_use',
        label: 'Do you use an inhaler or breathing treatments?',
        type: 'radio',
        options: ['Yes, daily', 'Yes, as needed', 'No']
      },
      {
        id: 'oxygen_use',
        label: 'Do you use supplemental oxygen?',
        type: 'radio',
        options: ['Yes', 'No']
      }
    ]
  },
  neurological: {
    title: "Neurological Details",
    questions: [
      {
        id: 'stroke_when',
        label: 'If you had a stroke, when did it occur?',
        type: 'text',
        conditional: 'Stroke history'
      },
      {
        id: 'stroke_effects',
        label: 'Any ongoing effects from stroke? (select all)',
        type: 'checkbox',
        conditional: 'Stroke history',
        options: ['Weakness on one side', 'Balance problems', 'Speech difficulties', 'Vision problems', 'None']
      },
      {
        id: 'migraine_frequency',
        label: 'How often do you get migraines/headaches?',
        type: 'radio',
        conditional: 'Migraines/headaches',
        options: ['Daily', 'Weekly', 'Monthly', 'Occasionally']
      }
    ]
  },
  musculoskeletal: {
    title: "Bones & Joints Details",
    questions: [
      {
        id: 'arthritis_type',
        label: 'Type of arthritis? (select all)',
        type: 'checkbox',
        conditional: 'Arthritis',
        options: ['Osteoarthritis', 'Rheumatoid arthritis', 'Other', 'Not sure']
      },
      {
        id: 'osteoporosis_treatment',
        label: 'Are you taking medication for osteoporosis?',
        type: 'radio',
        conditional: 'Osteoporosis',
        options: ['Yes', 'No', 'Not sure']
      },
      {
        id: 'fracture_details',
        label: 'If you had fractures, which bones and when?',
        type: 'text',
        conditional: 'Previous fractures'
      }
    ]
  },
  lymphatic: {
    title: "Lymphatic System Details",
    questions: [
      {
        id: 'lymphedema_location',
        label: 'Where do you experience swelling? (select all)',
        type: 'checkbox',
        conditional: 'Lymphedema',
        options: ['Right arm', 'Left arm', 'Right leg', 'Left leg', 'Other']
      },
      {
        id: 'compression_garments',
        label: 'Do you wear compression garments?',
        type: 'radio',
        conditional: 'Lymphedema',
        options: ['Yes, daily', 'Yes, sometimes', 'No']
      },
      {
        id: 'lymph_node_removal',
        label: 'If lymph nodes were removed, which area and when?',
        type: 'text',
        conditional: 'Lymph node removal/surgery'
      }
    ]
  },
  other: {
    title: "Additional Details",
    questions: [
      {
        id: 'cancer_type',
        label: 'Type of cancer?',
        type: 'text',
        conditional: 'Cancer (current/past)'
      },
      {
        id: 'cancer_treatment',
        label: 'What treatments have you received? (select all)',
        type: 'checkbox',
        conditional: 'Cancer (current/past)',
        options: ['Surgery', 'Chemotherapy', 'Radiation', 'Immunotherapy', 'Still in treatment', 'None']
      }
    ]
  }
}

export default function Tab2Page() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    conditions: [] as string[],
    medications: [] as string[],
    medicationInput: '',
    bringMedications: false,
    priorPT: false,
    priorPTDetails: '',
    priorSurgery: false,
    priorSurgeryDetails: '',
    imaging: [] as string[],
    categoryAnswers: {} as Record<string, Record<string, any>>,
    anythingElse: '',
  })
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
  const [lastSave, setLastSave] = useState<Date | null>(null)
  const [showMedicationRequired, setShowMedicationRequired] = useState(false)
  const [hasTriggers, setHasTriggers] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('healthHistoryTab2')
    if (saved) {
      const savedData = JSON.parse(saved)
      setFormData(prev => ({
        ...prev,
        ...savedData,
        categoryAnswers: savedData.categoryAnswers || {},
        anythingElse: savedData.anythingElse || '',
      }))
    }
    
    // Check for triggers to conditionally show Tab 5
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      sessionStorage.setItem('healthHistoryTab2', JSON.stringify(formData))
      setLastSave(new Date())
    }, 30000)

    return () => clearTimeout(timer)
  }, [formData])

  useEffect(() => {
    const requiresMeds = ['Diabetes', 'Blood thinners', 'Cancer (current/past)', 'Pacemaker']
    const hasRequiredCondition = formData.conditions.some(c => requiresMeds.includes(c))
    setShowMedicationRequired(hasRequiredCondition && formData.medications.length === 0 && !formData.bringMedications)
  }, [formData.conditions, formData.medications, formData.bringMedications])

  const toggleCondition = (condition: string) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter(c => c !== condition)
        : [...prev.conditions, condition]
    }))
  }

  const addMedication = () => {
    if (formData.medicationInput.trim()) {
      setFormData(prev => ({
        ...prev,
        medications: [...prev.medications, prev.medicationInput.trim()],
        medicationInput: ''
      }))
    }
  }

  const removeMedication = (med: string) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.filter(m => m !== med)
    }))
  }

  const updateCategoryAnswer = (category: string, questionId: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      categoryAnswers: {
        ...prev.categoryAnswers,
        [category]: {
          ...prev.categoryAnswers[category],
          [questionId]: value
        }
      }
    }))
  }

  const getCategoryAnswer = (category: string, questionId: string) => {
    return formData.categoryAnswers[category]?.[questionId] || ''
  }

  const hasCategoryConditions = (category: string) => {
    const categoryConditions = MEDICAL_CONDITIONS[category as keyof typeof MEDICAL_CONDITIONS] || []
    return categoryConditions.some(condition => formData.conditions.includes(condition))
  }

  const shouldShowQuestion = (question: any) => {
    if (!question.conditional) return true
    return formData.conditions.includes(question.conditional)
  }

  const toggleCategoryExpanded = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Proof of concept: Allow submission without validation
    sessionStorage.setItem('healthHistoryTab2', JSON.stringify(formData))
    sessionStorage.setItem('tab2Complete', 'true')
    
    // Check for cancer trigger (lymphedema)
    const hasCancer = formData.conditions.includes('Cancer (current/past)')
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    sessionStorage.setItem('healthHistoryTriggers', JSON.stringify({
      ...triggers,
      lymphedema: hasCancer
    }))
    
    // Redirect to unified booking flow
    router.push('/booking/contact')
  }

  const tabs = [
    { id: 'tab1', label: 'About Your Symptoms', status: 'complete' as const },
    { id: 'tab2', label: 'Your Health Background', status: 'active' as const },
    { id: 'tab3', label: 'Safety Check', status: 'pending' as const },
    { id: 'tab4', label: 'Your Goals', status: 'pending' as const },
    ...(hasTriggers ? [{ id: 'tab5', label: 'Specialized Care', status: 'pending' as const }] : [])
  ]

  const progress = hasTriggers ? 40 : 50

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <TabNavigation 
            tabs={tabs} 
            currentTab="tab2" 
            onTabClick={(tabId) => {
              if (tabId === 'tab1') router.push('/health-history/tab1')
              if (tabId === 'tab3') router.push('/health-history/tab3')
              if (tabId === 'tab4') router.push('/health-history/tab4')
              if (tabId === 'tab5') router.push('/health-history/tab5')
            }} 
            progress={progress} 
          />
          
          <h2 className="text-3xl font-bold mb-2">Your Health Background</h2>
          <p className="text-lg text-gray-600 mb-8">(~3 min)</p>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Current Medical Conditions */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Current Medical Conditions</h3>
              <div className="border-t border-cairos-border pt-6">
                <FormField label="Do you have any of these conditions? (select all)">
                  <div className="space-y-6">
                    {Object.entries(MEDICAL_CONDITIONS).map(([category, conditions]) => (
                      <div key={category}>
                        <h4 className="font-semibold mb-3 capitalize flex items-center gap-2">
                          {category === 'cardiovascular' && '❤️'}
                          {category === 'musculoskeletal' && '🦴'}
                          {category === 'metabolic' && '🍬'}
                          {category === 'respiratory' && '🫁'}
                          {category === 'neurological' && '🧠'}
                          {category === 'other' && '🎗️'}
                          {category === 'cardiovascular' && 'Heart & Circulation'}
                          {category === 'musculoskeletal' && 'Bones & Joints'}
                          {category === 'metabolic' && 'Metabolic'}
                          {category === 'respiratory' && 'Breathing'}
                          {category === 'neurological' && 'Neurological'}
                          {category === 'lymphatic' && 'Lymphatic'}
                          {category === 'other' && 'Other'}
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {conditions.map(condition => (
                            <label key={condition} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                              <input
                                type="checkbox"
                                checked={formData.conditions.includes(condition)}
                                onChange={() => toggleCondition(condition)}
                                className="w-5 h-5 rounded border-2 border-cairos-border"
                              />
                              <span className="text-sm">{condition}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </FormField>

                {/* Category-specific follow-up questions */}
                {Object.entries(CATEGORY_QUESTIONS).map(([category, categoryData]) => {
                  if (!hasCategoryConditions(category)) return null
                  
                  const isExpanded = expandedCategories[category] !== false // Default to expanded
                  const visibleQuestions = categoryData.questions.filter(q => shouldShowQuestion(q))
                  
                  if (visibleQuestions.length === 0) return null

                  return (
                    <div key={category} className="card bg-yellow-50 border border-yellow-200 mt-6">
                      <button
                        type="button"
                        onClick={() => toggleCategoryExpanded(category)}
                        className="w-full flex items-center justify-between p-4 text-left"
                      >
                        <h4 className="font-semibold text-lg">{categoryData.title}</h4>
                        <span className="text-cairos-primary">
                          {isExpanded ? '▼' : '▶'}
                        </span>
                      </button>
                      
                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-4">
                          {visibleQuestions.map((question) => {
                            const answer = getCategoryAnswer(category, question.id)
                            
                            if (question.type === 'radio') {
                              return (
                                <FormField key={question.id} label={question.label}>
                                  <div className="space-y-2">
                                    {question.options?.map((option: string) => (
                                      <label key={option} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="radio"
                                          name={`${category}_${question.id}`}
                                          checked={answer === option}
                                          onChange={() => updateCategoryAnswer(category, question.id, option)}
                                          className="w-5 h-5"
                                        />
                                        <span>{option}</span>
                                      </label>
                                    ))}
                                  </div>
                                </FormField>
                              )
                            }
                            
                            if (question.type === 'checkbox') {
                              const selectedOptions = Array.isArray(answer) ? answer : []
                              return (
                                <FormField key={question.id} label={question.label}>
                                  <div className="space-y-2">
                                    {question.options?.map((option: string) => (
                                      <label key={option} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={selectedOptions.includes(option)}
                                          onChange={(e) => {
                                            const newOptions = e.target.checked
                                              ? [...selectedOptions, option]
                                              : selectedOptions.filter((o: string) => o !== option)
                                            updateCategoryAnswer(category, question.id, newOptions)
                                          }}
                                          className="w-5 h-5 rounded border-2 border-cairos-border"
                                        />
                                        <span>{option}</span>
                                      </label>
                                    ))}
                                  </div>
                                </FormField>
                              )
                            }
                            
                            if (question.type === 'text') {
                              return (
                                <FormField key={question.id} label={question.label}>
                                  <input
                                    type="text"
                                    value={answer}
                                    onChange={(e) => updateCategoryAnswer(category, question.id, e.target.value)}
                                    className="input-field"
                                    placeholder="Please provide details..."
                                  />
                                </FormField>
                              )
                            }
                            
                            return null
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Open-ended field */}
                <div className="mt-6">
                  <FormField label="Anything else you want your therapist to know?">
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">(optional)</p>
                      <textarea
                        value={formData.anythingElse}
                        onChange={(e) => {
                          if (e.target.value.length <= 500) {
                            setFormData(prev => ({ ...prev, anythingElse: e.target.value }))
                          }
                        }}
                        className="input-field w-full min-h-[100px] resize-y"
                        placeholder="If you have other conditions, medications, or concerns not listed above, please share them here."
                        rows={4}
                      />
                      <p className="text-xs text-gray-400 text-right">
                        {formData.anythingElse.length}/500 characters
                      </p>
                    </div>
                  </FormField>
                </div>

                {showMedicationRequired && (
                  <div className="card bg-yellow-50 border border-yellow-200 mt-6">
                    <p className="font-semibold mb-2">⚠️ You selected: {formData.conditions.find(c => ['Diabetes', 'Blood thinners', 'Cancer (current/past)', 'Pacemaker'].includes(c))}</p>
                    <p className="text-sm mb-4">Please list your medications (required)</p>
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.medicationInput}
                          onChange={(e) => setFormData(prev => ({ ...prev, medicationInput: e.target.value }))}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMedication())}
                          className="input-field flex-1"
                          placeholder="Start typing to search or select from list"
                        />
                        <button
                          type="button"
                          onClick={addMedication}
                          className="btn-secondary whitespace-nowrap"
                        >
                          Add
                        </button>
                      </div>
                      {formData.medications.length > 0 && (
                        <div className="space-y-2">
                          {formData.medications.map((med, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white p-2 rounded">
                              <span className="text-sm">• {med}</span>
                              <button
                                type="button"
                                onClick={() => removeMedication(med)}
                                className="text-cairos-alert hover:underline text-sm"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, medications: [...prev.medications, 'New medication'] }))}
                        className="text-sm text-cairos-primary hover:underline"
                      >
                        + Add another medication
                      </button>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.bringMedications}
                          onChange={(e) => setFormData(prev => ({ ...prev, bringMedications: e.target.checked }))}
                          className="w-5 h-5 rounded border-2 border-cairos-border"
                        />
                        <span className="text-sm">OR I'll bring my medication bottles to the appointment</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 2: Previous Treatment */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Previous Treatment</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                <FormField label="Have you had physical therapy before?">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="priorPT"
                        checked={formData.priorPT}
                        onChange={() => setFormData(prev => ({ ...prev, priorPT: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="priorPT"
                        checked={!formData.priorPT}
                        onChange={() => setFormData(prev => ({ ...prev, priorPT: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                  {formData.priorPT && (
                    <input
                      type="text"
                      value={formData.priorPTDetails}
                      onChange={(e) => setFormData(prev => ({ ...prev, priorPTDetails: e.target.value }))}
                      className="input-field mt-3"
                      placeholder="When and for what condition?"
                    />
                  )}
                </FormField>

                <FormField label="Have you had surgery related to this problem?">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="priorSurgery"
                        checked={formData.priorSurgery}
                        onChange={() => setFormData(prev => ({ ...prev, priorSurgery: true }))}
                        className="w-5 h-5"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="priorSurgery"
                        checked={!formData.priorSurgery}
                        onChange={() => setFormData(prev => ({ ...prev, priorSurgery: false }))}
                        className="w-5 h-5"
                      />
                      <span>No</span>
                    </label>
                  </div>
                  {formData.priorSurgery && (
                    <input
                      type="text"
                      value={formData.priorSurgeryDetails}
                      onChange={(e) => setFormData(prev => ({ ...prev, priorSurgeryDetails: e.target.value }))}
                      className="input-field mt-3"
                      placeholder="What/when?"
                    />
                  )}
                </FormField>
              </div>
            </div>

            {/* Section 3: Imaging/Tests */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Imaging/Tests</h3>
              <div className="border-t border-cairos-border pt-6">
                <FormField label="Have you had any imaging or tests for this? (select all)">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['X-ray', 'MRI', 'CT scan', 'Ultrasound', 'EMG/Nerve test', 'Blood work', 'None yet'].map(test => (
                      <label key={test} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={formData.imaging.includes(test)}
                          onChange={() => setFormData(prev => ({
                            ...prev,
                            imaging: prev.imaging.includes(test)
                              ? prev.imaging.filter(i => i !== test)
                              : [...prev.imaging, test]
                          }))}
                          className="w-5 h-5 rounded border-2 border-cairos-border"
                        />
                        <span className="text-sm">{test}</span>
                      </label>
                    ))}
                  </div>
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
                onClick={() => router.push('/health-history/tab1')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Save & Continue to Safety Check
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

