import api from "./api";

export const getAdminDashboard = async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
};

export const getAdminTasks = async (filters = {}) => {
    const response = await api.get("/admin/tasks", {
        params: filters
    });
    return response.data;
};

export const deleteAdminTask = async (id) => {
    const response = await api.delete(`/admin/tasks/${id}`);
    return response.data;
};
export const getAdminUsers = async () => {
    const response = await api.get("/admin/users");
    return response.data;
};

export const createAdminTask = async (taskData) => {
    const response = await api.post("/admin/tasks", taskData);
    return response.data;
};
export const getAdminTaskById = async (id) => {
    const response = await api.get(`/admin/tasks/${id}`);
    return response.data;
};

export const updateAdminTask = async (id, taskData) => {
    const response = await api.put(`/admin/tasks/${id}`, taskData);
    return response.data;
};
export const deleteAdminUser = async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
};