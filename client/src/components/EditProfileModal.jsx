import React, { useState } from 'react';
import { X, User, Phone, MapPin, DollarSign, Briefcase, Award, CheckCircle, AlertCircle, FileText } from 'lucide-react';

export default function EditProfileModal({ user, mistriProfile, onClose, onProfileUpdated }) {
  const isMistriOrAgent = user?.role === 'mistri' || user?.role === 'agent';

  // Common fields
  const [name, setName] = useState(mistriProfile?.name || user?.name || '');
  const [phone, setPhone] = useState(mistriProfile?.phone || user?.phone || '');
  
  // Mistri/Agent specific fields
  const [category, setCategory] = useState(mistriProfile?.category || 'Raj Mistri');
  const [dailyRate, setDailyRate] = useState(mistriProfile?.dailyRate || 800);
  const [hourlyRate, setHourlyRate] = useState(mistriProfile?.hourlyRate || 120);
  const [experienceYears, setExperienceYears] = useState(mistriProfile?.experienceYears || 5);
  const [area, setArea] = useState(mistriProfile?.location?.area || 'Mirpur');
  const [city, setCity] = useState(mistriProfile?.location?.city || 'Dhaka');
  const [skills, setSkills] = useState(mistriProfile?.skills?.join(', ') || '');
  const [bio, setBio] = useState(mistriProfile?.bio || '');
  const [isAvailable, setIsAvailable] = useState(mistriProfile?.isAvailable !== false);

  // Agent fields
  const [teamSize, setTeamSize] = useState(user?.agentDetails?.teamSize || 5);
  const [coverageArea, setCoverageArea] = useState(user?.agentDetails?.coverageArea || area || 'Mirpur');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const token = localStorage.getItem('mistri_q_token');
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      if (isMistriOrAgent) {
        // Update mistri profile
        const res = await fetch('/api/mistris/me', {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            name,
            phone,
            category,
            dailyRate: Number(dailyRate),
            hourlyRate: Number(hourlyRate),
            experienceYears: Number(experienceYears),
            area,
            city,
            skills,
            bio,
            isAvailable,
            teamSize: Number(teamSize) || 0,
            isSordar: user?.role === 'agent' || mistriProfile?.isSordar || Number(teamSize) > 0,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'আপডেট করতে সমস্যা হয়েছে।');

        // Also if agent, update user agentDetails
        if (user?.role === 'agent') {
          await fetch('/api/auth/profile', {
            method: 'PUT',
            headers,
            body: JSON.stringify({
              name,
              phone,
              teamSize: Number(teamSize),
              coverageArea,
            }),
          });
        }

        setSuccessMsg('প্রোফাইল সফলভাবে আপডেট হয়েছে!');
        if (onProfileUpdated) onProfileUpdated(data.profile);
      } else {
        // Customer profile update
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers,
          body: JSON.stringify({ name, phone }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'আপডেট করতে সমস্যা হয়েছে।');

        setSuccessMsg('প্রোফাইল সফলভাবে আপডেট হয়েছে!');
        if (onProfileUpdated) onProfileUpdated(data.user);
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content edit-profile-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">
              {isMistriOrAgent ? 'কারিগর / সর্দার প্রোফাইল সম্পাদনা' : 'আমার একাউন্ট তথ্য পরিবর্তন'}
            </h2>
            <p className="modal-subtitle">আপনার নাম, মোবাইল নম্বর, রেট এবং কাজের তথ্য আপডেট করুন</p>
          </div>
          <button className="btn-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {errorMsg && (
          <div className="alert-box alert-error">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert-box alert-success">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="edit-form-grid">
          {/* Basic Info */}
          <div className="form-group">
            <label className="input-label">
              <User size={13} />
              <span>আপনার নাম *</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-control"
              placeholder="আপনার পুরো নাম"
            />
          </div>

          <div className="form-group">
            <label className="input-label">
              <Phone size={13} />
              <span>মোবাইল নম্বর *</span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="form-control"
              placeholder="017XXXXXXXX"
            />
          </div>

          {isMistriOrAgent && (
            <>
              {/* Category */}
              <div className="form-group">
                <label className="input-label">
                  <Briefcase size={13} />
                  <span>পেশা / ক্যাটাগরি *</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-control"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabelsBn[c] || c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Area */}
              <div className="form-group">
                <label className="input-label">
                  <MapPin size={13} />
                  <span>কাজের প্রধান এলাকা *</span>
                </label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="form-control"
                  placeholder="যেমন: মিরপুর, উত্তরা, ধানমন্ডি"
                />
              </div>

              {/* Rates */}
              <div className="form-group">
                <label className="input-label">
                  <DollarSign size={13} />
                  <span>দৈনিক পারিশ্রমিক (টাকা) *</span>
                </label>
                <input
                  type="number"
                  min="200"
                  max="20000"
                  required
                  value={dailyRate}
                  onChange={(e) => setDailyRate(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="input-label">
                  <Award size={13} />
                  <span>অভিজ্ঞতা (বছর) *</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="form-control"
                />
              </div>

              {user?.role === 'agent' && (
                <>
                  <div className="form-group">
                    <label className="input-label">
                      <Briefcase size={13} />
                      <span>দলে মোট মিস্ত্রির সংখ্যা (টিম সাইজ)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      className="form-control"
                      placeholder="যেমন: ১০"
                    />
                  </div>
                  <div className="form-group">
                    <label className="input-label">
                      <MapPin size={13} />
                      <span>কভারেজ এলাকা</span>
                    </label>
                    <input
                      type="text"
                      value={coverageArea}
                      onChange={(e) => setCoverageArea(e.target.value)}
                      className="form-control"
                      placeholder="যেমন: সমগ্র ঢাকা উত্তর"
                    />
                  </div>
                </>
              )}

              {/* Skills */}
              <div className="form-group full-width">
                <label className="input-label">
                  <Award size={13} />
                  <span>বিশেষ দক্ষতা সমূহ (কমা দিয়ে লিখুন)</span>
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="form-control"
                  placeholder="যেমন: ইট গাঁথুনি, প্লাস্টার, বাউন্ডারি ওয়াল"
                />
              </div>

              {/* Bio */}
              <div className="form-group full-width">
                <label className="input-label">
                  <FileText size={13} />
                  <span>কাজের বিবরণ / বায়ো</span>
                </label>
                <textarea
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="form-control"
                  placeholder="আপনার কাজের অভিজ্ঞতা ও বিশ্বস্ততা সম্পর্কে লিখুন..."
                ></textarea>
              </div>

              {/* Availability Toggle */}
              <div className="form-group full-width checkbox-row">
                <label className="custom-checkbox">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                  />
                  <span>আমি বর্তমানে নতুন কাজ নিতে প্রস্তুত (Available)</span>
                </label>
              </div>
            </>
          )}

          <div className="modal-actions-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              বাতিল
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'সংরক্ষণ হচ্ছে...' : 'তথ্য আপডেট করুন'}
            </button>
          </div>
        </form>

        <style>{`
          .edit-profile-box {
            max-width: 620px;
            padding: 2rem;
            background: #FFFFFF;
            border-radius: var(--radius-xl);
          }
          .edit-form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.15rem;
            margin-top: 1.25rem;
          }
          .full-width {
            grid-column: 1 / -1;
          }
          .input-label {
            display: flex;
            align-items: center;
            gap: 0.4rem;
            font-size: 0.85rem;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 0.4rem;
          }
          .form-control {
            width: 100%;
            padding: 0.65rem 0.85rem;
            border: 1px solid var(--border-subtle);
            border-radius: var(--radius-md);
            font-size: 0.9rem;
            color: var(--text-primary);
            background: #FFFFFF;
            outline: none;
            transition: var(--transition);
          }
          .form-control:focus {
            border-color: var(--brand-primary);
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
          }
          .checkbox-row {
            padding: 0.5rem 0;
          }
          .custom-checkbox {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
            font-size: 0.9rem;
            font-weight: 500;
          }
          .modal-actions-footer {
            grid-column: 1 / -1;
            display: flex;
            justify-content: flex-end;
            gap: 0.75rem;
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid var(--border-subtle);
          }
          .alert-box {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem 1rem;
            border-radius: var(--radius-md);
            font-size: 0.875rem;
            margin-top: 0.75rem;
          }
          .alert-error {
            background: #FEF2F2;
            color: #DC2626;
            border: 1px solid #FCA5A5;
          }
          .alert-success {
            background: #ECFDF5;
            color: #059669;
            border: 1px solid #A7F3D0;
          }
          @media (max-width: 640px) {
            .edit-form-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
