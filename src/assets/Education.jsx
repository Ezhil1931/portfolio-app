import './style/Education.css'
import SectionTitle from './SectionTitle'

const educationData = [
  {
    institution: "Adhi College of Engineering & Technology",
    degree: "B.E. in Electronics and Communication Engineering",
    year: "July 2024",
  },
  {
    institution: "Government Higher Secondary School",
    degree: "Higher Secondary (HSC), State Board",
    year: "July 2020",
  },
  {
    institution: "P.T.V.S Higher Secondary School",
    degree: "Secondary School (SSLC), State Board",
    year: "July 2018",
  },
]

function Education() {
  return (
    <section className='section' id='education'>
      <div className='container'>
        <SectionTitle num='04' title='Education' sub='My academic background.' />

        <ol className='edu-timeline'>
          {educationData.map((item) => (
            <li className='edu-card' key={item.institution}>
              <span className='edu-dot' aria-hidden='true'></span>
              <div className='edu-info'>
                <div>
                  <h3 className='edu-institution'>{item.institution}</h3>
                  <p className='edu-degree'>{item.degree}</p>
                </div>
                <span className='edu-year'>{item.year}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Education
