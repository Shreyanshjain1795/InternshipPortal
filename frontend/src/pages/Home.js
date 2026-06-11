import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/jobs', { params: { search, type } }).then(r => setJobs(r.data));
  }, [search, type]);

  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Find Your Dream Internship</h1>
        <p style={styles.heroSub}>Connect with top recruiters and kickstart your career</p>
      </div>
      <div style={styles.filters}>
        <input style={styles.search} placeholder="Search by title or company..." value={search}
          onChange={e => setSearch(e.target.value)} />
        <select style={styles.select} value={type} onChange={e => setType(e.target.value)}>
          <option value="">All Types</option>
          <option value="internship">Internship</option>
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
        </select>
      </div>
      <div style={styles.grid}>
        {jobs.length === 0 && <p style={{ color: '#666' }}>No jobs found.</p>}
        {jobs.map(job => (
          <div key={job._id} style={styles.card} onClick={() => navigate(`/jobs/${job._id}`)}>
            <span style={{ ...styles.badge, background: job.type === 'internship' ? '#e94560' : '#1a1a2e' }}>{job.type}</span>
            <h3 style={styles.jobTitle}>{job.title}</h3>
            <p style={styles.company}>{job.company}</p>
            <p style={styles.location}>📍 {job.location}</p>
            {job.salary && <p style={styles.salary}>💰 {job.salary}</p>}
            <p style={styles.desc}>{job.description.slice(0, 100)}...</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '1100px', margin: '0 auto', padding: '24px' },
  hero: { textAlign: 'center', padding: '48px 0 32px', background: 'linear-gradient(135deg,#1a1a2e,#16213e)', borderRadius: '12px', marginBottom: '28px', color: '#fff' },
  heroTitle: { margin: '0 0 8px', fontSize: '2.2rem' },
  heroSub: { margin: 0, color: '#a8b2d8' },
  filters: { display: 'flex', gap: '12px', marginBottom: '24px' },
  search: { flex: 1, padding: '10px 14px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '1rem' },
  select: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '20px' },
  card: { background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid #eee' },
  badge: { display: 'inline-block', color: '#fff', padding: '2px 10px', borderRadius: '12px', fontSize: '0.75rem', marginBottom: '10px' },
  jobTitle: { margin: '0 0 4px', color: '#1a1a2e', fontSize: '1.1rem' },
  company: { margin: '0 0 4px', color: '#e94560', fontWeight: '600' },
  location: { margin: '0 0 4px', color: '#666', fontSize: '0.9rem' },
  salary: { margin: '0 0 8px', color: '#333', fontSize: '0.9rem' },
  desc: { margin: 0, color: '#777', fontSize: '0.88rem', lineHeight: '1.5' },
};
