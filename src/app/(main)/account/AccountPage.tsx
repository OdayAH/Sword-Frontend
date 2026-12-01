"use client";

import * as React from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Image from 'next/image';
import CircularProgress from "@mui/material/CircularProgress";

import AddressesComponent from "./addresses-component";
import {
  getMe,
  updateMe,
  uploadProfileImage,
  deleteProfileImage,
  validateProfileImage,
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_IMAGE_SIZE,
} from "@/lib/api/user";
import type { User, UpdateUserPatch } from "@/types/user";
import { appToast } from "@/app/shared/Toast";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel({ children, value, index }: TabPanelProps) {
  if (value !== index) return null;
  return <Box sx={{ pt: 3 }}>{children}</Box>;
}

function a11yProps(index: number) {
  return {
    id: `account-tab-${index}`,
    "aria-controls": `account-tabpanel-${index}`,
  };
}

function InfoRow({ label, value, badge }: { label: string; value?: string | null; badge?: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 1.75 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      {badge ? badge : <Typography variant="body1" fontWeight={500}>
        {value || "—"}
      </Typography>}
    </Box>
  );
}

function extractErrorMessage(err: unknown): string {
  if (!err) return "Something went wrong";

  const raw =
    typeof err === "object" && err !== null && "message" in err
      ? String((err as { message: unknown }).message)
      : String(err);

  try {
    const parsed = JSON.parse(raw);
    if (parsed?.detail) return String(parsed.detail);
  } catch {}

  return raw;
}

export default function AccountPage() {
  const [tab, setTab] = React.useState(0);
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  const [editOpen, setEditOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  
  const [name, setName] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [phone, setPhone] = React.useState("");

  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [deletingImage, setDeletingImage] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const loadUser = React.useCallback(async () => {
    setLoading(true);
    try {
      const me = await getMe();
      setUser(me);
    } catch (e) {
      appToast("error", extractErrorMessage(e));
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const openEdit = () => {
    if (!user) return;
    setName(user.name ?? "");
    setDateOfBirth(user.date_of_birth ?? "");
    setPhone(user.phone ?? "");
    setEditOpen(true);
  };

  const onSave = async () => {
    if (!user) return;
    setSaving(true);

    const patch: UpdateUserPatch = {
      name: name || null,
      date_of_birth: dateOfBirth || null,
      phone: phone || null,
    };

    try {
      const updated = await updateMe(patch);
      setUser(updated);
      setEditOpen(false);
      appToast("success", "Profile updated successfully");
    } catch (e) {
      appToast("error", extractErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so the same file can be selected again
    e.target.value = "";

    // Client-side validation
    const validationError = validateProfileImage(file);
    if (validationError) {
      appToast("error", validationError);
      return;
    }

    setUploadingImage(true);
    try {
      const updated = await uploadProfileImage(file);
      setUser(updated);
      setImageError(false);
      appToast("success", "Profile image updated successfully");
    } catch (err) {
      appToast("error", extractErrorMessage(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async () => {
    if (!user?.profile_image) return;

    setDeletingImage(true);
    try {
      await deleteProfileImage();
      setUser({ ...user, profile_image: null });
      appToast("success", "Profile image removed");
    } catch (err) {
      appToast("error", extractErrorMessage(err));
    } finally {
      setDeletingImage(false);
    }
  };

  const getProfileImageUrl = (imageName: string | null | undefined): string | undefined => {
    if (!imageName) return undefined;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    return `${backendUrl}/uploads/profile_images/${imageName}`;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={900}>
          Account
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your profile and saved addresses
        </Typography>
      </Box>
      
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="General Info" {...a11yProps(0)} />
        <Tab label="Addresses" {...a11yProps(1)} />
      </Tabs>
      
      <CustomTabPanel value={tab} index={0}>
        <Paper sx={{ p: 3, maxWidth: 720 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                General Info
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Email can&apos;t be changed
              </Typography>
            </Box>
            <Button variant="contained" onClick={openEdit} disabled={!user || loading}>
              Edit
            </Button>
          </Box>

          {loading && (
            <Typography variant="body2" color="text.secondary">
              Loading…
            </Typography>
          )}

          {!loading && !user && (
            <Typography variant="body2" color="text.secondary">
              You&apos;re not logged in or we couldn&apos;t load your profile.
            </Typography>
          )}

          {user && !loading && (
            <>
              {/* Profile Image Section */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 3 }}>
                {user.profile_image && !imageError ? (
                  <Box sx={{ width: 100, height: 100, borderRadius: "50%", overflow: "hidden", flexShrink: 0 }}>
                    <Image
                      src={getProfileImageUrl(user.profile_image)!}
                      alt={user.name || "Profile"}
                      width={100}
                      height={100}
                      style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      onError={() => setImageError(true)}
                      unoptimized
                    />
                  </Box>
                ) : (
                  <Avatar sx={{ width: 100, height: 100, fontSize: 40, flexShrink: 0 }}>
                    {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                  </Avatar>
                )}
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Allowed: JPEG, PNG, WebP (max {MAX_IMAGE_SIZE / 1024 / 1024} MB)
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept={ALLOWED_IMAGE_EXTENSIONS.join(",")}
                      style={{ display: "none" }}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage || deletingImage}
                      startIcon={uploadingImage ? <CircularProgress size={16} /> : null}
                    >
                      {uploadingImage ? "Uploading..." : user.profile_image ? "Change Image" : "Upload Image"}
                    </Button>
                    {user.profile_image && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={handleDeleteImage}
                        disabled={uploadingImage || deletingImage}
                        startIcon={deletingImage ? <CircularProgress size={16} /> : null}
                      >
                        {deletingImage ? "Removing..." : "Remove"}
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Box>
              <Divider sx={{ mb: 1 }} />

              <InfoRow label="Name" value={user.name} />
              <Divider />
              <InfoRow label="Email" value={user.email} />
              <Divider />
              <InfoRow label="Date of birth" value={user.date_of_birth} />
              <Divider />
              <InfoRow label="Phone" value={user.phone} />
              <Divider />
              <InfoRow 
                label="Role" 
                badge={
                  <span className={`px-3 py-1 rounded-full font-semibold text-sm ${
                    user.role?.name?.toLowerCase() === "provider"
                      ? "bg-yellow-200 text-yellow-500"
                      : "bg-green-200 text-green-500"
                  }`}>
                    {user.role?.name ? user.role.name.charAt(0).toUpperCase() + user.role.name.slice(1) : user.role_id?.toString()}
                  </span>
                }
              />
            </>
          )}
        </Paper>

        <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Edit general info</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField label="Email" value={user?.email ?? ""} disabled fullWidth />
              <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
              <TextField
                label="Date of birth"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                placeholder="YYYY-MM-DD"
              />
              <TextField label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={onSave} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Dialog>
      </CustomTabPanel>
 
      <CustomTabPanel value={tab} index={1}>
        <Paper sx={{ p: 3, maxWidth: 720 }}>
          <AddressesComponent />
        </Paper>
      </CustomTabPanel>
    </Container>
  );
}
