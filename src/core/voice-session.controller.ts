import * as vscode from "vscode";
import { BackendClient } from "../providers/backend.client";
import { AgentKind } from "./types";

export class VoiceSessionController {
  private activeSession = false;

  public constructor(
    private readonly backendClient: BackendClient,
    private readonly output: vscode.OutputChannel
  ) {}

  public async start(agent: AgentKind): Promise<void> {
    if (this.activeSession) {
      this.output.appendLine("Voice session already running.");
      return;
    }

    const token = await this.backendClient.mintRealtimeToken();
    this.activeSession = true;

    this.output.appendLine(`Voice session started for ${agent}.`);
    this.output.appendLine(`Ephemeral token expires at: ${token.expiresAtIso}`);
    this.output.appendLine("Attach your webview/mic client to begin streaming audio.");
  }

  public stop(): void {
    if (!this.activeSession) {
      this.output.appendLine("No active voice session.");
      return;
    }

    this.activeSession = false;
    this.output.appendLine("Voice session stopped.");
  }

  public async routeTranscript(text: string, agent: AgentKind, workspacePath: string): Promise<void> {
    const result = await this.backendClient.dispatchInstruction({ text, agent, workspacePath });
    this.output.appendLine(`Agent dispatch ${result.success ? "succeeded" : "failed"}: ${result.summary}`);
  }
}
