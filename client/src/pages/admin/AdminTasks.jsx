import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminTasks, deleteAdminTask } from "../../services/adminService";
import "../../style/admin-tasks.css";

function AdminTasks() {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [filters, setFilters] = useState({
        search: "",
        status: "",
        priority: "",
        assignedTo: ""
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminTasks(filters);
            setTasks(data?.data.tasks || []);
            setUsers(data?.data.users || []);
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
        loadTasks();
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleReset = () => {
        setFilters({
            search: "",
            status: "",
            priority: "",
            assignedTo: ""
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await deleteAdminTask(id);

            setSuccess("Task deleted successfully.");
            setTasks((previous) =>
                previous.filter((task) => task._id !== id)
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete task"
            );
        }
    };

    return (
        <main className="admin-tasks-page">
            <div className="admin-tasks-header">
                <div>
                    <h1>Manage Tasks</h1>
                    <p>View, search, filter and manage all tasks.</p>
                </div>

                <Link
                    to="/admin/create-task"
                    className="admin-create-task-btn"
                >
                    + Create Task
                </Link>
            </div>

            {success && (
                <div className="admin-task-success">
                    {success}
                </div>
            )}

            {error && (
                <div className="admin-task-error">
                    {error}
                </div>
            )}

            <section className="admin-task-filters">
                <input
                    type="text"
                    name="search"
                    placeholder="Search task title..."
                    value={filters.search}
                    onChange={handleFilterChange}
                />

                <select
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>

                <select
                    name="priority"
                    value={filters.priority}
                    onChange={handleFilterChange}
                >
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>

                <select
                    name="assignedTo"
                    value={filters.assignedTo}
                    onChange={handleFilterChange}
                >
                    <option value="">All Users</option>

                    {users.map((user) => (
                        <option key={user._id} value={user._id}>
                            {user.name}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={handleReset}
                    className="admin-filter-reset"
                >
                    Reset
                </button>
            </section>

            <section className="admin-tasks-table-card">
                <div className="admin-tasks-table-heading">
                    <h2>All Tasks</h2>
                    <span>{tasks.length} tasks found</span>
                </div>

                {loading ? (
                    <p className="admin-tasks-message">
                        Loading tasks...
                    </p>
                ) : (
                    <div className="admin-tasks-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Assigned To</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Due Date</th>
                                    <th>Actions</th>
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
                                                {task.dueDate
                                                    ? new Date(task.dueDate).toLocaleDateString()
                                                    : "-"}
                                            </td>

                                            <td>
                                                <div className="admin-task-actions">
                                                    <Link
                                                        to={`/admin/tasks/${task._id}/edit`}
                                                        className="admin-task-edit"
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(task._id)}
                                                        className="admin-task-delete"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6">
                                            <p className="admin-tasks-message">
                                                No tasks found.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminTasks;