import React from 'react';

const FEATURE_LABELS = {
  contact_form: '📬 Contact Form',
  gallery: '🖼️ Gallery',
  online_store: '🛒 Online Store',
  blog: '📝 Blog',
};

const STATUS_CONFIG = {
  open:        { label: 'Open',        color: '#6ee7b7', bg: 'rgba(52,211,153,0.15)',  border: 'rgba(52,211,153,0.25)'  },
  assigned:    { label: 'Assigned',    color: '#fcd34d', bg: 'rgba(252,211,77,0.15)',  border: 'rgba(252,211,77,0.25)'  },
  in_progress: { label: 'In Progress', color: '#93c5fd', bg: 'rgba(147,197,253,0.15)', border: 'rgba(147,197,253,0.25)' },
  deployment:  { label: 'Deployment',  color: '#c4b5fd', bg: 'rgba(196,181,253,0.15)', border: 'rgba(196,181,253,0.25)' },
  completed:   { label: 'Completed',   color: '#cbd5e1', bg: 'rgba(203,213,225,0.15)', border: 'rgba(203,213,225,0.25)' },
};

const STATUS_STEPS = ['open', 'assigned', 'in_progress', 'deployment', 'completed'];

const ProjectDetailModal = ({ project, onClose, onAccept, acceptLoading, showAccept }) => {
  if (!project) return null;
  const cfg = STATUS_CONFIG[project.status] || STATUS_CONFIG.open;
  const currentIndex = STATUS_STEPS.indexOf(project.status);
  const progressPct = project.status === 'open' ? 0 : (currentIndex / (STATUS_STEPS.length - 1)) * 100;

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
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1.5rem',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: '680px',
          maxHeight: '90vh', overflowY: 'auto',
          background: 'rgba(12,12,28,0.95)',
          border: '1px solid rgba(255,255,255,0.13)',
          borderRadius: '20px',
          backdropFilter: 'blur(24px)',
          padding: '2rem',
          display: 'flex', flexDirection: 'column', gap: '1.25rem',
          animation: 'slideUp 0.3s ease',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h2 style={{
              fontFamily: 'Playfair Display, serif', fontSize: '1.6rem',
              color: '#f0ece4', marginBottom: '0.6rem', lineHeight: '1.3',
            }}>
              {project.title}
            </h2>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{
                background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                borderRadius: '20px', padding: '0.25rem 0.85rem',
                fontSize: '0.75rem', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase',
              }}>{cfg.label}</span>
              <span style={{ fontSize: '0.8rem', color: 'rgba(168,158,142,0.6)' }}>
                Posted {timeAgo(project.createdAt)}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '8px', color: 'rgba(240,236,228,0.6)',
              width: '32px', height: '32px', cursor: 'pointer',
              fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, marginLeft: '1rem',
            }}
          >✕</button>
        </div>

        <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />

        {/* Description */}
        <div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>
            Description
          </div>
          <p style={{ fontSize: '0.95rem', color: 'rgba(240,236,228,0.8)', lineHeight: '1.75' }}>
            {project.description}
          </p>
        </div>

        {/* Features */}
        {project.features?.length > 0 && (
          <div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>
              Required Features
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {project.features.map(f => (
                <span key={f} className="feature-tag" style={{ fontSize: '0.82rem', padding: '0.3rem 0.8rem' }}>
                  {FEATURE_LABELS[f] || f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Budget + Timeline */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>💰 Budget</div>
            <div style={{ fontSize: '1rem', color: '#f4a261', fontWeight: '600' }}>{project.budget || 'Negotiable'}</div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>📅 Timeline</div>
            <div style={{ fontSize: '1rem', color: '#f0ece4', fontWeight: '600' }}>{project.timeline || 'Flexible'}</div>
          </div>
        </div>

        {/* Progress bar */}
        {project.status !== 'open' && (
          <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Project Progress
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              {STATUS_STEPS.map((step, i) => {
                const sc = STATUS_CONFIG[step];
                const done = i <= currentIndex;
                return (
                  <div key={step} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
                    <div style={{
                      width: '12px', height: '12px', borderRadius: '50%',
                      background: done ? sc.bar || sc.color : 'rgba(255,255,255,0.1)',
                      border: `2px solid ${done ? sc.color : 'rgba(255,255,255,0.15)'}`,
                      boxShadow: done ? `0 0 8px ${sc.color}` : 'none',
                      transition: 'all 0.3s',
                    }} />
                    <span style={{ fontSize: '0.58rem', color: done ? sc.color : 'rgba(255,255,255,0.2)', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace', textAlign: 'center' }}>
                      {step === 'in_progress' ? 'Dev' : step === 'deployment' ? 'Deploy' : step.slice(0, 5)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)' }}>
              <div style={{ height: '100%', width: `${progressPct}%`, background: `linear-gradient(to right, #6ee7b7, ${cfg.color})`, borderRadius: '3px', transition: 'width 0.5s ease' }} />
            </div>
          </div>
        )}

        {/* Vendor Info */}
        <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
            👤 Posted By
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ fontSize: '1rem', color: '#f0ece4', fontWeight: '600' }}>{project.vendor?.name}</div>
            {project.vendor?.email && (
              <a href={`mailto:${project.vendor.email}`} style={{ fontSize: '0.85rem', color: '#f4a261', textDecoration: 'none' }}>
                ✉️ {project.vendor.email}
              </a>
            )}
            {project.vendor?.phone && (
              <a href={`tel:${project.vendor.phone}`} style={{ fontSize: '0.85rem', color: '#f4a261', textDecoration: 'none' }}>
                📞 {project.vendor.phone}
              </a>
            )}
          </div>
        </div>

        {/* Assigned Developer Info */}
        {project.assignedDeveloper && (
          <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.6)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              🧑‍💻 Assigned Developer
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ fontSize: '1rem', color: '#f0ece4', fontWeight: '600' }}>{project.assignedDeveloper?.name}</div>
              {project.assignedDeveloper?.email && (
                <a href={`mailto:${project.assignedDeveloper.email}`} style={{ fontSize: '0.85rem', color: '#f4a261', textDecoration: 'none' }}>
                  ✉️ {project.assignedDeveloper.email}
                </a>
              )}
              {project.assignedDeveloper?.phone && (
                <a href={`tel:${project.assignedDeveloper.phone}`} style={{ fontSize: '0.85rem', color: '#f4a261', textDecoration: 'none' }}>
                  📞 {project.assignedDeveloper.phone}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Accept button */}
        {showAccept && project.status === 'open' && (
          <button
            className="btn-accent"
            onClick={() => onAccept(project._id)}
            disabled={acceptLoading === project._id}
            style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem' }}
          >
            {acceptLoading === project._id ? 'Accepting...' : '⚡ Accept This Project'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailModal;