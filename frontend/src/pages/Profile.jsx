import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Briefcase, FileText, Phone, Award, CheckCircle, AlertCircle } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.profile?.bio || '',
    skills: user?.profile?.skills?.join(', ') || '',
    education: user?.profile?.education || '',
    resumeUrl: user?.profile?.resumeUrl || '',
    contactPhone: user?.profile?.contactPhone || '',
    avatarUrl: user?.profile?.avatarUrl || '',
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formattedSkills = formData.skills
        ? formData.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
        : [];

      await updateProfile({
        name: formData.name,
        profile: {
          bio: formData.bio,
          skills: formattedSkills,
          education: formData.education,
          resumeUrl: formData.resumeUrl,
          contactPhone: formData.contactPhone,
          avatarUrl: formData.avatarUrl,
        },
      });

      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '20px 0' }}>
      <div className="card" style={{ padding: '32px' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>User Profile Settings</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px' }}>
          Configure your professional profile information to showcase to trainers and recruiters.
        </p>

        {success && (
          <div className="flex-center" style={{
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '8px',
            padding: '12px',
            color: 'var(--color-success)',
            gap: '8px',
            marginBottom: '24px',
            fontSize: '0.95rem'
          }}>
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex-center" style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '8px',
            padding: '12px',
            color: 'var(--color-error)',
            gap: '8px',
            marginBottom: '24px',
            fontSize: '0.95rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* PROFILE AVATAR PREVIEW & INPUT */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <img 
              src={formData.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=6366f1&color=fff&size=128`} 
              alt="Profile Preview" 
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }}
              onError={(e) => { 
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=6366f1&color=fff&size=128`; 
              }}
            />
            <div style={{ flex: 1 }}>
              <label className="form-label" style={{ marginBottom: '4px' }}>Profile Photo URL</label>
              <input
                type="url"
                name="avatarUrl"
                className="form-input"
                placeholder="https://example.com/photo.jpg"
                value={formData.avatarUrl}
                onChange={handleChange}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Paste an image web address link (e.g. from GitHub, LinkedIn, or Unsplash)</span>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  name="contactPhone"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  placeholder="+91 XXXXX XXXXX"
                  value={formData.contactPhone}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Professional Bio</label>
            <textarea
              name="bio"
              className="form-input"
              rows={3}
              style={{ resize: 'vertical' }}
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Skills (comma-separated)</label>
            <div style={{ position: 'relative' }}>
              <Award size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="skills"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="React.js, Node.js, Express, MongoDB, Python"
                value={formData.skills}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Highest Education</label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="education"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="B.Tech in Computer Science / MCA"
                value={formData.education}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '32px' }}>
            <label className="form-label">Resume Link (Google Drive / GitHub / Portfolio)</label>
            <div style={{ position: 'relative' }}>
              <FileText size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="url"
                name="resumeUrl"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="https://drive.google.com/..."
                value={formData.resumeUrl}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '12px 24px' }}>
            {loading ? 'Saving Settings...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
