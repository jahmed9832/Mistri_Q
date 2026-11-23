import React from 'react';
import { 
  X, 
  Star, 
  MapPin, 
  Calendar, 
  Clock, 
  Award, 
  CheckCircle, 
  Phone, 
  ShieldCheck, 
  Wrench,
  ThumbsUp
} from 'lucide-react';

export default function MistriDetailModal({ mistri, onClose, onHireClick }) {
  if (!mistri) return null;

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(mistri.name)}&background=EBF7EE&color=0A5C36&bold=true`;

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
    'Morning (8 AM - 1 PM)': 'সকাল শিফট (সকাল ৮টা - দুপুর ১টা)',
    'Afternoon (1 PM - 6 PM)': 'বিকাল শিফট (দুপুর ১টা - সন্ধ্যা ৬টা)',
    'Emergency Immediate': 'জরুরি তাৎক্ষণিক সেবা',
  };

  const dayBnMap = {
    'Saturday': 'শনিবার',
    'Sunday': 'রবিবার',
    'Monday': 'সোমবার',
    'Tuesday': 'মঙ্গলবার',
    'Wednesday': 'বুধবার',
    'Thursday': 'বৃহস্পতিবার',
    'Friday': 'শুক্রবার',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content mistri-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="detail-modal-header">
          <button className="btn-close detail-close" onClick={onClose} title="বন্ধ করুন"><X size={20} /></button>
          
          <div className="detail-profile-hero">
            <img 
              src={mistri.avatar || defaultAvatar} 
              alt={mistri.name} 
              className="detail-avatar"
              onError={(e) => { e.target.src = defaultAvatar; }}
            />
            <div className="detail-hero-info">
              <div className="badge-line">
                <span className="badge badge-primary">{categoryBnMap[mistri.category] || mistri.category}</span>
                {mistri.isVerified && Boolean(mistri.nidNumber && mistri.nidNumber.trim()) && (
                  <span className="badge badge-success">
                    <ShieldCheck size={12} />
                    যাচাইকৃত পেশাদার কারিগর
                  </span>
                )}
              </div>
              <h2 className="detail-name">{mistri.name}</h2>
              <div className="detail-loc-row">
                <MapPin size={14} className="detail-loc-icon" />
                <span>{mistri.location?.address || mistri.location?.area || 'এলাকা'}, {mistri.location?.city || 'বাংলাদেশ'}</span>
              </div>
            </div>

            <div className="detail-hero-pricing">
              <span className="detail-price-amt">৳ {mistri.dailyRate}</span>
              <span className="detail-price-sub">প্রতি দিন (৮ ঘণ্টা)</span>
              {mistri.hourlyRate > 0 && (
                <span className="detail-hourly-tag">বা ৳{mistri.hourlyRate}/ঘণ্টা</span>
              )}
            </div>
          </div>
        </div>

        <div className="detail-body">
          {/* Quick Stats Grid */}
          <div className="detail-stats-grid">
            <div className="d-stat-box">
              <Star size={18} color="#FFAA00" fill="#FFAA00" />
              <div>
                <span className="d-stat-val">{mistri.rating ? mistri.rating.toFixed(1) : '4.8'}</span>
                <span className="d-stat-lbl">{mistri.reviewCount || 12} টি কাস্টমার রিভিউ</span>
              </div>
            </div>

            <div className="d-stat-box">
              <Award size={18} color="#10B981" />
              <div>
                <span className="d-stat-val">{mistri.experienceYears}+ বছর</span>
                <span className="d-stat-lbl">বাস্তব কাজের অভিজ্ঞতা</span>
              </div>
            </div>

            <div className="d-stat-box">
              <ThumbsUp size={18} color="#0A5C36" />
              <div>
                <span className="d-stat-val">{mistri.totalHires || 0} টি</span>
                <span className="d-stat-lbl">সফল কাজ সম্পন্ন</span>
              </div>
            </div>
          </div>

          {/* About Bio */}
          <div className="detail-section">
            <h4 className="section-title">কারিগর সম্পর্কে</h4>
            <p className="detail-bio-text">{mistri.bio || 'দক্ষ ও নির্ভরযোগ্য কারিগর।'}</p>
          </div>

          {/* Verified Skills */}
          <div className="detail-section">
            <h4 className="section-title">কাজের প্রধান দক্ষতাসমূহ</h4>
            <div className="detail-skills-wrap">
              {(mistri.skills || []).map((skill, idx) => (
                <div key={idx} className="detail-skill-chip">
                  <CheckCircle size={14} className="skill-check" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Availability Schedule */}
          <div className="detail-section">
            <h4 className="section-title">কাজের শিডিউল ও প্রাপ্যতা</h4>
            <div className="schedule-detail-box">
              <div className="sched-col">
                <span className="sched-heading">কাজের শিফট:</span>
                {(mistri.availability?.shifts || ['Full Day (8 AM - 5 PM)']).map((s, idx) => (
                  <div key={idx} className="sched-pill">
                    <Clock size={12} />
                    <span>{shiftBnMap[s] || s}</span>
                  </div>
                ))}
              </div>
              <div className="sched-col">
                <span className="sched-heading">কাজের দিনসমূহ:</span>
                <div className="days-flex">
                  {(mistri.availability?.days || ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']).map((d, idx) => (
                    <span key={idx} className="day-badge">{dayBnMap[d] || d}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Call to Action */}
          <div className="detail-footer-cta">
            <div className="cta-left">
              <span className="guarantee-text">🛡️ কোয়ালিটি কাজের নিশ্চয়তা ও সরাসরি যোগাযোগ</span>
            </div>
            <button 
              className="btn btn-primary btn-lg detail-hire-btn"
              onClick={() => onHireClick(mistri)}
            >
              <Phone size={18} />
              <span>হায়ার ও কল দিন</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .mistri-detail-modal {
          max-width: 680px;
          width: 100%;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          background: #FFFFFF;
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-subtle);
          box-shadow: 0 20px 45px -10px rgba(15, 23, 42, 0.2);
          overflow: hidden;
          position: relative;
        }
        .detail-modal-header {
          position: relative;
          background: #F8FAFC;
          padding: 1.5rem 1.75rem;
          border-bottom: 1px solid var(--border-subtle);
          flex-shrink: 0;
        }
        .detail-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--text-secondary);
          transition: var(--transition);
        }
        .detail-close:hover {
          background: #F1F5F9;
          color: var(--text-primary);
        }
        .detail-profile-hero {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          min-width: 0;
          width: 100%;
        }
        .detail-avatar {
          width: 72px;
          height: 72px;
          border-radius: 16px;
          object-fit: cover;
          border: 2px solid var(--border-subtle);
          flex-shrink: 0;
        }
        .detail-hero-info {
          flex: 1;
          min-width: 0;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        .badge-line {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.35rem;
          flex-wrap: wrap;
        }
        .detail-name {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
          line-height: 1.3;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        .detail-loc-row {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.825rem;
          color: var(--text-muted);
          word-break: break-word;
        }
        .detail-loc-icon {
          color: var(--brand-primary);
          flex-shrink: 0;
        }
        .detail-hero-pricing {
          text-align: right;
          flex-shrink: 0;
        }
        .detail-price-amt {
          display: block;
          font-size: 1.6rem;
          font-weight: 900;
          color: var(--brand-primary);
          line-height: 1.1;
        }
        .detail-price-sub {
          display: block;
          font-size: 0.725rem;
          color: var(--text-muted);
        }
        .detail-hourly-tag {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .detail-body {
          padding: 1.5rem 1.75rem;
          overflow-y: auto;
          flex: 1;
          -webkit-overflow-scrolling: touch;
        }
        .detail-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.85rem;
          margin-bottom: 1.5rem;
        }
        .d-stat-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
        }
        .d-stat-val {
          display: block;
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .d-stat-lbl {
          display: block;
          font-size: 0.7rem;
          color: var(--text-muted);
        }
        .detail-section {
          margin-bottom: 1.25rem;
        }
        .section-title {
          font-size: 0.825rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 0.5rem;
        }
        .detail-bio-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
          word-break: break-word;
        }
        .detail-skills-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .detail-skill-chip {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: #EBF7EE;
          border: 1px solid #D1FAE5;
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.825rem;
          color: var(--brand-primary);
          font-weight: 600;
        }
        .skill-check {
          color: var(--brand-primary);
          flex-shrink: 0;
        }
        .schedule-detail-box {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          background: #F8FAFC;
          border: 1px solid var(--border-subtle);
          padding: 1rem;
          border-radius: var(--radius-md);
        }
        .sched-heading {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 700;
          margin-bottom: 0.4rem;
        }
        .sched-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #FFFFFF;
          color: var(--text-secondary);
          border: 1px solid var(--border-subtle);
          font-size: 0.775rem;
          font-weight: 600;
          padding: 0.25rem 0.55rem;
          border-radius: var(--radius-full);
          margin-right: 0.4rem;
          margin-bottom: 0.4rem;
        }
        .days-flex {
          display: flex;
          gap: 0.35rem;
          flex-wrap: wrap;
        }
        .day-badge {
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          font-size: 0.725rem;
          padding: 0.2rem 0.5rem;
          border-radius: var(--radius-full);
          font-weight: 600;
        }
        .detail-footer-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 1.25rem;
          border-top: 1px solid var(--border-subtle);
          margin-top: 1.5rem;
        }
        .guarantee-text {
          font-size: 0.825rem;
          color: var(--text-muted);
        }
        .detail-hire-btn {
          border-radius: var(--radius-full);
          padding: 0.75rem 1.75rem;
        }
        @media (max-width: 640px) {
          .mistri-detail-modal {
            max-height: 94vh;
            border-radius: var(--radius-lg);
            margin: 0.5rem;
          }
          .detail-modal-header {
            padding: 1.25rem 1rem;
          }
          .detail-body {
            padding: 1.25rem 1rem;
          }
          .detail-profile-hero {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
          .detail-hero-pricing {
            text-align: left;
            width: 100%;
            display: flex;
            align-items: baseline;
            gap: 0.5rem;
            flex-wrap: wrap;
            background: #FFFFFF;
            padding: 0.5rem 0.75rem;
            border-radius: var(--radius-sm);
            border: 1px solid var(--border-subtle);
          }
          .detail-price-amt {
            display: inline-block;
            font-size: 1.35rem;
          }
          .detail-stats-grid {
            grid-template-columns: 1fr;
            gap: 0.5rem;
          }
          .schedule-detail-box {
            grid-template-columns: 1fr;
          }
          .detail-footer-cta {
            flex-direction: column;
            gap: 0.75rem;
            align-items: stretch;
          }
          .detail-hire-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
