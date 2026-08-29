import type { LinkItem } from '../content/types'

interface SiteFooterProps {
  contact: readonly LinkItem[]
}

export function SiteFooter({ contact }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div>
        <p className="eyebrow">Signal remains open</p>
        <p>Useful systems. Playful ideas.</p>
      </div>
      <nav aria-label="Contact links">
        {contact.map((item) => {
          const external = item.href.startsWith('http')

          return (
            <a
              aria-label={
                external ? `${item.label} (opens in a new tab)` : item.label
              }
              href={item.href}
              key={item.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
            >
              {item.label}
              {external ? <span aria-hidden="true"> ↗</span> : null}
            </a>
          )
        })}
      </nav>
      <p className="footer-meta">© 2026 Gerard Lee</p>
    </footer>
  )
}
