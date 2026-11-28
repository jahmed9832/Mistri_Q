import React, { useState, useRef, useEffect } from 'react';
import { 
  ShieldCheck, 
  Calendar, 
  LogOut, 
  LogIn, 
  Briefcase,
  Search,
  ChevronDown,
  Layers,
  Smartphone
} from 'lucide-react';

export default function Navbar({ 
  user, 
  categories = [],
  selectedCategory = 'All',
  onSelectCategory,
  onOpenAuth, 
  onLogout, 
  onOpenAdmin, 
  onOpenMyHires, 
  onOpenRegisterMistri,
  onOpenJobBoard,
  onOpenEditProfile,
  onNavigateHome 
}) {
  const isSuperAdmin = user?.email?.toLowerCase() === 'jahmed9832@gmail.com' || user?.role === 'admin' || (user?.phone && (user.phone.includes('01406791944') || user.phone.includes('1406791944')));
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCatDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tradeIcons = {
    'Raj Mistri': '🧱',
    'Kath Mistri': '🪚',
    'Pipe Mistri': '🔧',
    'Electric Mistri': '⚡',
    'Car Mechanic': '🚗',
    'AC Mistri': '❄️',
    'Day Labour': '⛏️',
    'Tiles & Marble Mistri': '📐',
    'Painter Mistri': '🎨',
    'Welder / Iron Mistri': '⚙️',
  };

  const tradeLabelsBn = {
    'Raj Mistri': 'রাজ মিস্ত্রি',
    'Kath Mistri': 'কাঠ মিস্ত্রি',
    'Pipe Mistri': 'পাইপ মিস্ত্রি (প্লাম্বার)',
    'Electric Mistri': 'ইলেকট্রিক মিস্ত্রি',
    'Car Mechanic': 'গাড়ি ও মোটর মেকানিক',
    'AC Mistri': 'এসি টেকনিশিয়ান',
    'Day Labour': 'দিনমজুর ও নির্মাণ সহযোগী',
    'Tiles & Marble Mistri': 'টাইলস ও মার্বেল মিস্ত্রি',
    'Painter Mistri': 'রং মিস্ত্রি',
    'Welder / Iron Mistri': 'ওয়েল্ডার ও গ্রিল মিস্ত্রি',
  };

  const defaultTrades = [
    { name: 'Raj Mistri' },
    { name: 'Kath Mistri' },
    { name: 'Pipe Mistri' },
    { name: 'Electric Mistri' },
    { name: 'Car Mechanic' },
    { name: 'AC Mistri' },
    { name: 'Day Labour' },
    { name: 'Tiles & Marble Mistri' },
    { name: 'Painter Mistri' },
    { name: 'Welder / Iron Mistri' },
  ];

  const tradesList = categories.length > 0 ? categories : defaultTrades;

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-content">
          {/* Modern Minimalist Logo: Mistri_Q */}
          <div className="logo-brand" onClick={onNavigateHome} role="button" tabIndex={0}>
            <div className="modern-logo-mark">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M12 6C8.69 6 6 8.69 6 12C6 15.31 8.69 18 12 18C15.31 18 18 15.31 18 12C18 8.69 15.31 6 12 6Z" fill="#10B981" opacity="0.25"/>
                <circle cx="12" cy="12" r="3.5" fill="currentColor"/>
                <path d="M18 6L21 3" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="logo-text-group">
              <div className="logo-title">
                Mistri<span className="logo-dot"> Q</span>
              </div>
              <div className="logo-tagline">সারাদেশে কোয়ালিটি কারিগর</div>
            </div>
          </div>

          {/* Quick Actions & Category Dropdown */}
          <div className="nav-actions">
            {/* Categories Dropdown Menu */}
            <div className="cat-dropdown-container" ref={dropdownRef}>
              <button 
                type="button" 
                className={`nav-pill-link cat-dropdown-trigger ${isCatDropdownOpen ? 'active' : ''}`}
                onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
              >
                <Layers size={15} />
                <span className="whitespace-nowrap">ক্যাটাগরি</span>
                <ChevronDown size={14} className={`dropdown-chevron ${isCatDropdownOpen ? 'rotate' : ''}`} />
              </button>

              {isCatDropdownOpen && (
                <div className="cat-dropdown-menu">
                  <div className="dropdown-header-title">পেশা বা মিস্ত্রির ধরণ নির্বাচন করুন</div>
                  <div 
                    className={`cat-dropdown-item ${selectedCategory === 'All' ? 'selected' : ''}`}
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory('All');
                      setIsCatDropdownOpen(false);
                    }}
                  >
                    <span className="item-icon">🌟</span>
                    <span className="item-label">সকল পেশা ও কাজের মিস্ত্রি</span>
                  </div>

                  {tradesList.map((c) => (
                    <div 
                      key={c.name}
                      className={`cat-dropdown-item ${selectedCategory === c.name ? 'selected' : ''}`}
                      onClick={() => {
                        if (onSelectCategory) onSelectCategory(c.name);
                        setIsCatDropdownOpen(false);
                      }}
                    >
                      <span className="item-icon">{tradeIcons[c.name] || '🛠️'}</span>
                      <span className="item-label">{tradeLabelsBn[c.name] || c.label || c.name}</span>
                      {c.count > 0 && <span className="item-count">({c.count})</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button 
              type="button"
              className="nav-pill-link nav-search-btn" 
              onClick={onNavigateHome}
              title="মিস্ত্রি খুঁজুন"
              aria-label="মিস্ত্রি খুঁজুন"
            >
              <Search size={16} />
              <span className="whitespace-nowrap">মিস্ত্রি খুঁজুন</span>
            </button>

            {/* Job Board: Clients waiting for workers */}
            <button 
              type="button" 
              className="nav-pill-link nav-job-board-btn" 
              onClick={onOpenJobBoard}
              title="নতুন কাজের সন্ধান / জব বোর্ড"
            >
              <Briefcase size={15} />
              <span className="whitespace-nowrap job-board-label">কাজ খুঁজুন</span>
            </button>

            {/* Direct Android APK Download Button (Always Latest Release) */}
            <a
              href="https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk"
              download="Mistri_Q.apk"
              className="nav-pill-link nav-app-download-link"
              title="অ্যান্ড্রয়েড মোবাইল অ্যাপ ডাউনলোড করুন (Mistri_Q Latest)"
            >
              <Smartphone size={14} className="app-download-icon" />
              <span className="whitespace-nowrap app-download-label">অ্যাপ</span>
            </a>

            {user && (
              <button className="nav-pill-link nav-bookings-btn" onClick={onOpenMyHires} title="আমার বুকিং">
                <Calendar size={15} />
                <span className="whitespace-nowrap">বুকিং</span>
              </button>
            )}

            {/* Worker / Sordar Signup CTA */}
            {(!user || (user.role !== 'mistri' && user.role !== 'agent')) && (
              <button 
                className="nav-worker-cta-btn"
                onClick={onOpenRegisterMistri}
                title="কারিগর বা এরিয়া সর্দার হিসেবে আইডি খুলুন"
              >
                <Briefcase size={14} />
                <span className="whitespace-nowrap">কারিগর / সর্দার নিবন্ধন</span>
              </button>
            )}

            {/* User Profile Dropdown Menu or Login */}
            {user ? (
              <div className="user-profile-menu-container" ref={profileDropdownRef}>
                <div 
                  className="user-chip" 
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} 
                  title="প্রোফাইল মেনু" 
                  style={{ cursor: 'pointer' }}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="user-avatar-img" />
                  ) : (
                    <div className="user-avatar-placeholder">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="user-info-text">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role-badge">
                      {isSuperAdmin 
                        ? 'ADMIN' 
                        : user.role === 'agent' 
                        ? 'সর্দার' 
                        : user.role === 'mistri' 
                        ? 'মিস্ত্রি' 
                        : 'গ্রাহক'}
                    </span>
                  </div>
                  <ChevronDown size={14} className={`dropdown-chevron ${isProfileDropdownOpen ? 'rotate' : ''}`} />
                </div>

                {isProfileDropdownOpen && (
                  <div className="profile-dropdown-menu">
                    <div className="profile-dropdown-header">
                      <div className="dropdown-user-name">{user.name}</div>
                      <div className="dropdown-user-detail">
                        {user.phone || (user.email && !user.email.includes('@mistriq.') ? user.email : '')}
                      </div>
                    </div>

                    <button 
                      className="profile-dropdown-item" 
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        onOpenEditProfile();
                      }}
                    >
                      <span>👤 প্রোফাইল সম্পাদনা</span>
                    </button>

                    {isSuperAdmin && (
                      <button 
                        className="profile-dropdown-item admin-highlight-item" 
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          onOpenAdmin();
                        }}
                      >
                        <ShieldCheck size={16} />
                        <span>সুপার অ্যাডমিন প্যানেল</span>
                      </button>
                    )}

                    <div className="profile-dropdown-divider"></div>

                    <button 
                      className="profile-dropdown-item logout-item" 
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        onLogout();
                      }}
                    >
                      <LogOut size={15} />
                      <span>লগআউট</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="btn btn-primary btn-sm login-action-btn"
                onClick={() => onOpenAuth('login')}
              >
                <LogIn size={15} />
                <span className="whitespace-nowrap">লগইন</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .navbar-wrapper {
          position: sticky;
          top: 0;
          z-index: 900;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-subtle);
          padding: 0.85rem 0;
          transition: var(--transition);
        }
        .navbar-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
        }
        .logo-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          user-select: none;
        }
        .modern-logo-mark {
          width: 40px;
          height: 40px;
          background: #EBF7EE;
          border: 1.5px solid #D1FAE5;
          color: var(--brand-primary);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(10, 92, 54, 0.08);
          transition: var(--transition);
        }
        .logo-brand:hover .modern-logo-mark {
          background: var(--brand-primary);
          color: #FFFFFF;
          transform: rotate(5deg);
        }
        .logo-title {
          font-size: 1.35rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          line-height: 1.1;
        }
        .logo-dot {
          color: var(--brand-accent);
        }
        .logo-tagline {
          font-size: 0.675rem;
          color: var(--text-muted);
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .nav-pill-link {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 0.875rem;
          font-weight: 600;
          padding: 0.5rem 0.85rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .nav-pill-link:hover {
          color: var(--brand-primary);
          background: var(--brand-primary-light);
        }
        .cat-dropdown-container {
          position: relative;
        }
        .cat-dropdown-trigger {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          color: var(--brand-primary);
          background: #EBF7EE;
          font-weight: 700;
        }
        .cat-dropdown-trigger:hover, .cat-dropdown-trigger.active {
          background: #D1FAE5;
        }
        .dropdown-chevron {
          transition: transform 0.2s ease;
        }
        .dropdown-chevron.rotate {
          transform: rotate(180deg);
        }
        .cat-dropdown-menu {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          width: 290px;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          box-shadow: 0 16px 36px -4px rgba(15, 23, 42, 0.16);
          padding: 0.6rem;
          z-index: 1000;
          max-height: 400px;
          overflow-y: auto;
          animation: slideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .dropdown-header-title {
          font-size: 0.725rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 0.4rem 0.65rem 0.6rem 0.65rem;
          border-bottom: 1px solid var(--border-subtle);
          margin-bottom: 0.4rem;
        }
        .cat-dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.55rem 0.75rem;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
          transition: var(--transition);
        }
        .cat-dropdown-item:hover {
          background: #EBF7EE;
          color: var(--brand-primary);
          transform: translateX(2px);
        }
        .cat-dropdown-item.selected {
          background: var(--brand-primary);
          color: #FFFFFF;
        }
        .item-icon {
          font-size: 1.1rem;
        }
        .item-label {
          flex: 1;
        }
        .item-count {
          font-size: 0.75rem;
          opacity: 0.75;
        }
        .admin-pill-highlight {
          color: #B45309;
          background: #FEF3C7;
          border: 1px solid #FDE68A;
        }
        .admin-pill-highlight:hover {
          background: #FDE68A;
          color: #92400E;
        }
        .nav-worker-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #ecfdf5;
          border: 1.5px solid #059669;
          color: #047857;
          font-size: 0.825rem;
          font-weight: 700;
          padding: 0.45rem 0.95rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .nav-worker-cta-btn:hover {
          background: #059669;
          color: #ffffff;
        }
        .nav-app-download-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #EBF7EE;
          border: 1px solid #10B981;
          color: #059669;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-full);
          text-decoration: none;
          transition: var(--transition);
          flex-shrink: 0;
        }
        .nav-app-download-link:hover {
          background: #10B981;
          color: #FFFFFF;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.25);
        }
        .login-action-btn {
          border-radius: var(--radius-full);
          padding: 0.45rem 1rem;
        }
        .user-profile-menu-container {
          position: relative;
        }
        .user-chip {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          background: #FFFFFF;
          border: 1.5px solid var(--border-subtle);
          padding: 0.25rem 0.65rem 0.25rem 0.5rem;
          border-radius: var(--radius-full);
          box-shadow: var(--shadow-subtle);
          transition: var(--transition);
        }
        .user-chip:hover {
          border-color: var(--brand-primary);
        }
        .profile-dropdown-menu {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 240px;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          box-shadow: 0 16px 36px -4px rgba(15, 23, 42, 0.16);
          padding: 0.5rem;
          z-index: 1000;
          animation: slideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .profile-dropdown-header {
          padding: 0.5rem 0.75rem 0.65rem 0.75rem;
          border-bottom: 1px solid var(--border-subtle);
          margin-bottom: 0.4rem;
        }
        .dropdown-user-name {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .dropdown-user-detail {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .profile-dropdown-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          background: transparent;
          border: none;
          padding: 0.55rem 0.75rem;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
          cursor: pointer;
          text-align: left;
          transition: var(--transition);
        }
        .profile-dropdown-item:hover {
          background: #F1F5F9;
        }
        .admin-highlight-item {
          background: #FEF3C7;
          color: #92400E;
          font-weight: 700;
        }
        .admin-highlight-item:hover {
          background: #FDE68A;
        }
        .profile-dropdown-divider {
          height: 1px;
          background: var(--border-subtle);
          margin: 0.35rem 0;
        }
        .logout-item {
          color: #EF4444;
        }
        .logout-item:hover {
          background: #FEE2E2;
          color: #B91C1C;
        }
        .user-avatar-img {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid var(--brand-primary);
        }
        .user-avatar-placeholder {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: var(--brand-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 700;
          color: #fff;
        }
        .user-info-text {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
        }
        .user-name {
          font-size: 0.825rem;
          font-weight: 700;
          color: var(--text-primary);
          max-width: 100px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .user-role-badge {
          font-size: 0.625rem;
          text-transform: uppercase;
          color: var(--brand-primary);
          font-weight: 700;
        }
        .btn-icon-logout {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.3rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }
        .btn-icon-logout:hover {
          color: #EF4444;
          background: #FEE2E2;
        }
        .cat-text-short, .worker-text-short, .login-text-short, .bookings-text-short, .admin-text-short {
          display: none;
        }
        .login-action-btn {
          flex-shrink: 0;
          white-space: nowrap;
        }
        @media (max-width: 990px) {
          .nav-worker-btn, .nav-job-board-btn {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .navbar-wrapper {
            padding: 0.55rem 0;
            overflow-x: clip;
          }
          .navbar-content {
            gap: 0.5rem;
            width: 100%;
          }
          .nav-actions {
            gap: 0.35rem;
            flex-shrink: 0;
            margin-left: auto;
          }
          .logo-brand {
            min-width: 0;
            flex-shrink: 1;
          }
          .logo-tagline {
            display: none;
          }
          .user-name {
            display: none;
          }
          .cat-text-full {
            display: none;
          }
          .cat-text-short {
            display: inline;
          }
          .login-text-full {
            display: none;
          }
          .login-text-short {
            display: inline;
          }
          .bookings-text-full {
            display: none;
          }
          .bookings-text-short {
            display: inline;
          }
          .admin-text-full {
            display: none;
          }
          .admin-text-short {
            display: inline;
          }
          .nav-search-btn {
            width: 34px;
            height: 34px;
            padding: 0;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #F1F5F9;
            border: 1px solid var(--border-subtle);
            color: var(--text-primary);
            flex-shrink: 0;
          }
          .nav-search-btn .search-text {
            display: none;
          }
        }
        @media (max-width: 580px) {
          .cat-dropdown-container {
            display: none !important;
          }
          .nav-admin-btn, .nav-bookings-btn, .nav-search-btn {
            display: none !important;
          }
          .modern-logo-mark {
            width: 32px;
            height: 32px;
          }
          .logo-title {
            font-size: 1.15rem;
          }
          .nav-actions {
            gap: 0.25rem;
          }
          .job-board-label {
            display: none;
          }
          .nav-job-board-btn {
            padding: 0.35rem 0.5rem;
            border-radius: var(--radius-full);
          }
          .nav-worker-cta-btn {
            padding: 0.35rem 0.5rem;
          }
          .nav-worker-cta-btn span {
            display: none;
          }
          .nav-app-download-link {
            padding: 0.35rem 0.55rem;
            font-size: 0.75rem;
          }
          .login-action-btn {
            padding: 0.4rem 0.75rem;
            font-size: 0.8rem;
          }
          .user-info-text {
            display: none;
          }
          .user-profile-menu {
            padding: 0.2rem 0.3rem;
            gap: 0.25rem;
            flex-shrink: 0;
          }
          .user-avatar-img, .user-avatar-placeholder {
            width: 28px;
            height: 28px;
            font-size: 0.75rem;
          }
        }
        @media (max-width: 380px) {
          .modern-logo-mark {
            width: 28px;
            height: 28px;
            border-radius: 8px;
          }
          .logo-title {
            font-size: 1.05rem;
          }
          .login-action-btn {
            padding: 0.35rem 0.6rem;
            font-size: 0.75rem;
          }
        }
      `}</style>
    </header>
  );
}
