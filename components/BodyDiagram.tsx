'use client'

import { useState } from 'react'

interface BodyDiagramProps {
  selectedParts: string[]
  onPartClick: (part: string) => void
}

const BODY_PARTS = {
  front: [
    { id: 'Head', path: 'M 40 5 L 50 2 L 60 5 L 58 20 L 42 20 Z', label: { x: 50, y: 12 } },
    { id: 'Neck', path: 'M 45 20 L 55 20 L 55 28 L 45 28 Z', label: { x: 50, y: 24 } },
    { id: 'Shoulder (Left)', path: 'M 25 28 L 45 28 L 40 35 L 30 35 Z', label: { x: 32, y: 31 } },
    { id: 'Shoulder (Right)', path: 'M 55 28 L 75 28 L 70 35 L 60 35 Z', label: { x: 68, y: 31 } },
    { id: 'Chest', path: 'M 40 28 L 60 28 L 58 42 L 42 42 Z', label: { x: 50, y: 35 } },
    { id: 'Upper Back', path: 'M 40 28 L 60 28 L 58 42 L 42 42 Z', label: { x: 50, y: 35 } },
    { id: 'Elbow (Left)', path: 'M 20 35 L 30 35 L 28 42 L 22 42 Z', label: { x: 25, y: 38 } },
    { id: 'Elbow (Right)', path: 'M 70 35 L 80 35 L 78 42 L 72 42 Z', label: { x: 75, y: 38 } },
    { id: 'Wrist (Left)', path: 'M 15 42 L 25 42 L 23 48 L 17 48 Z', label: { x: 20, y: 45 } },
    { id: 'Wrist (Right)', path: 'M 75 42 L 85 42 L 83 48 L 77 48 Z', label: { x: 80, y: 45 } },
    { id: 'Lower Back', path: 'M 40 42 L 60 42 L 58 55 L 42 55 Z', label: { x: 50, y: 48 } },
    { id: 'Pelvis', path: 'M 42 55 L 58 55 L 56 65 L 44 65 Z', label: { x: 50, y: 60 } },
    { id: 'Groin', path: 'M 46 65 L 54 65 L 52 70 L 48 70 Z', label: { x: 50, y: 67 } },
    { id: 'Hip (Left)', path: 'M 35 60 L 45 60 L 43 70 L 37 70 Z', label: { x: 40, y: 65 } },
    { id: 'Hip (Right)', path: 'M 55 60 L 65 60 L 63 70 L 57 70 Z', label: { x: 60, y: 65 } },
    { id: 'Knee (Left)', path: 'M 38 70 L 48 70 L 46 78 L 40 78 Z', label: { x: 43, y: 74 } },
    { id: 'Knee (Right)', path: 'M 52 70 L 62 70 L 60 78 L 54 78 Z', label: { x: 57, y: 74 } },
    { id: 'Ankle (Left)', path: 'M 40 78 L 48 78 L 46 88 L 42 88 Z', label: { x: 44, y: 83 } },
    { id: 'Ankle (Right)', path: 'M 52 78 L 60 78 L 58 88 L 54 88 Z', label: { x: 56, y: 83 } },
  ],
  back: [
    { id: 'Head', path: 'M 40 5 L 50 2 L 60 5 L 58 20 L 42 20 Z', label: { x: 50, y: 12 } },
    { id: 'Neck', path: 'M 45 20 L 55 20 L 55 28 L 45 28 Z', label: { x: 50, y: 24 } },
    { id: 'Shoulder (Left)', path: 'M 25 28 L 45 28 L 40 35 L 30 35 Z', label: { x: 32, y: 31 } },
    { id: 'Shoulder (Right)', path: 'M 55 28 L 75 28 L 70 35 L 60 35 Z', label: { x: 68, y: 31 } },
    { id: 'Upper Back', path: 'M 40 28 L 60 28 L 58 42 L 42 42 Z', label: { x: 50, y: 35 } },
    { id: 'Lower Back', path: 'M 40 42 L 60 42 L 58 55 L 42 55 Z', label: { x: 50, y: 48 } },
    { id: 'Elbow (Left)', path: 'M 20 35 L 30 35 L 28 42 L 22 42 Z', label: { x: 25, y: 38 } },
    { id: 'Elbow (Right)', path: 'M 70 35 L 80 35 L 78 42 L 72 42 Z', label: { x: 75, y: 38 } },
    { id: 'Wrist (Left)', path: 'M 15 42 L 25 42 L 23 48 L 17 48 Z', label: { x: 20, y: 45 } },
    { id: 'Wrist (Right)', path: 'M 75 42 L 85 42 L 83 48 L 77 48 Z', label: { x: 80, y: 45 } },
    { id: 'Hip (Left)', path: 'M 35 60 L 45 60 L 43 70 L 37 70 Z', label: { x: 40, y: 65 } },
    { id: 'Hip (Right)', path: 'M 55 60 L 65 60 L 63 70 L 57 70 Z', label: { x: 60, y: 65 } },
    { id: 'Knee (Left)', path: 'M 38 70 L 48 70 L 46 78 L 40 78 Z', label: { x: 43, y: 74 } },
    { id: 'Knee (Right)', path: 'M 52 70 L 62 70 L 60 78 L 54 78 Z', label: { x: 57, y: 74 } },
    { id: 'Ankle (Left)', path: 'M 40 78 L 48 78 L 46 88 L 42 88 Z', label: { x: 44, y: 83 } },
    { id: 'Ankle (Right)', path: 'M 52 78 L 60 78 L 58 88 L 54 88 Z', label: { x: 56, y: 83 } },
  ],
}

