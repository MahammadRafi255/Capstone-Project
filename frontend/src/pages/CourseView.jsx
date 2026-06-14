import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Video, FileText, CheckCircle, Clock, Calendar, 
  Award, ChevronLeft, Plus, Send, X, ExternalLink, MessageSquare
} from 'lucide-react';

const CourseView = () => {
  const { id } = useParams();
  const { user, API_URL } = useAuth();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Module check-off state
  const [completedList, setCompletedList] = useState([]);

  // Modals state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Form states
  const [submissionForm, setSubmissionForm] = useState({ submissionText: '', submissionLink: '' });
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '', maxMarks: 100 });

  // Submissions list modal for trainer
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [currentSubmissionsList, setCurrentSubmissionsList] = useState([]);
  const [selectedSubForGrading, setSelectedSubForGrading] = useState(null);
  const [gradingForm, setGradingForm] = useState({ marksObtained: '', feedback: '' });

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`${API_URL}/courses/${id}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Course details not found');
      const data = await response.json();
      setCourse(data);

      // Extract user completed list
      const userProgress = data.progress?.find(p => p.student._id === user._id || p.student === user._id);
      if (userProgress) {
        setCompletedList(userProgress.completedModules || []);
      }

      // Fetch Assignments
      const aResponse = await fetch(`${API_URL}/assignments/course/${id}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (aResponse.ok) {
        const assignData = await aResponse.json();
        setAssignments(assignData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCourseDetails();
    }
  }, [id, user]);

  const handleToggleModule = async (moduleId) => {
    try {
      const response = await fetch(`${API_URL}/courses/${id}/module/${moduleId}/toggle`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to update lesson state');
      const data = await response.json();
      setCompletedList(data.completedModules);
      // Refresh course data to update main percentage
      fetchCourseDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/assignments/${selectedAssignment._id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(submissionForm)
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Submission failed');
      }

      setShowSubmitModal(false);
      setSubmissionForm({ submissionText: '', submissionLink: '' });
      fetchCourseDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/assignments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ ...newAssignment, courseId: id })
      });
      if (!response.ok) throw new Error('Failed to create assignment');

      setShowAssignmentModal(false);
      setNewAssignment({ title: '', description: '', dueDate: '', maxMarks: 100 });
      fetchCourseDetails();
    } catch (err) {
      alert(err.message);
    }
  };

  // Trainer view student submissions
  const loadSubmissions = async (assignmentId) => {
    try {
      const response = await fetch(`${API_URL}/assignments/${assignmentId}/submissions`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to load submissions list');
      const subs = await response.json();
      setCurrentSubmissionsList(subs);
      setShowSubmissionsModal(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const submitGrading = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/assignments/submissions/${selectedSubForGrading._id}/grade`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(gradingForm)
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to submit grade');
      }

      // Close grading, refresh submissions
      const updatedList = currentSubmissionsList.map(s => {
        if (s._id === selectedSubForGrading._id) {
          return { ...s, status: 'graded', marksObtained: Number(gradingForm.marksObtained), feedback: gradingForm.feedback };
        }
        return s;
      });
      setCurrentSubmissionsList(updatedList);
      setSelectedSubForGrading(null);
      setGradingForm({ marksObtained: '', feedback: '' });
      fetchCourseDetails();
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

  if (error || !course) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="card" style={{ borderColor: 'var(--color-error)', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--color-error)', marginBottom: '8px' }}>Error Loading Course</h3>
          <p>{error || 'Course details could not be found'}</p>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>Return to Dashboard</Link>
        </div>
      </div>
    );
  }

  const isEnrolled = course.enrolledStudents.some(s => s._id === user._id || s === user._id);
  const isInstructor = course.instructor._id === user._id || course.instructor === user._id || user.role === 'admin';

  return (
    <div className="container" style={{ padding: '32px 0' }}>
      
      {/* Back Link */}
      <Link to="/" className="btn btn-secondary" style={{ border: 'none', paddingLeft: 0, gap: '4px', marginBottom: '20px' }}>
        <ChevronLeft size={18} /> Back to Dashboard
      </Link>

      {/* Hero Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(99,102,241,0.06) 100%)', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '8px' }}>{course.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '750px', marginBottom: '16px' }}>
              {course.description}
            </p>
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span><strong>Instructor:</strong> {course.instructor.name}</span>
              <span>•</span>
              <span><strong>Syllabus Size:</strong> {course.modules.length} lessons</span>
            </div>
          </div>
          
          {user.role === 'student' && !isEnrolled && (
            <button className="btn btn-primary" style={{ padding: '12px 24px' }}>
              Enroll in Class
            </button>
          )}

          {isInstructor && (
            <button className="btn btn-primary" onClick={() => setShowAssignmentModal(true)}>
              <Plus size={18} /> Add Assignment
            </button>
          )}
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        
        {/* SYLLABUS MODULES LIST */}
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={20} style={{ color: 'var(--color-primary)' }} /> Syllabus & Video Tutorials
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {course.modules.map((mod, idx) => {
              const isCompleted = completedList.includes(mod._id);
              return (
                <div key={mod._id} className="card" style={{ background: isCompleted ? 'rgba(16, 185, 129, 0.02)' : 'var(--bg-card)', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                          Lesson #{idx+1}
                        </span>
                        {mod.duration && (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {mod.duration}
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px' }}>{mod.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>
                        {mod.content}
                      </p>
                      {mod.videoUrl && (
                        <a href={mod.videoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                          <Video size={14} /> View Resources
                        </a>
                      )}
                    </div>

                    {user.role === 'student' && isEnrolled && (
                      <button 
                        onClick={() => handleToggleModule(mod._id)}
                        className={`btn ${isCompleted ? 'btn-success' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      >
                        {isCompleted ? <CheckCircle size={16} /> : 'Complete'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {course.modules.length === 0 && (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>
                No lessons posted in this course yet.
              </p>
            )}
          </div>
        </div>

        {/* COURSE ASSIGNMENTS & STATS PANEL */}
        <div>
          {/* Progress Tracker Widget for Student */}
          {user.role === 'student' && isEnrolled && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h3 className="card-title" style={{ fontSize: '1.1rem', marginBottom: '16px' }}>My Progress Details</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                <span>Completed Lessons</span>
                <span>{completedList.length} / {course.modules.length}</span>
              </div>
              <div className="progress-container" style={{ height: '10px', marginBottom: '8px' }}>
                <div 
                  className="progress-bar" 
                  style={{ width: `${course.modules.length > 0 ? (completedList.length / course.modules.length) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Assignments Panel */}
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px' }}>Course Deliverables</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {assignments.map(assign => {
                const sub = assign.submission;
                const hasSubmitted = !!sub;
                
                return (
                  <div key={assign._id} className="card" style={{ padding: '16px' }}>
                    <h4 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '6px' }}>{assign.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                      {assign.description}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} /> Due: {new Date(assign.dueDate).toLocaleDateString()}
                      </span>
                      <span><strong>Max marks:</strong> {assign.maxMarks}</span>
                    </div>

                    {user.role === 'student' && isEnrolled && (
                      <div>
                        {hasSubmitted ? (
                          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                              <span className={`badge badge-${sub.status === 'graded' ? 'success' : 'warning'}`}>
                                {sub.status}
                              </span>
                              {sub.status === 'graded' && (
                                <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                                  Grade: {sub.marksObtained}/{assign.maxMarks}
                                </span>
                              )}
                            </div>
                            {sub.feedback && (
                              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '6px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', display: 'flex', gap: '4px' }}>
                                <MessageSquare size={14} style={{ flexShrink: 0, color: 'var(--color-primary)' }} />
                                <span><strong>Feedback:</strong> {sub.feedback}</span>
                              </p>
                            )}
                          </div>
                        ) : (
                          <button 
                            className="btn btn-primary btn-block" 
                            style={{ padding: '8px' }}
                            onClick={() => {
                              setSelectedAssignment(assign);
                              setSubmissionForm({ submissionText: '', submissionLink: '' });
                              setShowSubmitModal(true);
                            }}
                          >
                            <Send size={14} /> Submit Solution
                          </button>
                        )}
                      </div>
                    )}

                    {isInstructor && (
                      <button 
                        className="btn btn-secondary btn-block" 
                        style={{ padding: '8px' }}
                        onClick={() => loadSubmissions(assign._id)}
                      >
                        Review Submissions
                      </button>
                    )}
                  </div>
                );
              })}
              {assignments.length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '16px 0' }}>
                  No assignments posted for this course.
                </p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ==================== MODAL: STUDENT SUBMIT ASSIGNMENT ==================== */}
      {showSubmitModal && selectedAssignment && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Submit Solutions: {selectedAssignment.title}</h3>
              <button onClick={() => setShowSubmitModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmitAssignment}>
              <div className="form-group">
                <label className="form-label">Write your submission notes/content</label>
                <textarea 
                  className="form-input" 
                  rows="4"
                  value={submissionForm.submissionText}
                  onChange={e => setSubmissionForm({ ...submissionForm, submissionText: e.target.value })}
                  placeholder="Explain your approach, codes summaries, or details..."
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Resource Link (GitHub repo, Google Drive folder, etc.)</label>
                <input 
                  type="url"
                  className="form-input"
                  value={submissionForm.submissionLink}
                  onChange={e => setSubmissionForm({ ...submissionForm, submissionLink: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">Send Submission</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: INSTRUCTOR CREATE ASSIGNMENT ==================== */}
      {showAssignmentModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Create Class Assignment</h3>
              <button onClick={() => setShowAssignmentModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateAssignment}>
              <div className="form-group">
                <label className="form-label">Assignment Title</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={newAssignment.title}
                  onChange={e => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  placeholder="e.g. Build REST API for Bookstore"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Specifications & Task Details</label>
                <textarea 
                  className="form-input" 
                  rows="3"
                  value={newAssignment.description}
                  onChange={e => setNewAssignment({ ...newAssignment, description: e.target.value })}
                  placeholder="Describe detailed coding objectives, expectations, and inputs..."
                  required
                />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Maximum Mark Score</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={newAssignment.maxMarks}
                    onChange={e => setNewAssignment({ ...newAssignment, maxMarks: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date Deadline</label>
                  <input 
                    type="date" 
                    className="form-input"
                    value={newAssignment.dueDate}
                    onChange={e => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block">Publish Assignment</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: TRAINER REVIEW SUBMISSIONS ==================== */}
      {showSubmissionsModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '750px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Class Homework Submissions</h3>
              <button onClick={() => setShowSubmissionsModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>

            <div className="table-container" style={{ border: 'none', background: 'transparent' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Submitted At</th>
                    <th>Status</th>
                    <th>Grade</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSubmissionsList.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 500 }}>{s.student.name}</td>
                      <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${s.status === 'graded' ? 'success' : 'warning'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>{s.status === 'graded' ? `${s.marksObtained} Marks` : '-'}</td>
                      <td>
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                          onClick={() => {
                            setSelectedSubForGrading(s);
                            setGradingForm({ marksObtained: s.marksObtained || '', feedback: s.feedback || '' });
                          }}
                        >
                          Evaluate
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentSubmissionsList.length === 0 && (
                    <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No student submission files received.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Sub-Modal: Perform Grading */}
            {selectedSubForGrading && (
              <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                <h4 style={{ fontWeight: 600, marginBottom: '16px' }}>Evaluate Sub: {selectedSubForGrading.student.name}</h4>
                <div style={{ padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                  {selectedSubForGrading.submissionText || 'No comments left.'}
                </div>
                {selectedSubForGrading.submissionLink && (
                  <p style={{ marginBottom: '16px', fontSize: '0.9rem' }}>
                    <strong>Attachment:</strong>{' '}
                    <a href={selectedSubForGrading.submissionLink} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      Open Link <ExternalLink size={14} />
                    </a>
                  </p>
                )}

                <form onSubmit={submitGrading}>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Marks Obtained</label>
                      <input 
                        type="number" 
                        className="form-input"
                        value={gradingForm.marksObtained}
                        onChange={e => setGradingForm({ ...gradingForm, marksObtained: e.target.value })}
                        placeholder="Enter score"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Feedback</label>
                      <input 
                        type="text" 
                        className="form-input"
                        value={gradingForm.feedback}
                        onChange={e => setGradingForm({ ...gradingForm, feedback: e.target.value })}
                        placeholder="Good approach..."
                        required
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setSelectedSubForGrading(null)}>Cancel</button>
                    <button type="submit" className="btn btn-success">Save Grade</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseView;
