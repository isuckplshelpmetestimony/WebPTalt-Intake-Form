'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import QuickSelectButtons from '@/components/QuickSelectButtons'

const MEDICAL_CONDITIONS = {
  cardiovascular: ['High blood pressure', 'Heart disease', 'Pacemaker', 'Blood clots (DVT)', 'Blood thinners', 'None'],
  musculoskeletal: ['Arthritis', 'Osteoporosis', 'Previous fractures', 'None'],
  metabolic: ['Diabetes', 'None'],
  respiratory: ['Asthma', 'COPD', 'None'],
  neurological: ['Stroke history', 'Migraines/headaches', 'None'],
  lymphatic: ['Lymphedema', 'Lymph node removal/surgery', 'Other lymphatic conditions', 'None'],
  other: ['Cancer (current/past)', 'Autoimmune disease', 'None of the above'],
}

const COMMON_DIABETES_MEDICATIONS = ['Metformin', 'Glipizide', 'Insulin', 'Glimepiride', 'Pioglitazone', 'Glyburide', 'Januvia', 'Invokana']

interface Surgery {
  id: string
  type: string
  date: string
  outcome: string
  status: string
}

const SURGERY_TYPES = [
  'Knee Replacement Surgery',
  'Shoulder Surgery',
  'Hip Replacement Surgery',
  'Cardiac Surgery',
  'GI Surgery',
  'Head or Neck Surgery',
  'Lumbar Fusion',
  'Spinal Surgery',
  'Other',
]

const COMMON_MEDICATIONS: Record<string, string[]> = {
  // Conditions
  'High blood pressure': ['Lisinopril', 'Amlodipine', 'Metoprolol', 'Losartan', 'Hydrochlorothiazide'],
  'Heart disease': ['Aspirin', 'Atorvastatin', 'Metoprolol', 'Clopidogrel', 'Carvedilol'],
  'Diabetes': ['Metformin', 'Glipizide', 'Insulin', 'Glimepiride', 'Pioglitazone'],
  'Blood thinners': ['Warfarin', 'Aspirin', 'Clopidogrel', 'Apixaban', 'Rivaroxaban'],
  'Asthma': ['Albuterol', 'Fluticasone', 'Montelukast', 'Salmeterol', 'Budesonide'],
  'COPD': ['Albuterol', 'Tiotropium', 'Fluticasone', 'Salmeterol', 'Prednisone'],
  'Arthritis': ['Ibuprofen', 'Naproxen', 'Meloxicam', 'Celecoxib', 'Methotrexate'],
  'Osteoporosis': ['Alendronate', 'Calcium', 'Vitamin D', 'Risedronate', 'Zoledronic acid'],
  'Migraines/headaches': ['Sumatriptan', 'Ibuprofen', 'Topiramate', 'Propranolol', 'Amitriptyline'],
  'Stroke history': ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'Lisinopril', 'Metoprolol'],
  'Blood clots (DVT)': ['Warfarin', 'Apixaban', 'Rivaroxaban', 'Enoxaparin', 'Aspirin'],
  // Surgeries
  'Knee Replacement Surgery': ['Aspirin', 'Ibuprofen', 'Oxycodone', 'Acetaminophen', 'Warfarin'],
  'Shoulder Surgery': ['Ibuprofen', 'Acetaminophen', 'Oxycodone', 'Naproxen', 'Aspirin'],
  'Hip Replacement Surgery': ['Aspirin', 'Warfarin', 'Ibuprofen', 'Oxycodone', 'Acetaminophen'],
  'Cardiac Surgery': ['Aspirin', 'Clopidogrel', 'Atorvastatin', 'Metoprolol', 'Lisinopril'],
  'GI Surgery': ['Omeprazole', 'Metoclopramide', 'Ondansetron', 'Acetaminophen', 'Ibuprofen'],
  'Head or Neck Surgery': ['Acetaminophen', 'Ibuprofen', 'Oxycodone', 'Amoxicillin', 'Prednisone'],
  'Lumbar Fusion': ['Oxycodone', 'Acetaminophen', 'Ibuprofen', 'Gabapentin', 'Aspirin'],
  'Spinal Surgery': ['Oxycodone', 'Acetaminophen', 'Ibuprofen', 'Gabapentin', 'Aspirin'],
}

