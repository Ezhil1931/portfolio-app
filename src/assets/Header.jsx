import { lazy, Suspense, useState } from "react";
import myImg from "./image/myImg.png";
import { FiFileText, FiSend } from "react-icons/fi";
import { FaHtml5, FaCss3, FaJs, FaReact, FaNodeJs } from "react-icons/fa";
import { SiExpress, SiMongodb, SiTailwindcss, SiReact } from "react-icons/si";
import './style/Header.css'

// Loaded only when opened, so pdf.js stays out of the initial bundle
const ResumeViewer = lazy(() => import('./ResumeViewer'))

const tech = [
  { icon: <FaHtml5 />, name: 'HTML5' },
  { icon: <FaCss3 />, name: 'CSS3' },
  { icon: <FaJs />, name: 'JavaScript' },
  { icon: <FaReact />, name: 'React' },
  { icon: <SiReact />, name: 'React Native' },
  { icon: <FaNodeJs />, name: 'Node.js' },
  { icon: <SiExpress />, name: 'Express' },
  { icon: <SiMongodb />, name: 'MongoDB' },
  { icon: <SiTailwindcss />, name: 'Tailwind' },
]

function Header() {
  const [showResume, setShowResume] = useState(false)

  return (
    <section className='header' id='home'>
      <div className='hd-inner'>
        <div className='hd-name'>
          <p className='hd-greeting'>Hello, I’m</p>
          <h1>Ezhil<br />Arasan</h1>
          <h2 className='hd-role'>Full Stack Developer</h2>
          <p className='hd-tagline'>
            I build scalable, user-friendly web and mobile applications with the MERN stack and React Native.
          </p>

          <div className='hd-actions'>
            <button type='button' className='btn btn-primary' onClick={() => setShowResume(true)}><FiFileText /> View Resume</button>
            <a className='btn btn-outline' href='#contact'><FiSend /> Contact Me</a>
          </div>

        </div>

        <div className='hd-img'>
          <img src={myImg} alt="Ezhil Arasan" />
        </div>
      </div>

      <div className='tech-strip' aria-label='Technologies'>
        <div className='tech-track'>
          {[...tech, ...tech].map((t, i) => (
            <span className='tech-item' key={i} aria-hidden={i >= tech.length}>
              {t.icon}<span>{t.name}</span>
            </span>
          ))}
        </div>
      </div>

      {showResume && (
        <Suspense fallback={null}>
          <ResumeViewer onClose={() => setShowResume(false)} />
        </Suspense>
      )}
    </section>
  )
}

export default Header
