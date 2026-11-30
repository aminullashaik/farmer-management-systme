import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/authcontext";
import { Users, UserCheck, Calendar, ClipboardCheck, PlusCircle } from "lucide-react";

export const Sidebar: React.FC = () => {
    const { role } = useAuth();

    // Navigation items
    const adminLinks = [
        { name: "Farmers", path: "/farmers", icon: Users },
        { name: "Technicians", path: "/technicians", icon: UserCheck },
        { name: "Programs", path: "/programs", icon: Calendar },
        { name: "Enrollments", path: "/enrollments", icon: ClipboardCheck },
    ];

    const techLinks = [
        { name: "Farmers", path: "/farmers", icon: Users },
        { name: "Programs", path: "/programs", icon: Calendar },
        { name: "Enrollments", path: "/enrollments", icon: PlusCircle },
    ];

    const links = role === "admin" ? adminLinks : techLinks;

    return (
        <aside className="w-64 border-r border-emerald-800/40 bg-[#071920]/95 backdrop-blur-md flex flex-col p-4 shrink-0 min-h-[calc(100vh-4rem)] text-white">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 px-3 mb-2">
                {role === "admin" ? "Administration" : "Technician Portal"}
            </div>

            <nav className="space-y-1.5 flex-1">
                {links.map((link) => {
                    const Icon = link.icon;
                    return (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${isActive
                                    ? "bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold shadow-lg shadow-emerald-950/50"
                                    : "text-slate-400 hover:text-emerald-300 hover:bg-emerald-950/40"
                                }`
                            }
                        >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{link.name}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
};

export default Sidebar;