const OTHER_MEDICATION_OPTIONS = [
  'Daily pain reliever (e.g., Ibuprofen, Naproxen)',
  'Strong pain medication (e.g., Oxycodone, Hydrocodone)',
  'Muscle relaxer (e.g., Cyclobenzaprine, Methocarbamol)',
  'Sleep medication (e.g., Ambien, Trazodone, Melatonin)',
  'Anxiety/Depression medication (e.g., Zoloft, Prozac, Lexapro)',
  'Cholesterol medication (statin, e.g., Atorvastatin, Simvastatin)',
  'Heart medication (e.g., Beta blocker, Nitroglycerin)',
  'Blood thinner (e.g., Eliquis, Xarelto, Warfarin)',
  'Steroid medication (e.g., Prednisone)',
  'Regular vitamin supplement (e.g., Vitamin D, Calcium, Multivitamin)',
]

const ADDITIONAL_CONCERNS_OPTIONS = [
  'I have questions about my condition',
  'I want to understand my treatment plan',
  'I have concerns about pain management',
  'I need help with home exercises',
  'I have insurance or billing questions',
  'I need accommodations for my visit',
  'I have previous PT experience to share',
  'I have other medical conditions not listed',
  'I have concerns about medications',
  'I have questions about what to expect',
  'Other concerns (will discuss with therapist)',
]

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

