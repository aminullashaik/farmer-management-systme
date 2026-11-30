import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";
import { fetchFarmers, addFarmer, updateFarmer, deleteFarmer } from "../store/slices/farmerSlice";
import type { Farmer, CreateFarmerInput, EditFarmerInput } from "../types/farmer";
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
  Plus, Search, Edit2, Trash2, X, Loader2, Users, AlertCircle,
  ArrowDown, ArrowUp, MapPin
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/authcontext";
import { FarmerDetailsModal } from "../components/FarmerDetailsModal";

export const Farmers: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { farmers, loading, error } = useSelector((state: RootState) => state.farmer);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("asc");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedFarmerForDetails, setSelectedFarmerForDetails] = useState<Farmer | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [village, setVillage] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { role } = useAuth();

  useEffect(() => {
    dispatch(fetchFarmers());
  }, [dispatch]);

  const handleOpenDetails = (farmer: Farmer) => {
    setSelectedFarmerForDetails(farmer);
    setIsDetailsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingFarmer(null);
    setName("");
    setPhoneNumber("");
    setVillage("");
    setAddress("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (farmer: Farmer) => {
    console.log("Button clicked");
    setEditingFarmer(farmer);
    setName(farmer.name);
    setPhoneNumber(farmer.phoneNumber);
    setVillage(farmer.village || "");
    setAddress(farmer.address || "");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Farmer name is required");
      return;
    }
    if (!phoneNumber.trim() || phoneNumber.length < 10) {
      setFormError("Valid 10-digit phone number is required");
      return;
    }

    setSubmitting(true);
    try {
      if (editingFarmer) {
        const updateData: EditFarmerInput = { name, phoneNumber, village, address };
        await dispatch(updateFarmer({ id: editingFarmer.id, data: updateData })).unwrap();
        toast.success("Farmer updated successfully!");
      } else {
        const createData: CreateFarmerInput = { name, phoneNumber, village, address };
        await dispatch(addFarmer(createData)).unwrap();
        toast.success("New farmer registered successfully!");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err || "Failed to save farmer details");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, farmerName: string) => {
    if (window.confirm(`Are you sure you want to delete "${farmerName}"?`)) {
      try {
        await dispatch(deleteFarmer(id)).unwrap();
        toast.success(`Farmer "${farmerName}" deleted successfully`);
      } catch (err: any) {
        toast.error(err || "Failed to delete farmer");
      }
    }
  };

  const handleToggleStatus = async (farmer: Farmer) => {
    try {
      const updateData: EditFarmerInput = { isActive: !farmer.isActive };
      await dispatch(updateFarmer({ id: farmer.id, data: updateData })).unwrap();
      toast.success(`Farmer marked as ${!farmer.isActive ? "Active" : "Inactive"}`);
    } catch (err: any) {
      toast.error(err || "Failed to update status");
    }
  };

  const filteredFarmers = useMemo(() => {
    return [...farmers]
      .filter((f) => {
        const term = searchTerm.toLowerCase();
        return (
          f.name.toLowerCase().includes(term) ||
          f.phoneNumber.includes(term) ||
          (f.village && f.village.toLowerCase().includes(term)) ||
          (f.farmerId && f.farmerId.toLowerCase().includes(term))
        );
      })
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      });
  }, [farmers, searchTerm, sortOrder]);

  return (
    <div className="space-y-6 text-white">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-emerald-400" />
            Farmers
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Registered agricultural beneficiaries, verification, and operations.
          </p>
        </div>

        {role === "admin" && (
          <Button
            onClick={handleOpenAddModal}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Farmer</span>
          </Button>
        )}
      </div>

      {/* 2. Search & Stats Bar */}
      <div className="flex items-center gap-4 bg-[#0a2027]/80 border border-emerald-800/40 p-3 rounded-xl shadow-xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search by farmer name, phone number, village, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-400 font-medium px-3 whitespace-nowrap hidden sm:block">
          Total: <span className="text-emerald-400 font-bold">{filteredFarmers.length}</span> Farmers
        </div>
      </div>

      {/* 3. Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4. Farmers Data Table */}
      <div className="border border-emerald-800/40 rounded-2xl bg-[#0a2027]/80 backdrop-blur-md shadow-2xl overflow-hidden">
        {loading && farmers.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <p className="text-sm">Loading farmers from database...</p>
          </div>
        ) : filteredFarmers.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="font-semibold text-slate-300">No farmers found</p>
            <p className="text-xs text-slate-500 mt-1">
              {searchTerm ? "Try searching with a different term" : "Click '+ Add Farmer' to register the first farmer"}
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Farmer ID</TableHead>
                <TableHead>Farmer Name & Location</TableHead>
                <TableHead>Contact Phone</TableHead>
                <TableHead className="w-[150px]">
                  <button
                    type="button"
                    onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                    className="flex items-center gap-1.5 hover:text-emerald-300 cursor-pointer font-bold text-xs uppercase"
                  >
                    <span>Reg. Date</span>
                    {sortOrder === "desc" ? <ArrowDown className="w-3.5 h-3.5 text-emerald-400" /> : <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                </TableHead>
                <TableHead className="w-[110px]">Status</TableHead>
                {role === "admin" && <TableHead className="text-right w-[110px]">Actions</TableHead>}
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredFarmers.map((farmer) => (
                <TableRow
                  key={farmer.id}
                  className="cursor-pointer group"
                  onClick={() => handleOpenDetails(farmer)}
                >
                  {/* Farmer Business ID */}
                  <TableCell>
                    <span className="font-mono text-xs font-bold text-emerald-400 group-hover:underline flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {farmer.farmerId || "F-N/A"}
                    </span>
                  </TableCell>

                  {/* Avatar + Full Name + Village */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-inner">
                        {farmer.name.trim().slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                          {farmer.name}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 text-emerald-400" />
                          <span>{farmer.village || "No Village"}</span>
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Phone */}
                  <TableCell className="font-mono text-xs text-slate-300 font-medium">
                    {farmer.phoneNumber || "—"}
                  </TableCell>

                  {/* Registration Date */}
                  <TableCell className="text-xs text-slate-400 font-medium">
                    {farmer.createdAt
                      ? new Date(farmer.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                        year: "numeric",
                      })
                      : "—"}
                  </TableCell>

                  {/* Status Pill */}
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(farmer)}
                      className="cursor-pointer transition-transform hover:scale-105"
                      title="Click to toggle status"
                    >
                      <Badge variant={farmer.isActive ? "success" : "destructive"}>
                        {farmer.isActive ? "● Active" : "○ Inactive"}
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
                        onClick={() => handleOpenEditModal(farmer)}
                        className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors cursor-pointer border border-emerald-500/20"
                        title="Edit Farmer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(farmer.id, farmer.name)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-colors cursor-pointer border border-rose-500/20"
                        title="Delete Farmer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* 5. Add / Edit Farmer Dialog Modal */}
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
              <Users className="w-5 h-5 text-emerald-400" />
              <span>{editingFarmer ? "Edit Farmer Details" : "Register New Farmer"}</span>
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              {editingFarmer
                ? "Update contact profile and residential information."
                : "Fill out the fields below to register a farmer."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-slate-300">
                  Full Name <span className="text-emerald-400">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g. Sri Sai Venkata Ramana"
                  value={name}
                  maxLength={50}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="phoneNumber" className="text-xs font-semibold text-slate-300">
                  Phone Number (10 Digits) <span className="text-emerald-400">*</span>
                </Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* Village */}
              <div className="space-y-1.5">
                <Label htmlFor="village" className="text-xs font-semibold text-slate-300">
                  Village / Location
                </Label>
                <Input
                  id="village"
                  type="text"
                  placeholder="e.g. Bandarupalli"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs font-semibold text-slate-300">
                  Residential Address
                </Label>
                <Input
                  id="address"
                  type="text"
                  placeholder="e.g. 4-21, Main Bazaar Street"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-[#071920]/80 border-emerald-900/50 text-white placeholder:text-slate-500 focus:border-emerald-500"
                />
              </div>

              {/* Footer */}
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
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Saving...
                    </>
                  ) : editingFarmer ? (
                    "Save Changes"
                  ) : (
                    "Register Farmer"
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* 6. Quick-View Detail Card Modal */}
      <FarmerDetailsModal
        farmer={selectedFarmerForDetails}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onEdit={handleOpenEditModal}
      />
    </div>
  );
};
