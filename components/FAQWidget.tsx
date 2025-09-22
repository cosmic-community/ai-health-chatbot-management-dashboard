import { getFAQContent } from '@/lib/cosmic'
import { FAQContent } from '@/types'
import { MessageCircle, TrendingUp, HelpCircle } from 'lucide-react'

export default async function FAQWidget() {
  const faqs = await getFAQContent()
  const faqContent = faqs.slice(0, 4).map(faq => faq as FAQContent)

  const categoryCount = faqs.reduce((acc, faq) => {
    const categoryKey = (faq as FAQContent).metadata?.category?.key || 'general'
    acc[categoryKey] = (acc[categoryKey] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const averageConfidence = faqs.reduce((acc, faq) => {
    const confidence = (faq as FAQContent).metadata?.confidence_score || 0
    return acc + confidence
  }, 0) / faqs.length

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <MessageCircle className="h-5 w-5 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">FAQ Knowledge Base</h2>
        </div>
        <span className="text-sm text-gray-500">{faqs.length} entries</span>
      </div>

      {faqContent.length === 0 ? (
        <div className="text-center py-12">
          <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No FAQ content</h3>
          <p className="mt-1 text-sm text-gray-500">Add questions and answers for the chatbot</p>
        </div>
      ) : (
        <div className="space-y-4">
          {faqContent.map((faq) => (
            <div key={faq.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <HelpCircle className="h-4 w-4 text-blue-600" />
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-1">
                      {faq.metadata.question_en}
                    </h3>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {faq.metadata.category.value}
                    </span>
                    {faq.metadata.confidence_score && (
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        <span className="text-xs text-gray-600">{faq.metadata.confidence_score}% confidence</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2" 
                       dangerouslySetInnerHTML={{ 
                         __html: faq.metadata.answer_en.substring(0, 120) + '...' 
                       }} />
                  
                  <div className="text-xs text-gray-500">
                    Keywords: {faq.metadata.keywords.split(',').slice(0, 3).join(', ')}...
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statistics */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-900">{Math.round(averageConfidence)}%</div>
            <div className="text-xs text-gray-500">Avg Confidence</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-purple-600">{Object.keys(categoryCount).length}</div>
            <div className="text-xs text-gray-500">Categories</div>
          </div>
        </div>
        
        <h4 className="text-sm font-medium text-gray-900 mb-2">Top Categories</h4>
        <div className="space-y-1">
          {Object.entries(categoryCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([category, count]) => (
              <div key={category} className="flex justify-between items-center">
                <span className="text-xs text-gray-600 capitalize">{category}</span>
                <span className="text-xs font-medium text-gray-900">{count}</span>
              </div>
            ))}
        </div>
      </div>

      {faqs.length > 4 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all {faqs.length} FAQs →
          </button>
        </div>
      )}
    </div>
  )
}