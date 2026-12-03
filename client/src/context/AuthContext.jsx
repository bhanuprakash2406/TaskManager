
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    loginUser,
    logoutUser,
    registerUser,
    getCurrentUser
} from "../services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const storedUser = localStorage.getItem("user");

                if (!storedUser || storedUser === "undefined") {
                    setUser(null);
                    return;
                }

                const parsedUser = JSON.parse(storedUser);

                if (!parsedUser) {
                    setUser(null);
                    return;
                }

                const response = await getCurrentUser();
                setUser(response.data);

            } catch (error) {
                localStorage.removeItem("user");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

   const login = async (credentials) => {
    const response = await loginUser(credentials);

    console.log("Login Response:", response.data);

    const userData = response.data.user;

    if (!userData || !userData.role) {
        throw new Error("Invalid login response");
    }

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return userData;
};

    const register = async (userData) => {
        return await registerUser(userData);
    };

    const logout = async () => {
        try {
            await logoutUser();
        } finally {
            localStorage.removeItem("user");
            setUser(null);
            location.reload();
        }
    };

    const updateUser = (updatedUser) => {
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
