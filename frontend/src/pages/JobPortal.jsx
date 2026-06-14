import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Briefcase, MapPin, DollarSign, Calendar, FileText, CheckCircle, 
  ExternalLink, User, Phone, X, Award, Eye, Search, AlertCircle
} from 'lucide-react';

const JobPortal = () => {
  const { user, API_URL } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Student applications state
  const [myApplications, setMyApplications] = useState([]);

  // Modals state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');

  // Admin/Trainer review state
  const [selectedJobForReview, setSelectedJobForReview] = useState(null);
  const [applicationsList, setApplicationsList] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchJobsData = async () => {
    try {
      const response = await fetch(`${API_URL}/jobs`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to load job postings');
      const data = await response.json();
      setJobs(data);

      if (user.role === 'student') {
        const aResponse = await fetch(`${API_URL}/jobs/student/applications`, {
          headers: {
            'Authorization': `Bearer ${user.token}`
          }
        });
        if (aResponse.ok) {
          const appData = await aResponse.json();
          setMyApplications(appData);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchJobsData();
    }
  }, [user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user.profile.resumeUrl) {
      alert('Please configure a Resume Link in your Profile first!');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/${selectedJob._id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ coverLetter, resumeUrl: user.profile.resumeUrl })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to submit application');
      }

      setShowApplyModal(false);
      setCoverLetter('');
      fetchJobsData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Admin: load applications
  const loadApplications = async (job) => {
    setSelectedJobForReview(job);
    setReviewLoading(true);
    try {
      const response = await fetch(`${API_URL}/jobs/${job._id}/applications`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch applications');
      const data = await response.json();
      setApplicationsList(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleUpdateStatus = async (applicationId, status) => {
    try {
      const response = await fetch(`${API_URL}/jobs/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed to update application status');

      // Update local state
      const updatedList = applicationsList.map(app => {
        if (app._id === applicationId) {
          return { ...app, status };
        }
        return app;
      });
      setApplicationsList(updatedList);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    try {
      const response = await fetch(`${API_URL}/jobs/${jobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to delete job listing');
      fetchJobsData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: 'calc(100vh - 70px)' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'pulse 1s infinite alternate' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="card" style={{ borderColor: 'var(--color-error)', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--color-error)', marginBottom: '8px' }}>Error Loading Jobs Portal</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Filter jobs based on search term
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container" style={{ padding: '32px 0' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Placement Job Board</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Explore career opportunities in engineering and management.</p>
        </div>

        {/* SEARCH BOX */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="form-input" 
            style={{ paddingLeft: '44px' }} 
            placeholder="Search roles or companies..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        
        {/* JOBS LIST */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>Active Postings</h2>
          {filteredJobs.map(job => {
            const hasApplied = myApplications.some(app => app.job._id === job._id || app.job === job._id);
            const myAppDetails = myApplications.find(app => app.job._id === job._id || app.job === job._id);

            return (
              <div key={job._id} className="card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{job.title}</h3>
                    <h4 style={{ fontSize: '1.05rem', color: 'var(--color-primary)', fontWeight: 500, marginTop: '2px' }}>{job.company}</h4>
                  </div>
                  
                  {/* Status badges or button */}
                  {user.role === 'student' && (
                    <div>
                      {hasApplied ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                          <span className={`badge badge-${
                            myAppDetails.status === 'shortlisted' ? 'success' : 
                            myAppDetails.status === 'rejected' ? 'danger' : 'warning'
                          }`}>
                            {myAppDetails.status}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Applied {new Date(myAppDetails.appliedAt).toLocaleDateString()}</span>
                        </div>
                      ) : (
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                          onClick={() => {
                            setSelectedJob(job);
                            setCoverLetter('');
                            setShowApplyModal(true);
                          }}
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  )}

                  {(user.role === 'trainer' || user.role === 'admin') && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        onClick={() => loadApplications(job)}
                      >
                        <Eye size={14} /> Applicants ({job.applicants?.length || 0})
                      </button>
                      <button 
                        className="btn btn-danger" 
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        onClick={() => handleDeleteJob(job._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px', whiteSpace: 'pre-wrap' }}>
                  {job.description}
                </p>

                {/* Requirements Pills */}
                {job.requirements && job.requirements.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    {job.requirements.map((req, i) => (
                      <span key={i} className="badge badge-student" style={{ textTransform: 'none', background: 'rgba(99, 102, 241, 0.08)', color: 'var(--color-primary)' }}>
                        {req}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> {job.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><DollarSign size={14} /> {job.salary}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
          {filteredJobs.length === 0 && (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>
              No placement listings match your query.
            </p>
          )}
        </div>

        {/* SIDEBAR WIDGETS */}
        <div>
          {user.role === 'student' ? (
            <div className="card">
              <h3 className="card-title" style={{ fontSize: '1.15rem', marginBottom: '16px' }}>My Applications</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {myApplications.map(app => (
                  <div key={app._id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{app.job.title}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.job.company}</p>
                    </div>
                    <span className={`badge badge-${
                      app.status === 'shortlisted' ? 'success' : 
                      app.status === 'rejected' ? 'danger' : 'warning'
                    }`} style={{ height: 'fit-content' }}>
                      {app.status}
                    </span>
                  </div>
                ))}
                {myApplications.length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center' }}>
                    You haven't applied to any job postings.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="card">
              <h3 className="card-title" style={{ fontSize: '1.15rem', marginBottom: '8px' }}>Recruiter Rules</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Post new career placements using the dashboard action. You can screen candidates, check resumes, and mark applicants as "Shortlisted" to adjust placement rate statistics.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* ==================== MODAL: STUDENT APPLY FOR JOB ==================== */}
      {showApplyModal && selectedJob && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Apply: {selectedJob.title} ({selectedJob.company})</h3>
              <button onClick={() => setShowApplyModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            
            {/* Warning if no resume URL */}
            {!user.profile.resumeUrl && (
              <div className="flex-center" style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                padding: '12px',
                color: 'var(--color-error)',
                gap: '8px',
                marginBottom: '20px',
                fontSize: '0.9rem'
              }}>
                <AlertCircle size={18} />
                <span>You must configure a resume link in your Profile to apply!</span>
              </div>
            )}

            <form onSubmit={handleApply}>
              <div className="form-group">
                <label className="form-label">Resume Link (Imported from Profile)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={user.profile.resumeUrl || 'No resume URL configured.'} 
                  disabled
                />
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Cover Letter Introduction</label>
                <textarea 
                  className="form-input" 
                  rows="4"
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Tell the recruiter why you are a good fit..."
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary btn-block" 
                disabled={!user.profile.resumeUrl}
              >
                Send Application Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: REVIEW CANDIDATE APPLICATIONS ==================== */}
      {selectedJobForReview && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Applicants list: {selectedJobForReview.title}</h3>
              <button onClick={() => setSelectedJobForReview(null)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>

            {reviewLoading ? (
              <div className="flex-center" style={{ padding: '32px 0' }}>
                <div style={{ width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'pulse 1s infinite alternate' }}></div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {applicationsList.map(app => (
                  <div key={app._id} className="card" style={{ background: 'var(--bg-secondary)', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          src={app.student.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(app.student.name)}&background=6366f1&color=fff&size=64`} 
                          alt="Avatar" 
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--color-primary)' }}
                          onError={(e) => { 
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(app.student.name)}&background=6366f1&color=fff&size=64`; 
                          }}
                        />
                        <div>
                          <h4 style={{ fontWeight: 600, fontSize: '1.05rem' }}>{app.student.name}</h4>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{app.student.email}</p>
                        </div>
                      </div>

                      {/* Status select update dropdown */}
                      <div>
                        <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '2px' }}>Hiring Status</label>
                        <select 
                          className="form-input form-select" 
                          style={{ padding: '4px 28px 4px 10px', fontSize: '0.85rem', width: '130px', backgroundPosition: 'right 8px center' }}
                          value={app.status}
                          onChange={e => handleUpdateStatus(app._id, e.target.value)}
                        >
                          <option value="applied">Applied</option>
                          <option value="reviewing">Reviewing</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem', marginBottom: '16px', color: 'var(--text-secondary)' }}>
                      <strong>Cover Letter:</strong>
                      <p style={{ marginTop: '4px', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>{app.coverLetter || 'No cover letter written.'}</p>
                    </div>

                    {app.student.profile?.skills && app.student.profile.skills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                        {app.student.profile.skills.map((skill, i) => (
                          <span key={i} className="badge badge-trainer" style={{ textTransform: 'none', fontSize: '0.7rem' }}>{skill}</span>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {app.student.profile?.education && (
                        <span><strong>Education:</strong> {app.student.profile.education}</span>
                      )}
                      <a href={app.resumeUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        Open Resume Link <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                ))}
                {applicationsList.length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '16px 0' }}>No student applications received for this post yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobPortal;
