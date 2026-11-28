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
import JobBoardModal from './components/JobBoardModal';
import EditProfileModal from './components/EditProfileModal';
import {
  ShieldCheck,
  Clock,
  Award,
  PhoneCall,
  Sparkles,
  Wrench,
  CheckCircle,
  Navigation,
  MapPin,
  Search,
  Smartphone
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [mistriProfile, setMistriProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [mistris, setMistris] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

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
  const [isJobBoardOpen, setIsJobBoardOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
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
          if (data?.mistriProfile) {
            setMistriProfile(data.mistriProfile);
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
    if (hasSearched) {
      fetchMistris();
    }
  }, [fetchMistris, hasSearched]);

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
    setMistris([]);
    setHasSearched(false);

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
          setHasSearched(true);
          const el = document.getElementById('main-listing-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenAuth={(mode) => openAuth(mode, 'customer')}
        onLogout={handleLogout}
        onOpenAdmin={openAdmin}
        onOpenMyHires={() => setIsMyHiresOpen(true)}
        onOpenJobBoard={() => setIsJobBoardOpen(true)}
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
        onOpenRegisterMistri={(role) => openAuth('register', role || 'mistri')}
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
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setHasSearched(true);
        }}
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
        onSearchSubmit={() => {
          setHasSearched(true);
          fetchMistris();
        }}
      />

      {/* Main Listing Section */}
      <main className="container main-content-area" id="main-listing-section">
        {!hasSearched ? (
          <div className="search-starter-banner designer-card">
            <div className="search-starter-icon">
              <Search size={38} />
            </div>
            <h3>প্রয়োজনীয় ক্যাটাগরি ও এলাকা নির্বাচন করে সার্চ করুন</h3>
            <p>
              ড্যাশবোর্ডে সরাসরি সকল মিস্ত্রি প্রদর্শিত হচ্ছে না। আপনার প্রয়োজন অনুযায়ী উপরে দেওয়া 
              ক্যাটাগরি এবং এলাকা সিলেক্ট করে <strong>"মিস্ত্রি খুঁজুন"</strong> বাটনে চাপ দিন। আপনার এলাকার 
              সেরা ও যাচাইকৃত কারিগরদের তালিকা সরাসরি প্রদর্শিত হবে।
            </p>
            <div className="quick-category-suggestions">
              <span className="quick-suggest-label">জনপ্রিয় পেশা:</span>
              {categories.slice(0, 6).map((cat) => {
                const catName = typeof cat === 'string' ? cat : (cat.name || '');
                const catLabel = typeof cat === 'string' ? cat : (cat.label || cat.name || '');
                return (
                  <button
                    key={catName}
                    type="button"
                    className="quick-cat-chip"
                    onClick={() => {
                      setSelectedCategory(catName);
                      setHasSearched(true);
                      setTimeout(() => {
                        const el = document.getElementById('main-listing-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }, 50);
                    }}
                  >
                    {catLabel}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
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
                    ? 'খুব শীঘ্রই এই ক্যাটাগরিতে আরও কারিগর যুক্ত করা হবে। অন্য কোনো ক্যাটাগরি বেছে নিন অথবা নতুন সার্চ করুন।'
                    : 'দূরত্ব বা বাজেট ফিল্টার বাড়িয়ে পুনরায় চেষ্টা করুন অথবা ফিল্টার রিসেট করুন।'}
                </p>
                <button className="btn btn-primary btn-sm" onClick={handleResetFilters}>
                  নতুন করে খুঁজুন (রিসেট)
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
          </>
        )}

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
                <span className="why-card-tag tag-blue">নিরাপদ বুকিং</span>
              </div>
              <h4>অ্যাডমিন মধ্যস্থতায় নিশ্চিন্ত হায়ার</h4>
              <p>হায়ার বাটনে চাপলে আবেদন অপেক্ষমাণ তালিকায় জমা হয়। অ্যাডমিন টিম উভয় পক্ষের সুবিধা মিলিয়ে কাজ নিশ্চিত করে।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ গ্রাহক ও কারিগরের সর্বোচ্চ নিরাপত্তা</span>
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
                <span className="why-card-tag tag-amber">সর্দার ও দলগত কাজ</span>
              </div>
              <h4>কন্ট্রাক্টর ও সর্দার নেটওয়ার্ক</h4>
              <p>বড় কনস্ট্রাকশন বা দলগত কাজের জন্য এরিয়া সর্দার ও টিম লিডারদের মাধ্যমে একাধিক মিস্ত্রি সহজে হায়ার করুন।</p>
              <div className="why-card-footer">
                <span className="why-footer-item">✓ নির্ভরযোগ্য টিম সার্ভিস</span>
              </div>
            </div>
          </div>
        </section>

        {/* Full Landing Page App Download Showcase Section */}
        <section className="app-showcase-landing-section">
          <div className="app-showcase-card">
            <div className="showcase-left">
              <div className="showcase-badge">
                <Smartphone size={15} />
                <span>অফিশিয়াল অ্যান্ড্রয়েড মোবাইল অ্যাপ্লিকেশন</span>
              </div>
              <h2 className="showcase-heading">
                এখন আপনার পকেটে সারাদেশের <br />
                <span className="showcase-highlight">দক্ষ কারিগর ও এরিয়া সর্দার</span>
              </h2>
              <p className="showcase-description">
                Mistri_Q মোবাইল অ্যাপের মাধ্যমে যেকোনো জরুরি সার্ভিস মুহূর্তের মধ্যে বুক করুন। লাইভ পুশ নোটিফিকেশন অ্যালার্ট ও জিপিএস ট্র্যাকারের সাহায্যে সবচেয়ে কাছের বিশ্বস্ত মিস্ত্রি পাবেন কোনো ঝামেলা ছাড়াই।
              </p>

              <div className="showcase-features-list">
                <div className="showcase-feature-item">
                  <div className="feature-icon-box">⚡</div>
                  <div className="feature-text-wrap">
                    <h4>১ ক্লিকে কল ও বুকিং</h4>
                    <p>সরাসরি কথা বলুন এবং কোনো কমিশন ছাড়া কাজ নিশ্চিত করুন।</p>
                  </div>
                </div>
                <div className="showcase-feature-item">
                  <div className="feature-icon-box">🔔</div>
                  <div className="feature-text-wrap">
                    <h4>তাৎক্ষণিক পুশ নোটিফিকেশন</h4>
                    <p>বুকিং আপডেট, কারিগর রেটিং ও কনফার্মেশন অ্যালার্ট সরাসরি ফোনে পাবেন।</p>
                  </div>
                </div>
                <div className="showcase-feature-item">
                  <div className="feature-icon-box">📍</div>
                  <div className="feature-text-wrap">
                    <h4>নিকটবর্তী মিস্ত্রি ম্যাপ ও রেটিং</h4>
                    <p>আপনার এলাকার যাচাইকৃত মিস্ত্রির রেটিং, কাজের সংখ্যা ও দূরত্ব দেখে বেছে নিন।</p>
                  </div>
                </div>
                <div className="showcase-feature-item">
                  <div className="feature-icon-box">👥</div>
                  <div className="feature-text-wrap">
                    <h4>সর্দার ও দলগত কাজের সুবিধা</h4>
                    <p>বড় কনস্ট্রাকশনের জন্য ৫ থেকে ২০ জনের দক্ষ টিম সরাসরি হায়ার করুন।</p>
                  </div>
                </div>
              </div>

              <div className="showcase-download-actions">
                <a
                  href="https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk"
                  download="Mistri_Q.apk"
                  className="showcase-primary-dl-btn"
                  title="অ্যান্ড্রয়েড APK সরাসরি ডাউনলোড করুন (সর্বদা লেটেস্ট ভার্সন)"
                >
                  <div className="dl-btn-icon-circle">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                  </div>
                  <div className="dl-btn-text">
                    <span className="dl-main-text">সরাসরি অ্যান্ড্রয়েড APK ইনস্টল করুন</span>
                    <span className="dl-sub-text">অফিসিয়াল লেটেস্ট ভার্সন • সরাসরি হাই-স্পিড ডাউনলোড • গুগল প্লে ছাড়াই</span>
                  </div>
                </a>
              </div>
            </div>

            <div className="showcase-right">
              <div className="phone-mockup-wrap">
                <div className="phone-screen-frame">
                  <div className="phone-camera-notch"></div>
                  <div className="phone-screen-header">
                    <span className="mockup-brand-title">Mistri_Q</span>
                    <span className="mockup-status-dot">● লাইভ</span>
                  </div>
                  <div className="phone-screen-content">
                    <div className="screen-hero-card">
                      <span className="screen-loc-tag">📍 ঢাকা ও সমগ্র বাংলাদেশ</span>
                      <div className="screen-title-text">৫০০+ যাচাইকৃত কারিগর প্রস্তুত</div>
                    </div>
                    <div className="screen-category-row">
                      <span className="screen-cat-chip">🧱 রাজ মিস্ত্রি</span>
                      <span className="screen-cat-chip">🔧 প্লাম্বার</span>
                      <span className="screen-cat-chip">⚡ ইলেকট্রিশিয়ান</span>
                    </div>
                    <div className="screen-notif-preview">
                      <div className="notif-preview-bell">🔔</div>
                      <div className="notif-preview-body">
                        <strong>বুকিং নিশ্চিত হয়েছে! ✅</strong>
                        <span>কারিগর আপনার সাথে যোগাযোগ করবেন</span>
                      </div>
                    </div>
                    <div className="screen-worker-card">
                      <div className="screen-worker-avatar">👷</div>
                      <div className="screen-worker-info">
                        <strong>মাসুদ রানা</strong>
                        <span>রাজ মিস্ত্রি • ৫ বছর অভিজ্ঞতা • ⭐ ৪.৯</span>
                      </div>
                    </div>
                  </div>
                </div>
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
                সমগ্র বাংলাদেশে দক্ষ ও যাচাইকৃত কারিগর ও টিম সর্দার খোঁজার নির্ভরযোগ্য ডিজিটাল প্ল্যাটফর্ম। কাজের কোয়ালিটি ও আস্থায় আমরা আপোষহীন।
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
        <MyHiresModal
          onClose={() => setIsMyHiresOpen(false)}
          onTryNewMistri={() => {
            setIsMyHiresOpen(false);
            setHasSearched(false);
            const el = document.getElementById('main-listing-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {isJobBoardOpen && (
        <JobBoardModal
          user={user}
          onClose={() => setIsJobBoardOpen(false)}
        />
      )}

      {isEditProfileOpen && user && (
        <EditProfileModal
          user={user}
          mistriProfile={mistriProfile}
          onClose={() => setIsEditProfileOpen(false)}
          onProfileUpdated={(updatedUser, updatedMistri) => {
            setUser(updatedUser);
            if (updatedMistri) setMistriProfile(updatedMistri);
            localStorage.setItem('mistri_q_user', JSON.stringify(updatedUser));
            if (hasSearched) fetchMistris();
          }}
        />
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
            if (hasSearched) fetchMistris();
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
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 1.5rem;
          margin-bottom: 3.5rem;
          width: 100%;
        }
        @media (max-width: 640px) {
          .mistri-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
            margin-bottom: 2rem;
            width: 100%;
          }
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
        /* Search Starter Banner (Only show cards upon search) */
        .search-starter-banner {
          text-align: center;
          padding: 3.5rem 2rem;
          margin: 1.5rem auto 3rem auto;
          max-width: 680px;
          width: 100%;
          box-sizing: border-box;
          background: #FFFFFF;
          border: 1.5px dashed #CBD5E1;
          border-radius: var(--radius-xl);
        }
        @media (max-width: 640px) {
          .search-starter-banner {
            padding: 2rem 1rem;
            margin: 1rem auto 2rem auto;
            border-radius: var(--radius-lg);
          }
        }
        .search-starter-icon {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: #FFF7ED;
          color: var(--brand-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem auto;
          box-shadow: 0 4px 16px rgba(255, 94, 0, 0.15);
        }
        .search-starter-banner h3 {
          font-size: 1.45rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.75rem;
        }
        .search-starter-banner p {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
          margin-bottom: 1.75rem;
        }
        .quick-category-suggestions {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.6rem;
        }
        .quick-suggest-label {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-muted);
        }
        .quick-cat-chip {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: var(--radius-full);
          padding: 0.4rem 0.9rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: var(--transition);
        }
        .quick-cat-chip:hover {
          background: #FFF7ED;
          border-color: var(--brand-primary);
          color: var(--brand-primary);
          transform: translateY(-1px);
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
        /* App Showcase Landing Section */
        .app-showcase-landing-section {
          margin-bottom: 2.5rem;
        }
        .app-showcase-card {
          background: linear-gradient(135deg, #0A5C36 0%, #074729 60%, #04311C 100%);
          border-radius: var(--radius-xl);
          padding: 3.5rem 3rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 3rem;
          color: #FFFFFF;
          box-shadow: 0 20px 45px -10px rgba(10, 92, 54, 0.35);
          overflow: hidden;
          position: relative;
        }
        .app-showcase-card::before {
          content: '';
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%);
          top: -100px;
          right: -50px;
          pointer-events: none;
        }
        .showcase-left {
          flex: 1.25;
          max-width: 640px;
        }
        .showcase-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.25);
          padding: 0.35rem 0.95rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 1.25rem;
          backdrop-filter: blur(8px);
        }
        .showcase-heading {
          font-size: 2.25rem;
          font-weight: 800;
          line-height: 1.25;
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
        }
        .showcase-highlight {
          color: #6EE7B7;
        }
        .showcase-description {
          font-size: 1rem;
          color: #D1FAE5;
          line-height: 1.6;
          margin-bottom: 1.75rem;
        }
        .showcase-features-list {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.15rem;
          margin-bottom: 2rem;
        }
        .showcase-feature-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          background: rgba(255, 255, 255, 0.08);
          padding: 0.85rem 1rem;
          border-radius: var(--radius-md);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .feature-icon-box {
          font-size: 1.35rem;
          line-height: 1;
        }
        .feature-text-wrap h4 {
          font-size: 0.9rem;
          font-weight: 700;
          color: #FFFFFF;
          margin-bottom: 2px;
        }
        .feature-text-wrap p {
          font-size: 0.775rem;
          color: #A7F3D0;
          margin: 0;
          line-height: 1.35;
        }
        .showcase-download-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .showcase-primary-dl-btn {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
          background: #FFFFFF;
          color: #064E3B !important;
          padding: 0.9rem 1.65rem;
          border-radius: var(--radius-md);
          text-decoration: none !important;
          font-weight: 800;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
          transition: var(--transition);
        }
        .showcase-primary-dl-btn:hover {
          transform: translateY(-3px);
          background: #F0FDF4;
          box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);
        }
        .dl-btn-icon-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #ECFDF5;
          color: #059669;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .dl-btn-text {
          display: flex;
          flex-direction: column;
          text-align: left;
        }
        .dl-main-text {
          font-size: 1.05rem;
          font-weight: 800;
          color: #064E3B;
          line-height: 1.2;
        }
        .dl-sub-text {
          font-size: 0.75rem;
          color: #059669;
          font-weight: 600;
          margin-top: 2px;
        }
        .showcase-right {
          flex: 0.85;
          display: flex;
          justify-content: center;
        }
        .phone-mockup-wrap {
          width: 280px;
          background: #0F172A;
          border-radius: 36px;
          padding: 10px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 0 0 2px rgba(255, 255, 255, 0.15);
        }
        .phone-screen-frame {
          background: #F8FAFC;
          border-radius: 28px;
          overflow: hidden;
          color: #0F172A;
          padding: 12px 14px;
        }
        .phone-camera-notch {
          width: 60px;
          height: 5px;
          background: #1E293B;
          border-radius: 3px;
          margin: 0 auto 10px auto;
        }
        .phone-screen-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          font-weight: 800;
          color: #0A5C36;
          margin-bottom: 10px;
        }
        .mockup-status-dot {
          color: #10B981;
          font-size: 0.65rem;
        }
        .screen-hero-card {
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          border-radius: 12px;
          padding: 10px;
          margin-bottom: 8px;
        }
        .screen-loc-tag {
          font-size: 0.65rem;
          color: #065F46;
          font-weight: 700;
        }
        .screen-title-text {
          font-size: 0.8rem;
          font-weight: 800;
          color: #0A5C36;
          margin-top: 2px;
        }
        .screen-category-row {
          display: flex;
          gap: 4px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .screen-cat-chip {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          padding: 3px 6px;
          border-radius: 6px;
          font-size: 0.65rem;
          font-weight: 600;
        }
        .screen-notif-preview {
          background: #FFFFFF;
          border: 1.5px solid #10B981;
          border-radius: 10px;
          padding: 8px;
          display: flex;
          gap: 6px;
          align-items: center;
          margin-bottom: 8px;
          box-shadow: 0 4px 10px rgba(16, 185, 129, 0.15);
        }
        .notif-preview-bell {
          font-size: 1rem;
        }
        .notif-preview-body strong {
          display: block;
          font-size: 0.7rem;
          color: #0A5C36;
        }
        .notif-preview-body span {
          font-size: 0.6rem;
          color: #475569;
        }
        .screen-worker-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 8px;
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .screen-worker-avatar {
          font-size: 1.25rem;
        }
        .screen-worker-info strong {
          display: block;
          font-size: 0.75rem;
          color: #0F172A;
        }
        .screen-worker-info span {
          font-size: 0.6rem;
          color: #64748B;
        }

        @media (max-width: 900px) {
          .app-showcase-card {
            flex-direction: column;
            padding: 2.25rem 1.5rem;
            text-align: center;
          }
          .showcase-left {
            max-width: 100%;
          }
          .showcase-features-list {
            grid-template-columns: 1fr;
            text-align: left;
          }
          .showcase-download-actions {
            justify-content: center;
          }
          .showcase-primary-dl-btn {
            width: 100%;
            justify-content: center;
          }
          .phone-mockup-wrap {
            margin: 1.5rem auto 0 auto;
          }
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
