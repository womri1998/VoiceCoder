export type AgentKind = "codex" | "claude-code";

export interface SessionToken {
  token: string;
  expiresAtIso: string;
}

export interface VoiceInstruction {
  text: string;
  agent: AgentKind;
  workspacePath: string;
}

export interface AgentResponse {
  success: boolean;
  summary: string;
}
