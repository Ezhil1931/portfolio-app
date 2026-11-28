import { useEffect, useState } from 'react'
import "./style/Project.css"
import { supabase } from '../lib/supabase';
import { FaGithub } from 'react-icons/fa';
import { FiExternalLink } from 'react-icons/fi';
import AddPro from './AddPro';
import SectionTitle from './SectionTitle'

function Project() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [check, setCheck] = useState(true);

  useEffect(() => {
    supabase
      .from('projects')
      .select('id, title, description, github_url, live_url')
      .eq('is_active', true)
      .order('id', { ascending: true })
      .then(({ data, error }) => {
        if (error) { setStatus('error'); return; }
        setProjects(data ?? []);
        setStatus('ready');
      });
  }, []);

  return (
    <section className='section' id='projects'>
      <div className='container'>
        <SectionTitle num='03' title='Projects' sub='A selection of applications I have designed and built.' onTitleDoubleClick={() => setCheck(false)} />

        {!check && (
          <AddPro
            setCheck={setCheck}
            onAdded={(p) => { setProjects((list) => [...list, p]); setStatus('ready'); }}
          />
        )}

        {status === 'loading' && (
          <>
            <p className='project-loading-text' role='status'>
              <span className='load'></span>
              Loading projects…
            </p>
            <div className='project-list' aria-hidden='true'>
              {[0, 1, 2].map((i) => (
                <div className='project-card skeleton-card' key={i}>
                  <div>
                    <div className='sk sk-title'></div>
                    <div className='sk sk-line'></div>
                    <div className='sk sk-line sk-short'></div>
                  </div>
                  <div className='project-links'>
                    <div className='sk sk-btn'></div>
                    <div className='sk sk-btn'></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {status === 'error' && (
          <div className='project-state'>
            <p>Projects could not be loaded right now. You can view my work on{' '}
              <a href='https://github.com/Ezhil1931' target='_blank' rel='noreferrer'>GitHub</a>.
            </p>
          </div>
        )}

        {status === 'ready' && projects.length > 2 && (
          <p className='swipe-hint' aria-hidden='true'>Swipe to see more →</p>
        )}

        {status === 'ready' && (
          <div className='project-list'>
            {projects.length === 0 && (
              <div className='project-state'><p>Projects will be added soon.</p></div>
            )}
            {projects.map((item, index) => (
              <article className='project-card' key={item.id ?? index}>
                <div className='project-body'>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <div className='project-links'>
                  {item.github_url && (
                    <a href={item.github_url} target='_blank' rel="noreferrer" className='btn btn-sm btn-light'>
                      <FaGithub /> Code
                    </a>
                  )}
                  {item.live_url && (
                    <a href={item.live_url} target='_blank' rel="noreferrer" className='btn btn-sm btn-primary'>
                      <FiExternalLink /> Live Demo
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default Project
