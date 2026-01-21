"use client";

import * as React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Stack,
  TextField,
  Typography,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { appToast } from "@/app/shared/Toast";
import { getRoles } from "@/lib/api/role";
import type { Role } from "@/types/role";

type FormState = {
  name: string;
  email: string;
  password: string;
  date_of_birth: string;
  phone: string;
  role_id: string;
  website?: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function calcAge(dobISO: string) {
  const dob = new Date(dobISO);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();

  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function validateRegister(payload: FormState, selectedRole?: Role): string | null {
  const name = payload.name.trim();
  const email = payload.email.trim();
  const password = payload.password;
  const phone = payload.phone.trim();
  const dob = payload.date_of_birth.trim();
  const roleId = payload.role_id.trim();

  if (!name || !email || !password || !phone || !dob || !roleId) {
    return "All fields are required.";
  }
 
  if (name.length < 2) {
    return "Name must be at least 2 characters.";
  }

  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }

  if (password.includes(" ")) {
    return "Password cannot contain spaces.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one capital letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^a-zA-Z0-9]/.test(password)) {
    return "Password must contain at least one special character.";
  }

  if (phone.includes(" ")) {
    return "Phone cannot contain spaces.";
  }
  if (!/^\d{7,15}$/.test(phone)) {
    return "Phone must be digits only (7 to 15 numbers).";
  }

  const age = calcAge(dob);
  if (age === null) {
    return "Date of birth is invalid.";
  }
  if (age < 18) {
    return "You must be 18 or older.";
  }

  if (selectedRole?.name.toLowerCase() === "provider") {
    const website = payload.website?.trim();
    if (!website) {
      return "Website is required for provider role.";
    }
    if (!website.startsWith("www.") || !website.endsWith(".com")) {
      return "Website must start with 'www.' and end with '.com'.";
    }
  }

  return null;
}

export default function RegisterPage() {
  const [loading, setLoading] = React.useState(false);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = React.useState(true);
  const [selectedRoleId, setSelectedRoleId] = React.useState<string>("");

  React.useEffect(() => {
    const loadRoles = async () => {
      try {
        const fetchedRoles = await getRoles();
        setRoles(fetchedRoles);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load roles";
        appToast("error", message);
      } finally {
        setRolesLoading(false);
      }
    };

    void loadRoles();
  }, []);

  const selectedRole = roles.find((r) => String(r.id) === selectedRoleId);
  const isProviderRole = selectedRole?.name.toLowerCase() === "provider";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);

    const payload: FormState = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      date_of_birth: String(form.get("date_of_birth") ?? ""),
      phone: String(form.get("phone") ?? ""),
      role_id: String(form.get("role_id") ?? ""),
      website: String(form.get("website") ?? ""),
    };

    const validationError = validateRegister(payload, selectedRole);
    if (validationError) {
      appToast("error", validationError);
      setLoading(false);
      return;
    }

    try {
      const roleId = parseInt(payload.role_id, 10);
      
      if (isNaN(roleId)) {
        appToast("error", "Invalid role selected");
        setLoading(false);
        return;
      }

      const debugInfo = {
        name: payload.name,
        email: payload.email,
        date_of_birth: payload.date_of_birth,
        phone: payload.phone,
        role_id: roleId,
        website: isProviderRole ? payload.website : undefined,
        timestamp: new Date().toISOString(),
      };
      console.log("📝 Frontend - Submitting registration with:", debugInfo);
      try {
        localStorage.setItem("lastRegistration", JSON.stringify(debugInfo));
      } catch {}

      const registrationData: any = {
        ...payload,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        date_of_birth: payload.date_of_birth.trim(),
        role_id: roleId,
      };

      if (isProviderRole) {
        registrationData.website = payload.website ? payload.website.trim() : "";
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registrationData),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok) {
        throw new Error(data?.message || "Registration failed");
      }

      console.log("✅ Registration successful! User created with:", data);
      appToast("success", "Account created. Logging you in...");
      
      // Wait 2 seconds before redirecting so you can see the console
      setTimeout(() => {
        window.location.href = "/account";
      }, 2000);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      appToast("error", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader title="Create account" subheader="Sign up and get started" />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <Stack spacing={1}>
            <TextField name="name" label="Full name" fullWidth />

            <TextField
              name="role_id"
              label="Role"
              select
              fullWidth
              disabled={rolesLoading}
              defaultValue=""
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
            >
              <MenuItem value="">
                {rolesLoading ? <CircularProgress size={20} /> : "Select a role"}
              </MenuItem>
              {roles.map((role) => (
                <MenuItem key={role.id} value={String(role.id)}>
                  {role.name}
                </MenuItem>
              ))}
            </TextField>

            {isProviderRole && (
              <TextField
                name="website"
                label="Website"
                fullWidth
                placeholder="https://example.com"
                helperText="Your website URL"
              />
            )}

            <TextField
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              fullWidth
            />
            <TextField
              name="password"
              label="Password"
              type="password"
              autoComplete="new-password"
              fullWidth
              helperText="Min 8 chars, 1 uppercase, 1 number, 1 special, no spaces"
            />
            <TextField
              name="date_of_birth"
              label="Date of birth"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              helperText="You must be 18+"
            />
            <TextField
              name="phone"
              label="Phone"
              fullWidth
              helperText="Digits only, no spaces"
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading || rolesLoading}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>

            <div className="flex items-center justify-between">
              <Typography variant="body2" className="text-gray-600">
                Already have an account?
              </Typography>

              <Link href="/login" className="text-blue-600 hover:underline">
                Login
              </Link>
            </div>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
