import React, { useEffect } from "react";
import type { Program } from "../types/program";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
    X,
    Calendar,
    FileSpreadsheet,
    Edit2,
    Clock,
    AlignLeft,
    CheckCircle2,
    Copy,
} from "lucide-react";
import { toast } from "sonner";

export interface ProgramDetailsModalProps {
    readonly isOpen: boolean;
    readonly program: Program | null;
    readonly onClose: () => void;
    readonly onEdit?: (program: Program) => void;
    readonly onOpenFormBuilder?: (program: Program) => void;
}

export const ProgramDetailsModal: React.FC<ProgramDetailsModalProps> = ({
    isOpen,
    program,
    onClose,
    onEdit,
    onOpenFormBuilder,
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

    // Guard Clause: If closed or program is null, do not render
    if (!isOpen || !program) {
        return null;
    }

    const formatDate = (dateString?: string | null): string => {
        if (!dateString) return "Not specified";
        const date = new Date(dateString);
        return isNaN(date.getTime())
            ? "Invalid date"
            : date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
    };

    const isOngoing = (): boolean => {
        if (!program.startDate || !program.endDate) return true;
        const now = new Date().getTime();
        const start = new Date(program.startDate).getTime();
        const end = new Date(program.endDate).getTime();

        return now >= start && now <= end;
    };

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
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-white/20 backdrop-blur-md rounded-md text-emerald-100 uppercase tracking-wide">
                                    {program.programId || "PROGRAM"}
                                </span>
                                {isOngoing() ? (
                                    <span className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-emerald-400/20 text-emerald-100 rounded-md border border-emerald-300/30">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                                        Active / Ongoing
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-amber-400/20 text-amber-100 rounded-md border border-amber-300/30">
                                        <Clock className="w-3.5 h-3.5 text-amber-300" />
                                        Scheduled
                                    </span>
                                )}
                            </div>
                            <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
                                {program.programName}
                            </h2>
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
                                Scheme UUID
                            </span>
                            <span className="font-mono text-xs text-slate-200 select-all truncate" title={program.id}>
                                {program.id}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                navigator.clipboard.writeText(program.id);
                                toast.success("Scheme UUID copied to clipboard!");
                            }}
                            className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                            title="Copy Full UUID"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Timeline Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 flex items-start gap-3">
                            <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/20">
                                <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Start Date
                                </p>
                                <p className="text-sm font-bold text-white mt-0.5 font-mono">
                                    {formatDate(program.startDate)}
                                </p>
                            </div>
                        </Card>

                        <Card className="p-4 bg-[#071920]/80 border-emerald-900/40 flex items-start gap-3">
                            <div className="p-2.5 bg-teal-500/15 text-teal-400 rounded-xl border border-teal-500/20">
                                <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    End Date
                                </p>
                                <p className="text-sm font-bold text-white mt-0.5 font-mono">
                                    {formatDate(program.endDate)}
                                </p>
                            </div>
                        </Card>
                    </div>

                    {/* Description Section */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
                            <AlignLeft className="w-4 h-4 text-emerald-400" />
                            <span>Program Overview & Description</span>
                        </div>
                        <div className="p-4 bg-[#071920]/80 rounded-xl border border-emerald-900/40 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                            {program.description || (
                                <span className="text-slate-400 italic">No description provided for this agricultural program.</span>
                            )}
                        </div>
                    </div>

                    {/* Survey / Dynamic Form Template Info */}
                    <div className="p-4 rounded-xl border border-dashed border-emerald-700/50 bg-[#071920]/90 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/20">
                                <FileSpreadsheet className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white">
                                    Dynamic Survey Form Template
                                </h4>
                                <p className="text-xs text-slate-400">
                                    Custom questionnaire designed for farmer field surveys during enrollment.
                                </p>
                            </div>
                        </div>
                        {onOpenFormBuilder && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    onClose();
                                    onOpenFormBuilder(program);
                                }}
                                className="border-emerald-700/60 text-emerald-300 hover:bg-emerald-500/10 cursor-pointer"
                            >
                                Configure Form
                            </Button>
                        )}
                    </div>
                </div>

                {/* --- MODAL FOOTER ACTIONS --- */}
                <div className="p-4 px-6 bg-[#071920]/90 border-t border-emerald-900/40 flex items-center justify-between rounded-b-2xl">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-slate-300 hover:text-white hover:bg-white/10 font-medium cursor-pointer"
                    >
                        Close
                    </Button>
                    <div className="flex items-center gap-2">
                        {onEdit && (
                            <Button
                                onClick={() => {
                                    onClose();
                                    onEdit(program);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                            >
                                <Edit2 className="w-4 h-4" />
                                Edit Program
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramDetailsModal;
