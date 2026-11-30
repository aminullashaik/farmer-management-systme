import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import enrollmentService from "../../services/enrollmentService";
import {
    type Enrollment,
    type CreateEnrollmentInput,
    type EnrollmentStatus,
} from "../../types/enrollment";

interface EnrollmentState {
    enrollments: Enrollment[];
    loading: boolean;
    error: string | null;
}

const initialState: EnrollmentState = {
    enrollments: [],
    loading: false,
    error: null,
};

// 1. Fetch all enrollments
export const fetchEnrollments = createAsyncThunk(
    "enrollments/fetchEnrollments",
    async (_, { rejectWithValue }) => {
        try {
            return await enrollmentService.getAllEnrollments();
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to fetch enrollments"
            );
        }
    }
);

// 2. Enroll a farmer into a program
export const addEnrollment = createAsyncThunk(
    "enrollments/addEnrollment",
    async (data: CreateEnrollmentInput, { rejectWithValue }) => {
        try {
            const res = await enrollmentService.createEnrollment(data);
            return res.enrollment;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to enroll farmer"
            );
        }
    }
);

// 3. Update enrollment status
export const updateEnrollmentStatus = createAsyncThunk(
    "enrollments/updateEnrollmentStatus",
    async (
        { id, status }: { id: string; status: EnrollmentStatus },
        { rejectWithValue }
    ) => {
        try {
            const res = await enrollmentService.updateEnrollmentStatus(id, status);
            return res.enrollment;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update enrollment status"
            );
        }
    }
);

// 5. Update enrollment farmer
export const updateEnrollmentFarmer = createAsyncThunk(
    "enrollments/updateEnrollmentFarmer",
    async (
        { id, farmerId }: { id: string; farmerId: string | null },
        { rejectWithValue }
    ) => {
        try {
            const res = await enrollmentService.updateEnrollmentFarmer(id, farmerId);
            return res.enrollment;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update farmer"
            );
        }
    }
);


// 4. Soft delete
export const deleteEnrollment = createAsyncThunk(
    "enrollments/deleteEnrollment",
    async (id: string, { rejectWithValue }) => {
        try {
            await enrollmentService.deleteEnrollment(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to delete enrollment"
            );
        }
    }
);


export const enrollmentSlice = createSlice({
    name: "enrollments",
    initialState,
    reducers: {
        clearEnrollmentError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Enrollments
            .addCase(fetchEnrollments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(
                fetchEnrollments.fulfilled,
                (state, action: PayloadAction<Enrollment[]>) => {
                    state.loading = false;
                    state.enrollments = action.payload;
                }
            )
            .addCase(fetchEnrollments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Add Enrollment
            .addCase(
                addEnrollment.fulfilled,
                (state, action: PayloadAction<Enrollment>) => {
                    state.enrollments.unshift(action.payload);
                }
            )

            // Update Status
            .addCase(
                updateEnrollmentStatus.fulfilled,
                (state, action: PayloadAction<Enrollment>) => {
                    const index = state.enrollments.findIndex(
                        (e) => e.id === action.payload.id || e.enrollmentId === action.payload.enrollmentId
                    );
                    if (index !== -1) {
                        state.enrollments[index] = action.payload;
                    }
                }
            )

            // Update Farmer
            .addCase(
                updateEnrollmentFarmer.fulfilled,
                (state, action: PayloadAction<Enrollment>) => {
                    const index = state.enrollments.findIndex(
                        (e) => e.id === action.payload.id || e.enrollmentId === action.payload.enrollmentId);
                    if (index !== -1) {
                        state.enrollments[index] = action.payload;
                    }
                }
            )

            // Delete Enrollment
            .addCase(
                deleteEnrollment.fulfilled,
                (state, action: PayloadAction<string>) => {
                    state.enrollments = state.enrollments.filter(
                        (e) => e.id !== action.payload
                    );
                }
            );
    },
});

export const { clearEnrollmentError } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;
