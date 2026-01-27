import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import servicesUiReducer from "./slices/servicesUiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    servicesUi: servicesUiReducer,
  },
});

// Types for TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
