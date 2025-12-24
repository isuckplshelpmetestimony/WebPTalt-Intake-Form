import { ReactNode } from 'react'

interface FormFieldProps {
  label: string | ReactNode
  required?: boolean
  error?: string
  children: ReactNode
  helperText?: string
}

export default function FormField({ label, required, error, children, helperText }: FormFieldProps) {
  return (
    <div className="mb-6">
      <label className="block text-lg font-medium text-gray-900 mb-2">
        {label}
        {required && <span className="text-cairos-alert ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-cairos-alert flex items-center gap-1">
          <span>⚠️</span>
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}

