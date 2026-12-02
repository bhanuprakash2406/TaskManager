import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getTaskDetails } from "../../services/userService";

import "../../style/task-details.css";

const TaskDetails = () => {
    const { id } = useParams();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchTask = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getTaskDetails(id);

                setTask(response.data);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load task details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchTask();
    }, [id]);

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="task-details-loading">
                Loading task details...
            </div>
        );
    }

    if (error) {
        return (
            <section className="task-details-container">
                <div className="task-details-error">
                    <h2>Unable to Load Task</h2>
                    <p>{error}</p>

                    <Link to="/user/tasks" className="back-btn">
                        Back to My Tasks
                    </Link>
                </div>
            </section>
        );
    }

    if (!task) return null;

    const information = [
        {
            label: "Priority",
            value: task.priority,
            className: `priority ${task.priority}`
        },
        {
            label: "Due Date",
            value: formatDate(task.dueDate)
        },
        {
            label: "Assigned By",
            value: task.assignedBy?.name || "Not available"
        },
        {
            label: "Assigned To",
            value: task.assignedTo?.name || "Not available"
        },
        {
            label: "Created Date",
            value: formatDate(task.createdAt)
        },
        {
            label: "Last Updated",
            value: formatDate(task.updatedAt)
        }
    ];

    return (
        <>
            <header className="task-page-heading">
                <h2>Task Details</h2>
                <p>View complete information about your task.</p>
            </header>

            <section className="task-details-container">

                <div className="task-details-header">
                    <div>
                        <span className="task-label">
                            TASK INFORMATION
                        </span>

                        <h2>{task.title}</h2>
                    </div>

                    <span className={`status ${task.status}`}>
                        {task.status}
                    </span>
                </div>

                <div className="task-description">
                    <h3>Description</h3>

                    <p>
                        {task.description ||
                            "No description provided."}
                    </p>
                </div>

                <div className="task-information-grid">
                    {information.map((item) => (
                        <div
                            className="information-card"
                            key={item.label}
                        >
                            <span>{item.label}</span>

                            <strong className={item.className || ""}>
                                {item.value}
                            </strong>
                        </div>
                    ))}
                </div>

                <div className="task-details-actions">
                    <Link to="/user/tasks" className="back-btn">
                        ← Back to My Tasks
                    </Link>
                </div>

            </section>
        </>
    );
};

export default TaskDetails;
