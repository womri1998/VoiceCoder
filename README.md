# VoiceCoder

VoiceCoder is a VS Code extension blueprint for **voice-first coding**:
- OpenAI Realtime voice chat for natural conversation.
- Agent routing to tools like **Codex** and **Claude Code**.
- A cross-platform architecture that works with VS Code on desktop and mobile companion clients on Android/iOS.

## Important platform reality

VS Code extensions run in:
- Desktop VS Code (Windows/macOS/Linux)
- VS Code-compatible web/remote hosts

They do **not** run natively as Android/iOS apps. To support Android/iOS, use a companion mobile app or mobile web client that streams microphone audio to your backend, then controls the active coding session remotely.

## Architecture

```text
[Android/iOS/Web mic client]
           |
           v
[VoiceCoder Backend]
  - Mints OpenAI ephemeral tokens
  - Realtime session broker
  - Agent adapters (Codex / Claude Code)
           |
           v
[VS Code Extension]
  - Starts/stops voice sessions
  - Shows transcript/status
  - Sends summarized instructions to backend agent router
```

## What this repo includes

- TypeScript extension scaffold.
- `VoiceSessionController` for session lifecycle.
- `BackendClient` abstraction for token minting and agent dispatch.
- Configurable backend URL and default target agent.

## Quick start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Build:
   ```bash
   npm run build
   ```
3. Run in VS Code Extension Development Host.
4. Execute command: `VoiceCoder: Start Voice Session`.

## Required backend endpoints

Your backend should implement:

- `POST /api/realtime/token`
  - Returns:
    ```json
    {
      "token": "ephemeral-token",
      "expiresAtIso": "2026-05-21T12:34:56Z"
    }
    ```
- `POST /api/agents/dispatch`
  - Input:
    ```json
    {
      "text": "Refactor this class",
      "agent": "codex",
      "workspacePath": "/repo"
    }
    ```
  - Returns:
    ```json
    {
      "success": true,
      "summary": "Created plan and updated files"
    }
    ```

## Android/iOS availability plan

To make this available on Android and iOS:

1. Build a React Native or Flutter mobile client.
2. Capture audio locally and stream to backend (WebRTC/WebSocket).
3. Backend holds OpenAI API key and mints short-lived session tokens.
4. Backend forwards parsed instructions to your selected coding agent.
5. VS Code extension subscribes to task updates for in-editor visibility.

This approach gives one shared voice brain across Windows + Android + iOS, while keeping secrets server-side.

## Deterministic itinerary feasibility engine

This project now includes a deterministic constraint engine that can be used independently of an LLM.

Checks include:
- total activity/transit/committed time per day
- lunch and dinner gap heuristics
- early start/late end detection
- too many stops and too much transit
- missing coordinates
- route backtracking
- impossible assumptions (e.g., >16 committed hours)

Severity levels:
- info
- warning
- critical

Exposed in:
- `LogisticsAgent`
- `ConstraintCriticAgent`
- `TripsCheckApi` (`/api/trips/check` equivalent handler)
- frontend warnings (`FrontendWarningUi`)
