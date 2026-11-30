import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import farmerService from "../../services/farmerService";
import type { Farmer, CreateFarmerInput, EditFarmerInput } from "../../types/farmer";

interface FarmerState {
    farmers: Farmer[];
    loading: boolean;
    error: string | null;
}

const initialState: FarmerState = {
    farmers: [],
    loading: false,
    error: null,
};

export const fetchFarmers = createAsyncThunk(
    "farmers/fetchFarmers",
    async (__, { rejectWithValue }) => {
        try {
            return await farmerService.getAllFarmers();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch farmers");
        }
    }
);

export const addFarmer = createAsyncThunk(
    "farmers/addFarmer",
    async (data: CreateFarmerInput, { rejectWithValue }) => {
        try {
            const res = await farmerService.createFarmer(data);
            return res.farmer;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to add farmer");
        }
    }
);

export const updateFarmer = createAsyncThunk(
    "farmers/updateFarmer",
    async ({ id, data }: { id: string; data: EditFarmerInput }, { rejectWithValue }) => {
        try {
            const res = await farmerService.updateFarmer(id, data);
            return res.farmer;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update farmer");
        }
    }
);

export const toggleFarmerStatus = createAsyncThunk(
    "farmers/toggleFarmerStatus",
    async (id: string, { rejectWithValue }) => {
        try {
            const res = await farmerService.toggleStatus(id);
            return res.farmer;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to toggle farmer status");
        }
    }
);

export const deleteFarmer = createAsyncThunk(
    "farmers/deleteFarmer",
    async (id: string, { rejectWithValue }) => {
        try {
            await farmerService.deleteFarmer(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete farmer");
        }
    }
);

export const farmerSlice = createSlice({
    name: "farmers",
    initialState,
    reducers: {
        clearFarmerError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchFarmers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchFarmers.fulfilled, (state, action: PayloadAction<Farmer[]>) => {
                state.loading = false;
                state.farmers = action.payload;
            })
            .addCase(fetchFarmers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(addFarmer.fulfilled, (state, action: PayloadAction<Farmer>) => {
                state.farmers.unshift(action.payload);
            })
            .addCase(updateFarmer.fulfilled, (state, action: PayloadAction<Farmer>) => {
                const index = state.farmers.findIndex((f) => f.id === action.payload.id);
                if (index !== -1) {
                    state.farmers[index] = action.payload;
                }
            })
            .addCase(toggleFarmerStatus.fulfilled, (state, action: PayloadAction<Farmer>) => {
                const index = state.farmers.findIndex((f) => f.id === action.payload.id);
                if (index !== -1) {
                    state.farmers[index] = action.payload;
                }
            })
            .addCase(deleteFarmer.fulfilled, (state, action: PayloadAction<string>) => {
                state.farmers = state.farmers.filter((f) => f.id !== action.payload);
            });
    },
});

export const { clearFarmerError } = farmerSlice.actions;
export default farmerSlice.reducer;
