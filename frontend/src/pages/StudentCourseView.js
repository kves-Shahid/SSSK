import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getCourseDetails,
  getModulesByCourse,
  getLessonsByModule,
  getAssignmentsByCourse,
  getQuizzesByModule,
  submitAssignment,
  submitQuiz,
} from "../services/studentService";
import { downloadCertificate } from '../services/certificateService';
import AIChatWidget from "../components/AIChatWidget";

const StudentCourseView = () => {
  const { course_id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [moduleLessons, setModuleLessons] = useState({});
  const [moduleQuizzes, setModuleQuizzes] = useState({});
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("content");
  const [submissionUrls, setSubmissionUrls] = useState({});
  const [submissionStatus, setSubmissionStatus] = useState({});
  const [certificateLoading, setCertificateLoading] = useState(false);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true);

        const courseData = await getCourseDetails(course_id);
        setCourse(courseData);

        const modulesData = await getModulesByCourse(course_id);
        setModules(modulesData);

        const assignmentsData = await getAssignmentsByCourse(course_id);
        setAssignments(assignmentsData);

        const lessonsPromises = modulesData.map(async (module) => {
          try {
            const lessons = await getLessonsByModule(module.module_id);
            return { moduleId: module.module_id, lessons };
          } catch (err) {
            console.error(`Failed to fetch lessons for module ${module.module_id}:`, err);
            return { moduleId: module.module_id, lessons: [] };
          }
        });

        const quizzesPromises = modulesData.map(async (module) => {
          try {
            const quizzes = await getQuizzesByModule(module.module_id);
            return { moduleId: module.module_id, quizzes };
          } catch (err) {
            console.error(`Failed to fetch quizzes for module ${module.module_id}:`, err);
            return { moduleId: module.module_id, quizzes: [] };
          }
        });

        const [lessonsResults, quizzesResults] = await Promise.all([
          Promise.all(lessonsPromises),
          Promise.all(quizzesPromises),
        ]);

        const lessonsMap = {};
        lessonsResults.forEach((result) => {
          lessonsMap[result.moduleId] = result.lessons;
        });
        setModuleLessons(lessonsMap);

        const quizzesMap = {};
        quizzesResults.forEach((result) => {
          quizzesMap[result.moduleId] = result.quizzes;
        });
        setModuleQuizzes(quizzesMap);

        const initialUrls = {};
        const initialStatus = {};
        assignmentsData.forEach((assignment) => {
          initialUrls[assignment.assignment_id] = "";
          initialStatus[assignment.assignment_id] = {
            loading: false,
            error: null,
            success: false,
          };
        });
        setSubmissionUrls(initialUrls);
        setSubmissionStatus(initialStatus);
      } catch (err) {
        console.error("Error fetching course data:", err);
        alert("Failed to load course data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (course_id) {
      fetchCourseData();
    }
  }, [course_id]);

  const handleClaimCertificate = async () => {
    try {
      setCertificateLoading(true);
      const studentId = localStorage.getItem('userId') || localStorage.getItem('student_id');
      const studentName = localStorage.getItem('userName') || localStorage.getItem('student_name') || "Student";

      if (!studentId) {
        alert("Please log in to claim your certificate.");
        return;
      }

      const blob = await downloadCertificate(course_id, studentId, studentName);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${course?.title || 'Course'}_Certificate.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert(error.message);
    } finally {
      setCertificateLoading(false);
    }
  };

  const handleAssignmentSubmit = async (assignmentId) => {
    try {
      setSubmissionStatus((prev) => ({
        ...prev,
        [assignmentId]: { loading: true, error: null, success: false },
      }));

      const studentId = localStorage.getItem("userId") || localStorage.getItem("student_id");
      const content = submissionUrls[assignmentId];

      if (!content) {
        setSubmissionStatus((prev) => ({
          ...prev,
          [assignmentId]: { loading: false, error: "Please enter a submission URL", success: false },
        }));
        return;
      }

      await submitAssignment({
        assignment_id: assignmentId,
        student_id: parseInt(studentId),
        content_url: content,
      });

      setSubmissionStatus((prev) => ({
        ...prev,
        [assignmentId]: { loading: false, error: null, success: true },
      }));
      setSubmissionUrls((prev) => ({ ...prev, [assignmentId]: "" }));

      setTimeout(() => {
        setSubmissionStatus((prev) => ({
          ...prev,
          [assignmentId]: { loading: false, error: null, success: false },
        }));
      }, 3000);
    } catch (err) {
      setSubmissionStatus((prev) => ({
        ...prev,
        [assignmentId]: { loading: false, error: "Failed to submit assignment.", success: false },
      }));
    }
  };

  const handleQuizSubmit = async (quizId) => {
    try {
      const studentId = localStorage.getItem("userId") || localStorage.getItem("student_id");
      await submitQuiz({
        quiz_id: quizId,
        student_id: parseInt(studentId),
        score: 0,
        attempt_no: 1,
      });
      alert("Quiz submitted successfully!");
    } catch (err) {
      alert("Failed to submit quiz.");
    }
  };

  const handleUrlChange = (assignmentId, url) => {
    setSubmissionUrls((prev) => ({ ...prev, [assignmentId]: url }));
  };

  const handleReviewClick = () => navigate(`/courses/${course_id}/review`);

  const handleChatClick = () => navigate(`/chat/${course_id}`);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="container py-4">
      {/* Course Header */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h1 className="card-title fw-bold text-dark mb-2">{course.title}</h1>
              <p className="card-text text-muted fs-5">{course.description}</p>
            </div>
            
            {/* BUTTON SECTION: Course Chat Button */}
            <div className="d-flex gap-2 flex-wrap justify-content-end">
              <button 
                className="btn btn-info text-white d-flex align-items-center fw-bold"
                onClick={handleChatClick}
              >
                <i className="bi bi-chat-dots-fill me-2"></i>Course Chat
              </button>
              
              <button 
                className="btn btn-warning d-flex align-items-center fw-bold"
                onClick={handleClaimCertificate}
                disabled={certificateLoading}
              >
                {certificateLoading ? "Generating..." : <><i className="bi bi-award-fill me-2"></i>Claim Certificate</>}
              </button>

              <button className="btn btn-primary d-flex align-items-center" onClick={handleReviewClick}>
                <i className="bi bi-star me-2"></i>Write Review
              </button>
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <span className="badge bg-primary"><i className="bi bi-tag me-1"></i>{course.category}</span>
            <span className="badge bg-secondary"><i className="bi bi-translate me-1"></i>{course.language}</span>
            <span className="badge bg-success"><i className="bi bi-check-circle me-1"></i>Enrolled</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="nav nav-pills nav-fill mb-4">
        <button className={`nav-link ${activeTab === "content" ? "active" : ""}`} onClick={() => setActiveTab("content")}>
          <i className="bi bi-journal-bookmark me-2"></i>Course Content
        </button>
        <button className={`nav-link ${activeTab === "assignments" ? "active" : ""}`} onClick={() => setActiveTab("assignments")}>
          <i className="bi bi-clipboard-check me-2"></i>Assignments
        </button>
      </nav>

      {/* Tab Content Logic */}
      {activeTab === "content" && (
        <div className="row">
          <div className="col-lg-3">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-light"><h5 className="mb-0 fw-semibold">Course Modules</h5></div>
              <div className="list-group list-group-flush">
                {modules.map((module) => (
                  <button
                    key={module.module_id}
                    className={`list-group-item list-group-item-action ${selectedModule?.module_id === module.module_id ? "active" : ""}`}
                    onClick={() => setSelectedModule(module)}
                  >
                    {module.position}. {module.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            {selectedModule ? (
              <div className="card shadow-sm border-0">
                <div className="card-header bg-light">
                  <h4 className="mb-0 fw-semibold"><span className="badge bg-primary me-2">{selectedModule.position}</span>{selectedModule.title}</h4>
                  <p className="mb-0 text-muted">{selectedModule.description}</p>
                </div>
                <div className="card-body">
                  {/* Render Lessons and Quizzes here... (Keeping your existing logic) */}
                  {moduleLessons[selectedModule.module_id]?.map(lesson => (
                    <div key={lesson.lesson_id} className="card mb-3 border-0 shadow-sm p-3">
                        <h6>{lesson.title}</h6>
                        {lesson.video_url && <video controls className="w-100 rounded mt-2"><source src={lesson.video_url} /></video>}
                    </div>
                  ))}
                  {moduleQuizzes[selectedModule.module_id]?.map(quiz => (
                    <button key={quiz.quiz_id} className="btn btn-outline-info w-100 mb-2" onClick={() => handleQuizSubmit(quiz.quiz_id)}>
                        Take Quiz: {quiz.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : <div className="text-center p-5 border rounded bg-white">Select a module to start learning</div>}
          </div>
        </div>
      )}

      {activeTab === "assignments" && (
        <div className="row">
            {assignments.map(assignment => (
                <div key={assignment.assignment_id} className="col-md-4 mb-3">
                    <div className="card h-100 shadow-sm p-3 border-0">
                        <h5>{assignment.title}</h5>
                        <p className="text-muted small">{assignment.description}</p>
                        <input 
                          type="url" 
                          className="form-control form-control-sm mb-2" 
                          placeholder="Submission URL" 
                          value={submissionUrls[assignment.assignment_id] || ""}
                          onChange={(e) => handleUrlChange(assignment.assignment_id, e.target.value)}
                        />
                        <button className="btn btn-primary btn-sm" onClick={() => handleAssignmentSubmit(assignment.assignment_id)}>Submit</button>
                    </div>
                </div>
            ))}
        </div>
      )}

      <AIChatWidget
        contextData={`Course: ${course?.title} | Module: ${selectedModule?.title} | Tab: ${activeTab}`}
      />
    </div>
  );
};

export default StudentCourseView;