export default function HealthBackgroundPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    conditions: [] as string[],
    otherConditions: '',
    medications: [] as string[],
    otherMedications: '',
    bringMedications: false,
    priorPT: false,
    priorPTDetails: '',
    priorSurgery: false,
    priorSurgeryDetails: '',
    imaging: [] as string[],
    categoryAnswers: {} as Record<string, Record<string, any>>,
    anythingElse: [] as string[],
    // Medical History fields
    surgeries: [] as Surgery[],
    selectedMedications: [] as string[],
    medicationRoute: '',
  })
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
  const [showMedicationRequired, setShowMedicationRequired] = useState(false)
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

    const savedHealth = sessionStorage.getItem('bookingHealthBackground')
    if (savedHealth) {
      const savedData = JSON.parse(savedHealth)
      setFormData(prev => ({
        ...prev,
        ...savedData,
        // Ensure new fields have default values if not in saved data
        otherConditions: savedData.otherConditions || '',
        categoryAnswers: savedData.categoryAnswers || {},
        anythingElse: Array.isArray(savedData.anythingElse)
          ? savedData.anythingElse
          : savedData.anythingElse
            ? [savedData.anythingElse]
            : [],
        surgeries: savedData.surgeries || [],
        selectedMedications: savedData.selectedMedications || [],
        medicationRoute: savedData.medicationRoute || '',
      }))
    }

    // Get conditions for medication suggestions
    const healthBackground = sessionStorage.getItem('bookingHealthBackground')
    if (healthBackground) {
      try {
        const data = JSON.parse(healthBackground)
        const conditions = (data.conditions || []).filter((c: string) => !c.endsWith('_None') && c !== 'None' && c !== 'None of the above')
        setSelectedConditions(conditions)
      } catch (e) {
        console.error('Error parsing health background data:', e)
      }
    }

    // Also load medical history if it exists
    const savedMedicalHistory = sessionStorage.getItem('bookingMedicalHistory')
    if (savedMedicalHistory) {
      const medicalData = JSON.parse(savedMedicalHistory)
      setFormData(prev => ({
        ...prev,
        surgeries: medicalData.surgeries || prev.surgeries,
        selectedMedications: medicalData.selectedMedications || prev.selectedMedications,
        otherMedications: medicalData.otherMedications || prev.otherMedications,
        medicationRoute: medicalData.medicationRoute || prev.medicationRoute,
      }))
    }
    
    // Check for triggers to determine if we need specialized care step
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  useEffect(() => {
    const requiresMeds = ['Diabetes', 'Blood thinners', 'Cancer (current/past)', 'Pacemaker']
    const hasRequiredCondition = formData.conditions.some(c => requiresMeds.includes(c))
    setShowMedicationRequired(hasRequiredCondition && formData.medications.length === 0 && !formData.bringMedications)
  }, [formData.conditions, formData.medications, formData.bringMedications])

  // Get suggested medications based on selected conditions and surgeries
  const suggestedMedications = useMemo(() => {
    const suggested: string[] = []
    
    // Add medications based on conditions
    selectedConditions.forEach(condition => {
      const meds = COMMON_MEDICATIONS[condition] || []
      meds.forEach(med => {
        if (!suggested.includes(med)) {
          suggested.push(med)
        }
      })
    })
    
    // Add medications based on surgeries
    formData.surgeries.forEach(surgery => {
      if (surgery.type && surgery.type !== 'Other') {
        const meds = COMMON_MEDICATIONS[surgery.type] || []
        meds.forEach(med => {
          if (!suggested.includes(med)) {
            suggested.push(med)
          }
        })
      }
    })
    
    return suggested
  }, [selectedConditions, formData.surgeries])

  const toggleMedication = (medication: string) => {
    setFormData(prev => ({
      ...prev,
      selectedMedications: prev.selectedMedications.includes(medication)
        ? prev.selectedMedications.filter(m => m !== medication)
        : [...prev.selectedMedications, medication]
    }))
  }

  const addSurgery = () => {
    const newSurgery: Surgery = {
      id: Date.now().toString(),
      type: '',
      date: '',
      outcome: '',
      status: '',
    }
    setFormData(prev => ({
      ...prev,
      surgeries: [...prev.surgeries, newSurgery]
    }))
  }

  const updateSurgery = (id: string, field: keyof Surgery, value: string) => {
    setFormData(prev => ({
      ...prev,
      surgeries: prev.surgeries.map(s => s.id === id ? { ...s, [field]: value } : s)
    }))
  }

  const removeSurgery = (id: string) => {
    setFormData(prev => ({
      ...prev,
      surgeries: prev.surgeries.filter(s => s.id !== id)
    }))
  }

  const toggleCondition = (condition: string, category: string) => {
    setFormData(prev => {
      const isSelected = prev.conditions.includes(condition)
      
      // Get all conditions in this category
      const categoryConditions = MEDICAL_CONDITIONS[category as keyof typeof MEDICAL_CONDITIONS] || []
      const otherConditions = categoryConditions.filter(c => c !== 'None')
      const isNone = condition === 'None'
      const categoryNoneKey = `${category}_None`
      
      // If "None" is being selected for this category
      if (isNone) {
        const isNoneSelected = prev.conditions.includes(categoryNoneKey)
        if (isNoneSelected) {
          // Deselecting "None" for this category
          return {
            ...prev,
            conditions: prev.conditions.filter(c => c !== categoryNoneKey)
          }
        } else {
          // Selecting "None" - clear all other conditions in THIS category only
          const conditionsToRemove = otherConditions.filter(c => prev.conditions.includes(c))
          const filteredConditions = prev.conditions.filter(c => !otherConditions.includes(c) && c !== categoryNoneKey)
          
          return {
            ...prev,
            conditions: [...filteredConditions, categoryNoneKey]
          }
        }
      }
      
      // If any other condition in this category is being selected
      if (!isSelected) {
        // Remove "None" for this category if it's selected (since we're selecting a specific condition)
        const newConditions = prev.conditions.filter(c => c !== categoryNoneKey)
        
        return {
          ...prev,
          conditions: [...newConditions, condition]
        }
      } else {
        // Deselecting a condition
        return {
          ...prev,
          conditions: prev.conditions.filter(c => c !== condition)
        }
      }
    })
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
    const otherConditions = categoryConditions.filter(c => c !== 'None')
    const categoryNoneKey = `${category}_None`
    // Only show follow-up questions if specific conditions are selected (not if "None" is selected)
    return otherConditions.some(condition => formData.conditions.includes(condition)) && !formData.conditions.includes(categoryNoneKey)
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
    // Save health background data
    const healthBackgroundData = {
      conditions: formData.conditions,
      otherConditions: formData.otherConditions,
      medications: formData.medications,
      otherMedications: formData.otherMedications,
      bringMedications: formData.bringMedications,
      priorPT: formData.priorPT,
      priorPTDetails: formData.priorPTDetails,
      priorSurgery: formData.priorSurgery,
      priorSurgeryDetails: formData.priorSurgeryDetails,
      imaging: formData.imaging,
      categoryAnswers: formData.categoryAnswers,
      anythingElse: formData.anythingElse,
    }
    sessionStorage.setItem('bookingHealthBackground', JSON.stringify(healthBackgroundData))
    
    // Save medical history data
    const medicalHistoryData = {
      surgeries: formData.surgeries,
      selectedMedications: formData.selectedMedications,
      otherMedications: formData.otherMedications,
      medicationRoute: formData.medicationRoute,
    }
    sessionStorage.setItem('bookingMedicalHistory', JSON.stringify(medicalHistoryData))
    
    // Check for cancer trigger (lymphedema)
    const hasCancer = formData.conditions.includes('Cancer (current/past)')
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    sessionStorage.setItem('healthHistoryTriggers', JSON.stringify({
      ...triggers,
      lymphedema: hasCancer
    }))
    
    router.push('/booking/safety-check')
  }

  // Calculate total steps: Contact+Insurance (1), Symptoms (2), Health Background+Medical History (3), Safety Check+Goals+Depression (4), Other Screenings+Occupation (5), Specialized Care+Consent+Review (6), Confirmation (7)
  const totalSteps = 7
  const currentStep = 3

  return (
    <div className="min-h-screen bg-cairos-bg p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="card-white">
          <ProgressIndicator current={currentStep} total={totalSteps} />
          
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
                          {category === 'lymphatic' && '💧'}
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
                          {conditions.map(condition => {
                            const categoryNoneKey = `${category}_None`
                            const isNone = condition === 'None'
                            const isNoneSelected = formData.conditions.includes(categoryNoneKey)
                            const categoryConditions = conditions.filter(c => c !== 'None')
                            const hasAnyCategoryCondition = categoryConditions.some(c => formData.conditions.includes(c))
                            const isDisabled = isNoneSelected && !isNone
                            
                            return (
                              <label 
                                key={`${category}-${condition}`}
                                className={`flex items-center gap-2 p-2 rounded ${
                                  isDisabled 
                                    ? 'cursor-not-allowed opacity-50' 
                                    : 'cursor-pointer hover:bg-gray-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isNone ? isNoneSelected : formData.conditions.includes(condition)}
                                  onChange={() => toggleCondition(condition, category)}
                                  disabled={isDisabled}
                                  className="w-5 h-5 rounded border-2 border-cairos-border disabled:cursor-not-allowed"
                                />
                                <span className={`text-sm ${isDisabled ? 'text-gray-400' : isNone ? 'font-medium' : ''}`}>
                                  {condition}
                                </span>
                              </label>
                            )
                          })}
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

                {/* Additional Concerns */}
                <div className="mt-6">
                  <FormField label="Anything else you want your therapist to know? (optional, select all that apply)">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {ADDITIONAL_CONCERNS_OPTIONS.map(option => (
                        <label 
                          key={option}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={formData.anythingElse.includes(option)}
                            onChange={(e) => {
                              const checked = e.target.checked
                              setFormData(prev => ({
                                ...prev,
                                anythingElse: checked
                                  ? [...prev.anythingElse, option]
                                  : prev.anythingElse.filter(o => o !== option),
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

                {showMedicationRequired && (
                  <div className="card bg-yellow-50 border border-yellow-200 mt-6">
                    <p className="font-semibold mb-2">⚠️ You selected: {formData.conditions.find(c => ['Diabetes', 'Blood thinners', 'Cancer (current/past)', 'Pacemaker'].includes(c))}</p>
                    <p className="text-sm mb-4">Please list your medications (required)</p>
                    <div className="space-y-4">
                      {formData.conditions.includes('Diabetes') && (
                        <div>
                          <p className="text-sm font-medium mb-3">Select any diabetes medications you're taking:</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {COMMON_DIABETES_MEDICATIONS.map(medication => (
                              <label 
                                key={medication}
                                className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-white"
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.medications.includes(medication)}
                                  onChange={() => {
                                    if (formData.medications.includes(medication)) {
                                      removeMedication(medication)
                                    } else {
                                      setFormData(prev => ({
                                        ...prev,
                                        medications: [...prev.medications, medication]
                                      }))
                                    }
                                  }}
                                  className="w-5 h-5 rounded border-2 border-cairos-border"
                                />
                                <span className="text-sm">{medication}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium mb-2">Or type any other medications if they're not listed above:</p>
                        <textarea
                          value={formData.otherMedications}
                          onChange={(e) => setFormData(prev => ({ ...prev, otherMedications: e.target.value }))}
                          className="input-field w-full min-h-[100px]"
                          placeholder="List any other medications, vitamins, or supplements (name and dosage if known)..."
                          maxLength={1000}
                        />
                        <p className="text-xs text-gray-500 mt-1">Don't worry about exact spelling - we'll review together</p>
                      </div>
                      {formData.medications.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Selected medications:</p>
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

            {/* Section 4: Surgery History */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Surgery History</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {formData.surgeries.map((surgery) => (
                  <div key={surgery.id} className="card bg-gray-50 p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField label="Surgery Type">
                        <select
                          value={surgery.type}
                          onChange={(e) => updateSurgery(surgery.id, 'type', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          {SURGERY_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Date">
                        <QuickSelectButtons
                          options={[
                            { value: 'this_year', label: 'This year' },
                            { value: 'last_year', label: 'Last year' },
                            { value: '2_plus_years', label: '2+ years ago' },
                            { value: 'longer_ago', label: 'Longer ago' },
                          ]}
                          selected={surgery.date}
                          onChange={(value) => updateSurgery(surgery.id, 'date', value)}
                        />
                      </FormField>

                      <FormField label="How did it go?">
                        <select
                          value={surgery.outcome}
                          onChange={(e) => updateSurgery(surgery.id, 'outcome', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          <option value="improved">Improved</option>
                          <option value="discharged">Discharged</option>
                          <option value="no_change">No Change</option>
                          <option value="complications">Complications</option>
                        </select>
                      </FormField>

                      <FormField label="Current Status">
                        <select
                          value={surgery.status}
                          onChange={(e) => updateSurgery(surgery.id, 'status', e.target.value)}
                          className="input-field"
                        >
                          <option value="">Select...</option>
                          <option value="active">Active</option>
                          <option value="under_md_care">Under MD Care</option>
                          <option value="discharged">Discharged</option>
                        </select>
                      </FormField>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => removeSurgery(surgery.id)}
                      className="text-cairos-alert text-sm hover:underline"
                    >
                      Remove surgery
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSurgery}
                  className="btn-secondary"
                >
                  + Add Surgery
                </button>
              </div>
            </div>

            {/* Section 5: Medication History */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold mb-4">Medication History</h3>
              <div className="border-t border-cairos-border pt-6 space-y-6">
                {suggestedMedications.length > 0 && (
                  <FormField label="Select any medications you're currently taking:">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {suggestedMedications.map(medication => (
                        <label 
                          key={medication}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="checkbox"
                            checked={formData.selectedMedications.includes(medication)}
                            onChange={() => toggleMedication(medication)}
                            className="w-5 h-5 rounded border-2 border-cairos-border"
                          />
                          <span className="text-sm">{medication}</span>
                        </label>
                      ))}
                    </div>
                  </FormField>
                )}

                <FormField label="Any other medications not listed above? (select all that apply)">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {OTHER_MEDICATION_OPTIONS.map(medication => (
                      <label 
                        key={medication}
                        className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={formData.selectedMedications.includes(medication)}
                          onChange={() => toggleMedication(medication)}
                          className="w-5 h-5 rounded border-2 border-cairos-border"
                        />
                        <span className="text-sm">{medication}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    If you don't see your medication listed, your therapist will review it with you at your visit.
                  </p>
                </FormField>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={() => router.push('/booking/symptoms')}
                className="btn-secondary flex-1"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Continue to Safety Check
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

