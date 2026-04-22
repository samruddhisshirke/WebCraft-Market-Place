import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { projectsAPI } from '../services/api';
import ProjectCard from '../components/ProjectCard';
import ProjectDetailModal from '../components/ProjectDetailModal';
const MarketplacePage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptLoading, setAcceptLoading] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('open');
  const [featureFilter, setFeatureFilter] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;
      if (search) params.search = search;
      const res = await projectsAPI.getAll(params);
      setProjects(res.data.projects);
    } catch (err) {
      toast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => fetchProjects(), search ? 400 : 0);
    return () => clearTimeout(timeout);
  }, [filter, search]);

  const handleAccept = async (projectId) => {
    setAcceptLoading(projectId);
    try {
      await projectsAPI.accept(projectId, user._id);
      toast('🎉 Project accepted! Check your profile.', 'success');
      fetchProjects();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to accept project', 'error');
    } finally {
      setAcceptLoading(null);
    }
  };

  const displayed = featureFilter
    ? projects.filter(p => p.features.includes(featureFilter))
    : projects;

  const FEATURE_OPTIONS = [
    { value: '', label: 'All Features' },
    { value: 'contact_form', label: '📬 Contact Form' },
    { value: 'gallery', label: '🖼️ Gallery' },
    { value: 'online_store', label: '🛒 Online Store' },
    { value: 'blog', label: '📝 Blog' },
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
          Project Marketplace
        </h1>
        <p style={{ color: 'rgba(240,236,228,0.5)', fontSize: '0.95rem' }}>
          Browse and accept website projects from vendors.
        </p>
      </div>

      {/* Filters */}
      <div className="animate-slide-up glass-card-static" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ flex: '1', minWidth: '200px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(168,158,142,0.5)', fontSize: '0.9rem' }}>🔍</span>
          <input
            type="text"
            className="glass-input"
            placeholder="Search projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['open', 'assigned', 'all'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: '0.45rem 1rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '600',
                cursor: 'pointer',
                border: `1px solid ${filter === s ? 'rgba(244,162,97,0.4)' : 'rgba(255,255,255,0.1)'}`,
                background: filter === s ? 'rgba(244,162,97,0.12)' : 'transparent',
                color: filter === s ? '#f4a261' : 'rgba(240,236,228,0.5)',
                transition: 'all 0.2s',
                textTransform: 'capitalize',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Feature filter */}
        <select
          className="glass-input"
          value={featureFilter}
          onChange={e => setFeatureFilter(e.target.value)}
          style={{ width: 'auto', minWidth: '160px' }}
        >
          {FEATURE_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Count */}
      <div style={{ marginBottom: '1.25rem', fontSize: '0.85rem', color: 'rgba(168,158,142,0.6)' }}>
        {loading ? 'Loading...' : `${displayed.length} project${displayed.length !== 1 ? 's' : ''} found`}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton" style={{ height: '220px', borderRadius: '16px' }} />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="glass-card-static" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔭</div>
          <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
            No projects found
          </h3>
          <p style={{ color: 'rgba(240,236,228,0.45)', fontSize: '0.9rem' }}>
            {search ? 'Try different search terms.' : 'Check back soon for new opportunities.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {displayed.map((project, i) => (
            <div key={project._id} style={{ cursor: 'pointer' }} onClick={() => setSelectedProject(project)}>
              <ProjectCard
                project={project}
                onAccept={handleAccept}
                showAccept={true}
                acceptLoading={acceptLoading}
                delay={i}
              />
            </div>
          ))}

          {selectedProject && (
            <ProjectDetailModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
              onAccept={(id) => { handleAccept(id); setSelectedProject(null); }}
              acceptLoading={acceptLoading}
              showAccept={true}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default MarketplacePage;
