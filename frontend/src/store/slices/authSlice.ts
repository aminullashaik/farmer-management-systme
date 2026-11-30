import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
    token: string | null;
    role: string | null;
    email: string | null;
    isAuthenticated: boolean;
}

const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const email = localStorage.getItem("email");

const initialState: AuthState = {
    token: token,
    role: role,
    email: email,
    isAuthenticated: !!token,
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ token: string; role: string; email: string }>
        ) => {
            state.token = action.payload.token;
            state.role = action.payload.role;
            state.email = action.payload.email;
            state.isAuthenticated = true;

            localStorage.setItem("token", action.payload.token);
            localStorage.setItem("role", action.payload.role);
            localStorage.setItem("email", action.payload.email);
        },
        logout: (state) => {
            state.token = null;
            state.role = null;
            state.email = null;
            state.isAuthenticated = false;

            localStorage.removeItem("token");
            localStorage.removeItem("role");
            localStorage.removeItem("email");
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
