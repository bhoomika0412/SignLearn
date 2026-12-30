import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import RecordPage from "./pages/RecordPage";
import Lectures from "./pages/Lectures";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import StudentClassroom from "./pages/StudentClassroom";
import TeacherDashboard from "./pages/TeacherDashboard";

export default function App() {
  const teacher = (
    <ProtectedRoute role="teacher">
      <TeacherDashboard />
    </ProtectedRoute>
  );
  const student = (
    <ProtectedRoute role="student">
      <StudentClassroom />
    </ProtectedRoute>
  );

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />

      <Route path="/teacher" element={teacher} />
      <Route path="/preview/teacher" element={teacher} />
      <Route path="/student" element={student} />
      <Route path="/preview/student" element={student} />

      <Route path="/record" element={<ProtectedRoute><RecordPage /></ProtectedRoute>} />
      <Route path="/lectures" element={<ProtectedRoute><Lectures /></ProtectedRoute>} />
    </Routes>
  );
}