'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProgressIndicator from '@/components/ProgressIndicator'
import FormField from '@/components/FormField'
import QuickSelectButtons from '@/components/QuickSelectButtons'

const INSURANCE_OPTIONS = [
  'Medicare',
  'Blue Cross Blue Shield',
  'Aetna',
  'UnitedHealthcare',
  'Cigna',
  'Other',
  "I don't have insurance / I'll pay cash",
]

export default function ContactPage() {
  const router = useRouter()
  const [hasTriggers, setHasTriggers] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    phone: '',
    email: '',
    entryDate: '',
    insuranceCompany: '',
    memberId: '',
    bringCard: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validatePhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '')
    return digits.length === 10
  }

  useEffect(() => {
    // Detect page refresh and clear sessionStorage
    // Only check on mount, not on router changes
    const checkRefresh = () => {
      if (typeof window !== 'undefined' && performance.getEntriesByType) {
        try {
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
          if (navigation && navigation.type === 'reload') {
            // Clear all sessionStorage on refresh
            sessionStorage.clear()
            window.location.href = '/'
            return true
          }
        } catch (e) {
          // Performance API not available, continue normally
        }
      }
      return false
    }

    if (checkRefresh()) {
      return
    }

    // Check for existing triggers to determine total steps
    const triggers = JSON.parse(sessionStorage.getItem('healthHistoryTriggers') || '{}')
    setHasTriggers(triggers.lymphedema || triggers.pelvicFloor || triggers.age65Plus)

    // Load saved data
    const saved = sessionStorage.getItem('bookingData')
    if (saved) {
      const savedData = JSON.parse(saved)
      setFormData(prev => ({
        ...prev,
        ...savedData,
        insuranceCompany: savedData.insurance?.insuranceCompany || '',
        memberId: savedData.insurance?.memberId || '',
        bringCard: savedData.insurance?.bringCard || false,
      }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty deps - only run on mount

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '')
    if (digits.length <= 3) return digits
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
  }

  const handleChange = (field: string, value: string | boolean) => {
    if (field === 'phone') {
      value = formatPhone(value as string) as any
    }
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required'
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
    }
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required'
    } else {
      const dob = new Date(formData.dateOfBirth)
      if (dob > new Date()) {
        newErrors.dateOfBirth = 'Date of birth must be in the past'
      }
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required'
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number'
    }
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Store in sessionStorage
    const bookingData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      dateOfBirth: formData.dateOfBirth,
      phone: formData.phone,
      email: formData.email,
      entryDate: formData.entryDate,
      insurance: {
        insuranceCompany: formData.insuranceCompany,
        memberId: formData.memberId,
        bringCard: formData.bringCard,
      }
    }
    sessionStorage.setItem('bookingData', JSON.stringify(bookingData))
    router.push('/booking/symptoms')
  }

  const isFormValid = true // Proof of concept: Always allow continue

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4 py-12">
      <div className="card max-w-[600px] w-full">
        <ProgressIndicator current={1} total={7} />
        
        <h2 className="text-3xl font-bold mb-2">Schedule Your Physical Therapy Appointment</h2>
        <p className="text-lg text-gray-600 mb-8">Let's start with some basic information</p>

        <form onSubmit={handleSubmit}>
          {/* Contact Information Section */}
          <div className="mb-8">
            <h3 className="text-2xl font-semibold mb-4">Contact Information</h3>
            <div className="border-t border-cairos-border pt-6 space-y-6">
              <FormField label="First Name" required error={errors.firstName}>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  className={`input-field ${errors.firstName ? 'input-error' : ''}`}
                  placeholder="Enter your first name"
                />
              </FormField>

              <FormField label="Last Name" required error={errors.lastName}>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  className={`input-field ${errors.lastName ? 'input-error' : ''}`}
                  placeholder="Enter your last name"
                />
              </FormField>

              <FormField 
                label="Date of Birth" 
                required 
                error={errors.dateOfBirth}
                helperText="We use this to calculate your age"
              >
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className={`input-field ${errors.dateOfBirth ? 'input-error' : ''}`}
                  max={new Date().toISOString().split('T')[0]}
                />
              </FormField>

              <FormField label="Phone" required error={errors.phone}>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className={`input-field ${errors.phone ? 'input-error' : ''}`}
                  placeholder="(555) 123-4567"
                  maxLength={14}
                />
              </FormField>

              <FormField label="Email" required error={errors.email}>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`input-field ${errors.email ? 'input-error' : ''}`}
                  placeholder="your.email@example.com"
                />
              </FormField>

              <FormField label="Entry Date">
                <QuickSelectButtons
                  options={[
                    { value: 'today', label: 'Today' },
                    { value: 'yesterday', label: 'Yesterday' },
                    { value: 'longer_ago', label: 'Longer ago' },
                  ]}
                  selected={formData.entryDate}
                  onChange={(value) => setFormData(prev => ({ ...prev, entryDate: value }))}
                />
              </FormField>
            </div>
          </div>

          {/* Insurance Information Section */}
          <div className="mb-8">
            <h3 className="text-2xl font-semibold mb-4">Insurance Information</h3>
            <p className="text-lg text-gray-600 mb-4">This helps us verify your coverage</p>
            <div className="border-t border-cairos-border pt-6 space-y-6">
              <FormField label="Insurance Company" required error={errors.insuranceCompany}>
                <select
                  value={formData.insuranceCompany}
                  onChange={(e) => handleChange('insuranceCompany', e.target.value)}
                  className={`input-field ${errors.insuranceCompany ? 'input-error' : ''}`}
                >
                  <option value="">Select your insurance</option>
                  {INSURANCE_OPTIONS.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>

              <FormField label="Member ID" required error={errors.memberId}>
                <input
                  type="text"
                  value={formData.memberId}
                  onChange={(e) => handleChange('memberId', e.target.value)}
                  className={`input-field ${errors.memberId ? 'input-error' : ''}`}
                  placeholder="Enter your member ID"
                />
              </FormField>

              <div className="mb-6">
                <p className="text-lg font-medium mb-4">Upload Insurance Card (optional)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="border-2 border-dashed border-cairos-border rounded-cairos p-6 text-center">
                    <p className="text-sm text-gray-600 mb-2">Front of card</p>
                    <div className="flex gap-2 justify-center">
                      <button type="button" className="text-sm text-cairos-primary hover:underline">
                        📷 Take Photo
                      </button>
                      <span className="text-gray-400">|</span>
                      <button type="button" className="text-sm text-cairos-primary hover:underline">
                        📁 Upload File
                      </button>
                    </div>
                  </div>
                  <div className="border-2 border-dashed border-cairos-border rounded-cairos p-6 text-center">
                    <p className="text-sm text-gray-600 mb-2">Back of card</p>
                    <div className="flex gap-2 justify-center">
                      <button type="button" className="text-sm text-cairos-primary hover:underline">
                        📷 Take Photo
                      </button>
                      <span className="text-gray-400">|</span>
                      <button type="button" className="text-sm text-cairos-primary hover:underline">
                        📁 Upload File
                      </button>
                    </div>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.bringCard}
                    onChange={(e) => handleChange('bringCard', e.target.checked)}
                    className="w-5 h-5 rounded border-2 border-cairos-border"
                  />
                  <span className="text-base">I'll bring my insurance card to the appointment</span>
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary mt-6"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  )
}

