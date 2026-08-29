export interface LinkItem {
  label: string
  href: string
}

export type ProjectStatus = 'experiment' | 'published' | 'archive'

export interface Project {
  title: string
  category: string
  description: string
  status: ProjectStatus
  technologies: readonly string[]
  image?: string
  imageAlt?: string
  links: readonly LinkItem[]
}

export interface Capability {
  title: string
  description: string
  technologies: readonly string[]
}

export interface Experience {
  role: string
  company: string
  period: string
  summary: readonly string[]
}

export interface Credential {
  name: string
  provider: string
  href?: string
}

export interface PortfolioContent {
  profile: {
    name: string
    positioning: string
    introduction: string
    about: readonly string[]
    resume: LinkItem
  }
  navigation: readonly LinkItem[]
  projects: readonly Project[]
  capabilities: readonly Capability[]
  experience: readonly Experience[]
  credentials: readonly Credential[]
  contact: readonly LinkItem[]
}
