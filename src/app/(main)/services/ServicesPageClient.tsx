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
} from "@mui/material";

import type { Service } from "@/types/service";
import { appToast } from "@/app/shared/Toast";

import type { User } from "@/types/user";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import {
  fetchServices,
  createService,
  updateService,
  deleteService,
  openCreateModal,
  openEditModal,
  closeModal,
} from "@/app/store/servicesSlice";
import { createRequest } from "@/app/store/requestsSlice";

function isProvider(user: Pick<User, "role_id" | "role"> | null | undefined) {
  if (!user) return false;
  return user.role_id === 2 || String(user.role?.name || "").toLowerCase() === "provider";
}

export default function ServicesPage() {
  const dispatch = useAppDispatch();

  // Auth from Redux
  const user = useAppSelector((s) => s.auth.user);

  // Services state from Redux (data + UI combined)
  const {
    items: services,
    status,
    error,
    modalOpen,
    editingServiceId,
    search,
    statusFilter,
    sortBy,
  } = useAppSelector((s) => s.services);

  const loading = status === "loading";
  const provider = isProvider(user);

  // Form state stays local (ephemeral)
  const [saving, setSaving] = useState(false);
  const [requestingServiceId, setRequestingServiceId] = useState<number | null>(null);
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

  // Fetch services on mount (only if not already loaded)
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchServices());
    }
  }, [dispatch, status]);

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

      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        status: formData.status === "active",
      };

      if (editingService) {
        await dispatch(updateService({ id: editingService.id!, data: payload })).unwrap();
        appToast("success", "Service updated successfully");
      } else {
        await dispatch(createService(payload)).unwrap();
        appToast("success", "Service created successfully");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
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
      await dispatch(deleteService(serviceId)).unwrap();
      appToast("success", "Service deleted successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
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
      await dispatch(updateService({ id: service.id!, data: { status: newStatus } })).unwrap();
      appToast("success", `Service ${newStatus ? "activated" : "deactivated"}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      appToast("error", message);
    }
  };

  const handleRequestService = async (service: Service) => {
    if (provider) {
      appToast("error", "Providers cannot request services.");
      return;
    }

    if (!user) {
      appToast("error", "Please log in to request a service.");
      return;
    }

    try {
      setRequestingServiceId(service.id!);
      await dispatch(createRequest(service.id!)).unwrap();
      appToast("success", "Service requested successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      appToast("error", message);
    } finally {
      setRequestingServiceId(null);
    }
  };

  if (loading && services.length === 0) {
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

      {/* Filters controlled by Redux - temporarily hidden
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
      */}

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
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={service.id}>
              <Paper sx={{ p: 3, height: "100%", minHeight: 280, display: "flex", flexDirection: "column" }}>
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

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mb: 2,
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical"
                  }}
                >
                  {service.description}
                </Typography>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    ${service.price}
                  </Typography>
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
                  by {service.provider?.name || service.provider?.email || "Unknown Provider"}
                </Typography>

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
                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      disabled={requestingServiceId === service.id}
                      onClick={() => handleRequestService(service)}
                    >
                      {requestingServiceId === service.id ? "Requesting..." : "Request Service"}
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
