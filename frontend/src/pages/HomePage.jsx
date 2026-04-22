import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <section style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6rem 1.5rem 4rem',
        textAlign: 'center',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%',
      }}>
        <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1rem',
            borderRadius: '20px',
            fontSize: '0.82rem',
            fontWeight: '600',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#f4a261',
            border: '1px solid rgba(244,162,97,0.25)',
            background: 'rgba(244,162,97,0.08)',
          }}>
            ✦ The Web Development Marketplace
          </span>
        </div>

        <h1 className="animate-slide-up" style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 'clamp(2.8rem, 7vw, 5rem)',
          fontWeight: '700',
          lineHeight: '1.1',
          marginBottom: '1.5rem',
          color: '#f0ece4',
          stagger: 1,
        }}>
          Where great websites<br />
          <span style={{ color: '#f4a261' }}>find their makers</span>
        </h1>

        <p className="animate-slide-up stagger-2" style={{
          fontSize: '1.15rem',
          color: 'rgba(240,236,228,0.6)',
          lineHeight: '1.7',
          maxWidth: '560px',
          marginBottom: '2.5rem',
          opacity: 0,
        }}>
          Vendors post their website project ideas. Developers discover and claim them.
          A marketplace built for clarity, speed, and results.
        </p>

        <div className="animate-slide-up stagger-3" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', opacity: 0 }}>
          {user ? (
            <Link to={user.role === 'vendor' ? '/vendor/dashboard' : '/developer/marketplace'}>
              <button className="btn-accent" style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>
                {user.role === 'vendor' ? '→ Go to Dashboard' : '→ Browse Projects'}
              </button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <button className="btn-accent" style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>
                  Start for Free →
                </button>
              </Link>
              <Link to="/login">
                <button className="btn-ghost" style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>
                  Sign In
                </button>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '4rem 1.5rem 6rem', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#f0ece4', marginBottom: '0.75rem' }}>
            How it works
          </h2>
          <p style={{ color: 'rgba(240,236,228,0.5)', fontSize: '1rem' }}>Three steps from idea to execution</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {[
            {
              icon: '📋',
              step: '01',
              title: 'Post Your Project',
              desc: 'Vendors describe their website vision, select required features, and publish to the marketplace.',
              role: 'For Vendors'
            },
            {
              icon: '🔍',
              step: '02',
              title: 'Browse & Discover',
              desc: 'Developers explore open projects, read specifications, and find work that matches their skills.',
              role: 'For Developers'
            },
            {
              icon: '🤝',
              step: '03',
              title: 'Accept & Build',
              desc: 'A developer accepts a project, gets assigned, and the work begins — tracked on their profile.',
              role: 'For Everyone'
            }
          ].map((item, i) => (
            <div key={i} className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{item.icon}</div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.75rem',
                color: 'rgba(244,162,97,0.6)',
                marginBottom: '0.5rem',
                letterSpacing: '0.1em'
              }}>{item.step}</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: '#f0ece4', marginBottom: '0.75rem' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'rgba(240,236,228,0.55)', lineHeight: '1.6', marginBottom: '1rem' }}>
                {item.desc}
              </p>
              <span style={{
                fontSize: '0.75rem',
                color: '#f4a261',
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                border: '1px solid rgba(244,162,97,0.2)',
                background: 'rgba(244,162,97,0.06)',
              }}>{item.role}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
