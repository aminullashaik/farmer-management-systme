import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import technicianService from "../../services/technicianService";
import type { Technician, CreateTechnicianInput, EditTechnicianInput } from "../../types/technician";

interface TechnicianState {
    technicians: Technician[];
    loading: boolean;
    error: string | null;
}

const initialState: TechnicianState = {
    technicians: [],
    loading: false,
    error: null,
};

export const fetchTechnicians = createAsyncThunk(
    "technicians/fetchTechnicians",
    //__ means this func no need any input argument
    async (__, { rejectWithValue }) => {
        try {
            return await technicianService.getAllTechnicians();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch technicians");
        }
    }
);

export const addTechnician = createAsyncThunk(
    "technicians/addTechnician",
    async (data: CreateTechnicianInput, { rejectWithValue }) => {
        try {
            const res = await technicianService.createTechnician(data);
            return res.technician;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to add technician");
        }
    }
);

export const updateTechnician = createAsyncThunk(
    "technicians/updateTechnician",
    async ({ id, data }: { id: string; data: EditTechnicianInput }, { rejectWithValue }) => {
        try {
            const res = await technicianService.updateTechnician(id, data);
            return res.technician;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update technician");
        }
    }
);

export const toggleTechnicianStatus = createAsyncThunk(
    "technicians/toggleTechnicianStatus",
    async (id: string, { rejectWithValue }) => {
        try {
            const res = await technicianService.toggleStatus(id);
            return res.technician;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to toggle technician status");
        }
    }
);

export const deleteTechnician = createAsyncThunk(
    "technicians/deleteTechnician",
    async (id: string, { rejectWithValue }) => {
        try {
            await technicianService.deleteTechnician(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete technician");
        }
    }
);

export const technicianSlice = createSlice({
    name: "technicians",
    initialState,
    reducers: {
        clearTechnicianError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTechnicians.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTechnicians.fulfilled, (state, action: PayloadAction<Technician[]>) => {
                state.loading = false;
                state.technicians = action.payload;
            })
            .addCase(fetchTechnicians.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(addTechnician.fulfilled, (state, action: PayloadAction<Technician>) => {
                state.technicians.unshift(action.payload);
            })
            .addCase(updateTechnician.fulfilled, (state, action: PayloadAction<Technician>) => {
                const index = state.technicians.findIndex((t) => t.id === action.payload.id);
                if (index !== -1) {
                    state.technicians[index] = action.payload;
                }
            })
            .addCase(toggleTechnicianStatus.fulfilled, (state, action: PayloadAction<Technician>) => {
                const index = state.technicians.findIndex((t) => t.id === action.payload.id);
                if (index !== -1) {
                    state.technicians[index] = action.payload; //Immer
                }
            })
            .addCase(deleteTechnician.fulfilled, (state, action: PayloadAction<string>) => {
                state.technicians = state.technicians.filter((t) => t.id !== action.payload);
            });
    },
});

export const { clearTechnicianError } = technicianSlice.actions;
export default technicianSlice.reducer;