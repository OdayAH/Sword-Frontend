import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type StatusFilter = "all" | "active" | "inactive";
type SortBy = "newest" | "price_asc" | "price_desc" | "name_asc" | "name_desc";

type ServicesUiState = {
  search: string;
  statusFilter: StatusFilter;
  sortBy: SortBy;

  modalOpen: boolean;
  editingServiceId: number | null;
};

const initialState: ServicesUiState = {
  search: "",
  statusFilter: "all",
  sortBy: "newest",
  modalOpen: false,
  editingServiceId: null,
};

const servicesUiSlice = createSlice({
  name: "servicesUi",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<StatusFilter>) {
      state.statusFilter = action.payload;
    },
    setSortBy(state, action: PayloadAction<SortBy>) {
      state.sortBy = action.payload;
    },
    openCreateModal(state) {
      state.modalOpen = true;
      state.editingServiceId = null;
    },
    openEditModal(state, action: PayloadAction<number>) {
      state.modalOpen = true;
      state.editingServiceId = action.payload;
    },
    closeModal(state) {
      state.modalOpen = false;
      state.editingServiceId = null;
    },
    resetServicesUi() {
      return initialState;
    },
  },
});

export const {
  setSearch,
  setStatusFilter,
  setSortBy,
  openCreateModal,
  openEditModal,
  closeModal,
  resetServicesUi,
} = servicesUiSlice.actions;

export default servicesUiSlice.reducer;
