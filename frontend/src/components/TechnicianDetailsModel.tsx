import React, { useEffect } from "react";
import type { Technician } from "../types/technician";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
    X,
    Phone,
    Mail,
    Calendar,
    Edit2,
    CheckCircle2,
    XCircle,
    Copy,
    ShieldCheck,
    Clock,
} from "lucide-react";

export interface TechnicianDetailsModalProps {
    readonly isOpen: boolean;
    readonly technician: Technician | null;
    readonly onClose: () => void;
    readonly onEdit?: (technician: Technician) => void;
}

export const TechnicianDetailsModal: React.FC<TechnicianDetailsModalProps> = ({
    isOpen, technician, onClose, onEdit,
}) => {
    // Closing form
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
    if (!isOpen || !technician) {
        return null;
    }

    //Date formatting
    const formatDate = (dateString?: string | null): string => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? "Invalid Date" : date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    //Copy helper 
    const handleCopyText = (text: string, label: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        toast.success(`Copied ${label} to clipboard`);
    };

    //Avatar
    const getInitials = (name: string): string => {
        return name
            .split(" ")
            .map((part) => part[0])
            .filter(Boolean)
            .join("")
            .toUpperCase() || "TC";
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
                <div className="relative p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-t-2xl">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            {/* Avatar with Initials */}
                            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                                {getInitials(technician.name)}
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    {/* Tech ID */}
                                    <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-white/20 backdrop-blur-md rounded-md text-emerald-100 uppercase tracking-wide">
                                        {technician.technicianId || "TECH"}
                                    </span>
                                    {/* Status Badge */}
                                    <span
                                        className={`flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-md border ${technician.isActive
                                            ? "bg-emerald-400/20 text-emerald-100 border-emerald-300/30"
                                            : "bg-rose-400/20 text-rose-100 border-rose-300/30"
                                            }`}
                                    >
                                        {technician.isActive ? (
                                            <>
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                                                Active Account
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-3.5 h-3.5 text-rose-300" />
                                                Inactive
                                            </>
                                        )}
                                    </span>
                                </div>
                                {/* Full Name */}
                                <h2 className="text-2xl font-bold tracking-tight text-white capitalize">
                                    {technician.name}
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
                    {/* 1. Tech Credentials Card */}
                    <Card className="p-4 bg-[#071920] border-emerald-800/40 rounded-xl space-y-3">
                        <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" />
                            Technician Identification
                        </h3>
                        <div className="p-3 bg-[#071920]/80 rounded-xl border border-emerald-900/40 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 overflow-hidden">
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 flex-shrink-0 border border-emerald-500/30">
                                    UUID
                                </span>
                                <span className="font-mono text-xs text-slate-300 select-all truncate" title={technician.id}>
                                    {technician.id}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    navigator.clipboard.writeText(technician.id);
                                    toast.success("Complete UUID copied to clipboard!");
                                }}
                                className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                                title="Copy Full UUID"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                    </Card>
                    {/* 2. Contact Information Card */}
                    <Card className="p-4 bg-[#071920] border-emerald-800/40 rounded-xl space-y-3">
                        <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            Contact Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Email */}
                            <div className="p-3 bg-[#0a2027] rounded-lg border border-emerald-800/30 flex items-center justify-between">
                                <div className="space-y-0.5 overflow-hidden">
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                        <Mail className="w-3 h-3 text-emerald-400" /> Email Address
                                    </span>
                                    <span className="text-sm font-medium text-white truncate block" title={technician.email}>
                                        {technician.email || "No email provided"}
                                    </span>
                                </div>
                                {technician.email && (
                                    <button
                                        type="button"
                                        onClick={() => handleCopyText(technician.email, "Email")}
                                        className="text-slate-400 hover:text-emerald-400 transition-colors p-1 flex-shrink-0"
                                        title="Copy Email"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            {/* Phone Number */}
                            <div className="p-3 bg-[#0a2027] rounded-lg border border-emerald-800/30 flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-emerald-400" /> Phone Number
                                    </span>
                                    <span className="text-sm font-medium text-white block">
                                        {technician.phoneNumber || "No phone provided"}
                                    </span>
                                </div>
                                {technician.phoneNumber && (
                                    <button
                                        type="button"
                                        onClick={() => handleCopyText(technician.phoneNumber, "Phone Number")}
                                        className="text-slate-400 hover:text-emerald-400 transition-colors p-1 flex-shrink-0"
                                        title="Copy Phone Number"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </Card>
                    {/* 3. System Timestamps */}
                    <Card className="p-4 bg-[#071920] border-emerald-800/40 rounded-xl space-y-3">
                        <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            System Timestamps
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div className="p-3 bg-[#0a2027] rounded-lg border border-emerald-800/30 flex items-center gap-3">
                                <Calendar className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <div>
                                    <span className="text-xs text-slate-400 block">Registered On</span>
                                    <span className="text-white font-medium">{formatDate(technician.createdAt)}</span>
                                </div>
                            </div>
                            <div className="p-3 bg-[#0a2027] rounded-lg border border-emerald-800/30 flex items-center gap-3">
                                <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <div>
                                    <span className="text-xs text-slate-400 block">Last Updated</span>
                                    <span className="text-white font-medium">{formatDate(technician.updatedAt)}</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
                {/* --- FOOTER ACTIONS --- */}
                <div className="p-4 bg-[#071920] border-t border-emerald-800/40 flex items-center justify-between gap-3 rounded-b-2xl">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="border-emerald-800/60 bg-[#0a2027] text-slate-300 hover:bg-[#0f2d37] hover:text-white cursor-pointer"
                    >
                        Close
                    </Button>
                    {onEdit && (
                        <Button
                            type="button"
                            onClick={() => {
                                onClose();
                                onEdit(technician);
                            }}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                            <Edit2 className="w-4 h-4" />
                            Edit Technician
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}