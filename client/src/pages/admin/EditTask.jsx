import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    getAdminTaskById,
    getAdminUsers,
    updateAdminTask
} from "../../services/adminService";
import "../../style/create-task.css";

function EditTask() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        dueDate: "",
        status: "pending"
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [taskData, userData] = await Promise.all([
                    getAdminTaskById(id),
                    getAdminUsers()
                ]);
                const task = taskData?.data.task;

                if (!task) {
                    setError("Task not found.");
                    return;
                }

                setUsers(userData?.data || []);

                setFormData({
                    title: task.title || "",
                    description: task.description || "",
                    assignedTo: task.assignedTo?.email || "",
                    priority: task.priority || "medium",
                    dueDate: task.dueDate
                        ? new Date(task.dueDate).toISOString().slice(0, 10)
                        : "",
                    status: task.status || "pending"
                });
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load task details"
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.title.trim()) {
            setError("Task title is required.");
            return;
        }

        if (!formData.assignedTo || !formData.dueDate) {
            setError("Please complete all required fields.");
            return;
        }

        try {
            setSaving(true);

            await updateAdminTask(id, {
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim()
            });

            navigate("/admin/tasks");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update task"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p className="admin-tasks-message">Loading task...</p>;
    }

    return (
        <main className="create-task-page">
            <header className="create-task-header">
                <h1>Edit Task</h1>
                <p>Update task information and assignment.</p>
            </header>

            <section className="task-form-container">
                <div className="form-heading">
                    <h2>Update Task Information</h2>
                    <p>Modify the details of this task.</p>
                </div>

                {error && (
                    <div className="alert error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Task Title *</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            maxLength={120}
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            rows="5"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="assignedTo">Assign To *</label>
                            <select
                                id="assignedTo"
                                name="assignedTo"
                                value={formData.assignedTo}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select team member</option>

                                {users.map((user) => (
                                    <option
                                        key={user._id}
                                        value={user.email}
                                    >
                                        {user.name} ({user.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="priority">Priority *</label>
                            <select
                                id="priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                required
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="dueDate">Due Date *</label>
                        <input
                            type="date"
                            id="dueDate"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="status">Status *</label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            required
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <div className="form-actions">
                        <Link to="/admin/tasks" className="cancel-btn">
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}

export default EditTask;