import { ItineraryConstraintEngine } from "../core/itinerary-constraint.engine";
import { FeasibilityReport, Itinerary } from "../core/itinerary.types";

export class TripsCheckApi {
  public constructor(private readonly engine: ItineraryConstraintEngine = new ItineraryConstraintEngine()) {}

  public postCheck(itinerary: Itinerary): FeasibilityReport {
    return this.engine.evaluate(itinerary);
  }
}
