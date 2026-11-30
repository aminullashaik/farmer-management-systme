import type React from "react";
import type { Enrollment } from "../types/enrollment";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { useEffect } from "react";
import { clearResponseState, fetchEnrollmentResponses } from "../store/slices/responseSlice";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
    X,
    Loader2,
    FileText,
    AlertCircle,
    User,
    Calendar,
    Sprout,
    CheckCircle2,
    Clock,
    UserCheck,
} from "lucide-react";

interface ViewResponsesModalProps {
    isOpen: boolean;
    enrollment: Enrollment | null;
    onClose: () => void;
}

export const ViewResponsesModal: React.FC<ViewResponsesModalProps> = ({
    isOpen,
    enrollment,
    onClose,
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const { responseData, loading } = useSelector(
        (state: RootState) => state.responses
    );

    // Close on Escape key & Lock background scroll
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

    // Fetch responses on open
    useEffect(() => {
        if (isOpen && enrollment) {
            dispatch(fetchEnrollmentResponses(enrollment.id));
        } else {
            dispatch(clearResponseState());
        }
    }, [isOpen, enrollment, dispatch]);

    if (!isOpen || !enrollment) return null;

    const questions = responseData?.form?.questions || [];
    const responses = [...(responseData?.responses || [])].sort(
        (a, b) => (a.question?.displayOrder ?? 0) - (b.question?.displayOrder ?? 0)
    );
    const hasResponses = responses.length > 0;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="bg-[#0a2027] border border-emerald-800/40 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-800/40 bg-[#071920]">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white tracking-tight">
                                Survey Responses Report
                            </h2>
                            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                                <span>Enrollment: <strong className="text-emerald-400 font-mono">{enrollment.enrollmentId}</strong></span>
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-emerald-950/40 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Info Card Bar */}
                <div className="p-6 pb-2 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#071920] p-4 rounded-xl border border-emerald-800/40 text-xs">
                        <div className="space-y-1">
                            <span className="text-slate-400 flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-emerald-400" /> Farmer
                            </span>
                            <p className="font-semibold text-white truncate">
                                {enrollment.farmer?.name || "N/A"}
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {enrollment.farmer?.village || ""}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-slate-400 flex items-center gap-1">
                                <Sprout className="w-3.5 h-3.5 text-emerald-400" /> Program
                            </span>
                            <p className="font-semibold text-white truncate">
                                {enrollment.program?.programName || "N/A"}
                            </p>
                            <p className="text-[11px] font-mono text-emerald-400">
                                {enrollment.program?.programId || ""}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-slate-400 flex items-center gap-1">
                                <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> Technician
                            </span>
                            <p className="font-semibold text-white truncate">
                                {enrollment.technician?.name || "N/A"}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400">
                                {enrollment.technician?.technicianId || ""}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-slate-400 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Status
                            </span>
                            <div>
                                <Badge variant={enrollment.status === "Active" ? "success" : "secondary"}>
                                    {enrollment.status}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Responses Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-2" />
                            <p className="text-sm">Loading responses...</p>
                        </div>
                    ) : questions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-emerald-800/40 rounded-xl text-center">
                            <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
                            <p className="text-sm font-medium text-slate-200">No Form Template Found</p>
                            <p className="text-xs text-slate-400 mt-1 max-w-sm">
                                This program does not have a Form Template configured.
                            </p>
                        </div>
                    ) : !hasResponses ? (
                        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-emerald-800/40 rounded-xl text-center">
                            <Clock className="w-10 h-10 text-slate-500 mb-2" />
                            <p className="text-sm font-medium text-slate-200">No Responses Submitted Yet</p>
                            <p className="text-xs text-slate-400 mt-1 max-w-sm">
                                The technician has not filled or saved survey responses for this enrollment yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between pb-1 border-b border-emerald-800/40">
                                <span className="text-xs font-semibold text-slate-300">
                                    Submitted Answers ({responses.length} Recorded)
                                </span>
                                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Field Entry
                                </span>
                            </div>

                            {responses.map((resp, idx) => (
                                <div
                                    key={resp.id || idx}
                                    className="p-4 bg-[#071920] border border-emerald-800/40 rounded-xl space-y-2"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                                            <span className="text-emerald-400 font-mono">Q{idx + 1}.</span>
                                            <span>{resp.question?.title || `Question #${idx + 1}`}</span>
                                        </span>
                                        <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                                            {resp.question?.type?.replace("_", " ") || "ANSWER"}
                                        </span>
                                    </div>
                                    <div className="p-2.5 bg-[#0a2027] border border-emerald-800/30 rounded-lg">
                                        <p className="text-sm font-semibold text-white">
                                            {resp.answerText || <span className="text-slate-500 italic">No answer given</span>}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end px-6 py-4 border-t border-emerald-800/40 bg-[#071920]">
                    <Button
                        type="button"
                        onClick={onClose}
                        className="text-xs h-9 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-5 cursor-pointer shadow-lg shadow-emerald-500/20"
                    >
                        Close Report
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ViewResponsesModal;
