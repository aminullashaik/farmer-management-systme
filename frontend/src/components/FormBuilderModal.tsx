import type React from "react";
import type { QuestionType, SaveFormInput } from "../types/form";
import type { Program } from "../types/program";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store/store";
import { useEffect, useState } from "react";
import { clearFormState, deleteForm, fetchFormByProgramId, saveForm } from "../store/slices/formSlice";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
    X,
    Plus,
    Trash2,
    Loader2,
    CheckCircle2,
    Layers,
    ListPlus,
} from "lucide-react";
import { fetchPrograms } from "../store/slices/programSlice";
import { useAuth } from "../context/authcontext";

interface FormBuilderModalProps {
    isOpen: boolean;
    program: Program | null;
    onClose: () => void;
}

interface OptionDraft {
    id?: string;
    optionText: string;
    nextQuestionId?: string | null;
}

interface QuestionDraft {
    id?: string;
    title: string;
    type: QuestionType;
    isRequired: boolean;
    displayOrder: number;
    options: OptionDraft[];
}

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
    { value: "text", label: "Short Text" },
    { value: "number", label: "Number" },
    { value: "yes_no", label: "Yes / No" },
    { value: "single_select", label: "Single Select (Dropdown)" },
    { value: "multiple_select", label: "Multiple Select (Checkboxes)" },
    { value: "date", label: "Date Picker" },
];

