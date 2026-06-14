import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, BookOpen, Briefcase, Award, CheckSquare, Plus, ExternalLink, 
  ChevronRight, CheckCircle, Clock, Send, Star, FileText, X
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const { user, API_URL } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  // Form states
  const [newCourse, setNewCourse] = useState({ title: '', description: '', modules: [{ title: '', content: '', videoUrl: '', duration: '' }] });
  const [newJob, setNewJob] = useState({ title: '', company: '', description: '', location: '', salary: '', deadline: '', requirements: '' });
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '', maxMarks: 100 });

  // Submission grading modal
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marksObtained: '', feedback: '' });

  // Student list of all courses for enrollment
  const [allCourses, setAllCourses] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_URL}/dashboard`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Failed to load dashboard data');
      const stats = await response.json();
      setData(stats);

      // If user is a student, fetch all courses for enrollment list
      if (user.role === 'student') {
        const cResponse = await fetch(`${API_URL}/courses`, {
          headers: {
            'Authorization': `Bearer ${user.token}`
          }
        });
        if (cResponse.ok) {
          const courses = await cResponse.json();
          setAllCourses(courses);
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
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Handle forms submissions
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newCourse)
      });
      if (!response.ok) throw new Error('Failed to create course');
      
      setShowCourseModal(false);
      setNewCourse({ title: '', description: '', modules: [{ title: '', content: '', videoUrl: '', duration: '' }] });
      fetchDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const reqsArray = newJob.requirements.split(',').map(r => r.trim()).filter(Boolean);
      const response = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ ...newJob, requirements: reqsArray })
      });
      if (!response.ok) throw new Error('Failed to post job');
      
      setShowJobModal(false);
      setNewJob({ title: '', company: '', description: '', location: '', salary: '', deadline: '', requirements: '' });
      fetchDashboardData();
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
        body: JSON.stringify({ ...newAssignment, courseId: selectedCourseId })
      });
      if (!response.ok) throw new Error('Failed to create assignment');
      
      setShowAssignmentModal(false);
      setNewAssignment({ title: '', description: '', dueDate: '', maxMarks: 100 });
      fetchDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/assignments/submissions/${selectedSubmission._id}/grade`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(gradeForm)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to grade submission');
      }
      
      setSelectedSubmission(null);
      setGradeForm({ marksObtained: '', feedback: '' });
      fetchDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const enrollInCourse = async (courseId) => {
    try {
      const response = await fetch(`${API_URL}/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) throw new Error('Enrollment failed');
      
      fetchDashboardData();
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
          <h3 style={{ color: 'var(--color-error)', marginBottom: '8px' }}>Error Loading Data</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', paddingBottom: '80px', animation: 'fadeIn 0.5s ease-out' }}>
        {/* HERO SECTION */}
        <section className="container" style={{ paddingTop: '80px', paddingBottom: '40px', textAlign: 'center' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            backgroundColor: 'rgba(99, 102, 241, 0.12)', 
            color: 'var(--color-primary)', 
            padding: '6px 16px', 
            borderRadius: '9999px', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            marginBottom: '28px' 
          }}>
            <span>★ New: AI-powered learning recommendations</span>
          </div>

          <h1 style={{ 
            fontSize: '3.75rem', 
            fontWeight: 800, 
            lineHeight: 1.15, 
            letterSpacing: '-0.02em',
            maxWidth: '900px',
            margin: '0 auto 24px' 
          }}>
            Learn, Grow & Land Your <br />
            <span style={{ 
              background: 'linear-gradient(to right, var(--color-primary), var(--color-secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '4rem',
              fontWeight: 800
            }}>
              Dream Career
            </span>
          </h1>

          <p style={{ 
            fontSize: '1.25rem', 
            color: 'var(--text-secondary)', 
            maxWidth: '700px', 
            margin: '0 auto 36px',
            lineHeight: 1.6
          }}>
            The all-in-one platform for students to learn from expert trainers, track progress, submit assignments, and connect with top employers.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '60px' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem', fontWeight: 600 }}>
              Start Learning Free →
            </Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem', fontWeight: 600, backgroundColor: 'rgba(255, 255, 255, 0.04)' }}>
              Sign In
            </Link>
          </div>

          {/* STATS BAR */}
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(31, 41, 55, 0.7) 0%, rgba(17, 24, 39, 0.7) 100%)',
            border: '1px solid var(--glass-border)',
            borderRadius: '9999px',
            padding: '24px 40px',
            maxWidth: '1000px',
            margin: '0 auto 80px',
            display: 'flex',
            justifyContent: 'space-around',
            flexWrap: 'wrap',
            gap: '24px',
            boxShadow: 'var(--glass-shadow)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>1,200+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '4px' }}>Active Students</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>64+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '4px' }}>Expert Courses</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>120+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '4px' }}>Placements</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>50+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '4px' }}>Companies</div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="container" style={{ paddingBottom: '80px' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '12px' }}>Everything You Need to Succeed</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
              Empowering learners with industry-aligned resources and pathways.
            </p>
          </div>

          <div className="grid-2">
            {/* CARD 1: QUALITY COURSES */}
            <div className="card" style={{ padding: '32px' }}>
              <div className="stat-icon" style={{ marginBottom: '20px', backgroundColor: 'rgba(99, 102, 241, 0.12)', color: 'var(--color-primary)' }}>
                <BookOpen size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '12px' }}>Quality Courses</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Access expert-curated courses with video lectures, PDFs, and hands-on modules designed for real-world skills.
              </p>
            </div>

            {/* CARD 2: TRACK PROGRESS */}
            <div className="card" style={{ padding: '32px' }}>
              <div className="stat-icon" style={{ marginBottom: '20px', backgroundColor: 'rgba(168, 85, 247, 0.12)', color: 'var(--color-secondary)' }}>
                <CheckSquare size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '12px' }}>Track Progress</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Monitor your learning journey with detailed progress tracking, assignment status, and performance analytics.
              </p>
            </div>

            {/* CARD 3: JOB PLACEMENT */}
            <div className="card" style={{ padding: '32px' }}>
              <div className="stat-icon" style={{ marginBottom: '20px', backgroundColor: 'rgba(16, 185, 129, 0.12)', color: 'var(--color-success)' }}>
                <Briefcase size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '12px' }}>Job Placement</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Browse hundreds of job openings from top companies and apply directly through our integrated placement portal.
              </p>
            </div>

            {/* CARD 4: EXPERT TRAINERS */}
            <div className="card" style={{ padding: '32px' }}>
              <div className="stat-icon" style={{ marginBottom: '20px', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: 'var(--color-warning)' }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '12px' }}>Expert Trainers</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Learn from industry professionals with real experience. Get feedback, grades, and personalized mentorship.
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION BANNER */}
        <section className="container">
          <div style={{ 
            background: 'linear-gradient(135deg, #4f46e5 0%, #312e81 100%)',
            borderRadius: '24px',
            padding: '60px 40px',
            textAlign: 'center',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px', color: '#fff' }}>
              Ready to start your journey?
            </h2>
            <p style={{ fontSize: '1.15rem', color: 'rgba(255, 255, 255, 0.8)', maxWidth: '600px', margin: '0 auto 36px', lineHeight: 1.6 }}>
              Join thousands of students already learning and advancing their careers on SmartLearn.
            </p>
            <Link to="/register" className="btn btn-secondary" style={{ 
              backgroundColor: '#fff', 
              color: '#4f46e5', 
              padding: '14px 32px', 
              fontSize: '1rem', 
              fontWeight: 700,
              border: 'none',
              borderRadius: '8px',
              transition: 'transform var(--transition-fast)'
            }}>
              Create Free Account →
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const { stats } = data;

  // Render Sub-Dashboards
  return (
    <div className="container" style={{ padding: '32px 0' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Welcome, {user.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Institute Smart Portal | Role: <span style={{ textTransform: 'capitalize', color: 'var(--color-primary)', fontWeight: 600 }}>{user.role}</span></p>
        </div>

        {/* QUICK ACTION BUTTONS */}
        <div style={{ display: 'flex', gap: '12px' }}>
          {user.role === 'admin' && (
            <>
              <button className="btn btn-primary" onClick={() => setShowCourseModal(true)}>
                <Plus size={18} /> Add Course
              </button>
              <button className="btn btn-secondary" onClick={() => setShowJobModal(true)}>
                <Plus size={18} /> Post Job
              </button>
            </>
          )}

          {user.role === 'trainer' && (
            <>
              <button className="btn btn-primary" onClick={() => setShowCourseModal(true)}>
                <Plus size={18} /> Create Course
              </button>
            </>
          )}
        </div>
      </div>

      {/* ==================== ADMIN DASHBOARD ==================== */}
      {user.role === 'admin' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><Users /></div>
              <div>
                <div className="stat-label">Total Students</div>
                <div className="stat-number">{stats.totalStudents}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: 'var(--color-secondary)' }}><Users /></div>
              <div>
                <div className="stat-label">Trainers</div>
                <div className="stat-number">{stats.totalTrainers}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }}><BookOpen /></div>
              <div>
                <div className="stat-label">Active Courses</div>
                <div className="stat-number">{stats.totalCourses}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)' }}><Briefcase /></div>
              <div>
                <div className="stat-label">Jobs Posted</div>
                <div className="stat-number">{stats.totalJobs}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}><Award /></div>
              <div>
                <div className="stat-label">Placement Rate</div>
                <div className="stat-number">{stats.placementRate}%</div>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {/* RECENT USERS */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '16px' }}>Recently Registered Users</h3>
              <div className="table-container" style={{ border: 'none', background: 'transparent' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentUsers?.map(u => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      </tr>
                    ))}
                    {(!data.recentUsers || data.recentUsers.length === 0) && (
                      <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No registered users found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* RECENT JOBS */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '16px' }}>Recent Job Openings</h3>
              <div className="table-container" style={{ border: 'none', background: 'transparent' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Position</th>
                      <th>Company</th>
                      <th>Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentJobs?.map(j => (
                      <tr key={j._id}>
                        <td style={{ fontWeight: 500 }}>{j.title}</td>
                        <td>{j.company}</td>
                        <td><span className="badge badge-info">{j.location}</span></td>
                      </tr>
                    ))}
                    {(!data.recentJobs || data.recentJobs.length === 0) && (
                      <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No job listings available.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== TRAINER DASHBOARD ==================== */}
      {user.role === 'trainer' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><BookOpen /></div>
              <div>
                <div className="stat-label">My Courses</div>
                <div className="stat-number">{stats.myCoursesCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: 'var(--color-secondary)' }}><CheckSquare /></div>
              <div>
                <div className="stat-label">Assignments Posted</div>
                <div className="stat-number">{stats.myAssignmentsCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)' }}><Clock /></div>
              <div>
                <div className="stat-label">Pending Reviews</div>
                <div className="stat-number">{stats.totalSubmissionsPending}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }}><CheckCircle /></div>
              <div>
                <div className="stat-label">Evaluated Homework</div>
                <div className="stat-number">{stats.totalSubmissionsGraded}</div>
              </div>
            </div>
          </div>

          {/* COURSE AND ASSIGNMENT MANAGEMENT */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '16px' }}>Manage Course Deliverables</h3>
            <div className="grid-3">
              {data.recentSubmissions ? (
                // Reusing recent submissions or fetch courses
                // Since this controller outputs my courses, let's load submissions waiting for review
                <div className="card" style={{ gridColumn: 'span 3' }}>
                  <h4 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={20} style={{ color: 'var(--color-warning)' }} /> Pending Student Submissions
                  </h4>
                  <div className="table-container" style={{ border: 'none', background: 'transparent', marginTop: '16px' }}>
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Assignment</th>
                          <th>Submitted Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentSubmissions.filter(sub => sub.status === 'pending').map(sub => (
                          <tr key={sub._id}>
                            <td>{sub.student.name} ({sub.student.email})</td>
                            <td>{sub.assignment.title}</td>
                            <td>{new Date(sub.submittedAt).toLocaleDateString()}</td>
                            <td>
                              <button 
                                className="btn btn-primary" 
                                style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                                onClick={() => {
                                  setSelectedSubmission(sub);
                                  setGradeForm({ marksObtained: '', feedback: '' });
                                }}
                              >
                                Grade Sub
                              </button>
                            </td>
                          </tr>
                        ))}
                        {data.recentSubmissions.filter(sub => sub.status === 'pending').length === 0 && (
                          <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px 0' }}>All submissions evaluated! Good job!</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </>
      )}

      {/* ==================== STUDENT DASHBOARD ==================== */}
      {user.role === 'student' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><BookOpen /></div>
              <div>
                <div className="stat-label">Enrolled Courses</div>
                <div className="stat-number">{stats.enrolledCoursesCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }}><Star /></div>
              <div>
                <div className="stat-label">Syllabus Completion</div>
                <div className="stat-number">{stats.averageProgress}%</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)' }}><CheckSquare /></div>
              <div>
                <div className="stat-label">Pending Assignments</div>
                <div className="stat-number">{stats.pendingAssignmentsCount}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}><Briefcase /></div>
              <div>
                <div className="stat-label">Applied Jobs</div>
                <div className="stat-number">{stats.jobApplicationsCount}</div>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {/* MY ENROLLED COURSES */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '16px' }}>My Active Courses</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {allCourses.filter(c => c.enrolledStudents.includes(user._id)).map(course => {
                  const studentProg = course.progress?.find(p => p.student === user._id);
                  const total = course.modules.length;
                  const completed = studentProg ? studentProg.completedModules.length : 0;
                  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

                  return (
                    <div key={course._id} className="card" style={{ background: 'var(--bg-secondary)', padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <h4 style={{ fontWeight: 600 }}>{course.title}</h4>
                        <Link to={`/course/${course._id}`} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>
                          Open Course <ChevronRight size={14} />
                        </Link>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                        Instructor: {course.instructor.name}
                      </p>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                          <span>Progression</span>
                          <span>{percent}% ({completed}/{total} lessons)</span>
                        </div>
                        <div className="progress-container">
                          <div className="progress-bar" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {allCourses.filter(c => c.enrolledStudents.includes(user._id)).length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0' }}>
                    You haven't enrolled in any courses yet.
                  </p>
                )}
              </div>
            </div>

            {/* ENROLL IN NEW COURSES */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '16px' }}>Browse Syllabus Catalog</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {allCourses.filter(c => !c.enrolledStudents.includes(user._id)).map(course => (
                  <div key={course._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                    <div>
                      <h4 style={{ fontWeight: 600 }}>{course.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Instructor: {course.instructor.name} • {course.modules.length} Lessons
                      </p>
                    </div>
                    <button onClick={() => enrollInCourse(course._id)} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                      Enroll Class
                    </button>
                  </div>
                ))}
                {allCourses.filter(c => !c.enrolledStudents.includes(user._id)).length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '24px 0' }}>
                    No new courses to enroll in. You are fully enrolled!
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== MODAL: ADD COURSE ==================== */}
      {showCourseModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Add Course Details</h3>
              <button onClick={() => setShowCourseModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newCourse.title} 
                  onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} 
                  placeholder="e.g. Fullstack React Engineering"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course Description</label>
                <textarea 
                  className="form-input" 
                  rows="3"
                  value={newCourse.description} 
                  onChange={e => setNewCourse({ ...newCourse, description: e.target.value })} 
                  placeholder="Detailed syllabus course synopsis"
                  required
                />
              </div>

              {/* MODULE DELIVERABLES */}
              <div style={{ marginTop: '16px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '12px' }}>Course Syllabus Lessons</h4>
                {newCourse.modules.map((mod, idx) => (
                  <div key={idx} style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div className="form-group">
                      <label className="form-label">Lesson #{idx+1} Title</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={mod.title}
                        onChange={e => {
                          const updated = [...newCourse.modules];
                          updated[idx].title = e.target.value;
                          setNewCourse({ ...newCourse, modules: updated });
                        }}
                        placeholder="e.g. Intro to MongoDB Schemas"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Lesson Summary</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={mod.content}
                        onChange={e => {
                          const updated = [...newCourse.modules];
                          updated[idx].content = e.target.value;
                          setNewCourse({ ...newCourse, modules: updated });
                        }}
                        placeholder="Brief lesson notes summary"
                        required
                      />
                    </div>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Resource / Video Link</label>
                        <input 
                          type="url" 
                          className="form-input" 
                          value={mod.videoUrl}
                          onChange={e => {
                            const updated = [...newCourse.modules];
                            updated[idx].videoUrl = e.target.value;
                            setNewCourse({ ...newCourse, modules: updated });
                          }}
                          placeholder="https://youtube.com/..."
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Duration</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={mod.duration}
                          onChange={e => {
                            const updated = [...newCourse.modules];
                            updated[idx].duration = e.target.value;
                            setNewCourse({ ...newCourse, modules: updated });
                          }}
                          placeholder="e.g. 45 mins"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  onClick={() => setNewCourse({ ...newCourse, modules: [...newCourse.modules, { title: '', content: '', videoUrl: '', duration: '' }] })}
                >
                  + Add Syllabus Lesson
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block">Publish Course</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: POST JOB ==================== */}
      {showJobModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Post New Placement Opportunity</h3>
              <button onClick={() => setShowJobModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateJob}>
              <div className="form-group">
                <label className="form-label">Role Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newJob.title} 
                  onChange={e => setNewJob({ ...newJob, title: e.target.value })} 
                  placeholder="e.g. Associate Software Engineer"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newJob.company} 
                  onChange={e => setNewJob({ ...newJob, company: e.target.value })} 
                  placeholder="e.g. Google India"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Requirements (comma-separated)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newJob.requirements} 
                  onChange={e => setNewJob({ ...newJob, requirements: e.target.value })} 
                  placeholder="React.js, REST APIs, Git, Algorithms"
                  required
                />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newJob.location} 
                    onChange={e => setNewJob({ ...newJob, location: e.target.value })} 
                    placeholder="Bangalore / Remote"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary Details</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newJob.salary} 
                    onChange={e => setNewJob({ ...newJob, salary: e.target.value })} 
                    placeholder="e.g. 8 - 12 LPA"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Application Deadline</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={newJob.deadline} 
                  onChange={e => setNewJob({ ...newJob, deadline: e.target.value })} 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea 
                  className="form-input" 
                  rows="3"
                  value={newJob.description} 
                  onChange={e => setNewJob({ ...newJob, description: e.target.value })} 
                  placeholder="Details about work description and role responsibilities"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">Publish Job Post</button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: GRADE STUDENT SUBMISSION ==================== */}
      {selectedSubmission && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Grade Assignment Submission</h3>
              <button onClick={() => setSelectedSubmission(null)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <div>
              <p style={{ marginBottom: '8px' }}><strong>Student:</strong> {selectedSubmission.student.name}</p>
              <p style={{ marginBottom: '8px' }}><strong>Assignment:</strong> {selectedSubmission.assignment.title}</p>
              <p style={{ marginBottom: '12px' }}><strong>Submitted Work Notes:</strong></p>
              <div style={{ padding: '16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                {selectedSubmission.submissionText || 'No comments left.'}
              </div>
              {selectedSubmission.submissionLink && (
                <p style={{ marginBottom: '24px' }}>
                  <strong>Link:</strong>{' '}
                  <a href={selectedSubmission.submissionLink} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    Open student submission link <ExternalLink size={14} />
                  </a>
                </p>
              )}

              <form onSubmit={handleGradeSubmission}>
                <div className="form-group">
                  <label className="form-label">Marks Obtained (Max: {selectedSubmission.assignment.maxMarks})</label>
                  <input 
                    type="number" 
                    className="form-input"
                    max={selectedSubmission.assignment.maxMarks}
                    min="0"
                    value={gradeForm.marksObtained}
                    onChange={e => setGradeForm({ ...gradeForm, marksObtained: e.target.value })}
                    placeholder="Enter score"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Evaluation Feedback</label>
                  <textarea 
                    className="form-input" 
                    rows="3"
                    value={gradeForm.feedback} 
                    onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })} 
                    placeholder="Excellent formatting, clean commits..."
                    required
                  />
                </div>
                <button type="submit" className="btn btn-success btn-block">Submit Grade</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
