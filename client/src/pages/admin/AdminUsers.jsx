import { useEffect, useState } from "react";
import {
    getAdminUsers,
    deleteAdminUser
} from "../../services/adminService";
import "../../style/admin-users.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminUsers();
            setUsers(data?.data || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load users"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user and their assigned tasks?"
        );

        if (!confirmed) return;

        try {
            await deleteAdminUser(id);

            setUsers((previous) =>
                previous.filter((user) => user._id !== id)
            );

            setSuccess("User and assigned tasks deleted successfully.");
            setError("");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete user"
            );
        }
    };

    return (
        <main className="admin-users-page">
            <header className="admin-users-header">
                <div>
                    <h1>Manage Users</h1>
                    <p>View and manage your registered team members.</p>
                </div>
            </header>

            <section className="user-summary">
                <div className="user-summary-card">
                    <p>Total Registered Users</p>
                    <h2>{users.length}</h2>
                    <small>Active user accounts</small>
                </div>
            </section>

            {success && (
                <div className="admin-users-success">
                    {success}
                </div>
            )}

            {error && (
                <div className="admin-users-error">
                    {error}
                </div>
            )}

            <section className="admin-users-content-card">
                <div className="admin-users-section-heading">
                    <div>
                        <h2>Team Members</h2>
                        <p>All registered user accounts</p>
                    </div>
                </div>

                {loading ? (
                    <p className="admin-users-message">
                        Loading users...
                    </p>
                ) : (
                    <div className="admin-users-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email Address</th>
                                    <th>Assigned Tasks</th>
                                    <th>Joined Date</th>
                                    <th>Role</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.length > 0 ? (
                                    users.map((user) => (
                                        <tr key={user._id}>
                                            <td>
                                                <div className="user-info">
                                                    <div className="user-avatar">
                                                        {user.name?.charAt(0).toUpperCase()}
                                                    </div>

                                                    <strong>{user.name}</strong>
                                                </div>
                                            </td>

                                            <td>{user.email}</td>

                                            <td>
                                                <span className="task-count">
                                                    {user.taskCount || 0}
                                                </span>
                                            </td>

                                            <td>
                                                {user.createdAt
                                                    ? new Date(user.createdAt).toLocaleDateString()
                                                    : "-"}
                                            </td>

                                            <td>
                                                <span className="role-badge">
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-user-delete-btn"
                                                    onClick={() => handleDelete(user._id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="empty-message"
                                        >
                                            No registered users found.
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

export default AdminUsers;