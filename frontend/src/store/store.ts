import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import farmerReducer from "./slices/farmerSlice";
import technicianReducer from "./slices/technicianSlice";
import programReducer from "./slices/programSlice";
import enrollmentReducer from "./slices/enrollmentSlice";
import formReducer from "./slices/formSlice";
import responseReducer from "./slices/responseSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        farmer: farmerReducer,
        technicians: technicianReducer,
        programs: programReducer,
        enrollments: enrollmentReducer,
        forms: formReducer,
        responses: responseReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
