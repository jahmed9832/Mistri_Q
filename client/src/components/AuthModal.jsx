import React, { useState } from 'react';
import { 
  X, 
  User, 
  Phone, 
  Lock, 
  Camera, 
  Briefcase, 
  MapPin, 
  DollarSign, 
  AlertCircle, 
  CheckCircle,
  ShieldCheck,
  Check
} from 'lucide-react';

export default function AuthModal({ initialMode = 'login', initialRole = 'customer', initialCategory = 'Raj Mistri', onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState(initialRole); // 'customer' | 'mistri'
  
  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  
  // Mistri simple fields
  const [category, setCategory] = useState(initialCategory || 'Raj Mistri');
  const [dailyRate, setDailyRate] = useState(800);
  const [experienceYears, setExperienceYears] = useState(5);
  const [area, setArea] = useState('Mirpur');

  // Agent fields
  const [teamSize, setTeamSize] = useState(5);
  const [coverageArea, setCoverageArea] = useState('Mirpur');
  const [tradeSpecialty, setTradeSpecialty] = useState('Raj Mistri');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Visual trade categories with Bengali names and icons for illiterate/semi-literate workers
  const visualTrades = [
    { id: 'Raj Mistri', label: 'রাজ মিস্ত্রি', sub: 'ইট, প্লাস্টার, ঢালাই', icon: '🧱' },
    { id: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', sub: 'দরজা, ক্যাবিনেট, ফার্নিচার', icon: '🪚' },
    { id: 'Pipe Mistri', label: 'পাইপ মিস্ত্রি', sub: 'প্লাম্বিং, মোটর, স্যানিটারি', icon: '🔧' },
    { id: 'Electric Mistri', label: 'ইলেকট্রিক মিস্ত্রি', sub: 'ওয়্যারিং, ফ্যান, শর্ট সার্কিট', icon: '⚡' },
    { id: 'Car Mechanic', label: 'গাড়ির মেকানিক', sub: 'ইঞ্জিন, ব্রেক, অন-স্পট মেরামত', icon: '🚗' },
    { id: 'AC Mistri', label: 'এসি মিস্ত্রি', sub: 'মাস্টার ওয়াশ, গ্যাস রিফিল', icon: '❄️' },
    { id: 'Day Labour', label: 'দিনমজুর', sub: 'মালামাল টানা, বাসা বদল, মাটি কাটা', icon: '⛏️' },
    { id: 'Tiles & Marble Mistri', label: 'টাইলস মিস্ত্রি', sub: 'ফ্লোর ও দেয়াল টাইলস ফিটিং', icon: '📐' },
    { id: 'Painter Mistri', label: 'রং মিস্ত্রি', sub: 'দেয়াল রং, পুটি ও ডেকোরেশন', icon: '🎨' },
    { id: 'Welder / Iron Mistri', label: 'গ্রিল ও ওয়েল্ডার', sub: 'বারান্দার গ্রিল, গেট তৈরি', icon: '⚙️' },
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleLoginSubmit = async (customId, customPass) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          identifier: customId || loginIdentifier, 
          password: customPass || loginPassword 
        }),
      });

      let data = {};
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const errText = await res.text();
        throw new Error(res.ok ? 'সঠিক রেসপন্স পাওয়া যায়নি।' : `সার্ভার কানেকশন ত্রুটি (${res.status}): অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।`);
      }

      if (!res.ok) throw new Error(data.message || 'লগইন ব্যর্থ হয়েছে।');

      localStorage.setItem('mistri_q_token', data.token);
      localStorage.setItem('mistri_q_user', JSON.stringify(data.user));
      onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      formData.append('password', password);
      formData.append('role', role);

      // Email is optional for workers!
      if (email && email.trim()) {
        formData.append('email', email.trim());
      }

      if (avatarFile) {
        formData.append('avatarFile', avatarFile);
      }

      if (role === 'mistri') {
        formData.append('category', category);
        formData.append('dailyRate', dailyRate);
        formData.append('experienceYears', experienceYears);
        formData.append('area', area);
        formData.append('skills', `${category}, সাধারণ কাজ`);
        formData.append('bio', `${area} এলাকায় বিশ্বস্ততার সাথে ${category} এর কাজ করি।`);
      } else if (role === 'agent') {
        formData.append('category', tradeSpecialty || category);
        formData.append('dailyRate', dailyRate || 1000);
        formData.append('experienceYears', experienceYears || 10);
        formData.append('area', coverageArea || area);
        formData.append('teamSize', teamSize);
        formData.append('coverageArea', coverageArea || area);
        formData.append('tradeSpecialty', tradeSpecialty || category);
        formData.append('skills', `${tradeSpecialty || category}, মিস্ত্রি টিম পরিচালনা, কন্ট্রাক্ট লেবার`);
        formData.append('bio', `${coverageArea} এরিয়ায় ${teamSize} জনের অভিজ্ঞ মিস্ত্রি টিম নিয়ে কাজ করি।`);
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData,
      });

      let data = {};
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const errText = await res.text();
        throw new Error(res.ok ? 'সঠিক রেসপন্স পাওয়া যায়নি।' : `সার্ভার কানেকশন ত্রুটি (${res.status}): অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।`);
      }

      if (!res.ok) throw new Error(data.message || 'অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।');

      localStorage.setItem('mistri_q_token', data.token);
      localStorage.setItem('mistri_q_user', JSON.stringify(data.user));
      setSuccessMsg('অভিনন্দন! আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।');
      setTimeout(() => {
        onAuthSuccess(data.user);
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-dialog-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="auth-dialog-header">
          <div className="brand-ident">
            <div className="modern-modal-logo-mark">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="3.5" fill="currentColor"/>
                <path d="M18 6L21 3" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h2 className="dialog-title">
                {mode === 'login' ? 'Mistri_Q তে লগইন করুন' : role === 'mistri' ? 'সহজ মিস্ত্রি অ্যাকাউন্ট খুলুন' : 'নতুন গ্রাহক অ্যাকাউন্ট খুলুন'}
              </h2>
              <p className="dialog-sub">
                {mode === 'login' ? 'আপনার মোবাইল নম্বর বা ইমেইল দিয়ে প্রবেশ করুন' : 'সহজে একাউন্ট খুলে কাজ ও অর্ডার পাওয়া শুরু করুন'}
              </p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Tab Switcher */}
        <div className="mode-tabs">
          <button 
            type="button" 
            className={`mode-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setErrorMsg(''); }}
          >
            লগইন
          </button>
          <button 
            type="button" 
            className={`mode-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setErrorMsg(''); }}
          >
            নতুন অ্যাকাউন্ট রেজিস্ট্রেশন
          </button>
        </div>

        {errorMsg && (
          <div className="notice-box error">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="notice-box success">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' ? (
          <div>
            <form onSubmit={(e) => { e.preventDefault(); handleLoginSubmit(); }} className="auth-form-layout">
              <div className="field-group">
                <label className="field-title">
                  <Phone size={14} />
                  <span>মোবাইল নম্বর অথবা ইমেইল *</span>
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="যেমন: 01712345678 বা email@example.com"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="input-control"
                />
              </div>

              <div className="field-group">
                <label className="field-title">
                  <Lock size={14} />
                  <span>পাসওয়ার্ড *</span>
                </label>
                <input 
                  type="password" 
                  required 
                  placeholder="আপনার পাসওয়ার্ড দিন"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="input-control"
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg submit-auth-btn">
                {loading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
              </button>
            </form>
          </div>
        ) : (
          /* REGISTRATION FORM (EXTRA EASY FOR WORKERS) */
          <form onSubmit={handleRegisterSubmit} className="auth-form-layout">
            {/* Role Switcher */}
            <div className="role-cards-grid role-cards-grid-3">
              <div 
                className={`role-select-box ${role === 'customer' ? 'selected' : ''}`}
                onClick={() => setRole('customer')}
              >
                <div className="role-icon-wrap">🏠</div>
                <div>
                  <h4 className="role-h">আমি গ্রাহক (Customer)</h4>
                  <p className="role-p">কারিগর খুঁজতে ও বুকিং করতে</p>
                </div>
              </div>

              <div 
                className={`role-select-box ${role === 'mistri' ? 'selected' : ''}`}
                onClick={() => setRole('mistri')}
              >
                <div className="role-icon-wrap">👷‍♂️</div>
                <div>
                  <h4 className="role-h">আমি কারিগর / মিস্ত্রি</h4>
                  <p className="role-p">কাজের অর্ডার ও রিকোয়েস্ট পেতে</p>
                </div>
              </div>

              <div 
                className={`role-select-box ${role === 'agent' ? 'selected' : ''}`}
                onClick={() => setRole('agent')}
              >
                <div className="role-icon-wrap">🏢</div>
                <div>
                  <h4 className="role-h">মিস্ত্রি সর্দার / এরিয়া এজেন্ট</h4>
                  <p className="role-p">মিস্ত্রি দল সরবরাহ ও কাজ নিতে</p>
                </div>
              </div>
            </div>

            {/* IF AGENT: TEAM DETAILS */}
            {role === 'agent' && (
              <div className="agent-extra-card">
                <div className="form-two-col">
                  <div className="field-group">
                    <label className="field-title">দলে মোট মিস্ত্রির সংখ্যা (টিম সাইজ) *</label>
                    <input 
                      type="number" 
                      min="1"
                      required
                      placeholder="যেমন: ১০"
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      className="input-control"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-title">কভারেজ এলাকা *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="যেমন: মিরপুর ও সমগ্র ঢাকা"
                      value={coverageArea}
                      onChange={(e) => setCoverageArea(e.target.value)}
                      className="input-control"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* IF WORKER OR AGENT: BIG VISUAL TRADE SELECTOR */}
            {(role === 'mistri' || role === 'agent') && (
              <div className="trade-selector-section">
                <label className="section-label-bengali">
                  <span>{role === 'agent' ? '১. আপনার দলের প্রধান পেশা নির্বাচন করুন:' : '১. আপনার কাজের ধরণ নির্বাচন করুন (একটি স্পর্শ করুন):'}</span>
                </label>
                <div className="visual-trade-grid">
                  {visualTrades.map((t) => (
                    <div 
                      key={t.id}
                      className={`trade-card-choice ${category === t.id ? 'active' : ''}`}
                      onClick={() => {
                        setCategory(t.id);
                        setTradeSpecialty(t.id);
                      }}
                    >
                      <span className="trade-emoji">{t.icon}</span>
                      <span className="trade-name-bn">{t.label}</span>
                      <span className="trade-sub-bn">{t.sub}</span>
                      {category === t.id && <Check size={14} className="choice-check" />}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BASIC INFO */}
            <div className="form-two-col">
              <div className="field-group">
                <label className="field-title">আপনার নাম *</label>
                <input 
                  type="text" 
                  required 
                  placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-control"
                />
              </div>

              <div className="field-group">
                <label className="field-title">মোবাইল নম্বর * (কাজের জন্য কল আসবে)</label>
                <input 
                  type="tel" 
                  required 
                  placeholder="যেমন: 01712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-control"
                />
              </div>
            </div>

            {role === 'mistri' ? (
              <div className="form-two-col">
                <div className="field-group">
                  <label className="field-title">সারাদিনের পারিশ্রমিক / হাজিরা (টাকা) *</label>
                  <input 
                    type="number" 
                    required 
                    min="200"
                    step="50"
                    placeholder="যেমন: 800"
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="input-control"
                  />
                  <div className="preset-rates">
                    <span className="preset-lbl">সহজ রেট:</span>
                    {[500, 700, 850, 1000].map((pr) => (
                      <button 
                        key={pr} 
                        type="button" 
                        className="preset-btn"
                        onClick={() => setDailyRate(pr)}
                      >
                        ৳{pr}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-title">আপনার কাজের প্রধান এলাকা *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="যেমন: Mirpur, Uttara, Dhanmondi"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="input-control"
                  />
                  <div className="preset-rates">
                    <span className="preset-lbl">এলাকা:</span>
                    {['Mirpur', 'Dhanmondi', 'Uttara', 'Mohammadpur'].map((ar) => (
                      <button 
                        key={ar} 
                        type="button" 
                        className="preset-btn"
                        onClick={() => setArea(ar)}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="field-group">
                <label className="field-title">ইমেইল অ্যাড্রেস *</label>
                <input 
                  type="email" 
                  required 
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-control"
                />
              </div>
            )}

            {/* Password */}
            <div className="field-group">
              <label className="field-title">পাসওয়ার্ড দিন * (কমপক্ষে ৪ অক্ষর বা পিন)</label>
              <input 
                type="password" 
                required 
                minLength="4"
                placeholder="সহজ মনে থাকে এমন পাসওয়ার্ড দিন"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-control"
              />
            </div>

            {/* Optional Photo */}
            <div className="photo-upload-strip">
              <div className="photo-preview-box">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Preview" className="uploaded-thumb" />
                ) : (
                  <Camera size={20} className="camera-placeholder" />
                )}
              </div>
              <div className="photo-upload-meta">
                <label className="btn btn-secondary btn-sm upload-file-btn">
                  <span>📷 প্রোফাইল ছবি যুক্ত করুন (ঐচ্ছিক)</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                </label>
                <span className="photo-sub">ছবি দিলে গ্রাহকরা দ্রুত বিশ্বাস করে কাজ দেবে</span>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg submit-auth-btn">
              {loading ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'অ্যাকাউন্ট খুলুন ও শুরু করুন'}
            </button>
          </form>
        )}
      </div>

      <style>{`
        .auth-dialog-box {
          max-width: 640px;
          padding: 2rem;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-subtle);
          box-shadow: 0 20px 45px -10px rgba(15, 23, 42, 0.15);
        }
        .auth-dialog-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        .brand-ident {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }
        .modern-modal-logo-mark {
          width: 42px;
          height: 42px;
          background: #EBF7EE;
          border: 1.5px solid #D1FAE5;
          color: var(--brand-primary);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .dialog-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .dialog-sub {
          font-size: 0.825rem;
          color: var(--text-muted);
        }
        .mode-tabs {
          display: flex;
          background: var(--bg-surface-elevated);
          padding: 0.35rem;
          border-radius: var(--radius-full);
          border: 1px solid var(--border-subtle);
          margin-bottom: 1.5rem;
        }
        .mode-tab {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.875rem;
          font-weight: 700;
          padding: 0.6rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .mode-tab.active {
          background: #FFFFFF;
          color: var(--brand-primary);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
        }
        .notice-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          margin-bottom: 1rem;
        }
        .notice-box.error {
          background: #FEE2E2;
          border: 1px solid #FECACA;
          color: #DC2626;
        }
        .notice-box.success {
          background: #D1FAE5;
          border: 1px solid #A7F3D0;
          color: #065F46;
        }
        .role-cards-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.85rem;
          margin-bottom: 1.5rem;
        }
        .role-cards-grid-3 {
          grid-template-columns: repeat(3, 1fr);
        }
        @media (max-width: 640px) {
          .role-cards-grid-3 {
            grid-template-columns: 1fr;
          }
        }
        .agent-extra-card {
          padding: 1rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          margin-bottom: 1.25rem;
        }
        .role-select-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: var(--bg-surface-elevated);
          border: 1.5px solid var(--border-subtle);
          padding: 0.85rem 1rem;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: var(--transition);
        }
        .role-select-box:hover {
          border-color: #CBD5E1;
          transform: translateY(-1px);
        }
        .role-select-box.selected {
          border-color: var(--brand-primary);
          background: #EBF7EE;
          box-shadow: 0 4px 12px rgba(10, 92, 54, 0.08);
        }
        .role-icon-wrap {
          font-size: 1.6rem;
        }
        .role-h {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .role-p {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .trade-selector-section {
          margin-bottom: 1.5rem;
        }
        .section-label-bengali {
          display: block;
          font-size: 0.825rem;
          font-weight: 700;
          color: var(--brand-primary);
          margin-bottom: 0.75rem;
        }
        .visual-trade-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.65rem;
          max-height: 220px;
          overflow-y: auto;
          padding-right: 0.35rem;
        }
        .trade-card-choice {
          position: relative;
          background: var(--bg-surface-elevated);
          border: 1.5px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: 0.75rem 0.95rem;
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          flex-direction: column;
        }
        .trade-card-choice:hover {
          background: #FFFFFF;
          border-color: var(--brand-primary);
          transform: translateY(-1px);
        }
        .trade-card-choice.active {
          border-color: var(--brand-primary);
          background: #EBF7EE;
        }
        .trade-emoji {
          font-size: 1.3rem;
          margin-bottom: 0.2rem;
        }
        .trade-name-bn {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .trade-sub-bn {
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .choice-check {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          color: var(--brand-primary);
        }
        .form-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.85rem;
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          margin-bottom: 1rem;
        }
        .field-title {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .input-control {
          width: 100%;
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
          transition: var(--transition);
        }
        .input-control:focus {
          background: #FFFFFF;
          border-color: var(--brand-primary);
          box-shadow: 0 0 0 3px rgba(10, 92, 54, 0.08);
        }
        .preset-rates {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.35rem;
          flex-wrap: wrap;
        }
        .preset-lbl {
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .preset-btn {
          background: #F1F5F9;
          border: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          font-size: 0.725rem;
          padding: 0.2rem 0.5rem;
          border-radius: var(--radius-xs);
          cursor: pointer;
          transition: var(--transition);
        }
        .preset-btn:hover {
          border-color: var(--brand-primary);
          background: #EBF7EE;
          color: var(--brand-primary);
        }
        .photo-upload-strip {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: #F8FAFC;
          border: 1.5px dashed var(--border-subtle);
          padding: 0.85rem 1rem;
          border-radius: var(--radius-md);
          margin-bottom: 1.5rem;
        }
        .photo-preview-box {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #FFFFFF;
          border: 1.5px solid var(--border-subtle);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .uploaded-thumb {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .camera-placeholder {
          color: var(--text-muted);
        }
        .upload-file-btn {
          cursor: pointer;
          font-size: 0.8rem;
          border-radius: var(--radius-full);
        }
        .photo-sub {
          display: block;
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 0.25rem;
        }
        .submit-auth-btn {
          width: 100%;
          margin-top: 0.5rem;
          border-radius: var(--radius-full);
          padding: 0.85rem;
        }
        @media (max-width: 580px) {
          .form-two-col, .role-cards-grid, .visual-trade-grid {
            grid-template-columns: 1fr;
          }
          .auth-dialog-box {
            padding: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
}
