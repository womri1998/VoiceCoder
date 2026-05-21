import { ItineraryConstraintEngine } from "../core/itinerary-constraint.engine";
import { FeasibilityReport, Itinerary } from "../core/itinerary.types";

export class LogisticsAgent {
  public constructor(private readonly engine: ItineraryConstraintEngine = new ItineraryConstraintEngine()) {}

  public analyze(itinerary: Itinerary): FeasibilityReport {
    return this.engine.evaluate(itinerary);
  }
}
