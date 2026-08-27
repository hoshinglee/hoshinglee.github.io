import type { LinkItem } from '../content/types'

interface SiteHeaderProps {
  name: string
  navigation: readonly LinkItem[]
}

export function SiteHeader({ name, navigation }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <a className="site-mark" href="#top" aria-label={`${name}, back to top`}>
        GL<span aria-hidden="true">/</span>
      </a>
      <nav aria-label="Primary navigation">
        <ul>
          {navigation.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a className="header-contact" href="mailto:hoshinglee.g@gmail.com">
        Contact
      </a>
    </header>
  )
}
