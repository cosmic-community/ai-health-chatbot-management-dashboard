import { getVaccinationSchedules } from '@/lib/cosmic'
import { VaccinationSchedule } from '@/types'
import { Syringe, Users, Clock } from 'lucide-react'

export default async function VaccinationWidget() {
  const schedules = await getVaccinationSchedules()
  const vaccinationSchedules = schedules.slice(0, 3).map(schedule => schedule as VaccinationSchedule)
  
  const activeSchedules = schedules.filter(schedule => 
    (schedule as VaccinationSchedule).metadata?.is_active
  ).length

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Syringe className="h-5 w-5 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Vaccination Programs</h2>
        </div>
        <span className="text-sm text-gray-500">{activeSchedules} active</span>
      </div>

      {vaccinationSchedules.length === 0 ? (
        <div className="text-center py-12">
          <Syringe className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No vaccination schedules</h3>
          <p className="mt-1 text-sm text-gray-500">Add immunization programs</p>
        </div>
      ) : (
        <div className="space-y-4">
          {vaccinationSchedules.map((schedule) => (
            <div key={schedule.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-sm font-medium text-gray-900">
                      {schedule.metadata.vaccine_name}
                    </h3>
                    {schedule.metadata.is_active ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Inactive
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500 mb-2">
                    <div className="flex items-center space-x-1">
                      <Users className="h-3 w-3" />
                      <span>{schedule.metadata.age_group}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{schedule.metadata.dosage_info}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {schedule.metadata.schedule_en?.substring(0, 120)}...
                  </p>
                </div>
              </div>

              {schedule.metadata.side_effects_en && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                  <h4 className="text-xs font-medium text-yellow-800 mb-1">Common Side Effects</h4>
                  <p className="text-xs text-yellow-700">
                    {schedule.metadata.side_effects_en?.substring(0, 100)}...
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-900">{schedules.length}</div>
            <div className="text-xs text-gray-500">Total Programs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-green-600">{activeSchedules}</div>
            <div className="text-xs text-gray-500">Active Campaigns</div>
          </div>
        </div>
      </div>

      {schedules.length > 3 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all {schedules.length} programs →
          </button>
        </div>
      )}
    </div>
  )
}