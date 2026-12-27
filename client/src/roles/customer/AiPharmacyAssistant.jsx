import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const AiPharmacyAssistant = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Welcome to PharmaGo AI Clinical Assistant! I am an artificial intelligence designed to help you navigate our services, locate medications, explain generic alternatives, and answer general pharmacy questions.',
      links: [
        { title: 'Browse Products', url: '/products' },
        { title: 'Check Your Health Hub', url: '/customer/health-check' },
        { title: 'Medicine Price Comparison', url: '/customer/comparison' }
      ]
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const samplePrompts = [
    'How do I order prescription medicines?',
    'What is the generic equivalent of Panadol?',
    'How do I set up a monthly refill reminder?',
    'Where is your 24/7 branch located?',
    'How do I take a free blood pressure and BMI check?'
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || inputVal;
    if (!textToSend.trim() || loading) return;

    setInputVal('');
    setMessages(prev => [...prev, { sender: 'user', text: textToSend }]);
    setLoading(true);

    try {
      const res = await api.post('/customer/ai/chat', { message: textToSend });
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
          text: 'The AI clinical service is temporarily busy. Please browse our product catalog or consult directly with our registered pharmacists.',
          links: [{ title: 'Pharmacist Consultation', url: '/customer/consultations' }]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card pharmago-card shadow-sm d-flex flex-column" style={{ height: '750px' }}>
      {/* Header */}
      <div className="p-3 text-white d-flex align-items-center justify-content-between" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex align-items-center gap-2">
          <div className="p-2 bg-white text-primary rounded-circle">
            <i className="bi bi-robot fs-5"></i>
          </div>
          <div>
            <h5 className="fw-bold mb-0">PharmaGo AI Pharmacy Assistant</h5>
            <small className="text-white-50">Intelligent clinical assistance & guided site navigation</small>
          </div>
        </div>
        <span className="badge bg-success-subtle text-success border">Active API Model</span>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-2 bg-light border-bottom d-flex gap-2 overflow-auto">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(p)}
            className="btn btn-sm btn-outline-secondary rounded-pill text-nowrap small py-1 px-3 bg-white"
            style={{ fontSize: '0.8rem' }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="p-4 flex-grow-1 overflow-auto d-flex flex-column gap-3 bg-light">
        {messages.map((m, idx) => (
          <div key={idx} className={`d-flex flex-column ${m.sender === 'user' ? 'align-items-end' : 'align-items-start'}`}>
            <div className={m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} style={{ maxWidth: '80%' }}>
              <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

              {/* Matched Products Cards */}
              {m.products && m.products.length > 0 && (
                <div className="mt-3 pt-2 border-top border-secondary border-opacity-25">
                  <strong className="d-block small mb-2">Available Medicines:</strong>
                  <div className="row g-2">
                    {m.products.map(prod => (
                      <div key={prod.id} className="col-sm-6">
                        <div
                          onClick={() => !prod.is_locked && navigate('/products')}
                          className={`p-2 rounded border small shadow-sm ${
                            prod.is_locked ? 'bg-danger-subtle border-danger' : 'bg-white'
                          }`}
                          style={{ cursor: prod.is_locked ? 'not-allowed' : 'pointer' }}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <span className="fw-bold text-dark d-block text-truncate" style={{ maxWidth: '140px' }}>{prod.name}</span>
                              <small className="text-muted">{prod.dosage_form}</small>
                            </div>
                            {prod.is_locked ? (
                              <span className="badge bg-danger"><i className="bi bi-lock-fill me-1"></i>Locked</span>
                            ) : (
                              <span className="text-success fw-bold">${prod.price}</span>
                            )}
                          </div>
                          {prod.is_locked && prod.lock_reason && (
                            <small className="text-danger d-block mt-1" style={{ fontSize: '0.72rem' }}>
                              {prod.lock_reason}
                            </small>
                          )}
                          {!prod.is_locked && Boolean(prod.prescription_required) && (
                            <small className="text-warning-emphasis d-block mt-1" style={{ fontSize: '0.72rem' }}>
                              <i className="bi bi-file-earmark-medical me-1"></i>Rx Required — Please add your prescription
                            </small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              {m.links && m.links.length > 0 && (
                <div className="mt-3 pt-2 border-top border-secondary border-opacity-25 d-flex flex-wrap gap-2">
                  {m.links.map((link, lIdx) => (
                    <button
                      key={lIdx}
                      onClick={() => navigate(link.url)}
                      className="btn btn-sm btn-primary rounded-pill px-3 py-1 fw-semibold small"
                    >
                      <i className="bi bi-arrow-right-circle me-1"></i> {link.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="chat-bubble-ai d-flex align-items-center gap-2">
            <span className="spinner-border spinner-border-sm text-primary" role="status"></span>
            <small className="text-muted">AI Assistant is processing your medical query...</small>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-3 border-top bg-white d-flex gap-2">
        <input
          type="text"
          className="form-control rounded-pill px-3"
          placeholder="Ask about medications, dosages, or how to order..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="btn btn-pharmago rounded-pill px-4"
          disabled={loading || !inputVal.trim()}
        >
          <i className="bi bi-send-fill me-1"></i> Send
        </button>
      </form>
    </div>
  );
};

export default AiPharmacyAssistant;
