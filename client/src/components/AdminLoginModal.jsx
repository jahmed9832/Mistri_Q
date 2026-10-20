import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  KeyRound,
  ArrowRight
} from 'lucide-react';

export default function AdminLoginModal({ onClose, onAdminAuthSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg('অনুগ্রহ করে অ্যাডমিন আইডি ও পাসওয়ার্ড প্রবেশ করান।');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      let data = {};
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        throw new Error(`সার্ভার সংযোগ ত্রুটি (${res.status})। কিছুক্ষণ পর চেষ্টা করুন।`);
      }

      if (!res.ok) {
        throw new Error(data.message || 'ভুল ইউজারনেম বা পাসওয়ার্ড।');
      }

      const loggedUser = data.user;
      const isSuperAdmin = 
        loggedUser?.role === 'admin' || 
        loggedUser?.email?.toLowerCase() === 'jahmed9832@gmail.com' ||
        (loggedUser?.phone && (loggedUser.phone.includes('01406791944') || loggedUser.phone.includes('1406791944')));

      if (!isSuperAdmin) {
        throw new Error('অননুমোদিত অ্যাক্সেস: এই অ্যাকাউন্টটির কাছে সিস্টেম অ্যাডমিন প্রিভিলেজ নেই।');
      }

      localStorage.setItem('mistri_q_token', data.token);
      localStorage.setItem('mistri_q_user', JSON.stringify(loggedUser));

      if (onAdminAuthSuccess) {
        onAdminAuthSuccess(loggedUser);
      }
    } catch (err) {
      setErrorMsg(err.message || 'লগইন ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay admin-login-overlay" onClick={onClose}>
      <div className="modal-content admin-login-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="admin-login-header">
          <div className="admin-login-badge">
            <ShieldCheck size={18} />
            <span>সিকিউর অ্যাডমিন গেটওয়ে</span>
          </div>
          <button className="btn-close" onClick={onClose} aria-label="বন্ধ করুন">
            <X size={20} />
          </button>
        </div>

        <div className="admin-login-body">
          <div className="admin-brand-icon">
            <KeyRound size={28} />
          </div>
          
          <h2 className="admin-login-title">Mistri_Q অ্যাডমিন পোর্টাল</h2>
          <p className="admin-login-subtitle">
            প্ল্যাটফর্মের অভ্যন্তরীণ অডিট ও কন্ট্রোল প্যানেলে প্রবেশ করতে আপনার অনুমোদিত ক্রেডেনশিয়াল ব্যবহার করুন।
          </p>

          {errorMsg && (
            <div className="notice-box error admin-error-box">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-login-form">
            <div className="field-group">
              <label className="field-title">
                <Mail size={14} />
                <span>অ্যাডমিন ইমেইল বা ইউজার আইডি</span>
              </label>
              <input 
                type="text" 
                required
                autoFocus
                placeholder="admin@example.com বা মোবাইল"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="input-control"
              />
            </div>

            <div className="field-group">
              <label className="field-title">
                <Lock size={14} />
                <span>অ্যাডমিন পাসওয়ার্ড</span>
              </label>
              <div className="password-input-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="পাসওয়ার্ড দিন"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-control"
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="btn btn-primary btn-lg admin-submit-btn"
            >
              {loading ? (
                <span>যাচাই করা হচ্ছে...</span>
              ) : (
                <>
                  <span>ড্যাশবোর্ডে প্রবেশ করুন</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="admin-login-footer">
            <span>🔒 256-Bit SSL এনক্রিপ্টেড সেশন ও আইপি লগ মনিটরিং সক্রিয়</span>
          </div>
        </div>
      </div>

      <style>{`
        .admin-login-overlay {
          position: fixed !important;
          inset: 0 !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          background: rgba(15, 23, 42, 0.7) !important;
          backdrop-filter: blur(8px) !important;
          -webkit-backdrop-filter: blur(8px) !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          z-index: 9999 !important;
          padding: 1.25rem !important;
          box-sizing: border-box !important;
          overflow-y: auto !important;
        }

        .admin-login-card {
          max-width: 440px;
          width: 100%;
          margin: auto !important;
          border-radius: 20px;
          padding: 0;
          overflow: hidden;
          background: #ffffff;
          box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.35);
          border: 1px solid rgba(16, 185, 129, 0.25);
          animation: adminScaleIn 0.22s ease-out;
        }

        @keyframes adminScaleIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .admin-login-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          background: #0f172a;
          color: #ffffff;
          border-bottom: 1px solid #1e293b;
        }

        .admin-login-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          padding: 0.35rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .admin-login-body {
          padding: 1.75rem 1.75rem 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .admin-brand-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: #ecfdf5;
          color: #059669;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          box-shadow: 0 8px 16px -4px rgba(16, 185, 129, 0.2);
        }

        .admin-login-title {
          font-size: 1.35rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 0.4rem 0;
          letter-spacing: -0.02em;
        }

        .admin-login-subtitle {
          font-size: 0.85rem;
          color: #64748b;
          line-height: 1.45;
          margin: 0 0 1.25rem 0;
          max-width: 340px;
        }

        .admin-error-box {
          width: 100%;
          text-align: left;
          margin-bottom: 1.25rem;
        }

        .admin-login-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
          text-align: left;
        }

        .password-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-input-wrapper .input-control {
          padding-right: 2.75rem;
        }

        .toggle-password-btn {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 0.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.15s;
        }

        .toggle-password-btn:hover {
          color: #334155;
        }

        .admin-submit-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          border: none;
          color: #ffffff;
          padding: 0.85rem 1.25rem;
          font-weight: 700;
          font-size: 0.95rem;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);
          cursor: pointer;
          transition: all 0.2s;
        }

        .admin-submit-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #047857 0%, #065f46 100%);
          box-shadow: 0 6px 16px rgba(5, 150, 105, 0.35);
          transform: translateY(-1px);
        }

        .admin-login-footer {
          margin-top: 1.5rem;
          font-size: 0.725rem;
          color: #94a3b8;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        @media (max-width: 480px) {
          .admin-login-overlay {
            padding: 0.75rem !important;
          }
          .admin-login-card {
            max-width: 100% !important;
            border-radius: 16px;
          }
          .admin-login-body {
            padding: 1.25rem 1rem 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}
