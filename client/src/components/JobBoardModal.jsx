import React, { useState, useEffect } from 'react';
import { 
  X, 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Briefcase, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Lock, 
  RefreshCw,
  Layers,
  Sparkles
} from 'lucide-react';

export default function JobBoardModal({ user, onClose, onOpenAuth }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchKeyword, setSearchKeyword] = useState('');

  // Application state
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [applicationNote, setApplicationNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState({ text: '', type: '' });

  const categories = [
    'Raj Mistri',
    'Kath Mistri',
    'Pipe Mistri',
    'Electric Mistri',
    'Car Mechanic',
    'AC Mistri',
    'Day Labour',
    'Tiles & Marble Mistri',
    'Painter Mistri',
    'Welder / Iron Mistri',
  ];

  const categoryLabelsBn = {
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

  const fetchJobs = async () => {
    setLoading(true);
    setActionMsg({ text: '', type: '' });
    try {
      const params = new URLSearchParams();
      if (selectedArea.trim()) params.append('area', selectedArea.trim());
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
      if (searchKeyword.trim()) params.append('search', searchKeyword.trim());

      const token = localStorage.getItem('mistri_q_token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/mistris/jobs/available?${params.toString()}`, { headers });
      if (res.ok) {
        setJobs(await res.json());
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedCategory]);

  const handleApply = async (jobId) => {
    if (!user) {
      onClose();
      onOpenAuth('login');
      return;
    }

    if (user.role !== 'mistri' && user.role !== 'agent') {
      setActionMsg({
        text: 'কাজের জন্য আবেদন করতে কারিগর বা এরিয়া সর্দার একাউন্টে লগইন করুন।',
        type: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('mistri_q_token');
      const res = await fetch(`/api/mistris/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ note: applicationNote }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'আবেদন সম্পন্ন করা যায়নি।');

      setActionMsg({
        text: '✓ আপনার আবেদন সফলভাবে পাঠানো হয়েছে! অ্যাডমিন উভয় পক্ষের সাথে যোগাযোগ করে কাজ নিশ্চিত করবেন।',
        type: 'success',
      });
      setApplyingJobId(null);
      setApplicationNote('');
      fetchJobs();
    } catch (err) {
      setActionMsg({ text: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content job-board-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="job-board-badge">
              <Sparkles size={14} />
              <span>কারিগর ও সর্দারদের কাজের সন্ধান বোর্ড</span>
            </div>
            <h2 className="modal-title">এলাকাভিত্তিক নতুন কাজের তালিকা (Job Board)</h2>
            <p className="modal-subtitle">
              গ্রাহকদের অপেক্ষমান কাজ খুঁজুন ও কাজের জন্য আবেদন পাঠান। অ্যাডমিন সমন্বয় করে বুকিং নিশ্চিত করবেন।
            </p>
          </div>
          <button className="btn-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="job-filter-bar">
          <div className="filter-item">
            <label className="filter-lbl">
              <Layers size={13} />
              <span>পেশা</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="All">সকল পেশার কাজ</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {categoryLabelsBn[c] || c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item area-item">
            <label className="filter-lbl">
              <MapPin size={13} />
              <span>এলাকা খুঁজুন</span>
            </label>
            <div className="input-with-btn">
              <input
                type="text"
                placeholder="যেমন: মিরপুর, ধানমন্ডি, বাড্ডা, উত্তরা..."
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
                className="filter-input"
              />
              <button type="button" className="btn btn-primary btn-sm" onClick={fetchJobs}>
                <Search size={14} />
                <span>খুঁজুন</span>
              </button>
            </div>
          </div>
        </div>

        {actionMsg.text && (
          <div className={`alert-box ${actionMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {actionMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            <span>{actionMsg.text}</span>
          </div>
        )}

        {/* Notice on Direct Numbers */}
        <div className="privacy-pill-notice">
          <Lock size={13} />
          <span>নিরাপত্তা নীতি: গ্রাহক বা কারিগর কারও ব্যক্তিগত মোবাইল নম্বর সরাসরি দৃশ্যমান নয়। অ্যাডমিন প্যানেল থেকে ফোনে যাচাই করে কাজ চূড়ান্ত করা হয়।</span>
        </div>

        {/* Jobs List */}
        <div className="jobs-scroll-area">
          {loading ? (
            <div className="loading-state">
              <RefreshCw size={26} className="spinning" />
              <span>আপনার এলাকার কাজগুলো খোঁজা হচ্ছে...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-jobs-card">
              <Briefcase size={44} className="empty-icon" />
              <h4>বর্তমানে এই এলাকায় কোনো অপেক্ষমান কাজ নেই</h4>
              <p>অন্য কোনো এলাকা বা পেশা নির্বাচন করে খুঁজুন অথবা কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedArea('');
                  setSelectedCategory('All');
                  fetchJobs();
                }}
              >
                সকল কাজ দেখুন
              </button>
            </div>
          ) : (
            <div className="jobs-cards-grid">
              {jobs.map((job) => (
                <div key={job._id} className="job-card designer-card">
                  <div className="job-card-top">
                    <span className="badge badge-primary">{categoryLabelsBn[job.category] || job.category}</span>
                    <span className="job-rate-tag">৳ {job.agreedRate} /দৈনিক</span>
                  </div>

                  <h3 className="job-title-desc">{job.workDescription || `${job.category} কাজের রিকোয়েস্ট`}</h3>

                  <div className="job-meta-list">
                    <div className="job-meta-item">
                      <MapPin size={13} className="meta-icon" />
                      <span>{job.location}</span>
                    </div>
                    <div className="job-meta-item">
                      <Calendar size={13} className="meta-icon" />
                      <span>তারিখ: {job.scheduledDate}</span>
                    </div>
                    <div className="job-meta-item">
                      <Clock size={13} className="meta-icon" />
                      <span>{job.scheduledShift}</span>
                    </div>
                  </div>

                  <div className="job-client-row">
                    <div className="client-masked-info">
                      <span className="client-name">{job.customerName}</span>
                      <span className="client-masked-phone">
                        <Lock size={10} /> {job.maskedPhone}
                      </span>
                    </div>
                    <span className="applicants-badge">
                      {job.applicantsCount > 0 ? `${job.applicantsCount} জন আবেদন করেছেন` : 'নতুন কাজ'}
                    </span>
                  </div>

                  {applyingJobId === job._id ? (
                    <div className="apply-input-box">
                      <textarea
                        rows="2"
                        className="apply-textarea"
                        placeholder="আপনার অভিজ্ঞতা বা দলের বিবরণ লিখুন (ঐচ্ছিক)..."
                        value={applicationNote}
                        onChange={(e) => setApplicationNote(e.target.value)}
                      ></textarea>
                      <div className="apply-btn-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setApplyingJobId(null)}
                        >
                          বাতিল
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={submitting}
                          onClick={() => handleApply(job._id)}
                        >
                          <Send size={13} />
                          <span>{submitting ? 'পাঠানো হচ্ছে...' : 'আবেদন নিশ্চিত করুন'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="job-card-footer">
                      {job.hasApplied ? (
                        <div className="applied-pill">
                          <CheckCircle size={14} />
                          <span>ইতিপূর্বে আবেদন করেছেন (অ্যাডমিন পর্যালোচনায়)</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm btn-block-apply"
                          onClick={() => {
                            if (!user) {
                              onClose();
                              onOpenAuth('login');
                              return;
                            }
                            setApplyingJobId(job._id);
                          }}
                        >
                          <Send size={13} />
                          <span>এই কাজের জন্য আবেদন করুন</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <style>{`
          .job-board-modal {
            max-width: 820px;
            padding: 2rem;
            background: #FFFFFF;
            border-radius: var(--radius-xl);
            max-height: 90vh;
            display: flex;
            flex-direction: column;
          }
          .job-board-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            padding: 0.25rem 0.75rem;
            background: #EBF7EE;
            color: var(--brand-primary);
            border-radius: var(--radius-full);
            font-size: 0.8rem;
            font-weight: 700;
            margin-bottom: 0.4rem;
          }
          .job-filter-bar {
            display: flex;
            gap: 1rem;
            margin: 1.25rem 0 0.75rem 0;
            padding: 1rem;
            background: #F8FAFC;
            border: 1px solid var(--border-subtle);
            border-radius: var(--radius-lg);
          }
          .filter-item {
            display: flex;
            flex-direction: column;
            gap: 0.35rem;
          }
          .area-item {
            flex: 1;
          }
          .filter-lbl {
            display: flex;
            align-items: center;
            gap: 0.35rem;
            font-size: 0.8rem;
            font-weight: 600;
            color: var(--text-muted);
          }
          .filter-select, .filter-input {
            padding: 0.55rem 0.85rem;
            border: 1px solid var(--border-subtle);
            border-radius: var(--radius-md);
            font-size: 0.875rem;
            background: #FFFFFF;
            outline: none;
          }
          .input-with-btn {
            display: flex;
            gap: 0.5rem;
          }
          .input-with-btn .filter-input {
            flex: 1;
          }
          .privacy-pill-notice {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.55rem 0.85rem;
            background: #F1F5F9;
            border-radius: var(--radius-md);
            font-size: 0.8rem;
            color: var(--text-muted);
            margin-bottom: 1rem;
          }
          .jobs-scroll-area {
            flex: 1;
            overflow-y: auto;
            padding-right: 0.25rem;
          }
          .jobs-cards-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }
          .job-card {
            padding: 1.25rem;
            background: #FFFFFF;
            border: 1px solid var(--border-subtle);
            border-radius: var(--radius-lg);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: var(--transition);
          }
          .job-card:hover {
            border-color: #CBD5E1;
            box-shadow: var(--shadow-card);
          }
          .job-card-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.75rem;
          }
          .job-rate-tag {
            font-size: 0.95rem;
            font-weight: 800;
            color: var(--brand-primary);
          }
          .job-title-desc {
            font-size: 1rem;
            font-weight: 700;
            color: var(--text-primary);
            margin-bottom: 0.75rem;
            line-height: 1.4;
          }
          .job-meta-list {
            display: flex;
            flex-direction: column;
            gap: 0.35rem;
            margin-bottom: 0.9rem;
          }
          .job-meta-item {
            display: flex;
            align-items: center;
            gap: 0.45rem;
            font-size: 0.825rem;
            color: var(--text-muted);
          }
          .meta-icon {
            color: var(--text-dim);
          }
          .job-client-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0.6rem 0.75rem;
            background: #F8FAFC;
            border-radius: var(--radius-md);
            font-size: 0.8rem;
            margin-bottom: 0.9rem;
          }
          .client-masked-info {
            display: flex;
            flex-direction: column;
          }
          .client-name {
            font-weight: 700;
            color: var(--text-primary);
          }
          .client-masked-phone {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            color: var(--text-muted);
            font-family: monospace;
          }
          .applicants-badge {
            font-size: 0.75rem;
            color: var(--brand-secondary, #F59E0B);
            font-weight: 600;
          }
          .btn-block-apply {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.45rem;
          }
          .applied-pill {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.4rem;
            padding: 0.5rem;
            background: #ECFDF5;
            color: #059669;
            border-radius: var(--radius-md);
            font-size: 0.825rem;
            font-weight: 600;
          }
          .apply-input-box {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }
          .apply-textarea {
            width: 100%;
            padding: 0.5rem;
            border: 1px solid var(--border-subtle);
            border-radius: var(--radius-md);
            font-size: 0.85rem;
            outline: none;
            resize: none;
          }
          .apply-btn-actions {
            display: flex;
            justify-content: flex-end;
            gap: 0.5rem;
          }
          .empty-jobs-card {
            text-align: center;
            padding: 3rem 1.5rem;
            color: var(--text-muted);
          }
          .empty-icon {
            color: var(--text-dim);
            margin-bottom: 0.75rem;
          }
          @media (max-width: 640px) {
            .jobs-cards-grid {
              grid-template-columns: 1fr;
            }
            .job-filter-bar {
              flex-direction: column;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
