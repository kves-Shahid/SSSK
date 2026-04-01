import React, { useEffect, useState } from 'react';
import { getAllStudents, getAllInstructors, getAllCourses, deleteUser } from '../services/adminService';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [studentsData, instructorsData, coursesData] = await Promise.all([
        getAllStudents(),
        getAllInstructors(),
        getAllCourses()
      ]);
      setStudents(studentsData);
      setInstructors(instructorsData);
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (role, id) => {
    if (window.confirm(`Are you sure you want to delete this ${role}? This action cannot be undone.`)) {
      try {
        await deleteUser(role, id);
        // Refresh the list after deletion
        fetchDashboardData();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading dashboard...</span>
        </div>
        <p className="mt-3 text-muted fs-5">Loading admin data...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* Header Section */}
      <div className="text-center mb-5">
        <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
             style={{ width: '80px', height: '80px' }}>
          <i className="bi bi-shield-lock text-white fs-2"></i>
        </div>
        <h2 className="fw-bold text-dark mb-3">Admin Dashboard</h2>
        <p className="text-muted fs-5">Manage your platform's students, instructors, and courses.</p>
      </div>

      <div className="row">
        {/* Instructors List */}
        <div className="col-lg-6 mb-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0">
              <h4 className="fw-bold"><i className="bi bi-person-workspace text-primary me-2"></i>Instructors</h4>
            </div>
            <div className="card-body">
              {instructors.length === 0 ? (
                <p className="text-muted text-center py-3">No instructors registered yet.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {instructors.map(inst => (
                    <li key={inst.instructor_id} className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 py-3 border-bottom">
                      <div>
                        <strong className="text-dark">{inst.user_name}</strong>
                        <br/>
                        <small className="text-muted"><i className="bi bi-envelope me-1"></i>{inst.email}</small>
                      </div>
                      <button onClick={() => handleDeleteUser('instructor', inst.instructor_id)} className="btn btn-sm btn-outline-danger" title="Delete Instructor">
                        <i className="bi bi-trash"></i>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Students List */}
        <div className="col-lg-6 mb-4">
          <div className="card shadow-sm border-0 rounded-3 h-100">
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0">
              <h4 className="fw-bold"><i className="bi bi-people text-primary me-2"></i>Students</h4>
            </div>
            <div className="card-body">
              {students.length === 0 ? (
                <p className="text-muted text-center py-3">No students registered yet.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {students.map(student => (
                    <li key={student.student_id} className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 py-3 border-bottom">
                      <div>
                        <strong className="text-dark">{student.user_name}</strong>
                        <br/>
                        <small className="text-muted"><i className="bi bi-envelope me-1"></i>{student.email}</small>
                      </div>
                      <button onClick={() => handleDeleteUser('student', student.student_id)} className="btn btn-sm btn-outline-danger" title="Delete Student">
                        <i className="bi bi-trash"></i>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="col-12 mt-4">
          <div className="card shadow-lg border-0 rounded-3">
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0">
              <h4 className="fw-bold"><i className="bi bi-journal-bookmark text-primary me-2"></i>Platform Courses</h4>
            </div>
            <div className="card-body p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th scope="col" className="text-muted fw-semibold">Course ID</th>
                      <th scope="col" className="text-muted fw-semibold">Title</th>
                      <th scope="col" className="text-muted fw-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center text-muted py-4">
                          <i className="bi bi-inbox fs-4 d-block mb-2"></i>
                          No courses available on the platform
                        </td>
                      </tr>
                    ) : (
                      courses.map(course => (
                        <tr key={course.course_id}>
                          <td className="fw-medium text-secondary">#{course.course_id}</td>
                          <td className="fw-semibold text-dark">{course.title}</td>
                          <td>
                            <span className={`badge bg-${course.status === 'published' ? 'success' : 'warning'} rounded-pill px-3`}>
                              {course.status || 'Draft'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;