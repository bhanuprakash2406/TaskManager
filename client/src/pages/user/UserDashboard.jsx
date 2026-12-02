
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getUserDashboard } from "../../services/userService";
import "../../style/user.css"

const UserDashboard = () => {
    const { user } = useAuth();

    const [statistics, setStatistics] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0
    });

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await getUserDashboard();

                setStatistics(response.data.statistics);
                setTasks(response.data.tasks);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const formatDate = (date) => {
        if (!date) return "Not set";

        return new Date(date).toLocaleDateString("en-IN");
    };

    if (loading) {
        return <p className="loading">Loading dashboard...</p>;
    }

    if (error) {
        return <p className="error">{error}</p>;
    }

    const statCards = [
        {
            title: "Total Tasks",
            value: statistics.total,
            description: "All assigned tasks",
            className: "total"
        },
        {
            title: "Pending",
            value: statistics.pending,
            description: "Tasks waiting to start",
            className: "pending"
        },
        {
            title: "In Progress",
            value: statistics.inProgress,
            description: "Currently working",
            className: "progress"
        },
        {
            title: "Completed",
            value: statistics.completed,
            description: "Successfully completed",
            className: "completed"
        }
    ];

    return (
        <>
            <section className="welcome-section">
                <div>
                    <h2>Hello, {user?.name} 👋</h2>
                    <p>
                        Here's what's happening with your tasks today.
                    </p>
                </div>
            </section>

            <section className="stats-grid">
                {statCards.map((card) => (
                    <div
                        className={`stat-card ${card.className}`}
                        key={card.title}
                    >
                        <h3>{card.title}</h3>
                        <h2>{card.value}</h2>
                        <p>{card.description}</p>
                    </div>
                ))}
            </section>

            <section className="tasks-section">
                <div className="section-header">
                    <div>
                        <h2>My Tasks</h2>
                        <p>Tasks assigned to you by admin</p>
                    </div>

                    <Link to="/user/tasks" className="view-all">
                        View All
                    </Link>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tasks.length > 0 ? (
                                tasks.slice(0, 5).map((task) => (
                                    <tr key={task._id}>
                                        <td>
                                            <strong>{task.title}</strong>
                                            <small>
                                                {task.description ||
                                                    "No description"}
                                            </small>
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

                                        <td>{formatDate(task.dueDate)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="empty-message">
                                        No tasks assigned yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
};

export default UserDashboard;
