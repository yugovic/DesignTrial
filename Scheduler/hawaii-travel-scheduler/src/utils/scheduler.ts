import { Activity } from '../data/activities';
import { TimeSlot, Schedule } from '../types/schedule';

export class ScheduleGenerator {
  private static DEFAULT_START_TIME = '08:00';
  private static DEFAULT_END_TIME = '22:00';
  private static TRAVEL_TIME = 30; // Default travel time between activities in minutes
  private static MEAL_TIMES = {
    breakfast: { start: '07:00', end: '09:00', duration: 60 },
    lunch: { start: '12:00', end: '14:00', duration: 90 },
    dinner: { start: '18:00', end: '20:00', duration: 120 }
  };

  static generateSchedule(selectedActivities: Activity[], date: string): Schedule {
    const schedule: Schedule = {
      date,
      slots: []
    };

    // Sort activities by popularity and rating
    const sortedActivities = [...selectedActivities].sort((a, b) => {
      const scoreA = a.popularity * 0.6 + a.rating * 10 * 0.4;
      const scoreB = b.popularity * 0.6 + b.rating * 10 * 0.4;
      return scoreB - scoreA;
    });

    let currentTime = this.timeToMinutes(this.DEFAULT_START_TIME);
    const endTime = this.timeToMinutes(this.DEFAULT_END_TIME);

    // Add breakfast time if not included
    const hasBreakfast = sortedActivities.some(a => 
      a.category === 'dining' && 
      this.timeToMinutes(a.openTime) <= this.timeToMinutes('09:00')
    );

    if (!hasBreakfast) {
      schedule.slots.push({
        startTime: this.minutesToTime(currentTime),
        endTime: this.minutesToTime(currentTime + this.MEAL_TIMES.breakfast.duration),
        activityId: null
      });
      currentTime += this.MEAL_TIMES.breakfast.duration;
    }

    // Schedule activities
    for (const activity of sortedActivities) {
      const activityStart = Math.max(currentTime, this.timeToMinutes(activity.openTime));
      const activityEnd = activityStart + activity.duration;

      // Check if activity fits before closing time
      if (activityEnd <= Math.min(endTime, this.timeToMinutes(activity.closeTime))) {
        // Add travel time if not the first activity
        if (schedule.slots.length > 0 && currentTime < activityStart) {
          currentTime = activityStart;
        } else if (schedule.slots.length > 0) {
          currentTime += this.TRAVEL_TIME;
        }

        // Check for lunch time
        if (currentTime >= this.timeToMinutes('12:00') && 
            currentTime <= this.timeToMinutes('13:00') &&
            activity.category !== 'dining') {
          const hasLunch = sortedActivities.some(a => 
            a.category === 'dining' && 
            !schedule.slots.some(s => s.activityId === a.id)
          );

          if (!hasLunch) {
            schedule.slots.push({
              startTime: this.minutesToTime(currentTime),
              endTime: this.minutesToTime(currentTime + this.MEAL_TIMES.lunch.duration),
              activityId: null
            });
            currentTime += this.MEAL_TIMES.lunch.duration + this.TRAVEL_TIME;
          }
        }

        // Add the activity
        schedule.slots.push({
          startTime: this.minutesToTime(currentTime),
          endTime: this.minutesToTime(currentTime + activity.duration),
          activityId: activity.id
        });

        currentTime += activity.duration;
      }
    }

    // Add dinner if day ends late and no dinner activity
    const hasDinner = schedule.slots.some(s => {
      const activity = selectedActivities.find(a => a.id === s.activityId);
      return activity?.category === 'dining' && 
             this.timeToMinutes(s.startTime) >= this.timeToMinutes('17:00');
    });

    if (!hasDinner && currentTime <= this.timeToMinutes('19:00')) {
      if (currentTime < this.timeToMinutes('18:00')) {
        currentTime = this.timeToMinutes('18:00');
      }
      schedule.slots.push({
        startTime: this.minutesToTime(currentTime),
        endTime: this.minutesToTime(currentTime + this.MEAL_TIMES.dinner.duration),
        activityId: null
      });
    }

    return schedule;
  }

  static suggestActivities(
    currentSchedule: Schedule, 
    availableActivities: Activity[],
    maxSuggestions: number = 3
  ): Activity[] {
    const suggestions: Activity[] = [];
    const scheduledIds = new Set(currentSchedule.slots.map(s => s.activityId).filter(id => id !== null));
    
    // Find gaps in schedule
    const gaps: { start: number; end: number }[] = [];
    
    for (let i = 0; i < currentSchedule.slots.length - 1; i++) {
      const currentEnd = this.timeToMinutes(currentSchedule.slots[i].endTime);
      const nextStart = this.timeToMinutes(currentSchedule.slots[i + 1].startTime);
      
      if (nextStart - currentEnd > 60) { // Gap of more than 60 minutes
        gaps.push({ start: currentEnd, end: nextStart });
      }
    }

    // Find activities that fit in gaps
    for (const gap of gaps) {
      const gapDuration = gap.end - gap.start - this.TRAVEL_TIME * 2; // Account for travel time
      
      const fittingActivities = availableActivities.filter(activity => {
        if (scheduledIds.has(activity.id)) return false;
        if (activity.duration > gapDuration) return false;
        
        const activityOpenTime = this.timeToMinutes(activity.openTime);
        const activityCloseTime = this.timeToMinutes(activity.closeTime);
        
        return gap.start >= activityOpenTime && gap.end <= activityCloseTime;
      });

      // Sort by rating and popularity
      fittingActivities.sort((a, b) => {
        const scoreA = a.popularity * 0.5 + a.rating * 10 * 0.5;
        const scoreB = b.popularity * 0.5 + b.rating * 10 * 0.5;
        return scoreB - scoreA;
      });

      if (fittingActivities.length > 0 && suggestions.length < maxSuggestions) {
        suggestions.push(fittingActivities[0]);
      }
    }

    // If not enough suggestions from gaps, add popular unscheduled activities
    if (suggestions.length < maxSuggestions) {
      const unscheduled = availableActivities
        .filter(a => !scheduledIds.has(a.id) && !suggestions.includes(a))
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, maxSuggestions - suggestions.length);
      
      suggestions.push(...unscheduled);
    }

    return suggestions;
  }

  private static timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private static minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
}