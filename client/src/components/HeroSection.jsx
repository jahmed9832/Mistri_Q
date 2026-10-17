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
    'Kajer Bua': 'কাজের বুয়া ও গৃহকর্মী',
  };

  return (
    <section className="hero-clean-section">
      <div className="container">
        {/* Simple & Elegant Header */}
        <div className="hero-text-center">
          <div className="subtle-trust-pill">
            <span className="trust-indicator-dot"></span>
            <span className="trust-pill-text">100% যাচাইকৃত ও বিশ্বস্ত কারিগর সেবা — সমগ্র বাংলাদেশ</span>
          </div>

          <h1 className="hero-clean-title">
            আপনার এলাকায় বিশ্বস্ত <span className="highlight-text">কারিগর ও মিস্ত্রি</span> খুঁজুন
          </h1>
          <p className="hero-clean-desc">
            রাজ মিস্ত্রি, কাঠ মিস্ত্রি, প্লাম্বার বা ইলেকট্রিশিয়ান — রেটিং, অভিজ্ঞতা ও দূরত্ব অনুযায়ী সরাসরি ফোন করে হায়ার করুন।
          </p>
        </div>

        {/* Floating Unified Search Bar (Donezo Clean Style) */}
        <div className="clean-search-card">
          <div className="search-inputs-grid">
            {/* 1. Category */}
            <div className="search-col">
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

            {/* 2. Location (Nationwide) */}
            <div className="search-col">
              <div className="label-between">
                <label className="col-label">
                  <MapPin size={13} className="label-icon" />
                  <span>সার্ভিসের অবস্থান / জেলা</span>
                </label>
                <button
                  type="button"
                  className={`gps-pill-btn ${userCoords ? 'active' : ''}`}
                  onClick={onUseMyLocation}
                  title="আমার জিপিএস লোকেশন নিন"
                >
                  <Navigation size={11} className={isDetectingLocation ? 'spinning' : ''} />
                  <span>{userCoords ? '✓ জিপিএস সেট' : isDetectingLocation ? 'লোড হচ্ছে...' : 'আমার লোকেশন'}</span>
                </button>
              </div>
              <input
                type="text"
                placeholder="জেলা, শহর বা থানা (যেমন: ঢাকা, চট্টগ্রাম, সিলেট, ইত্যাদি)"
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
                className="clean-input date-input"
              />
            </div>

            {/* Search Action Button */}
            <button className="btn btn-primary search-action-btn" onClick={onSearchSubmit}>
              <Search size={16} />
              <span>কারিগর খুঁজুন</span>
            </button>
          </div>

          {/* Nationwide Service Notice */}
          <div className="nationwide-info-row">
            <span className="nationwide-badge-dot"></span>
            <span>সমগ্র বাংলাদেশে ৬৪টি জেলার যে-কোনো স্থান থেকে সরাসরি কল দিয়ে মিস্ত্রি বুকিং করুন। কোনো মধ্যস্বত্বভোগী বা লুকানো ফি নেই।</span>
          </div>
        </div>
      </div>

      <style>{`
        .hero-clean-section {
          padding: 2.75rem 0 1.5rem 0;
        }
        .hero-text-center {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 2rem auto;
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
          margin-bottom: 1rem;
        }
        .trust-pill-text {
          font-family: var(--font-bengali);
          letter-spacing: 0.02em;
          display: inline-flex;
          align-items: baseline;
          gap: 0.25rem;
        }
        .pill-pure-num {
          font-family: var(--font-primary), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-weight: 800;
          font-style: normal;
          color: var(--brand-primary);
          font-size: 0.925rem;
          line-height: 1;
        }
        .trust-indicator-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--brand-accent);
          flex-shrink: 0;
        }
        .hero-clean-title {
          font-size: 2.65rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.22;
          color: var(--text-primary);
          margin-bottom: 0.75rem;
        }
        .highlight-text {
          color: var(--brand-primary);
        }
        .hero-clean-desc {
          font-size: 1.05rem;
          color: var(--text-muted);
          line-height: 1.6;
        }
        .clean-search-card {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 1.25rem 1.5rem;
          max-width: 1040px;
          margin: 0 auto 1.75rem auto;
          box-shadow: 0 10px 30px -5px rgba(15, 23, 42, 0.08);
        }
        .search-inputs-grid {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .search-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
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
          gap: 0.3rem;
          background: #E0F2FE;
          border: 1px solid #BAE6FD;
          color: #0369A1;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.15rem 0.5rem;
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
          font-size: 0.95rem;
          font-weight: 600;
          outline: none;
          font-family: inherit;
        }
        .clean-input::placeholder {
          color: var(--text-dim);
          font-weight: 400;
          font-size: 0.875rem;
        }
        .col-separator {
          width: 1px;
          height: 38px;
          background: var(--border-subtle);
        }
        .search-action-btn {
          padding: 0.85rem 1.85rem;
          font-size: 1rem;
          border-radius: var(--radius-lg);
        }
        .nationwide-info-row {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          margin-top: 1rem;
          padding-top: 0.85rem;
          border-top: 1px solid var(--border-subtle);
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        .nationwide-badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--brand-accent);
          flex-shrink: 0;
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
