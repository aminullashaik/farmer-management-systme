import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import {
    fetchPrograms,
    addProgram,
    updateProgram,
    deleteProgram,
} from "../store/slices/programSlice";
import type { Program, CreateProgramInput, EditProgramInput } from "../types/program";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "../components/ui/table";
import { Card } from "../components/ui/card";
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    X,
    Loader2,
    Calendar,
    AlertCircle,
    ArrowDown,
    ArrowUp,
    FileSpreadsheet,
    Sprout,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/authcontext";
import { FormBuilderModal } from "../components/FormBuilderModal";
import { ProgramDetailsModal } from "../components/ProgramDetailsModal";

export const Programs: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { programs, loading, error } = useSelector((state: RootState) => state.programs);

    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("asc");

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProgram, setEditingProgram] = useState<Program | null>(null);

    // For Deatils
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedProgramDetails, setSelectedProgramDetails] = useState<Program | null>(null);

    // Form Builder Modal State
    const [isFormBuilderOpen, setIsFormBuilderOpen] = useState(false);
    const [selectedProgramForForm, setSelectedProgramForForm] = useState<Program | null>(null);

    // Form Fields
    const [programName, setProgramName] = useState("");
    const [description, setDescription] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const { role } = useAuth();

    useEffect(() => {
        dispatch(fetchPrograms());
    }, [dispatch]);

    const handleOpenDetails = (program: Program) => {
        setSelectedProgramDetails(program);
        setIsDetailsModalOpen(true);
    }

    const handleOpenAddModal = () => {
        setEditingProgram(null);
        setProgramName("");
        setDescription("");
        setStartDate("");
        setEndDate("");
        setFormError(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (program: Program) => {
        setEditingProgram(program);
        setProgramName(program.programName);
        setDescription(program.description || "");
        setStartDate(program.startDate ? program.startDate.split("T")[0] : "");
        setEndDate(program.endDate ? program.endDate.split("T")[0] : "");
        setFormError(null);
        setIsModalOpen(true);
    };

    const handleOpenFormBuilder = (program: Program) => {
        setSelectedProgramForForm(program);
        setIsFormBuilderOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!programName.trim()) {
            setFormError("Program title is required");
            return;
        }

        setSubmitting(true);
        try {
            if (editingProgram) {
                const updateData: EditProgramInput = {
                    programName,
                    description,
                    startDate: startDate || undefined,
                    endDate: endDate || undefined,
                };
                await dispatch(updateProgram({ id: editingProgram.id, data: updateData })).unwrap();
                toast.success("Program updated successfully!");
            } else {
                const createData: CreateProgramInput = {
                    programName,
                    description,
                    startDate,
                    endDate,
                };
                await dispatch(addProgram(createData)).unwrap();
                toast.success("New program campaign created!");
            }
            setIsModalOpen(false);
        } catch (err: any) {
            setFormError(err || "Failed to save program");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await dispatch(deleteProgram(id)).unwrap();
                toast.success("Program removed successfully");
            } catch (err: any) {
                toast.error(err || "Failed to delete program");
            }
        }
    };

    const handleToggleStatus = async (program: Program) => {
        try {
            await dispatch(
                updateProgram({
                    id: program.id,
                    data: { isActive: !program.isActive },
                })
            ).unwrap();
            toast.success(`Program marked as ${!program.isActive ? "Active" : "Inactive"}`);
        } catch (err: any) {
            toast.error(err || "Failed to update status");
        }
    };

    const filteredPrograms = useMemo(() => {
        return [...programs]
            .filter((p) => {
                const term = searchTerm.toLowerCase();
                return (
                    p.programName.toLowerCase().includes(term) ||
                    (p.description && p.description.toLowerCase().includes(term)) ||
                    (p.programId && p.programId.toLowerCase().includes(term))
                );
            })
            .sort((a, b) => {
                const dateA = new Date(a.createdAt || a.startDate || 0).getTime();
                const dateB = new Date(b.createdAt || b.startDate || 0).getTime();
                return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
            });
    }, [programs, searchTerm, sortOrder]);

    return (
        <div className="space-y-6 text-white">
            {/* 1. Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                        <Sprout className="w-6 h-6 text-emerald-400" />
                        Programs
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Configure programs, dynamic survey forms, and seasonal initiatives.
                    </p>
                </div>

                {role === "admin" && (
                    <Button
                        onClick={handleOpenAddModal}
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create Program</span>
                    </Button>
                )}
            </div>

            {/* 2. Search & Stats Bar */}
            <div className="flex items-center gap-4 bg-[#0a2027]/80 border border-emerald-800/40 p-3 rounded-xl shadow-xl backdrop-blur-md">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                        type="text"
                        placeholder="Search by program title or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                    />
                </div>
                <div className="text-xs text-slate-400 font-medium px-3 whitespace-nowrap hidden sm:block">
                    Total: <span className="text-emerald-400 font-bold">{filteredPrograms.length}</span> Schemes
                </div>
            </div>

            {/* 3. Error Alert */}
            {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* 4. Data Table */}
            <div className="border border-emerald-800/40 rounded-2xl bg-[#0a2027]/80 backdrop-blur-md shadow-2xl overflow-hidden">
                {loading && programs.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                        <p className="text-sm">Loading programs from database...</p>
                    </div>
                ) : filteredPrograms.length === 0 ? (
                    <div className="py-16 text-center text-slate-400">
                        <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                        <p className="font-semibold text-slate-300">No programs found</p>
                        <p className="text-xs text-slate-500 mt-1">
                            {searchTerm ? "Try searching with a different term" : "Click '+ Create Program' to register one"}
                        </p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[130px]">Program ID</TableHead>
                                <TableHead>Program Name</TableHead>
                                <TableHead className="w-[130px]">Survey Form</TableHead>
                                <TableHead className="w-[190px]">
                                    <button
                                        type="button"
                                        onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                                        className="flex items-center gap-1.5 hover:text-emerald-300 cursor-pointer font-bold text-xs uppercase transition-colors"
                                        title="Click to sort by date"
                                    >
                                        <span>Start Date - End Date</span>
                                        {sortOrder === "desc" ? (
                                            <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                            <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
                                        )}
                                    </button>
                                </TableHead>
                                <TableHead className="w-[110px]">Status</TableHead>
                                {role === "admin" && <TableHead className="text-right w-[110px]">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>



                        <TableBody>
                            {filteredPrograms.map((prog) => {
                                const hasForm =
                                    prog.formTemplate?.questions && prog.formTemplate.questions.length > 0;

                                return (
                                    <TableRow
                                        key={prog.id}
                                        className="cursor-pointer group hover:bg-[#0e2a33]/60 transition-colors"
                                        onClick={() => handleOpenDetails(prog)}
                                    >
                                        {/* Program ID */}
                                        <TableCell>
                                            <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                                {prog.programId || "PRG-N/A"}
                                            </span>
                                        </TableCell>

                                        {/* Program Name (Clean Single Line) */}
                                        <TableCell>
                                            <span className="font-bold text-white group-hover:text-emerald-300 transition-colors">
                                                {prog.programName}
                                            </span>
                                        </TableCell>



                                        {/* Survey Form Button */}
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            {role === "admin" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenFormBuilder(prog)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    <FileSpreadsheet className="w-3.5 h-3.5 text-teal-400" />
                                                    <span>{hasForm ? "Edit Form" : "Build Form"}</span>
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-400">
                                                    {hasForm ? "Configured" : "None"}
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Timeline */}
                                        <TableCell className="text-xs text-slate-300 font-mono">
                                            {prog.startDate
                                                ? new Date(prog.startDate).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
                                                : "Open"}{" "}
                                            -{" "}
                                            {prog.endDate
                                                ? new Date(prog.endDate).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
                                                : "Ongoing"}
                                        </TableCell>

                                        {/* Status Toggle */}
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(prog)}
                                                className="cursor-pointer transition-transform hover:scale-105"
                                                title="Toggle Active Status"
                                            >
                                                <Badge variant={prog.isActive ? "success" : "destructive"}>
                                                    {prog.isActive ? "● Active" : "○ Inactive"}
                                                </Badge>
                                            </button>
                                        </TableCell>

                                        {/* Actions */}
                                        {role === "admin" && (
                                            <TableCell
                                                className="text-right space-x-1.5"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEditModal(prog)}
                                                    className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors cursor-pointer border border-emerald-500/20"
                                                    title="Edit Program"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(prog.id, prog.programName)}
                                                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-colors cursor-pointer border border-rose-500/20"
                                                    title="Delete Program"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                )}
            </div>

            {/* 5. Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
                    <Card className="w-full max-w-lg bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                            <Sprout className="w-5 h-5 text-emerald-400" />
                            <span>{editingProgram ? "Edit Program Details" : "Create Agricultural Program"}</span>
                        </h3>
                        <p className="text-xs text-slate-400 mb-5">
                            Set up program metadata, timelines, and descriptions.
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {formError && (
                                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{formError}</span>
                                </div>
                            )}

                            {/* Program Name */}
                            <div className="space-y-1.5">
                                <Label htmlFor="programName" className="text-xs font-semibold text-slate-300">
                                    Program Title <span className="text-emerald-400">*</span>
                                </Label>
                                <Input
                                    id="programName"
                                    type="text"
                                    placeholder="e.g. Organic Millet Cultivation Scheme"
                                    value={programName}
                                    onChange={(e) => setProgramName(e.target.value)}
                                    required
                                    className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-1.5">
                                <Label htmlFor="description" className="text-xs font-semibold text-slate-300">
                                    Description & Overview
                                </Label>
                                <Input
                                    id="description"
                                    type="text"
                                    placeholder="e.g. Seasonal initiative promoting soil health and drip irrigation."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                />
                            </div>

                            {/* Dates Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="startDate" className="text-xs font-semibold text-slate-300">
                                        Start Date
                                    </Label>
                                    <Input
                                        id="startDate"
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="bg-[#071920]/80 border-emerald-900/50 text-white focus:border-emerald-500 [color-scheme:dark]"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="endDate" className="text-xs font-semibold text-slate-300">
                                        End Date
                                    </Label>
                                    <Input
                                        id="endDate"
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="bg-[#071920]/80 border-emerald-900/50 text-white focus:border-emerald-500 [color-scheme:dark]"
                                    />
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
                                    disabled={submitting}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold cursor-pointer"
                                >
                                    {submitting ? "Saving..." : editingProgram ? "Update Program" : "Create Program"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* View Details of prog*/}
            <ProgramDetailsModal
                program={selectedProgramDetails}
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                onEdit={role === "admin" ? handleOpenEditModal : undefined}
                onOpenFormBuilder={role === "admin" ? handleOpenFormBuilder : undefined}
            />


            {/* 7. Form Builder Survey Modal */}
            <FormBuilderModal
                isOpen={isFormBuilderOpen}
                onClose={() => setIsFormBuilderOpen(false)}
                program={selectedProgramForForm}
            />
        </div>
    );
};

export default Programs;
