
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../style/admin-layout.css";

function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-logo">
                    <h2>TaskManager</h2>
                    <span>Admin Panel</span>
                </div>

                <div className="admin-user-info">
                    <div className="admin-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h4>{user?.name}</h4>
                        <span>Administrator</span>
                    </div>
                </div>

                <nav className="admin-navigation">
                    <p className="admin-nav-heading">MAIN MENU</p>

                    <NavLink
                        to="/admin/dashboard"
                        className={({ isActive }) =>
                            isActive ? "admin-nav-link active" : "admin-nav-link"
                        }
                    >
                        <span>▦</span>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/admin/tasks"
                        className={({ isActive }) =>
                            isActive ? "admin-nav-link active" : "admin-nav-link"
                        }
                    >
                        <span>✓</span>
                        Manage Tasks
                    </NavLink>

                    <NavLink
                        to="/admin/create-task"
                        className={({ isActive }) =>
                            isActive ? "admin-nav-link active" : "admin-nav-link"
                        }
                    >
                        <span>＋</span>
                        Create Task
                    </NavLink>

                    <NavLink
                        to="/admin/users"
                        className={({ isActive }) =>
                            isActive ? "admin-nav-link active" : "admin-nav-link"
                        }
                    >
                        <span>♙</span>
                        Manage Users
                    </NavLink>
                </nav>

                <div className="admin-sidebar-bottom">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="admin-logout-btn"
                    >
                        <span>↪</span>
                        Logout
                    </button>
                </div>
            </aside>

            <div className="admin-layout-content">
                <Outlet />
            </div>
        </div>
    );
}

export default AdminLayout;
