import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const STATUS_COLORS = { pending: '#f59e0b', reviewed: '#3b82f6', accepted: '#10b981', rejected: '#ef4444' };

function StudentDashboard() {
  const [apps, setApps] = useState([]);
  useEffect(() => { api.get('/applications/mine').then(r => setApps(r.data)); }, []);
  return (
    <div>
      <h2 style={styles.sectionTitle}>My Applications ({apps.length})</h2>
      {apps.length === 0 && <p style={{ color: '#666' }}>No applications yet. <a href="/">Browse jobs</a></p>}
      {apps.map(app => (
        <div key={app._id} style={styles.appCard}>
          <div>
            <h3 style={styles.jobTitle}>{app.job?.title}</h3>
            <p style={styles.company}>{app.job?.company} — {app.job?.location}</p>
            <p style={styles.meta}>Applied: {new Date(app.createdAt).toLocaleDateString()}</p>
          </div>
          <span style={{ ...styles.status, background: STATUS_COLORS[app.status] }}>{app.status}</span>
        </div>
      ))}
    </div>
  );
}

function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { api.get('/jobs/recruiter/mine').then(r => setJobs(r.data)); }, []);

  const viewApplications = async job => {
    setSelectedJob(job);
    const { data } = await api.get(`/applications/job/${job._id}`);
    setApplications(data);
  };

  const updateStatus = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    setApplications(apps => apps.map(a => a._id === appId ? { ...a, status } : a));
  };

  const deleteJob = async id => {
    if (!window.confirm('Delete this job?')) return;
    await api.delete(`/jobs/${id}`);
    setJobs(jobs => jobs.filter(j => j._id !== id));
    if (selectedJob?._id === id) { setSelectedJob(null); setApplications([]); }
  };

  return (
    <div style={styles.recruiterLayout}>
      <div style={styles.jobsPanel}>
        <h2 style={styles.sectionTitle}>My Job Posts ({jobs.length})</h2>
        {jobs.length === 0 && <p style={{ color: '#666' }}>No jobs posted yet.</p>}
        {jobs.map(job => (
          <div key={job._id} style={{ ...styles.appCard, cursor: 'pointer', background: selectedJob?._id === job._id ? '#f0f4ff' : '#fff' }}
            onClick={() => viewApplications(job)}>
            <div>
              <h3 style={styles.jobTitle}>{job.title}</h3>
              <p style={styles.company}>{job.company}</p>
              <p style={styles.meta}>{job.isOpen ? '🟢 Open' : '🔴 Closed'}</p>
            </div>
            <div style={styles.jobActions}>
              <button onClick={e => { e.stopPropagation(); navigate(`/jobs/${job._id}/edit`); }} style={styles.editBtn}>Edit</button>
              <button onClick={e => { e.stopPropagation(); deleteJob(job._id); }} style={styles.deleteBtn}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      <div style={styles.appsPanel}>
        {selectedJob ? (
          <>
            <h2 style={styles.sectionTitle}>Applications for "{selectedJob.title}" ({applications.length})</h2>
            {applications.length === 0 && <p style={{ color: '#666' }}>No applications yet.</p>}
            {applications.map(app => (
              <div key={app._id} style={styles.appCard}>
                <div>
                  <h3 style={styles.jobTitle}>{app.student?.name}</h3>
                  <p style={styles.company}>{app.student?.email}</p>
                  {app.coverLetter && <p style={styles.meta}>"{app.coverLetter}"</p>}
                  <p style={styles.meta}>{new Date(app.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                  <span style={{ ...styles.status, background: STATUS_COLORS[app.status] }}>{app.status}</span>
                  <select value={app.status} onChange={e => updateStatus(app._id, e.target.value)} style={styles.select}>
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            ))}
          </>
        ) : <p style={{ color: '#aaa', marginTop: '60px', textAlign: 'center' }}>Select a job to view applications</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Welcome, {user.name}!</h1>
      {user.role === 'student' ? <StudentDashboard /> : <RecruiterDashboard />}
    </div>
  );
}

const styles = {
  container: { maxWidth: '1100px', margin: '0 auto', padding: '28px 24px' },
  heading: { color: '#1a1a2e', marginBottom: '24px' },
  sectionTitle: { color: '#1a1a2e', marginBottom: '16px' },
  appCard: { background: '#fff', borderRadius: '8px', padding: '18px 20px', boxShadow: '0 1px 6px rgba(0,0,0,0.07)', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #eee' },
  jobTitle: { margin: '0 0 4px', color: '#1a1a2e', fontSize: '1rem' },
  company: { margin: '0 0 2px', color: '#e94560', fontSize: '0.9rem' },
  meta: { margin: 0, color: '#888', fontSize: '0.85rem' },
  status: { color: '#fff', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap' },
  recruiterLayout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' },
  jobsPanel: {},
  appsPanel: {},
  jobActions: { display: 'flex', gap: '8px', flexShrink: 0 },
  editBtn: { padding: '5px 12px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
  deleteBtn: { padding: '5px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
  select: { padding: '4px 8px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '0.85rem' },
};
