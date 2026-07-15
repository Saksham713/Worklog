import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import ProtectedRoute from "./components/layout/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

import StudentDashboard from "./pages/student/StudentDashboard";
import WeeklyDiaryForm from "./pages/student/WeeklyDiaryForm";
import PreviousLogs from "./pages/student/PreviousLogs";

import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyStudentLogs from "./pages/faculty/FacultyStudentLogs";
import FacultyLogView from "./pages/faculty/FacultyLogView";

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "FACULTY" ? "/faculty" : "/dashboard"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student area */}
        <Route element={<ProtectedRoute role="STUDENT" />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/logs" element={<PreviousLogs />} />
          <Route path="/logs/new" element={<WeeklyDiaryForm />} />
          <Route path="/logs/:id" element={<WeeklyDiaryForm />} />
        </Route>

        {/* Faculty area */}
        <Route element={<ProtectedRoute role="FACULTY" />}>
          <Route path="/faculty" element={<FacultyDashboard />} />
          <Route path="/faculty/students/:studentId" element={<FacultyStudentLogs />} />
          <Route path="/faculty/logs/:id" element={<FacultyLogView />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
