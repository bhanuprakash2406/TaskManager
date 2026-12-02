import api from "./api";

export const getUserDashboard = async () => {
    const response = await api.get("/user/dashboard");
    return response.data;
};

export const getMyTasks = async () => {
    const response = await api.get("/user/tasks");
    return response.data;
};

export const getTaskDetails = async (id) => {
    const response = await api.get(`/user/tasks/${id}`);
    return response.data;
};

export const updateTaskStatus = async (id, status) => {
    const response = await api.patch(
        `/user/tasks/${id}/status`,
        { status }
    );

    return response.data;
};

export const getUserProfile = async () => {
    const response = await api.get("/user/profile");
    return response.data;
};


export const updateUserProfile = async (userData) => {
    const response = await api.patch(
        "/user/profile",
        userData
    );

    return response.data;
};

export const changeUserPassword = async (passwordData) => {
    const response = await api.patch(
        "/user/change-password",
        passwordData
    );

    return response.data;
};
