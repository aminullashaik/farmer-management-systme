import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { Toaster } from "sonner";

export const Layout: React.FC = () => {
    return (
        <div className="h-screen bg-[#06141a] text-slate-100 flex flex-col overflow-hidden">
            {/* 1. Top Glass Navigation Bar */}
            <Navbar />

            {/* 2. Workspace: Glass Sidebar + Scrollable Viewport */}
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 p-8 overflow-y-auto w-full bg-gradient-to-br from-[#06141a] via-[#081b22] to-[#040f13]">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
            <Toaster richColors theme="dark" position="top-right" />
        </div>
    );
};

export default Layout;
