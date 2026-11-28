import React from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Navigation,
  Layers
} from 'lucide-react';

export default function HeroSection({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedArea,
  setSelectedArea,
  selectedDate,
  setSelectedDate,
  userCoords,
  onUseMyLocation,
  isDetectingLocation,
  onSearchSubmit,
}) {
  const quickAreas = ['Mirpur', 'Dhanmondi', 'Uttara', 'Mohammadpur', 'Gulshan'];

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

  const topCategories = [
    { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', icon: '🧱' },
    { name: 'Pipe Mistri', label: 'প্লাম্বার', icon: '🔧' },
    { name: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', icon: '⚡' },
    { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', icon: '🪚' },
    { name: 'Painter Mistri', label: 'রং মিস্ত্রি', icon: '🎨' },
    { name: 'AC Mistri', label: 'এসি ও ফ্রিজ', icon: '❄️' },
  ];

  return (
    <section className="hero-clean-section">
      <div className="container">
        {/* Simple & Elegant Header */}
        <div className="hero-text-center">
          <div className="subtle-trust-pill">
            <span className="trust-indicator-dot"></span>
            <span className="trust-pill-text">১০০% যাচাইকৃত ও বিশ্বস্ত কারিগর সেবা — সমগ্র বাংলাদেশ</span>
            <a
              href="/Mistri_Q_v1.0.0.apk"
              download="Mistri_Q_v1.0.0.apk"
              style={{ marginLeft: 8, color: '#059669', textDecoration: 'none', fontWeight: 700 }}
              title="Mistri_Q Android App Download"
            >
              • 📲 মোবাইল অ্যাপ ইনস্টল করুন
            </a>
          </div>

          <h1 className="hero-clean-title">
            আপনার এলাকায় বিশ্বস্ত <br className="hero-title-br" />
            <span className="highlight-text">কারিগর ও মিস্ত্রি</span> খুঁজুন
          </h1>
          <p className="hero-clean-desc">
            রাজ মিস্ত্রি, কাঠ মিস্ত্রি, প্লাম্বার বা ইলেকট্রিশিয়ান — রেটিং, অভিজ্ঞতা ও দূরত্ব অনুযায়ী সরাসরি ফোন করে হায়ার করুন।
          </p>
        </div>

        {/* Floating Unified Search Bar */}
        <div className="clean-search-card">
          <div className="search-inputs-grid">
            {/* 1. Category */}
            <div className="search-col cat-col">
              <label className="col-label">
                <Layers size={13} className="label-icon" />
                <span>পেশা / ক্যাটাগরি</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value)}
                className="clean-select"
              >
                <option value="All">সকল পেশা ও কাজের মিস্ত্রি</option>
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {tradeLabelsBn[c.name] || c.label || c.name} {c.count > 0 ? `(${c.count})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-separator"></div>

            {/* 2. Location (Flex 1.6 to prevent wrapping) */}
            <div className="search-col location-col">
              <div className="label-between">
                <label className="col-label">
                  <MapPin size={13} className="label-icon" />
                  <span>অবস্থান / জেলা</span>
                </label>
                <button
                  type="button"
                  className={`gps-pill-btn ${userCoords ? 'active' : ''}`}
                  onClick={onUseMyLocation}
                  title="আমার জিপিএস লোকেশন নিন"
                >
                  <Navigation size={11} className={isDetectingLocation ? 'spinning' : ''} />
                  <span>{userCoords ? '✓ জিপিএস' : isDetectingLocation ? '...' : 'জিপিএস'}</span>
                </button>
              </div>
              <input
                type="text"
                placeholder="যেমন: মিরপুর, ঢাকা বা জেলা..."
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="clean-input"
              />
            </div>

            <div className="col-separator"></div>

            {/* 3. Date */}
            <div className="search-col date-col">
              <label className="col-label">
                <Calendar size={13} className="label-icon" />
                <span>কাজের তারিখ</span>
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                placeholder="আজই / তারিখ (ঐচ্ছিক)"
                className="clean-input date-input"
              />
            </div>

            {/* Search Action Button */}
            <button className="btn btn-primary search-action-btn" onClick={onSearchSubmit}>
              <Search size={16} />
              <span className="whitespace-nowrap">কারিগর খুঁজুন</span>
            </button>
          </div>
        </div>

        {/* 3 Trust Badges Below Card */}
        <div className="hero-trust-badges-row">
          <span className="trust-badge-item">✓ ৬৪ জেলায় সেবা</span>
          <span className="trust-badge-dot">•</span>
          <span className="trust-badge-item">✓ সরাসরি নিশ্চিত কল</span>
          <span className="trust-badge-dot">•</span>
          <span className="trust-badge-item">✓ কোনো লুকানো ফি নেই</span>
        </div>

        {/* Popular Category Chips Above the Fold */}
        <div className="hero-popular-categories-bar">
          <span className="popular-bar-label">জনপ্রিয়:</span>
          <div className="popular-chips-wrap">
            {topCategories.map((tc) => (
              <button
                key={tc.name}
                type="button"
                className={`popular-chip-btn ${selectedCategory === tc.name ? 'active' : ''}`}
                onClick={() => onSelectCategory(tc.name)}
              >
                <span>{tc.icon}</span>
                <span>{tc.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .hero-clean-section {
          padding: 2rem 0 1.25rem 0;
        }
        .hero-text-center {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 1.5rem auto;
        }
        .subtle-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          color: var(--brand-primary);
          padding: 0.35rem 0.95rem;
          border-radius: var(--radius-full);
          font-size: 0.85rem;
          font-weight: 600;
          font-family: var(--font-bengali), var(--font-primary);
          line-height: 1.4;
          margin-bottom: 0.75rem;
        }
        .trust-pill-text {
          font-family: var(--font-bengali);
          letter-spacing: 0.02em;
          display: inline-flex;
          align-items: baseline;
          gap: 0.25rem;
        }
        .trust-indicator-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--brand-accent);
          flex-shrink: 0;
        }
        .hero-clean-title {
          font-size: 2.5rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.22;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }
        .hero-title-br {
          display: block;
        }
        .highlight-text {
          color: var(--brand-primary);
        }
        .hero-clean-desc {
          font-size: 1rem;
          color: var(--text-muted);
          line-height: 1.5;
        }
        .clean-search-card {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 1.15rem 1.35rem;
          max-width: 1040px;
          margin: 0 auto 1rem auto;
          box-shadow: 0 10px 30px -5px rgba(15, 23, 42, 0.08);
        }
        .search-inputs-grid {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }
        .search-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
        }
        .location-col {
          flex: 1.6;
        }
        .date-col {
          flex: 0.9;
        }
        .col-label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.725rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 0.25rem;
        }
        .label-icon {
          color: var(--brand-primary);
        }
        .label-between {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin-bottom: 0.15rem;
        }
        .gps-pill-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          background: #E0F2FE;
          border: 1px solid #BAE6FD;
          color: #0369A1;
          font-size: 0.675rem;
          font-weight: 700;
          padding: 0.12rem 0.45rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }
        .gps-pill-btn:hover {
          background: #BAE6FD;
        }
        .gps-pill-btn.active {
          background: #D1FAE5;
          border-color: #A7F3D0;
          color: #065F46;
        }
        .clean-input, .clean-select {
          width: 100%;
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 0.925rem;
          font-weight: 600;
          outline: none;
          font-family: inherit;
        }
        .clean-input::placeholder {
          color: var(--text-dim);
          font-weight: 400;
          font-size: 0.85rem;
        }
        .col-separator {
          width: 1px;
          height: 38px;
          background: var(--border-subtle);
        }
        .search-action-btn {
          padding: 0.85rem 1.65rem;
          font-size: 0.95rem;
          border-radius: var(--radius-lg);
          font-weight: 700;
        }
        .hero-trust-badges-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-top: 0.85rem;
          font-size: 0.825rem;
          color: var(--text-muted);
          font-weight: 600;
          flex-wrap: wrap;
        }
        .trust-badge-item {
          display: inline-flex;
          align-items: center;
          color: var(--brand-primary);
        }
        .trust-badge-dot {
          color: #CBD5E1;
        }
        .hero-popular-categories-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.65rem;
          margin-top: 1.25rem;
          flex-wrap: wrap;
        }
        .popular-bar-label {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-muted);
        }
        .popular-chips-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .popular-chip-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          padding: 0.3rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
          cursor: pointer;
          transition: var(--transition);
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .popular-chip-btn:hover {
          border-color: var(--brand-primary);
          color: var(--brand-primary);
          transform: translateY(-1px);
        }
        .popular-chip-btn.active {
          background: #EBF7EE;
          border-color: var(--brand-primary);
          color: var(--brand-primary);
          font-weight: 700;
        }

        @media (max-width: 900px) {
          .hero-clean-title {
            font-size: 2.1rem;
          }
          .search-inputs-grid {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }
          .col-separator {
            display: none;
          }
          .search-action-btn {
            width: 100%;
          }
        }

        @media (max-width: 600px) {
          .hero-clean-section {
            padding: 1.75rem 0 1rem 0;
          }
          .hero-clean-title {
            font-size: 1.65rem;
          }
          .hero-clean-desc {
            font-size: 0.9rem;
          }
          .subtle-trust-pill {
            padding: 0.35rem 0.65rem;
            font-size: 0.75rem;
            max-width: 100%;
            text-align: center;
          }
          .clean-search-card {
            padding: 1rem 0.85rem;
            border-radius: var(--radius-lg);
          }
          .nationwide-info-row {
            font-size: 0.75rem;
          }
        }
      `}</style>
    </section>
  );
}
