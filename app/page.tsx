'use client'

import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-cairos-bg flex items-center justify-center p-4">
      <div className="card-white max-w-2xl w-full text-center">
        <h1 className="mb-6 text-cairos-primary">PT Intake Form</h1>
        <p className="text-lg mb-8 text-gray-700">
          Schedule your Physical Therapy appointment
        </p>
        <div className="flex flex-col gap-4 max-w-md mx-auto">
          <button
            onClick={() => router.push('/booking/contact')}
            className="btn-primary"
          >
            First Time Appointment
          </button>
          <button
            onClick={() => router.push('/booking/returning')}
            className="btn-secondary"
          >
            Returning Patient
          </button>
        </div>
      </div>
    </div>
  )
}

