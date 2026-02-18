import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Address, AddressCreate, AddressUpdate } from '@/types/address';
import {
  getAddresses,
  createAddress as apiCreateAddress,
  updateAddress as apiUpdateAddress,
  deleteAddress as apiDeleteAddress,
} from '@/lib/api/address';

interface AddressesState {
  items: Address[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AddressesState = {
  items: [],
  status: 'idle',
  error: null,
};

// Thunks
export const fetchAddresses = createAsyncThunk('addresses/fetchAddresses', async () => {
  return await getAddresses();
});

export const createAddress = createAsyncThunk(
  'addresses/createAddress',
  async (data: AddressCreate) => {
    return await apiCreateAddress(data);
  }
);

export const updateAddress = createAsyncThunk(
  'addresses/updateAddress',
  async ({ id, data }: { id: number; data: AddressUpdate }) => {
    return await apiUpdateAddress(id, data);
  }
);

export const deleteAddress = createAsyncThunk(
  'addresses/deleteAddress',
  async (id: number) => {
    await apiDeleteAddress(id);
    return id;
  }
);

const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchAddresses.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch addresses';
      })
      // Create
      .addCase(createAddress.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      // Update
      .addCase(updateAddress.fulfilled, (state, action) => {
        const index = state.items.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Delete
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.items = state.items.filter((a) => a.id !== action.payload);
      });
  },
});

export default addressesSlice.reducer;
