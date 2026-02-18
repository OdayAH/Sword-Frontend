import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Service } from '@/types/service';
import {
  getAllServices,
  createService as apiCreateService,
  updateService as apiUpdateService,
  deleteService as apiDeleteService,
} from '@/lib/api/service';

interface ServicesState {
  // Data
  items: Service[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  // UI
  search: string;
  statusFilter: 'all' | 'active' | 'inactive';
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc';
  modalOpen: boolean;
  editingServiceId: number | null;
}

const initialState: ServicesState = {
  items: [],
  status: 'idle',
  error: null,
  search: '',
  statusFilter: 'all',
  sortBy: 'newest',
  modalOpen: false,
  editingServiceId: null,
};

// Thunks
export const fetchServices = createAsyncThunk('services/fetchServices', async () => {
  return await getAllServices();
});

export const createService = createAsyncThunk(
  'services/createService',
  async (data: Omit<Service, 'id' | 'provider'>) => {
    return await apiCreateService(data);
  }
);

export const updateService = createAsyncThunk(
  'services/updateService',
  async ({ id, data }: { id: number; data: Partial<Service> }) => {
    return await apiUpdateService(id, data);
  }
);

export const deleteService = createAsyncThunk(
  'services/deleteService',
  async (id: number) => {
    await apiDeleteService(id);
    return id;
  }
);

const servicesSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setStatusFilter: (state, action: PayloadAction<'all' | 'active' | 'inactive'>) => {
      state.statusFilter = action.payload;
    },
    setSortBy: (state, action: PayloadAction<ServicesState['sortBy']>) => {
      state.sortBy = action.payload;
    },
    openCreateModal: (state) => {
      state.modalOpen = true;
      state.editingServiceId = null;
    },
    openEditModal: (state, action: PayloadAction<number>) => {
      state.modalOpen = true;
      state.editingServiceId = action.payload;
    },
    closeModal: (state) => {
      state.modalOpen = false;
      state.editingServiceId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchServices.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch services';
      })
      // Create
      .addCase(createService.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.modalOpen = false;
      })
      // Update
      .addCase(updateService.fulfilled, (state, action) => {
        const index = state.items.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.modalOpen = false;
        state.editingServiceId = null;
      })
      // Delete
      .addCase(deleteService.fulfilled, (state, action) => {
        state.items = state.items.filter((s) => s.id !== action.payload);
      });
  },
});

export const {
  setSearch,
  setStatusFilter,
  setSortBy,
  openCreateModal,
  openEditModal,
  closeModal,
} = servicesSlice.actions;

export default servicesSlice.reducer;
