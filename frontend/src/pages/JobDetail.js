import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [msg, setMsg] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => setJob(r.data));
  }, [id]);

  const handleApply = async e => {
    e.preventDefault();
    try {
      await api.post('/applications', { job: id, coverLetter });
      setApplied(true);
      setMsg('Application submitted successfully!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to apply');
    }
  };

  if (!job) return <p style={{ textAlign: 'center', marginTop: '60px' }}>Loading...</p>;

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(-1)} style={styles.back}>← Back</button>
      <div style={styles.card}>
        <span style={{ ...styles.badge, background: job.type === 'internship' ? '#e94560' : '#1a1a2e' }}>{job.type}</span>
        <h1 style={styles.title}>{job.title}</h1>
        <p style={styles.company}>{job.company} — {job.location}</p>
        {job.salary && <p style={styles.meta}>💰 {job.salary}</p>}
        <p style={styles.meta}>Posted by: {job.recruiter?.name}</p>
        <hr style={styles.divider} />
        <h3>Description</h3>
        <p style={styles.text}>{job.description}</p>
        {job.requirements && <><h3>Requirements</h3><p style={styles.text}>{job.requirements}</p></>}

        {user?.role === 'student' && !applied && (
          <form onSubmit={handleApply} style={styles.applyForm}>
            <h3>Apply for this Position</h3>
            <textarea style={styles.textarea} rows="4" placeholder="Cover letter (optional)"
              value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
            <button type="submit" style={styles.btn}>Submit Application</button>
          </form>
        )}
        {msg && <p style={{ color: applied ? 'green' : 'red', marginTop: '12px' }}>{msg}</p>}
        {!user && <p style={styles.loginHint}><a href="/login">Login as student</a> to apply for this job.</p>}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '24px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', color: '#e94560', fontSize: '1rem', marginBottom: '16px' },
  card: { background: '#fff', borderRadius: '8px', padding: '32px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  badge: { display: 'inline-block', color: '#fff', padding: '3px 12px', borderRadius: '12px', fontSize: '0.8rem', marginBottom: '12px' },
  title: { margin: '0 0 6px', color: '#1a1a2e' },
  company: { color: '#e94560', fontWeight: '600', margin: '0 0 8px' },
  meta: { color: '#666', margin: '4px 0' },
  divider: { border: 'none', borderTop: '1px solid #eee', margin: '20px 0' },
  text: { color: '#555', lineHeight: '1.7', whiteSpace: 'pre-wrap' },
  applyForm: { marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '12px' },
  textarea: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '1rem', resize: 'vertical' },
  btn: { padding: '10px 24px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer', alignSelf: 'flex-start' },
  loginHint: { marginTop: '20px', color: '#666' },
};
