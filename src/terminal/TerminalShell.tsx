export function TerminalShell() {
  return (
    <div className="terminal-shell" aria-label="AI terminal preview">
      <div className="terminal-head">
        <span>GERARD_OS / PORTFOLIO</span>
        <span>LOCAL / DETERMINISTIC</span>
      </div>
      <div className="terminal-output" role="log" aria-live="polite">
        <p>
          <span aria-hidden="true">›</span> portfolio layer online
        </p>
        <p>
          <span aria-hidden="true">›</span> visual renderer dormant
        </p>
        <p className="terminal-muted">
          Command handling is not connected in this foundation build.
        </p>
      </div>
      <div className="terminal-prompt" aria-hidden="true">
        <span>&gt;</span>
        <span className="terminal-cursor" />
      </div>
    </div>
  )
}
