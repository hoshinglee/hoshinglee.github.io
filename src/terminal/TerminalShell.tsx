import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

import { localTerminalAdapter, terminalCommands } from './localAdapter'
import type { TerminalAdapter } from './types'

interface TerminalEntry {
  id: number
  kind: 'command' | 'response'
  lines: readonly string[]
}

interface TerminalShellProps {
  adapter?: TerminalAdapter
}

const initialEntries: readonly TerminalEntry[] = [
  {
    id: 0,
    kind: 'response',
    lines: [
      'Portfolio index online.',
      'Type help or choose a command below.',
    ],
  },
]

export function TerminalShell({
  adapter = localTerminalAdapter,
}: TerminalShellProps) {
  const [input, setInput] = useState('')
  const [entries, setEntries] = useState<readonly TerminalEntry[]>(initialEntries)
  const [history, setHistory] = useState<readonly string[]>([])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [pending, setPending] = useState(false)
  const nextId = useRef(1)
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const output = outputRef.current
    if (output) {
      output.scrollTop = output.scrollHeight
    }
  }, [entries])

  async function runCommand(rawCommand: string) {
    const command = rawCommand.trim()
    if (!command || pending) return

    if (command.toLowerCase() === 'clear') {
      setEntries(initialEntries)
      setHistory((current) => {
        const next = [...current, command]
        setHistoryIndex(next.length)
        return next
      })
      setInput('')
      return
    }

    const commandEntry: TerminalEntry = {
      id: nextId.current++,
      kind: 'command',
      lines: [command],
    }

    setEntries((current) => [...current, commandEntry])
    setHistory((current) => {
      const next = [...current, command]
      setHistoryIndex(next.length)
      return next
    })
    setInput('')
    setPending(true)

    try {
      const result = await adapter.respond({ input: command })
      setEntries((current) => [
        ...current,
        {
          id: nextId.current++,
          kind: 'response',
          lines: result.lines,
        },
      ])
    } catch {
      setEntries((current) => [
        ...current,
        {
          id: nextId.current++,
          kind: 'response',
          lines: ['The terminal adapter is temporarily unavailable.'],
        },
      ])
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void runCommand(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (history.length === 0) return
      const nextIndex = Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(history[nextIndex] ?? '')
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const nextIndex = Math.min(history.length, historyIndex + 1)
      setHistoryIndex(nextIndex)
      setInput(history[nextIndex] ?? '')
    }

    if (event.key === 'Escape') {
      setInput('')
      setHistoryIndex(history.length)
    }
  }

  return (
    <div className="terminal-shell" aria-label="Local portfolio terminal">
      <div className="terminal-head">
        <span>GERARD_OS / PORTFOLIO</span>
        <span>LOCAL / DETERMINISTIC</span>
      </div>
      <div
        className="terminal-output"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        ref={outputRef}
      >
        {entries.map((entry) => (
          <div
            className={`terminal-entry terminal-entry-${entry.kind}`}
            key={entry.id}
          >
            {entry.lines.map((line, index) => (
              <p key={`${entry.id}-${index}`}>
                {index === 0 ? (
                  <span aria-hidden="true">
                    {entry.kind === 'command' ? '>' : '›'}
                  </span>
                ) : null}
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
      <div className="terminal-commands" aria-label="Suggested terminal commands">
        {terminalCommands.slice(0, 4).map((command) => (
          <button
            type="button"
            onClick={() => void runCommand(command)}
            disabled={pending}
            key={command}
          >
            {command}
          </button>
        ))}
      </div>
      <form className="terminal-prompt" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="terminal-command">
          Terminal command
        </label>
        <span aria-hidden="true">&gt;</span>
        <input
          id="terminal-command"
          name="command"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          enterKeyHint="send"
          spellCheck={false}
          placeholder="help"
          disabled={pending}
        />
        <button type="submit" disabled={pending || input.trim().length === 0}>
          {pending ? 'RUNNING' : 'RUN'}
        </button>
      </form>
    </div>
  )
}
