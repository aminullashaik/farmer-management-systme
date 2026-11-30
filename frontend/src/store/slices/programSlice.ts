import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import programService from "../../services/programService";
import type { Program, CreateProgramInput, EditProgramInput } from "../../types/program";

interface ProgramState {
    programs: Program[];
    loading: boolean;
    error: string | null;
}

const initialState: ProgramState = {
    programs: [],
    loading: false,
    error: null,
};

export const fetchPrograms = createAsyncThunk(
    "programs/fetchPrograms",
    async (__, { rejectWithValue }) => {
        try {
            return await programService.getAllPrograms();
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch programs");
        }
    }
);

export const addProgram = createAsyncThunk(
    "programs/addProgram",
    async (data: CreateProgramInput, { rejectWithValue }) => {
        try {
            const res = await programService.createProgram(data);
            return res.program;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to add program");
        }
    }
);

export const updateProgram = createAsyncThunk(
    "programs/updateProgram",
    async ({ id, data }: { id: string; data: EditProgramInput }, { rejectWithValue }) => {
        try {
            const res = await programService.updateProgram(id, data);
            return res.program;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update program");
        }
    }
);

export const deleteProgram = createAsyncThunk(
    "programs/deleteProgram",
    async (id: string, { rejectWithValue }) => {
        try {
            await programService.deleteProgram(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete program");
        }
    }
);

export const programSlice = createSlice({
    name: "programs",
    initialState,
    reducers: {
        clearProgramError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPrograms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPrograms.fulfilled, (state, action: PayloadAction<Program[]>) => {
                state.loading = false;
                state.programs = action.payload;
            })
            .addCase(fetchPrograms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(addProgram.fulfilled, (state, action: PayloadAction<Program>) => {
                state.programs.unshift(action.payload);
            })
            .addCase(updateProgram.fulfilled, (state, action: PayloadAction<Program>) => {
                const index = state.programs.findIndex((p) => p.id === action.payload.id);
                if (index !== -1) {
                    state.programs[index] = action.payload;
                }
            })
            .addCase(deleteProgram.fulfilled, (state, action: PayloadAction<string>) => {
                state.programs = state.programs.filter((p) => p.id !== action.payload);
            });
    },
});

export const { clearProgramError } = programSlice.actions;
export default programSlice.reducer;
