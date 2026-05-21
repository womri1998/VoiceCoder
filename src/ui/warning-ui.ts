import { ConstraintIssue } from "../core/itinerary.types";

export class FrontendWarningUi {
  public renderWarnings(issues: ConstraintIssue[]): string[] {
    return issues.map((issue) => `[${issue.severity.toUpperCase()}] ${issue.message}`);
  }
}
