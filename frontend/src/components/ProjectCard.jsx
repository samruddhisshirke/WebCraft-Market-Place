import React from 'react';

const FEATURE_LABELS = {
  contact_form: '📬 Contact Form',
  gallery: '🖼️ Gallery',
  online_store: '🛒 Online Store',
  blog: '📝 Blog',
};

const ProjectCard = ({ project, onAccept, showAccept, acceptLoading, delay = 0 }) => {
  const statusClass = {
    open: 'badge-open',
    assigned: 'badge-assigned',
    completed: 'badge-completed',
  }[project.status] || 'badge-open';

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
      className="glass-card animate-slide-up"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        animationDelay: `${delay * 0.07}s`,
        opacity: 0,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.15rem',
            fontWeight: '600',
            color: '#f0ece4',
            lineHeight: '1.3',
            marginBottom: '0.4rem'
          }}>
            {project.title}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className={statusClass}>{project.status}</span>
            <span style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.7)' }}>
              {timeAgo(project.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p style={{
        fontSize: '0.88rem',
        color: 'rgba(240,236,228,0.65)',
        lineHeight: '1.6',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {project.description}
      </p>

      {/* Features */}
      {project.features && project.features.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {project.features.map(f => (
            <span key={f} className="feature-tag">{FEATURE_LABELS[f] || f}</span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '0.75rem',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        gap: '0.75rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.7)' }}>
            Posted by
          </span>
          <span style={{ fontSize: '0.85rem', color: '#f0ece4', fontWeight: '500' }}>
            {project.vendor?.name || 'Anonymous'}
          </span>
        </div>

        {showAccept && project.status === 'open' && (
          <button
            className="btn-accent"
            onClick={() => onAccept(project._id)}
            disabled={acceptLoading === project._id}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
          >
            {acceptLoading === project._id ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ width: '14px', height: '14px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }}></span>
                Accepting...
              </span>
            ) : '⚡ Accept Project'}
          </button>
        )}

        {project.assignedDeveloper && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right' }}>
            <span style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.7)' }}>Assigned to</span>
            <span style={{ fontSize: '0.85rem', color: '#f4a261', fontWeight: '500' }}>
              {project.assignedDeveloper?.name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
