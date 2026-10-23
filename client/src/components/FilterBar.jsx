import React from 'react';
import { ArrowUpDown, RotateCcw } from 'lucide-react';

export default function FilterBar({
  totalCount,
  searchKeyword,
  setSearchKeyword,
  maxPrice,
  setMaxPrice,
  sortOption,
  setSortOption,
  hasLocation,
  onResetFilters,
}) {
  return (
    <div className="filter-clean-bar">
      <div className="bar-left">
        <div className="count-pill">
          <span className="count-num">{totalCount}</span>
          <span className="count-text">জন কারিগর উপলব্ধ</span>
        </div>

        {/* Search input */}
        <div className="search-keyword-box">
          <input
            type="text"
            placeholder="দক্ষতা বা কারিগরের নাম খুঁজুন (যেমন: প্লাস্টার, ওয়্যারিং, স্যানিটারি)..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="keyword-input"
          />
        </div>
      </div>

      <div className="bar-right">
        {/* Price Slider */}
        <div className="price-slider-box">
          <div className="price-text-row">
            <span className="price-label">সর্বোচ্চ দৈনিক রেট:</span>
            <span className="price-val">৳ {maxPrice.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min="400"
            max="2500"
            step="50"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="clean-slider"
          />
        </div>

        {/* Sort Select */}
        <div className="sort-select-box">
          <ArrowUpDown size={13} className="sort-icon" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="clean-sort-dropdown"
          >
            <option value="highest_rated">★ সেরা রেটিং ও অভিজ্ঞতা (টপ রেটেড)</option>
            {hasLocation && (
              <option value="nearest">📍 নিকটবর্তী দূরত্বের মিস্ত্রি আগে</option>
            )}
            <option value="experience">💼 বেশি কাজের অভিজ্ঞতা সম্পন্ন আগে</option>
            <option value="hires">🏆 সফল কাজের সংখ্যা অনুযায়ী আগে</option>
            <option value="price_asc">৳ কম পারিশ্রমিক আগে</option>
            <option value="price_desc">৳ বেশি পারিশ্রমিক আগে</option>
          </select>
        </div>

        {/* Reset button */}
        <button className="reset-circle-btn" onClick={onResetFilters} title="ফিল্টার রিসেট করুন">
          <RotateCcw size={14} />
        </button>
      </div>

      <style>{`
        .filter-clean-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.25rem;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 0.85rem 1.25rem;
          margin-bottom: 2rem;
          box-shadow: var(--shadow-subtle);
          flex-wrap: wrap;
        }
        .bar-left {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex: 1;
          min-width: 280px;
        }
        .count-pill {
          display: flex;
          align-items: baseline;
          gap: 0.4rem;
          white-space: nowrap;
        }
        .count-num {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--brand-primary);
        }
        .count-text {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 600;
        }
        .search-keyword-box {
          flex: 1;
        }
        .keyword-input {
          width: 100%;
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          padding: 0.5rem 0.95rem;
          border-radius: var(--radius-full);
          color: var(--text-primary);
          font-size: 0.85rem;
          outline: none;
          transition: var(--transition);
        }
        .keyword-input:focus {
          border-color: var(--brand-primary);
          background: #FFFFFF;
          box-shadow: 0 0 0 3px rgba(10, 92, 54, 0.08);
        }
        .bar-right {
          display: flex;
          align-items: center;
          gap: 1.15rem;
          flex-wrap: wrap;
        }
        .price-slider-box {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          min-width: 170px;
        }
        .price-text-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .price-val {
          font-weight: 700;
          color: var(--brand-primary);
        }
        .clean-slider {
          accent-color: var(--brand-primary);
          cursor: pointer;
          height: 4px;
        }
        .sort-select-box {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          padding: 0.45rem 0.85rem;
          border-radius: var(--radius-full);
        }
        .sort-icon {
          color: var(--brand-primary);
        }
        .clean-sort-dropdown {
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 0.825rem;
          font-weight: 600;
          outline: none;
          cursor: pointer;
        }
        .clean-sort-dropdown option {
          background: #FFFFFF;
        }
        .reset-circle-btn {
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }
        .reset-circle-btn:hover {
          color: var(--brand-primary);
          border-color: var(--brand-primary);
          background: var(--brand-primary-light);
        }

        @media (max-width: 768px) {
          .filter-clean-bar {
            padding: 0.85rem;
            gap: 0.75rem;
            width: 100%;
            box-sizing: border-box;
          }
          .bar-left {
            min-width: 100%;
            flex-direction: column;
            align-items: stretch;
            gap: 0.65rem;
          }
          .search-keyword-box {
            width: 100%;
          }
          .bar-right {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem;
          }
          .price-slider-box {
            flex: 1;
            min-width: 0;
          }
          .sort-select-box {
            flex: 1;
            min-width: 0;
            padding: 0.4rem 0.55rem;
          }
          .clean-sort-dropdown {
            width: 100%;
            font-size: 0.75rem;
          }
        }

        @media (max-width: 480px) {
          .bar-right {
            flex-direction: column;
            align-items: stretch;
            gap: 0.65rem;
          }
          .price-slider-box, .sort-select-box {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
