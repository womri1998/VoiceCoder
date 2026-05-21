import { ItineraryConstraintEngine } from "../core/itinerary-constraint.engine";
import { ConstraintIssue, Itinerary } from "../core/itinerary.types";

export class ConstraintCriticAgent {
  public constructor(private readonly engine: ItineraryConstraintEngine = new ItineraryConstraintEngine()) {}

  public critique(itinerary: Itinerary): ConstraintIssue[] {
    return this.engine.evaluate(itinerary).issues;
  }
}
