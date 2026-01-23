"use client";

import React, { useEffect, useState } from "react";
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
import { getAllServices, createService, updateService, deleteService } from "@/lib/api/service";
import { getMe } from "@/lib/api/user";
import type { Service } from "@/types/service";
import type { User } from "@/types/user";
import { appToast } from "@/app/shared/Toast";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  
  const [openModal, setOpenModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    status: "active",
  });

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const currentUser = await getMe();
      setUser(currentUser);
      console.log("Current user:", currentUser);
      console.log("Current user role_id:", currentUser.role_id);
      console.log("Current user role:", currentUser.role);

      const allServices = await getAllServices();
      console.log("All services from API:", allServices);

      const isProvider = currentUser.role_id === 2 || currentUser.role?.name?.toLowerCase() === "provider";
      console.log("Is provider:", isProvider);

      if (isProvider) {
        const providerServices = allServices.filter(
          (service) => service.provider_id === currentUser.id
        );
        console.log("Filtered services for provider:", providerServices);
        setServices(providerServices);
      } else {
        const filteredServices = allServices.filter(
          (service) => service.status === true || service.status === "active"
        );
        console.log("Filtered services for user:", filteredServices);
        setServices(filteredServices);
      }
    } catch (err) {
      let errorMessage = "Failed to load services";

      if (err instanceof Error) {
        errorMessage = err.message;
        if (errorMessage.includes("\n")) {
          errorMessage = errorMessage.split("\n")[0];
        }
        errorMessage = errorMessage.replace(/<[^>]*>/g, "");
      }

      setError(errorMessage);
      console.error("Error fetching services:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        description: service.description,
        price: service.price.toString(),
        status: service.status === true || service.status === "active" ? "active" : "inactive",
      });
    } else {
      setEditingService(null);
      setFormData({
        name: "",
        description: "",
        price: "",
        status: "active",
      });
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingService(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      status: "active",
    });
  };

  const handleSaveService = async () => {
    if (!formData.name || !formData.description || !formData.price) {
      appToast("error", "Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);
      const serviceData: Partial<Service> = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        status: formData.status === "active",
      };

      if (!editingService && user) {
        serviceData.provider_id = user.id;
      }

      if (editingService) {
        await updateService(editingService.id!, serviceData);
        appToast("success", "Service updated successfully");
      } else {
        await createService(serviceData);
        appToast("success", "Service created successfully");
      }

      handleCloseModal();
      await fetchServices();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      appToast("error", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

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
    try {
      const newStatus = service.status === true || service.status === "active" ? false : true;
      await updateService(service.id!, { status: newStatus });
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
      <Box sx={{ mb: 4, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box>
          <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
            Services
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.role_id === 2 || user?.role?.name?.toLowerCase() === "provider"
              ? "Your services as a provider"
              : "Explore the range of services we offer"}
          </Typography>
        </Box>
        {user && (user.role_id === 2 || user.role?.name?.toLowerCase() === "provider") && (
          <Button variant="contained" onClick={() => handleOpenModal()} size="large">
            + Add Service
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2">{error}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
            Please make sure the backend API is running and accessible.
          </Typography>
        </Alert>
      )}

      {services.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {user?.role_id === 2 || user?.role?.name?.toLowerCase() === "provider"
              ? "You don't have any services yet"
              : "No active services available"}
          </Typography>
          {(user?.role_id === 2 || user?.role?.name?.toLowerCase() === "provider") && (
            <Button variant="contained" onClick={() => handleOpenModal()}>
              Create Your First Service
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {services.map((service: Service) => (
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
                  {service.provider && (
                    <Typography variant="caption" color="text.secondary">
                      by {service.provider.name}
                    </Typography>
                  )}
                </Box>

                {/* Action buttons */}
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {user && (user.role_id === 2 || user.role?.name?.toLowerCase() === "provider") ? (
                    <>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenModal(service)}
                      >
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

      {/* Add/Edit Service Modal */}
      <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
        <DialogTitle>{editingService ? "Edit Service" : "Add New Service"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Service Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
              placeholder="e.g., Web Development"
            />
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              required
              multiline
              rows={3}
              placeholder="Describe your service..."
            />
            <TextField
              label="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              fullWidth
              required
              type="number"
              inputProps={{ step: "0.01", min: "0" }}
              placeholder="0.00"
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
          <Button onClick={handleCloseModal} disabled={saving}>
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
