import * as vscode from "vscode";
import { AgentKind } from "../core/types";

export class ConfigService {
  public getBackendUrl(): string {
    return this.getConfig().get<string>("backendUrl", "http://localhost:8787");
  }

  public getDefaultAgent(): AgentKind {
    return this.getConfig().get<AgentKind>("defaultAgent", "codex");
  }

  private getConfig(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration("voicecoder");
  }
}
