import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiPlus } from 'react-icons/fi';
import { supabase } from '../lib/supabase';
import "./style/AddPro.css"

const empty = { title: '', description: '', github_url: '', live_url: '' };

function AddPro({ setCheck, onAdded }) {
    const [form, setForm] = useState(empty);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [status, setStatus] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);

    const close = () => setCheck(true);

    useEffect(() => {
        document.body.classList.add('modal-open');
        const onKey = (e) => e.key === 'Escape' && setCheck(true);
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.classList.remove('modal-open');
            window.removeEventListener('keydown', onKey);
        };
    }, [setCheck]);

    const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const createProject = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatus({ type: '', text: '' });

        // Sign in as the owner. RLS on the table only allows the owner's email to insert.
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) {
            setStatus({ type: 'error', text: 'Login failed. Check your email and password.' });
            setSaving(false);
            return;
        }

        const { data, error } = await supabase.from('projects').insert(form).select().single();
        await supabase.auth.signOut();
        setSaving(false);

        if (error) {
            setStatus({ type: 'error', text: 'Could not save the project. This account may not have permission.' });
            return;
        }

        onAdded?.(data);
        setStatus({ type: 'success', text: 'Project saved successfully.' });
        setForm(empty);
        setPassword('');
        setTimeout(close, 1000);
    };

    return createPortal(
        <div className='projectAdd' onClick={(e) => e.target === e.currentTarget && close()}>
            <div className='addMenu' role='dialog' aria-modal='true' aria-labelledby='add-title'>
                <div className='addMenu-header'>
                    <h2 id='add-title'>Add Project</h2>
                    <button type='button' className='close-btn' onClick={close} aria-label='Close'><FiX /></button>
                </div>

                <form className='addList' onSubmit={createProject}>
                    <label>
                        <span>Project title</span>
                        <input type='text' value={form.title} onChange={update('title')} placeholder='e.g. Weather App' required autoFocus />
                    </label>
                    <label>
                        <span>Description</span>
                        <textarea rows='3' value={form.description} onChange={update('description')} placeholder='What it does and the tech used' required />
                    </label>
                    <div className='addRow'>
                        <label>
                            <span>GitHub link</span>
                            <input type='url' value={form.github_url} onChange={update('github_url')} placeholder='https://github.com/…' required />
                        </label>
                        <label>
                            <span>Live demo link</span>
                            <input type='url' value={form.live_url} onChange={update('live_url')} placeholder='https://…' required />
                        </label>
                    </div>
                    <div className='addRow'>
                        <label>
                            <span>Admin email</span>
                            <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} placeholder='you@example.com' autoComplete='username' required />
                        </label>
                        <label>
                            <span>Password</span>
                            <input type='password' value={password} onChange={(e) => setPassword(e.target.value)} placeholder='Admin password' autoComplete='current-password' required />
                        </label>
                    </div>

                    {status.text && <p className={`addStatus ${status.type}`} role='status'>{status.text}</p>}

                    <div className='addActions'>
                        <button type='button' className='btn btn-sm btn-light' onClick={close}>Cancel</button>
                        <button type='submit' className='btn btn-sm btn-primary' disabled={saving}>
                            <FiPlus /> {saving ? 'Saving…' : 'Add Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    )
}

export default AddPro
