"use client";

import React, { useEffect, useMemo, useState } from "react";
import Grid from "@mui/material/Grid";
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  MenuItem,
} from "@mui/material";

import { getAllServices, createService, updateService, deleteService } from "@/lib/api/service";
import type { Service } from "@/types/service";
import { appToast } from "@/app/shared/Toast";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  openCreateModal,
  openEditModal,
  closeModal,
  setSearch,
  setSortBy,
  setStatusFilter,
} from "@/store/slices/servicesUiSlice";

function isProvider(user: any) {
  if (!user) return false;
  return user.role_id === 2 || String(user.role?.name || "").toLowerCase() === "provider";
}

export default function ServicesPage() {
  const dispatch = useAppDispatch();

  // Auth from Redux
  const user = useAppSelector((s) => s.auth.user);

  // UI state from Redux
  const { modalOpen, editingServiceId, search, statusFilter, sortBy } = useAppSelector(
    (s) => s.servicesUi
  );

  // Data stays local (server cache/tags are the real caching)
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const provider = isProvider(user);

  // Form state stays local (simple)
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    status: "active",
  });

  const editingService = useMemo(() => {
    if (!editingServiceId) return null;
    return services.find((s) => s.id === editingServiceId) ?? null;
  }, [editingServiceId, services]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await getAllServices(); // server already returns provider/public correctly
      setServices(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load services";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchServices();
  }, []);

  // When opening edit modal, preload form from the selected service
  useEffect(() => {
    if (!modalOpen) return;

    if (editingService) {
      setFormData({
        name: editingService.name,
        description: editingService.description,
        price: String(editingService.price),
        status: editingService.status === true || editingService.status === "active" ? "active" : "inactive",
      });
    } else {
      setFormData({ name: "", description: "", price: "", status: "active" });
    }
  }, [modalOpen, editingService]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();

    let list = [...services];

    if (q) {
      list = list.filter((s) => {
        const name = String(s.name ?? "").toLowerCase();
        const desc = String(s.description ?? "").toLowerCase();
        return name.includes(q) || desc.includes(q);
      });
    }

    if (statusFilter !== "all") {
      const wantActive = statusFilter === "active";
      list = list.filter((s) => {
        const active = s.status === true || s.status === "active";
        return wantActive ? active : !active;
      });
    }

    switch (sortBy) {
      case "price_asc":
        list.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price_desc":
        list.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "name_asc":
        list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
        break;
      case "name_desc":
        list.sort((a, b) => String(b.name).localeCompare(String(a.name)));
        break;
      case "newest":
      default:
        // if you have created_at later, sort by it here
        break;
    }

    return list;
  }, [services, search, statusFilter, sortBy]);

  const handleOpenCreate = () => dispatch(openCreateModal());
  const handleOpenEdit = (service: Service) => dispatch(openEditModal(service.id!));
  const handleClose = () => dispatch(closeModal());

  const handleSaveService = async () => {
    if (!formData.name || !formData.description || !formData.price) {
      appToast("error", "Please fill in all required fields");
      return;
    }

    if (!provider) {
      appToast("error", "Only providers can create/edit services.");
      return;
    }

    try {
      setSaving(true);

      const payload: Partial<Service> = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        status: formData.status === "active",
      };

      if (editingService) {
        await updateService(editingService.id!, payload);
        appToast("success", "Service updated successfully");
      } else {
        await createService(payload as any);
        appToast("success", "Service created successfully");
      }

      handleClose();

      // Tags were revalidated server-side, now fetch fresh list
      await fetchServices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      appToast("error", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    if (!provider) {
      appToast("error", "Only providers can delete services.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      await deleteService(serviceId);
      appToast("success", "Service deleted successfully");
      await fetchServices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      appToast("error", message);
    }
  };

  const handleToggleStatus = async (service: Service) => {
    if (!provider) {
      appToast("error", "Only providers can update services.");
      return;
    }

    try {
      const newStatus = service.status === true || service.status === "active" ? false : true;
      await updateService(service.id!, { status: newStatus } as any);
      appToast("success", `Service ${newStatus ? "activated" : "deactivated"}`);
      await fetchServices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      appToast("error", message);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box>
          <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
            Services
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {provider ? "Your services as a provider" : "Explore the services"}
          </Typography>
        </Box>

        {provider && (
          <Button variant="contained" onClick={handleOpenCreate} size="large">
            + Add Service
          </Button>
        )}
      </Box>

      {/* Filters controlled by Redux */}
      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          label="Search"
          value={search}
          onChange={(e) => dispatch(setSearch(e.target.value))}
          size="small"
        />

        <TextField
          label="Status"
          select
          value={statusFilter}
          onChange={(e) => dispatch(setStatusFilter(e.target.value as any))}
          size="small"
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="inactive">Inactive</MenuItem>
        </TextField>

        <TextField
          label="Sort"
          select
          value={sortBy}
          onChange={(e) => dispatch(setSortBy(e.target.value as any))}
          size="small"
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="newest">Newest</MenuItem>
          <MenuItem value="price_asc">Price: Low → High</MenuItem>
          <MenuItem value="price_desc">Price: High → Low</MenuItem>
          <MenuItem value="name_asc">Name: A → Z</MenuItem>
          <MenuItem value="name_desc">Name: Z → A</MenuItem>
        </TextField>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2">{error}</Typography>
        </Alert>
      )}

      {filteredServices.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {provider ? "You don't have any services yet" : "No services found"}
          </Typography>
          {provider && (
            <Button variant="contained" onClick={handleOpenCreate}>
              Create Your First Service
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredServices.map((service) => (
            <Grid item xs={12} md={6} key={service.id}>
              <Paper sx={{ p: 3, height: "100%", display: "flex", flexDirection: "column" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 2 }}>
                  <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>
                    {service.name}
                  </Typography>
                  <Chip
                    label={service.status === true || service.status === "active" ? "Active" : "Inactive"}
                    size="small"
                    color={service.status === true || service.status === "active" ? "success" : "default"}
                    sx={{ ml: 1 }}
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1 }}>
                  {service.description}
                </Typography>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    ${service.price}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {provider ? (
                    <>
                      <Button size="small" variant="outlined" onClick={() => handleOpenEdit(service)}>
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color={service.status === true || service.status === "active" ? "error" : "success"}
                        onClick={() => handleToggleStatus(service)}
                      >
                        {service.status === true || service.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleDeleteService(service.id!)}
                      >
                        Delete
                      </Button>
                    </>
                  ) : (
                    <Button size="small" variant="contained" fullWidth>
                      Request Service
                    </Button>
                  )}
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Modal uses Redux modalOpen + editingServiceId */}
      <Dialog open={modalOpen} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{editingService ? "Edit Service" : "Add New Service"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Service Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              required
              multiline
              rows={3}
            />
            <TextField
              label="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              fullWidth
              required
              type="number"
              inputProps={{ step: "0.01", min: "0" }}
            />
            <TextField
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              select
              SelectProps={{ native: true }}
              fullWidth
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSaveService} disabled={saving}>
            {saving ? "Saving..." : editingService ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
