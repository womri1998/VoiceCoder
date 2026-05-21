import * as vscode from "vscode";
import { TripsCheckApi } from "./api/trips-check";
import { VoiceSessionController } from "./core/voice-session.controller";
import { Itinerary } from "./core/itinerary.types";
import { BackendClient } from "./providers/backend.client";
import { ConfigService } from "./services/config.service";
import { FrontendWarningUi } from "./ui/warning-ui";

export function activate(context: vscode.ExtensionContext): void {
  const output = vscode.window.createOutputChannel("VoiceCoder");
  const config = new ConfigService();
  const backendClient = new BackendClient(config.getBackendUrl());
  const controller = new VoiceSessionController(backendClient, output);
  const tripsCheckApi = new TripsCheckApi();
  const warningUi = new FrontendWarningUi();

  const startDisposable = vscode.commands.registerCommand("voicecoder.startSession", async () => {
    try {
      await controller.start(config.getDefaultAgent());
      output.show(true);
    } catch (error) {
      vscode.window.showErrorMessage(`VoiceCoder failed to start: ${String(error)}`);
    }
  });

  const stopDisposable = vscode.commands.registerCommand("voicecoder.stopSession", () => {
    controller.stop();
    output.show(true);
  });

  const checkDisposable = vscode.commands.registerCommand("voicecoder.checkItinerary", async () => {
    const sample = sampleItinerary();
    const report = tripsCheckApi.postCheck(sample);
    warningUi.renderWarnings(report.issues).forEach((line) => output.appendLine(line));
    output.appendLine(`Total committed minutes: ${report.totalCommittedMinutes}`);
    output.show(true);
  });

  context.subscriptions.push(startDisposable, stopDisposable, checkDisposable, output);
}

export function deactivate(): void {
  // no-op
}

function sampleItinerary(): Itinerary {
  return {
    tripName: "Sample",
    days: [
      {
        date: "2026-05-21",
        wakeTime: "07:30",
        sleepTime: "21:00",
        stops: [
          { id: "s1", name: "Museum", activityMinutes: 120, coordinate: { lat: 40.7, lng: -74.0 }, arrivalTime: "10:00", departureTime: "12:00" },
          { id: "s2", name: "Park", activityMinutes: 60, coordinate: { lat: 40.72, lng: -73.99 }, arrivalTime: "14:00", departureTime: "15:00" }
        ],
        transitLegs: [{ fromStopId: "s1", toStopId: "s2", transitMinutes: 25, distanceKm: 4 }]
      }
    ]
  };
}
