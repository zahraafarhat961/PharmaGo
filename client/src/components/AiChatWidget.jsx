import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AiChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [alertToast, setAlertToast] = useState(null);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your PharmaGo AI Clinical & Navigation Assistant. How can I help you today? You can ask about medicines, ordering, refill reminders, or health checks!',
      links: [
        { title: 'Browse Products', url: '/products' },
        { title: 'Check Your Health', url: '/customer/health-check' },
        { title: 'Price Comparison', url: '/customer/comparison' }
      ]
    }
  ]);

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    const handleAiAlert = (event) => {
      const detail = event.detail;
      if (!detail) return;

      setAlertToast(detail.notification_message || detail.title);
      setIsOpen(true);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          isAlert: true,
          text: detail.ai_chat_message,
          links: detail.suggested_links || []
        }
      ]);

      setTimeout(() => {
        setAlertToast(null);
      }, 8000);
    };

    window.addEventListener('pharmago-ai-alert', handleAiAlert);
    return () => window.removeEventListener('pharmago-ai-alert', handleAiAlert);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || loading) return;

    const userText = inputMsg.trim();
    setInputMsg('');

    // Append user message
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      // Call public or customer AI endpoint
      const res = await api.post('/customer/ai/chat', { message: userText });
      if (res.data.success) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai',
            text: res.data.data.reply,
            links: res.data.data.suggested_links || [],
            products: res.data.data.related_products || []
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: 'I am temporarily having trouble reaching our clinical database. You can browse our products or reach our licensed pharmacists via the consultations tab.',
          links: [{ title: 'Browse Products', url: '/products' }]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (url) => {
    navigate(url);
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Proactive AI Notification Toast */}
      {alertToast && (
        <div
          className="alert alert-danger shadow-lg border-start border-4 border-danger position-fixed"
          style={{ bottom: '90px', right: '24px', zIndex: 1060, maxWidth: '340px' }}
          role="alert"
        >
          <div className="d-flex align-items-start gap-2 small">
            <i className="bi bi-bell-fill text-danger fs-5"></i>
            <div>
              <strong className="d-block">AI Health Notification</strong>
              <span>{alertToast}</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="ai-floating-btn shadow"
        title="PharmaGo AI Assistant"
        aria-label="Toggle AI Assistant"
      >
        {isOpen ? <i className="bi bi-x-lg"></i> : <i className="bi bi-robot"></i>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="ai-chat-window">
          {/* Header */}
          <div className="p-3 text-white d-flex align-items-center justify-content-between" style={{ background: 'var(--pg-gradient)' }}>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-white text-dark rounded-circle p-2">
                <i className="bi bi-robot fs-6" style={{ color: 'var(--pg-primary)' }}></i>
              </span>
              <div>
                <h6 className="mb-0 fw-bold">PharmaGo AI Assistant</h6>
                <small className="text-white-50" style={{ fontSize: '0.75rem' }}>Online • Smart Clinical & Navigation</small>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="btn btn-sm btn-link text-white p-0">
              <i className="bi bi-dash-lg fs-5"></i>
            </button>
          </div>

          {/* Messages Body */}
          <div className="p-3 flex-grow-1 overflow-auto d-flex flex-column gap-3 bg-light">
            {messages.map((m, idx) => (
              <div key={idx} className={`d-flex flex-column ${m.sender === 'user' ? 'align-items-end' : 'align-items-start'}`}>
                <div className={m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                  <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

                  {/* Matched Products Cards */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 pt-2 border-top border-secondary border-opacity-25">
                      <small className="fw-bold d-block mb-1">Catalog Matches:</small>
                      <div className="d-flex flex-column gap-1">
                        {m.products.map(prod => (
                          <div
                            key={prod.id}
                            onClick={() => !prod.is_locked && handleLinkClick('/products')}
                            className={`p-1 rounded border small ${
                              prod.is_locked ? 'bg-danger-subtle border-danger' : 'bg-white hover-shadow'
                            }`}
                            style={{ cursor: prod.is_locked ? 'not-allowed' : 'pointer' }}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="text-truncate fw-semibold" style={{ maxWidth: '170px' }}>{prod.name}</span>
                              {prod.is_locked ? (
                                <span className="badge bg-danger">Locked</span>
                              ) : (
                                <span className="text-success fw-bold">${prod.price}</span>
                              )}
                            </div>
                            {prod.is_locked && prod.lock_reason && (
                              <small className="text-danger d-block" style={{ fontSize: '0.7rem' }}>
                                <i className="bi bi-lock-fill me-1"></i>{prod.lock_reason}
                              </small>
                            )}
                            {!prod.is_locked && Boolean(prod.prescription_required) && (
                              <small className="text-warning-emphasis d-block" style={{ fontSize: '0.7rem' }}>
                                <i className="bi bi-file-earmark-medical me-1"></i>Rx Required — Add your prescription
                              </small>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Navigation Links */}
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 pt-2 border-top border-secondary border-opacity-25 d-flex flex-wrap gap-1">
                      {m.links.map((link, lIdx) => (
                        <button
                          key={lIdx}
                          onClick={() => handleLinkClick(link.url)}
                          className="btn btn-sm btn-light border py-0 px-2 fw-semibold"
                          style={{ fontSize: '0.75rem', borderRadius: '12px' }}
                        >
                          <i className="bi bi-arrow-right-short text-primary"></i> {link.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="chat-bubble-ai d-flex align-items-center gap-2">
                <span className="spinner-grow spinner-grow-sm text-primary" role="status"></span>
                <span className="small text-muted">AI is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-2 border-top bg-white d-flex gap-2">
            <input
              type="text"
              className="form-control form-control-sm rounded-pill"
              placeholder="Ask a question or search items..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="btn btn-sm btn-pharmago rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '36px', height: '36px' }}
              disabled={loading || !inputMsg.trim()}
            >
              <i className="bi bi-send-fill"></i>
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AiChatWidget;
