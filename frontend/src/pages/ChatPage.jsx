import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { projectsAPI } from '../services/api';
import axios from 'axios';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

const ChatPage = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, msgRes] = await Promise.all([
          projectsAPI.getById(projectId),
          axios.get(`http://localhost:5000/api/chat/${projectId}`)
        ]);
        setProject(projRes.data.project);
        setMessages(msgRes.data.messages);
      } catch (err) {
        toast('Failed to load chat', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Socket setup
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join_room', projectId);
    socketRef.current.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!text.trim() || sending) return;
    setSending(true);
    socketRef.current?.emit('send_message', {
      projectId,
      senderId: user._id,
      senderName: user.name,
      senderRole: user.role,
      text: text.trim(),
    });
    setText('');
    setSending(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(244,162,97,0.2)', borderTopColor: '#f4a261', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  // Group messages by date
  const grouped = messages.reduce((acc, msg) => {
    const date = formatDate(msg.createdAt);
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1.5rem', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Header */}
      <div className="glass-card-static" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
        <button onClick={() => navigate(-1)} className="btn-ghost" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
          ← Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', color: '#f0ece4', fontWeight: '600' }}>
            {project?.title}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'rgba(168,158,142,0.6)', marginTop: '0.15rem' }}>
            {project?.vendor?.name} ↔ {project?.assignedDeveloper?.name || 'Developer'}
          </div>
        </div>
        <div style={{
          padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.72rem',
          fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em',
          background: 'rgba(244,162,97,0.1)', color: '#f4a261', border: '1px solid rgba(244,162,97,0.2)',
        }}>
          💬 Chat
        </div>
      </div>

      {/* Messages */}
      <div className="glass-card-static" style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
            <div style={{ fontSize: '2.5rem' }}>💬</div>
            <p style={{ color: 'rgba(168,158,142,0.5)', fontSize: '0.9rem' }}>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, msgs]) => (
            <div key={date}>
              {/* Date divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.75rem 0' }}>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
                <span style={{ fontSize: '0.72rem', color: 'rgba(168,158,142,0.5)', fontWeight: '600', whiteSpace: 'nowrap' }}>{date}</span>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
              </div>

              {msgs.map(msg => {
                const isMe = msg.senderId === user._id || msg.senderId?.toString() === user._id;
                return (
                  <div key={msg._id} style={{
                    display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start',
                    marginBottom: '0.5rem',
                  }}>
                    <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', gap: '0.2rem', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                      {/* Name + role */}
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', color: isMe ? '#f4a261' : '#93c5fd', fontWeight: '600' }}>
                          {isMe ? 'You' : msg.senderName}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: 'rgba(168,158,142,0.4)', textTransform: 'uppercase' }}>
                          {msg.senderRole}
                        </span>
                      </div>
                      {/* Bubble */}
                      <div style={{
                        padding: '0.65rem 1rem', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isMe ? 'linear-gradient(135deg, rgba(244,162,97,0.25), rgba(224,123,42,0.2))' : 'rgba(255,255,255,0.07)',
                        border: `1px solid ${isMe ? 'rgba(244,162,97,0.3)' : 'rgba(255,255,255,0.1)'}`,
                        fontSize: '0.9rem', color: '#f0ece4', lineHeight: '1.5',
                        wordBreak: 'break-word',
                      }}>
                        {msg.text}
                      </div>
                      <span style={{ fontSize: '0.65rem', color: 'rgba(168,158,142,0.4)' }}>
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="glass-card-static" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexShrink: 0 }}>
        <textarea
          className="glass-input"
          placeholder="Type a message... (Enter to send)"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          style={{ flex: 1, resize: 'none', minHeight: '42px', maxHeight: '120px', lineHeight: '1.5' }}
        />
        <button
          className="btn-accent"
          onClick={handleSend}
          disabled={!text.trim() || sending}
          style={{ padding: '0.65rem 1.25rem', flexShrink: 0 }}
        >
          Send ➤
        </button>
      </div>
    </div>
  );
};

export default ChatPage;