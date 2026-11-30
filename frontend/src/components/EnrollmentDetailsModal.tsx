import React, { useEffect } from "react";
import type { Enrollment } from "../types/enrollment";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
    X,
    User,
    Sprout,
    UserCheck,
    FileText,
    Plus,
    Phone,
    Copy,
    MapPin,
    Calendar,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export interface EnrollmentDetailsModalProps {
    readonly isOpen: boolean;
    readonly enrollment: Enrollment | null;
    readonly onClose: () => void;
    readonly onFillForm?: (enrollment: Enrollment) => void;
    readonly onViewResponses?: (enrollment: Enrollment) => void;
    readonly onEditFarmer?: (enrollment: Enrollment) => void;
}

export const EnrollmentDetailsModal: React.FC<EnrollmentDetailsModalProps> = ({
    isOpen, enrollment, onClose, onFillForm, onViewResponses, onEditFarmer,
}) => {
    // Close form options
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

    // enrollment is null, dont render
    if (!isOpen || !enrollment) {
        return null;
    }

    const formatDate = (dateString?: string | Date | null): string => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? "Invalid Date" :
            date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
    };

    const getStatusVariant = (st: string) => {
        switch (st) {
            case "Active": return "success";
            case "Completed": return "default";
            case "Pending": return "warning";
            case "Inactive": return "destructive";
            default: return "secondary";
        }
    };

    const hasResponses = enrollment.responses && enrollment.responses.length > 0;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0a2027] text-white rounded-2xl shadow-2xl border border-emerald-800/40 flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* --- HEADER BANNER --- */}
                <div className="relative p-6 bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white rounded-t-2xl">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-white/20 backdrop-blur-md rounded-md text-emerald-100 uppercase tracking-wide">
                                    {enrollment.enrollmentId || "ENROLLMENT"}
                                </span>
                                <Badge variant={getStatusVariant(enrollment.status)}>
                                    ● {enrollment.status}
                                </Badge>
                            </div>
                            <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
                                {enrollment.farmer?.name || "Beneficiary Farmer"}
                            </h2>
                            <p className="text-xs text-emerald-100/90 flex items-center gap-1.5">
                                <Sprout className="w-3.5 h-3.5 text-emerald-300" />
                                <span>Program Scheme:</span>
                                <span className="font-semibold text-white">
                                    {enrollment.program?.programName || "Agricultural Scheme"}
                                </span>
                            </p>
                        </div>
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
                    {/* System UUID Bar */}
                    <div className="p-3 bg-[#071920]/80 rounded-xl border border-emerald-900/40 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 flex-shrink-0 border border-emerald-500/30">
                                UUID
                            </span>
                            <span className="font-mono text-xs text-slate-200 select-all truncate" title={enrollment.id}>
                                {enrollment.id}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                navigator.clipboard.writeText(enrollment.id);
                                toast.success("Enrollment UUID copied to clipboard!");
                            }}
                            className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                            title="Copy UUID"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>
                    {/* 3 Main Summary Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* 1. Farmer Card */}
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 space-y-2">
                            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                                <User className="w-4 h-4" />
                                <span>Beneficiary Farmer</span>
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm truncate">
                                    {enrollment.farmer?.name || "Unknown"}
                                </p>
                                <p className="text-[11px] text-emerald-400 font-mono mt-0.5">
                                    {enrollment.farmer?.farmerId || "N/A"}
                                </p>
                                <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                                    <Phone className="w-3 h-3 text-emerald-400" />
                                    <span>{enrollment.farmer?.phoneNumber || "—"}</span>
                                </p>
                                {enrollment.farmer?.village && (
                                    <p className="text-xs text-slate-300 flex items-center gap-1">
                                        <MapPin className="w-3 h-3 text-teal-400" />
                                        <span>{enrollment.farmer.village}</span>
                                    </p>
                                )}
                            </div>
                        </Card>
                        {/* 2. Program Card */}
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 space-y-2">
                            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                                <Sprout className="w-4 h-4" />
                                <span>Scheme / Program</span>
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm truncate">
                                    {enrollment.program?.programName || "Unknown"}
                                </p>
                                <p className="text-[11px] text-emerald-400 font-mono mt-0.5">
                                    {enrollment.program?.programId || "PRG-N/A"}
                                </p>
                                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                                    {enrollment.program?.description || "No scheme description recorded"}
                                </p>
                            </div>
                        </Card>
                        {/* 3. Field Officer Card */}
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 space-y-2">
                            <div className="flex items-center gap-2 text-teal-400 font-semibold text-xs">
                                <UserCheck className="w-4 h-4" />
                                <span>Field Officer</span>
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm truncate">
                                    {enrollment.technician?.name || "Unassigned"}
                                </p>
                                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                                    {enrollment.technician?.technicianId || "T-N/A"}
                                </p>
                                <p className="text-xs text-slate-300 mt-1 truncate">
                                    ✉ {enrollment.technician?.email || "—"}
                                </p>
                                {enrollment.technician?.phoneNumber && (
                                    <p className="text-xs text-slate-300">
                                        📞 {enrollment.technician.phoneNumber}
                                    </p>
                                )}
                            </div>
                        </Card>
                    </div>
                    {/* Survey Status & Action Box */}
                    <div className="p-4 rounded-xl border border-dashed border-emerald-700/50 bg-[#071920]/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/20 flex-shrink-0">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white">
                                    {hasResponses
                                        ? "Survey Questionnaire Completed"
                                        : "Field Survey Questionnaire"}
                                </h4>
                                <p className="text-xs text-slate-300 mt-0.5">
                                    {hasResponses
                                        ? "Survey responses are recorded. You can view the report or edit answers."
                                        : "Fill out the survey questionnaire for this beneficiary enrollment."}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                            {/* 1. View Report Button (if answers exist) */}
                            {hasResponses && onViewResponses && (
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        onClose();
                                        onViewResponses(enrollment);
                                    }}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs gap-1.5 cursor-pointer"
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    View Report
                                </Button>
                            )}

                            {/* 2. Fill / Edit Survey Button (Always available to fill or update) */}
                            {onFillForm && (
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        onClose();
                                        onFillForm(enrollment);
                                    }}
                                    className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs gap-1.5 cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    {hasResponses ? "Edit Survey" : "Fill Survey"}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Timestamps */}
                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-400 border-t border-emerald-900/40">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Enrollment Date: <strong className="text-white">{formatDate(enrollment.enrollmentDate || enrollment.createdAt)}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                            <span>Status: <strong className="text-emerald-400">{enrollment.status}</strong></span>
                        </div>
                    </div>
                </div>
                {/* --- FOOTER ACTIONS --- */}
                <div className="p-4 px-6 bg-[#071920]/90 border-t border-emerald-900/40 flex items-center justify-between rounded-b-2xl">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-slate-300 hover:text-white hover:bg-white/10 font-medium cursor-pointer"
                    >
                        Close
                    </Button>

                    {/* Reassign / Swap Farmer Button */}
                    {onEditFarmer && (
                        <Button
                            onClick={() => {
                                onClose();
                                onEditFarmer(enrollment);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Reassign Farmer
                        </Button>
                    )}
                </div>

            </div>
        </div>
    );
};

export default EnrollmentDetailsModal;