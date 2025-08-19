import React from 'react';
import { Schedule } from '../types/schedule';
import { Activity, activities } from '../data/activities';

interface ScheduleViewProps {
  schedule: Schedule;
  suggestedActivities?: Activity[];
  onAddActivity?: (activity: Activity) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({ 
  schedule, 
  suggestedActivities = [],
  onAddActivity
}) => {
  const getActivity = (activityId: string | null): Activity | null => {
    if (!activityId) return null;
    return activities.find(a => a.id === activityId) || null;
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const calculateTotalCost = () => {
    return schedule.slots.reduce((total, slot) => {
      const activity = getActivity(slot.activityId);
      return total + (activity?.price || 0);
    }, 0);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">旅行スケジュール</h2>
          <div className="text-right">
            <p className="text-sm text-gray-600">合計費用</p>
            <p className="text-2xl font-bold text-blue-600">${calculateTotalCost()}</p>
          </div>
        </div>

        <div className="space-y-4">
          {schedule.slots.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p>アクティビティを選択してスケジュールを生成してください</p>
            </div>
          ) : (
            schedule.slots.map((slot, index) => {
              const activity = getActivity(slot.activityId);
              const isBreak = !activity;

              return (
                <div key={index} className="relative">
                  {index > 0 && (
                    <div className="absolute left-8 -top-4 w-0.5 h-4 bg-gray-300"></div>
                  )}
                  
                  <div className={`flex gap-4 ${isBreak ? 'opacity-75' : ''}`}>
                    <div className="flex-shrink-0 w-16 text-sm font-medium text-gray-600">
                      <div>{formatTime(slot.startTime)}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        ↓
                      </div>
                      <div>{formatTime(slot.endTime)}</div>
                    </div>

                    {activity ? (
                      <div className="flex-grow">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex gap-4">
                            <img 
                              src={activity.imageUrl} 
                              alt={activity.name}
                              className="w-24 h-24 object-cover rounded-lg"
                            />
                            <div className="flex-grow">
                              <h3 className="font-bold text-lg text-gray-800 mb-1">
                                {activity.name}
                              </h3>
                              <p className="text-sm text-gray-600 mb-2">
                                {activity.location}
                              </p>
                              <div className="flex items-center gap-4 text-sm">
                                <span className="flex items-center text-gray-600">
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  {Math.floor(activity.duration / 60)}時間{activity.duration % 60 > 0 && `${activity.duration % 60}分`}
                                </span>
                                <span className="font-semibold text-blue-600">
                                  ${activity.price}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-grow">
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-700">
                                {slot.startTime >= '07:00' && slot.startTime <= '09:00' ? '朝食' :
                                 slot.startTime >= '12:00' && slot.startTime <= '14:00' ? '昼食' :
                                 slot.startTime >= '18:00' && slot.startTime <= '20:00' ? '夕食' : '休憩'}
                              </h3>
                              <p className="text-sm text-gray-500">食事・休憩時間</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {suggestedActivities.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">おすすめアクティビティ</h3>
          <p className="text-sm text-gray-600 mb-4">空き時間に追加できるアクティビティ</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {suggestedActivities.map(activity => (
              <div key={activity.id} className="relative group">
                <div className="relative overflow-hidden rounded-lg">
                  <img 
                    src={activity.imageUrl} 
                    alt={activity.name}
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 text-white">
                    <h4 className="font-semibold text-sm">{activity.name}</h4>
                    <p className="text-xs opacity-90">{Math.floor(activity.duration / 60)}時間{activity.duration % 60 > 0 && `${activity.duration % 60}分`}</p>
                  </div>
                </div>
                {onAddActivity && (
                  <button
                    onClick={() => onAddActivity(activity)}
                    className="mt-2 w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                  >
                    追加する
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};