import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const SUGGESTED_QUESTIONS = [
  'What is a solar flare?',
  'How do GPS tractors work?',
  'What is the Kp index?',
  'How can farmers protect against solar storms?',
  'What games are available?',
  'What is a CME?',
  'What NASA data is shown?',
  'How does smart irrigation work?',
];

const TypingDots = () => (
  <div style={{ display: 'flex', gap: 5, padding: '10px 14px', alignItems: 'center' }}>
    {[0, 1, 2].map(i => (
      <div key={i} style={{
        width: 7, height: 7, borderRadius: '50%',
        background: 'var(--neon-green)',
        animation: `dotBounce 1.1s ease-in-out ${i * 0.18}s infinite`,
      }} />
    ))}
  </div>
);

const Message = ({ msg }) => {
  const isBot = msg.role === 'assistant';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isBot ? 'flex-start' : 'flex-end',
      marginBottom: 14,
      animation: 'fadeUp 0.22s ease-out',
      gap: 8,
      alignItems: 'flex-end',
    }}>
      {isBot && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--neon-green), var(--neon-blue))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.8rem',
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '80%',
        padding: '10px 14px',
        borderRadius: isBot ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
        background: isBot
          ? 'rgba(0,207,255,0.07)'
          : 'linear-gradient(135deg, rgba(0,255,136,0.12), rgba(0,207,255,0.08))',
        border: `1px solid ${isBot ? 'rgba(0,207,255,0.18)' : 'rgba(0,255,136,0.25)'}`,
        fontSize: '0.86rem',
        lineHeight: 1.65,
        color: 'var(--text-bright)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {msg.content}
        <div style={{
          fontSize: '0.68rem',
          color: 'var(--text-muted)',
          marginTop: 5,
          textAlign: isBot ? 'left' : 'right',
        }}>
          {msg.time}
        </div>
      </div>
    </div>
  );
};

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: '👋 Hi! I\'m AgroBot, your guide to the AgriTech Agents platform!\n\nI can answer questions about:\n• ☀️ Space weather (solar flares, CMEs, Kp index)\n• 🚜 Modern farming technology\n• 🔗 How space weather affects agriculture\n• 🎮 Our games and NASA data\n\nWhat would you like to learn?',
    time: now(),
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [pulse, setPulse] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  function now() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open) {
      setPulse(false);
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  const send = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');
    setShowSuggestions(false);

    const userMsg = { role: 'user', content: userText, time: now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await axios.post('/api/chat/message', { message: userText });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.reply,
        time: now(),
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Could not connect to the server. Please make sure the backend is running.',
        time: now(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: 'Chat cleared! Ask me anything about space weather, modern agriculture, our games, or NASA data. 🌾',
      time: now(),
    }]);
    setShowSuggestions(true);
  };

  return (
    <>
      <style>{`
        @keyframes dotBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-7px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.93) translateY(14px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fabPulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(0,255,136,0.5); }
          50%       { box-shadow: 0 4px 32px rgba(0,255,136,0.9); }
        }
        .chat-textarea { outline: none; }
        .chat-textarea::placeholder { color: rgba(122,155,181,0.7); }
        .chip-btn:hover {
          background: rgba(0,207,255,0.14) !important;
          border-color: rgba(0,207,255,0.45) !important;
          color: var(--neon-blue) !important;
        }
        .send-btn:hover:not(:disabled) {
          transform: scale(1.06);
          box-shadow: 0 2px 14px rgba(0,255,136,0.5);
        }
        .send-btn:disabled { opacity: 0.38; cursor: not-allowed; }
        .clear-btn:hover { color: #ff6b7a !important; }
        .close-btn:hover { background: rgba(255,71,87,0.2) !important; }
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: rgba(0,207,255,0.2); border-radius: 4px; }
      `}</style>

      {/* ── Chat Window ── */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 88, right: 24, zIndex: 9999,
          width: 358, height: 515,
          background: 'rgba(5,10,26,0.97)',
          border: '1px solid rgba(0,207,255,0.22)',
          borderRadius: 20,
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,0.65), 0 0 48px rgba(0,207,255,0.07)',
          animation: 'popIn 0.22s ease-out',
          backdropFilter: 'blur(24px)',
          overflow: 'hidden',
        }}>

          {/* Header */}
          <div style={{
            padding: '13px 16px',
            background: 'linear-gradient(135deg, rgba(0,255,136,0.09), rgba(0,207,255,0.07))',
            borderBottom: '1px solid rgba(0,207,255,0.14)',
            display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
          }}>
            {/* Avatar with online dot */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--neon-green), var(--neon-blue))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem',
              }}>🤖</div>
              <div style={{
                position: 'absolute', bottom: 1, right: 1,
                width: 9, height: 9, borderRadius: '50%',
                background: 'var(--neon-green)',
                border: '2px solid rgba(5,10,26,0.97)',
              }} />
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.84rem', color: 'var(--neon-green)', fontWeight: 700 }}>
                AgroBot
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                AgriTech Agents Assistant • Always online
              </div>
            </div>

            <button className="clear-btn" onClick={clearChat} title="Clear chat" style={{
              background: 'none', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', fontSize: '1rem', padding: '4px 6px',
              transition: 'color 0.2s', lineHeight: 1,
            }}>🗑️</button>
            <button className="close-btn" onClick={() => setOpen(false)} title="Close" style={{
              background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.18)',
              borderRadius: 8, color: '#ff6b7a', cursor: 'pointer',
              padding: '4px 8px', fontSize: '0.78rem', transition: 'background 0.2s',
            }}>✕</button>
          </div>

          {/* Messages */}
          <div className="chat-scroll" style={{
            flex: 1, overflowY: 'auto', padding: '14px 13px',
          }}>
            {messages.map((m, i) => <Message key={i} msg={m} />)}

            {/* Suggested chips */}
            {showSuggestions && messages.length === 1 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  💡 Try asking:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SUGGESTED_QUESTIONS.map((q, i) => (
                    <button key={i} className="chip-btn" onClick={() => send(q)} style={{
                      background: 'rgba(0,207,255,0.05)',
                      border: '1px solid rgba(0,207,255,0.18)',
                      borderRadius: 20, padding: '4px 10px',
                      fontSize: '0.74rem', color: 'var(--text-muted)',
                      cursor: 'pointer', transition: 'all 0.18s',
                      fontFamily: 'Exo 2, sans-serif',
                    }}>{q}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--neon-green), var(--neon-blue))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', flexShrink: 0,
                }}>🤖</div>
                <div style={{
                  background: 'rgba(0,207,255,0.07)',
                  border: '1px solid rgba(0,207,255,0.18)',
                  borderRadius: '4px 14px 14px 14px',
                }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div style={{
            padding: '11px 13px',
            borderTop: '1px solid rgba(0,207,255,0.11)',
            background: 'rgba(5,10,26,0.85)',
            flexShrink: 0,
          }}>
            <div style={{
              display: 'flex', gap: 8, alignItems: 'flex-end',
              background: 'rgba(13,33,55,0.9)',
              border: '1px solid rgba(0,207,255,0.18)',
              borderRadius: 12, padding: '8px 12px',
            }}>
              <textarea
                ref={inputRef}
                className="chat-textarea"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about space weather or farming…"
                rows={1}
                style={{
                  flex: 1, background: 'none', border: 'none',
                  color: 'var(--text-bright)', fontFamily: 'Exo 2, sans-serif',
                  fontSize: '0.87rem', resize: 'none', lineHeight: 1.5,
                  maxHeight: 90, overflowY: 'auto',
                }}
              />
              <button className="send-btn" onClick={() => send()} disabled={!input.trim() || loading}
                style={{
                  width: 33, height: 33, borderRadius: '50%', border: 'none',
                  background: 'linear-gradient(135deg, var(--neon-green), var(--neon-blue))',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.88rem', flexShrink: 0, transition: 'all 0.2s',
                }}>➤</button>
            </div>
            <div style={{ fontSize: '0.67rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 5 }}>
              Enter to send · Answers based on this website only
            </div>
          </div>
        </div>
      )}

      {/* ── FAB Button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        title={open ? 'Close AgroBot' : 'Chat with AgroBot'}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 10000,
          width: 54, height: 54, borderRadius: '50%', border: 'none',
          background: open
            ? 'linear-gradient(135deg, #ff4757, #ff6b81)'
            : 'linear-gradient(135deg, var(--neon-green), var(--neon-blue))',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.3rem',
          animation: pulse && !open ? 'fabPulse 2.2s infinite' : 'none',
          transition: 'background 0.3s, transform 0.2s',
          boxShadow: '0 4px 20px rgba(0,255,136,0.45)',
        }}
      >
        {open ? '✕' : '🤖'}
      </button>
    </>
  );
};

export default Chatbot;