export const FormBuilderModal: React.FC<FormBuilderModalProps> = ({
    isOpen,
    program,
    onClose,
}) => {
    const { role } = useAuth();
    const dispatch = useDispatch<AppDispatch>();
    const { currentForm, loading } = useSelector((state: RootState) => state.forms);

    const [formTitle, setFormTitle] = useState("");
    const [formDescription, setFormDescription] = useState("");
    // reflect the que in opt
    const [questions, setQuestions] = useState<QuestionDraft[]>([]);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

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

    // Fetch form template from backend
    useEffect(() => {
        if (isOpen && program) {
            dispatch(fetchFormByProgramId(program.programId || program.id));
        } else {
            dispatch(clearFormState());
            setFormTitle("");
            setFormDescription("");
            setQuestions([]);
        }
    }, [isOpen, program, dispatch]);

    // Fill form state when template arrives
    useEffect(() => {
        if (currentForm) {
            setFormTitle(currentForm.title || "");
            setFormDescription(currentForm.description || "");

            if (currentForm.questions && currentForm.questions.length > 0) {
                const loadedQuestions: QuestionDraft[] = currentForm.questions.map(
                    (q, idx) => ({
                        id: q.id,
                        title: q.title,
                        type: q.type,
                        isRequired: q.isRequired,
                        displayOrder: q.displayOrder ?? idx + 1,
                        options: q.options ? q.options.map((opt) => ({
                            id: opt.id || crypto.randomUUID(),
                            optionText: opt.optionText,
                            nextQuestionId: opt.nextQuestionId || (opt as any).nextQuestion?.id || null,
                        })) : [],
                    })
                );
                setQuestions(loadedQuestions);
            } else {
                setQuestions([]);
            }
        } else if (program) {
            setFormTitle(`${program.programName} - Enrollment Form`);
            setFormDescription(`Survey and data collection form for ${program.programName}`);
            setQuestions([]);
        }
    }, [currentForm, program]);

    if (!isOpen || !program || role !== "admin") return null;

    const handleAddQuestion = (afterIndex?: number) => {
        const newQuestion: QuestionDraft = {
            id: crypto.randomUUID(),
            title: "",
            type: "text",
            isRequired: true,
            displayOrder: 0,
            options: [],
        };
        const updatedQuestions = [...questions];
        if (afterIndex != undefined && afterIndex >= 0) {
            updatedQuestions.splice(afterIndex + 1, 0, newQuestion);
        } else {
            updatedQuestions.push(newQuestion);
        }
        const reordered = updatedQuestions.map((q, idx) => ({
            ...q,
            displayOrder: idx + 1,
        }));
        setQuestions(reordered);
    };

    const handleUpdateQuestion = <K extends keyof QuestionDraft>(
        index: number,
        field: K,
        value: QuestionDraft[K]
    ) => {
        const updated = questions.map((q, i) => {
            if (i !== index) return q;
            const updatedQuestion = { ...q, [field]: value };
            if (field === "type") {
                if (value === "yes_no") {
                    // Autofill 
                    updatedQuestion.options = [
                        { id: crypto.randomUUID(), optionText: "Yes", nextQuestionId: null },
                        { id: crypto.randomUUID(), optionText: "No", nextQuestionId: null },
                    ];
                } else if (value === "single_select" || value === "multiple_select") {
                    const isAlreadySelect = q.type === "single_select" || q.type === "multiple_select";
                    updatedQuestion.options = isAlreadySelect && q.options.length > 0 ?
                        // if type is Text, numb,date then remove opt
                        q.options : [{ id: crypto.randomUUID(), optionText: "", nextQuestionId: null }
                        ];

                } else {
                    updatedQuestion.options = [];
                }
            }
            return updatedQuestion;
        });
        setQuestions(updated);
    };

    const handleRemoveQuestion = (index: number) => {
        const filtered = questions.filter((_, i) => i !== index);
        const reordered = filtered.map((q, idx) => ({
            ...q,
            displayOrder: idx + 1,
        }));
        setQuestions(reordered);
    };

    const handleAddOption = (questionIndex: number) => {
        const updated = questions.map((q, i) => {
            if (i !== questionIndex) return q;
            return {
                ...q,
                options: [...q.options,
                {
                    id: crypto.randomUUID(), optionText: "",
                    nextQuestionId: null
                }],
            };
        });
        setQuestions(updated);
    };

    const handleUpdateOptionText = (
        questionIndex: number,
        optionIndex: number,
        newText: string
    ) => {
        const updated = questions.map((q, i) => {
            if (i !== questionIndex) return q;
            const updatedOpts = [...q.options];
            updatedOpts[optionIndex] = {
                ...updatedOpts[optionIndex], optionText: newText
            };
            return { ...q, options: updatedOpts };
        });
        setQuestions(updated);
    };

    const getQuestonChainDepth = (questionId: string,
        visited = new Set<string>()): number => {
        if (!questionId || visited.has(questionId))
            return 0;
        visited.add(questionId);
        // Find id -> que and opt
        for (const q of questions) {
            for (const opt of q.options || []) {
                if (opt.nextQuestionId === questionId) {
                    return 1 + getQuestonChainDepth(q.id || "", visited);
                }
            }
        }
        return 0;
    };

    const handleUpdateOptionNextQuestion = (
        questionIndex: number,
        optionIndex: number,
        nextQId: string | null
    ) => {
        if (nextQId) {
            const currentQuestion = questions[questionIndex];
            const currentDepth = getQuestonChainDepth(currentQuestion.id || "");
            if (currentDepth >= 5) {
                toast.error("Maximum limit of 5 ques reached");
                return;
            }
        }

        const updated = questions.map((q, qIdx) => {
            if (qIdx != questionIndex) return q;
            const updatedOpts = q.options.map((opt, optIdx) => {
                if (optIdx !== optionIndex) return opt;
                return { ...opt, nextQuestionId: nextQId };
            });
            return { ...q, options: updatedOpts };
        });
        setQuestions(updated);
    }

    const handleRemoveOption = (questionIndex: number, optionIndex: number) => {
        const updated = questions.map((q, i) => {
            if (i !== questionIndex) return q;
            return {
                ...q,
                options: q.options.filter((_, optIdx) => optIdx !== optionIndex),
            };
        });
        setQuestions(updated);
    };

    const handleSave = async () => {
        if (!formTitle.trim()) {
            toast.error("Form title is required");
            return;
        }
        for (const [idx, q] of questions.entries()) {
            if (!q.title.trim()) {
                toast.error(`Question #${idx + 1} must have a title`);
                return;
            }
            if (
                (q.type === "single_select" || q.type === "multiple_select") &&
                q.options.length === 0
            ) {
                toast.error(`Question "${q.title}" requires at least one option`);
                return;
            }
        }

        //send payload to the formserive payload
        const payload: SaveFormInput = {
            title: formTitle.trim(),
            description: formDescription.trim(),
            questions: questions.map((q, idx) => ({
                id: q.id,
                title: q.title.trim(),
                type: q.type,
                isRequired: q.isRequired,
                displayOrder: idx + 1,
                options:
                    q.type === "single_select" || q.type === "multiple_select" || q.type === "yes_no"
                        ? q.options.filter((opt) => opt.optionText.trim().length > 0)
                            .map((opt) => ({
                                id: opt.id,
                                optionText: opt.optionText.trim(),
                                nextQuestionId: opt.nextQuestionId || null,
                            }))
                        : undefined,
            })),
        };

        //send to backend
        setSaving(true);
        try {
            const targetId = program.programId || program.id;
            await dispatch(
                saveForm({
                    programId: targetId,
                    data: payload,
                })
            ).unwrap();
            await dispatch(fetchPrograms());
            toast.success("Form template saved successfully");
            onClose();
        } catch (err: unknown) {
            toast.error((err as string) || "Failed to save form template");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this form template?")) {
            return;
        }
        setDeleting(true);
        try {
            const targetId = program.programId || program.id;
            await dispatch(deleteForm(targetId)).unwrap();
            toast.success("Form template deleted successfully");
            onClose();
        } catch (err: unknown) {
            toast.error((err as string) || "Failed to delete form template");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="bg-[#0a2027] border border-emerald-800/40 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-800/40 bg-[#071920]">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <Layers className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white tracking-tight">
                                {currentForm ? "Edit Form Template" : "Create Form Template"}
                            </h2>
                            <p className="text-xs text-slate-400">
                                Program: <span className="text-emerald-400 font-medium">{program.programName}</span> ({program.programId || "P-001"})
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

                {/* Body Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-2" />
                            <p className="text-sm">Loading template...</p>
                        </div>
                    ) : (
                        <>
                            {/* General Information */}
                            <div className="space-y-4 bg-[#071920] p-4 rounded-xl border border-emerald-800/40">
                                <div className="space-y-1.5">
                                    <Label className="text-slate-200 text-xs font-semibold">Form Title *</Label>
                                    <Input
                                        value={formTitle}
                                        onChange={(e) => setFormTitle(e.target.value)}
                                        placeholder="e.g. Seed Distribution Baseline Survey"
                                        className="bg-[#0a2027] border-emerald-800/40 text-white focus:border-emerald-500 placeholder:text-slate-500"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-slate-200 text-xs font-semibold">Form Description</Label>
                                    <Input
                                        value={formDescription}
                                        onChange={(e) => setFormDescription(e.target.value)}
                                        placeholder="Brief instructions or purpose for technicians"
                                        className="bg-[#0a2027] border-emerald-800/40 text-white focus:border-emerald-500 placeholder:text-slate-500"
                                    />
                                </div>
                            </div>

                            {/* Questions Section Header */}
                            <div className="flex items-center justify-between pt-2">
                                <div>
                                    <h3 className="text-sm font-bold text-white">Form Questions</h3>
                                    <p className="text-xs text-slate-400">
                                        Configure fields the technician will answer during enrollment
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    onClick={() => handleAddQuestion()}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 h-8 px-3 cursor-pointer shadow-lg shadow-emerald-500/20"
                                >
                                    <Plus className="w-4 h-4" /> Add Question
                                </Button>
                            </div>

                            {/* Questions List */}
                            {questions.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-emerald-800/40 rounded-xl text-center">
                                    <ListPlus className="w-10 h-10 text-emerald-500/40 mb-2" />
                                    <p className="text-sm font-semibold text-slate-200">No Questions Added Yet</p>
                                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                                        Click &ldquo;Add Question&rdquo; above to start adding dynamic fields (Text, Numbers, Dropdowns, Date, etc.)
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {questions.map((question, qIdx) => (
                                        <div
                                            key={question.id || `new-${qIdx}`}
                                            className="bg-[#071920] border border-emerald-800/40 rounded-xl p-4 space-y-3 relative group hover:border-emerald-700/60 transition-colors"
                                        >
                                            {/* 1. Question Top Row: Number, Required Checkbox, and Trash Icon */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold flex items-center justify-center border border-emerald-500/30">
                                                        {qIdx + 1}
                                                    </span>
                                                    <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={question.isRequired}
                                                            onChange={(e) =>
                                                                handleUpdateQuestion(
                                                                    qIdx,
                                                                    "isRequired",
                                                                    e.target.checked
                                                                )
                                                            }
                                                            className="w-3.5 h-3.5 rounded bg-[#0a2027] border-emerald-800/40 text-emerald-500 focus:ring-0"
                                                        />
                                                        <span>Required field</span>
                                                    </label>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveQuestion(qIdx)}
                                                    className="text-slate-400 hover:text-rose-400 p-1 rounded-md transition-colors cursor-pointer"
                                                    title="Remove Question"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* 2. Question Title & Type */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <div className="md:col-span-2 space-y-1">
                                                    <Label className="text-xs text-slate-300">Question Title *</Label>
                                                    {/* reflect the que in opt */}

                                                    <Input
                                                        value={question.title}
                                                        onChange={(e) =>
                                                            handleUpdateQuestion(qIdx, "title", e.target.value)
                                                        }
                                                        placeholder="e.g. Total Farm Acreage"
                                                        className="bg-[#0a2027] border-emerald-800/40 text-white text-xs h-9 focus:border-emerald-500 placeholder:text-slate-500"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs text-slate-300">Question Type</Label>
                                                    <select
                                                        value={question.type}
                                                        onChange={(e) =>
                                                            handleUpdateQuestion(
                                                                qIdx,
                                                                "type",
                                                                e.target.value as QuestionType
                                                            )
                                                        }
                                                        className="w-full h-9 rounded-md bg-[#0a2027] border border-emerald-800/40 px-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                                                    >
                                                        {QUESTION_TYPES.map((t) => (
                                                            <option key={t.value} value={t.value} className="bg-[#0a2027] text-white">
                                                                {t.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* 3. Options for Single Select, Multiple Select, and Yes/No */}
                                            {(question.type === "single_select" ||
                                                question.type === "multiple_select" ||
                                                question.type === "yes_no") && (
                                                    <div className="space-y-2 pt-2 border-t border-emerald-800/30">
                                                        <div className="flex items-center justify-between">
                                                            <Label className="text-[11px] font-semibold text-emerald-400">
                                                                Options & Branching Conditions
                                                            </Label>
                                                            {question.type !== "yes_no" && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAddOption(qIdx)}
                                                                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium cursor-pointer"
                                                                >
                                                                    <Plus className="w-3 h-3" /> Add Option
                                                                </button>
                                                            )}
                                                        </div>

                                                        {question.options.map((opt, optIdx) => (
                                                            <div key={opt.id || `opt-${qIdx}-${optIdx}`} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                                                                {/* Option Text Input */}
                                                                <div className="md:col-span-5">
                                                                    <Input
                                                                        value={opt.optionText}
                                                                        onChange={(e) =>
                                                                            handleUpdateOptionText(qIdx, optIdx, e.target.value)
                                                                        }
                                                                        placeholder={`Option ${optIdx + 1}`}
                                                                        disabled={question.type === "yes_no"}
                                                                        className="bg-[#0a2027] border-emerald-800/40 text-white text-xs h-8 focus:border-emerald-500 placeholder:text-slate-500"
                                                                    />
                                                                </div>

                                                                {/* Next Question Dropdown */}
                                                                <div className="md:col-span-6 flex items-center gap-1.5">
                                                                    <span className="text-[11px] text-slate-400 whitespace-nowrap">Then:</span>
                                                                    <select
                                                                        value={opt.nextQuestionId || ""}
                                                                        onChange={(e) =>
                                                                            handleUpdateOptionNextQuestion(
                                                                                qIdx,
                                                                                optIdx,
                                                                                e.target.value ? e.target.value : null
                                                                            )
                                                                        }
                                                                        className="w-full h-8 rounded-md bg-[#0a2027] border border-emerald-800/40 px-2 text-xs text-emerald-300 focus:outline-none focus:border-emerald-500"
                                                                    >
                                                                        <option value="" className="text-slate-400">No next question (End branch)</option>
                                                                        {/* reflect the que in opt */}
                                                                        {questions.map((targetQ, targetIdx) => {
                                                                            if (targetIdx <= qIdx) return null;
                                                                            return (
                                                                                <option
                                                                                    key={targetQ.id || targetIdx}
                                                                                    value={targetQ.id}
                                                                                    className="bg-[#0a2027] text-white"
                                                                                >
                                                                                    → Q{targetIdx + 1}: {targetQ.title || `Untitled Question ${targetIdx + 1}`}
                                                                                </option>
                                                                            );
                                                                        })}
                                                                    </select>
                                                                </div>

                                                                {/* Delete Option Button */}
                                                                <div className="md:col-span-1 flex justify-end">
                                                                    {question.type !== "yes_no" && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleRemoveOption(qIdx, optIdx)}
                                                                            className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                                                                            title="Remove Option"
                                                                        >
                                                                            <X className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                            {/* 4. Bottom of Question Card: Insert Question Below */}
                                            <div className="flex justify-end pt-2 border-t border-emerald-800/30">
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddQuestion(qIdx)}
                                                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 font-medium cursor-pointer px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                                                    title="Insert question directly below this one"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                    <span>Add Question</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Add Another Question (at the very bottom) */}
                                    <Button
                                        type="button"
                                        onClick={() => handleAddQuestion()}
                                        className="w-full py-3 border-2 border-dashed border-emerald-800/50 hover:border-emerald-500/60 bg-[#071920]/60 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400 text-xs flex items-center justify-center gap-1.5 rounded-xl cursor-pointer transition-colors"
                                    >
                                        <Plus className="w-4 h-4 text-emerald-400" />
                                        <span>Add Another Question</span>
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-emerald-800/40 bg-[#071920]">
                    <div>
                        {currentForm && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={deleting || saving}
                                className="text-xs h-9 bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 cursor-pointer"
                            >
                                {deleting ? "Deleting..." : "Delete Form"}
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="text-xs h-9 bg-[#0a2027] border-emerald-800/60 text-slate-300 hover:bg-[#0f2d37] hover:text-white cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || loading}
                            className="text-xs h-9 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    Save Template
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FormBuilderModal;
