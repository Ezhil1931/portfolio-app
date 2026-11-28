import { useState } from 'react'
import './style/Contact.css'
import SectionTitle from './SectionTitle'
import { supabase } from '../lib/supabase'
import { FaLinkedin, FaGithub } from "react-icons/fa";
import { FaPhone, FaEnvelope } from "react-icons/fa6";
import { FiSend, FiCheckCircle } from "react-icons/fi";

const contacts = [
  { href: 'mailto:ezhilarasan19302@gmail.com', icon: <FaEnvelope />, label: 'Email', value: 'ezhilarasan19302@gmail.com' },
  { href: 'tel:+919489020839', icon: <FaPhone />, label: 'Phone', value: '+91 94890 20839' },
  { href: 'https://linkedin.com/in/ezhil-arasan007', icon: <FaLinkedin />, label: 'LinkedIn', value: 'ezhil-arasan007', external: true },
  { href: 'https://github.com/Ezhil1931', icon: <FaGithub />, label: 'GitHub', value: 'Ezhil1931', external: true },
]

const MAX = { name: 100, email: 200, message: 2000 }
const empty = { name: '', email: '', message: '', website: '' } // "website" is a hidden spam trap

function Contact() {
  const [form, setForm] = useState(empty)
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    // Bots fill hidden fields; quietly pretend it worked
    if (form.website) { setState('sent'); return }

    const name = form.name.trim()
    const email = form.email.trim()
    const message = form.message.trim()
    if (!name || !email || !message) {
      setError('Please fill in all fields.')
      setState('error')
      return
    }

    setState('sending')
    setError('')
    const { error: dbError } = await supabase.from('messages').insert({ name, email, message })
    if (dbError) {
      setError('Your message could not be sent. Please try again or email me directly.')
      setState('error')
      return
    }
    setForm(empty)
    setState('sent')
  }

  return (
    <footer className='contact' id='contact'>
      <div className='contact-inner'>
        <div className='contact-grid'>
          {/* ── Left: intro + direct contact ── */}
          <div className='contact-info'>
            <SectionTitle num='05' title='Contact' />
            <h2 className='contact-heading'>Let’s build something together</h2>
            <p className='contact-sub'>
              Have a project in mind, a role to discuss or just a question? Send me a message and I’ll get back to you as soon as possible.
            </p>

            <ul className='con-list'>
              {contacts.map((c) => (
                <li key={c.label}>
                  <a
                    className='con-item'
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <span className='con-icon'>{c.icon}</span>
                    <span className='con-text'>
                      <span className='con-label'>{c.label}</span>
                      <span className='con-value'>{c.value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Right: message form ── */}
          <div className='contact-card'>
            <div className='contact-card-head'>
              <h3>Send a message</h3>
            </div>

            {state === 'sent' ? (
              <div className='contact-sent' role='status'>
                <FiCheckCircle className='contact-sent-icon' />
                <h4>Thank you!</h4>
                <p>Your message has been sent. I’ll get back to you as soon as possible.</p>
                <button type='button' className='btn btn-sm btn-light' onClick={() => setState('idle')}>
                  Send another message
                </button>
              </div>
            ) : (
              <form className='contact-form' onSubmit={submit} noValidate>
                <div className='cf-row'>
                  <label className='cf-field'>
                    <span>Your name</span>
                    <input
                      type='text' value={form.name} onChange={update('name')}
                      placeholder='John Doe' maxLength={MAX.name} autoComplete='name' required
                    />
                  </label>
                  <label className='cf-field'>
                    <span>Your email</span>
                    <input
                      type='email' value={form.email} onChange={update('email')}
                      placeholder='john@company.com' maxLength={MAX.email} autoComplete='email' required
                    />
                  </label>
                </div>

                <label className='cf-field'>
                  <span>Message</span>
                  <textarea
                    rows='6' value={form.message} onChange={update('message')}
                    placeholder='Tell me about your project, role or question…' maxLength={MAX.message} required
                  />
                  <small className='cf-count'>{form.message.length} / {MAX.message}</small>
                </label>

                {/* Hidden from people, visible to bots */}
                <input
                  className='cf-trap' type='text' tabIndex={-1} autoComplete='off'
                  value={form.website} onChange={update('website')} aria-hidden='true'
                />

                {state === 'error' && <p className='cf-error' role='alert'>{error}</p>}

                <button type='submit' className='btn btn-primary cf-submit' disabled={state === 'sending'}>
                  <FiSend /> {state === 'sending' ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        <p className='contact-footer'>© {new Date().getFullYear()} Ezhil Arasan. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Contact
