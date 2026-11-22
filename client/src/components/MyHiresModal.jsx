import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Phone, CheckCircle, RefreshCw } from 'lucide-react';

export default function MyHiresModal({ onClose, onTryNewMistri }) {
  const [hires, setHires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelLoadingId, setCancelLoadingId] = useState(null);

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

  const handleCancelBooking = async (hireId) => {
    if (!window.confirm('আপনি কি নিশ্চিত যে এই অপেক্ষমান বুকিংটি বাতিল করতে চান?')) return;
    setCancelLoadingId(hireId);
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/hires/${hireId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHires((prev) =>
          prev.map((h) => (h._id === hireId ? { ...h, status: 'cancelled' } : h))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCancelLoadingId(null);
    }
  };

  const handleHideBooking = async (hireId) => {
    if (!window.confirm('আপনি কি এই বুকিংটি আপনার স্ক্রিন থেকে সরাতে চান? (অ্যাডমিন ও সার্ভার হিস্ট্রিতে এটি সুরক্ষিত থাকবে)')) return;
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/hires/${hireId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHires((prev) => prev.filter((h) => h._id !== hireId));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content my-hires-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">আমার হায়ার ও বুকিং স্ট্যাটাস</h2>
            <p className="modal-subtitle">আপনার বুকিংয়ের বর্তমান অবস্থা ও কনফার্মেশন বিবরণ</p>
          </div>
          <button className="btn-close" onClick={onClose}><X size={20} /></button>
        </div>

        {loading ? (
          <div className="loading-state">
            <RefreshCw size={24} className="spinning" />
            <span>বুকিং হিস্ট্রি লোড হচ্ছে...</span>
          </div>
        ) : hires.length === 0 ? (
          <div className="empty-hires">
            <Calendar size={48} className="empty-icon" />
            <h4 className="empty-title">এখনো কোনো মিস্ত্রি বুকিং করেননি</h4>
            <p className="empty-desc">পছন্দের কারিগর খুঁজে "হায়ার করুন" বাটনে ক্লিক করে রিকোয়েস্ট পাঠান।</p>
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

                {/* Real-time Status Card & Context */}
                <div className="booking-status-box">
                  {h.status === 'waiting' && (
                    <div className="status-waiting-banner">
                      <div className="status-badge-chip badge-amber">
                        <span>⏳ অপেক্ষমান (Waiting)</span>
                      </div>
                      <p className="status-desc-text">
                        আমাদের অ্যাডমিন প্যানেল থেকে খুব শীঘ্রই উভয় পক্ষের সাথে ফোনে যোগাযোগ করে বুকিং কনফার্ম করা হবে।
                      </p>
                      <button
                        type="button"
                        className="btn-cancel-link"
                        disabled={cancelLoadingId === h._id}
                        onClick={() => handleCancelBooking(h._id)}
                      >
                        {cancelLoadingId === h._id ? 'বাতিল হচ্ছে...' : 'বুকিং বাতিল করুন'}
                      </button>
                    </div>
                  )}

                  {h.status === 'confirmed' && (
                    <div className="status-confirmed-banner">
                      <div className="status-badge-chip badge-emerald">
                        <CheckCircle size={14} />
                        <span>✓ বুকিং সফল (Booking Complete)</span>
                      </div>
                      <p className="status-desc-text">
                        অ্যাডমিন কর্তৃক কনফার্মকৃত! কারিগর নির্ধারিত তারিখে আপনার ঠিকানায় উপস্থিত থাকবেন।
                      </p>
                      {h.mistriPhone && (
                        <a href={`tel:${h.mistriPhone}`} className="btn btn-success btn-sm btn-call-now">
                          <Phone size={14} />
                          <span>কল দিন: {h.mistriPhone}</span>
                        </a>
                      )}
                    </div>
                  )}

                  {h.status === 'rejected' && (
                    <div className="status-rejected-banner">
                      <div className="status-badge-chip badge-rose">
                        <span>✕ বাতিল করা হয়েছে (Rejected)</span>
                      </div>
                      <p className="status-desc-text">
                        কারিগর এই তারিখে ফ্রি না থাকায় রিকোয়েস্টটি গৃহীত হয়নি। অনুগ্রহ করে অন্য কোনো অভিজ্ঞ কারিগর বেছে নিন।
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm btn-try-new"
                        onClick={() => {
                          onClose();
                          if (onTryNewMistri) onTryNewMistri(h.category);
                        }}
                      >
                        <span>নতুন কারিগর খুঁজুন (Try New)</span>
                      </button>
                    </div>
                  )}

                  {h.status === 'cancelled' && (
                    <div className="status-cancelled-banner">
                      <div className="status-badge-chip badge-gray">
                        <span>বাতিলকৃত (Cancelled)</span>
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: '0.65rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      style={{
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#ef4444',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        padding: '0.3rem 0.65rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                      onClick={() => handleHideBooking(h._id)}
                      title="স্ক্রিন থেকে সরান (সার্ভার ও অ্যাডমিন পোর্টালে সুরক্ষিত থাকবে)"
                    >
                      তালিকা থেকে সরান
                    </button>
                  </div>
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
        .booking-status-box {
          margin-top: 0.85rem;
          padding-top: 0.85rem;
          border-top: 1px solid var(--border-subtle);
        }
        .status-waiting-banner, .status-confirmed-banner, .status-rejected-banner, .status-cancelled-banner {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .status-badge-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.3rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 700;
          align-self: flex-start;
        }
        .badge-amber {
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid #FDE68A;
        }
        .badge-emerald {
          background: #ECFDF5;
          color: #065F46;
          border: 1px solid #A7F3D0;
        }
        .badge-rose {
          background: #FFF1F2;
          color: #9F1239;
          border: 1px solid #FECDD3;
        }
        .badge-gray {
          background: #F1F5F9;
          color: #475569;
          border: 1px solid #CBD5E1;
        }
        .status-desc-text {
          font-size: 0.825rem;
          color: var(--text-muted);
          line-height: 1.4;
          margin: 0;
        }
        .btn-try-new {
          align-self: flex-start;
          margin-top: 0.25rem;
        }
        .btn-call-now {
          align-self: flex-start;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }
        .btn-cancel-link {
          background: none;
          border: none;
          color: #EF4444;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
          align-self: flex-start;
        }
      `}</style>
    </div>
  );
}
