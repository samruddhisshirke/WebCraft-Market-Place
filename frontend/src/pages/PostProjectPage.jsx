import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { projectsAPI } from '../services/api';

const FEATURES = [
  { value: 'contact_form', label: 'Contact Form', icon: '📬', desc: 'Let visitors reach you' },
  { value: 'gallery', label: 'Image Gallery', icon: '🖼️', desc: 'Showcase photos & media' },
  { value: 'online_store', label: 'Online Store', icon: '🛒', desc: 'Sell products online' },
  { value: 'blog', label: 'Blog Section', icon: '📝', desc: 'Publish articles & news' },
];

const PostProjectPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    features: [],
    budget: '',
    timeline: '',
  });
  const [loading, setLoading] = useState(false);

  const toggleFeature = (val) => {
    setForm(prev => ({
      ...prev,
      features: prev.features.includes(val)
        ? prev.features.filter(f => f !== val)
        : [...prev.features, val]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast('Title and description are required', 'error');
      return;
    }
    setLoading(true);
    try {
      await projectsAPI.create({ ...form, vendorId: user._id });
      toast('Project posted successfully!', 'success');
      navigate('/vendor/dashboard');
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to post project', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
      <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
          Post a Project
        </h1>
        <p style={{ color: 'rgba(240,236,228,0.5)', fontSize: '0.95rem' }}>
          Describe your website vision and developers will apply.
        </p>
      </div>

      <div className="glass-card-static animate-slide-up" style={{ padding: '2.5rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Title */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(240,236,228,0.7)', marginBottom: '0.5rem' }}>
              Project Title <span style={{ color: '#f4a261' }}>*</span>
            </label>
            <input
              type="text"
              className="glass-input"
              placeholder="e.g. Modern Portfolio Website for Photography Studio"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              maxLength={100}
              required
            />
            <div style={{ fontSize: '0.75rem', color: 'rgba(168,158,142,0.5)', marginTop: '0.3rem', textAlign: 'right' }}>
              {form.title.length}/100
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(240,236,228,0.7)', marginBottom: '0.5rem' }}>
              Project Description <span style={{ color: '#f4a261' }}>*</span>
            </label>
            <textarea
              className="glass-input"
              placeholder="Describe your project in detail — what kind of website, your target audience, design preferences, any specific requirements..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={5}
              required
            />
          </div>

          {/* Features */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(240,236,228,0.7)', marginBottom: '0.75rem' }}>
              Required Features
              <span style={{ color: 'rgba(168,158,142,0.5)', fontWeight: '400', marginLeft: '0.5rem', fontSize: '0.8rem' }}>
                (select all that apply)
              </span>
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {FEATURES.map(f => (
                <label
                  key={f.value}
                  className={`feature-checkbox ${form.features.includes(f.value) ? 'checked' : ''}`}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={form.features.includes(f.value)}
                    onChange={() => toggleFeature(f.value)}
                    style={{ display: 'none' }}
                  />
                  <span style={{ fontSize: '1.3rem' }}>{f.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: '600', color: form.features.includes(f.value) ? '#f4a261' : '#f0ece4' }}>
                      {f.label}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(240,236,228,0.45)' }}>{f.desc}</div>
                  </div>
                  {form.features.includes(f.value) && (
                    <span style={{ marginLeft: 'auto', color: '#f4a261', fontSize: '0.9rem' }}>✓</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Budget & Timeline */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(240,236,228,0.7)', marginBottom: '0.5rem' }}>
                Budget
              </label>
              <select
                className="glass-input"
                value={form.budget}
                onChange={e => setForm({ ...form, budget: e.target.value })}
              >
                <option value="">Negotiable</option>
                <option value="Under ₹10,000">Under ₹10,000</option>
                <option value="₹10,000 - ₹25,000">₹10,000 – ₹25,000</option>
                <option value="₹25,000 - ₹50,000">₹25,000 – ₹50,000</option>
                <option value="₹50,000 - ₹1,00,000">₹50,000 – ₹1,00,000</option>
                <option value="₹1,00,000 - ₹2,50,000">₹1,00,000 – ₹2,50,000</option>
                <option value="₹2,50,000+">₹2,50,000+</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(240,236,228,0.7)', marginBottom: '0.5rem' }}>
                Timeline
              </label>
              <select
                className="glass-input"
                value={form.timeline}
                onChange={e => setForm({ ...form, timeline: e.target.value })}
              >
                <option value="">Flexible</option>
                <option value="1-2 weeks">1–2 weeks</option>
                <option value="2-4 weeks">2–4 weeks</option>
                <option value="1-2 months">1–2 months</option>
                <option value="2-3 months">2–3 months</option>
                <option value="3+ months">3+ months</option>
              </select>
            </div>
          </div>

          {/* Preview summary */}
          {(form.title || form.features.length > 0) && (
            <div style={{
              padding: '1rem 1.25rem',
              borderRadius: '10px',
              background: 'rgba(244,162,97,0.05)',
              border: '1px solid rgba(244,162,97,0.15)',
            }}>
              <div style={{ fontSize: '0.78rem', color: 'rgba(244,162,97,0.7)', fontWeight: '600', marginBottom: '0.5rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Preview
              </div>
              {form.title && <div style={{ fontFamily: 'Playfair Display, serif', color: '#f0ece4', fontSize: '1rem', marginBottom: '0.3rem' }}>{form.title}</div>}
              {form.features.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.4rem' }}>
                  {form.features.map(f => {
                    const ft = FEATURES.find(x => x.value === f);
                    return <span key={f} className="feature-tag">{ft?.icon} {ft?.label}</span>;
                  })}
                </div>
              )}
            </div>
          )}

          {/* Submit */}
          <div style={{ display: 'flex', gap: '1rem', paddingTop: '0.5rem' }}>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => navigate('/vendor/dashboard')}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-accent"
              disabled={loading}
              style={{ flex: 2, justifyContent: 'center', padding: '0.8rem' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '16px', height: '16px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }}></span>
                  Posting...
                </span>
              ) : '🚀 Publish Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostProjectPage;
