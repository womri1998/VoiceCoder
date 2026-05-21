import {
  ConstraintIssue,
  DayMetrics,
  FeasibilityReport,
  Itinerary,
  ItineraryDay,
  ItineraryStop,
  Severity
} from "./itinerary.types";

interface EngineThresholds {
  maxStopsPerDay: number;
  maxTransitMinutesPerDay: number;
  earliestStartMinutes: number;
  latestEndMinutes: number;
  lunchGapThresholdMinutes: number;
  dinnerGapThresholdMinutes: number;
}

const DEFAULT_THRESHOLDS: EngineThresholds = {
  maxStopsPerDay: 6,
  maxTransitMinutesPerDay: 180,
  earliestStartMinutes: 6 * 60,
  latestEndMinutes: 22 * 60,
  lunchGapThresholdMinutes: 45,
  dinnerGapThresholdMinutes: 60
};

export class ItineraryConstraintEngine {
  public constructor(private readonly thresholds: EngineThresholds = DEFAULT_THRESHOLDS) {}

  public evaluate(itinerary: Itinerary): FeasibilityReport {
    const issues: ConstraintIssue[] = [];
    const dayMetrics: DayMetrics[] = itinerary.days.map((day, dayIndex) => this.computeDayMetrics(day, dayIndex, issues));

    this.detectBacktracking(itinerary.days, issues);

    return {
      dayMetrics,
      totalCommittedMinutes: dayMetrics.reduce((sum, day) => sum + day.committedMinutes, 0),
      issues
    };
  }

  private computeDayMetrics(day: ItineraryDay, dayIndex: number, issues: ConstraintIssue[]): DayMetrics {
    const activityMinutes = day.stops.reduce((sum, stop) => sum + stop.activityMinutes, 0);
    const transitMinutes = day.transitLegs.reduce((sum, leg) => sum + leg.transitMinutes, 0);
    const committedMinutes = activityMinutes + transitMinutes;

    const lunchGapMinutes = this.maxGapMinutes(day, 12 * 60, 15 * 60);
    const dinnerGapMinutes = this.maxGapMinutes(day, 18 * 60, 21 * 60);

    const startMinutes = day.wakeTime ? this.parseTime(day.wakeTime) : undefined;
    const endMinutes = day.sleepTime ? this.parseTime(day.sleepTime) : undefined;

    const startsTooEarly = startMinutes !== undefined && startMinutes < this.thresholds.earliestStartMinutes;
    const endsTooLate = endMinutes !== undefined && endMinutes > this.thresholds.latestEndMinutes;
    const tooManyStops = day.stops.length > this.thresholds.maxStopsPerDay;
    const tooMuchTransit = transitMinutes > this.thresholds.maxTransitMinutesPerDay;

    this.addIssueIf(startsTooEarly, "warning", "start_too_early", `Day ${dayIndex + 1} starts too early.`, dayIndex, issues);
    this.addIssueIf(endsTooLate, "warning", "end_too_late", `Day ${dayIndex + 1} ends too late.`, dayIndex, issues);
    this.addIssueIf(tooManyStops, "critical", "too_many_stops", `Day ${dayIndex + 1} has too many stops.`, dayIndex, issues);
    this.addIssueIf(tooMuchTransit, "critical", "too_much_transit", `Day ${dayIndex + 1} has too much driving/transit.`, dayIndex, issues);
    this.addIssueIf(lunchGapMinutes < this.thresholds.lunchGapThresholdMinutes, "warning", "lunch_gap", `Day ${dayIndex + 1} has no practical lunch gap.`, dayIndex, issues);
    this.addIssueIf(dinnerGapMinutes < this.thresholds.dinnerGapThresholdMinutes, "warning", "dinner_gap", `Day ${dayIndex + 1} has no practical dinner gap.`, dayIndex, issues);

    day.stops.forEach((stop) => {
      if (!stop.coordinate) {
        issues.push({
          severity: "critical",
          code: "missing_coordinates",
          message: `Stop ${stop.name} is missing coordinates.`,
          dayIndex
        });
      }
    });

    if (committedMinutes > 16 * 60) {
      issues.push({
        severity: "critical",
        code: "impossible_assumption",
        message: `Day ${dayIndex + 1} commits more than 16 hours.`,
        dayIndex
      });
    }

    return {
      dayIndex,
      activityMinutes,
      transitMinutes,
      committedMinutes,
      lunchGapMinutes,
      dinnerGapMinutes,
      startsTooEarly,
      endsTooLate,
      tooManyStops,
      tooMuchTransit
    };
  }

  private maxGapMinutes(day: ItineraryDay, start: number, end: number): number {
    const windows = day.stops
      .filter((stop) => Boolean(stop.arrivalTime) && Boolean(stop.departureTime))
      .map((stop) => ({
        start: this.parseTime(stop.arrivalTime as string),
        end: this.parseTime(stop.departureTime as string)
      }))
      .sort((a, b) => a.start - b.start);

    if (windows.length === 0) {
      return end - start;
    }

    let largestGap = 0;
    let cursor = start;

    for (const window of windows) {
      if (window.start > cursor) {
        largestGap = Math.max(largestGap, window.start - cursor);
      }
      cursor = Math.max(cursor, window.end);
    }

    if (cursor < end) {
      largestGap = Math.max(largestGap, end - cursor);
    }

    return largestGap;
  }

  private detectBacktracking(days: ItineraryDay[], issues: ConstraintIssue[]): void {
    days.forEach((day, dayIndex) => {
      const uniqueStops = new Set(day.stops.map((stop) => stop.id));
      if (uniqueStops.size !== day.stops.length) {
        issues.push({
          severity: "info",
          code: "route_backtracking",
          message: `Day ${dayIndex + 1} revisits at least one stop (possible backtracking).`,
          dayIndex
        });
      }
    });
  }

  private parseTime(value: string): number {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  private addIssueIf(
    condition: boolean,
    severity: Severity,
    code: string,
    message: string,
    dayIndex: number,
    issues: ConstraintIssue[]
  ): void {
    if (condition) {
      issues.push({ severity, code, message, dayIndex });
    }
  }
}
