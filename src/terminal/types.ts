export interface TerminalRequest {
  input: string
}

export interface TerminalResponse {
  lines: readonly string[]
}

export interface TerminalAdapter {
  respond(request: TerminalRequest): Promise<TerminalResponse>
}
