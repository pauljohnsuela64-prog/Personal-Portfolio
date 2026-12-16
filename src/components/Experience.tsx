import { education, internships } from '../content/career'
import { Resume } from './Resume'
import '../styles/closing.css'

export function Experience() {
  return (
    <section id="experience" className="portfolio-section journey" aria-labelledby="experience-heading" tabIndex={-1}>
      <div className="journey-lead">
        <p className="closing-label"><span aria-hidden="true">05 / </span><span id="experience-heading">Experience &amp; Education</span></p>
        <h2>The <em>Journey.</em></h2>
        <p className="section-intro">Internship experience alongside my ongoing studies in information technology.</p>
      </div>
      <div className="career-layout">
        <div>
          <h3 className="career-subheading">Internships</h3>
          <ol className="experience-timeline" role="list" aria-label="Internship timeline">
            {internships.map((entry) => (
              <li className="timeline-entry" data-milestone="" key={entry.id}>
                <div className="timeline-card">
                  <p className="timeline-timing">{entry.completed ? <time dateTime={entry.completed}>{entry.timing}</time> : entry.timing}</p>
                  <h4>{entry.organization}</h4>
                  <p className="timeline-role">{entry.role}{entry.department && <span> · {entry.department}</span>}</p>
                  <ul>{entry.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="career-sidebar">
          <section className="education-card" data-milestone="" aria-labelledby="education-heading">
            <h3 id="education-heading">Education</h3>
            <p className="education-degree">{education.degree}</p>
            <p>{education.institution}</p>
            <p className="education-status">{education.status}</p>
            <p>Expected graduation: <time dateTime={education.expectedGraduation.dateTime}>{education.expectedGraduation.label}</time></p>
          </section>
          <Resume />
        </div>
      </div>
    </section>
  )
}
