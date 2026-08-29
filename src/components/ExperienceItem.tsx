import type { Experience } from '../content/types'

interface ExperienceItemProps {
  experience: Experience
  index: number
}

export function ExperienceItem({ experience, index }: ExperienceItemProps) {
  return (
    <details className="experience-item" open={index === 0}>
      <summary>
        <span className="experience-index">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="experience-title">
          <h3 className="experience-role">{experience.role}</h3>
          <span>{experience.company}</span>
        </span>
        <span className="experience-period">{experience.period}</span>
        <span className="experience-toggle" aria-hidden="true">
          Details <span>+</span>
        </span>
      </summary>
      <div className="experience-details">
        <ul>
          {experience.summary.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </details>
  )
}
