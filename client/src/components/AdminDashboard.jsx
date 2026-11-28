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
  Filter,
  Edit,
  Trash2,
  Ban,
  UserCheck,
  Send,
  Phone,
  Lock,
  MapPin,
  Settings,
  Globe,
  Server,
  Bell
} from 'lucide-react';

export default function AdminDashboard({ onClose, user }) {
  const [activeTab, setActiveTab] = useState('waiting'); // 'waiting' | 'hires' | 'mistris' | 'users'
  const [stats, setStats] = useState(null);
  const [hires, setHires] = useState([]);
  const [mistris, setMistris] = useState([]);
  const [users, setUsers] = useState([]);
  const [availabilityPosts, setAvailabilityPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mistriSearchQuery, setMistriSearchQuery] = useState('');

  // Edit Mistri state
  const [editingMistri, setEditingMistri] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // System & API Configuration state (Editable by Super Admin)
  const [configForm, setConfigForm] = useState({
    apiUrl: 'https://mistriq.vercel.app',
    websiteUrl: 'https://mistriq.vercel.app',
    helpline: '01406791944',
    latestAppVersion: '1.0.0',
    apkDownloadUrl: 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk',
    appReleaseNotes: '১০০% ফ্রি সেবা, উন্নত কারিগর ফিড, জিপিএস ট্র্যাকিং ও সরাসরি বুকিং সুবিধা।',
    forceUpdate: true,
  });
  const [savingConfig, setSavingConfig] = useState(false);
  const [broadcastingUpdate, setBroadcastingUpdate] = useState(false);

  const [updateMsg, setUpdateMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('mistri_q_token');
      if (!token) {
        setErrorMsg('সুপার অ্যাডমিন ড্যাশবোর্ড দেখার জন্য অ্যাডমিন একাউন্টে লগইন করুন।');
        setLoading(false);
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, hiresRes, mistrisRes, usersRes, configRes, availRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/hires', { headers }),
        fetch('/api/admin/mistris', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/config', { headers }),
        fetch('/api/admin/availability-posts', { headers }),
      ]);

      if (statsRes.status === 401 || statsRes.status === 403 || usersRes.status === 401 || usersRes.status === 403) {
        setErrorMsg('সুপার অ্যাডমিন পারমিশন পাওয়া যায়নি। নিশ্চিত করুন আপনি অ্যাডমিন একাউন্টে লগইন আছেন।');
        setLoading(false);
        return;
      }

      if (statsRes.ok) setStats(await statsRes.json());
      if (hiresRes.ok) setHires(await hiresRes.json());
      if (mistrisRes.ok) setMistris(await mistrisRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
      if (availRes && availRes.ok) setAvailabilityPosts(await availRes.json());
      if (configRes.ok) {
        const cfg = await configRes.json();
        setConfigForm({
          apiUrl: cfg.apiUrl || 'https://mistriq.vercel.app',
          websiteUrl: cfg.websiteUrl || 'https://mistriq.vercel.app',
          helpline: cfg.helpline || '01406791944',
          latestAppVersion: cfg.latestAppVersion || '1.0.0',
          apkDownloadUrl: cfg.apkDownloadUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk',
          appReleaseNotes: cfg.appReleaseNotes || '১০০% ফ্রি সেবা, উন্নত কারিগর ফিড, জিপিএস ট্র্যাকিং ও সরাসরি বুকিং সুবিধা।',
          forceUpdate: cfg.forceUpdate !== undefined ? cfg.forceUpdate : true,
        });
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setErrorMsg('ডাটা লোড করতে সমস্যা হয়েছে। দয়া করে ইন্টারনেট কানেকশন বা লগইন চেক করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(configForm),
      });
      const data = await res.json();
      if (res.ok) {
        setUpdateMsg('সিস্টেম ও API কনফিগারেশন সফলভাবে আপডেট হয়েছে!');
        setTimeout(() => setUpdateMsg(''), 3000);
      } else {
        alert(data.message || 'কনফিগ আপডেট ব্যর্থ হয়েছে।');
      }
    } catch (err) {
      alert('সার্ভার এরর: কনফিগ আপডেট করা যায়নি।');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleBroadcastAppUpdate = async () => {
    if (!window.confirm(`আপনি কি নিশ্চিত যে সকল মোবাইল ব্যবহারকারীর ফোনে v${configForm.latestAppVersion || '1.0.0'} আপডেট নোটিফিকেশন পাঠাতে চান?`)) return;
    try {
      setBroadcastingUpdate(true);
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch('/api/admin/broadcast-app-update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || 'সকল ব্যবহারকারীর ফোনে পুশ নোটিফিকেশন সফলভাবে পাঠানো হয়েছে!');
      } else {
        alert(data.message || 'নোটিফিকেশন পাঠানো যায়নি।');
      }
    } catch (err) {
      alert('সার্ভার এরর: নোটিফিকেশন পাঠানো যায়নি।');
    } finally {
      setBroadcastingUpdate(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Update Hire Status (Confirm, Reject, In-Progress, etc.)
  const handleStatusChange = async (hireId, newStatus) => {
    try {
      setStatusLoadingId(hireId);
      const token = localStorage.getItem('mistri_q_token');
      let res = await fetch(`/api/admin/hires/${hireId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      // Fallback to general hire route if admin route returns forbidden or not found
      if (!res.ok && res.status !== 400) {
        res = await fetch(`/api/hires/${hireId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        });
      }

      const data = await res.json();
      if (res.ok) {
        const updated = data.hire;
        setHires((prev) =>
          prev.map((h) => (h._id === hireId ? (updated || { ...h, status: newStatus, actionTaken: data.hire?.actionTaken || h.actionTaken }) : h))
        );
        setUpdateMsg(`বুকিং স্ট্যাটাস সফলভাবে "${newStatus}" করা হয়েছে!`);
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        alert(data.message || 'বুকিং স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে।');
      }
    } catch (err) {
      console.error(err);
      alert('সার্ভার সংযোগ সমস্যা। আবার চেষ্টা করুন।');
    } finally {
      setStatusLoadingId(null);
    }
  };

  // Delete Hire
  const handleDeleteHire = async (hireId) => {
    if (!window.confirm('আপনি কি এই বুকিং রেকর্ডটি মুছে ফেলতে চান?')) return;
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/hires/${hireId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHires((prev) => prev.filter((h) => h._id !== hireId));
        setUpdateMsg('বুকিং রেকর্ড সফলভাবে মুছে ফেলা হয়েছে।');
        setTimeout(() => setUpdateMsg(''), 2500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Assign applicant mistri to waiting hire
  const handleAssignApplicant = async (hireId, applicant) => {
    try {
      setStatusLoadingId(hireId);
      const token = localStorage.getItem('mistri_q_token');
      let res = await fetch(`/api/admin/hires/${hireId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: 'confirmed',
          assignedMistriId: applicant.mistri || undefined,
          adminNotes: `Assigned applicant ${applicant.name} (${applicant.phone})`,
        }),
      });

      if (!res.ok) {
        res = await fetch(`/api/hires/${hireId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: 'confirmed',
            assignedMistriId: applicant.mistri || undefined,
            adminNotes: `Assigned applicant ${applicant.name} (${applicant.phone})`,
          }),
        });
      }

      const data = await res.json();
      if (res.ok) {
        setHires((prev) =>
          prev.map((h) => (h._id === hireId ? (data.hire || { ...h, status: 'confirmed' }) : h))
        );
        setUpdateMsg(`আবেদনকারী "${applicant.name}" কে বুকিং কনফার্ম করা হয়েছে!`);
        setTimeout(() => setUpdateMsg(''), 3000);
      } else {
        alert(data.message || 'কারিগর নির্ধারণ করা সম্ভব হয়নি।');
      }
    } catch (err) {
      console.error(err);
      alert('সার্ভার সংযোগ সমস্যা। আবার চেষ্টা করুন।');
    } finally {
      setStatusLoadingId(null);
    }
  };

  // Toggle User Verification (for Client, Sordar, Mistri)
  const handleToggleVerifyUser = async (userId) => {
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/users/${userId}/toggle-verify`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isVerified: data.user.isVerified } : u))
        );
        setUpdateMsg(data.message);
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        alert(data.message || 'ভেরিফিকেশন পরিবর্তন করা যায়নি।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Block User
  const handleToggleBlockUser = async (userId) => {
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/users/${userId}/toggle-block`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isBlocked: data.user.isBlocked } : u))
        );
        setUpdateMsg(data.message);
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        alert(data.message || 'ব্লক পরিবর্তন করা যায়নি।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete User Account
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('সতর্কতা: আপনি কি নিশ্চিত যে এই অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) {
      return;
    }
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
        setMistris((prev) => prev.filter((m) => m.user !== userId && m.user?._id !== userId));
        setUpdateMsg('অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে।');
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        alert(data.message || 'ডিলিট করতে সমস্যা হয়েছে।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Mistri Verification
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
        setUpdateMsg('ভেরিফিকেশন স্ট্যাটাস আপডেট হয়েছে।');
        setTimeout(() => setUpdateMsg(''), 2000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Mistri Profile
  const handleDeleteMistri = async (mistriId) => {
    if (!window.confirm('আপনি কি এই মিস্ত্রি প্রোফাইলটি মুছে ফেলতে চান?')) return;
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/mistris/${mistriId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMistris((prev) => prev.filter((m) => m._id !== mistriId));
        setUpdateMsg('মিস্ত্রি প্রোফাইল সফলভাবে মুছে ফেলা হয়েছে।');
        setTimeout(() => setUpdateMsg(''), 2500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Mistri Availability Post
  const handleDeleteAvailabilityPost = async (postId) => {
    if (!window.confirm('আপনি কি এই কারিগরের ফ্রি কাজের পোস্টটি মুছে ফেলতে চান?')) return;
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/availability-posts/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAvailabilityPosts((prev) => prev.filter((p) => p._id !== postId));
        setUpdateMsg('কাজের পোস্টটি সফলভাবে ডিলিট করা হয়েছে।');
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        const data = await res.json();
        alert(data.message || 'ডিলিট করতে সমস্যা হয়েছে।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Open Edit Mistri Modal
  const handleOpenEditMistri = (m) => {
    setEditingMistri(m);
    setEditFormData({
      name: m.name,
      phone: m.phone,
      category: m.category,
      dailyRate: m.dailyRate,
      hourlyRate: m.hourlyRate || 0,
      experienceYears: m.experienceYears || 1,
      area: m.location?.area || '',
      city: m.location?.city || 'Dhaka',
      skills: (m.skills || []).join(', '),
      bio: m.bio || '',
      rating: m.rating || 4.8,
      isVerified: m.isVerified !== false,
      isAvailable: m.isAvailable !== false,
    });
  };

  // Save Edit Mistri
  const handleSaveEditMistri = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/admin/mistris/${editingMistri._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      });
      const data = await res.json();
      if (res.ok) {
        setMistris((prev) =>
          prev.map((m) => (m._id === editingMistri._id ? data.mistri : m))
        );
        setEditingMistri(null);
        setUpdateMsg('মিস্ত্রির তথ্য সফলভাবে আপডেট হয়েছে!');
        setTimeout(() => setUpdateMsg(''), 2500);
      } else {
        alert(data.message || 'আপডেট করা যায়নি।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered lists
  const waitingHires = hires.filter((h) => h.status === 'waiting');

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

  const filteredMistris = mistris.filter((m) => {
    const q = mistriSearchQuery.toLowerCase().trim();
    return (
      !q ||
      m.name?.toLowerCase().includes(q) ||
      m.phone?.includes(q) ||
      m.category?.toLowerCase().includes(q) ||
      m.location?.area?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content admin-modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="admin-header">
          <div className="header-info">
            <div className="admin-badge">
              <ShieldCheck size={16} />
              <span>SUPER ADMIN: {user?.email || 'Logged In'}</span>
            </div>
            <h2 className="admin-title">Mistri_Q প্ল্যাটফর্ম অডিট ও ম্যানেজমেন্ট সেন্টার</h2>
            <p className="admin-subtitle">
              অপেক্ষমান বুকিং কল ভেরিফিকেশন, ইউজার ব্লক/ডিলিট, মিস্ত্রি প্রোফাইল এডিট ও সকল হায়ার তদারকি
            </p>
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
          <div 
            className={`stat-card clickable-stat ${activeTab === 'waiting' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab('waiting')}
            title="অপেক্ষমান বুকিং দেখতে ক্লিক করুন"
          >
            <div className="stat-icon-wrap stat-waiting">
              <Clock size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">অপেক্ষমান বুকিং (Waiting)</span>
              <span className="stat-value text-amber">{waitingHires.length} টি</span>
            </div>
          </div>

          <div 
            className={`stat-card clickable-stat ${activeTab === 'hires' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab('hires')}
            title="সকল বুকিং দেখতে ক্লিক করুন"
          >
            <div className="stat-icon-wrap stat-hires">
              <PhoneCall size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">মোট বুকিং হিস্ট্রি</span>
              <span className="stat-value">{stats?.totalHires ?? hires.length}</span>
            </div>
          </div>

          <div 
            className={`stat-card clickable-stat ${activeTab === 'mistris' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab('mistris')}
            title="মিস্ত্রি প্রোফাইল দেখতে ক্লিক করুন"
          >
            <div className="stat-icon-wrap stat-mistris">
              <Briefcase size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">কারিগর ও সর্দার</span>
              <span className="stat-value">{stats?.totalMistris ?? mistris.length}</span>
            </div>
          </div>

          <div 
            className={`stat-card clickable-stat ${activeTab === 'users' ? 'active-stat' : ''}`}
            onClick={() => setActiveTab('users')}
            title="ইউজার দেখতে ক্লিক করুন"
          >
            <div className="stat-icon-wrap stat-users">
              <Users size={20} />
            </div>
            <div className="stat-meta">
              <span className="stat-label">মোট নিবন্ধিত একাউন্ট</span>
              <span className="stat-value">{stats?.totalUsers ?? users.length}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="admin-nav-tabs">
          <button
            className={`admin-tab-btn tab-waiting-highlight ${activeTab === 'waiting' ? 'active' : ''}`}
            onClick={() => setActiveTab('waiting')}
          >
            <Clock size={16} />
            <span>অপেক্ষমান তালিকা ({waitingHires.length})</span>
            {waitingHires.length > 0 && <span className="tab-badge-pulse">{waitingHires.length}</span>}
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'hires' ? 'active' : ''}`}
            onClick={() => setActiveTab('hires')}
          >
            <PhoneCall size={16} />
            <span>সকল বুকিং লগ ({hires.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'mistris' ? 'active' : ''}`}
            onClick={() => setActiveTab('mistris')}
          >
            <Briefcase size={16} />
            <span>মিস্ত্রি ও সর্দার ({mistris.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} />
            <span>ইউজার একাউন্ট ({users.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'availability' ? 'active' : ''}`}
            onClick={() => setActiveTab('availability')}
          >
            <TrendingUp size={16} />
            <span>কারিগর কাজের পোস্ট ({availabilityPosts.length})</span>
          </button>

          <button
            className={`admin-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Server size={16} />
            <span>সিস্টেম ও API কনফিগ</span>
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

        {/* TAB 0: WAITING LIST (Requirement 4 & 7) */}
        {activeTab === 'waiting' && (
          <div className="tab-pane">
            <div className="waiting-list-banner">
              <div className="banner-text">
                <h3>🔔 কল দিয়ে কনফার্ম করার অপেক্ষমান বুকিং তালিকা</h3>
                <p>গ্রাহক ও মিস্ত্রির সাথে ফোনে কথা বলে সময় ও রেট চূড়ান্ত করুন এবং "বুকিং কনফার্ম" বাটন চাপুন।</p>
              </div>
            </div>

            {waitingHires.length === 0 ? (
              <div className="empty-waiting-card">
                <CheckCircle size={48} color="#10B981" />
                <h4>কোনো অপেক্ষমান বুকিং বাকি নেই!</h4>
                <p>সকল কাস্টমার বুকিং ইতিমধ্যে ভেরিফাই ও কনফার্ম করা হয়েছে।</p>
              </div>
            ) : (
              <div className="waiting-cards-grid">
                {waitingHires.map((h) => (
                  <div key={h._id} className="waiting-admin-card designer-card">
                    <div className="waiting-card-header">
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="badge badge-primary">{h.category}</span>
                        {h.isUrgent && (
                          <span className="badge" style={{ background: '#FEE2E2', color: '#DC2626', fontWeight: 600 }}>
                            ⚡ জরুরি / আজই
                          </span>
                        )}
                        {h.isTeamRequest && (
                          <span
                            className="badge"
                            style={{
                              background: (h.confirmedWorkersCount || 0) >= (h.requestedTeamSize || 5) ? '#DCFCE7' : '#EDE9FE',
                              color: (h.confirmedWorkersCount || 0) >= (h.requestedTeamSize || 5) ? '#166534' : '#7C3AED',
                              fontWeight: 700,
                            }}
                          >
                            👥 দল/টিম: {h.confirmedWorkersCount || 0} / {h.requestedTeamSize || 5} জন নিশ্চিত
                          </span>
                        )}
                        {h.durationDays > 1 && (
                          <span className="badge" style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 600 }}>
                            📅 {h.durationDays} দিনের কাজ
                          </span>
                        )}
                      </div>
                      <span className="waiting-price-tag">৳ {h.agreedRate}</span>
                    </div>

                    <div className="calling-parties-box">
                      {/* Customer Info */}
                      <div className="party-col customer-col">
                        <span className="party-label">গ্রাহক (Customer):</span>
                        <h4 className="party-name">{h.customerName}</h4>
                        <a href={`tel:${h.customerPhone}`} className="btn-call-action customer-call">
                          <Phone size={14} />
                          <span>কল দিন: {h.customerPhone}</span>
                        </a>
                      </div>

                      <div className="party-divider">⚡</div>

                      {/* Mistri Info */}
                      <div className="party-col mistri-col">
                        <span className="party-label">নির্ধারিত কারিগর (Mistri):</span>
                        <h4 className="party-name">{h.mistriName}</h4>
                        <a href={`tel:${h.mistriPhone}`} className="btn-call-action mistri-call">
                          <Phone size={14} />
                          <span>কল দিন: {h.mistriPhone}</span>
                        </a>
                      </div>
                    </div>

                    <div className="waiting-job-details">
                      <div className="detail-item">
                        <MapPin size={13} />
                        <span>স্থান: {h.location}</span>
                      </div>
                      <div className="detail-item">
                        <Calendar size={13} />
                        <span>
                          তারিখ: {h.scheduledDate}
                          {h.durationDays > 1 ? ` থেকে ${h.endDate || h.scheduledDate} (${h.durationDays} দিন)` : ''} ({h.scheduledShift})
                        </span>
                      </div>
                      <div className="detail-item full-desc">
                        <span>বিবরণ: {h.workDescription}</span>
                      </div>
                      {h.assignedMistris && h.assignedMistris.length > 0 && (
                        <div style={{ width: '100%', marginTop: '8px', padding: '6px 10px', background: '#F0FDF4', borderRadius: '6px', border: '1px solid #BBF7D0' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>
                            ✅ ইতিমধ্যে নিশ্চিত কারিগর ({h.assignedMistris.length} জন):
                          </span>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                            {h.assignedMistris.map((am, i) => (
                              <span key={i} style={{ fontSize: '11px', background: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', border: '1px solid #86EFAC', color: '#15803D' }}>
                                {am.name} {am.phone ? `(📞 ${am.phone})` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* APPLICANT MISTRIS (Requirement 7) */}
                    {h.applicants && h.applicants.length > 0 && (
                      <div className="applicants-admin-block">
                        <div className="applicants-title">
                          <Award size={14} />
                          <span>আবেদনকারী কারিগরগণ ({h.applicants.length} জন):</span>
                        </div>
                        <div className="applicants-list">
                          {h.applicants.map((a, idx) => {
                            const isAlreadyAssigned =
                              (h.mistri && (h.mistri._id || h.mistri).toString() === (a.mistri?._id || a.mistri || '').toString()) ||
                              (h.mistriPhone && a.phone && h.mistriPhone === a.phone) ||
                              (h.assignedMistris && h.assignedMistris.some((am) =>
                                (am.mistri && (am.mistri._id || am.mistri).toString() === (a.mistri?._id || a.mistri || '').toString()) ||
                                (am.phone && a.phone && am.phone === a.phone) ||
                                (am.name && a.name && am.name.trim() === a.name.trim())
                              ));

                            return (
                              <div key={idx} className="applicant-item-row">
                                <div>
                                  <span className="app-name">{a.name}</span>
                                  <a href={`tel:${a.phone}`} className="app-phone">📞 {a.phone}</a>
                                  {a.note && <p className="app-note">"{a.note}"</p>}
                                </div>
                                {isAlreadyAssigned ? (
                                  <span
                                    className="badge"
                                    style={{
                                      background: '#DCFCE7',
                                      color: '#166534',
                                      fontWeight: 700,
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      fontSize: '11px',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                    }}
                                  >
                                    ✅ নির্বাচিত (Booked)
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-xs"
                                    onClick={() => handleAssignApplicant(h._id, a)}
                                  >
                                    {h.isTeamRequest ? `টিমে যুক্ত করুন (${h.confirmedWorkersCount || 0}/${h.requestedTeamSize || 1})` : 'এনাকে কনফার্ম করুন'}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="waiting-card-actions">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={statusLoadingId === h._id}
                        onClick={() => handleStatusChange(h._id, 'confirmed')}
                      >
                        <Check size={14} />
                        <span>{statusLoadingId === h._id ? 'কনফার্ম হচ্ছে...' : 'বুকিং কনফার্ম করুন (Booking Confirm)'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={statusLoadingId === h._id}
                        onClick={() => handleStatusChange(h._id, 'not_approved')}
                      >
                        <X size={14} />
                        <span>বাতিল করুন (Not Approved)</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={statusLoadingId === h._id}
                        onClick={() => handleDeleteHire(h._id)}
                        title="রেকর্ড মুছে ফেলুন"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: ALL HIRES */}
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
                  <option value="waiting">⏳ Waiting (অপেক্ষমান)</option>
                  <option value="confirmed">✅ Confirmed (নিশ্চিত)</option>
                  <option value="completed">🏆 Completed (সম্পন্ন)</option>
                  <option value="rejected">❌ Rejected (বাতিলকৃত)</option>
                  <option value="not_approved">⚠️ Not Approved (সময় উত্তীর্ণ)</option>
                  <option value="cancelled">Cancelled (গ্রাহক কর্তৃক বাতিল)</option>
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
                    <th>তারিখ ও শিফট</th>
                    <th>দৈনিক রেট</th>
                    <th>কাজের বিবরণ</th>
                    <th>স্ট্যাটাস</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHires.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="empty-td">
                        কোনো হায়ার রেকর্ড পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredHires.map((h) => (
                      <tr key={h._id}>
                        <td className="time-td">
                          {h.createdAt
                            ? new Date(h.createdAt).toLocaleDateString('bn-BD', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td>
                          <div className="person-info">
                            <span className="person-name">{h.customerName}</span>
                            <a href={`tel:${h.customerPhone}`} className="person-phone">
                              📞 {h.customerPhone}
                            </a>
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
                            <option value="waiting">⏳ Waiting</option>
                            <option value="confirmed">✅ Confirmed</option>
                            <option value="completed">🏆 Completed</option>
                            <option value="rejected">❌ Rejected</option>
                            <option value="not_approved">⚠️ Not Approved</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          {h.status === 'completed' && h.completionRating && (
                            <div style={{ fontSize: '11px', color: '#D97706', marginTop: '4px', fontWeight: 600 }}>
                              ⭐ {h.completionRating}/5
                              {h.completionReview ? ` "${h.completionReview.slice(0, 20)}..."` : ''}
                            </div>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-icon-danger"
                            onClick={() => handleDeleteHire(h._id)}
                            title="বুকিং মুছুন"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MISTRIS MANAGEMENT (Edit & Delete options) */}
        {activeTab === 'mistris' && (
          <div className="tab-pane">
            <div className="table-filter-row">
              <div className="search-box">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="মিস্ত্রি নাম, ফোন বা ক্যাটাগরি দিয়ে খুঁজুন..."
                  value={mistriSearchQuery}
                  onChange={(e) => setMistriSearchQuery(e.target.value)}
                  className="table-search-input"
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>মিস্ত্রি প্রোফাইল</th>
                    <th>ক্যাটাগরি</th>
                    <th>মোবাইল নম্বর</th>
                    <th>এলাকা</th>
                    <th>দৈনিক রেট</th>
                    <th>অভিজ্ঞতা</th>
                    <th>রেটিং</th>
                    <th>ভেরিফিকেশন</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMistris.map((m) => (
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
                      <td>★ {m.rating}</td>
                      <td>
                        <button
                          className={`btn-toggle-verify ${m.isVerified && m.nidNumber ? 'verified' : 'unverified'}`}
                          onClick={() => {
                            if (!m.isVerified && (!m.nidNumber || !m.nidNumber.trim())) {
                              alert('সতর্কতা: এই কারিগরের কোনো NID নম্বর জমা নেই। NID ছাড়া ভেরিফাই করা সম্ভব নয়।');
                              return;
                            }
                            handleToggleVerify(m._id);
                          }}
                          style={{
                            cursor: !m.nidNumber && !m.isVerified ? 'not-allowed' : 'pointer',
                            opacity: !m.nidNumber && !m.isVerified ? 0.65 : 1,
                          }}
                          title={!m.nidNumber ? 'NID নেই - ভেরিফাই করা যাবে না' : undefined}
                        >
                          {m.isVerified && m.nidNumber ? (
                            <>
                              <CheckCircle size={14} />
                              <span>ভেরিফায়েড ✅</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle size={14} />
                              <span>{m.nidNumber ? 'NID পেন্ডিং' : 'অযাচাইকৃত (NID নেই)'}</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td>
                        <div className="admin-actions-cell">
                          <button
                            type="button"
                            className="btn-action-edit"
                            onClick={() => handleOpenEditMistri(m)}
                            title="মিস্ত্রি প্রোফাইল সম্পাদনা করুন"
                          >
                            <Edit size={14} />
                            <span>এডিট</span>
                          </button>
                          <button
                            type="button"
                            className="btn-action-delete"
                            onClick={() => handleDeleteMistri(m._id)}
                            title="মিস্ত্রি প্রোফাইল মুছে ফেলুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USERS LIST (Block & Delete options - Requirement 2) */}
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
                  <option value="all">সকল রোল ({users.length})</option>
                  <option value="customer">কাস্টমার ({users.filter(u => u.role === 'customer').length})</option>
                  <option value="mistri">মিস্ত্রি ({users.filter(u => u.role === 'mistri').length})</option>
                  <option value="agent">সর্দার / এজেন্ট ({users.filter(u => u.role === 'agent').length})</option>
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
                    <th>NID ভেরিফিকেশন</th>
                    <th>অ্যাকাউন্ট স্ট্যাটাস</th>
                    <th>নিবন্ধন তারিখ</th>
                    <th>অ্যাকশন (Verify / Block / Delete)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-td">
                        {loading ? 'ডাটা লোড হচ্ছে...' : 'কোনো ইউজার অ্যাকাউন্ট পাওয়া যায়নি।'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u._id} className={u.isBlocked ? 'row-blocked' : ''}>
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
                          <span className={`badge ${u.role === 'admin' ? 'badge-primary' : u.role === 'agent' ? 'badge-warning' : u.role === 'mistri' ? 'badge-success' : 'badge-outline'}`}>
                            {u.role === 'admin' ? '🛡️ ADMIN' : u.role === 'agent' ? '🏢 AGENT' : u.role === 'mistri' ? '🔨 MISTRI' : '👤 CUSTOMER'}
                          </span>
                        </td>
                        <td>
                          <a href={`tel:${u.phone}`} className="person-phone">
                            📞 {u.phone}
                          </a>
                        </td>
                        <td className="text-muted">
                          {u.email && !u.email.includes('@mistriq.') ? (
                            <a href={`mailto:${u.email}`} className="user-email-link">
                              ✉️ {u.email}
                            </a>
                          ) : (
                            <span className="text-dim">ইমেইল নেই</span>
                          )}
                        </td>
                        <td>
                          {u.isVerified && Boolean(u.nidNumber && u.nidNumber.trim()) ? (
                            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <CheckCircle size={12} />
                              <span>ভেরিফাইড ✅</span>
                            </span>
                          ) : (u.nidNumber && u.nidNumber.trim()) ? (
                            <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <ShieldCheck size={12} />
                              <span>NID জমা আছে</span>
                            </span>
                          ) : (
                            <span className="text-dim">অযাচাইকৃত (NID নেই)</span>
                          )}
                          {u.nidNumber && (
                            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>
                              NID: {u.nidNumber}
                            </div>
                          )}
                          {(u.nidFrontImage || u.nidBackImage) && (
                            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                              {u.nidFrontImage && (
                                <a href={u.nidFrontImage} target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem', color: '#059669', textDecoration: 'underline' }}>
                                  সামনে ↗
                                </a>
                              )}
                              {u.nidBackImage && (
                                <a href={u.nidBackImage} target="_blank" rel="noreferrer" style={{ fontSize: '0.7rem', color: '#059669', textDecoration: 'underline' }}>
                                  পেছনে ↗
                                </a>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          {u.isBlocked ? (
                            <span className="status-blocked-chip">
                              <Ban size={12} />
                              <span>ব্লকড (Blocked)</span>
                            </span>
                          ) : (
                            <span className="status-active-chip">
                              <CheckCircle size={12} />
                              <span>সক্রিয় (Active)</span>
                            </span>
                          )}
                        </td>
                        <td className="time-td">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString('bn-BD', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td>
                          <div className="admin-actions-cell">
                            {u.role !== 'admin' && (
                              <>
                                <button
                                  type="button"
                                  className={`btn-action-verify ${u.isVerified && u.nidNumber ? 'is-verified' : ''}`}
                                  onClick={() => {
                                    if (!u.isVerified && (!u.nidNumber || !u.nidNumber.trim())) {
                                      alert('সতর্কতা: এই অ্যাকাউন্টের কোনো NID নম্বর জমা নেই। NID নম্বর ছাড়া অ্যাকাউন্ট ভেরিফাই করা সম্ভব নয়।');
                                      return;
                                    }
                                    handleToggleVerifyUser(u._id);
                                  }}
                                  title={!u.nidNumber ? 'NID নেই - ভেরিফাই করা যাবে না' : u.isVerified ? 'ভেরিফিকেশন প্রত্যাহার করুন' : 'NID অনুমোদন ও ভেরিফাই করুন'}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '4px 8px',
                                    borderRadius: 6,
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    border: '1px solid',
                                    cursor: !u.nidNumber && !u.isVerified ? 'not-allowed' : 'pointer',
                                    opacity: !u.nidNumber && !u.isVerified ? 0.6 : 1,
                                    backgroundColor: u.isVerified && u.nidNumber ? '#dcfce7' : '#f1f5f9',
                                    color: u.isVerified && u.nidNumber ? '#15803d' : '#475569',
                                    borderColor: u.isVerified && u.nidNumber ? '#86efac' : '#cbd5e1',
                                  }}
                                >
                                  <ShieldCheck size={13} />
                                  <span>{u.isVerified && u.nidNumber ? 'ভেরিফাইড' : 'ভেরিফাই'}</span>
                                </button>
                                <button
                                  type="button"
                                  className={`btn-action-block ${u.isBlocked ? 'is-blocked' : ''}`}
                                  onClick={() => handleToggleBlockUser(u._id)}
                                  title={u.isBlocked ? 'অ্যাকাউন্ট আনব্লক করুন' : 'অ্যাকাউন্ট সাময়িক ব্লক করুন'}
                                >
                                  {u.isBlocked ? <UserCheck size={14} /> : <Ban size={14} />}
                                  <span>{u.isBlocked ? 'আনব্লক' : 'ব্লক'}</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn-action-delete"
                                  onClick={() => handleDeleteUser(u._id)}
                                  title="অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলুন"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: MISTRI AVAILABILITY POSTS */}
        {activeTab === 'availability' && (
          <div className="tab-pane">
            <div className="waiting-list-banner">
              <div className="banner-text">
                <h3>📢 কারিগর ও সর্দারদের কাজের পোস্ট তালিকা</h3>
                <p>মিস্ত্রিরা যে তারিখে ফ্রি আছেন বা কাজের সন্ধান দিচ্ছেন তা সরাসরি দেখা ও অপ্রয়োজনীয় পোস্ট মুছে ফেলার ক্ষমতা</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>কারিগর / সর্দার</th>
                    <th>পেশা / ক্যাটাগরি</th>
                    <th>এলাকা</th>
                    <th>তারিখ ও শিফট</th>
                    <th>দৈনিক রেট</th>
                    <th>রেটিং</th>
                    <th>নোট / বার্তা</th>
                    <th>স্ট্যাটাস</th>
                    <th>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {availabilityPosts.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-5">
                        <div className="empty-state">
                          <CheckCircle size={36} className="text-emerald" />
                          <p>বর্তমানে কোনো কারিগরের সক্রিয় কাজের পোস্ট নেই।</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    availabilityPosts.map((post) => (
                      <tr key={post._id}>
                        <td>
                          <div className="user-cell">
                            <strong>{post.mistriName || post.mistri?.name || 'অজ্ঞাত'}</strong>
                            <span className="user-role-tag">
                              {post.isSordar ? `টিম সর্দার (${post.teamSize || 1} জন)` : 'একক মিস্ত্রি'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="badge-category">{post.category}</span>
                        </td>
                        <td>{post.area}</td>
                        <td>
                          <strong>{post.date}</strong>
                          <div className="text-muted text-xs">{post.shift}</div>
                        </td>
                        <td>
                          {post.dailyRate ? `৳${post.dailyRate}` : 'আলোচনা সাপেক্ষে'}
                        </td>
                        <td>
                          ⭐ {post.rating?.toFixed(1) || '5.0'} ({post.reviewsCount || 0})
                        </td>
                        <td>
                          <div style={{ maxWidth: 200, fontSize: '0.8rem' }}>{post.note || '—'}</div>
                        </td>
                        <td>
                          <span className={`status-pill status-${post.status || 'active'}`}>
                            {post.status === 'active' ? 'সক্রিয়' : post.status === 'booked' ? 'বুকড' : 'বাতিল'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-action-delete"
                            onClick={() => handleDeleteAvailabilityPost(post._id)}
                            title="পোস্টটি স্থায়ীভাবে ডিলিট করুন"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM & API SETTINGS */}
        {activeTab === 'settings' && (
          <div className="tab-pane settings-pane">
            <div className="admin-settings-box">
              <div className="settings-hero">
                <div className="settings-hero-icon">
                  <Server size={28} />
                </div>
                <div>
                  <h3 className="settings-hero-title">সেন্ট্রাল সিস্টেম ও লাইভ API কনফিগারেশন</h3>
                  <p className="settings-hero-sub">
                    ভবিষ্যতে ওয়েবসাইট ডোমেইন, API বা ল্যান্ডিং পেজ পরিবর্তন হলে এখান থেকে সরাসরি আপডেট করুন।
                  </p>
                </div>
              </div>

              {/* Editable Configuration Form */}
              <form onSubmit={handleSaveConfig} className="settings-form-wrapper">
                <div className="settings-edit-grid">
                  <div className="form-group">
                    <label className="settings-form-label">
                      <Globe size={15} className="text-emerald" />
                      <span>লাইভ ব্যাকএন্ড API URL *</span>
                    </label>
                    <input
                      type="url"
                      required
                      value={configForm.apiUrl}
                      onChange={(e) => setConfigForm({ ...configForm, apiUrl: e.target.value })}
                      placeholder="https://mistriq.vercel.app"
                      className="form-control"
                    />
                    <span className="field-hint">
                      মোবাইল অ্যাপ ও ওয়েবসাইট এই ডোমেইনের ব্যাকএন্ড API-এর সাথে কানেক্ট করে।
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="settings-form-label">
                      <Globe size={15} className="text-emerald" />
                      <span>অফিসিয়াল ওয়েবসাইট / ল্যান্ডিং পেজ URL *</span>
                    </label>
                    <input
                      type="url"
                      required
                      value={configForm.websiteUrl}
                      onChange={(e) => setConfigForm({ ...configForm, websiteUrl: e.target.value })}
                      placeholder="https://mistriq.vercel.app"
                      className="form-control"
                    />
                    <span className="field-hint">
                      গ্রাহকদের জন্য নির্ধারিত মূল ওয়েবসাইট লিঙ্ক।
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="settings-form-label">
                      <PhoneCall size={15} className="text-emerald" />
                      <span>সেন্ট্রাল অ্যাডমিন হেল্পলাইন / হটলাইন নম্বর *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={configForm.helpline}
                      onChange={(e) => setConfigForm({ ...configForm, helpline: e.target.value })}
                      placeholder="01406791944"
                      className="form-control"
                    />
                    <span className="field-hint">
                      বুকিং ও কাস্টমার সহায়তার জন্য অ্যাপ ও ওয়েবসাইটে প্রদর্শিত নম্বর।
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="settings-form-label">
                      <Server size={15} className="text-emerald" />
                      <span>সর্বশেষ মোবাইল অ্যাপ ভার্সন (Latest App Version) *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={configForm.latestAppVersion || '1.0.0'}
                      onChange={(e) => setConfigForm({ ...configForm, latestAppVersion: e.target.value })}
                      placeholder="1.0.0"
                      className="form-control"
                    />
                    <span className="field-hint">
                      মোবাইল অ্যাপ ব্যবহারকারীদের সাথে এই ভার্সন তুলনা করা হবে। নতুন ভার্সন দিলে অ্যাপে আপডেট নোটিফিকেশন যাবে।
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="settings-form-label">
                      <Globe size={15} className="text-emerald" />
                      <span>APK ডাউনলোড / ল্যান্ডিং পেজ URL *</span>
                    </label>
                    <input
                      type="url"
                      required
                      value={configForm.apkDownloadUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk'}
                      onChange={(e) => setConfigForm({ ...configForm, apkDownloadUrl: e.target.value })}
                      placeholder="https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk"
                      className="form-control"
                    />
                    <span className="field-hint">
                      অ্যাপের ভেতরে "আপডেট ডাউনলোড" চাপলে এই ল্যান্ডিং পেজ বা সরাসরি APK লিংকে নিয়ে যাবে।
                    </span>
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="settings-form-label">
                      <span>অ্যাপ রিলিজ নোটস (Release Notes)</span>
                    </label>
                    <input
                      type="text"
                      value={configForm.appReleaseNotes || ''}
                      onChange={(e) => setConfigForm({ ...configForm, appReleaseNotes: e.target.value })}
                      placeholder="নতুন ফিচারের বিবরণ..."
                      className="form-control"
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="forceUpdateCheck"
                      checked={Boolean(configForm.forceUpdate)}
                      onChange={(e) => setConfigForm({ ...configForm, forceUpdate: e.target.checked })}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <label htmlFor="forceUpdateCheck" style={{ cursor: 'pointer', fontWeight: 600, color: '#0f172a', fontSize: '13.5px' }}>
                      🚨 জরুরি আপডেট বাধ্যতামূলক করুন (Force Update) — ইউজার নতুন ভার্সন আপডেট না করা পর্যন্ত অ্যাপ ব্যবহার করতে পারবে না
                    </label>
                  </div>
                </div>

                <div className="settings-action-row" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-save-config"
                    disabled={savingConfig}
                  >
                    {savingConfig ? (
                      <RefreshCw size={16} className="spinning" />
                    ) : (
                      <Check size={16} />
                    )}
                    <span>{savingConfig ? 'সংরক্ষণ হচ্ছে...' : 'API ও সিস্টেম কনফিগারেশন আপডেট করুন'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0.65rem 1.25rem',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      background: '#ecfdf5',
                      color: '#065f46',
                      border: '1.5px solid #a7f3d0',
                      cursor: 'pointer'
                    }}
                    onClick={handleBroadcastAppUpdate}
                    disabled={broadcastingUpdate}
                  >
                    {broadcastingUpdate ? (
                      <RefreshCw size={16} className="spinning" />
                    ) : (
                      <Bell size={16} />
                    )}
                    <span>{broadcastingUpdate ? 'নোটিফিকেশন পাঠানো হচ্ছে...' : '📢 সব ফোনে আপডেট নোটিফিকেশন পাঠান'}</span>
                  </button>
                </div>
              </form>

              {/* Status Overview Cards */}
              <div className="settings-items-grid" style={{ marginTop: '1.5rem' }}>
                <div className="setting-card">
                  <div className="setting-card-header">
                    <CheckCircle size={18} className="text-emerald" />
                    <h4>ডাটাবেস কানেকশন স্ট্যাটাস</h4>
                  </div>
                  <div className="setting-code-badge">MongoDB Atlas (Live Cloud)</div>
                  <p className="setting-card-desc">
                    সকল বুকিং, ইউজার একাউন্ট এবং মিস্ত্রি প্রোফাইল রিয়েল-টাইমে এই ক্লাউড ডাটাবেসে সংরক্ষিত হয়।
                  </p>
                  <div className="status-indicator-tag active">
                    <CheckCircle size={13} />
                    <span>কানেক্টেড ও সুরক্ষিত</span>
                  </div>
                </div>

                <div className="setting-card">
                  <div className="setting-card-header">
                    <ShieldCheck size={18} className="text-emerald" />
                    <h4>মোবাইল অ্যাপ সিঙ্কিং</h4>
                  </div>
                  <div className="setting-code-badge">Mistri_Q App v1.0.0</div>
                  <p className="setting-card-desc">
                    অ্যাপ ব্যবহারকারীদের আর কোনো ম্যানুয়াল কনফিগ বা সার্ভার সেট করতে হবে না; সেন্ট্রাল ডাটাবেস থেকে পরিচালিত।
                  </p>
                  <div className="status-indicator-tag active">
                    <CheckCircle size={13} />
                    <span>অটো-সিঙ্কড মোড</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EDIT MISTRI MODAL POPUP */}
        {editingMistri && (
          <div className="admin-submodal-overlay" onClick={() => setEditingMistri(null)}>
            <div className="admin-submodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="submodal-header">
                <h3>মিস্ত্রি তথ্য সম্পাদনা: {editingMistri.name}</h3>
                <button className="btn-close" onClick={() => setEditingMistri(null)}><X size={18} /></button>
              </div>

              <form onSubmit={handleSaveEditMistri} className="submodal-form">
                <div className="submodal-grid">
                  <div className="form-group">
                    <label>নাম *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      required
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>ক্যাটাগরি</label>
                    <input
                      type="text"
                      value={editFormData.category}
                      onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>দৈনিক পারিশ্রমিক (টাকা)</label>
                    <input
                      type="number"
                      value={editFormData.dailyRate}
                      onChange={(e) => setEditFormData({ ...editFormData, dailyRate: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>কাজের এলাকা</label>
                    <input
                      type="text"
                      value={editFormData.area}
                      onChange={(e) => setEditFormData({ ...editFormData, area: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label>অভিজ্ঞতা (বছর)</label>
                    <input
                      type="number"
                      value={editFormData.experienceYears}
                      onChange={(e) => setEditFormData({ ...editFormData, experienceYears: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>দক্ষতা সমূহ (কমা দিয়ে লিখুন)</label>
                    <input
                      type="text"
                      value={editFormData.skills}
                      onChange={(e) => setEditFormData({ ...editFormData, skills: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>বায়ো / কাজের বিবরণ</label>
                    <textarea
                      rows="2"
                      value={editFormData.bio}
                      onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                      className="form-control"
                    ></textarea>
                  </div>
                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={editFormData.isVerified}
                        onChange={(e) => setEditFormData({ ...editFormData, isVerified: e.target.checked })}
                      />
                      <span>ভেরিফায়েড কারিগর</span>
                    </label>
                  </div>
                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={editFormData.isAvailable}
                        onChange={(e) => setEditFormData({ ...editFormData, isAvailable: e.target.checked })}
                      />
                      <span>কাজের জন্য প্রস্তুত (Available)</span>
                    </label>
                  </div>
                </div>

                <div className="submodal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingMistri(null)}>বাতিল</button>
                  <button type="submit" className="btn btn-primary">সংরক্ষণ করুন</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>

      <style>{`
        .admin-modal-box {
          max-width: 1200px;
          width: 100%;
          box-sizing: border-box;
          max-height: 92vh;
          overflow-y: auto;
          padding: 2rem;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
        }
        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }
        .admin-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.3rem 0.75rem;
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid #FDE68A;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 0.4rem;
        }
        .admin-title {
          font-size: 1.45rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .admin-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .stat-card {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 1rem 1.25rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          transition: var(--transition);
        }
        .stat-card:hover, .clickable-stat:hover {
          border-color: #CBD5E1;
          transform: translateY(-1px);
          cursor: pointer;
        }
        .active-stat {
          border-color: var(--brand-primary) !important;
          background: #ECFDF5 !important;
        }
        .stat-icon-wrap {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-waiting { background: #FEF3C7; color: #D97706; }
        .stat-hires { background: #EFF6FF; color: #2563EB; }
        .stat-mistris { background: #ECFDF5; color: #059669; }
        .stat-users { background: #F3E8FF; color: #9333EA; }
        .text-amber { color: #D97706; font-weight: 800; }
        .stat-meta {
          display: flex;
          flex-direction: column;
        }
        .stat-label {
          font-size: 0.775rem;
          color: var(--text-muted);
        }
        .stat-value {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .admin-nav-tabs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-subtle);
          padding-bottom: 0.75rem;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          width: 100%;
          flex-wrap: nowrap;
        }
        .admin-tab-btn {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.55rem 1rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-muted);
          background: transparent;
          border: 1px solid transparent;
          cursor: pointer;
          transition: var(--transition);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .admin-tab-btn:hover {
          background: #F1F5F9;
        }
        .admin-tab-btn.active {
          background: #FFFFFF;
          color: var(--brand-primary);
          border-color: var(--border-subtle);
          box-shadow: var(--shadow-sm);
        }
        .tab-waiting-highlight {
          color: #B45309;
        }
        .tab-badge-pulse {
          background: #EF4444;
          color: #FFFFFF;
          font-size: 0.7rem;
          padding: 0.1rem 0.45rem;
          border-radius: var(--radius-full);
          font-weight: 800;
        }
        .btn-refresh {
          margin-left: auto;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 0.5rem;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .success-toast {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #ECFDF5;
          color: #065F46;
          border: 1px solid #A7F3D0;
          padding: 0.65rem 1rem;
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
          font-size: 0.875rem;
          font-weight: 600;
        }
        /* Waiting Cards Grid */
        .waiting-list-banner {
          background: #FFFBEB;
          border: 1px solid #FDE68A;
          border-radius: var(--radius-lg);
          padding: 1rem 1.25rem;
          margin-bottom: 1.25rem;
        }
        .waiting-list-banner h3 {
          margin: 0 0 0.25rem 0;
          font-size: 1.05rem;
          color: #92400E;
        }
        .waiting-list-banner p {
          margin: 0;
          font-size: 0.85rem;
          color: #78350F;
        }
        .waiting-cards-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }
        .waiting-admin-card {
          padding: 1.25rem;
          background: #FFFFFF;
          border: 1.5px solid #FDE68A;
          border-radius: var(--radius-xl);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .waiting-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .waiting-price-tag {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--brand-primary);
        }
        .calling-parties-box {
          display: flex;
          align-items: center;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 0.85rem;
          gap: 0.75rem;
        }
        .party-col {
          flex: 1;
        }
        .party-label {
          font-size: 0.725rem;
          color: var(--text-muted);
          font-weight: 600;
        }
        .party-name {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0.15rem 0 0.45rem 0;
        }
        .btn-call-action {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.35rem 0.65rem;
          border-radius: var(--radius-md);
          text-decoration: none;
        }
        .customer-call {
          background: #EFF6FF;
          color: #1D4ED8;
          border: 1px solid #BFDBFE;
        }
        .mistri-call {
          background: #ECFDF5;
          color: #047857;
          border: 1px solid #A7F3D0;
        }
        .waiting-job-details {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          font-size: 0.825rem;
          color: var(--text-muted);
        }
        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .full-desc {
          background: #F1F5F9;
          padding: 0.4rem 0.65rem;
          border-radius: var(--radius-sm);
          color: var(--text-primary);
        }
        .applicants-admin-block {
          background: #FEF3C7;
          border: 1px solid #FDE68A;
          border-radius: var(--radius-md);
          padding: 0.75rem;
        }
        .applicants-title {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: #92400E;
          margin-bottom: 0.5rem;
        }
        .applicants-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .applicant-item-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #FFFFFF;
          padding: 0.45rem 0.65rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
        }
        .app-name { font-weight: 700; color: var(--text-primary); margin-right: 0.5rem; }
        .app-phone { color: #047857; text-decoration: none; font-weight: 600; }
        .app-note { margin: 0.2rem 0 0 0; font-size: 0.75rem; color: var(--text-muted); }
        .waiting-card-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: auto;
          padding-top: 0.5rem;
          border-top: 1px solid var(--border-subtle);
        }
        .empty-waiting-card {
          text-align: center;
          padding: 3rem;
          color: var(--text-muted);
        }
        .empty-waiting-card h4 {
          margin: 0.75rem 0 0.25rem 0;
          font-size: 1.15rem;
          color: var(--text-primary);
        }
        /* Tables */
        .table-filter-row {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.25rem;
        }
        .search-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 0.55rem 0.85rem;
          border-radius: var(--radius-md);
          flex: 1;
        }
        .table-search-input {
          border: none;
          background: transparent;
          outline: none;
          width: 100%;
          font-size: 0.875rem;
        }
        .table-responsive {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          background: #FFFFFF;
          margin-bottom: 1.5rem;
        }
        .admin-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          font-size: 0.875rem;
        }
        .admin-table th {
          text-align: left;
          padding: 0.75rem 0.85rem;
          background: #F8FAFC;
          border-bottom: 1px solid var(--border-subtle);
          color: var(--text-muted);
          font-size: 0.775rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .admin-table td {
          padding: 0.85rem;
          border-bottom: 1px solid var(--border-subtle);
          vertical-align: middle;
        }
        .mini-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
        }
        .mini-avatar-placeholder {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #E2E8F0;
          color: #475569;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }
        .user-profile-cell, .mistri-td-profile {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .person-name { font-weight: 700; color: var(--text-primary); }
        .person-phone { color: #059669; text-decoration: none; font-weight: 600; }
        .admin-actions-cell {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .btn-action-edit {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          background: #F1F5F9;
          border: 1px solid var(--border-subtle);
          padding: 0.35rem 0.65rem;
          border-radius: var(--radius-md);
          font-size: 0.775rem;
          font-weight: 600;
          cursor: pointer;
        }
        .btn-action-edit:hover { background: #E2E8F0; }
        .btn-action-delete, .btn-icon-danger {
          background: #FEF2F2;
          color: #DC2626;
          border: 1px solid #FECDD3;
          padding: 0.35rem 0.55rem;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .btn-action-delete:hover { background: #FEE2E2; }
        .btn-action-block {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          background: #FFFBEB;
          color: #D97706;
          border: 1px solid #FDE68A;
          padding: 0.35rem 0.65rem;
          border-radius: var(--radius-md);
          font-size: 0.775rem;
          font-weight: 600;
          cursor: pointer;
        }
        .btn-action-block.is-blocked {
          background: #ECFDF5;
          color: #059669;
          border-color: #A7F3D0;
        }
        .status-blocked-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.25rem 0.65rem;
          background: #FEF2F2;
          color: #DC2626;
          border-radius: var(--radius-full);
          font-size: 0.775rem;
          font-weight: 700;
        }
        .status-active-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.25rem 0.65rem;
          background: #ECFDF5;
          color: #059669;
          border-radius: var(--radius-full);
          font-size: 0.775rem;
          font-weight: 700;
        }
        .btn-toggle-verify {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.65rem;
          border-radius: var(--radius-full);
          font-size: 0.775rem;
          font-weight: 600;
          cursor: pointer;
          border: none;
        }
        .btn-toggle-verify.verified { background: #ECFDF5; color: #059669; }
        .btn-toggle-verify.unverified { background: #FEF3C7; color: #D97706; }
        /* Submodal Edit Mistri */
        .admin-submodal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }
        .admin-submodal-box {
          background: #FFFFFF;
          border-radius: var(--radius-xl);
          padding: 1.75rem;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }
        .submodal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
        }
        .submodal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .submodal-grid .full-width {
          grid-column: 1 / -1;
        }
        .checkbox-group {
          display: flex;
          align-items: center;
        }
        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .submodal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          margin-top: 1.25rem;
        }
        /* Settings Tab Styles */
        .settings-pane {
          padding-top: 0.5rem;
        }
        .admin-settings-box {
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
        }
        .settings-hero {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-subtle);
        }
        .settings-hero-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: #ECFDF5;
          color: var(--brand-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .settings-hero-title {
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }
        .settings-hero-sub {
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .settings-form-wrapper {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          box-shadow: var(--shadow-sm);
        }
        .settings-edit-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }
        .settings-form-label {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.4rem;
        }
        .field-hint {
          display: block;
          font-size: 0.775rem;
          color: var(--text-muted);
          margin-top: 0.35rem;
        }
        .settings-action-row {
          margin-top: 1.5rem;
          display: flex;
          justify-content: flex-start;
        }
        .btn-save-config {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          font-size: 0.95rem;
          font-weight: 700;
          border-radius: var(--radius-md);
        }
        .settings-items-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }
        .setting-card {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          box-shadow: var(--shadow-sm);
        }
        .setting-card-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .setting-card-header h4 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .setting-code-badge {
          display: inline-block;
          font-family: monospace;
          font-size: 0.9rem;
          font-weight: 700;
          background: #F1F5F9;
          color: #0F172A;
          padding: 0.35rem 0.65rem;
          border-radius: var(--radius-sm);
          align-self: flex-start;
          border: 1px solid #CBD5E1;
        }
        .setting-card-desc {
          font-size: 0.8rem;
          color: var(--text-muted);
          line-height: 1.4;
          margin-top: 0.2rem;
        }
        .status-indicator-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.25rem 0.6rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 700;
          align-self: flex-start;
          margin-top: auto;
        }
        .status-indicator-tag.active {
          background: #ECFDF5;
          color: #059669;
          border: 1px solid #A7F3D0;
        }
        .text-emerald {
          color: #059669;
        }

        @media (max-width: 768px) {
          .settings-items-grid {
            grid-template-columns: 1fr;
          }
          .admin-modal-box {
            padding: 1rem 0.75rem;
            border-radius: var(--radius-lg);
            max-height: 96vh;
            width: 100%;
          }
          .admin-header {
            flex-direction: column-reverse;
            gap: 0.75rem;
            position: relative;
          }
          .admin-header .btn-close {
            position: absolute;
            top: 0;
            right: 0;
          }
          .admin-title {
            font-size: 1.15rem;
            padding-right: 2rem;
          }
          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 0.65rem;
          }
          .waiting-cards-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .table-filter-row {
            flex-direction: column;
            gap: 0.65rem;
          }
          .calling-parties-box {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }
          .party-divider {
            display: none;
          }
          .waiting-card-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .waiting-card-actions button {
            width: 100%;
            justify-content: center;
          }
          .submodal-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .applicant-item-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
          .applicant-item-row button {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
