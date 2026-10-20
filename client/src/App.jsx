import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FilterBar from './components/FilterBar';
import MistriCard from './components/MistriCard';
import HireModal from './components/HireModal';
import AdminDashboard from './components/AdminDashboard';
import AdminLoginModal from './components/AdminLoginModal';
import AuthModal from './components/AuthModal';
import MyHiresModal from './components/MyHiresModal';
import MistriDetailModal from './components/MistriDetailModal';
import {
  ShieldCheck,
  Clock,
  Award,
  PhoneCall,
  Sparkles,
  Wrench,
  CheckCircle,
  Navigation,
  MapPin
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [mistris, setMistris] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedShift, setSelectedShift] = useState('All');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortOption, setSortOption] = useState('highest_rated');

  // Geolocation & Distance
  const [userCoords, setUserCoords] = useState(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState(null);

  // Modals
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login', role: 'customer' });
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isMyHiresOpen, setIsMyHiresOpen] = useState(false);
  const [hiringMistri, setHiringMistri] = useState(null);
  const [detailMistri, setDetailMistri] = useState(null);

  const checkIsAdmin = useCallback((u) => {
    return !!(
      u?.role === 'admin' ||
      u?.email?.toLowerCase() === 'jahmed9832@gmail.com' ||
      (u?.phone && (u.phone.includes('01406791944') || u.phone.includes('1406791944')))
    );
  }, []);

  const isSuperAdmin = checkIsAdmin(user);

  // Load User from token on start
  useEffect(() => {
    const token = localStorage.getItem('mistri_q_token');
    const storedUser = localStorage.getItem('mistri_q_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        // ignore
      }
    }

    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setUser(data.user);
            localStorage.setItem('mistri_q_user', JSON.stringify(data.user));
          }
        })
        .catch(() => { });
    }
  }, []);

  // Sync browser URL (/admin, /login, /register) with active modal/dashboard
  const syncRouteWithState = useCallback(() => {
    const rawPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const stored = localStorage.getItem('mistri_q_user');
    let currentUser = user;
    if (!currentUser && stored) {
      try {
        currentUser = JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }

    if (rawPath === '/admin' || rawPath.startsWith('/admin')) {
      if (checkIsAdmin(currentUser)) {
        setIsAdminOpen(true);
        setIsAdminLoginOpen(false);
      } else {
        setIsAdminLoginOpen(true);
        setIsAdminOpen(false);
      }
    } else {
      setIsAdminOpen(false);
      setIsAdminLoginOpen(false);
      if (rawPath === '/login') {
        setAuthModal({ isOpen: true, mode: 'login', role: 'customer' });
      } else if (rawPath === '/register') {
        setAuthModal({ isOpen: true, mode: 'register', role: 'customer' });
      }
    }
  }, [user, checkIsAdmin]);

  useEffect(() => {
    syncRouteWithState();
    window.addEventListener('popstate', syncRouteWithState);
    return () => window.removeEventListener('popstate', syncRouteWithState);
  }, [syncRouteWithState]);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/mistris/categories');
      if (res.ok) {
        setCategories(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Fetch Mistris with active filters and distance coordinates
  const fetchMistris = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
      if (selectedArea.trim()) params.append('area', selectedArea.trim());
      if (selectedDate) params.append('date', selectedDate);
      if (selectedShift && selectedShift !== 'All') params.append('shift', selectedShift);
      if (searchKeyword.trim()) params.append('search', searchKeyword.trim());
      if (maxPrice) params.append('maxPrice', maxPrice.toString());
      if (sortOption) params.append('sort', sortOption);

      if (userCoords?.lat && userCoords?.lng) {
        params.append('userLat', userCoords.lat.toString());
        params.append('userLng', userCoords.lng.toString());
      }

      if (maxDistanceKm) {
        params.append('maxDistanceKm', maxDistanceKm.toString());
      }

      const res = await fetch(`/api/mistris?${params.toString()}`);
      if (res.ok) {
        setMistris(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedArea, selectedDate, selectedShift, searchKeyword, maxPrice, sortOption, userCoords, maxDistanceKm]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchMistris();
  }, [fetchMistris]);

  // GPS Location Trigger
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('আপনার ডিভাইসে লোকেশন ফিচার পাওয়া যায়নি। দয়া করে এলাকা লিখে খুঁজুন।');
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setSelectedArea('আমার বর্তমান অবস্থান (GPS)');
        setSortOption('nearest');
        setIsDetectingLocation(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        // Fallback to central Dhaka Mirpur coordinates
        setUserCoords({ lat: 23.8069, lng: 90.3687 });
        setSelectedArea('Mirpur (ডিফল্ট GPS)');
        setSortOption('nearest');
        setIsDetectingLocation(false);
      },
      { timeout: 7000 }
    );
  };

  const openAdmin = () => {
    if (window.location.pathname !== '/admin') {
      window.history.pushState(null, '', '/admin');
    }
    if (isSuperAdmin) {
      setIsAdminOpen(true);
      setIsAdminLoginOpen(false);
    } else {
      setIsAdminLoginOpen(true);
      setIsAdminOpen(false);
    }
  };

  const closeAdmin = () => {
    setIsAdminOpen(false);
    setIsAdminLoginOpen(false);
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/');
    }
  };

  const openAuth = (mode = 'login', role = 'customer') => {
    const path = mode === 'register' ? '/register' : '/login';
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setAuthModal({ isOpen: true, mode, role });
  };

  const closeAuth = () => {
    setAuthModal({ isOpen: false, mode: 'login', role: 'customer' });
    if (window.location.pathname === '/login' || window.location.pathname === '/register') {
      window.history.pushState(null, '', '/');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mistri_q_token');
    localStorage.removeItem('mistri_q_user');
    setUser(null);
    setIsAdminOpen(false);
    setIsAdminLoginOpen(false);
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/');
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedArea('');
    setSelectedDate('');
    setSelectedShift('All');
    setSearchKeyword('');
    setMaxPrice(2000);
    setUserCoords(null);
    setMaxDistanceKm(null);
    setSortOption('highest_rated');

    // Smoothly scroll to the search section
    const searchCard = document.querySelector('.clean-search-card') || document.getElementById('main-listing-section');
    if (searchCard) {
      searchCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = searchCard.querySelector('input');
      if (input) {
        setTimeout(() => input.focus(), 300);
      }
    }
  };

  return (
    <div className="app-root">
      {/* Top Navigation */}
      <Navbar
        user={user}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          const el = document.getElementById('main-listing-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenAuth={(mode) => openAuth(mode, 'customer')}
        onLogout={handleLogout}
        onOpenAdmin={openAdmin}
        onOpenMyHires={() => setIsMyHiresOpen(true)}
        onOpenRegisterMistri={() => openAuth('register', 'mistri')}
        onNavigateHome={() => {
          if (window.location.pathname !== '/') {
            window.history.pushState(null, '', '/');
          }
          handleResetFilters();
        }}
      />

      {/* Hero Section with GPS Proximity & Search */}
      <HeroSection
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        selectedArea={selectedArea}
        setSelectedArea={setSelectedArea}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedShift={selectedShift}
        setSelectedShift={setSelectedShift}
        userCoords={userCoords}
        onUseMyLocation={handleUseMyLocation}
        isDetectingLocation={isDetectingLocation}
        maxDistanceKm={maxDistanceKm}
        setMaxDistanceKm={setMaxDistanceKm}
        onSearchSubmit={fetchMistris}
      />

      {/* Main Listing Section */}
      <main className="container main-content-area" id="main-listing-section">
        {/* Filter & Sorting Controls */}
        <FilterBar
          totalCount={mistris.length}
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          sortOption={sortOption}
          setSortOption={setSortOption}
          hasLocation={Boolean(userCoords || selectedArea)}
          onResetFilters={handleResetFilters}
        />

        {/* Mistri Grid */}
        {loading ? (
          <div className="grid-loading">
            <div className="pulse-loader"></div>
            <p>নিকটবর্তী সেরা মিস্ত্রি খোঁজা হচ্ছে...</p>
          </div>
        ) : mistris.length === 0 ? (
          <div className="no-results-box designer-card">
            <Wrench size={44} className="no-results-icon" />
            <h3>
              {selectedCategory !== 'All' 
                ? `বর্তমানে "${selectedCategory}" ক্যাটাগরিতে কোনো কারিগর উপলব্ধ নেই` 
                : 'আপনার এলাকায় বা ফিল্টারে কোনো কারিগর পাওয়া যায়নি'}
            </h3>
            <p>
              {selectedCategory !== 'All'
                ? 'খুব শীঘ্রই এই ক্যাটাগরিতে আরও কারিগর যুক্ত করা হবে। অন্য কোনো ক্যাটাগরি বেছে নিন অথবা সকল পেশা দেখতে ফিল্টার রিসেট করুন।'
                : 'দূরত্ব বা বাজেট ফিল্টার বাড়িয়ে পুনরায় চেষ্টা করুন অথবা ফিল্টার রিসেট করুন।'}
            </p>
            <button className="btn btn-primary btn-sm" onClick={handleResetFilters}>
              সকল কারিগর দেখুন (ফিল্টার রিসেট)
            </button>
          </div>
        ) : (
          <div className="mistri-grid">
            {mistris.map((mistri) => (
              <MistriCard
                key={mistri._id}
                mistri={mistri}
                onHireClick={(m) => setHiringMistri(m)}
                onViewDetails={(m) => setDetailMistri(m)}
              />
            ))}
          </div>
        )}

        {/* Housemaid & Domestic Helper (Kajer Bua) Spotlight Section */}
        <section className="bua-spotlight-section designer-card">
          <div className="bua-spotlight-grid">
            <div className="bua-content-col">
              <div className="bua-spotlight-badge">
                <Sparkles size={14} />
                <span>নতুন সেবা — বাসাবাড়ি ও গৃহস্থালি সাহায্য</span>
              </div>
              <h2 className="bua-title">
                বাসাবাড়ির জন্য বিশ্বস্ত <span className="highlight-text">কাজের বুয়া ও গৃহকর্মী</span>
              </h2>
              <p className="bua-description">
                রান্নাবান্না, ঘর মোছা ও পরিষ্কার, কাপড় কাচা বা ফুল-টাইম গৃহস্থালি কাজের জন্য অভিজ্ঞ ও যাচাইকৃত বুয়া খুঁজুন। পার্ট-টাইম বা ফুল-টাইম যেকোনো প্রয়োজনে সরাসরি কথা বলে সহজে হায়ার করুন।
              </p>

              <div className="bua-perks-list">
                <span className="bua-perk-pill">🍳 পার্ট-টাইম ছুটা বুয়া</span>
                <span className="bua-perk-pill">🏠 ফুল-টাইম কাজের মানুষ</span>
                <span className="bua-perk-pill">🛡️ ১০০% এনআইডি ও ঠিকানা যাচাইকৃত</span>
                <span className="bua-perk-pill">📞 সরাসরি মোবাইল কল ও জিরো কমিশন</span>
              </div>

              <div className="bua-actions-group">
                <button
                  type="button"
                  className="btn btn-primary bua-btn-primary"
                  onClick={() => {
                    setSelectedCategory('Kajer Bua');
                    setSelectedShift('All');
                    const el = document.getElementById('main-listing-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>🧹 সকল কাজের বুয়া দেখুন</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary bua-btn-filter"
                  onClick={() => {
                    setSelectedCategory('Kajer Bua');
                    setSelectedShift('Morning (8 AM - 1 PM)');
                    const el = document.getElementById('main-listing-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>🌅 সকাল শিফট ছুটা বুয়া</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary bua-btn-filter"
                  onClick={() => {
                    setSelectedCategory('Kajer Bua');
                    setSelectedShift('Full Day (8 AM - 5 PM)');
                    const el = document.getElementById('main-listing-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>🏡 ফুল-টাইম গৃহকর্মী</span>
                </button>
                <button
                  type="button"
                  className="btn bua-btn-register"
                  onClick={() => setAuthModal({ isOpen: true, mode: 'register', role: 'mistri', category: 'Kajer Bua' })}
                >
                  <span>📝 কাজের বুয়া হিসেবে নাম লেখান / আইডি খুলুন</span>
                </button>
              </div>
            </div>

            <div className="bua-visual-col">
              <div className="bua-card-preview">
                <div className="bua-preview-top">
                  <div className="bua-icon-circle">🧹</div>
                  <div>
                    <h4 className="bua-preview-title">বাসাবাড়ির বিশ্বস্ত সহায়তা</h4>
                    <span className="bua-preview-sub">ঢাকা ও সারাদেশে উপলব্ধ</span>
                  </div>
                </div>

                <div className="bua-rates-display">
                  <div className="bua-rate-box">
                    <span className="bua-rate-amount">৳ ৪০০ - ৮০০</span>
                    <span className="bua-rate-period">দৈনিক বা শিফট রেট</span>
                  </div>
                  <div className="bua-rate-box">
                    <span className="bua-rate-amount">৳ ৬০ - ১০০</span>
                    <span className="bua-rate-period">প্রতি ঘণ্টা পার্ট-টাইম</span>
                  </div>
                </div>

                <div className="bua-verified-trust">
                  <CheckCircle size={15} className="trust-icon" />
                  <span>পরিচয়পত্র ও কাজের বাস্তব অভিজ্ঞতা যাচাইকৃত</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quality Assurance Banner (Donezo Clean Style) */}
        <section className="why-mistri-q designer-card">
          <div className="why-header">
            <div className="why-badge">
              <Sparkles size={14} />
              <span>কোয়ালিটির অঙ্গীকার</span>
            </div>
            <h2>কেন <span className="brand-highlight">Mistri_Q</span> বেছে নেবেন?</h2>
            <p>আমাদের প্ল্যাটফর্মের মূল ভিত্তি হলো কাজের সর্বোচ্চ কোয়ালিটি, স্বচ্ছ পারিশ্রমিক ও বিশ্বস্ত কারিগর নিশ্চিত করা।</p>
          </div>

          <div className="why-grid">
            <div className="why-card card-emerald">
              <div className="why-card-top">
                <div className="why-icon-box box-emerald">
                  <CheckCircle size={22} />
                </div>
                <span className="why-card-tag tag-emerald">যাচাইকৃত দক্ষতা</span>
              </div>
              <h4>১০০% যাচাইকৃত কারিগর</h4>
              <p>প্রতিটি রাজ মিস্ত্রি, কাঠ মিস্ত্রি ও টেকনিশিয়ানের কাজের বাস্তব দক্ষতা, পূর্ব অভিজ্ঞতা ও সততা নিখুঁতভাবে যাচাইকৃত।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ সরাসরি কাজের অতীত রেকর্ড ও রেটিং</span>
              </div>
            </div>

            <div className="why-card card-blue">
              <div className="why-card-top">
                <div className="why-icon-box box-blue">
                  <PhoneCall size={22} />
                </div>
                <span className="why-card-tag tag-blue">জিরো কমিশন</span>
              </div>
              <h4>সরাসরি কল ও যোগাযোগ</h4>
              <p>কোনো মধ্যস্বত্বভোগী বা গোপন চার্জ নেই। সরাসরি কারিগরের নম্বরে কল করে কাজের পরিধি ও শিডিউল চূড়ান্ত করুন।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ সরাসরি গ্রাহক ও কারিগরের সংযোগ</span>
              </div>
            </div>

            <div className="why-card card-purple">
              <div className="why-card-top">
                <div className="why-icon-box box-purple">
                  <Navigation size={22} />
                </div>
                <span className="why-card-tag tag-purple">৬৪ জেলায় সেবা</span>
              </div>
              <h4>সারাদেশে দ্রুত সেবা</h4>
              <p>ঢাকা, চট্টগ্রামসহ সমগ্র বাংলাদেশের যেকোনো জেলা বা উপজেলা থেকে আপনার নিকটবর্তী উপলব্ধ দক্ষ কারিগর দ্রুত খুঁজুন।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ জিপিএস দূরত্ব ও সঠিক লোকেশন</span>
              </div>
            </div>

            <div className="why-card card-amber">
              <div className="why-card-top">
                <div className="why-icon-box box-amber">
                  <ShieldCheck size={22} />
                </div>
                <span className="why-card-tag tag-amber">সুরক্ষিত বুকিং</span>
              </div>
              <h4>নিরাপদ ও নির্ভরযোগ্য প্ল্যাটফর্ম</h4>
              <p>সকল বুকিং ও যোগাযোগ সিস্টেমে রিয়েল-টাইম রেকর্ড থাকে যেন উভয় পক্ষের সুরক্ষা ও কাজের নিশ্চয়তা বজায় থাকে।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ ১০০% নিরাপদ ও নির্ভরযোগ্য সেবা</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Short & Clean Nationwide Footer */}
      <footer className="footer-wrapper">
        <div className="container">
          <div className="footer-short-flex">
            <div className="footer-brand-side">
              <div className="footer-brand-title">
                Mistri<span className="logo-dot">_Q</span>
              </div>
              <p className="footer-desc">
                সমগ্র বাংলাদেশে দক্ষ ও যাচাইকৃত কারিগর খোঁজার নির্ভরযোগ্য ডিজিটাল প্ল্যাটফর্ম। কাজের কোয়ালিটি ও আস্থায় আমরা আপোষহীন।
              </p>
              <div className="nationwide-trust-pill">
                <CheckCircle size={14} className="trust-check-icon" />
                <span>সমগ্র বাংলাদেশের ৬৪ জেলায় সেবা উপলব্ধ</span>
              </div>
            </div>

            <div className="footer-contact-side">
              <div className="helpline-card-box">
                <span className="helpline-head-lbl">সরাসরি কল ও সার্বক্ষণিক হেল্পলাইন</span>
                <a href="tel:01406791944" className="helpline-num-link">
                  <PhoneCall size={18} />
                  <span>+880 1406-791944</span>
                </a>
                <div className="helpline-tags-row">
                  <span className="badge badge-success">২৪/৭ কাস্টমার সাপোর্ট</span>
                  <span className="badge badge-primary">সরাসরি সহায়তা</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Mistri_Q. সর্বস্বত্ব সংরক্ষিত। কোয়ালিটি ও আস্থার প্রতীক।</p>
            {isSuperAdmin && (
              <div className="footer-admin-row">
                <button
                  type="button"
                  className="footer-admin-btn"
                  onClick={openAdmin}
                >
                  <ShieldCheck size={13} />
                  <span>সুপার অ্যাডমিন পোর্টাল (অডিট ও ইউজার তালিকা)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {hiringMistri && (
        <HireModal
          mistri={hiringMistri}
          user={user}
          onClose={() => setHiringMistri(null)}
          onHireSuccess={() => {
            fetchMistris();
          }}
        />
      )}

      {detailMistri && (
        <MistriDetailModal
          mistri={detailMistri}
          onClose={() => setDetailMistri(null)}
          onHireClick={(m) => {
            setDetailMistri(null);
            setHiringMistri(m);
          }}
        />
      )}

      {isAdminOpen && (
        <AdminDashboard user={user} onClose={closeAdmin} />
      )}

      {isAdminLoginOpen && (
        <AdminLoginModal
          onClose={closeAdmin}
          onAdminAuthSuccess={(adminUser) => {
            setUser(adminUser);
            setIsAdminLoginOpen(false);
            setIsAdminOpen(true);
            if (window.location.pathname !== '/admin') {
              window.history.pushState(null, '', '/admin');
            }
            fetchMistris();
          }}
        />
      )}

      {isMyHiresOpen && (
        <MyHiresModal onClose={() => setIsMyHiresOpen(false)} />
      )}

      {authModal.isOpen && (
        <AuthModal
          initialMode={authModal.mode}
          initialRole={authModal.role}
          initialCategory={authModal.category || 'Raj Mistri'}
          onClose={closeAuth}
          onAuthSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            closeAuth();
            fetchMistris();
            if (checkIsAdmin(loggedInUser) && window.location.pathname.startsWith('/admin')) {
              setIsAdminOpen(true);
            }
          }}
        />
      )}

      <style>{`
        .app-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .main-content-area {
          flex: 1;
          padding-bottom: 4rem;
        }
        .mistri-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3.5rem;
        }
        .grid-loading {
          text-align: center;
          padding: 4rem 1rem;
          color: var(--text-secondary);
        }
        .pulse-loader {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 3px solid rgba(255, 94, 0, 0.2);
          border-top-color: var(--brand-primary);
          animation: spinLoader 0.8s linear infinite;
          margin: 0 auto 1rem auto;
        }
        @keyframes spinLoader {
          100% { transform: rotate(360deg); }
        }
        .no-results-box {
          text-align: center;
          padding: 3.5rem 2rem;
          margin: 2rem auto;
          max-width: 520px;
        }
        .no-results-icon {
          color: var(--text-tertiary);
          margin-bottom: 1rem;
        }
        .no-results-box h3 {
          font-size: 1.25rem;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }
        .no-results-box p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          margin-bottom: 1.25rem;
        }
        /* Housemaid / Bua Spotlight Section */
        .bua-spotlight-section {
          background: linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%);
          border: 1.5px solid #D1FAE5;
          border-radius: var(--radius-xl);
          padding: 2.75rem 2.5rem;
          margin-bottom: 2.5rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 10px 30px -5px rgba(10, 92, 54, 0.06);
        }
        .bua-spotlight-grid {
          display: grid;
          grid-template-columns: 1.35fr 0.85fr;
          gap: 2.5rem;
          align-items: center;
        }
        .bua-spotlight-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #EBF7EE;
          border: 1px solid #A7F3D0;
          color: var(--brand-primary);
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.35rem 0.85rem;
          border-radius: var(--radius-full);
          margin-bottom: 0.85rem;
        }
        .bua-title {
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.65rem;
          line-height: 1.25;
        }
        .bua-title .highlight-text {
          color: var(--brand-primary);
        }
        .bua-description {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.35rem;
        }
        .bua-perks-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
          margin-bottom: 1.75rem;
        }
        .bua-perk-pill {
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          color: var(--text-secondary);
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.3rem 0.75rem;
          border-radius: var(--radius-full);
        }
        .bua-actions-group {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .bua-btn-primary {
          border-radius: var(--radius-full);
          font-weight: 700;
        }
        .bua-btn-filter {
          border-radius: var(--radius-full);
          font-size: 0.85rem;
          background: #FFFFFF;
          border-color: #CBD5E1;
        }
        .bua-btn-filter:hover {
          background: #F8FAFC;
          border-color: var(--brand-primary);
          color: var(--brand-primary);
        }
        .bua-btn-register {
          border-radius: var(--radius-full);
          font-size: 0.85rem;
          background: #10B981;
          color: #FFFFFF;
          font-weight: 700;
          box-shadow: 0 4px 14px rgba(16, 185, 129, 0.25);
          transition: var(--transition);
        }
        .bua-btn-register:hover {
          background: #059669;
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(16, 185, 129, 0.35);
        }
        .bua-card-preview {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: var(--radius-lg);
          padding: 1.75rem;
          box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.08);
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .bua-preview-top {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .bua-icon-circle {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.6rem;
          flex-shrink: 0;
        }
        .bua-preview-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.2rem;
        }
        .bua-preview-sub {
          font-size: 0.775rem;
          color: var(--text-muted);
        }
        .bua-rates-display {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.85rem;
        }
        .bua-rate-box {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: var(--radius-md);
          padding: 0.85rem 1rem;
          text-align: center;
        }
        .bua-rate-amount {
          display: block;
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--brand-primary);
        }
        .bua-rate-period {
          display: block;
          font-size: 0.725rem;
          color: var(--text-muted);
          margin-top: 0.15rem;
        }
        .bua-verified-trust {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #F0FDF4;
          border: 1px solid #BBF7D0;
          padding: 0.55rem 0.85rem;
          border-radius: var(--radius-sm);
          font-size: 0.775rem;
          color: #065F46;
          font-weight: 600;
        }
        .trust-icon {
          color: #10B981;
          flex-shrink: 0;
        }
        @media (max-width: 900px) {
          .bua-spotlight-grid {
            grid-template-columns: 1fr;
            gap: 1.75rem;
          }
          .bua-title {
            font-size: 1.7rem;
          }
        }
        /* Why Mistri_Q Section */
        .why-mistri-q {
          padding: 3.5rem 2.5rem;
          margin-bottom: 2.5rem;
          background: #FFFFFF;
          border: 1px solid rgba(226, 232, 240, 0.9);
          border-radius: var(--radius-xl);
          box-shadow: 0 10px 30px -5px rgba(15, 23, 42, 0.04);
          position: relative;
          overflow: hidden;
        }
        .why-mistri-q::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, var(--brand-primary), var(--brand-accent), #0284C7);
        }
        .why-header {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 3rem auto;
        }
        .why-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: var(--brand-primary-light);
          color: var(--brand-primary);
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.35rem 0.9rem;
          border-radius: var(--radius-full);
          margin-bottom: 0.85rem;
          border: 1px solid #D1FAE5;
        }
        .why-header h2 {
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.6rem;
          letter-spacing: -0.02em;
        }
        .why-header .brand-highlight {
          color: var(--brand-primary);
        }
        .why-header p {
          color: var(--text-secondary);
          font-size: 1rem;
          line-height: 1.6;
        }
        .why-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }
        .why-card {
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 20px;
          padding: 1.75rem 1.5rem;
          display: flex;
          flex-direction: column;
          transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }
        .why-card:hover {
          transform: translateY(-5px);
          background: #FFFFFF;
          box-shadow: 0 20px 35px -8px rgba(15, 23, 42, 0.08);
        }
        .why-card.card-emerald:hover { border-color: #10B981; }
        .why-card.card-blue:hover { border-color: #0284C7; }
        .why-card.card-purple:hover { border-color: #8B5CF6; }
        .why-card.card-amber:hover { border-color: #F59E0B; }

        .why-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }
        .why-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
        }
        .why-icon-box.box-emerald {
          background: linear-gradient(135deg, #10B981 0%, #0A5C36 100%);
          box-shadow: 0 8px 18px -3px rgba(10, 92, 54, 0.35);
        }
        .why-icon-box.box-blue {
          background: linear-gradient(135deg, #38BDF8 0%, #0284C7 100%);
          box-shadow: 0 8px 18px -3px rgba(2, 132, 199, 0.35);
        }
        .why-icon-box.box-purple {
          background: linear-gradient(135deg, #A78BFA 0%, #6D28D9 100%);
          box-shadow: 0 8px 18px -3px rgba(109, 40, 217, 0.35);
        }
        .why-icon-box.box-amber {
          background: linear-gradient(135deg, #FBBF24 0%, #D97706 100%);
          box-shadow: 0 8px 18px -3px rgba(217, 119, 6, 0.35);
        }

        .why-card-tag {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: var(--radius-full);
          letter-spacing: 0.02em;
        }
        .tag-emerald { background: #EBF7EE; color: #065F46; border: 1px solid #A7F3D0; }
        .tag-blue { background: #E0F2FE; color: #0369A1; border: 1px solid #BAE6FD; }
        .tag-purple { background: #F3E8FF; color: #6B21A8; border: 1px solid #DDD6FE; }
        .tag-amber { background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A; }

        .why-card h4 {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.55rem;
        }
        .why-card p {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.25rem;
          flex-grow: 1;
        }
        .why-card-footer {
          padding-top: 0.85rem;
          border-top: 1px dashed #E2E8F0;
        }
        .why-footer-item {
          font-size: 0.775rem;
          font-weight: 600;
          color: var(--brand-primary);
        }
        /* Short Clean Footer (Donezo Theme) */
        .footer-wrapper {
          background: #FFFFFF;
          border-top: 1px solid var(--border-subtle);
          padding: 2.75rem 0 1.5rem 0;
        }
        .footer-short-flex {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2.5rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }
        .footer-brand-side {
          flex: 1;
          min-width: 280px;
          max-width: 580px;
        }
        .footer-brand-title {
          font-size: 1.6rem;
          font-weight: 900;
          color: var(--text-primary);
          margin-bottom: 0.65rem;
          letter-spacing: -0.02em;
        }
        .logo-dot {
          color: var(--brand-accent);
        }
        .footer-desc {
          font-size: 0.9rem;
          color: var(--text-muted);
          line-height: 1.6;
          margin-bottom: 1rem;
        }
        .nationwide-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          color: var(--brand-primary);
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.35rem 0.85rem;
          border-radius: var(--radius-full);
        }
        .trust-check-icon {
          color: var(--brand-primary);
        }
        .footer-contact-side {
          display: flex;
          align-items: center;
        }
        .helpline-card-box {
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 1.25rem 1.5rem;
          box-shadow: var(--shadow-subtle);
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .helpline-head-lbl {
          font-size: 0.775rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .helpline-num-link {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--brand-primary);
          text-decoration: none;
          transition: var(--transition);
        }
        .helpline-num-link:hover {
          color: var(--brand-primary-hover);
          transform: translateX(2px);
        }
        .helpline-tags-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.25rem;
        }
        .footer-bottom {
          text-align: center;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-subtle);
          font-size: 0.825rem;
          color: var(--text-dim);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
        }
        .footer-admin-row {
          margin-top: 0.25rem;
        }
        .footer-admin-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #F1F5F9;
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.35rem 0.85rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .footer-admin-btn:hover {
          background: #E2E8F0;
          color: var(--text-primary);
          border-color: #CBD5E1;
        }
        @media (max-width: 768px) {
          .footer-short-flex {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.75rem;
          }
          .helpline-card-box {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          .why-mistri-q {
            padding: 1.75rem 1rem;
            border-radius: var(--radius-lg);
          }
          .why-header {
            margin-bottom: 1.75rem;
          }
          .why-header h2 {
            font-size: 1.55rem;
          }
          .why-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .bua-spotlight-section {
            padding: 1.5rem 1rem;
          }
          .bua-title {
            font-size: 1.45rem;
          }
          .bua-perks-list {
            flex-direction: column;
            gap: 0.4rem;
          }
          .bua-actions-group {
            flex-direction: column;
            align-items: stretch;
          }
          .bua-actions-group button {
            width: 100%;
            justify-content: center;
          }
          .footer-brand-side {
            min-width: 100%;
          }
          .footer-brand-title {
            font-size: 1.35rem;
          }
          .helpline-num-link {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </div>
  );
}
