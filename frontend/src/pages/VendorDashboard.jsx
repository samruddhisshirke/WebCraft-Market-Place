import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { projectsAPI } from '../services/api';

const FEATURE_LABELS = {
  contact_form: '📬 Contact Form',
  gallery: '🖼️ Gallery',
  online_store: '🛒 Online Store',
  blog: '📝 Blog',
};

const STATUS_STEPS = ['open', 'assigned', 'in_progress', 'deployment', 'completed'];

const STATUS_CONFIG = {
  open:        { label: 'Open',        color: '#6ee7b7', bg: 'rgba(52,211,153,0.15)',  border: 'rgba(52,211,153,0.25)'  },
  assigned:    { label: 'Assigned',    color: '#fcd34d', bg: 'rgba(252,211,77,0.15)',  border: 'rgba(252,211,77,0.25)'  },
  in_progress: { label: 'In Progress', color: '#93c5fd', bg: 'rgba(147,197,253,0.15)', border: 'rgba(147,197,253,0.25)' },
  deployment:  { label: 'Deployment',  color: '#c4b5fd', bg: 'rgba(196,181,253,0.15)', border: 'rgba(196,181,253,0.25)' },
  completed:   { label: 'Completed',   color: '#cbd5e1', bg: 'rgba(203,213,225,0.15)', border: 'rgba(203,213,225,0.25)' },
};

const MiniProgress = ({ status }) => {
  if (status === 'open') return null;
  const currentIndex = STATUS_STEPS.indexOf(status);
  const pct = (currentIndex / (STATUS_STEPS.length - 1)) * 100;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.open;

  return (
    <div style={{ marginTop: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
        <span style={{ fontSize: '0.72rem', color: 'rgba(168,158,142,0.6)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Progress</span>
        <span style={{ fontSize: '0.72rem', color: cfg.color, fontWeight: '600' }}>{cfg.label}</span>
      </div>
      <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: `linear-gradient(to right, #6ee7b7, ${cfg.color})`,
          borderRadius: '3px', transition: 'width 0.5s ease',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
        {STATUS_STEPS.map((step, i) => (
          <span key={step} style={{
            fontSize: '0.6rem',
            color: i <= currentIndex ? STATUS_CONFIG[step].color : 'rgba(255,255,255,0.15)',
            fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase',
          }}>
            {step === 'in_progress' ? 'Dev' : step === 'deployment' ? 'Deploy' : step.slice(0, 4)}
          </span>
        ))}
      </div>
    </div>
  );
};

const VendorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProjects = async () => {
    try {
      const res = await projectsAPI.getByVendor(user._id);
      setProjects(res.data.projects);
    } catch (err) {
      toast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    setDeletingId(id);
    try {
      await projectsAPI.delete(id, user._id);
      toast('Project deleted', 'success');
      setProjects(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      toast(err.response?.data?.error || 'Delete failed', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const stats = {
    total:     projects.length,
    open:      projects.filter(p => p.status === 'open').length,
    assigned:  projects.filter(p => ['assigned', 'in_progress', 'deployment'].includes(p.status)).length,
    completed: projects.filter(p => p.status === 'completed').length,
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000);
    const m = Math.floor(diff / 60000);
    if (d > 0) return `${d}d ago`;
    if (h > 0) return `${h}h ago`;
    return `${m}m ago`;
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>

      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
          Vendor Dashboard
        </h1>
        <p style={{ color: 'rgba(240,236,228,0.5)', fontSize: '0.95rem' }}>
          Welcome back, <span style={{ color: '#f4a261' }}>{user.name}</span>. Manage your project requests.
        </p>
      </div>

      {/* Stats */}
      <div className="animate-slide-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Total Projects', value: stats.total,     icon: '📁', color: '#f0ece4' },
          { label: 'Open',           value: stats.open,      icon: '🟢', color: '#6ee7b7' },
          { label: 'In Progress',    value: stats.assigned,  icon: '⚡', color: '#93c5fd' },
          { label: 'Completed',      value: stats.completed, icon: '✅', color: '#cbd5e1' },
        ].map((s, i) => (
          <div key={i} className="glass-card-static" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.4rem' }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: '700', color: s.color, fontFamily: 'Playfair Display, serif' }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(240,236,228,0.5)', fontWeight: '500' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#f0ece4' }}>
          Your Projects
        </h2>
        <Link to="/vendor/post-project">
          <button className="btn-accent" style={{ fontSize: '0.9rem' }}>+ New Project</button>
        </Link>
      </div>

      {/* Projects list */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '160px', borderRadius: '16px' }} />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-card-static" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
            No projects yet
          </h3>
          <p style={{ color: 'rgba(240,236,228,0.45)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Post your first project to start getting developers interested.
          </p>
          <Link to="/vendor/post-project">
            <button className="btn-accent">Post a Project</button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {projects.map((project, i) => {
            const cfg = STATUS_CONFIG[project.status] || STATUS_CONFIG.open;
            return (
              <div key={project._id} className="glass-card animate-slide-up"
                style={{ padding: '1.5rem', animationDelay: `${i * 0.06}s`, opacity: 0 }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>

                    {/* Title + status badge */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', color: '#f0ece4' }}>
                        {project.title}
                      </h3>
                      <span style={{
                        background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                        borderRadius: '20px', padding: '0.2rem 0.75rem',
                        fontSize: '0.72rem', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase',
                      }}>
                        {cfg.label}
                      </span>
                    </div>

                    {/* Description */}
                    <p style={{ fontSize: '0.87rem', color: 'rgba(240,236,228,0.55)', lineHeight: '1.5', marginBottom: '0.75rem' }}>
                      {project.description.length > 120 ? project.description.slice(0, 120) + '...' : project.description}
                    </p>

                    {/* Features */}
                    {project.features.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
                        {project.features.map(f => (
                          <span key={f} className="feature-tag">{FEATURE_LABELS[f]}</span>
                        ))}
                      </div>
                    )}

                    {/* Progress bar */}
                    <MiniProgress status={project.status} />

                    {/* Meta */}
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.6)' }}>
                        Posted {timeAgo(project.createdAt)}
                      </span>
                      {project.assignedDeveloper && (
                        <span style={{ fontSize: '0.78rem', color: '#f4a261' }}>
                          🧑‍💻 {project.assignedDeveloper.name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                    {/* Chat button — only for assigned projects */}
                    {project.status !== 'open' && project.assignedDeveloper && (
                      <button
                        className="btn-accent"
                        onClick={() => navigate(`/chat/${project._id}`)}
                        style={{ fontSize: '0.82rem', padding: '0.45rem 1rem' }}
                      >
                        💬 Chat
                      </button>
                    )}
                    {/* Delete button — only for open projects */}
                    {project.status === 'open' && (
                      <button
                        className="btn-ghost"
                        onClick={() => handleDelete(project._id)}
                        disabled={deletingId === project._id}
                        style={{ fontSize: '0.82rem', padding: '0.45rem 1rem', color: 'rgba(248,113,113,0.7)', borderColor: 'rgba(248,113,113,0.2)' }}
                      >
                        {deletingId === project._id ? '...' : '🗑 Delete'}
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;