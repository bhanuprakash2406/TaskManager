
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import { useAuth } from "./context/AuthContext";

import UserLayout from "./layouts/UserLayout";
import UserDashboard from "./pages/user/UserDashboard";
import MyTasks from "./pages/user/MyTasks";
import TaskDetails from "./pages/user/TaskDetails";
import UserProfile from "./pages/user/UserProfile";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminTasks from "./pages/admin/AdminTasks";
import CreateTask from "./pages/admin/CreateTask";
import EditTask from "./pages/admin/EditTask";
import AdminUsers from "./pages/admin/AdminUsers";

import HomePage from "./pages/Home";
import Forbidden from "./pages/Forbidden";

import "./style/auth.css";

const Home = () => {
  const { user, loading } = useAuth();

  if (loading) return <h3>Loading...</h3>;

  if (!user) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={
        user.role === "admin"
          ? "/admin/dashboard"
          : "/user/dashboard"
      }
      replace
    />
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/403" element={<Forbidden />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
            <Route
              path="/admin/tasks"
              element={<AdminTasks />}
            />
            <Route
              path="/admin/create-task"
              element={<CreateTask />}
            />
            <Route
              path="/admin/tasks/:id/edit"
              element={<EditTask />}
            />
            <Route
              path="/admin/users"
              element={<AdminUsers />}
            />
          </Route>
        </Route>

        <Route path="/user" element={<UserLayout />}>
          <Route
            path="dashboard"
            element={<UserDashboard />}
          />
          <Route
            path="tasks"
            element={<MyTasks />}
          />
          <Route
            path="tasks/:id"
            element={<TaskDetails />}
          />
          <Route
            path="profile"
            element={<UserProfile />}
          />
        </Route>
      </Route>

      <Route path="/dashboard" element={<Home />} />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;
