import React, { useState } from 'react';
import { Activity, activities } from '../data/activities';
import { ActivityCard } from './ActivityCard';

interface ActivityListProps {
  onActivitiesSelected: (activities: Activity[]) => void;
}

export const ActivityList: React.FC<ActivityListProps> = ({ onActivitiesSelected }) => {
  const [selectedActivities, setSelectedActivities] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<Activity['category'] | 'all'>('all');

  const handleActivitySelect = (activity: Activity) => {
    const newSelected = new Set(selectedActivities);
    if (newSelected.has(activity.id)) {
      newSelected.delete(activity.id);
    } else {
      newSelected.add(activity.id);
    }
    setSelectedActivities(newSelected);
    
    const selectedActivityList = activities.filter(a => newSelected.has(a.id));
    onActivitiesSelected(selectedActivityList);
  };

  const filteredActivities = filterCategory === 'all' 
    ? activities 
    : activities.filter(a => a.category === filterCategory);

  const categories: Array<Activity['category'] | 'all'> = [
    'all', 'beach', 'nature', 'cultural', 'adventure', 'dining', 'shopping'
  ];

  const getCategoryLabel = (category: Activity['category'] | 'all') => {
    const labels = {
      all: 'すべて',
      beach: 'ビーチ',
      nature: '自然',
      cultural: '文化',
      adventure: 'アドベンチャー',
      dining: 'グルメ',
      shopping: 'ショッピング'
    };
    return labels[category];
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">アクティビティを選択</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setFilterCategory(category)}
              className={`px-4 py-2 rounded-full transition-colors ${
                filterCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {getCategoryLabel(category)}
            </button>
          ))}
        </div>
      </div>

      {selectedActivities.size > 0 && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-blue-800 font-semibold">
            {selectedActivities.size}個のアクティビティが選択されています
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredActivities.map(activity => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            onSelect={handleActivitySelect}
            isSelected={selectedActivities.has(activity.id)}
          />
        ))}
      </div>
    </div>
  );
};