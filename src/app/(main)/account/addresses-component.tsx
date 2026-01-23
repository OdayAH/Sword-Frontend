"use client";

import { useState, useEffect } from "react";
import type { Address, AddressCreate } from "@/types/address";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "@/lib/api/address";
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  FormControlLabel,
  Checkbox,
  Stack,
  Typography,
  CircularProgress,
  Alert,
  Chip,
} from "@mui/material";
import { appToast } from "@/app/shared/Toast";

export default function AddressesComponent() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AddressCreate>({
    country: "",
    city: "",
    street: "",
    building: "",
    floor: "",
    nickname: "",
    is_default: false,
  });
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAddresses();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Fetching addresses...");
      const data = await getAddresses();
      console.log("Addresses fetched:", data);
      setAddresses(data);
    } catch (err) {
      const message =
        typeof err === "object" && err && "message" in err
          ? String((err as { message?: unknown }).message)
          : "Failed to load addresses";
      console.error("Error fetching addresses:", err, message);
      setError(message);
      appToast("error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      if (editingId !== null) {
        await updateAddress(editingId, formData);
        appToast("success", "Address updated successfully");
      } else {
        await createAddress(formData);
        appToast("success", "Address created successfully");
      }

      setFormData({
        country: "",
        city: "",
        street: "",
        building: "",
        floor: "",
        nickname: "",
        is_default: false,
      });
      setEditingId(null);
      setShowForm(false);

      // Refresh addresses
      await fetchAddresses();
    } catch (err) {
      const message =
        typeof err === "object" && err && "message" in err
          ? String((err as { message?: unknown }).message)
          : "Failed to save address";
      appToast("error", message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (address: Address) => {
    setFormData({
      country: address.country,
      city: address.city,
      street: address.street,
      building: address.building,
      floor: address.floor,
      nickname: address.nickname,
      is_default: address.is_default,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleDelete = async (addressId: number) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      await deleteAddress(addressId);
      appToast("success", "Address deleted successfully");
      await fetchAddresses();
    } catch (err) {
      const message =
        typeof err === "object" && err && "message" in err
          ? String((err as { message?: unknown }).message)
          : "Failed to delete address";
      appToast("error", message);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      country: "",
      city: "",
      street: "",
      building: "",
      floor: "",
      nickname: "",
      is_default: false,
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Box>
          <Typography variant="h6" fontWeight={800}>
            Addresses
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your delivery addresses
          </Typography>
        </Box>
        <Button
          variant="contained"
          onClick={() => setShowForm(!showForm)}
          disabled={loading}
        >
          {showForm ? "Cancel" : "+ Add Address"}
        </Button>
      </Box>

      {showForm && (
        <Card sx={{ mb: 3, p: 2 }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
              {editingId ? "Edit Address" : "Add New Address"}
            </Typography>

            <Stack spacing={2}>
              <TextField
                label="Nickname"
                value={formData.nickname}
                onChange={handleInputChange}
                name="nickname"
                placeholder="e.g., Home, Office"
                fullWidth
                required
              />

              <Stack spacing={2} direction={{ xs: "column", sm: "row" }}>
                <TextField
                  label="Country"
                  value={formData.country}
                  onChange={handleInputChange}
                  name="country"
                  placeholder="e.g., United States"
                  fullWidth
                  required
                />
                <TextField
                  label="City"
                  value={formData.city}
                  onChange={handleInputChange}
                  name="city"
                  placeholder="e.g., New York"
                  fullWidth
                  required
                />
              </Stack>

              <TextField
                label="Street"
                value={formData.street}
                onChange={handleInputChange}
                name="street"
                placeholder="e.g., 123 Main Street"
                fullWidth
                required
              />

              <Stack spacing={2} direction={{ xs: "column", sm: "row" }}>
                <TextField
                  label="Building"
                  value={formData.building}
                  onChange={handleInputChange}
                  name="building"
                  placeholder="e.g., Building A"
                  fullWidth
                  required
                />
                <TextField
                  label="Floor"
                  value={formData.floor}
                  onChange={handleInputChange}
                  name="floor"
                  placeholder="e.g., 3rd Floor"
                  fullWidth
                  required
                />
              </Stack>

              <FormControlLabel
                control={
                  <Checkbox
                    name="is_default"
                    checked={formData.is_default}
                    onChange={handleInputChange}
                  />
                }
                label="Set as default address"
              />

              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={saving}
                >
                  {saving ? "Saving…" : editingId ? "Update" : "Create"}
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {addresses.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
          No addresses yet. Add your first address to get started.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {addresses.map((address) => (
            <Card key={address.id}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {address.nickname}
                  </Typography>
                  {address.is_default && (
                    <Chip label="Default" size="small" color="primary" />
                  )}
                </Box>

                <Stack spacing={1} sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Street:</strong> {address.street}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Building:</strong> {address.building}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Floor:</strong> {address.floor}
                  </Typography>
                  <Typography variant="body2">
                    <strong>City:</strong> {address.city}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Country:</strong> {address.country}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleEdit(address)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => handleDelete(address.id)}
                  >
                    Delete
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
