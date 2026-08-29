import { portfolio } from '../content/portfolio'

import type { TerminalAdapter, TerminalResponse } from './types'

export const terminalCommands = [
  'whoami',
  'projects',
  'experience',
  'skills',
  'current_focus',
  'playground',
  'help',
] as const

function response(...lines: string[]): TerminalResponse {
  return { lines }
}

function uniqueTechnologies() {
  return Array.from(
    new Set(
      portfolio.capabilities.flatMap(
        (capability) => capability.technologies,
      ),
    ),
  )
}

export const localTerminalAdapter: TerminalAdapter = {
  async respond({ input }) {
    const command = input.trim().toLowerCase()

    switch (command) {
      case 'help':
        return response(
          'AVAILABLE COMMANDS',
          ...terminalCommands.map((item) => `  ${item}`),
          '  clear',
        )

      case 'whoami':
        return response(
          portfolio.profile.name,
          portfolio.profile.positioning,
          portfolio.profile.introduction,
        )

      case 'projects':
        return response(
          'SELECTED WORK',
          ...portfolio.projects.map(
            (project) =>
              `  ${project.title} / ${project.category} / ${project.status}`,
          ),
        )

      case 'experience':
        return response(
          'EXPERIENCE',
          ...portfolio.experience.map(
            (item) => `  ${item.role} / ${item.company} / ${item.period}`,
          ),
        )

      case 'skills':
        return response('WORKING STACK', `  ${uniqueTechnologies().join(' / ')}`)

      case 'current_focus': {
        const experiment = portfolio.projects.find(
          (project) => project.status === 'experiment',
        )

        return experiment
          ? response(
              'VISIBLE EXPERIMENT',
              `  ${experiment.title}`,
              `  ${experiment.description}`,
            )
          : response('No active experiment is listed in the public portfolio.')
      }

      case 'playground': {
        const experiments = portfolio.projects.filter(
          (project) => project.status === 'experiment',
        )

        return response(
          'PLAYGROUND',
          ...experiments.map(
            (project) => `  ${project.title} / ${project.description}`,
          ),
        )
      }

      default:
        return response(
          `Command not found: ${input.trim() || '(empty)'}`,
          'Type help to inspect the local portfolio index.',
        )
    }
  },
}
