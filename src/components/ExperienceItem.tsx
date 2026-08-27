import type { Experience } from '../content/types'

interface ExperienceItemProps {
  experience: Experience
  index: number
}

export function ExperienceItem({ experience, index }: ExperienceItemProps) {
  return (
    <article className="experience-item">
      <p className="experience-index">{String(index + 1).padStart(2, '0')}</p>
      <div className="experience-title">
        <h3>{experience.role}</h3>
        <p>{experience.company}</p>
      </div>
      <p className="experience-period">{experience.period}</p>
      <ul>
        {experience.summary.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  )
}
