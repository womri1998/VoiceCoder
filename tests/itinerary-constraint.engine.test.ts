import { describe, expect, it } from "vitest";
import { ItineraryConstraintEngine } from "../src/core/itinerary-constraint.engine";
import { Itinerary } from "../src/core/itinerary.types";

const engine = new ItineraryConstraintEngine();

describe("ItineraryConstraintEngine", () => {
  it("feasible relaxed city day", () => {
    const itinerary: Itinerary = {
      tripName: "Relaxed City",
      days: [{
        date: "2026-06-01",
        wakeTime: "08:00",
        sleepTime: "21:00",
        stops: [
          { id: "a", name: "Cafe", activityMinutes: 90, coordinate: { lat: 48.85, lng: 2.35 }, arrivalTime: "09:00", departureTime: "10:30" },
          { id: "b", name: "Gallery", activityMinutes: 120, coordinate: { lat: 48.86, lng: 2.34 }, arrivalTime: "13:00", departureTime: "15:00" }
        ],
        transitLegs: [{ fromStopId: "a", toStopId: "b", transitMinutes: 20 }]
      }]
    };
    const report = engine.evaluate(itinerary);
    expect(report.issues.filter((i) => i.severity === "critical")).toHaveLength(0);
  });

  it("overpacked city day", () => {
    const stops = Array.from({ length: 8 }).map((_, idx) => ({
      id: `s${idx}`,
      name: `Stop ${idx}`,
      activityMinutes: 70,
      coordinate: { lat: 40 + idx * 0.01, lng: -73.9 - idx * 0.01 },
      arrivalTime: `${8 + idx}:00`,
      departureTime: `${8 + idx}:50`
    }));
    const itinerary: Itinerary = { tripName: "Packed", days: [{ date: "2026-06-02", wakeTime: "05:30", sleepTime: "23:30", stops, transitLegs: stops.slice(1).map((s, idx) => ({ fromStopId: `s${idx}`, toStopId: s.id, transitMinutes: 25 })) }] };
    const report = engine.evaluate(itinerary);
    expect(report.issues.some((i) => i.code === "too_many_stops")).toBe(true);
    expect(report.issues.some((i) => i.code === "start_too_early")).toBe(true);
  });

  it("impossible road trip day", () => {
    const itinerary: Itinerary = { tripName: "Road", days: [{ date: "2026-06-03", stops: [{ id: "x", name: "X", activityMinutes: 180, coordinate: { lat: 34, lng: -118 }, arrivalTime: "08:00", departureTime: "11:00" }], transitLegs: [{ fromStopId: "x", toStopId: "x", transitMinutes: 900 }] }] };
    const report = engine.evaluate(itinerary);
    expect(report.issues.some((i) => i.code === "impossible_assumption")).toBe(true);
    expect(report.issues.some((i) => i.code === "too_much_transit")).toBe(true);
  });

  it("missing coordinate data", () => {
    const itinerary: Itinerary = { tripName: "Missing", days: [{ date: "2026-06-04", stops: [{ id: "m", name: "Mystery", activityMinutes: 60 }], transitLegs: [] }] };
    const report = engine.evaluate(itinerary);
    expect(report.issues.some((i) => i.code === "missing_coordinates")).toBe(true);
  });

  it("day with no meal gaps", () => {
    const itinerary: Itinerary = { tripName: "No Gap", days: [{ date: "2026-06-05", stops: [{ id: "n1", name: "Long Tour", activityMinutes: 660, coordinate: { lat: 51.5, lng: -0.12 }, arrivalTime: "11:00", departureTime: "22:00" }], transitLegs: [] }] };
    const report = engine.evaluate(itinerary);
    expect(report.issues.some((i) => i.code === "lunch_gap")).toBe(true);
    expect(report.issues.some((i) => i.code === "dinner_gap")).toBe(true);
  });
});
