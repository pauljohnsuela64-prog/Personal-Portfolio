import { ButtonLink } from './components/Button'
import { Container } from './components/Container'
import { Header } from './components/Header'
import { profile } from './content/profile'
import { Skills } from './components/Skills'
import { Projects } from './components/Projects'
import { Experience } from './components/Experience'
import { ResumeDownload } from './components/Resume'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { useScrollReveal } from './hooks/useScrollReveal'

export default function App() {
  useScrollReveal()
  const nameParts = profile.name.split(' ')
  return (
    <>
      <a className="skip-link" href="#main" tabIndex={0}>Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <section id="home" className="hero" aria-labelledby="home-heading" tabIndex={-1}>
          <Container>
            <div className="hero-layout">
              <div className="hero-content">
                <h1 id="home-heading">{nameParts.slice(0, 2).join(' ')}{' '}
                  <em>{nameParts.slice(2).join(' ')}</em>
                </h1>
                <p className="hero-title">{profile.title}</p>
                <p className="hero-description">{profile.introduction}</p>
                <div className="hero-actions">
                  <ButtonLink href="#projects">View Projects <span aria-hidden="true">↗</span></ButtonLink>
                  <ButtonLink href="#contact" variant="secondary">Contact Me</ButtonLink>
                  <ButtonLink href={profile.github} variant="secondary">GitHub <span aria-hidden="true">↗</span></ButtonLink>
                  <ResumeDownload />
                </div>
              </div>
              <div className="grazing-light" aria-hidden="true" />
            </div>
            <a className="hero-footnote" href="#about">Explore <span aria-hidden="true">↓</span></a>
          </Container>
        </section>
        <Container>
          <section id="about" className="portfolio-section" data-reveal aria-labelledby="about-heading" tabIndex={-1}>
            <div className="discovery">
              <div className="discovery-index" aria-hidden="true">02 <span /> Discovery</div>
              <h2 id="about-heading">About <em>Me</em></h2>
              <div className="sighting" aria-hidden="true"><span /></div>
              <p>{profile.background}</p>
            </div>
            <div className="about-layout">
              <div className="about-copy">
                <h3>Internships</h3>
                <p>{profile.internshipIntroduction}</p>
                <ul className="internship-list">{profile.internships.map((internship) => <li key={internship}>{internship}</li>)}</ul>
              </div>
              <div className="interest-panel">
                <h3>Career interests</h3>
                <p>{profile.careerInterests}</p>
                <ul className="interest-list">{profile.interests.map((interest) => <li key={interest}>{interest}</li>)}</ul>
              </div>
            </div>
          </section>
          <Skills />
          <Projects />
          <Experience />
        </Container>
        <Contact />
      </main>
      <Footer />
    </>
  )
}
