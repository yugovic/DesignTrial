export interface TimeSlot {
  startTime: string; // HH:mm format
  endTime: string;
  activityId: string | null;
}

export interface Schedule {
  date: string;
  slots: TimeSlot[];
}

export interface TravelTime {
  from: string;
  to: string;
  duration: number; // minutes
}