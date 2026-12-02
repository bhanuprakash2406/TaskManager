import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
    getMyTasks,
    updateTaskStatus
} from "../../services/userService";

import "../../style/my-tasks.css";

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState({});
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchTasks = async () => {
        try {
            setError("");
            const response = await getMyTasks();
            setTasks(response.data || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesSearch = task.title
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" ||
                task.priority === priorityFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );
        });
    }, [tasks, search, statusFilter, priorityFilter]);

    const statistics = {
        total: tasks.length,
        pending: tasks.filter(
            task => task.status === "pending"
        ).length,
        inProgress: tasks.filter(
            task => task.status === "in-progress"
        ).length,
        completed: tasks.filter(
            task => task.status === "completed"
        ).length
    };

    const handleStatusChange = (id, status) => {
        setSelectedStatus((previous) => ({
            ...previous,
            [id]: status
        }));
    };

    const handleUpdateStatus = async (id, currentStatus) => {
        const status = selectedStatus[id] || currentStatus;

        if (status === currentStatus) return;

        try {
            setUpdatingId(id);
            setError("");
            setSuccess("");

            await updateTaskStatus(id, status);

            setTasks((previous) =>
                previous.map((task) =>
                    task._id === id
                        ? { ...task, status }
                        : task
                )
            );

            setSuccess("Task status updated successfully.");

            setSelectedStatus((previous) => {
                const updated = { ...previous };
                delete updated[id];
                return updated;
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update task status"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not set";

        return new Date(date).toLocaleDateString("en-IN");
    };

    if (loading) {
        return <p className="loading">Loading tasks...</p>;
    }

    return (
        <>
            <header className="page-heading">
                <h2>My Tasks</h2>
                <p>View and manage your assigned tasks.</p>
            </header>

            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}

            <section className="my-task-summary">
                <div className="summary-card">
                    <p>Total Tasks</p>
                    <h2>{statistics.total}</h2>
                </div>

                <div className="summary-card">
                    <p>Pending</p>
                    <h2>{statistics.pending}</h2>
                </div>

                <div className="summary-card">
                    <p>In Progress</p>
                    <h2>{statistics.inProgress}</h2>
                </div>

                <div className="summary-card">
                    <p>Completed</p>
                    <h2>{statistics.completed}</h2>
                </div>
            </section>

            <section className="my-tasks-section">
                <div className="section-heading">
                    <h2>Assigned Tasks</h2>
                    <p>Tasks assigned to you by the administrator.</p>
                </div>

                <div className="task-filters">
                    <input
                        type="text"
                        placeholder="Search task title..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="all">All Priority</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Update Status</th>
                                <th>Details</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => (
                                    <tr key={task._id}>
                                        <td>
                                            <strong>{task.title}</strong>
                                            <small>
                                                {task.description || "No description"}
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

                                        <td>
                                            <div className="status-form">
                                                <select
                                                    value={
                                                        selectedStatus[task._id] ||
                                                        task.status
                                                    }
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            task._id,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="pending">
                                                        Pending
                                                    </option>
                                                    <option value="in-progress">
                                                        In Progress
                                                    </option>
                                                    <option value="completed">
                                                        Completed
                                                    </option>
                                                </select>

                                                <button
                                                    type="button"
                                                    className="update-btn"
                                                    disabled={updatingId === task._id}
                                                    onClick={() =>
                                                        handleUpdateStatus(
                                                            task._id,
                                                            task.status
                                                        )
                                                    }
                                                >
                                                    {updatingId === task._id
                                                        ? "Updating..."
                                                        : "Update"}
                                                </button>
                                            </div>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/user/tasks/${task._id}`}
                                                className="view-task-btn"
                                            >
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-message">
                                        <div className="empty-state">
                                            <h3>
                                                {tasks.length === 0
                                                    ? "No Tasks Assigned"
                                                    : "No Matching Tasks"}
                                            </h3>
                                            <p>
                                                {tasks.length === 0
                                                    ? "You don't have any assigned tasks yet."
                                                    : "Try changing your search or filters."}
                                            </p>
                                        </div>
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

export default MyTasks;
