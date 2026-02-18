import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { ServiceRequest, RequestStatusUpdate } from '@/types/request';
import {
  getAllRequests,
  createRequest as apiCreateRequest,
  updateRequestStatus as apiUpdateRequestStatus,
  cancelRequest as apiCancelRequest,
} from '@/lib/api/request';

interface RequestsState {
  items: ServiceRequest[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: RequestsState = {
  items: [],
  status: 'idle',
  error: null,
};

// Thunks
export const fetchRequests = createAsyncThunk('requests/fetchRequests', async () => {
  return await getAllRequests();
});

export const createRequest = createAsyncThunk(
  'requests/createRequest',
  async (serviceId: number) => {
    return await apiCreateRequest(serviceId);
  }
);

export const updateRequestStatus = createAsyncThunk(
  'requests/updateRequestStatus',
  async ({ id, status }: { id: number; status: RequestStatusUpdate['status'] }) => {
    return await apiUpdateRequestStatus(id, status);
  }
);

export const cancelRequest = createAsyncThunk(
  'requests/cancelRequest',
  async (id: number) => {
    await apiCancelRequest(id);
    return id;
  }
);

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    clearRequestsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchRequests.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchRequests.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRequests.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch requests';
      })
      // Create
      .addCase(createRequest.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(createRequest.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to create request';
      })
      // Update Status
      .addCase(updateRequestStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateRequestStatus.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to update request status';
      })
      // Cancel
      .addCase(cancelRequest.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r.id !== action.payload);
      })
      .addCase(cancelRequest.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to cancel request';
      });
  },
});

export const { clearRequestsError } = requestsSlice.actions;

export default requestsSlice.reducer;
