import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Phone, CheckCircle, RefreshCw } from 'lucide-react';

export default function MyHiresModal({ onClose, onCallMistri }) {
  const [hires, setHires] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHires = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch('/api/hires/my-hires', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHires(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHires();
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content my-hires-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">আমার হায়ার ও কল হিস্ট্রি</h2>
            <p className="modal-subtitle">আপনার পূর্বে যোগাযোগকৃত মিস্ত্রিদের তালিকা ও নম্বর</p>
          </div>
          <button className="btn-close" onClick={onClose}><X size={20} /></button>
        </div>

        {loading ? (
          <div className="loading-state">
            <RefreshCw size={24} className="spinning" />
            <span>হিস্ট্রি লোড হচ্ছে...</span>
          </div>
        ) : hires.length === 0 ? (
          <div className="empty-hires">
            <Calendar size={48} className="empty-icon" />
            <h4 className="empty-title">এখনো কোনো মিস্ত্রি হায়ার করেননি</h4>
            <p className="empty-desc">পছন্দের মিস্ত্রি খুঁজে "হায়ার করুন" বাটনে ক্লিক করে যোগাযোগ শুরু করুন।</p>
          </div>
        ) : (
          <div className="hires-list">
            {hires.map((h) => (
              <div key={h._id} className="hire-history-card">
                <div className="history-header">
                  <div>
                    <span className="badge badge-primary">{h.category}</span>
                    <h3 className="history-mistri-name">{h.mistriName}</h3>
                  </div>
                  <div className="history-rate">
                    <span className="rate-num">৳ {h.agreedRate}</span>
                    <span className="rate-lbl">দৈনিক রেট</span>
                  </div>
                </div>

                <div className="history-meta-grid">
                  <div className="meta-box">
                    <Calendar size={13} />
                    <span>তারিখ: {h.scheduledDate}</span>
                  </div>
                  <div className="meta-box">
                    <Clock size={13} />
                    <span>{h.scheduledShift}</span>
                  </div>
                  <div className="meta-box">
                    <MapPin size={13} />
                    <span>{h.location}</span>
                  </div>
                </div>

                <div className="history-footer">
                  <div className="status-indicator">
                    <span className={`status-dot dot-${h.status}`}></span>
                    <span className="status-text">{h.status.toUpperCase()}</span>
                  </div>

                  <a href={`tel:${h.mistriPhone}`} className="btn btn-success btn-sm">
                    <Phone size={14} />
                    <span>কল দিন: {h.mistriPhone}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .my-hires-modal {
          max-width: 650px;
          padding: 2rem;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-subtle);
          box-shadow: 0 20px 45px -10px rgba(15, 23, 42, 0.15);
        }
        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        .modal-title {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .modal-subtitle {
          font-size: 0.825rem;
          color: var(--text-muted);
        }
        .loading-state, .empty-hires {
          text-align: center;
          padding: 3rem 1rem;
          color: var(--text-muted);
        }
        .empty-icon {
          color: var(--text-dim);
          margin-bottom: 0.75rem;
        }
        .empty-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.35rem;
        }
        .empty-desc {
          font-size: 0.85rem;
          max-width: 380px;
          margin: 0 auto;
        }
        .hires-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-height: 65vh;
          overflow-y: auto;
          padding-right: 0.25rem;
        }
        .hire-history-card {
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 1.15rem 1.25rem;
          transition: var(--transition);
        }
        .hire-history-card:hover {
          border-color: #CBD5E1;
          box-shadow: var(--shadow-subtle);
        }
        .history-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 0.75rem;
        }
        .history-mistri-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-top: 0.2rem;
        }
        .history-rate {
          text-align: right;
        }
        .rate-num {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--brand-primary);
        }
        .rate-lbl {
          display: block;
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .history-meta-grid {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 0.85rem;
        }
        .meta-box {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .history-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-subtle);
        }
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.75rem;
          font-weight: 700;
        }
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .dot-contacted { background: #3B82F6; }
        .dot-confirmed { background: #F59E0B; }
        .dot-completed { background: #10B981; }
        .dot-cancelled { background: #EF4444; }
      `}</style>
    </div>
  );
}
