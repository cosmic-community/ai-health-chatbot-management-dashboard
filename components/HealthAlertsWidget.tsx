import { getHealthAlerts } from '@/lib/cosmic'
import { HealthAlert } from '@/types'
import { AlertTriangle, Calendar, MapPin } from 'lucide-react'
import { getSeverityColor, formatDate, getAlertTypeIcon } from '@/lib/utils'

export default async function HealthAlertsWidget() {
  const alerts = await getHealthAlerts()
  const recentAlerts = alerts.slice(0, 5).map(alert => alert as HealthAlert)

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <h2 className="text-xl font-semibold text-gray-900">Health Alerts</h2>
        </div>
        <span className="text-sm text-gray-500">{alerts.length} total</span>
      </div>

      {recentAlerts.length === 0 ? (
        <div className="text-center py-12">
          <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No active alerts</h3>
          <p className="mt-1 text-sm text-gray-500">All systems operating normally</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recentAlerts.map((alert) => (
            <div key={alert.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">{getAlertTypeIcon(alert.metadata.alert_type.key)}</span>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-1">
                        {alert.metadata.title_en}
                      </h3>
                      <span className={`alert-badge ${getSeverityColor(alert.metadata.severity.key)}`}>
                        {alert.metadata.severity.value}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-2" 
                         dangerouslySetInnerHTML={{ __html: alert.metadata.message_en.substring(0, 150) + '...' }} />
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-3 w-3" />
                        <span>{alert.metadata.affected_areas.split(',')[0].trim()}...</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>Valid until {formatDate(alert.metadata.valid_until)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {alerts.length > 5 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all {alerts.length} alerts →
          </button>
        </div>
      )}
    </div>
  )
}