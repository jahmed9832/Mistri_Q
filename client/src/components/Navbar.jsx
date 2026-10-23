import React, { useState, useRef, useEffect } from 'react';
import { 
  ShieldCheck, 
  Calendar, 
  LogOut, 
  LogIn, 
  Briefcase,
  Search,
  ChevronDown,
  Layers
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
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCatDropdownOpen(false);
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
                Mistri<span className="logo-dot">_Q</span>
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
                <span className="cat-text-full">ক্যাটাগরি সমূহ</span>
                <span className="cat-text-short">ক্যাটাগরি</span>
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
              <span className="search-text">মিস্ত্রি খুঁজুন</span>
            </button>

            {/* Job Board: Clients waiting for workers */}
            <button 
              type="button" 
              className="nav-pill-link nav-job-board-btn" 
              onClick={onOpenJobBoard}
              title="নতুন কাজের সন্ধান / জব বোর্ড"
            >
              <Briefcase size={15} />
              <span className="job-board-text-full">কাজের সন্ধান (জব)</span>
              <span className="job-board-text-short">জব</span>
            </button>

            {user && (
              <button className="nav-pill-link nav-bookings-btn" onClick={onOpenMyHires} title="আমার বুকিং">
                <Calendar size={15} />
                <span className="bookings-text-full">আমার বুকিং</span>
                <span className="bookings-text-short">বুকিং</span>
              </button>
            )}

            {/* SUPER ADMIN */}
            {isSuperAdmin && (
              <button className="nav-pill-link admin-pill-highlight nav-admin-btn" onClick={onOpenAdmin} title="সুপার অ্যাডমিন">
                <ShieldCheck size={15} />
                <span className="admin-text-full">সুপার অ্যাডমিন</span>
                <span className="admin-text-short">অ্যাডমিন</span>
              </button>
            )}

            {/* Worker / Sordar Signup */}
            {(!user || (user.role !== 'mistri' && user.role !== 'agent')) && (
              <button 
                className="btn btn-secondary btn-sm nav-worker-btn"
                onClick={onOpenRegisterMistri}
                title="কারিগর বা এরিয়া সর্দার হিসেবে আইডি খুলুন"
              >
                <Briefcase size={14} />
                <span className="worker-text-full">কারিগর / সর্দার নিবন্ধন</span>
                <span className="worker-text-short">নিবন্ধন</span>
              </button>
            )}

            {/* User Profile or Login */}
            {user ? (
              <div className="user-profile-menu">
                <div className="user-chip" onClick={onOpenEditProfile} title="প্রোফাইল সম্পাদনা করুন" style={{ cursor: 'pointer' }}>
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
                </div>
                <button 
                  className="btn-icon-logout" 
                  onClick={onLogout} 
                  title="লগআউট"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-primary btn-sm login-action-btn"
                onClick={() => onOpenAuth('login')}
              >
                <LogIn size={15} />
                <span className="login-text-full">লগইন / একাউন্ট</span>
                <span className="login-text-short">লগইন</span>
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
        .nav-worker-btn {
          border-radius: var(--radius-full);
          font-size: 0.825rem;
        }
        .login-action-btn {
          border-radius: var(--radius-full);
        }
        .user-profile-menu {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #FFFFFF;
          border: 1.5px solid var(--border-subtle);
          padding: 0.25rem 0.45rem 0.25rem 0.75rem;
          border-radius: var(--radius-full);
          box-shadow: var(--shadow-subtle);
        }
        .user-chip {
          display: flex;
          align-items: center;
          gap: 0.55rem;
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
        @media (max-width: 768px) {
          .navbar-wrapper {
            padding: 0.65rem 0;
          }
          .navbar-content {
            gap: 0.5rem;
          }
          .nav-actions {
            gap: 0.4rem;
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
          .worker-text-full {
            display: none;
          }
          .worker-text-short {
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
            width: 36px;
            height: 36px;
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
          .nav-search-btn:hover {
            background: #E2E8F0;
            color: var(--brand-primary);
          }
          .nav-search-btn .search-text {
            display: none;
          }
        }
        @media (max-width: 520px) {
          .modern-logo-mark {
            width: 32px;
            height: 32px;
          }
          .logo-title {
            font-size: 1.15rem;
          }
          .nav-actions {
            gap: 0.3rem;
          }
          .nav-search-btn {
            width: 33px;
            height: 33px;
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
          .nav-search-btn:hover {
            background: #E2E8F0;
            color: var(--brand-primary);
          }
          .nav-search-btn .search-text {
            display: none;
          }
          .nav-worker-btn .worker-text-short {
            display: none;
          }
          .nav-worker-btn {
            padding: 0.45rem 0.55rem;
            width: 33px;
            height: 33px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .bookings-text-short, .admin-text-short, .job-board-text-short, .job-board-text-full {
            display: none;
          }
          .nav-bookings-btn, .nav-admin-btn, .nav-job-board-btn {
            width: 33px;
            height: 33px;
            padding: 0;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .cat-dropdown-trigger {
            padding: 0.425rem 0.6rem;
            font-size: 0.775rem;
            gap: 0.3rem;
          }
          .login-action-btn {
            padding: 0.45rem 0.75rem;
            font-size: 0.8rem;
            flex-shrink: 0;
            white-space: nowrap;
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
            width: 26px;
            height: 26px;
            font-size: 0.75rem;
          }
          .btn-icon-logout {
            padding: 0.2rem;
          }
        }
        @media (max-width: 400px) {
          .modern-logo-mark {
            width: 28px;
            height: 28px;
            border-radius: 8px;
          }
          .logo-title {
            font-size: 1.05rem;
          }
          .nav-actions {
            gap: 0.2rem;
          }
          .cat-dropdown-trigger {
            padding: 0.35rem 0.45rem;
            font-size: 0.725rem;
          }
          .nav-search-btn, .nav-worker-btn, .nav-bookings-btn, .nav-admin-btn, .nav-job-board-btn {
            width: 28px;
            height: 28px;
          }
          .login-action-btn {
            padding: 0.35rem 0.55rem;
            font-size: 0.75rem;
          }
        }
      `}</style>
    </header>
  );
}
