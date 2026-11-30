import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import responseService from "../../services/responseService";
import type { EnrollmentResponseData, SubmitResponsesInput } from "../../types/form";

interface ResponseState {
    responseData: EnrollmentResponseData | null;
    loading: boolean;
    error: string | null;
    submitSuccess: boolean;
}

const initialState: ResponseState = {
    responseData: null,
    loading: false,
    error: null,
    submitSuccess: false,
};

export const fetchEnrollmentResponses = createAsyncThunk(
    "responses/fetchEnrollmentResponses",
    async (enrollmentId: string, { rejectWithValue }) => {
        try {
            return await responseService.getResponsesByEnrollmentId(enrollmentId);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch responses");
        }
    }
);

export const submitEnrollmentResponses = createAsyncThunk(
    "responses/submitEnrollmentResponses",
    async (
        { enrollmentId, data }: { enrollmentId: string; data: SubmitResponsesInput },
        { rejectWithValue }
    ) => {
        try {
            const res = await responseService.submitResponses(enrollmentId, data);
            return res.responses;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to submit responses");
        }
    }
);

export const responseSlice = createSlice({
    name: "responses",
    initialState,
    reducers: {
        clearResponseState: (state) => {
            state.responseData = null;
            state.error = null;
            state.submitSuccess = false;
        },
        clearResponseError: (state) => {
            state.error = null;
        },
        resetSubmitSuccess: (state) => {
            state.submitSuccess = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchEnrollmentResponses.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.submitSuccess = false;
            })
            .addCase(
                fetchEnrollmentResponses.fulfilled,
                (state, action: PayloadAction<EnrollmentResponseData>) => {
                    state.loading = false;
                    state.responseData = action.payload;
                }
            )
            .addCase(fetchEnrollmentResponses.rejected, (state, action) => {
                state.loading = false;
                state.responseData = null;
                state.error = action.payload as string;
            })
            .addCase(submitEnrollmentResponses.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.submitSuccess = false;
            })
            .addCase(submitEnrollmentResponses.fulfilled, (state, action) => {
                state.loading = false;
                state.submitSuccess = true;
                if (state.responseData) {
                    state.responseData.responses = action.payload;
                }
            })
            .addCase(submitEnrollmentResponses.rejected, (state, action) => {
                state.loading = false;
                state.submitSuccess = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearResponseState, clearResponseError, resetSubmitSuccess } =
    responseSlice.actions;
export default responseSlice.reducer;
