'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="flex justify-center mb-4">
          <AlertTriangle className="h-12 w-12 text-red-600" />
        </div>
        
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          Something went wrong!
        </h1>
        
        <p className="text-gray-600 mb-6">
          There was an error loading the health chatbot dashboard. This could be due to a temporary issue with the content management system.
        </p>
        
        <div className="space-y-3">
          <button
            onClick={() => reset()}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try again</span>
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="w-full text-gray-600 hover:text-gray-900 px-4 py-2 text-sm"
          >
            Reload page
          </button>
        </div>
        
        {error.digest && (
          <div className="mt-4 text-xs text-gray-500">
            Error ID: {error.digest}
          </div>
        )}
      </div>
    </div>
  )
}