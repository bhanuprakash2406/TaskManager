import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../style/user-layout.css";

const UserLayout = () => {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            window.location.href = "/login";
        }
    };

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <div className="logo">
                    <h2>TaskManager<span>.</span></h2>
                </div>

                <nav>
                    <NavLink to="/user/dashboard">
                        ▦ Dashboard
                    </NavLink>

                    <NavLink to="/user/tasks">
                        ✓ My Tasks
                    </NavLink>

                    <NavLink to="/user/profile">
                        ♙ My Profile
                    </NavLink>
                </nav>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </aside>

            <main className="main-content">
                <header className="dashboard-header">
                    <div>
                        <h1>Task Manager</h1>
                        <p>Manage your work efficiently.</p>
                    </div>

                    <div className="user-profile">
                        <div className="avatar">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <span>{user?.name}</span>
                    </div>
                </header>

                <Outlet />
            </main>

        </div>
    );
};

export default UserLayout;
