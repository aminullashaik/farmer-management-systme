import type React from "react";
import type { Enrollment } from "../types/enrollment";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { useEffect, useMemo, useState } from "react";
import { fetchEnrollments } from "../store/slices/enrollmentSlice";
import { clearResponseState, fetchEnrollmentResponses, submitEnrollmentResponses } from "../store/slices/responseSlice";
import type { Question, SubmitResponsesInput, QuestionOption } from "../types/form";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
    X,
    Loader2,
    CheckCircle2,
    ClipboardList,
    AlertCircle,
    User,
    Calendar,
    Sprout,
} from "lucide-react";
import responseService from "../services/responseService";

interface EnrollmentFormModalProps {
    isOpen: boolean;
    enrollment: Enrollment | null;
    onClose: () => void;
}

export const EnrollmentFormModal: React.FC<EnrollmentFormModalProps> = ({
    isOpen,
    enrollment,
    onClose,
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const { responseData, loading } = useSelector(
        (state: RootState) => state.responses
    );

    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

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

    // Fetch form and any existing responses
    useEffect(() => {
        if (isOpen && enrollment) {
            dispatch(fetchEnrollmentResponses(enrollment.id));
        } else {
            dispatch(clearResponseState());
            setAnswers({});
        }
    }, [isOpen, enrollment, dispatch]);

    // Pre-populate when data loads
    useEffect(() => {
        if (responseData && responseData.responses) {
            const initialAnswers: Record<string, string> = {};
            const initialOptions: Record<string, string> = {};
            for (const resp of responseData.responses) {
                const key = resp.question?.id || "";
                if (key) {
                    initialAnswers[key] = resp.answerText || "";
                    if (resp.selectedOptionId) {
                        initialOptions[key] = resp.selectedOptionId;
                    }
                }
            }
            setAnswers(initialAnswers);
            setSelectedOptions(initialOptions);
        }
    }, [responseData]);


    const allQuestions: Question[] = responseData?.form?.questions || [];
    //IDs of ques
    const getSubtreeQuestionIds = (questionId: string,
        visited = new Set<string>()): string[] => {
        const q = allQuestions.find((item) => item.id === questionId);
        if (!q || !q.options) return [];
        visited.add(questionId);
        const descendantIds: string[] = [];
        for (const opt of q.options) {
            if (opt.nextQuestionId && !visited.has(opt.nextQuestionId)) {
                descendantIds.push(opt.nextQuestionId);
                descendantIds.push(...getSubtreeQuestionIds(opt.nextQuestionId, visited));
            }
        }
        return descendantIds;
    };
    //active ques
    const { visibleQuestions, questionLabels, questionDepths } = useMemo(() => {
        if (allQuestions.length === 0) {
            return { visibleQuestions: [], questionLabels: new Map(), questionDepths: new Map() };
        }
        const childQuestionIds = new Set<string>();
        for (const q of allQuestions) {
            if (q.options) {
                for (const opt of q.options) {
                    if (opt.nextQuestionId) {
                        childQuestionIds.add(opt.nextQuestionId);
                    }
                }
            }
        }
        if (childQuestionIds.size === 0) {
            return { visibleQuestions: allQuestions, questionLabels: new Map(), questionDepths: new Map() };
        }

        const roots = allQuestions.filter((q) => q.id && !childQuestionIds.has(q.id));
        const initialRoots = roots.length > 0 ? roots : [allQuestions[0]];
        const labels = new Map<string, string>();
        const depths = new Map<string, number>();
        const result: Question[] = [];
        const visited = new Set<string>();
        const traverse = (q: Question, labelPrefix: string, depth: number) => {
            if (!q.id || visited.has(q.id)) return;
            visited.add(q.id);
            labels.set(q.id, labelPrefix);
            depths.set(q.id, depth);
            result.push(q);

            const currentAnswer = answers[q.id] || "";
            const currentOptId = selectedOptions[q.id] || "";

            if (q.options && (currentAnswer || currentOptId)) {
                const selectedTextList = currentAnswer ? currentAnswer.split(",").map((s) => s.trim().toLowerCase()) : [];
                const matchingOptions = q.options.filter((opt) => {
                    if (!opt.optionText) return false;
                    const optTextLower = opt.optionText.toLowerCase();
                    return (
                        (currentOptId && opt.id === currentOptId) ||
                        optTextLower === currentAnswer.toLowerCase() ||
                        selectedTextList.includes(optTextLower)
                    );
                });
                //ques <--> opt
                matchingOptions.forEach((matchedOpt, optIdx) => {
                    if (matchedOpt.nextQuestionId) {
                        const nextQ = allQuestions.find((item) =>
                            item.id === matchedOpt.nextQuestionId);
                        if (nextQ && nextQ.id && !visited.has(nextQ.id)) {
                            const subLabel =
                                `${labelPrefix}.${optIdx + 1}`; // creates sub numb
                            traverse(nextQ, subLabel, depth + 1);
                        }
                    }
                });
            }
        };
        initialRoots.forEach((rootQ, rootIdx) => {
            const rootLabel = `Q${rootIdx + 1}`;
            traverse(rootQ, rootLabel, 0);
        });

        return {
            visibleQuestions: result,
            questionLabels: labels,
            questionDepths: depths,
        };
    }, [allQuestions, answers, selectedOptions]);
    //Handle Text,numb, date
    const handleTextChange = (questionId: string, value: string) => {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: value,
        }));
    };

    const handleOptionSelect = (questionId: string,
        optionText: string,
        optionId?: string
    ) => {
        // options selected
        const descendantIds = getSubtreeQuestionIds(questionId);
        // update ans and remove desc ans
        setAnswers((prev) => {
            const next = { ...prev, [questionId]: optionText };
            for (const dId of descendantIds) {
                delete next[dId];
            }
            return next;
        });

        // clear prev Id of nextQues
        setSelectedOptions((prev) => {
            const next = { ...prev, [questionId]: optionId || "" };
            // for delete only in browser
            for (const dId of descendantIds) {
                delete next[dId];
            }
            return next;
        });
    };

    const handleMultipleSelectToggle = (
        questionId: string,
        option: QuestionOption
    ) => {
        const currentAnswer = answers[questionId] || "";
        const selectedList = currentAnswer ? currentAnswer.split(",").map((s) => s.trim()) : [];
        const nextList = selectedList.includes(option.optionText)
            ? selectedList.filter((item) => item !== option.optionText)
            : [...selectedList, option.optionText];
        setAnswers((prev) => ({
            ...prev,
            [questionId]: nextList.join(","),
        }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate required questions
        for (const q of visibleQuestions) {
            const key = q.id || "";
            const val = answers[key] ? answers[key].trim() : "";
            if (q.isRequired && !val) {
                toast.error(`Question "${q.title}" is required`);
                return;
            }
        }

        const payload: SubmitResponsesInput = {
            responses: visibleQuestions.map((q) => {
                const key = q.id || "";
                return {
                    questionId: key,
                    answerText: answers[key] ? answers[key].trim() : "",
                    selectedOptionId: selectedOptions[key] || null,
                };
            }),
        };

        setSaving(true);
        try {
            const orginalIds = responseData?.responses?.map((r) =>
                r.question?.id).filter(Boolean) as string[] || [];
            const visibleIds = visibleQuestions.map((q) =>
                q.id).filter(Boolean) as string[];
            // delete apis for ghost data
            for (const qId of orginalIds) {
                if (!visibleIds.includes(qId)) {
                    await responseService.deleteResponse(enrollment!.id, qId);
                }
            }

            await dispatch(
                submitEnrollmentResponses({
                    enrollmentId: enrollment!.id,
                    data: payload,
                })
            ).unwrap();
            await dispatch(fetchEnrollments());
            toast.success("Responses saved successfully");
            onClose();
        } catch (err: unknown) {
            const errorMessage =
                typeof err === "string" ? err : (err as any)?.message || "Failed to save survey responses";
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };
    if (!isOpen || !enrollment) return null;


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
                            <ClipboardList className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white tracking-tight">
                                {responseData?.form?.title || "Enrollment Survey Form"}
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

                {/* Quick Info Bar */}
                <div className="grid grid-cols-3 gap-2 px-6 py-3 bg-[#071920]/80 border-b border-emerald-800/40 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5 truncate">
                        <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">Farmer: <strong className="text-white">{enrollment.farmer?.name}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                        <Sprout className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">Program: <strong className="text-white">{enrollment.program?.programName}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">Status: <strong className="text-emerald-400">{enrollment.status}</strong></span>
                    </div>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-2" />
                            <p className="text-sm">Loading questions...</p>
                        </div>
                    ) : visibleQuestions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-emerald-800/40 rounded-xl text-center">
                            <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
                            <p className="text-sm font-medium text-slate-200">No Questions Configured</p>
                            <p className="text-xs text-slate-400 mt-1 max-w-sm">
                                The Admin has not added questions to this program&apos;s form template yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {responseData?.form?.description && (
                                <p className="text-xs text-slate-300 bg-[#071920] p-3 rounded-lg border border-emerald-800/40">
                                    {responseData.form.description}
                                </p>
                            )}
                            {visibleQuestions.map((q) => {
                                const questionKey = q.id || "";
                                const currentVal = answers[questionKey] || "";
                                const labelText = questionLabels.get(questionKey) || "Q";
                                const depth = questionDepths.get(questionKey) || 0;

                                return (
                                    <div
                                        key={questionKey}
                                        className={`space-y-2 bg-[#071920] p-4 rounded-xl border border-emerald-800/40 transition-all ${depth > 0 ? "-mt-4 ml-5 sm:ml-8 border-l-4 border-l-emerald-400 bg-[#06181f]" : ""}`}
                                    >

                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                                                {/* Displays Q1., Q2., Q2.1., Q2.2. */}
                                                <span className="text-emerald-400 font-mono font-bold">{labelText}.</span>
                                                <span>{q.title}</span>
                                                {q.isRequired && <span className="text-rose-400 text-sm">*</span>}
                                            </Label>

                                            <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                                                {q.type.replace("_", " ")}
                                            </span>
                                        </div>

                                        {/* 1. TEXT */}
                                        {q.type === "text" && (
                                            <Input
                                                type="text"
                                                value={currentVal}
                                                onChange={(e) =>
                                                    handleTextChange(questionKey, e.target.value)
                                                }
                                                placeholder="Enter response..."
                                                className="bg-[#0a2027] border-emerald-800/40 text-white text-xs h-9 focus:border-emerald-500 placeholder:text-slate-500"
                                            />
                                        )}

                                        {/* 2. NUMBER */}
                                        {q.type === "number" && (
                                            <Input
                                                type="number"
                                                value={currentVal}
                                                onChange={(e) =>
                                                    handleTextChange(questionKey, e.target.value)
                                                }
                                                placeholder="Enter number..."
                                                className="bg-[#0a2027] border-emerald-800/40 text-white text-xs h-9 focus:border-emerald-500 placeholder:text-slate-500"
                                            />
                                        )}

                                        {/* 3. YES / NO */}
                                        {q.type === "yes_no" && (
                                            <div className="flex items-center gap-3 pt-1">
                                                {["Yes", "No"].map((option) => {
                                                    const optObj = q.options?.find(
                                                        (o) => o.optionText.toLowerCase() === option.toLowerCase()
                                                    );
                                                    const isSelected = currentVal.toLowerCase() === option.toLowerCase();
                                                    return (
                                                        <button
                                                            key={option}
                                                            type="button"
                                                            onClick={() =>
                                                                handleOptionSelect(questionKey, option, optObj?.id)
                                                            }
                                                            className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${isSelected
                                                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                                                                : "bg-[#0a2027] text-slate-400 border-emerald-800/40 hover:border-emerald-700"
                                                                }`}
                                                        >
                                                            {option}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* 4. SINGLE SELECT */}
                                        {q.type === "single_select" && (
                                            <select
                                                value={selectedOptions[questionKey] || ""}
                                                onChange={(e) => {
                                                    const selectedOptId = e.target.value;
                                                    const matchedOpt = q.options?.find((opt) => opt.id === selectedOptId);
                                                    handleOptionSelect(
                                                        questionKey,
                                                        matchedOpt ? matchedOpt.optionText : "",
                                                        selectedOptId
                                                    );
                                                }}
                                                className="w-full h-9 rounded-md bg-[#0a2027] border border-emerald-800/40 px-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                                            >
                                                <option value="" className="bg-[#0a2027] text-slate-400">-- Select an option --</option>
                                                {q.options?.map((opt, optIdx) => (
                                                    <option key={opt.id || optIdx} value={opt.id || opt.optionText} className="bg-[#0a2027] text-white">
                                                        {opt.optionText}
                                                    </option>
                                                ))}
                                            </select>
                                        )}


                                        {/* 5. MULTIPLE SELECT */}
                                        {q.type === "multiple_select" && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                                {q.options?.map((opt, optIdx) => {
                                                    const selectedList = currentVal ? currentVal.split(",").map((s) => s.trim()) : [];
                                                    const isChecked = selectedList.includes(opt.optionText);
                                                    return (
                                                        <label
                                                            key={opt.id || optIdx}
                                                            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer select-none transition-colors ${isChecked
                                                                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                                                : "bg-[#0a2027] border-emerald-800/40 text-slate-300 hover:border-emerald-700"
                                                                }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={isChecked}
                                                                onChange={() => handleMultipleSelectToggle(questionKey, opt)}
                                                                className="w-3.5 h-3.5 rounded bg-[#071920] border-emerald-700 text-emerald-500 focus:ring-0"
                                                            />
                                                            <span>{opt.optionText}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        )}


                                        {/* 6. DATE */}
                                        {q.type === "date" && (
                                            <Input
                                                type="date"
                                                value={currentVal}
                                                onChange={(e) =>
                                                    handleTextChange(questionKey, e.target.value)
                                                }
                                                className="bg-[#0a2027] border-emerald-800/40 text-white text-xs h-9 focus:border-emerald-500 [color-scheme:dark]"
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </form>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-emerald-800/40 bg-[#071920]">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="text-xs h-9 bg-[#0a2027] border-emerald-800/60 text-slate-300 hover:bg-[#0f2d37] hover:text-white cursor-pointer"
                    >
                        Cancel
                    </Button>
                    {allQuestions.length > 0 && (
                        <Button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || loading}
                            className="text-xs h-9 bg-emerald-500 hover:bg-emerald-600 text-slate-950 flex items-center gap-1.5 font-bold cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    Save Responses
                                </>
                            )}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EnrollmentFormModal;
