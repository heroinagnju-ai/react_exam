import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useauth";

import Login from "../pages/login";
import Register from "../pages/register";
import Dashboard from "../pages/dashboard";
import Courses from "../pages/courses";
import CourseDetail from "../pages/coursedetail";
import Assignments from "../pages/assignments";
import Grades from "../pages/grades";
import AdminUsers from "../pages/adminuser";
import Profile from "../pages/profile";

const Protected = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />

        <Route
          path="/courses"
          element={
            <Protected roles={["teacher", "student"]}>
              <Courses />
            </Protected>
          }
        />
        <Route
          path="/courses/:id"
          element={
            <Protected roles={["teacher", "student"]}>
              <CourseDetail />
            </Protected>
          }
        />
        <Route
          path="/courses/:id/assignments"
          element={
            <Protected roles={["teacher", "student"]}>
              <Assignments />
            </Protected>
          }
        />
        <Route
          path="/grades"
          element={
            <Protected roles={["teacher", "student"]}>
              <Grades />
            </Protected>
          }
        />
        <Route
          path="/admin/users"
          element={
            <Protected roles={["admin"]}>
              <AdminUsers />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected>
              <Profile />
            </Protected>
          }
        />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function Unauthorized() {
  return (
    <div className="auth-shell">
      <section className="auth-panel">
        <p className="eyebrow">403</p>
        <h1>Эрх хүрэхгүй байна</h1>
        <p>Таны роль энэ хуудас руу орох боломжгүй.</p>
        <a className="button primary" href="/dashboard">Dashboard руу буцах</a>
      </section>
    </div>
  );
}
