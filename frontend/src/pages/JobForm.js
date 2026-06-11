import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

export default function JobForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', company: '', location: '', description: '', requirements: '', salary: '', type: 'internship' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) api.get(`/jobs/${id}`).then(r => setForm(r.data));
  }, [id]);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      id ? await api.put(`/jobs/${id}`, form) : await api.post('/jobs', form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save job');
    }
  };

  const set = field => e => setForm({ ...form, [field]: e.target.value });

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>{id ? 'Edit Job' : 'Post a New Job'}</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input style={styles.input} placeholder="Job Title *" value={form.title} onChange={set('title')} required />
        <input style={styles.input} placeholder="Company *" value={form.company} onChange={set('company')} required />
        <input style={styles.input} placeholder="Location *" value={form.location} onChange={set('location')} required />
        <select style={styles.input} value={form.type} onChange={set('type')}>
          <option value="internship">Internship</option>
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
        </select>
        <input style={styles.input} placeholder="Salary (e.g. $1000/month)" value={form.salary} onChange={set('salary')} />
        <textarea style={styles.textarea} rows="4" placeholder="Job Description *" value={form.description} onChange={set('description')} required />
        <textarea style={styles.textarea} rows="3" placeholder="Requirements" value={form.requirements} onChange={set('requirements')} />
        <div style={styles.actions}>
          <button type="button" onClick={() => navigate(-1)} style={styles.cancelBtn}>Cancel</button>
          <button type="submit" style={styles.btn}>{id ? 'Update Job' : 'Post Job'}</button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', padding: '32px 16px' },
  form: { background: '#fff', padding: '36px', borderRadius: '8px', boxShadow: '0 2px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '14px' },
  title: { margin: 0, color: '#1a1a2e' },
  input: { padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1rem' },
  textarea: { padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1rem', resize: 'vertical' },
  btn: { padding: '10px 24px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: 'pointer' },
  cancelBtn: { padding: '10px 24px', background: '#eee', color: '#333', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: 'pointer' },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
  error: { color: 'red', margin: 0 },
};
