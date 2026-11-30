import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/authcontext";
import { Login } from "./pages/Login";
import { Layout } from "./components/Layout";
import { Farmers } from "./pages/Farmers";
import { Technicians } from "./pages/technicians";
import { Programs } from "./pages/Programs";
import Enrollments from "./pages/enrollment";
import { AccessDenied } from "./pages/AccessDenied";



// Role Protection Component: Renders AccessDenied if role is not allowed
const ProtectedRoute: React.FC<{
  allowedRoles?: string[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { isAuthenticated, role } = useAuth();

  // 1. If not logged in, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. If user role is not permitted for this page, render AccessDenied
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Dashboard Layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Admin-Only Route */}
            <Route
              path="/technicians"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Technicians />
                </ProtectedRoute>
              }
            />

            {/* Shared Routes (Accessible to Admin & Technician) */}
            <Route path="/farmers" element={<Farmers />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/enrollments" element={<Enrollments />} />
            <Route path="/access-denied" element={<AccessDenied />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
