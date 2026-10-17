import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Users, 
  Briefcase, 
  PhoneCall, 
  Calendar, 
  DollarSign, 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Check, 
  RefreshCw,
  TrendingUp,
  Award,
  Filter
} from 'lucide-react';

export default function AdminDashboard({ onClose }) {
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'mistris' | 'hires'
  const [stats, setStats] = useState(null);
  const [hires, setHires] = useState([]);
  const [mistris, setMistris] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updateMsg, setUpdateMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('mistri_q_token');
      if (!token) {
        setErrorMsg('সুপার অ্যাডমিন ড্যাশবোর্ড দেখার জন্য jahmed9832@gmail.com দিয়ে লগইন করুন।');
        setLoading(false);
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, hiresRes, mistrisRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/hires', { headers }),
        fetch('/api/admin/mistris', { headers }),
        fetch('/api/admin/users', { headers }),
      ]);

      if (statsRes.status === 401 || statsRes.status === 403 || usersRes.status === 401 || usersRes.status === 403) {
        setErrorMsg('সুপার অ্যাডমিন পারমিশন পাওয়া যায়নি। নিশ্চিত করুন আপনি jahmed9832@gmail.com একাউন্টে লগইন আছেন।');
        setLoading(false);
        return;
      }

      if (statsRes.ok) setStats(await statsRes.json());
      if (hiresRes.ok) setHires(await hiresRes.json());
      if (mistrisRes.ok) setMistris(await mistrisRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setErrorMsg('ডাটা লোড করতে সমস্যা হয়েছে। দয়া করে ইন্টারনেট কানেকশন বা লগইন চেক করুন।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleStatusChange = async (hireId, newStatus) => {
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/hires/${hireId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setHires((prev) =>
          prev.map((h) => (h._id === hireId ? { ...h, status: newStatus } : h))
        );
        setUpdateMsg('হায়ার স্ট্যাটাস সফলভাবে আপডেট হয়েছে!');
        setTimeout(() => setUpdateMsg(''), 2500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleVerify = async (mistriId) => {
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/mistris/${mistriId}/toggle-verify`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMistris((prev) =>
          prev.map((m) => (m._id === mistriId ? { ...m, isVerified: data.mistri.isVerified } : m))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter hires
  const filteredHires = hires.filter((h) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (h.customerName && h.customerName.toLowerCase().includes(q)) ||
      (h.customerPhone && h.customerPhone.includes(q)) ||
      (h.mistriName && h.mistriName.toLowerCase().includes(q)) ||
      (h.mistriPhone && h.mistriPhone.includes(q)) ||
      (h.category && h.category.toLowerCase().includes(q)) ||
      (h.location && h.location.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'all' || h.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filter users
  const filteredUsers = users.filter((u) => {
    const q = userSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.phone && u.phone.includes(q)) ||
      (u.role && u.role.toLowerCase().includes(q));

    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content admin-modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="admin-header">
          <div className="header-info">
            <div className="admin-badge">
              <ShieldCheck size={16} />
              <span>SUPER ADMIN: jahmed9832@gmail.com</span>
            </div>
            <h2 className="admin-title">Mistri_Q প্ল্যাটফর্ম অডিট ও ম্যানেজমেন্ট</h2>
            <p className="admin-subtitle">কে কাকে হায়ার করলো, মোবাইল নম্বর, তারিখ এবং সকল কার্যক্রম রিয়েল-টাইম তদারকি</p>
          </div>
          <button className="btn-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {errorMsg && (
          <div className="admin-error-banner">
            <AlertTriangle size={18} className="err-icon" />
            <div className="err-text-col">
              <strong>অ্যাক্সেস সমস্যা:</strong>
              <span>{errorMsg}</span>
            </div>
            <button className="btn btn-sm btn-secondary retry-btn" onClick={fetchAdminData}>
              পুনরায় চেষ্টা করুন
            </button>
          </div>
        )}

        {/* Stats Strip */}
        <div className="stats-grid">
          <div className="stat-card clickable-stat" onClick={() => setActiveTab('users')} title="নিবন্ধিত সকল ইউজার দেখতে ক্লিক করুন">
            <div className="stat-icon-wrap stat-users">
              <Users size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">মোট নিবন্ধিত ইউজার</span>
              <span className="stat-value">{stats?.totalUsers ?? users.length}</span>
            </div>
          </div>

          <div className="stat-card clickable-stat" onClick={() => setActiveTab('mistris')} title="মিস্ত্রি প্রোফাইল দেখতে ক্লিক করুন">
            <div className="stat-icon-wrap stat-mistris">
              <Briefcase size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">অ্যাক্টিভ মিস্ত্রি</span>
              <span className="stat-value">{stats?.totalMistris ?? mistris.length}</span>
            </div>
          </div>

          <div className="stat-card clickable-stat" onClick={() => setActiveTab('hires')} title="হায়ার ও কল লগ দেখতে ক্লিক করুন">
            <div className="stat-icon-wrap stat-hires">
              <PhoneCall size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">মোট হায়ার ও কল লগ</span>
              <span className="stat-value">{stats?.totalHires ?? hires.length}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrap stat-revenue">
              <TrendingUp size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">সম্ভাব্য সার্ভিস ভলিউম</span>
              <span className="stat-value">
                ৳ {hires.reduce((acc, curr) => acc + (curr.agreedRate || 0), 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="admin-nav-tabs">
          <button
            className={`admin-tab-btn ${activeTab === 'hires' ? 'active' : ''}`}
            onClick={() => setActiveTab('hires')}
          >
            <PhoneCall size={16} />
            <span>কে কাকে হায়ার করলো ({hires.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'mistris' ? 'active' : ''}`}
            onClick={() => setActiveTab('mistris')}
          >
            <Briefcase size={16} />
            <span>মিস্ত্রি প্রোফাইল ({mistris.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} />
            <span>ইউজার অ্যাকাউন্ট ({users.length})</span>
          </button>

          <button className="btn-refresh" onClick={fetchAdminData} title="রিফ্রেশ করুন">
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />
          </button>
        </div>

        {updateMsg && (
          <div className="success-toast">
            <Check size={16} />
            <span>{updateMsg}</span>
          </div>
        )}

        {/* TAB 1: HIRES AUDIT LOG */}
        {activeTab === 'hires' && (
          <div className="tab-pane">
            <div className="table-filter-row">
              <div className="search-box">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="কাস্টমার, মিস্ত্রি নাম বা নম্বর দিয়ে খুঁজুন..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="table-search-input"
                />
              </div>

              <div className="status-filter-select">
                <Filter size={14} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="status-dropdown"
                >
                  <option value="all">সকল স্ট্যাটাস</option>
                  <option value="contacted">Contacted (কল দেওয়া হয়েছে)</option>
                  <option value="confirmed">Confirmed (নিশ্চিত)</option>
                  <option value="completed">Completed (সম্পন্ন)</option>
                  <option value="cancelled">Cancelled (বাতিল)</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>তারিখ ও সময়</th>
                    <th>হায়ারকারী (কাস্টমার)</th>
                    <th>নির্বাচিত মিস্ত্রি</th>
                    <th>ক্যাটাগরি</th>
                    <th>নির্ধারিত তারিখ ও শিফট</th>
                    <th>দৈনিক রেট</th>
                    <th>কাজের এলাকা ও বিবরণ</th>
                    <th>স্ট্যাটাস পরিবর্তন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHires.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-td">
                        কোনো হায়ার রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredHires.map((h) => (
                      <tr key={h._id}>
                        <td className="time-td">
                          {new Date(h.createdAt).toLocaleDateString('bn-BD', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                          <span className="time-sub">
                            {new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td>
                          <div className="person-info">
                            <span className="person-name">{h.customerName}</span>
                            <a href={`tel:${h.customerPhone}`} className="person-phone">
                              📞 {h.customerPhone}
                            </a>
                            {h.customerEmail && <span className="person-email">{h.customerEmail}</span>}
                          </div>
                        </td>
                        <td>
                          <div className="person-info">
                            <span className="person-name">{h.mistriName}</span>
                            <a href={`tel:${h.mistriPhone}`} className="person-phone mistri-phone-color">
                              📞 {h.mistriPhone}
                            </a>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-primary">{h.category}</span>
                        </td>
                        <td>
                          <div className="sched-cell">
                            <span className="sched-date">{h.scheduledDate}</span>
                            <span className="sched-shift">{h.scheduledShift}</span>
                          </div>
                        </td>
                        <td>
                          <span className="price-tag">৳ {h.agreedRate}</span>
                        </td>
                        <td>
                          <div className="location-cell">
                            <span className="loc-name">{h.location}</span>
                            <span className="work-desc" title={h.workDescription}>
                              {h.workDescription}
                            </span>
                          </div>
                        </td>
                        <td>
                          <select
                            value={h.status}
                            onChange={(e) => handleStatusChange(h._id, e.target.value)}
                            className={`status-chip-select status-${h.status}`}
                          >
                            <option value="contacted">📞 Contacted</option>
                            <option value="confirmed">✅ Confirmed</option>
                            <option value="completed">🏆 Completed</option>
                            <option value="cancelled">❌ Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MISTRIS MANAGEMENT */}
        {activeTab === 'mistris' && (
          <div className="tab-pane">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>মিস্ত্রি</th>
                    <th>ক্যাটাগরি</th>
                    <th>মোবাইল নম্বর</th>
                    <th>এলাকা</th>
                    <th>দৈনিক রেট</th>
                    <th>অভিজ্ঞতা</th>
                    <th>মোট হায়ার</th>
                    <th>রেটিং</th>
                    <th>ভেরিফিকেশন স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody>
                  {mistris.map((m) => (
                    <tr key={m._id}>
                      <td>
                        <div className="mistri-td-profile">
                          <img
                            src={m.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}`}
                            alt={m.name}
                            className="mini-avatar"
                          />
                          <span className="person-name">{m.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-primary">{m.category}</span>
                      </td>
                      <td>
                        <a href={`tel:${m.phone}`} className="person-phone">
                          📞 {m.phone}
                        </a>
                      </td>
                      <td>{m.location?.area}, {m.location?.city}</td>
                      <td><span className="price-tag">৳ {m.dailyRate}</span></td>
                      <td>{m.experienceYears} বছর</td>
                      <td><span className="badge badge-outline">{m.totalHires || 0} বার</span></td>
                      <td>★ {m.rating}</td>
                      <td>
                        <button
                          className={`btn-toggle-verify ${m.isVerified ? 'verified' : 'unverified'}`}
                          onClick={() => handleToggleVerify(m._id)}
                        >
                          {m.isVerified ? (
                            <>
                              <CheckCircle size={14} />
                              <span>ভেরিফায়েড</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle size={14} />
                              <span>অননুমোদিত</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USERS LIST */}
        {activeTab === 'users' && (
          <div className="tab-pane">
            <div className="table-filter-row">
              <div className="search-box">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="ইউজারের নাম, ইমেইল বা ফোন নম্বর দিয়ে খুঁজুন..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="table-search-input"
                />
              </div>

              <div className="status-filter-select">
                <Filter size={14} />
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="status-dropdown"
                >
                  <option value="all">সকল ইউজার ({users.length})</option>
                  <option value="customer">কাস্টমার ({users.filter(u => u.role === 'customer').length})</option>
                  <option value="mistri">মিস্ত্রি ({users.filter(u => u.role === 'mistri').length})</option>
                  <option value="admin">অ্যাডমিন ({users.filter(u => u.role === 'admin').length})</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ইউজার প্রোফাইল</th>
                    <th>রোল (Role)</th>
                    <th>মোবাইল নম্বর</th>
                    <th>ইমেইল ঠিকানা</th>
                    <th>অ্যাকাউন্ট খোলার তারিখ ও সময়</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-td">
                        {loading ? 'ডাটা লোড হচ্ছে...' : 'কোনো ইউজার অ্যাকাউন্ট পাওয়া যায়নি।'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div className="user-profile-cell">
                            {u.avatar ? (
                              <img src={u.avatar} alt={u.name} className="mini-avatar" />
                            ) : (
                              <div className="mini-avatar-placeholder">
                                {(u.name || 'U').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="user-profile-meta">
                              <span className="person-name">{u.name}</span>
                              <span className="user-code-id">ID: {u._id ? u._id.slice(-6) : '—'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'badge-primary' : u.role === 'mistri' ? 'badge-success' : 'badge-outline'}`}>
                            {u.role === 'admin' ? '🛡️ ADMIN' : u.role === 'mistri' ? '🔨 MISTRI' : '👤 CUSTOMER'}
                          </span>
                        </td>
                        <td>
                          <a href={`tel:${u.phone}`} className="person-phone">
                            📞 {u.phone}
                          </a>
                        </td>
                        <td className="text-muted">
                          {u.email ? (
                            <a href={`mailto:${u.email}`} className="user-email-link">
                              ✉️ {u.email}
                            </a>
                          ) : (
                            <span className="text-dim">—</span>
                          )}
                        </td>
                        <td className="time-td">
                          {new Date(u.createdAt).toLocaleDateString('bn-BD', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                          <span className="sched-shift">
                            {new Date(u.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .admin-modal-box {
          max-width: 1150px;
          padding: 2rem;
          width: 95%;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-subtle);
          box-shadow: 0 20px 45px -10px rgba(15, 23, 42, 0.15);
        }
        .admin-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        .admin-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #FEF3C7;
          color: #B45309;
          border: 1px solid #FDE68A;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: var(--radius-full);
          margin-bottom: 0.4rem;
        }
        .admin-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .admin-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
          margin-bottom: 1.75rem;
        }
        .stat-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 1.15rem 1.25rem;
          border-radius: var(--radius-lg);
          transition: var(--transition);
        }
        .stat-card:hover {
          border-color: #CBD5E1;
          box-shadow: var(--shadow-subtle);
        }
        .stat-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-hires { background: #EBF7EE; color: var(--brand-primary); }
        .stat-mistris { background: #FEF3C7; color: #D97706; }
        .stat-users { background: #E0F2FE; color: #0284C7; }
        .stat-revenue { background: #F3E8FF; color: #9333EA; }
        .stat-meta {
          display: flex;
          flex-direction: column;
        }
        .stat-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
        }
        .stat-value {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.2;
        }
        .admin-nav-tabs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-bottom: 1px solid var(--border-subtle);
          padding-bottom: 0.75rem;
          margin-bottom: 1.25rem;
        }
        .admin-tab-btn {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.875rem;
          font-weight: 600;
          padding: 0.6rem 1rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .admin-tab-btn:hover {
          color: var(--text-primary);
          background: #F1F5F9;
        }
        .admin-tab-btn.active {
          color: var(--brand-primary);
          background: #EBF7EE;
          font-weight: 700;
        }
        .btn-refresh {
          margin-left: auto;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }
        .btn-refresh:hover {
          color: var(--brand-primary);
          border-color: var(--brand-primary);
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
        .success-toast {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #D1FAE5;
          color: #065F46;
          border: 1px solid #A7F3D0;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.825rem;
          margin-bottom: 1rem;
        }
        .table-filter-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .search-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 0.45rem 0.85rem;
          border-radius: var(--radius-full);
          flex: 1;
          max-width: 380px;
        }
        .table-search-input {
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 0.825rem;
          outline: none;
          width: 100%;
        }
        .status-filter-select {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-full);
        }
        .status-dropdown {
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 0.8rem;
          outline: none;
        }
        .table-responsive {
          overflow-x: auto;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          background: #FFFFFF;
        }
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.825rem;
          text-align: left;
        }
        .admin-table th {
          background: #F8FAFC;
          color: var(--text-muted);
          font-weight: 700;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid var(--border-subtle);
          white-space: nowrap;
        }
        .admin-table td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid var(--border-subtle);
          vertical-align: middle;
        }
        .admin-table tr:hover {
          background: #F8FAFC;
        }
        .empty-td {
          text-align: center;
          padding: 2.5rem;
          color: var(--text-muted);
        }
        .time-td {
          white-space: nowrap;
          color: var(--text-muted);
        }
        .time-sub {
          display: block;
          font-size: 0.725rem;
          color: var(--text-dim);
        }
        .person-info {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .person-name {
          font-weight: 700;
          color: var(--text-primary);
        }
        .person-phone {
          color: var(--brand-primary);
          text-decoration: none;
          font-family: monospace;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .person-phone:hover {
          text-decoration: underline;
        }
        .mistri-phone-color {
          color: #B45309;
        }
        .person-email {
          font-size: 0.725rem;
          color: var(--text-dim);
        }
        .sched-cell {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          white-space: nowrap;
        }
        .sched-date {
          font-weight: 700;
          color: var(--text-primary);
        }
        .sched-shift {
          font-size: 0.725rem;
          color: var(--text-muted);
        }
        .price-tag {
          font-weight: 800;
          color: var(--brand-primary);
          font-size: 0.95rem;
        }
        .location-cell {
          max-width: 170px;
        }
        .loc-name {
          display: block;
          font-weight: 600;
          color: var(--text-primary);
        }
        .work-desc {
          display: block;
          font-size: 0.725rem;
          color: var(--text-dim);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .status-chip-select {
          border-radius: var(--radius-full);
          padding: 0.3rem 0.6rem;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          outline: none;
          border: 1px solid transparent;
        }
        .status-contacted {
          background: #E0F2FE;
          color: #0369A1;
          border-color: #BAE6FD;
        }
        .status-confirmed {
          background: #FEF3C7;
          color: #B45309;
          border-color: #FDE68A;
        }
        .status-completed {
          background: #D1FAE5;
          color: #065F46;
          border-color: #A7F3D0;
        }
        .status-cancelled {
          background: #FEE2E2;
          color: #DC2626;
          border-color: #FECACA;
        }
        .mistri-td-profile {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .mini-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
          border: 1px solid var(--border-subtle);
        }
        .btn-toggle-verify {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.65rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          border: 1px solid transparent;
          transition: var(--transition);
        }
        .btn-toggle-verify.verified {
          background: #D1FAE5;
          color: #065F46;
          border-color: #A7F3D0;
        }
        .btn-toggle-verify.unverified {
          background: #FEE2E2;
          color: #DC2626;
          border-color: #FECACA;
        }
        .admin-error-banner {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          background: #FEF2F2;
          border: 1px solid #FECACA;
          color: #991B1B;
          padding: 0.85rem 1.15rem;
          border-radius: var(--radius-md);
          margin-bottom: 1.25rem;
          font-size: 0.85rem;
        }
        .err-icon {
          color: #DC2626;
          flex-shrink: 0;
        }
        .err-text-col {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          flex: 1;
        }
        .retry-btn {
          font-size: 0.775rem;
          padding: 0.35rem 0.75rem;
          white-space: nowrap;
        }
        .clickable-stat {
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .clickable-stat:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px -3px rgba(0,0,0,0.1);
        }
        .user-profile-cell {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .user-profile-meta {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }
        .user-code-id {
          font-size: 0.7rem;
          font-family: monospace;
          color: var(--text-dim);
        }
        .user-email-link {
          color: var(--text-muted);
          text-decoration: none;
        }
        .user-email-link:hover {
          color: var(--brand-primary);
          text-decoration: underline;
        }
        .mini-avatar-placeholder {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #E2E8F0;
          color: #475569;
          font-weight: 700;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
