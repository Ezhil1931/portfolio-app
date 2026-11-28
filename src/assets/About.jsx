import "./style/About.css"
import SectionTitle from './SectionTitle'
import myPic from "./image/about.png"

const facts = [
  { label: 'Role', value: 'App & Web Developer' },
  { label: 'Platforms', value: 'Android & Web' },
  { label: 'Education', value: 'B.E. ECE, 2024' },
  { label: 'Based in', value: 'India' },
]

function About() {
  return (
    <section className='section' id='about'>
      <div className='container'>
        <SectionTitle num='01' title='About Me' sub='A quick introduction to who I am and what I do.' />

        <div className='abt-grid'>
          <figure className='abt-photo'>
            <img src={myPic} alt="Ezhil Arasan" />
            <figcaption>
              <strong>Ezhil Arasan</strong>
              <span>Full Stack Developer</span>
            </figcaption>
          </figure>

          <div className='abt-text'>
            <p className='abt-lead'>
              I’m Ezhil Arasan, a Full Stack Developer who builds web and mobile applications with the MERN stack and React Native.
            </p>
            <p>
              I completed my B.E. in Electronics and Communication Engineering in 2024 and moved into software development because I enjoy building products people actually use. I’ve built projects such as a job portal, an admin dashboard, a food ordering website and a weather app.
            </p>
            <p>
              On the frontend, I build clean, responsive interfaces with React and Tailwind CSS. On the backend, I design REST APIs with Node.js, Express.js and MongoDB. I value clean, readable code, and I’m currently looking for an opportunity to grow as a developer and contribute to a strong team.
            </p>

            <dl className='abt-facts'>
              {facts.map((f) => (
                <div className='abt-fact' key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
