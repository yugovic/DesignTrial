import React from 'react';
import { Activity } from '../data/activities';

interface ActivityCardProps {
  activity: Activity;
  onSelect: (activity: Activity) => void;
  isSelected: boolean;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ activity, onSelect, isSelected }) => {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}時間${mins > 0 ? `${mins}分` : ''}`;
    }
    return `${mins}分`;
  };

  const getCategoryColor = (category: Activity['category']) => {
    const colors = {
      beach: 'bg-blue-500',
      nature: 'bg-green-500',
      cultural: 'bg-purple-500',
      adventure: 'bg-orange-500',
      dining: 'bg-red-500',
      shopping: 'bg-pink-500'
    };
    return colors[category];
  };

  const getCategoryLabel = (category: Activity['category']) => {
    const labels = {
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
    <div 
      className={`relative overflow-hidden rounded-xl shadow-lg transition-all duration-300 cursor-pointer ${
        isSelected ? 'ring-4 ring-blue-400 transform scale-105' : 'hover:transform hover:scale-105'
      }`}
      onClick={() => onSelect(activity)}
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={activity.imageUrl} 
          alt={activity.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute top-2 left-2">
          <span className={`${getCategoryColor(activity.category)} text-white text-xs px-2 py-1 rounded-full`}>
            {getCategoryLabel(activity.category)}
          </span>
        </div>
        {isSelected && (
          <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      
      <div className="p-4 bg-white">
        <h3 className="font-bold text-lg mb-2 text-gray-800">{activity.name}</h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{activity.description}</p>
        
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center text-gray-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {formatDuration(activity.duration)}
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {activity.location}
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-4 h-4 ${i < Math.floor(activity.rating) ? 'fill-current' : 'fill-gray-300'}`} viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="ml-1 text-sm text-gray-600">{activity.rating}</span>
            </div>
          </div>
          <div className="text-lg font-semibold text-blue-600">
            ${activity.price}
          </div>
        </div>
      </div>
    </div>
  );
};