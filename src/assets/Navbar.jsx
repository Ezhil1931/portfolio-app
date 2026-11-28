import { useEffect, useState } from 'react'
import { HiMenu, HiX } from 'react-icons/hi'
import './style/Navbar.css'

const links = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
]

function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className='nav-inner'>
        <a href='#home' className='nav-brand' onClick={close} aria-label='Ezhil – home'>
          <img src='/logo.svg' alt='' className='nav-logo' width='34' height='34' />
          <span className='nav-brand-text'>Ezhil<span>.</span></span>
        </a>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label='Main'>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={close}>{l.label}</a>
          ))}
        </nav>

        <button
          className='nav-toggle'
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <HiX /> : <HiMenu />}
        </button>
      </div>
    </header>
  )
}

export default Navbar
