import React, { useState } from "react";
import { useAuth } from "../context/authcontext";
import axiosInstance from "../api/axiosInstance";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import {
    LogOut,
    KeyRound,
    Sprout,
    ChevronDown,
    X,
    Eye,
    EyeOff,
    Loader2,
    ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

export const Navbar: React.FC = () => {
    const { email, role, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    // Modal State for Change Password
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // Password Visibility Toggles
    const [showOldPass, setShowOldPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    // Submit Password Change
    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters long");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New password and confirm password do not match");
            return;
        }

        setLoading(true);
        try {
            await axiosInstance.post("/auth/change-password", {
                email,
                oldPassword,
                newPassword,
            });

            toast.success("Password changed successfully! Logging out...");
            setIsModalOpen(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                logout();
            }, 1500);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to change password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <header className="h-16 border-b border-emerald-800/40 bg-[#0a2027]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40 shadow-xl text-white">
                {/* Brand Logo */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
                        <Sprout className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-white tracking-tight">
                            Farmer Management System
                        </h1>
                    </div>
                </div>

                {/* Right: User Profile Menu */}
                <div className="relative">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="flex items-center gap-2.5 bg-[#071920]/80 hover:bg-[#0c2a33] border border-emerald-800/40 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-200 shadow-lg transition-all cursor-pointer"
                    >
                        <div className="w-6 h-6 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs">
                            {email ? email.charAt(0).toUpperCase() : "U"}
                        </div>
                        <span>Profile</span>
                        <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                    </button>

                    {/* Dropdown Menu */}
                    {isOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-[#0a2027] border border-emerald-800/40 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-white">
                            <div className="px-4 py-2 border-b border-emerald-900/40">
                                <p className="text-xs font-semibold text-white truncate">{email}</p>
                                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase">
                                    <ShieldCheck className="w-3 h-3" />
                                    {role}
                                </span>
                            </div>

                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    setIsModalOpen(true);
                                }}
                                className="w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-emerald-950/50 flex items-center gap-2 transition-colors cursor-pointer"
                            >
                                <KeyRound className="w-4 h-4 text-emerald-400" />
                                <span>Change Password</span>
                            </button>

                            <button
                                onClick={logout}
                                className="w-full text-left px-4 py-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 flex items-center gap-2 transition-colors cursor-pointer border-t border-emerald-900/40 mt-1"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Change Password Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
                    <Card className="w-full max-w-md bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                            <KeyRound className="w-5 h-5 text-emerald-400" />
                            <span>Change Security Password</span>
                        </h3>
                        <p className="text-xs text-slate-400 mb-5">
                            Update your credentials to keep your account secure.
                        </p>

                        <form onSubmit={handleChangePassword} className="space-y-4">
                            {/* Old Password */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-slate-300">Current Password</Label>
                                <div className="relative">
                                    <Input
                                        type={showOldPass ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        required
                                        className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOldPass(!showOldPass)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                                    >
                                        {showOldPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* New Password */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-slate-300">New Password (Min. 6 chars)</Label>
                                <div className="relative">
                                    <Input
                                        type={showNewPass ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPass(!showNewPass)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                                    >
                                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-slate-300">Confirm New Password</Label>
                                <div className="relative">
                                    <Input
                                        type={showConfirmPass ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                                    >
                                        {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-emerald-900/40">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsModalOpen(false)}
                                    className="border-emerald-900/50 text-slate-300 hover:bg-white/5"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold cursor-pointer"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Update Password"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </>
    );
};
