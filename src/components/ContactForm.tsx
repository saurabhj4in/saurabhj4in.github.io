import { useState, type FormEvent } from 'react';
import { site } from '../content';

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Your Name' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'your.email@example.com' },
  { name: 'subject', label: 'Subject', type: 'text', placeholder: "What's this about?" },
];
const EMPTY = { name: '', email: '', subject: '', message: '', _honey: '' };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const set = (name: string) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${site.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _captcha: 'false' }),
      });
      // FormSubmit can answer 200 with success "false", e.g. before the address is activated
      const data = await res.json();
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message);
      setForm(EMPTY);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') return <p role="status"><strong>Message sent.</strong> Thank you for reaching out. I'll get back to you soon!</p>;

  return (
    <form className="form" onSubmit={submit}>
      <input type="text" name="_honey" value={form._honey} onChange={set('_honey')} hidden tabIndex={-1} autoComplete="off" />
      {FIELDS.map((f) => (
        <label key={f.name}>{f.label}
          <input type={f.type} required placeholder={f.placeholder} value={form[f.name as keyof typeof form]} onChange={set(f.name)} />
        </label>
      ))}
      <label>Message
        <textarea required rows={5} placeholder="Tell me about your project or just say hello!" value={form.message} onChange={set('message')} />
      </label>
      {status === 'error' && <p role="alert" className="error">Your message could not be sent. Please email me at {site.email}.</p>}
      <button type="submit" className="btn solid" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send Message'}</button>
    </form>
  );
}
