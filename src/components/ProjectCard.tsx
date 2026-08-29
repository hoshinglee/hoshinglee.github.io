import type { Project } from '../content/types'

interface ProjectCardProps {
  project: Project
  index: number
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <article className="project-card">
      {project.image ? (
        <div className="project-media">
          <img
            src={project.image}
            alt={project.imageAlt ?? ''}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}
      <div className="project-body">
        <div className="project-meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{project.category}</span>
          <span data-status={project.status}>{project.status}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label={`${project.title} technologies`}>
          {project.technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        {project.links.length > 0 ? (
          <div className="project-links">
            {project.links.map((link) => (
              <a
                aria-label={`${link.label} (opens in a new tab)`}
                href={link.href}
                key={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        ) : (
          <p className="project-note">Local experiment — no live link.</p>
        )}
      </div>
    </article>
  )
}
