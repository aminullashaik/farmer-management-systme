import React, { useEffect } from "react";
import type { Farmer } from "../types/farmer";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
    X,
    Phone,
    MapPin,
    Calendar,
    Edit2,
    CheckCircle2,
    XCircle,
    Copy,
    Building
} from "lucide-react";
import { toast } from "sonner";

export interface FarmerDetailsModalProps {
    readonly isOpen: boolean;
    readonly farmer: Farmer | null;
    readonly onClose: () => void;
    readonly onEdit?: (farmer: Farmer) => void;
}

export const FarmerDetailsModal: React.FC<FarmerDetailsModalProps> = ({
    isOpen,
    farmer,
    onClose,
    onEdit,
}) => {
    // 1. Accessibility: Close on Escape key & Lock background scroll
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "hidden";
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    // 2. Guard Clause: If closed or no data, unmount from DOM
    if (!isOpen || !farmer) {
        return null;
    }

    // 3. Date Formatter Helper
    const formatDate = (dateString?: string | null): string => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return isNaN(date.getTime())
            ? "Invalid Date"
            : date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
    };

    // 4. Copy Phone Number to Clipboard with Toast Notification
    const handleCopyPhone = () => {
        if (!farmer.phoneNumber) return;
        navigator.clipboard.writeText(farmer.phoneNumber);
        toast.success(`Copied ${farmer.phoneNumber} to clipboard!`);
    };

    // 5. Generate initials for avatar
    const getInitials = (name: string): string => {
        return name
            .split(" ")
            .map((part) => part[0])
            .filter(Boolean)
            .slice(0, 2)
            .join("")
            .toUpperCase() || "F";
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0a2027] text-white rounded-2xl shadow-2xl border border-emerald-800/40 flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* --- HEADER PROFILE BANNER --- */}
                <div className="relative p-6 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-700 text-white rounded-t-2xl">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            {/* Avatar with Initials */}
                            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                                {getInitials(farmer.name)}
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    {/* 1. Farmer Business ID */}
                                    <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-white/20 backdrop-blur-md rounded-md text-emerald-100 uppercase tracking-wide">
                                        {farmer.farmerId || "FARMER"}
                                    </span>

                                    {/* 2. Active / Inactive Status */}
                                    <span
                                        className={`flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-md border ${farmer.isActive
                                            ? "bg-emerald-400/20 text-emerald-100 border-emerald-300/30"
                                            : "bg-rose-400/20 text-rose-100 border-rose-300/30"
                                            }`}
                                    >
                                        {farmer.isActive ? (
                                            <>
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                                                Active Member
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-3.5 h-3.5 text-rose-300" />
                                                Inactive
                                            </>
                                        )}
                                    </span>
                                </div>

                                {/*Full Name */}
                                <h2 className="text-2xl font-bold tracking-tight text-white capitalize">
                                    {farmer.name}
                                </h2>
                            </div>
                        </div>

                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                            aria-label="Close modal"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* --- BODY DETAILS --- */}
                <div className="p-6 space-y-5">
                    {/* 1. Full Complete System UUID Box with 1-Click Copy */}
                    <div className="p-3 bg-[#071920]/80 rounded-xl border border-emerald-900/40 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 flex-shrink-0 border border-emerald-500/30">
                                UUID
                            </span>
                            <span className="font-mono text-xs text-slate-300 select-all truncate" title={farmer.id}>
                                {farmer.id}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                navigator.clipboard.writeText(farmer.id);
                                toast.success("Complete UUID copied to clipboard!");
                            }}
                            className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                            title="Copy Full UUID"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>

                    {/* 2. Contact & Village Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Phone Card */}
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 flex items-start justify-between">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/20">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                        Phone Number
                                    </p>
                                    <p className="text-sm font-bold text-white mt-0.5 font-mono">
                                        {farmer.phoneNumber || "No phone registered"}
                                    </p>
                                </div>
                            </div>
                            {farmer.phoneNumber && (
                                <button
                                    onClick={handleCopyPhone}
                                    className="p-1.5 text-slate-400 hover:text-emerald-400 rounded-md transition-colors cursor-pointer"
                                    title="Copy phone number"
                                >
                                    <Copy className="w-4 h-4" />
                                </button>
                            )}
                        </Card>

                        {/* Village Card */}
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 flex items-start gap-3">
                            <div className="p-2.5 bg-teal-500/15 text-teal-400 rounded-xl border border-teal-500/20">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Village / Location
                                </p>
                                <p className="text-sm font-bold text-white mt-0.5 capitalize">
                                    {farmer.village || "Unknown Village"}
                                </p>
                            </div>
                        </Card>
                    </div>

                    {/* 3. Address Section */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-300 font-semibold text-sm">
                            <Building className="w-4 h-4 text-emerald-400" />
                            <span>Residential Address</span>
                        </div>
                        <div className="p-4 bg-[#071920]/80 rounded-xl border border-emerald-900/40 text-sm text-slate-200 leading-relaxed">
                            {farmer.address ? (
                                farmer.address
                            ) : (
                                <span className="text-slate-400 italic">No street address recorded for this farmer.</span>
                            )}
                        </div>
                    </div>

                    {/* 4. Timestamps Section */}
                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Registered: <strong className="text-white">{formatDate(farmer.createdAt)}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                            <span>Last Updated: <strong className="text-white">{formatDate(farmer.updatedAt)}</strong></span>
                        </div>
                    </div>
                </div>

                {/* --- FOOTER ACTIONS --- */}
                <div className="p-4 px-6 bg-[#071920]/90 border-t border-emerald-900/40 flex items-center justify-between rounded-b-2xl">
                    <Button variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer">
                        Close
                    </Button>

                    <div className="flex items-center gap-2">
                        {onEdit && (
                            <Button
                                onClick={() => {
                                    onClose();
                                    onEdit(farmer);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                            >
                                <Edit2 className="w-4 h-4" />
                                Edit Farmer Details
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
