import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

// Import pages
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import BrowseCourses from './pages/BrowseCourses';
import CourseDetailSimple from './pages/CourseDetailSimple';
import CoursePlayer from './pages/CoursePlayer';
import ExamInterface from './pages/ExamInterface';
import Certificates from './pages/Certificates';
import LMSSignup from './pages/LMSSignup';
import LMSLogin from './pages/LMSLogin';
import VerificationPending from './pages/VerificationPending';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import MyCourses from './pages/MyCourses';
import CourseDiscussions from './pages/CourseDiscussions';
import DiscussionThread from './pages/DiscussionThread';
import AssignmentDetail from './pages/AssignmentDetail';
import GradeSubmission from './pages/GradeSubmission';
import AdvancedQuiz from './pages/AdvancedQuiz';
import QuizAnalytics from './pages/QuizAnalytics';
import Achievements from './pages/Achievements';
import LeaderboardPage from './pages/LeaderboardPage';
import StudentAnalytics from './pages/StudentAnalytics';
import InstructorAnalytics from './pages/InstructorAnalytics';
import Messages from './pages/Messages';
import LMSLayout from './components/LMSLayout';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, RequireAuth } from './contexts/AuthContext';

function App() {
  useEffect(() => {
    document.title = 'VRARED Training Portal';
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* LMS Student Auth Routes - Public */}
            <Route path="/lms/signup" element={<LMSSignup />} />
            <Route path="/lms/login" element={<LMSLogin />} />
            <Route path="/lms/verification-pending" element={<VerificationPending />} />
            <Route path="/lms/verify-email" element={<VerifyEmail />} />
            <Route path="/lms/forgot-password" element={<ForgotPassword />} />
            <Route path="/lms/reset-password" element={<ResetPassword />} />

            {/* Old Auth routes (still accessible) */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Public Course Browsing */}
            <Route element={<LMSLayout />}>
              <Route path="/courses" element={<BrowseCourses />} />
              <Route path="/courses/:slug" element={<CourseDetailSimple />} />
            </Route>

            {/* Protected Routes */}
            <Route element={
              <RequireAuth>
                <LMSLayout />
              </RequireAuth>
            }>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/lms/dashboard" element={<Dashboard />} />
              <Route path="/my-courses" element={<MyCourses />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/training/courses/:slug/discussions" element={<CourseDiscussions />} />
              <Route path="/training/courses/:slug/discussions/:discussionId" element={<DiscussionThread />} />
              <Route path="/assignments/:assignmentId" element={<AssignmentDetail />} />
              <Route path="/grade/:submissionId" element={<GradeSubmission />} />
              <Route path="/quiz/:lessonId" element={<AdvancedQuiz />} />
              <Route path="/quiz/analytics/:lessonId" element={<QuizAnalytics />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/analytics" element={<StudentAnalytics />} />
              <Route path="/instructor/analytics" element={<InstructorAnalytics />} />
              <Route path="/messages" element={<Messages />} />
            </Route>

            {/* Full Screen Learning Modes (No Sidebar) - Protected */}
            <Route path="/courses/:courseId/learn" element={
              <RequireAuth>
                <CoursePlayer />
              </RequireAuth>
            } />
            <Route path="/courses/:courseId/exam" element={
              <RequireAuth>
                <ExamInterface />
              </RequireAuth>
            } />

            {/* Catch all - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
