import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { authAPI } from '../services/api';

const RegisterPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role) { toast('Please select a role', 'error'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      login(res.data.user);
      toast('Account created! Welcome, ' + res.data.user.name, 'success');
      if (res.data.user.role === 'vendor') navigate('/vendor/dashboard');
      else navigate('/developer/marketplace');
    } catch (err) {
      toast(err.response?.data?.error || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div className="glass-card-static animate-slide-up" style={{ width: '100%', maxWidth: '460px', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🚀</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: '#f0ece4', marginBottom: '0.5rem' }}>
            Create an account
          </h1>
          <p style={{ color: 'rgba(240,236,228,0.5)', fontSize: '0.9rem' }}>Join the WebCraft Marketplace</p>
        </div>

        {/* Role selector */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {[
            { value: 'vendor', icon: '💼', label: 'Vendor', desc: 'Post projects' },
            { value: 'developer', icon: '👨‍💻', label: 'Developer', desc: 'Build projects' },
          ].map(r => (
            <div key={r.value} onClick={() => setForm({ ...form, role: r.value })}
              style={{
                padding: '1.1rem', borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                border: `1px solid ${form.role === r.value ? 'rgba(244,162,97,0.5)' : 'rgba(255,255,255,0.1)'}`,
                background: form.role === r.value ? 'rgba(244,162,97,0.1)' : 'rgba(255,255,255,0.03)',
                transition: 'all 0.2s',
              }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>{r.icon}</div>
              <div style={{ fontWeight: '600', color: form.role === r.value ? '#f4a261' : '#f0ece4', fontSize: '0.95rem' }}>{r.label}</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(240,236,228,0.45)', marginTop: '0.2rem' }}>{r.desc}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'rgba(240,236,228,0.6)', marginBottom: '0.4rem', fontWeight: '500' }}>Full Name</label>
            <input type="text" className="glass-input" placeholder="Jane Smith"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'rgba(240,236,228,0.6)', marginBottom: '0.4rem', fontWeight: '500' }}>Email</label>
            <input type="email" className="glass-input" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'rgba(240,236,228,0.6)', marginBottom: '0.4rem', fontWeight: '500' }}>Phone Number</label>
            <input type="tel" className="glass-input" placeholder="+91 98765 43210"
              value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'rgba(240,236,228,0.6)', marginBottom: '0.4rem', fontWeight: '500' }}>Password</label>
            <input type="password" className="glass-input" placeholder="Min. 6 characters"
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} minLength={6} required />
          </div>

          <button type="submit" className="btn-accent" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.8rem' }}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'rgba(240,236,228,0.5)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#f4a261', textDecoration: 'none', fontWeight: '600' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;