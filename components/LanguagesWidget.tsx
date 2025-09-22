import { getLanguages } from '@/lib/cosmic'
import { Language } from '@/types'
import { Globe, CheckCircle, XCircle } from 'lucide-react'

export default async function LanguagesWidget() {
  const languages = await getLanguages()
  const supportedLanguages = languages.map(lang => lang as Language)
  
  const activeLanguages = supportedLanguages.filter(lang => lang.metadata?.is_active).length
  const totalLanguages = supportedLanguages.length

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Globe className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-900">Language Support</h2>
        </div>
        <span className="text-sm text-gray-500">{activeLanguages}/{totalLanguages} active</span>
      </div>

      {supportedLanguages.length === 0 ? (
        <div className="text-center py-12">
          <Globe className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No languages configured</h3>
          <p className="mt-1 text-sm text-gray-500">Add language support for the chatbot</p>
        </div>
      ) : (
        <div className="space-y-3">
          {supportedLanguages.map((language) => (
            <div key={language.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">🌐</span>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        {language.metadata.language_name}
                      </h3>
                      <p className="text-xs text-gray-500">Code: {language.metadata.language_code}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  {language.metadata.is_active ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-gray-400" />
                  )}
                  <span className={`text-xs font-medium ${
                    language.metadata.is_active ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {language.metadata.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 mb-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs font-medium text-gray-700 mb-1">Default Greeting:</p>
                  <p className="text-sm">{language.metadata.default_greeting}</p>
                </div>
              </div>

              <div className="text-xs text-gray-500">
                <p className="line-clamp-2">{language.metadata.help_text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statistics */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-semibold text-indigo-600">{activeLanguages}</div>
            <div className="text-xs text-gray-500">Active Languages</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-900">{totalLanguages}</div>
            <div className="text-xs text-gray-500">Total Configured</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <button className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium text-center py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
          Manage Languages
        </button>
      </div>
    </div>
  )
}