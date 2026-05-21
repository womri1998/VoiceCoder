export interface Coordinate {
  lat: number;
  lng: number;
}

export interface TimeWindow {
  start: string; // HH:mm
  end: string; // HH:mm
}

export interface ItineraryStop {
  id: string;
  name: string;
  activityMinutes: number;
  coordinate?: Coordinate;
  arrivalTime?: string;
  departureTime?: string;
}

export interface TransitLeg {
  fromStopId: string;
  toStopId: string;
  transitMinutes: number;
  distanceKm?: number;
}

export interface ItineraryDay {
  date: string;
  wakeTime?: string;
  sleepTime?: string;
  stops: ItineraryStop[];
  transitLegs: TransitLeg[];
}

export interface Itinerary {
  tripName: string;
  days: ItineraryDay[];
}

export type Severity = "info" | "warning" | "critical";

export interface ConstraintIssue {
  severity: Severity;
  code: string;
  message: string;
  dayIndex?: number;
}

export interface DayMetrics {
  dayIndex: number;
  activityMinutes: number;
  transitMinutes: number;
  committedMinutes: number;
  lunchGapMinutes: number;
  dinnerGapMinutes: number;
  startsTooEarly: boolean;
  endsTooLate: boolean;
  tooManyStops: boolean;
  tooMuchTransit: boolean;
}

export interface FeasibilityReport {
  dayMetrics: DayMetrics[];
  totalCommittedMinutes: number;
  issues: ConstraintIssue[];
}
