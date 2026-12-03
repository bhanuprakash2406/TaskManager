import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getAdminDashboard } from "../../services/adminService";
import "../../style/admin.css";

function AdminDashboard() {
    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
    if (!user) return;

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminDashboard();
            setDashboard(data);

        } catch (error) {
            console.error("Admin Dashboard Error:", error.response?.data || error);

            setError(
                error.response?.data?.message ||
                "Unable to load admin dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    loadDashboard();
}, [user]);

    if (loading) {
        return <div className="admin-loading">Loading dashboard...</div>;
    }

    if (error) {
        return <div className="admin-error">{error}</div>;
    }

    const statistics = dashboard?.data.statistics || {};
    const priorityStats = dashboard?.data.priorityStats || {};
    const tasks = dashboard?.data.recentTasks || [];
    return (
        <main className="admin-main-content">
            <header className="admin-topbar">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p>Manage your team and monitor task progress.</p>
                </div>

                <div className="admin-topbar-right">
                    <span className="admin-badge">ADMIN</span>
                    <span>{user?.name}</span>
                </div>
            </header>

            <section className="admin-welcome-section">
                <div>
                    <h2>Hello, {user?.name} 👋</h2>
                    <p>Here's what's happening with your tasks today.</p>
                </div>

                <Link to="/admin/create-task" className="admin-primary-btn">
                    + Create New Task
                </Link>
            </section>

            <section className="admin-stats-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon purple">▦</div>
                    <p>Total Tasks</p>
                    <h2>{statistics.totalTasks || 0}</h2>
                    <small>All tasks created</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon orange">◷</div>
                    <p>Pending Tasks</p>
                    <h2>{statistics.pendingTasks || 0}</h2>
                    <small>Waiting to start</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon blue">✓</div>
                    <p>Completed Tasks</p>
                    <h2>{statistics.completedTasks || 0}</h2>
                    <small>Successfully finished</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon green">♙</div>
                    <p>Total Users</p>
                    <h2>{statistics.totalUsers || 0}</h2>
                    <small>Registered team members</small>
                </div>
            </section>

            <section className="admin-overview-grid">
                <div className="admin-content-card">
                    <h2>Task Status</h2>

                    <div className="admin-overview-item">
                        <span>Pending</span>
                        <strong>{statistics.pendingTasks || 0}</strong>
                    </div>

                    <div className="admin-overview-item">
                        <span>In Progress</span>
                        <strong>{statistics.inProgressTasks || 0}</strong>
                    </div>

                    <div className="admin-overview-item">
                        <span>Completed</span>
                        <strong>{statistics.completedTasks || 0}</strong>
                    </div>

                    <div className="admin-completion">
                        <div>
                            <span>Completion Rate</span>
                            <strong>{statistics.completionRate || 0}%</strong>
                        </div>

                        <div className="admin-progress-track">
                            <div
                                className="admin-progress-fill"
                                style={{
                                    width: `${statistics.completionRate || 0}%`
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="admin-content-card">
                    <h2>Priority Overview</h2>

                    <div className="admin-overview-item">
                        <span className="priority low">Low</span>
                        <strong>{priorityStats.low || 0}</strong>
                    </div>

                    <div className="admin-overview-item">
                        <span className="priority medium">Medium</span>
                        <strong>{priorityStats.medium || 0}</strong>
                    </div>

                    <div className="admin-overview-item">
                        <span className="priority high">High</span>
                        <strong>{priorityStats.high || 0}</strong>
                    </div>
                </div>
            </section>

            <section className="admin-content-card admin-recent-tasks">
                <div className="admin-section-heading">
                    <div>
                        <h2>Recent Tasks</h2>
                        <p>Latest tasks assigned to your team</p>
                    </div>

                    <Link to="/admin/tasks">View All Tasks →</Link>
                </div>

                <div className="admin-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Task Name</th>
                                <th>Assigned To</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Created</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tasks.length > 0 ? (
                                tasks.map((task) => (
                                    <tr key={task._id}>
                                        <td>
                                            <strong>{task.title}</strong>
                                            <small>
                                                {task.description || "No description"}
                                            </small>
                                        </td>

                                        <td>
                                            {task.assignedTo?.name || "Unknown"}
                                        </td>

                                        <td>
                                            <span className={`priority ${task.priority}`}>
                                                {task.priority}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`status ${task.status}`}>
                                                {task.status}
                                            </span>
                                        </td>

                                        <td>
                                            {task.createdAt
                                                ? new Date(task.createdAt).toLocaleDateString()
                                                : "-"}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="admin-empty-message">
                                        No tasks available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}

export default AdminDashboard;
