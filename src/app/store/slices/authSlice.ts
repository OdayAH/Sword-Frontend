import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { User } from "@/types/user";

export const loadMe = createAsyncThunk<User | null>(
  "auth/loadMe",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch("/api/me", { credentials: "include" });

      if (res.status === 401) return null; 
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return rejectWithValue(text || "Failed to load user");
      }

      return (await res.json()) as User;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load user";
      return rejectWithValue(msg);
    }
  }
);

type AuthState = {
  user: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuth(state) {
      state.user = null;
      state.status = "idle";
      state.error = null;
    },
    setUser(state, action: { payload: User | null }) {
      state.user = action.payload;
      state.status = "succeeded";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadMe.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadMe.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loadMe.rejected, (state, action) => {
        state.status = "failed";
        state.user = null;
        state.error = String(action.payload ?? "Failed to load user");
      });
  },
});

export const { clearAuth, setUser } = authSlice.actions;
export default authSlice.reducer;
