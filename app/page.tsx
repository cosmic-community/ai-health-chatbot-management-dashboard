import { Suspense } from 'react'
import DashboardHeader from '@/components/DashboardHeader'
import DashboardStats from '@/components/DashboardStats'
import HealthAlertsWidget from '@/components/HealthAlertsWidget'
import HealthTopicsWidget from '@/components/HealthTopicsWidget'
import VaccinationWidget from '@/components/VaccinationWidget'
import FAQWidget from '@/components/FAQWidget'
import LanguagesWidget from '@/components/LanguagesWidget'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Health Chatbot Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Manage your AI-driven public health chatbot content and multilingual health information
          </p>
        </div>

        {/* Dashboard Statistics */}
        <Suspense fallback={<LoadingSpinner />}>
          <DashboardStats />
        </Suspense>

        {/* Main Content Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {/* Health Alerts */}
          <div className="lg:col-span-2">
            <Suspense fallback={<LoadingSpinner />}>
              <HealthAlertsWidget />
            </Suspense>
          </div>

          {/* Languages */}
          <div className="lg:col-span-1">
            <Suspense fallback={<LoadingSpinner />}>
              <LanguagesWidget />
            </Suspense>
          </div>

          {/* Health Topics */}
          <div className="lg:col-span-1">
            <Suspense fallback={<LoadingSpinner />}>
              <HealthTopicsWidget />
            </Suspense>
          </div>

          {/* Vaccination Schedules */}
          <div className="lg:col-span-1">
            <Suspense fallback={<LoadingSpinner />}>
              <VaccinationWidget />
            </Suspense>
          </div>

          {/* FAQ Content */}
          <div className="lg:col-span-1">
            <Suspense fallback={<LoadingSpinner />}>
              <FAQWidget />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  )
}