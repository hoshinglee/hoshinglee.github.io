import { lazy } from 'react'

import { Credentials } from '../components/Credentials'
import { ExperienceItem } from '../components/ExperienceItem'
import { ProjectCard } from '../components/ProjectCard'
import { SectionHeading } from '../components/SectionHeading'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { portfolio } from '../content/portfolio'
import { useHeroScrollProgress } from '../hooks/useHeroScrollProgress'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSceneQuality } from '../hooks/useSceneQuality'
import { SceneBoundary } from '../scenes/SceneBoundary'
import { TerminalShell } from '../terminal/TerminalShell'

const CityScene = lazy(() => import('../scenes/city/CityScene'))

export function App() {
  const reducedMotion = useReducedMotion()
  const sceneQuality = useSceneQuality()
  const scrollProgress = useHeroScrollProgress('top')

  return (
    <>
      <SiteHeader
        name={portfolio.profile.name}
        navigation={portfolio.navigation}
      />
      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <SceneBoundary
            scene={CityScene}
            quality={sceneQuality}
            reducedMotion={reducedMotion}
            scrollProgress={scrollProgress}
          />
          <div className="hero-copy">
            <p className="eyebrow">Portfolio / data systems / experiments</p>
            <h1 id="hero-title">{portfolio.profile.name}</h1>
            <p className="hero-positioning">{portfolio.profile.positioning}</p>
            <p className="hero-introduction">{portfolio.profile.introduction}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">
                See selected work
              </a>
              <a className="button button-secondary" href="#experience">
                View experience
              </a>
              <a
                className="button button-secondary"
                href={portfolio.profile.resume.href}
                download
              >
                {portfolio.profile.resume.label}
              </a>
            </div>
          </div>
          <div className="hero-status" aria-label="Portfolio status">
            <span>PORTFOLIO / ONLINE</span>
            <span>VISUAL LAYER / OPTIONAL</span>
            <span>CONTENT / HTML</span>
          </div>
        </section>

        <section className="section section-work" id="work">
          <SectionHeading
            eyebrow="01 / Selected work"
            title="Work with a traceable source."
            introduction="Published builds and experiments carried forward from the existing portfolio."
          />
          <div className="project-grid">
            {portfolio.projects.map((project, index) => (
              <ProjectCard project={project} index={index} key={project.title} />
            ))}
          </div>
        </section>

        <section className="section" id="build">
          <SectionHeading
            eyebrow="02 / What I build"
            title="From messy signals to useful systems."
          />
          <div className="capability-grid">
            {portfolio.capabilities.map((capability, index) => (
              <article className="capability-card" key={capability.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{capability.title}</h3>
                <p>{capability.description}</p>
                <ul className="tag-list" aria-label={`${capability.title} tools`}>
                  {capability.technologies.map((technology) => (
                    <li key={technology}>{technology}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-experience" id="experience">
          <SectionHeading
            eyebrow="03 / Experience"
            title="Professional archive."
            introduction="A concise record of roles and responsibilities from the existing portfolio."
          />
          <div className="experience-list">
            {portfolio.experience.map((experience, index) => (
              <ExperienceItem
                experience={experience}
                index={index}
                key={`${experience.company}-${experience.period}`}
              />
            ))}
          </div>
        </section>

        <section className="section playground" id="playground">
          <SectionHeading
            eyebrow="04 / Playground"
            title="Experiments stay visible."
            introduction="Unfinished and exploratory work belongs in the portfolio without pretending to be a finished product."
          />
          <div className="playground-panel">
            <p className="playground-status">CURRENT INDEX / 01 EXPERIMENT</p>
            <h3>{portfolio.projects[0].title}</h3>
            <p>{portfolio.projects[0].description}</p>
            <span>{portfolio.projects[0].status}</span>
          </div>
        </section>

        <section className="section about" id="about">
          <SectionHeading eyebrow="05 / About" title="Useful systems. Playful ideas." />
          <div className="about-grid">
            <div className="about-copy">
              {portfolio.profile.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="stack-index">
              <p className="eyebrow">Working stack</p>
              <ul>
                {Array.from(
                  new Set(
                    portfolio.capabilities.flatMap(
                      (capability) => capability.technologies,
                    ),
                  ),
                ).map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section terminal-section" id="terminal">
          <SectionHeading
            eyebrow="06 / AI terminal"
            title="Query the public portfolio index."
            introduction="A deterministic local interface for the same work and experience shown in HTML, with a clean adapter boundary for a future server-side assistant."
          />
          <TerminalShell />
        </section>

        <section className="section credentials-section" aria-label="Credentials">
          <Credentials credentials={portfolio.credentials} />
        </section>
      </main>
      <SiteFooter contact={portfolio.contact} />
    </>
  )
}
