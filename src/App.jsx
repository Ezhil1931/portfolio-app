import './App.css'
import Navbar from './assets/Navbar'
import Header from './assets/Header'
import About from './assets/About'
import Skill from './assets/Skill'
import Education from './assets/Education'
import Project from './assets/Project'
import Contact from './assets/Contact'

function App() {
  return (
    <div className='App'>
      <Navbar />
      <main>
        <Header />
        <About />
        <Skill />
        <Project />
        <Education />
      </main>
      <Contact />
    </div>
  )
}

export default App
