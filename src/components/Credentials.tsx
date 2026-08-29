import type { Credential } from '../content/types'

interface CredentialsProps {
  credentials: readonly Credential[]
}

export function Credentials({ credentials }: CredentialsProps) {
  return (
    <details className="credentials" id="credentials">
      <summary>
        <span>
          Credentials <small>{credentials.length} entries</small>
        </span>
        <span aria-hidden="true">View list +</span>
      </summary>
      <ul>
        {credentials.map((credential) => (
          <li key={`${credential.provider}-${credential.name}`}>
            <span>{credential.provider}</span>
            {credential.href ? (
              <a
                aria-label={`${credential.name} from ${credential.provider} (opens in a new tab)`}
                href={credential.href}
                target="_blank"
                rel="noreferrer"
              >
                {credential.name} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="credential-name">{credential.name}</span>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}
