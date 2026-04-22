import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { developerAPI, authAPI, projectsAPI } from '../services/api';
import ProjectCard from '../components/ProjectCard';

const STATUS_STEPS = ['open', 'assigned', 'in_progress', 'deployment', 'completed'];

const STATUS_CONFIG = {
  open:        { label: 'Open',        color: '#6ee7b7' },
  assigned:    { label: 'Assigned',    color: '#fcd34d' },
  in_progress: { label: 'In Progress', color: '#93c5fd' },
  deployment:  { label: 'Deployment',  color: '#c4b5fd' },
  completed:   { label: 'Completed',   color: '#cbd5e1' },
};

const getNextStatus = (current) => {
  const idx = STATUS_STEPS.indexOf(current);
  if (idx === -1 || idx === STATUS_STEPS.length - 1) return null;
  return STATUS_STEPS[idx + 1];
};

const StatusUpdater = ({ project, developerId, onUpdated }) => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const nextStatus = getNextStatus(project.status);

  if (!nextStatus || project.status === 'open') return null;

  if (project.status === 'completed') {
    return (
      <div style={{
        padding: '0.6rem 1rem', borderRadius: '10px', textAlign: 'center',
        background: 'rgba(203,213,225,0.08)', border: '1px solid rgba(203,213,225,0.2)',
        fontSize: '0.82rem', color: '#cbd5e1', fontWeight: '600',
      }}>
        ✅ Project Completed
      </div>
    );
  }

  const nextCfg = STATUS_CONFIG[nextStatus];

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await projectsAPI.updateStatus(project._id, developerId, nextStatus);
      toast(`Status updated to "${nextCfg.label}"!`, 'success');
      onUpdated();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to update status', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleUpdate}
      disabled={loading}
      style={{
        width: '100%', padding: '0.6rem 1rem', borderRadius: '10px',
        background: `${nextCfg.color}15`,
        border: `1px solid ${nextCfg.color}40`,
        color: nextCfg.color, fontWeight: '600', fontSize: '0.82rem',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s', display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: '0.5rem',
        opacity: loading ? 0.6 : 1,
        fontFamily: 'DM Sans, sans-serif',
      }}
    >
      {loading
        ? <span style={{ width: '14px', height: '14px', border: `2px solid ${nextCfg.color}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
        : '→'
      }
      {loading ? 'Updating...' : `Move to "${nextCfg.label}"`}
    </button>
  );
};

const DeveloperProfile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '', phone: '', skills: '' });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await developerAPI.getProfile(user._id);
      setData(res.data);
      setEditForm({
        name: res.data.developer.name || '',
        bio: res.data.developer.bio || '',
        phone: res.data.developer.phone || '',
        skills: (res.data.developer.skills || []).join(', '),
      });
    } catch (err) {
      toast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const skillsArr = editForm.skills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await authAPI.updateProfile(user._id, {
        name: editForm.name,
        bio: editForm.bio,
        phone: editForm.phone,
        skills: skillsArr,
      });
      updateUser(res.data.user);
      await fetchProfile();
      setEditing(false);
      toast('Profile updated!', 'success');
    } catch (err) {
      toast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="skeleton" style={{ height: '180px', borderRadius: '16px' }} />
          <div className="skeleton" style={{ height: '120px', borderRadius: '16px' }} />
        </div>
      </div>
    );
  }

  const dev = data?.developer;
  const stats = data?.stats;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>

      {/* Profile Card */}
      <div className="glass-card-static animate-slide-up" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
            {/* Avatar */}
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #f4a261, #e07b2a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', fontWeight: '700', color: '#fff', flexShrink: 0,
              border: '2px solid rgba(244,162,97,0.3)',
            }}>
              {dev?.name?.[0]?.toUpperCase() || '?'}
            </div>

            <div>
              {editing ? (
                <input type="text" className="glass-input" value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  style={{ marginBottom: '0.5rem', fontFamily: 'Playfair Display, serif', fontSize: '1.3rem' }}
                />
              ) : (
                <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem', color: '#f0ece4', marginBottom: '0.25rem' }}>
                  {dev?.name}
                </h1>
              )}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{
                  padding: '0.2rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem',
                  fontWeight: '600', color: '#f4a261', background: 'rgba(244,162,97,0.1)',
                  border: '1px solid rgba(244,162,97,0.2)', textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>Developer</span>
                <span style={{ fontSize: '0.82rem', color: 'rgba(168,158,142,0.6)' }}>{dev?.email}</span>
                {dev?.phone && (
                  <span style={{ fontSize: '0.82rem', color: 'rgba(168,158,142,0.6)' }}>📞 {dev.phone}</span>
                )}
              </div>
            </div>
          </div>

          <button onClick={() => editing ? handleSave() : setEditing(true)}
            className={editing ? 'btn-accent' : 'btn-ghost'} disabled={saving} style={{ fontSize: '0.85rem' }}>
            {saving ? 'Saving...' : editing ? '✓ Save Profile' : '✏️ Edit Profile'}
          </button>
        </div>

        <div className="divider" />

        {/* Bio */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'rgba(240,236,228,0.5)', marginBottom: '0.4rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Bio
          </label>
          {editing ? (
            <textarea className="glass-input" value={editForm.bio}
              onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
              placeholder="Tell vendors about yourself..." rows={3} />
          ) : (
            <p style={{ fontSize: '0.9rem', color: dev?.bio ? 'rgba(240,236,228,0.7)' : 'rgba(168,158,142,0.4)', fontStyle: dev?.bio ? 'normal' : 'italic', lineHeight: '1.6' }}>
              {dev?.bio || 'No bio yet. Click Edit Profile to add one.'}
            </p>
          )}
        </div>

        {/* Phone */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'rgba(240,236,228,0.5)', marginBottom: '0.4rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Phone
          </label>
          {editing ? (
            <input type="tel" className="glass-input" value={editForm.phone}
              onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
              placeholder="+91 98765 43210" />
          ) : (
            <p style={{ fontSize: '0.9rem', color: dev?.phone ? 'rgba(240,236,228,0.7)' : 'rgba(168,158,142,0.4)', fontStyle: dev?.phone ? 'normal' : 'italic' }}>
              {dev?.phone || 'No phone listed. Click Edit Profile to add one.'}
            </p>
          )}
        </div>

        {/* Skills */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'rgba(240,236,228,0.5)', marginBottom: '0.5rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Skills
          </label>
          {editing ? (
            <input type="text" className="glass-input" value={editForm.skills}
              onChange={e => setEditForm({ ...editForm, skills: e.target.value })}
              placeholder="React, Node.js, MongoDB, Tailwind CSS (comma separated)" />
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {dev?.skills?.length > 0
                ? dev.skills.map(s => <span key={s} className="feature-tag" style={{ fontFamily: 'DM Sans, sans-serif' }}>{s}</span>)
                : <span style={{ fontSize: '0.85rem', color: 'rgba(168,158,142,0.4)', fontStyle: 'italic' }}>No skills listed</span>
              }
            </div>
          )}
        </div>

        {editing && (
          <button onClick={() => setEditing(false)} className="btn-ghost" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
            Cancel
          </button>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Total Accepted', value: stats?.total ?? 0,     icon: '📦' },
          { label: 'In Progress',    value: stats?.assigned ?? 0,  icon: '⚡' },
          { label: 'Completed',      value: stats?.completed ?? 0, icon: '✅' },
        ].map((s, i) => (
          <div key={i} className="glass-card-static" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.4rem' }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: '700', color: '#f0ece4', fontFamily: 'Playfair Display, serif' }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(240,236,228,0.5)', fontWeight: '500' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Accepted Projects */}
      <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.4rem', color: '#f0ece4', marginBottom: '1.25rem' }}>
        Accepted Projects
      </h2>

      {data?.projects?.length === 0 ? (
        <div className="glass-card-static" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎯</div>
          <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
            No projects yet
          </h3>
          <p style={{ color: 'rgba(240,236,228,0.45)', fontSize: '0.9rem' }}>
            Head to the Marketplace to find and accept projects.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {data.projects.map((project, i) => (
            <div key={project._id} className="glass-card-static animate-slide-up"
              style={{ padding: '1.5rem', animationDelay: `${i * 0.06}s`, opacity: 0 }}>

              {/* Project Card */}
              <ProjectCard project={project} showAccept={false} delay={0} />

              {/* Actions below card */}
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

                {/* Chat button */}
                <button
                  className="btn-accent"
                  onClick={() => navigate(`/chat/${project._id}`)}
                  style={{ width: '100%', justifyContent: 'center', fontSize: '0.88rem', padding: '0.6rem' }}
                >
                  💬 Message Vendor
                </button>

                {/* Status updater */}
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.6)', marginBottom: '0.5rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Update Progress
                  </div>
                  <StatusUpdater project={project} developerId={user._id} onUpdated={fetchProfile} />
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeveloperProfile;