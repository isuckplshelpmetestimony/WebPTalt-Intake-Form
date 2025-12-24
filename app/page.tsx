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
        <button
          onClick={() => router.push('/booking/contact')}
          className="btn-primary"
        >
          Get Started
        </button>
      </div>
    </div>
  )
}

