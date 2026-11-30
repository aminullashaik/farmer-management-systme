import React, { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

interface AuthContextType {
    token: string | null;
    role: string | null;
    email: string | null;
    technicianId: string | null;
    isAuthenticated: boolean;
    login: (token: string, role: string, email: string, technicianId?: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
    const [role, setRole] = useState<string | null>(localStorage.getItem("role"));
    const [technicianId, setTechnicianId] = useState<string | null>(() => {
        const stored = localStorage.getItem("technicianId");
        if (stored) return stored;
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            try {
                const payload = JSON.parse(atob(storedToken.split(".")[1]));
                return payload.technicianId || null;
            } catch {
                return null;
            }
        }
        return null;
    });
    const [email, setEmail] = useState<string | null>(() => {
        const stored = localStorage.getItem("email");
        if (stored) return stored;
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            try {
                const payload = JSON.parse(atob(storedToken.split(".")[1]));
                return payload.email || null;
            } catch {
                return null;
            }
        }
        return null;
    });

    useEffect(() => {
        const currentToken = localStorage.getItem("token");
        if (currentToken) {
            axiosInstance.get("/auth/me")
                .then((res) => {
                    if (res.data.technicianId) {
                        setTechnicianId(res.data.technicianId);
                        localStorage.setItem("technicianId", res.data.technicianId);
                    }
                    if (res.data.role) {
                        setRole(res.data.role);
                        localStorage.setItem("role", res.data.role);
                    }
                    if (res.data.email) {
                        setEmail(res.data.email);
                        localStorage.setItem("email", res.data.email);
                    }
                })
                .catch(() => { });
        }
    }, [token]);

    const login = (newToken: string, newRole: string, newEmail: string, newTechId?: string) => {
        setToken(newToken);
        setRole(newRole);
        setEmail(newEmail);
        if (newTechId) {
            setTechnicianId(newTechId);
            localStorage.setItem("technicianId", newTechId);
        }
        localStorage.setItem("token", newToken);
        localStorage.setItem("role", newRole);
        localStorage.setItem("email", newEmail);
    };
    const logout = () => {
        setToken(null);
        setRole(null);
        setEmail(null);
        setTechnicianId(null);
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        localStorage.removeItem("technicianId");
        window.location.href = "/login";
    };


    const isAuthenticated = !!token;

    return (
        <AuthContext.Provider value={{ token, role, email, technicianId, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
