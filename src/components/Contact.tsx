import { profile } from '../content/profile'
import { ButtonLink } from './Button'
import { Container } from './Container'

export function Contact() {
  return (
    <section id="contact" className="final-horizon" aria-labelledby="contact-heading" tabIndex={-1}>
      <Container className="horizon-copy">
        <p className="closing-label"><span aria-hidden="true">06 / </span><span id="contact-heading">Contact</span> · The Final Horizon</p>
        <h2>Let's build something <em>beyond the ordinary.</em></h2>
        <p>{profile.contactMessage}</p>
        <ButtonLink href={profile.github}>Visit GitHub <span aria-hidden="true">↗</span></ButtonLink>
      </Container>
      <div className="sunrise" aria-hidden="true">
        <div className="solar-halo" />
        <div className="solar-disc" />
        <div className="planet"><canvas width="1" height="1" /></div>
        <div className="limb-light" />
      </div>
    </section>
  )
}
