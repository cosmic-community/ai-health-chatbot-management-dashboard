import { 
  getHealthTopics, 
  getVaccinationSchedules, 
  getHealthAlerts, 
  getFAQContent, 
  getLanguages 
} from '@/lib/cosmic'
import { Activity, Shield, Syringe, MessageCircle, Globe, AlertTriangle } from 'lucide-react'

export default async function DashboardStats() {
  const [
    healthTopics,
    vaccinationSchedules,
    healthAlerts,
    faqContent,
    languages
  ] = await Promise.all([
    getHealthTopics(),
    getVaccinationSchedules(),
    getHealthAlerts(),
    getFAQContent(),
    getLanguages()
  ])

  const activeVaccinations = vaccinationSchedules.filter(v => v.metadata?.is_active).length
  const activeAlerts = healthAlerts.length
  const supportedLanguages = languages.filter(l => l.metadata?.is_active).length

  // Calculate critical alerts
  const criticalAlerts = healthAlerts.filter(alert => 
    alert.metadata?.severity?.key === 'critical'
  ).length

  const stats = [
    {
      name: 'Health Topics',
      value: healthTopics.length,
      icon: Activity,
      color: 'text-blue-600 bg-blue-100',
      description: 'Medical conditions covered'
    },
    {
      name: 'Active Vaccines',
      value: activeVaccinations,
      icon: Syringe,
      color: 'text-green-600 bg-green-100',
      description: 'Current vaccination programs'
    },
    {
      name: 'Health Alerts',
      value: activeAlerts,
      icon: criticalAlerts > 0 ? AlertTriangle : Shield,
      color: criticalAlerts > 0 ? 'text-red-600 bg-red-100' : 'text-orange-600 bg-orange-100',
      description: criticalAlerts > 0 ? `${criticalAlerts} critical alerts` : 'Active health alerts'
    },
    {
      name: 'FAQ Entries',
      value: faqContent.length,
      icon: MessageCircle,
      color: 'text-purple-600 bg-purple-100',
      description: 'Chatbot knowledge base'
    },
    {
      name: 'Languages',
      value: supportedLanguages,
      icon: Globe,
      color: 'text-indigo-600 bg-indigo-100',
      description: 'Multilingual support'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.name} className="stat-card">
            <div className="flex items-center">
              <div className={`rounded-md p-3 ${stat.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.description}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}