import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import {
    fetchEnrollments,
    addEnrollment,
    updateEnrollmentStatus,
    deleteEnrollment,
    updateEnrollmentFarmer,
} from "../store/slices/enrollmentSlice";
import { fetchPrograms } from "../store/slices/programSlice";
import { fetchTechnicians } from "../store/slices/technicianSlice";
import type {
    Enrollment,
    CreateEnrollmentInput,
    EnrollmentStatus,
} from "../types/enrollment";
import farmerService from "../services/farmerService";
import type { Farmer } from "../types/farmer";
import { useAuth } from "../context/authcontext";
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
    Trash2,
    X,
    Loader2,
    AlertCircle,
    ArrowDown,
    ArrowUp,
    ClipboardList,
    RefreshCw,
    FileText,
} from "lucide-react";
import { toast } from "sonner";
import { EnrollmentFormModal } from "../components/EnrollmentFormModal";
import { ViewResponsesModal } from "../components/ViewResponsesModal";
import { EnrollmentDetailsModal } from "../components/EnrollmentDetailsModal";

export const Enrollments: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { role, technicianId } = useAuth();

    const { enrollments, loading, error } = useSelector(
        (state: RootState) => state.enrollments
    );
    const { programs } = useSelector((state: RootState) => state.programs);
    const { technicians } = useSelector((state: RootState) => state.technicians);
    const [allFarmers, setAllFarmers] = useState<Farmer[]>([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    // Modal States
    const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
    const [swapFarmerId, setSwapFarmerId] = useState<string>("");
    const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);

    // Deatils 
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedEnrollementDetails, setSelectedEnrollmentDetails] = useState<Enrollment | null>(null);

    const [isResponseFormOpen, setIsResponseFormOpen] = useState(false);
    const [isViewResponsesOpen, setIsViewResponsesOpen] = useState(false);
    const [selectedEnrollmentForForm, setSelectedEnrollmentForForm] = useState<Enrollment | null>(null);

    // Create State
    const [selectedFarmerId, setSelectedFarmerId] = useState("");
    const [selectedProgramId, setSelectedProgramId] = useState("");
    const [selectedTechnicianId, setSelectedTechnicianId] = useState("");
    const [enrollStatus, setEnrollStatus] = useState<EnrollmentStatus>("Active");
    const [newStatus, setNewStatus] = useState<EnrollmentStatus>("Active");
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchEnrollments());
        dispatch(fetchPrograms());
        if (role === "admin") {
            dispatch(fetchTechnicians());
        }

        const loadFarmers = async () => {
            try {
                const res = await farmerService.getFarmerLookup();
                setAllFarmers(res);
            } catch (err) {
                console.error("Failed to load farmers list:", err);
            }
        };
        loadFarmers();
    }, [dispatch, role]);

    const handleOpenDetails = (enr: Enrollment) => {
        setSelectedEnrollmentDetails(enr);
        setIsDetailsModalOpen(true);
    }

    const handleOpenEnrollModal = () => {
        setSelectedFarmerId("");
        setSelectedProgramId("");
        const myTechId = technicianId || localStorage.getItem("technicianId") || "";
        setSelectedTechnicianId(role === "admin" ? "" : myTechId);
        setEnrollStatus("Active");
        setFormError(null);
        setIsEnrollModalOpen(true);
    };

    const handleOpenStatusModal = (enr: Enrollment) => {
        setSelectedEnrollment(enr);
        setNewStatus(enr.status);
        setIsStatusModalOpen(true);
    };

    const handleOpenSwapModal = (enr: Enrollment) => {
        setSelectedEnrollment(enr);
        setSwapFarmerId(enr.farmer?.farmerId || "");
        setIsSwapModalOpen(true);
    };

    const handleOpenFormModal = (enr: Enrollment) => {
        setSelectedEnrollmentForForm(enr);
        setIsResponseFormOpen(true);
    };

    const handleOpenViewResponses = (enr: Enrollment) => {
        setSelectedEnrollmentForForm(enr);
        setIsViewResponsesOpen(true);
    };

    const handleCreateEnrollment = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!selectedFarmerId) {
            setFormError("Please select a beneficiary farmer");
            return;
        }
        if (!selectedProgramId) {
            setFormError("Please select an agricultural program");
            return;
        }

        const myTechId = technicianId || localStorage.getItem("technicianId") || "";
        const finalTechId = role === "technician" ? myTechId : selectedTechnicianId;

        if (!finalTechId) {
            setFormError("Field Technician assignment is required");
            return;
        }

        setSubmitting(true);
        try {
            const createData: CreateEnrollmentInput = {
                farmerId: selectedFarmerId.trim().toUpperCase(),
                programId: selectedProgramId.trim().toUpperCase(),
                technicianId: finalTechId.trim().toUpperCase(),
                status: enrollStatus,
            };
            await dispatch(addEnrollment(createData)).unwrap();
            toast.success("Farmer successfully enrolled into program!");
            setIsEnrollModalOpen(false);
        } catch (err: any) {
            setFormError(err || "Failed to create enrollment");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateStatus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEnrollment) return;

        setSubmitting(true);
        try {
            await dispatch(
                updateEnrollmentStatus({ id: selectedEnrollment.id, status: newStatus })
            ).unwrap();
            toast.success(`Enrollment marked as ${newStatus}`);
            setIsStatusModalOpen(false);
        } catch (err: any) {
            toast.error(err || "Failed to update status");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSwapFarmer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEnrollment) return;

        setSubmitting(true);
        try {
            const finalFarmerId = swapFarmerId === "EMPTY" ? null : swapFarmerId;
            await dispatch(
                updateEnrollmentFarmer({
                    id: selectedEnrollment.id,
                    farmerId: finalFarmerId,
                })
            ).unwrap();
            toast.success("Beneficiary farmer reassigned successfully!");
            setIsSwapModalOpen(false);
        } catch (err: any) {
            toast.error(err || "Failed to reassign farmer");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string, code: string) => {
        if (window.confirm(`Are you sure you want to delete enrollment "${code}"?`)) {
            try {
                await dispatch(deleteEnrollment(id)).unwrap();
                toast.success("Enrollment deleted successfully");
            } catch (err: any) {
                toast.error(err || "Failed to delete enrollment");
            }
        }
    };

    const filteredEnrollments = useMemo(() => {
        return [...enrollments]
            .filter((enr) => {
                const term = searchTerm.toLowerCase();
                const matchesSearch =
                    (enr.farmer?.name && enr.farmer.name.toLowerCase().includes(term)) ||
                    (enr.program?.programName && enr.program.programName.toLowerCase().includes(term)) ||
                    (enr.enrollmentId && enr.enrollmentId.toLowerCase().includes(term)) ||
                    (enr.technician?.name && enr.technician.name.toLowerCase().includes(term));

                const matchesStatus =
                    statusFilter === "ALL" || enr.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) => {
                const dateA = new Date(a.enrollmentDate || a.createdAt || 0).getTime();
                const dateB = new Date(b.enrollmentDate || b.createdAt || 0).getTime();
                return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
            });
    }, [enrollments, searchTerm, statusFilter, sortOrder]);

    const getStatusVariant = (st: string) => {
        switch (st) {
            case "Active":
                return "success";
            case "Completed":
                return "default";
            case "Pending":
                return "warning";
            case "Inactive":
                return "destructive";
            default:
                return "secondary";
        }
    };

    return (
        <div className="space-y-6 text-white">
            {/* 1. Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                        <ClipboardList className="w-6 h-6 text-emerald-400" />
                        Enrollments
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Track farmer program participation, field officers, and survey verification.
                    </p>
                </div>

                <Button
                    onClick={handleOpenEnrollModal}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                    <Plus className="w-4 h-4" />
                    <span>New Enrollment</span>
                </Button>
            </div>

            {/* 2. Search & Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-[#0a2027]/80 border border-emerald-800/40 p-3 rounded-xl shadow-xl backdrop-blur-md">
                <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                        type="text"
                        placeholder="Search by farmer, program, tech, or enrollment ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-9 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-xs font-bold text-emerald-400 focus:border-emerald-500 cursor-pointer"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                    <div className="text-xs text-slate-400 font-medium px-3 whitespace-nowrap hidden lg:block">
                        Total: <span className="text-emerald-400 font-bold">{filteredEnrollments.length}</span> Records
                    </div>
                </div>
            </div>

            {/* 3. Error Alert */}
            {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* 4. Data Table */}
            <div className="border border-emerald-800/40 rounded-2xl bg-[#0a2027]/80 backdrop-blur-md shadow-2xl overflow-hidden">
                {loading && enrollments.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                        <p className="text-sm">Loading enrollments from database...</p>
                    </div>
                ) : filteredEnrollments.length === 0 ? (
                    <div className="py-16 text-center text-slate-400">
                        <ClipboardList className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                        <p className="font-semibold text-slate-300">No enrollment records found</p>
                        <p className="text-xs text-slate-500 mt-1">
                            {searchTerm || statusFilter !== "ALL"
                                ? "Try resetting filters or changing the search term"
                                : "Click '+ New Enrollment' to enroll a farmer"}
                        </p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-30">ENR ID</TableHead>
                                <TableHead>Farmers</TableHead>
                                <TableHead>Programs</TableHead>
                                <TableHead>Technicians</TableHead>
                                <TableHead className="w-32.5">Survey Data</TableHead>

                                <TableHead className="w-35">
                                    <button
                                        type="button"
                                        onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                                        className="flex items-center gap-1.5 hover:text-emerald-300 cursor-pointer font-bold text-xs uppercase"
                                    >
                                        <span>Date</span>
                                        {sortOrder === "desc" ? <ArrowDown className="w-3.5 h-3.5 text-emerald-400" /> : <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />}
                                    </button>
                                </TableHead>
                                <TableHead className="w-27.5">Status</TableHead>
                                {role === "admin" && <TableHead className="text-right w-27.5">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {filteredEnrollments.map((enr) => {
                                const hasResponses = enr.responses && enr.responses.length > 0;

                                return (
                                    <TableRow
                                        key={enr.id}
                                        className="cursor-pointer group hover:bg-[#0e2a33]/60 transition-colors"
                                        onClick={() => handleOpenDetails(enr)}
                                    >
                                        {/* ENR ID */}
                                        <TableCell>
                                            <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                                {enr.enrollmentId || "ENR-N/A"}
                                            </span>
                                        </TableCell>

                                        {/* Farmer */}
                                        <TableCell>
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-bold text-white truncate">
                                                    {enr.farmer?.name || "Unknown Farmer"}
                                                </span>
                                                <span className="text-[11px] text-emerald-400 font-mono">
                                                    {enr.farmer?.farmerId || "—"}
                                                </span>
                                            </div>
                                        </TableCell>

                                        {/* Program */}
                                        <TableCell>
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-semibold text-white truncate">
                                                    {enr.program?.programName || "Unknown Program"}
                                                </span>
                                                <span className="text-[11px] text-emerald-400 font-mono">
                                                    {enr.program?.programId || "PRG-N/A"}
                                                </span>
                                            </div>
                                        </TableCell>

                                        {/* Technician */}
                                        <TableCell>
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-bold text-white truncate">
                                                    {enr.technician?.name || "Unknown Technician"}
                                                </span>
                                                <span className="text-[11px] text-emerald-400 font-mono">
                                                    {enr.technician?.technicianId || "—"}
                                                </span>
                                            </div>
                                        </TableCell>


                                        {/* Survey Data */}
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-1.5">
                                                {hasResponses ? (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleOpenViewResponses(enr);
                                                        }}
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                                                        title="View Survey Report"
                                                    >
                                                        <FileText className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span>View</span>
                                                    </button>
                                                ) : null}

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenFormModal(enr);
                                                    }}
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                                                    title={hasResponses ? "Edit Survey Answers" : "Fill Survey Questionnaire"}
                                                >
                                                    <Plus className="w-3.5 h-3.5 text-teal-400" />
                                                    <span>{hasResponses ? "Edit" : "Fill Form"}</span>
                                                </button>
                                            </div>
                                        </TableCell>


                                        {/* Date */}
                                        <TableCell className="text-xs text-slate-400 font-medium">
                                            {enr.enrollmentDate || enr.createdAt
                                                ? new Date(enr.enrollmentDate || enr.createdAt || "").toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "2-digit",
                                                    year: "numeric",
                                                })
                                                : "—"}
                                        </TableCell>
                                        {/* Status */}
                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenStatusModal(enr);
                                                }}
                                                className="cursor-pointer transition-transform hover:scale-105"
                                                title="Click to update status"
                                            >
                                                <Badge variant={getStatusVariant(enr.status)}>
                                                    {enr.status}
                                                </Badge>
                                            </button>
                                        </TableCell>

                                        {role === "admin" && (
                                            <TableCell className="text-right space-x-1.5" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenSwapModal(enr);
                                                    }}
                                                    className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors cursor-pointer border border-emerald-500/20"
                                                    title="Reassign / Swap Farmer"
                                                >
                                                    <RefreshCw className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(enr.id, enr.enrollmentId || "ENR");
                                                    }}
                                                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-colors cursor-pointer border border-rose-500/20"
                                                    title="Delete Enrollment"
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

            {/* 5. Create Enrollment Modal */}
            {isEnrollModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
                    <Card className="w-full max-w-lg bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsEnrollModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                            <ClipboardList className="w-5 h-5 text-emerald-400" />
                            <span>Enroll Farmer into Program</span>
                        </h3>
                        <p className="text-xs text-slate-400 mb-5">
                            Connect a registered farmer to an agricultural scheme and assign a field technician.
                        </p>

                        <form onSubmit={handleCreateEnrollment} className="space-y-4">
                            {formError && (
                                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{formError}</span>
                                </div>
                            )}

                            {/* Farmer Selector */}
                            <div className="space-y-1.5">
                                <Label htmlFor="selectFarmer" className="text-xs font-semibold text-slate-300">
                                    Select Farmer <span className="text-emerald-400">*</span>
                                </Label>
                                <select
                                    id="selectFarmer"
                                    value={selectedFarmerId}
                                    onChange={(e) => setSelectedFarmerId(e.target.value)}
                                    required
                                    className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm text-white focus:border-emerald-500 cursor-pointer"
                                >
                                    <option value="">-- Select Farmer --</option>
                                    {allFarmers.map((f) => (
                                        <option key={f.id} value={f.farmerId}>
                                            {f.farmerId} - {f.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Program Selector */}
                            <div className="space-y-1.5">
                                <Label htmlFor="selectProgram" className="text-xs font-semibold text-slate-300">
                                    Select Active Program <span className="text-emerald-400">*</span>
                                </Label>
                                <select
                                    id="selectProgram"
                                    value={selectedProgramId}
                                    onChange={(e) => setSelectedProgramId(e.target.value)}
                                    required
                                    className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm text-white focus:border-emerald-500 cursor-pointer"
                                >
                                    <option value="">-- Select Program --</option>
                                    {programs.map((p) => (
                                        <option key={p.id} value={p.programId}>
                                            {p.programId} - {p.programName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Assigned Technician */}
                            {role === "admin" && (
                                <div className="space-y-1.5">
                                    <Label htmlFor="selectTech" className="text-xs font-semibold text-slate-300">
                                        Assign Field Technician <span className="text-emerald-400">*</span>
                                    </Label>
                                    <select
                                        id="selectTech"
                                        value={selectedTechnicianId}
                                        onChange={(e) => setSelectedTechnicianId(e.target.value)}
                                        required
                                        className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm text-white focus:border-emerald-500 cursor-pointer"
                                    >
                                        <option value="">-- Select Field Technician --</option>
                                        {technicians.map((t) => (
                                            <option key={t.id} value={t.technicianId}>
                                                {t.technicianId} - {t.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Initial Status */}
                            <div className="space-y-1.5">
                                <Label htmlFor="selectStatus" className="text-xs font-semibold text-slate-300">
                                    Initial Status
                                </Label>
                                <select
                                    id="selectStatus"
                                    value={enrollStatus}
                                    onChange={(e) => setEnrollStatus(e.target.value as EnrollmentStatus)}
                                    className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm text-white focus:border-emerald-500 cursor-pointer"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-emerald-900/40">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsEnrollModalOpen(false)}
                                    className="border-emerald-900/50 text-slate-300 hover:bg-white/5"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold cursor-pointer"
                                >
                                    {submitting ? "Enrolling..." : "Enroll Farmer"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* 6. Quick Status Update Modal */}
            {isStatusModalOpen && selectedEnrollment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
                    <Card className="w-full max-w-sm bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsStatusModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h3 className="text-base font-bold text-white mb-1">
                            Update Enrollment Status
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 font-mono">
                            {selectedEnrollment.enrollmentId} • {selectedEnrollment.farmer?.name}
                        </p>

                        <form onSubmit={handleUpdateStatus} className="space-y-4">
                            <select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value as EnrollmentStatus)}
                                className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm font-semibold text-white focus:border-emerald-500 cursor-pointer"
                            >
                                <option value="Active">Active</option>
                                <option value="Pending">Pending</option>
                                <option value="Completed">Completed</option>
                                <option value="Inactive">Inactive</option>
                            </select>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsStatusModalOpen(false)}
                                    className="text-xs border-emerald-900/50 text-slate-300"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
                                >
                                    {submitting ? "Updating..." : "Save Status"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* 7. Reassign / Swap Farmer Modal */}
            {isSwapModalOpen && selectedEnrollment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
                    <Card className="w-full max-w-md bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsSwapModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 text-emerald-400" />
                            <span>Reassign Beneficiary Farmer</span>
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 font-mono">
                            Enrollment: {selectedEnrollment.enrollmentId} ({selectedEnrollment.program?.programName})
                        </p>

                        <form onSubmit={handleSwapFarmer} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-slate-300">Select Replacement Farmer</Label>
                                <select
                                    value={swapFarmerId}
                                    onChange={(e) => setSwapFarmerId(e.target.value)}
                                    className="w-full h-10 px-3 rounded-md bg-[#071920]/80 border border-emerald-900/50 text-sm text-white focus:border-emerald-500 cursor-pointer"
                                >
                                    <option value="">-- Select Farmer --</option>
                                    <option value="EMPTY">⚠️ None (Clear Farmer Assignment)</option>
                                    {allFarmers.map((f) => (
                                        <option key={f.id} value={f.farmerId}>
                                            {f.farmerId} - {f.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsSwapModalOpen(false)}
                                    className="text-xs border-emerald-900/50 text-slate-300"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
                                >
                                    {submitting ? "Updating..." : "Confirm Reassignment"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* 8. Dynamic Response Form Modal */}
            <EnrollmentFormModal
                isOpen={isResponseFormOpen}
                onClose={() => setIsResponseFormOpen(false)}
                enrollment={selectedEnrollmentForForm}
            />

            {/* 9. View Responses Modal */}
            <ViewResponsesModal
                isOpen={isViewResponsesOpen}
                onClose={() => setIsViewResponsesOpen(false)}
                enrollment={selectedEnrollmentForForm}
            />

            {/* View Details */}
            <EnrollmentDetailsModal
                enrollment={selectedEnrollementDetails}
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                onFillForm={handleOpenFormModal}
                onViewResponses={handleOpenViewResponses}
                onEditFarmer={handleOpenSwapModal}
            />
        </div>
    );
};

export default Enrollments;
