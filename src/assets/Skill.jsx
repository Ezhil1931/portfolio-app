import { FaHtml5, FaCss3, FaJs, FaReact, FaNodeJs, FaPython } from "react-icons/fa";
import { SiExpress, SiMongodb, SiTailwindcss, SiReact } from "react-icons/si";
import "./style/Skill.css"
import SectionTitle from './SectionTitle'

const groups = [
  {
    label: 'Frontend & Mobile',
    items: [
      { name: "HTML5", icon: <FaHtml5 /> },
      { name: "CSS3", icon: <FaCss3 /> },
      { name: "JavaScript", icon: <FaJs /> },
      { name: "React.js", icon: <FaReact /> },
      { name: "React Native", icon: <SiReact /> },
      { name: "Tailwind CSS", icon: <SiTailwindcss /> },
    ],
  },
  {
    label: 'Backend & Database',
    items: [
      { name: "Node.js", icon: <FaNodeJs /> },
      { name: "Express.js", icon: <SiExpress /> },
      { name: "MongoDB", icon: <SiMongodb /> },
      { name: "Python", icon: <FaPython /> },
    ],
  },
]

function Skill() {
  return (
    <section className='section' id='skills'>
      <div className='container'>
        <SectionTitle num='02' title='Skills' sub='Technologies and tools I use to build web and mobile applications.' />

        <div className='skill-list'>
          {groups.map((g) => (
            <div className='skill-category' key={g.label}>
              <p className='skill-label'>{g.label}</p>
              <div className='skill-div'>
                {g.items.map((item) => (
                  <div className='skill-card' key={item.name}>
                    <div className='skill-icon'>{item.icon}</div>
                    <h3>{item.name}</h3>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skill
