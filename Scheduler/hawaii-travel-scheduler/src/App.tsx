import { useState } from 'react';
import { ActivityList } from './components/ActivityList';
import { ScheduleView } from './components/ScheduleView';
import { ScheduleGenerator } from './utils/scheduler';
import { Activity, activities } from './data/activities';
import { Schedule } from './types/schedule';

function App() {
  const [selectedActivities, setSelectedActivities] = useState<Activity[]>([]);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [suggestedActivities, setSuggestedActivities] = useState<Activity[]>([]);
  const [activeView, setActiveView] = useState<'select' | 'schedule'>('select');

  const handleActivitiesSelected = (activities: Activity[]) => {
    setSelectedActivities(activities);
  };

  const generateSchedule = () => {
    if (selectedActivities.length === 0) {
      alert('アクティビティを選択してください');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const newSchedule = ScheduleGenerator.generateSchedule(selectedActivities, today);
    setSchedule(newSchedule);
    
    const suggestions = ScheduleGenerator.suggestActivities(newSchedule, activities, 3);
    setSuggestedActivities(suggestions);
    
    setActiveView('schedule');
  };

  const handleAddSuggestedActivity = (activity: Activity) => {
    const updatedActivities = [...selectedActivities, activity];
    setSelectedActivities(updatedActivities);
    
    const today = new Date().toISOString().split('T')[0];
    const newSchedule = ScheduleGenerator.generateSchedule(updatedActivities, today);
    setSchedule(newSchedule);
    
    const suggestions = ScheduleGenerator.suggestActivities(newSchedule, activities, 3);
    setSuggestedActivities(suggestions);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Hawaii Travel Scheduler
              </h1>
            </div>
            
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveView('select')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeView === 'select'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                アクティビティ選択
              </button>
              <button
                onClick={() => setActiveView('schedule')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeView === 'schedule'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                スケジュール
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeView === 'select' ? (
          <div>
            <div className="mb-8 text-center">
              <h2 className="text-4xl font-bold text-gray-800 mb-4">
                ハワイ旅行を計画しましょう
              </h2>
              <p className="text-lg text-gray-600">
                お好みのアクティビティを選んで、完璧な1日のスケジュールを作成します
              </p>
            </div>

            <ActivityList onActivitiesSelected={handleActivitiesSelected} />
            
            {selectedActivities.length > 0 && (
              <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40">
                <button
                  onClick={generateSchedule}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 flex items-center space-x-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>スケジュールを生成 ({selectedActivities.length})</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-8 text-center">
              <h2 className="text-4xl font-bold text-gray-800 mb-4">
                あなたの旅行プラン
              </h2>
              <p className="text-lg text-gray-600">
                分単位で最適化された1日のスケジュール
              </p>
            </div>

            {schedule && (
              <ScheduleView 
                schedule={schedule} 
                suggestedActivities={suggestedActivities}
                onAddActivity={handleAddSuggestedActivity}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;