export default function BodyDiagram({ selectedParts, onPartClick }: BodyDiagramProps) {
  const [view, setView] = useState<'front' | 'back'>('front')
  const parts = BODY_PARTS[view]

  return (
    <div className="w-full">
      {/* View Toggle */}
      <div className="flex gap-2 mb-4 justify-center">
        <button
          type="button"
          onClick={() => setView('front')}
          className={`px-4 py-2 rounded-cairos text-sm font-medium transition-colors ${
            view === 'front'
              ? 'bg-cairos-primary text-white'
              : 'bg-white text-gray-600 border-2 border-cairos-border hover:border-cairos-primary'
          }`}
        >
          Front View
        </button>
        <button
          type="button"
          onClick={() => setView('back')}
          className={`px-4 py-2 rounded-cairos text-sm font-medium transition-colors ${
            view === 'back'
              ? 'bg-cairos-primary text-white'
              : 'bg-white text-gray-600 border-2 border-cairos-border hover:border-cairos-primary'
          }`}
        >
          Back View
        </button>
      </div>

      {/* Body Diagram */}
      <div className="relative w-full max-w-md mx-auto bg-white rounded-cairos p-6" style={{ minHeight: '500px' }}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{ touchAction: 'none' }}
        >

          {/* Interactive body parts */}
          {parts.map((part) => {
            const isSelected = selectedParts.includes(part.id)
            return (
              <g key={part.id}>
                <path
                  d={part.path}
                  fill={isSelected ? '#333f91' : 'rgba(51, 63, 145, 0.15)'}
                  stroke={isSelected ? '#333f91' : '#D1D5DB'}
                  strokeWidth={isSelected ? '2' : '1'}
                  className="cursor-pointer hover:fill-cairos-primary/30 hover:stroke-cairos-primary transition-all"
                  onClick={() => onPartClick(part.id)}
                  onTouchStart={(e) => {
                    e.preventDefault()
                    onPartClick(part.id)
                  }}
                  style={{ touchAction: 'manipulation' }}
                >
                  <title>{part.id}</title>
                </path>
                {/* Muscle segmentation lines for selected parts */}
                {isSelected && view === 'front' && (
                  <>
                    {part.id === 'Chest' && (
                      <>
                        <line x1="48" y1="32" x2="48" y2="40" stroke="#1e3a8a" strokeWidth="0.5" />
                        <line x1="52" y1="32" x2="52" y2="40" stroke="#1e3a8a" strokeWidth="0.5" />
                      </>
                    )}
                    {part.id === 'Lower Back' && (
                      <line x1="50" y1="42" x2="50" y2="55" stroke="#1e3a8a" strokeWidth="0.5" />
                    )}
                  </>
                )}
                {isSelected && view === 'back' && (
                  <>
                    {part.id === 'Upper Back' && (
                      <>
                        <line x1="45" y1="32" x2="55" y2="32" stroke="#1e3a8a" strokeWidth="0.5" />
                        <line x1="50" y1="28" x2="50" y2="40" stroke="#1e3a8a" strokeWidth="0.5" />
                      </>
                    )}
                    {part.id === 'Lower Back' && (
                      <>
                        <line x1="50" y1="42" x2="50" y2="55" stroke="#1e3a8a" strokeWidth="0.5" />
                        <line x1="45" y1="48" x2="55" y2="48" stroke="#1e3a8a" strokeWidth="0.5" />
                      </>
                    )}
                  </>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Selected parts list */}
      {selectedParts.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Selected areas:</p>
          <div className="flex flex-wrap gap-2">
            {selectedParts.map(part => (
              <span
                key={part}
                className="inline-flex items-center gap-2 bg-cairos-primary/10 text-cairos-primary px-3 py-1 rounded-full text-sm"
              >
                {part} ✓
                <button
                  type="button"
                  onClick={() => onPartClick(part)}
                  className="hover:underline font-medium"
                >
                  Remove
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

