interface QuickSelectButtonsProps {
  options: { value: string; label: string }[]
  selected?: string
  onChange: (value: string) => void
  className?: string
}

export default function QuickSelectButtons({
  options,
  selected,
  onChange,
  className = '',
}: QuickSelectButtonsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`px-6 py-3 rounded-cairos font-medium transition-colors min-h-[44px] ${
            selected === option.value
              ? 'bg-cairos-primary text-white'
              : 'bg-white text-gray-900 border-2 border-gray-300 hover:bg-gray-50'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}


