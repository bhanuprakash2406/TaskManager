import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    getAdminUsers,
    createAdminTask
} from "../../services/adminService";
import "../../style/create-task.css";

function CreateTask() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "medium",
        dueDate: ""
    });

    const [loading, setLoading] = useState(false);
    const [usersLoading, setUsersLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const data = await getAdminUsers();
                setUsers(data?.data || []);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load team members"
                );
            } finally {
                setUsersLoading(false);
            }
        };

        loadUsers();
    }, []);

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
            setError("Please enter a task title.");
            return;
        }

        if (!formData.assignedTo) {
            setError("Please select a team member.");
            return;
        }

        if (!formData.dueDate) {
            setError("Please select a due date.");
            return;
        }

        try {
            setLoading(true);

            await createAdminTask({
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim()
            });

            navigate("/admin/tasks");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="create-task-page">
            <header className="create-task-header">
                <div>
                    <h1>Create New Task</h1>
                    <p>Assign a new task to your team members.</p>
                </div>
            </header>

            <section className="task-form-container">
                <div className="form-heading">
                    <h2>Task Information</h2>
                    <p>Fill in the details below to create a task.</p>
                </div>

                {error && (
                    <div className="alert error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">
                            Task Title *
                        </label>

                        <input
                            type="text"
                            id="title"
                            name="title"
                            placeholder="Enter task title"
                            maxLength={120}
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">
                            Description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            rows="5"
                            placeholder="Describe the task..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="assignedTo">
                                Assign To *
                            </label>

                            <select
                                id="assignedTo"
                                name="assignedTo"
                                value={formData.assignedTo}
                                onChange={handleChange}
                                required
                                disabled={usersLoading}
                            >
                                <option value="">
                                    {usersLoading
                                        ? "Loading users..."
                                        : "Select team member"}
                                </option>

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
                            <label htmlFor="priority">
                                Priority *
                            </label>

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
                        <label htmlFor="dueDate">
                            Due Date *
                        </label>

                        <input
                            type="date"
                            id="dueDate"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <Link
                            to="/admin/tasks"
                            className="cancel-btn"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={loading || usersLoading}
                        >
                            {loading ? "Creating..." : "Create Task"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}

export default CreateTask;