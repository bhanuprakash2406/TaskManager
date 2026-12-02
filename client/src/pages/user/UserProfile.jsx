
import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";

import {
    getUserProfile,
    updateUserProfile,
    changeUserPassword
} from "../../services/userService";

import "../../style/user-profile.css";

const UserProfile = () => {
    const { updateUser } = useAuth();

    const [user, setUser] = useState(null);

    const [name, setName] = useState("");

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await getUserProfile();

                setUser(response.data);
                setName(response.data.name);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await updateUserProfile({ name });

            setUser(response.data);
            setName(response.data.name);
            updateUser(response.data);

            setSuccess(response.message);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update profile"
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        try {
            setChangingPassword(true);
            setError("");
            setSuccess("");

            const response = await changeUserPassword(passwordData);

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setSuccess(response.message);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to change password"
            );
        } finally {
            setChangingPassword(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    if (loading) {
        return <p className="loading">Loading profile...</p>;
    }

    if (!user) {
        return <div className="alert error">{error || "Profile not found"}</div>;
    }

    return (
        <>
            <header className="dashboard-header">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your account information and security.</p>
                </div>
            </header>

            {success && (
                <div className="alert success">{success}</div>
            )}

            {error && (
                <div className="alert error">{error}</div>
            )}

            <section className="profile-card">
                <div className="profile-heading">
                    <div className="profile-avatar">
                        {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h2>{user.name}</h2>
                        <p>{user.email}</p>

                        <span className="role-badge">
                            {user.role}
                        </span>
                    </div>
                </div>

                <div className="profile-details">
                    <div>
                        <label>Full Name</label>
                        <p>{user.name}</p>
                    </div>

                    <div>
                        <label>Email Address</label>
                        <p>{user.email}</p>
                    </div>

                    <div>
                        <label>Account Role</label>
                        <p>{user.role}</p>
                    </div>

                    <div>
                        <label>Joined Date</label>
                        <p>{formatDate(user.createdAt)}</p>
                    </div>
                </div>
            </section>

            <section className="profile-form-card">
                <h2>Update Profile</h2>

                <p>Update your personal information.</p>

                <form onSubmit={handleProfileSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>

                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={60}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            value={user.email}
                            disabled
                        />
                    </div>

                    <button
                        type="submit"
                        className="profile-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </section>

            <section className="profile-form-card">
                <h2>Change Password</h2>

                <p>Choose a strong password to secure your account.</p>

                <form onSubmit={handlePasswordSubmit}>
                    <div className="form-group">
                        <label>Current Password</label>

                        <input
                            type="password"
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>New Password</label>

                        <input
                            type="password"
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            minLength={6}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Confirm New Password</label>

                        <input
                            type="password"
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            minLength={6}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="profile-btn"
                        disabled={changingPassword}
                    >
                        {changingPassword
                            ? "Updating..."
                            : "Update Password"}
                    </button>
                </form>
            </section>
        </>
    );
};

export default UserProfile;
