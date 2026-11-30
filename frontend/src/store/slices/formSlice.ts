import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import formService from "../../services/formService";
import type { FormTemplate, SaveFormInput } from "../../types/form";

interface FormState {
    currentForm: FormTemplate | null;
    loading: boolean;
    error: string | null;
}

const initialState: FormState = {
    currentForm: null,
    loading: false,
    error: null,
};

export const fetchFormByProgramId = createAsyncThunk(
    "forms/fetchFormByProgramId",
    async (programId: string, { rejectWithValue }) => {
        try {
            return await formService.getFormByProgramId(programId);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch form template");
        }
    }
);

export const saveForm = createAsyncThunk(
    "forms/saveForm",
    async ({ programId, data }: { programId: string; data: SaveFormInput }, { rejectWithValue }) => {
        try {
            const res = await formService.saveForm(programId, data);
            return res.form;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to save form template");
        }
    }
);

export const deleteForm = createAsyncThunk(
    "forms/deleteForm",
    async (programId: string, { rejectWithValue }) => {
        try {
            await formService.deleteForm(programId);
            return programId;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to delete form template");
        }
    }
);

export const formSlice = createSlice({
    name: "forms",
    initialState,
    reducers: {
        clearFormState: (state) => {
            state.currentForm = null;
            state.error = null;
        },
        clearFormError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchFormByProgramId.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchFormByProgramId.fulfilled, (state, action: PayloadAction<FormTemplate>) => {
                state.loading = false;
                state.currentForm = action.payload;
            })
            .addCase(fetchFormByProgramId.rejected, (state, action) => {
                state.loading = false;
                state.currentForm = null;
                state.error = action.payload as string;
            })
            .addCase(saveForm.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(saveForm.fulfilled, (state, action: PayloadAction<FormTemplate>) => {
                state.loading = false;
                state.currentForm = action.payload;
            })
            .addCase(saveForm.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(deleteForm.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteForm.fulfilled, (state) => {
                state.loading = false;
                state.currentForm = null;
            })
            .addCase(deleteForm.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearFormState, clearFormError } = formSlice.actions;
export default formSlice.reducer;
