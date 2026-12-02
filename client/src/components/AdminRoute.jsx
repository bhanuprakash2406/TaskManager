import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = () => {
    const { user } = useAuth();

    if (user?.role !== "admin") {
        return <Navigate to="/user/dashboard" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
