import React from 'react';
import { 
  Star, 
  MapPin, 
  Phone, 
  Clock, 
  CheckCircle, 
  Navigation
} from 'lucide-react';

export default function MistriCard({ mistri, onHireClick, onViewDetails }) {
  const {
    name,
    category,
    phone,
    dailyRate,
    hourlyRate,
    experienceYears,
    location,
    skills = [],
    rating,
    reviewCount,
    totalHires,
    avatar,
    isVerified,
    availability = {},
    bio,
    distanceKm,
  } = mistri;

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=EBF7EE&color=0A5C36&bold=true`;

  const categoryBnMap = {
    'Raj Mistri': 'রাজ মিস্ত্রি',
    'Kath Mistri': 'কাঠ মিস্ত্রি',
    'Pipe Mistri': 'পাইপ মিস্ত্রি (প্লাম্বার)',
    'Electric Mistri': 'ইলেকট্রিক মিস্ত্রি',
    'Car Mechanic': 'গাড়ি ও মোটর মেকানিক',
    'AC Mistri': 'এসি টেকনিশিয়ান',
    'Day Labour': 'দিনমজুর ও সহযোগী',
    'Tiles & Marble Mistri': 'টাইলস ও মার্বেল মিস্ত্রি',
    'Painter Mistri': 'রং মিস্ত্রি',
    'Welder / Iron Mistri': 'ওয়েল্ডার ও গ্রিল মিস্ত্রি',
  };

  const shiftBnMap = {
    'Full Day (8 AM - 5 PM)': 'সারাদিন (সকাল ৮টা - বিকাল ৫টা)',
    'Morning (8 AM - 1 PM)': 'সকাল শিফট (৮টা - ১টা)',
    'Afternoon (1 PM - 6 PM)': 'বিকাল শিফট (১টা - ৬টা)',
    'Emergency Immediate': 'জরুরি তাৎক্ষণিক সেবা',
  };

  const rawShift = availability.shifts?.[0] || 'Full Day (8 AM - 5 PM)';
  const displayShift = shiftBnMap[rawShift] || rawShift;

  return (
    <div className="designer-card clean-mistri-card">
      {/* Header Profile Info */}
      <div className="profile-header-flex">
        <div className="avatar-container">
          <img 
            src={avatar || defaultAvatar} 
            alt={name} 
            className="avatar-img" 
            onError={(e) => { e.target.src = defaultAvatar; }}
          />
          {isVerified && Boolean(mistri.nidNumber && mistri.nidNumber.trim()) && (
            <div className="verified-badge-mini" title="যাচাইকৃত কারিগর">
              <CheckCircle size={13} />
            </div>
          )}
        </div>

        <div className="worker-info-meta">
          <div className="category-tags-line">
            {mistri.isSordar || mistri.teamSize > 0 || mistri.category === 'Sordar' || mistri.user?.role === 'agent' || mistri.role === 'agent' ? (
              <span className="badge badge-sordar">👑 এরিয়া সর্দার • {mistri.teamSize || mistri.user?.agentDetails?.teamSize || 15} জন কারিগর</span>
            ) : (
              <span className="badge badge-primary">🔨 {categoryBnMap[category] || category}</span>
            )}
            {distanceKm !== null && distanceKm !== undefined && (
              <span className="badge badge-distance">
                <Navigation size={10} />
                {distanceKm} কিমি দূরে
              </span>
            )}
          </div>
          <h3 className="worker-title-name" onClick={() => onViewDetails(mistri)}>{name}</h3>
          
          <div className="area-location-row">
            <MapPin size={12} className="loc-pin" />
            <span>{location?.area || 'এলাকা'}, {location?.city || 'বাংলাদেশ'}</span>
          </div>
        </div>

        {/* Rating Score */}
        <div className="rating-pill-wrap">
          <div className="score-tag">
            <Star size={12} className="star-icon" />
            <span className="score-value">{rating ? rating.toFixed(1) : '4.8'}</span>
          </div>
          <span className="hires-subtext">{totalHires || 0} টি কাজ সম্পন্ন</span>
        </div>
      </div>

      {/* Bio Description */}
      <p className="short-bio-text">
        {bio ? (bio.length > 85 ? bio.substring(0, 85) + '...' : bio) : 'দক্ষ ও বিশ্বস্ত কারিগর।'}
      </p>

      {/* Skills Badges */}
      <div className="skills-badge-wrap">
        {skills.slice(0, 3).map((skill, idx) => (
          <span key={idx} className="skill-chip-item">
            {skill}
          </span>
        ))}
        {skills.length > 3 && (
          <span className="skill-chip-item more-chip">+{skills.length - 3} আরো</span>
        )}
      </div>

      {/* Schedule Bar */}
      <div className="timing-strip">
        <div className="shift-text">
          <Clock size={12} />
          <span>{displayShift}</span>
        </div>
        <span className="experience-tag">{experienceYears}+ বছরের অভিজ্ঞতা</span>
      </div>

      {/* Price & Action Button Footer */}
      <div className="card-bottom-action">
        <div className="pricing-group">
          <div className="price-main">
            <span className="taka-symbol">৳</span>
            <span className="amount-num">{dailyRate}</span>
            <span className="unit-label">/দিন</span>
          </div>
          {hourlyRate > 0 && (
            <span className="hourly-label">বা ৳{hourlyRate}/ঘণ্টা</span>
          )}
        </div>

        <div className="btn-actions-group">
          <button 
            type="button"
            className="btn btn-secondary btn-sm details-circle-btn"
            onClick={() => onViewDetails(mistri)}
          >
            বিস্তারিত
          </button>
          <button 
            type="button"
            className="btn btn-primary btn-sm hire-circle-btn"
            onClick={() => onHireClick(mistri)}
          >
            <Phone size={13} />
            <span>হায়ার ও কল</span>
          </button>
        </div>
      </div>

      <style>{`
        .clean-mistri-card {
          padding: 1.35rem;
          display: flex;
          flex-direction: column;
          background: #FFFFFF;
          border-radius: var(--radius-lg);
          width: 100%;
          box-sizing: border-box;
          overflow: hidden;
        }
        .profile-header-flex {
          display: flex;
          align-items: flex-start;
          gap: 0.95rem;
          margin-bottom: 0.75rem;
        }
        .avatar-container {
          position: relative;
          width: 52px;
          height: 52px;
          flex-shrink: 0;
        }
        .avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 14px;
          object-fit: cover;
          border: 1px solid var(--border-subtle);
        }
        .verified-badge-mini {
          position: absolute;
          bottom: -3px;
          right: -3px;
          background: #10B981;
          color: #FFF;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #FFFFFF;
        }
        .worker-info-meta {
          flex: 1;
        }
        .category-tags-line {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-bottom: 0.3rem;
          flex-wrap: wrap;
        }
        .badge-sordar {
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid #FDE68A;
          font-weight: 700;
        }
        .worker-title-name {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
          cursor: pointer;
          transition: var(--transition);
          line-height: 1.25;
          margin-bottom: 0.2rem;
        }
        .worker-title-name:hover {
          color: var(--brand-primary);
        }
        .area-location-row {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .loc-pin {
          color: var(--brand-primary);
        }
        .rating-pill-wrap {
          text-align: right;
          flex-shrink: 0;
        }
        .score-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          background: #FEF3C7;
          border: 1px solid #FDE68A;
          padding: 0.15rem 0.45rem;
          border-radius: var(--radius-full);
        }
        .star-icon {
          color: #D97706;
          fill: #D97706;
        }
        .score-value {
          font-size: 0.8rem;
          font-weight: 700;
          color: #92400E;
        }
        .hires-subtext {
          display: block;
          font-size: 0.675rem;
          color: var(--brand-accent);
          font-weight: 600;
          margin-top: 0.25rem;
        }
        .short-bio-text {
          font-size: 0.825rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 0.85rem;
          flex: 1;
        }
        .skills-badge-wrap {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          flex-wrap: wrap;
          margin-bottom: 0.85rem;
        }
        .skill-chip-item {
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          font-size: 0.725rem;
          padding: 0.18rem 0.5rem;
          border-radius: var(--radius-xs);
          font-weight: 500;
        }
        .more-chip {
          background: var(--brand-primary-light);
          color: var(--brand-primary);
          border-color: #D1FAE5;
        }
        .timing-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--bg-surface-elevated);
          padding: 0.45rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }
        .shift-text {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-weight: 500;
        }
        .experience-tag {
          font-weight: 600;
          color: var(--text-primary);
        }
        .card-bottom-action {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.85rem;
          border-top: 1px solid var(--border-subtle);
        }
        .price-main {
          display: flex;
          align-items: baseline;
          gap: 0.15rem;
        }
        .taka-symbol {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--brand-primary);
        }
        .amount-num {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .unit-label {
          font-size: 0.725rem;
          color: var(--text-muted);
        }
        .hourly-label {
          font-size: 0.7rem;
          color: var(--text-dim);
        }
        .btn-actions-group {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .details-circle-btn {
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          padding: 0.4rem 0.75rem;
        }
        .hire-circle-btn {
          border-radius: var(--radius-full);
          font-size: 0.825rem;
          padding: 0.45rem 0.95rem;
        }

        @media (max-width: 480px) {
          .clean-mistri-card {
            padding: 1.1rem;
          }
          .profile-header-flex {
            gap: 0.75rem;
          }
          .avatar-container {
            width: 46px;
            height: 46px;
          }
        }

        @media (max-width: 370px) {
          .card-bottom-action {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }
          .btn-actions-group {
            width: 100%;
          }
          .btn-actions-group button {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
