import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  CheckCircle2, 
  Copy, 
  Check, 
  AlertCircle,
  FileText
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function HireModal({ mistri, user, onClose, onHireSuccess }) {
  const [scheduledDate, setScheduledDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [scheduledShift, setScheduledShift] = useState(
    mistri.availability?.shifts?.[0] || 'Full Day (8 AM - 5 PM)'
  );
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user ? 'আমার ঠিকানা' : (mistri.location?.area || ''));
  const [workDescription, setWorkDescription] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revealedPhone, setRevealedPhone] = useState(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleConfirmHire = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম ও মোবাইল নম্বর প্রদান করুন।');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('mistri_q_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/mistris/${mistri._id}/hire`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          scheduledDate,
          scheduledShift,
          location: location || mistri.location.area,
          workDescription: workDescription || `${mistri.category} কাজের জন্য সার্ভিস রিকোয়েস্ট`,
          customerName,
          customerPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'হায়ার রিকোয়েস্ট ব্যর্থ হয়েছে।');
      }

      setRevealedPhone(data.mistriPhone || mistri.phone);
      
      // Fire celebration confetti!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF6B00', '#00D26A', '#FFB800', '#00C2FF']
      });

      if (onHireSuccess) {
        onHireSuccess(data);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPhone = () => {
    if (revealedPhone) {
      navigator.clipboard.writeText(revealedPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content hire-modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="header-left">
            <h2 className="modal-title">মিস্ত্রি হায়ার ও সরাসরি যোগাযোগ</h2>
            <p className="modal-subtitle">শিডিউল নির্বাচন করুন এবং সরাসরি মোবাইল নম্বরে কল দিন</p>
          </div>
          <button className="btn-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Mistri Summary Banner */}
        <div className="mistri-quick-banner">
          <img 
            src={mistri.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(mistri.name)}&background=182338&color=FF6B00`} 
            alt={mistri.name} 
            className="quick-avatar"
          />
          <div className="quick-info">
            <span className="badge badge-primary">{mistri.category}</span>
            <h4 className="quick-name">{mistri.name}</h4>
            <div className="quick-loc">
              <MapPin size={12} />
              <span>{mistri.location?.area}, {mistri.location?.city}</span>
            </div>
          </div>
          <div className="quick-rate">
            <span className="rate-val">৳ {mistri.dailyRate}</span>
            <span className="rate-sub">দৈনিক রেট</span>
          </div>
        </div>

        {errorMsg && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* If Phone is already unlocked/revealed */}
        {revealedPhone ? (
          <div className="contact-revealed-card">
            <div className="revealed-icon-wrap">
              <CheckCircle2 size={36} className="revealed-check" />
            </div>
            <h3 className="revealed-title">মিস্ত্রির নম্বর পাওয়া গেছে!</h3>
            <p className="revealed-desc">
              বুকিংটি সফলভাবে সম্পন্ন হয়েছে এবং সিস্টেমে সংরক্ষণ করা হয়েছে। আপনি এখন নিচের নম্বরে সরাসরি কল করতে পারেন:
            </p>

            <div className="phone-display-box">
              <Phone size={24} className="phone-icon-pulse" />
              <span className="phone-number-text">{revealedPhone}</span>
              <button 
                className="btn-copy-num" 
                onClick={handleCopyPhone} 
                title="নম্বর কপি করুন"
              >
                {copied ? <Check size={18} color="#00D26A" /> : <Copy size={18} />}
              </button>
            </div>

            <div className="call-actions-row">
              <a 
                href={`tel:${revealedPhone}`} 
                className="btn btn-success btn-lg direct-call-btn"
              >
                <Phone size={18} />
                <span>সরাসরি কল দিন</span>
              </a>
              <button className="btn btn-secondary" onClick={onClose}>
                সম্পন্ন
              </button>
            </div>
            
            <div className="audit-notice">
              🛡️ সুরক্ষার অংশ হিসেবে আপনার এই হায়ার ও যোগাযোগের তথ্য অ্যাডমিন প্যানেলে সংরক্ষিত হয়েছে।
            </div>
          </div>
        ) : (
          /* Booking / Call Form */
          <form onSubmit={handleConfirmHire} className="hire-form">
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={14} />
                  <span>কাজের তারিখ *</span>
                </label>
                <input 
                  type="date" 
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="input-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Clock size={14} />
                  <span>কাজের শিফট *</span>
                </label>
                <select 
                  value={scheduledShift}
                  onChange={(e) => setScheduledShift(e.target.value)}
                  className="input-control"
                >
                  <option value="Full Day (8 AM - 5 PM)">সারাদিন (সকাল ৮টা - বিকাল ৫টা)</option>
                  <option value="Morning (8 AM - 1 PM)">সকাল শিফট (সকাল ৮টা - দুপুর ১টা)</option>
                  <option value="Afternoon (1 PM - 6 PM)">বিকাল শিফট (দুপুর ১টা - সন্ধ্যা ৬টা)</option>
                  <option value="Emergency Immediate">জরুরি তাৎক্ষণিক সেবা</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">আপনার নাম *</label>
                <input 
                  type="text" 
                  required
                  placeholder="যেমন: তানভীর আহমেদ"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">আপনার মোবাইল নম্বর *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="যেমন: 01711223344"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="input-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">কাজের অবস্থান / জেলা ও এলাকা</label>
              <input 
                type="text" 
                placeholder="জেলা, থানা, এলাকা বা বিস্তারিত ঠিকানা লিখুন..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FileText size={14} />
                <span>কাজের বিবরণ (ঐচ্ছিক)</span>
              </label>
              <textarea 
                rows="2"
                placeholder="কী ধরণের কাজ করাতে চান সংক্ষেপে লিখুন (যেমন: ড্রয়িং রুমের দেয়াল প্লাস্টার, পানির লাইনের ফল্ট)..."
                value={workDescription}
                onChange={(e) => setWorkDescription(e.target.value)}
                className="input-control textarea-control"
              ></textarea>
            </div>

            <div className="modal-footer-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
              >
                বাতিল
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="btn btn-primary submit-hire-btn"
              >
                <Phone size={16} />
                <span>{isSubmitting ? 'প্রসেসিং হচ্ছে...' : 'হায়ার কনফার্ম করুন ও কল দিন'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      <style>{`
        .hire-modal-box {
          padding: 2rem;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
        }
        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }
        .modal-title {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .modal-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: 0.2rem;
        }
        .btn-close {
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.4rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }
        .btn-close:hover {
          color: var(--text-primary);
          background: #E2E8F0;
        }
        .mistri-quick-banner {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          border-radius: var(--radius-md);
          padding: 0.85rem 1rem;
          margin-bottom: 1.25rem;
        }
        .quick-avatar {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          object-fit: cover;
          border: 1.5px solid #FFFFFF;
        }
        .quick-info {
          flex: 1;
        }
        .quick-name {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0.2rem 0;
        }
        .quick-loc {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.775rem;
          color: var(--text-muted);
        }
        .quick-rate {
          text-align: right;
        }
        .rate-val {
          display: block;
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--brand-primary);
        }
        .rate-sub {
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #FEE2E2;
          border: 1px solid #FECACA;
          color: #DC2626;
          padding: 0.65rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          margin-bottom: 1rem;
        }
        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 0.85rem;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          margin-bottom: 0.85rem;
        }
        .form-label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .textarea-control {
          resize: vertical;
          min-height: 60px;
        }
        .modal-footer-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.75rem;
          margin-top: 1.25rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-subtle);
        }
        .submit-hire-btn {
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-full);
        }
        /* Revealed Contact Styles */
        .contact-revealed-card {
          text-align: center;
          padding: 1.5rem 0.5rem;
        }
        .revealed-icon-wrap {
          width: 60px;
          height: 60px;
          background: #D1FAE5;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem auto;
        }
        .revealed-check {
          color: var(--brand-primary);
        }
        .revealed-title {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.4rem;
        }
        .revealed-desc {
          font-size: 0.875rem;
          color: var(--text-muted);
          max-width: 440px;
          margin: 0 auto 1.5rem auto;
          line-height: 1.5;
        }
        .phone-display-box {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
          background: #EBF7EE;
          border: 2px solid var(--brand-primary);
          border-radius: var(--radius-lg);
          padding: 0.75rem 1.5rem;
          margin-bottom: 1.75rem;
        }
        .phone-icon-pulse {
          color: var(--brand-primary);
        }
        .phone-number-text {
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: var(--text-primary);
          font-family: monospace;
        }
        .btn-copy-num {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .call-actions-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .direct-call-btn {
          flex: 1;
          max-width: 320px;
          border-radius: var(--radius-full);
        }
        .audit-notice {
          font-size: 0.775rem;
          color: var(--text-muted);
          background: var(--bg-surface-elevated);
          padding: 0.6rem 1rem;
          border-radius: var(--radius-sm);
          max-width: 480px;
          margin: 0 auto;
        }
        @media (max-width: 600px) {
          .form-grid-2 {
            grid-template-columns: 1fr;
            gap: 0;
          }
          .phone-number-text {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </div>
  );
}
