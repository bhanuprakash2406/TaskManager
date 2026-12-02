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
    const getUser = Boolean(JSON.parse(localStorage.getItem("user")))
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await getCurrentUser();
                setUser(response.data);

            } catch (error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        if (getUser) {
            checkAuth();
        }
    }, []);

    const login = async (credentials) => {
        const response = await loginUser(credentials);

        setUser(response.data);

        return response.data;
    };

    const register = async (userData) => {
        return await registerUser(userData);
    };

    const logout = async () => {
        try {
            await logoutUser();
            localStorage.removeItem("user")
        } finally {
            setUser(null);
        }
    };
    const updateUser = (updatedUser) => {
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
