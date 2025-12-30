'use client'

import { useRouter } from 'next/navigation'

export default function ReturningPatientPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4">
      <div className="card-white max-w-2xl w-full text-center">
        <h1 className="mb-6 text-cairos-primary">Returning Patient</h1>
        <p className="text-lg mb-8 text-gray-700">
          Returning patient intake form coming soon
        </p>
        <button
          onClick={() => router.push('/')}
          className="btn-secondary"
        >
          Back to Home
        </button>
      </div>
    </div>
  )
}


