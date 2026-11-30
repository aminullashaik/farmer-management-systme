import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import {
    fetchTechnicians,
    addTechnician,
    updateTechnician,
    deleteTechnician,
} from "../store/slices/technicianSlice";
import type { Technician, CreateTechnicianInput, EditTechnicianInput } from "../types/technician";
import { TechnicianDetailsModal } from "../components/TechnicianDetailsModel";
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
    UserCheck,
    AlertCircle,
    ArrowDown,
    ArrowUp,
    Eye,
    EyeOff,
    Lock,
    Mail,
} from "lucide-react";
import { toast } from "sonner";

export const Technicians: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { technicians, loading, error } = useSelector((state: RootState) => state.technicians);

    // Search & Sort State
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("asc");

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTech, setEditingTech] = useState<Technician | null>(null);

    // Details
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedTechDetails, setSelectedTechDetails] = useState<Technician | null>(null);

    // Form State
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // 1. Fetch technicians on mount
    useEffect(() => {
        dispatch(fetchTechnicians());
    }, [dispatch]);

    // Open Modal for Add
    const handleOpenAddModal = () => {
        setEditingTech(null);
        setName("");
        setEmail("");
        setPhoneNumber("");
        setPassword("");
        setShowPassword(false);
        setFormError(null);
        setIsModalOpen(true);
    };

    // Open Modal for Edit
    const handleOpenEditModal = (tech: Technician) => {
        setEditingTech(tech);
        setName(tech.name);
        setEmail(tech.email);
        setPhoneNumber(tech.phoneNumber);
        setPassword(""); // Leave blank if keeping existing password
        setShowPassword(false);
        setFormError(null);
        setIsModalOpen(true);
    };

    // Details
    const handleOpenDetails = (tech: Technician) => {
        setSelectedTechDetails(tech);
        setIsDetailsModalOpen(true);
    };

    // Handle Form Submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        // Validations
        if (!name.trim()) {
            setFormError("Technician name is required");
            return;
        }
        if (!email.trim() || !email.includes("@")) {
            setFormError("Valid email address is required");
            return;
        }
        if (!phoneNumber.trim() || phoneNumber.length < 10) {
            setFormError("Valid 10-digit phone number is required");
            return;
        }
        if (!editingTech) {
            const hasUpperCase = /[A-Z]/.test(password);
            const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);

            if (!password || password.length < 6 || !hasUpperCase || !hasSpecialChar) {
                toast.error("Password must be at least 6 characters, with 1 uppercase and 1 special character");
                return;
            }
        }

        setSubmitting(true);

        try {
            if (editingTech) {
                // Edit Mode
                const updateData: EditTechnicianInput = { name, email, phoneNumber };
                if (password) updateData.password = password;
                await dispatch(updateTechnician({ id: editingTech.id, data: updateData })).unwrap();
                toast.success("Technician updated successfully");
            } else {
                // Add Mode
                const createData: CreateTechnicianInput = { name, email, phoneNumber, password };
                await dispatch(addTechnician(createData)).unwrap();
                toast.success("Technician created successfully");
            }
            dispatch(fetchTechnicians());
            setIsModalOpen(false);
        } catch (err: any) {
            setFormError(err || "Operation failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Handle Delete
    const handleDelete = async (id: string, techName: string) => {
        if (window.confirm(`Are you sure you want to deactivate technician "${techName}"?`)) {
            try {
                await dispatch(deleteTechnician(id)).unwrap();
                toast.success(`Technician "${techName}" deactivated`);
            } catch (err: any) {
                toast.error(err || "Failed to delete technician");
            }
        }
    };

    // Toggle Status
    const handleToggleStatus = async (tech: Technician) => {
        try {
            await dispatch(updateTechnician({
                id: tech.id,
                data: { isActive: !tech.isActive },
            })).unwrap();
            toast.success(`Technician marked as ${!tech.isActive ? "Active" : "Inactive"}`);
        } catch (err: any) {
            toast.error(err || "Failed to update technician status");
        }
    };

    // Filter & Sort technicians
    const filteredTechnicians = useMemo(() => {
        return [...technicians]
            .filter((t) => {
                const term = searchTerm.toLowerCase();
                return (
                    t.name.toLowerCase().includes(term) ||
                    t.email.toLowerCase().includes(term) ||
                    t.phoneNumber.includes(term) ||
                    (t.technicianId && t.technicianId.toLowerCase().includes(term)) ||
                    (t.id && t.id.toLowerCase().includes(term))
                );
            })
            .sort((a, b) => {
                const dateA = new Date(a.createdAt || 0).getTime();
                const dateB = new Date(b.createdAt || 0).getTime();
                return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
            });
    }, [technicians, searchTerm, sortOrder]);

    return (
        <div className="space-y-6">
            {/* 1. Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                        <UserCheck className="w-6 h-6 text-emerald-400" />
                        Technicians Management
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Manage field technician accounts, login credentials, and permissions.
                    </p>
                </div>

                <Button
                    onClick={handleOpenAddModal}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Technician</span>
                </Button>
            </div>

            {/* 2. Search & Stats Bar */}
            <div className="flex items-center gap-4 bg-[#0a2027] border border-emerald-800/40 p-3 rounded-xl backdrop-blur-md">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                        type="text"
                        placeholder="Search by technician name, email, phone number, or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-[#071920] border-emerald-800/40 text-white placeholder:text-slate-500 focus:border-emerald-500"
                    />
                </div>
                <div className="text-xs text-slate-400 font-medium px-3 whitespace-nowrap hidden sm:block">
                    Total: <span className="text-emerald-400 font-bold">{filteredTechnicians.length}</span> Technicians
                </div>
            </div>

            {/* 3. Error Alert */}
            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* 4. Technicians Data Table */}
            <div className="border border-emerald-800/40 rounded-2xl bg-[#0a2027]/80 backdrop-blur-md overflow-hidden shadow-xl">
                {loading && technicians.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                        <p className="text-sm">Loading technicians from database...</p>
                    </div>
                ) : filteredTechnicians.length === 0 ? (
                    <div className="py-16 text-center text-slate-400">
                        <UserCheck className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                        <p className="font-semibold text-slate-300">No technicians found</p>
                        <p className="text-xs text-slate-500 mt-1">
                            {searchTerm ? "Try searching with a different term" : "Click '+ Add Technician' to register the first technician"}
                        </p>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="border-b border-emerald-800/30 hover:bg-transparent">
                                <TableHead className="w-[120px]">Tech ID</TableHead>
                                <TableHead >Technician Name & Email</TableHead>
                                <TableHead >Contact Phone</TableHead>

                                {/* Clickable Reg. Date with Sort Toggle */}
                                <TableHead className="w-[140px]">
                                    <button
                                        type="button"
                                        onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                                        className="flex items-center gap-1.5 hover:text-emerald-300 transition-colors cursor-pointer font-bold text-xs uppercase"
                                    >
                                        <span>Reg. Date</span>
                                        {sortOrder === "desc" ? (
                                            <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
                                        ) : (
                                            <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
                                        )}
                                    </button>
                                </TableHead>

                                <TableHead className="w-[110px]">Status</TableHead>
                                <TableHead className="text-right w-[110px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTechnicians.map((tech) => (
                                <TableRow
                                    key={tech.id}
                                    onClick={() => handleOpenDetails(tech)}
                                    className="border-b border-emerald-800/20 hover:bg-emerald-950/20 transition-colors cursor-pointer group"
                                >
                                    {/* 1. Tech ID with Green Dot */}
                                    <TableCell>
                                        <span className="font-mono text-xs font-bold text-emerald-400 group-hover:underline flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                            {tech.technicianId || "T-N/A"}
                                        </span>
                                    </TableCell>

                                    {/* 2. Avatar + Full Name + Email */}
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-inner">
                                                {tech.name.trim().slice(0, 2).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                                                    {tech.name}
                                                </span>
                                                <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                                    <Mail className="w-3 h-3 text-emerald-400" />
                                                    <span>{tech.email || "No email"}</span>
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* 3. Phone Number */}
                                    <TableCell className="font-mono text-xs text-slate-300 font-medium">
                                        {tech.phoneNumber || "—"}
                                    </TableCell>

                                    {/* 4. Registration Date */}
                                    <TableCell className="text-xs text-slate-400 font-medium whitespace-nowrap">
                                        {tech.createdAt
                                            ? new Date(tech.createdAt).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "2-digit",
                                                year: "numeric",
                                            })
                                            : "—"}
                                    </TableCell>

                                    {/* 5. Status Toggle (with stopPropagation) */}
                                    <TableCell onClick={(e) => e.stopPropagation()}>
                                        <button
                                            type="button"
                                            onClick={() => handleToggleStatus(tech)}
                                            title={`Click to ${tech.isActive ? "Deactivate" : "Activate"}`}
                                            className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
                                        >
                                            <Badge variant={tech.isActive ? "success" : "destructive"}>
                                                {tech.isActive ? "● Active" : "○ Inactive"}
                                            </Badge>
                                        </button>
                                    </TableCell>

                                    {/* 6. Actions (with stopPropagation) */}
                                    <TableCell className="text-right space-x-2"
                                        onClick={(e) => e.stopPropagation()}>
                                        <button
                                            type="button"
                                            onClick={() => handleOpenEditModal(tech)}
                                            className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors cursor-pointer border border-emerald-500/20"
                                            title="Edit Technician"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(tech.id, tech.name)}
                                            className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-colors cursor-pointer border border-rose-500/20"
                                            title="Deactivate Technician"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                )}
            </div>

            {/* 5. Add / Edit Technician Dialog Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <Card className="w-full max-w-md bg-[#0a2027] border border-emerald-800/40 shadow-2xl rounded-2xl p-6 text-white relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-emerald-950/40 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white mb-1">
                            {editingTech ? "Edit Technician Details" : "Register New Technician"}
                        </h3>
                        <p className="text-xs text-slate-400 mb-5">
                            {editingTech
                                ? `Updating profile for ${editingTech.name}`
                                : "Enter credentials to create a technician login account."}
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {formError && (
                                <div className="p-3 text-xs rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{formError}</span>
                                </div>
                            )}

                            {/* Full Name */}
                            <div className="space-y-1.5">
                                <Label htmlFor="techName" className="text-xs font-semibold text-slate-300">
                                    Full Name *
                                </Label>
                                <Input
                                    id="techName"
                                    type="text"
                                    placeholder="Aminulla Shaik"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="bg-[#071920] border-emerald-800/40 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                />
                            </div>

                            {/* Email Address */}
                            <div className="space-y-1.5">
                                <Label htmlFor="techEmail" className="text-xs font-semibold text-slate-300">
                                    Login Email Address *
                                </Label>
                                <Input
                                    id="techEmail"
                                    type="email"
                                    placeholder="tech@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="bg-[#071920] border-emerald-800/40 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                />
                            </div>

                            {/* Phone Number */}
                            <div className="space-y-1.5">
                                <Label htmlFor="techPhone" className="text-xs font-semibold text-slate-300">
                                    Phone Number (10 Digits) *
                                </Label>
                                <Input
                                    id="techPhone"
                                    type="tel"
                                    placeholder="7981775691"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                    className="bg-[#071920] border-emerald-800/40 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                />
                            </div>

                            {/* Password with Eye Show/Hide Toggle */}
                            <div className="space-y-1.5">
                                <Label htmlFor="techPassword" className="text-xs font-semibold text-slate-300">
                                    {editingTech ? "Reset Password (Leave blank to keep current)" : "Login Password *"}
                                </Label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <Input
                                        id="techPassword"
                                        type={showPassword ? "text" : "password"}
                                        placeholder={editingTech ? "••••••••••••" : "Min 6 characters (1 uppercase, 1 symbol)"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required={!editingTech}
                                        className="pl-10 pr-10 bg-[#071920] border-emerald-800/40 text-white placeholder:text-slate-500 focus:border-emerald-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer p-0.5"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4 text-emerald-400" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsModalOpen(false)}
                                    className="border-emerald-800/60 bg-[#071920] text-slate-300 hover:bg-[#0f2d37] hover:text-white cursor-pointer"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold cursor-pointer"
                                >
                                    {submitting ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Saving...</span>
                                        </div>
                                    ) : editingTech ? (
                                        "Update Technician"
                                    ) : (
                                        "Create Technician"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/*  Details  */}
            <TechnicianDetailsModal
                isOpen={isDetailsModalOpen}
                technician={selectedTechDetails}
                onClose={() => setIsDetailsModalOpen(false)}
                onEdit={handleOpenEditModal}
            />
        </div>
    );
};

export default Technicians;
