import { Activity, Shield, Globe, FileText } from 'lucide-react'

export default function DashboardHeader() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">HealthBot CMS</span>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#alerts" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <Shield className="h-4 w-4" />
                <span>Alerts</span>
              </a>
              <a href="#topics" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <FileText className="h-4 w-4" />
                <span>Health Topics</span>
              </a>
              <a href="#languages" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <Globe className="h-4 w-4" />
                <span>Languages</span>
              </a>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="h-2 w-2 bg-green-500 rounded-full absolute -top-1 -right-1"></div>
              <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                <Activity className="h-4 w-4 text-gray-600" />
              </div>
            </div>
            <span className="text-sm text-gray-600 hidden sm:block">System Online</span>
          </div>
        </div>
      </div>
    </header>
  )
}