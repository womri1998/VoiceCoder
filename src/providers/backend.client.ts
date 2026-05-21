import { AgentResponse, SessionToken, VoiceInstruction } from "../core/types";

interface HttpClient {
  post<TResponse>(url: string, payload: unknown): Promise<TResponse>;
}

class FetchHttpClient implements HttpClient {
  public async post<TResponse>(url: string, payload: unknown): Promise<TResponse> {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    return (await response.json()) as TResponse;
  }
}

export class BackendClient {
  public constructor(
    private readonly backendUrl: string,
    private readonly httpClient: HttpClient = new FetchHttpClient()
  ) {}

  public async mintRealtimeToken(): Promise<SessionToken> {
    return this.httpClient.post<SessionToken>(`${this.backendUrl}/api/realtime/token`, {});
  }

  public async dispatchInstruction(instruction: VoiceInstruction): Promise<AgentResponse> {
    return this.httpClient.post<AgentResponse>(`${this.backendUrl}/api/agents/dispatch`, instruction);
  }
}
