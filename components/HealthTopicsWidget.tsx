import { getHealthTopics } from '@/lib/cosmic'
import { HealthTopic } from '@/types'
import { Activity, Eye, ArrowRight } from 'lucide-react'
import { getCategoryColor, getPriorityIcon } from '@/lib/utils'

export default async function HealthTopicsWidget() {
  const topics = await getHealthTopics()
  const healthTopics = topics.slice(0, 4).map(topic => topic as HealthTopic)

  const categoryCount = topics.reduce((acc, topic) => {
    const categoryKey = (topic as HealthTopic).metadata?.category?.key || 'other'
    acc[categoryKey] = (acc[categoryKey] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Health Topics</h2>
        </div>
        <span className="text-sm text-gray-500">{topics.length} total</span>
      </div>

      {healthTopics.length === 0 ? (
        <div className="text-center py-12">
          <Activity className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No health topics</h3>
          <p className="mt-1 text-sm text-gray-500">Start by adding medical conditions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {healthTopics.map((topic) => (
            <div key={topic.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">{getPriorityIcon(topic.metadata.priority.key)}</span>
                    <h3 className="text-sm font-medium text-gray-900">
                      {topic.metadata.topic_name}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(topic.metadata.category.key)}`}>
                      {topic.metadata.category.value}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {topic.metadata.symptoms_en?.substring(0, 100)}...
                  </p>

                  {topic.metadata.health_image && (
                    <div className="mb-3">
                      <img 
                        src={`${topic.metadata.health_image.imgix_url}?w=300&h=100&fit=crop&auto=format,compress`}
                        alt={topic.metadata.topic_name}
                        width="300"
                        height="100"
                        className="w-full h-20 object-cover rounded-md"
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Eye className="h-3 w-3" />
                      <span>Priority: {topic.metadata.priority.value}</span>
                    </div>
                    <button className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800">
                      <span>View details</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Statistics */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Categories</h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(categoryCount).map(([category, count]) => (
            <span key={category} className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${getCategoryColor(category)}`}>
              {category}: {count}
            </span>
          ))}
        </div>
      </div>

      {topics.length > 4 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all {topics.length} topics →
          </button>
        </div>
      )}
    </div>
  )
}